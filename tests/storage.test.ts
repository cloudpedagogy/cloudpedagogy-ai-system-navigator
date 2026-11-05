import { describe, it, expect, beforeEach } from 'vitest';
import { StorageService, DRAFT_STORAGE_KEY, clearInMemoryStorage } from '../src/storage/storage';
import { APP_IDENTIFIER, SCHEMA_VERSION } from '../src/storage/types';
import { escapeHtml, MAX_IMPORT_SIZE_BYTES, detectDocumentType } from '../src/storage/validation';

describe('Batch 3 Storage and Data Portability Tests', () => {
  let storage: StorageService;

  beforeEach(() => {
    localStorage.clear();
    clearInMemoryStorage();
    storage = new StorageService();
  });

  describe('1. Optional Profile Fields', () => {
    it('accepts and preserves partial or empty system profile fields without errors', () => {
      const saved = storage.saveAssessment({
        profile: {
          systemName: 'Essay Scoring System',
          indicativeRisk: 'medium',
        },
        selections: {
          context: 'assessment',
          stage: 'developing',
          outputs: ['risk-profile'],
        },
        pathwayId: 'assessment-design-path',
        pathwayName: 'Assessment Design Pathway',
      });

      expect(saved.profile.systemName).toBe('Essay Scoring System');
      expect(saved.profile.indicativeRisk).toBe('medium');
      expect(saved.profile.department).toBeUndefined();
      expect(saved.profile.responsibleRole).toBeUndefined();
      expect(saved.profile.description).toBeUndefined();
    });

    it('sanitizes strings and caps length on profile inputs', () => {
      const longName = 'A'.repeat(500);
      const saved = storage.saveAssessment({
        profile: {
          systemName: longName,
          indicativeRisk: 'HIGH',
        },
        selections: {
          context: 'assessment',
          stage: 'developing',
          outputs: [],
        },
        pathwayId: 'assessment-design-path',
        pathwayName: 'Assessment Design Pathway',
      });

      // Validated when retrieved
      const retrieved = storage.getSavedAssessment(saved.id);
      expect(retrieved?.profile.systemName?.length).toBeLessThanOrEqual(120);
      expect(retrieved?.profile.indicativeRisk).toBe('high');
    });
  });

  describe('2. Draft Autosave and Restoration', () => {
    it('saves draft state and accurately restores it on reload', () => {
      const draftData = {
        step: 3,
        context: 'curriculum',
        stage: 'developing',
        outputs: ['structured-workflow', 'qa-evidence'],
        profile: {
          systemName: 'Curriculum AI Generator',
          department: 'Academic Registry',
        },
      };

      const success = storage.saveDraft(draftData);
      expect(success).toBe(true);

      const restored = storage.loadDraft();
      expect(restored).not.toBeNull();
      expect(restored?.step).toBe(3);
      expect(restored?.context).toBe('curriculum');
      expect(restored?.stage).toBe('developing');
      expect(restored?.outputs).toEqual(['structured-workflow', 'qa-evidence']);
      expect(restored?.profile.systemName).toBe('Curriculum AI Generator');
      expect(restored?.profile.department).toBe('Academic Registry');
      expect(restored?.schemaVersion).toBe(SCHEMA_VERSION);
      expect(restored?.app).toBe(APP_IDENTIFIER);
    });

    it('clears draft state without affecting saved assessments', () => {
      storage.saveAssessment({
        profile: { systemName: 'Permanent Assessment' },
        selections: { context: 'qa', stage: 'governance', outputs: [] },
        pathwayId: 'qa-governance-path',
        pathwayName: 'QA Pathway',
      });

      storage.saveDraft({
        step: 2,
        context: 'research',
        stage: 'exploring',
        outputs: [],
        profile: {},
      });

      storage.clearDraft();

      expect(storage.loadDraft()).toBeNull();
      expect(storage.getSavedAssessments().length).toBe(1);
      expect(storage.getSavedAssessments()[0].profile.systemName).toBe('Permanent Assessment');
    });
  });

  describe('3. Malformed and Unsupported Draft Data', () => {
    it('safely handles non-JSON malformed draft data by clearing corrupt draft', () => {
      localStorage.setItem(DRAFT_STORAGE_KEY, '{ invalid json: broken');
      const loaded = storage.loadDraft();
      expect(loaded).toBeNull();
      // Corrupt draft is cleaned up safely
      expect(localStorage.getItem(DRAFT_STORAGE_KEY)).toBeNull();
    });

    it('preserves unknown future-version draft records without destructive wiping', () => {
      const futureDraft = {
        app: APP_IDENTIFIER,
        schemaVersion: 999, // Future schema version
        step: 4,
        context: 'curriculum',
        stage: 'developing',
        outputs: [],
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(futureDraft));

      const loaded = storage.loadDraft();
      expect(loaded).toBeNull(); // Gracefully ignored for current session
      // But NOT deleted from localStorage
      expect(localStorage.getItem(DRAFT_STORAGE_KEY)).not.toBeNull();
    });

    it('rejects draft data with wrong application identifier', () => {
      const foreignDraft = {
        app: 'other-unrelated-app',
        schemaVersion: 1,
        step: 2,
        context: 'curriculum',
        stage: 'developing',
        outputs: [],
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(foreignDraft));

      const loaded = storage.loadDraft();
      expect(loaded).toBeNull();
    });
  });

  describe('4. Storage Access Failures and Quota Handling', () => {
    it('falls back to in-memory storage when localStorage throws SecurityError or is disabled', () => {
      const throwingStorage = {
        getItem: () => { throw new Error('SecurityError: Access is denied for this document'); },
        setItem: () => { throw new Error('SecurityError: Access is denied for this document'); },
        removeItem: () => { throw new Error('SecurityError: Access is denied'); },
        clear: () => {},
        key: () => null,
        length: 0,
      } as unknown as Storage;

      const fallbackService = new StorageService(throwingStorage);
      expect(fallbackService.isLocalStorageAvailable()).toBe(false);

      // Save draft succeeds via in-memory fallback
      const saved = fallbackService.saveDraft({
        step: 2,
        context: 'research',
        stage: 'preparing',
        outputs: [],
        profile: { systemName: 'Memory Only' },
      });
      expect(saved).toBe(true);

      const restored = fallbackService.loadDraft();
      expect(restored).not.toBeNull();
      expect(restored?.profile.systemName).toBe('Memory Only');
    });

    it('falls back to in-memory storage when quota is exceeded', () => {
      const quotaStorage = {
        _map: new Map<string, string>(),
        getItem(key: string) { return this._map.get(key) || null; },
        setItem() { throw new Error('QuotaExceededError: DOM Exception 22'); },
        removeItem(key: string) { this._map.delete(key); },
        clear() { this._map.clear(); },
        key: () => null,
        length: 0,
      } as unknown as Storage;

      const quotaService = new StorageService(quotaStorage);
      const assessment = quotaService.saveAssessment({
        profile: { systemName: 'Quota Fallback' },
        selections: { context: 'general', stage: 'governance', outputs: [] },
        pathwayId: 'general-governance-path',
        pathwayName: 'General Pathway',
      });

      expect(assessment.id).toBeDefined();
      const list = quotaService.getSavedAssessments();
      expect(list.length).toBe(1);
      expect(list[0].profile.systemName).toBe('Quota Fallback');
    });
  });

  describe('5. Saved Assessments Management', () => {
    it('creates, retrieves, and maintains multiple independent assessments', () => {
      const item1 = storage.saveAssessment({
        profile: { systemName: 'Assessment A', department: 'Dept A' },
        selections: { context: 'curriculum', stage: 'exploring', outputs: [] },
        pathwayId: 'curriculum-path',
        pathwayName: 'Curriculum Path',
      });

      const item2 = storage.saveAssessment({
        profile: { systemName: 'Assessment B', department: 'Dept B' },
        selections: { context: 'research', stage: 'reviewing', outputs: ['decision-record'] },
        pathwayId: 'research-path',
        pathwayName: 'Research Path',
      });

      const list = storage.getSavedAssessments();
      expect(list.length).toBe(2);
      expect(list.some(a => a.id === item1.id && a.profile.systemName === 'Assessment A')).toBe(true);
      expect(list.some(a => a.id === item2.id && a.profile.systemName === 'Assessment B')).toBe(true);
    });

    it('deletes an assessment by ID without affecting other records', () => {
      const item1 = storage.saveAssessment({
        profile: { systemName: 'To Keep' },
        selections: { context: 'general', stage: 'exploring', outputs: [] },
        pathwayId: 'general-path',
        pathwayName: 'General Path',
      });

      const item2 = storage.saveAssessment({
        profile: { systemName: 'To Delete' },
        selections: { context: 'qa', stage: 'exploring', outputs: [] },
        pathwayId: 'qa-path',
        pathwayName: 'QA Path',
      });

      const deleted = storage.deleteAssessment(item2.id);
      expect(deleted).toBe(true);

      const list = storage.getSavedAssessments();
      expect(list.length).toBe(1);
      expect(list[0].id).toBe(item1.id);
      expect(list[0].profile.systemName).toBe('To Keep');
    });
  });

  describe('6. Structured JSON Export and Import', () => {
    it('exports assessment with correct schema, metadata, and advisory disclaimer', () => {
      const record = {
        id: 'test-rec-123',
        profile: {
          systemName: 'Proctoring Auditor',
          department: 'Academic Integrity Office',
          indicativeRisk: 'high',
        },
        selections: {
          context: 'assessment',
          stage: 'governance',
          outputs: ['risk-profile', 'decision-record'],
        },
        pathwayId: 'assessment-path',
        pathwayName: 'Assessment Governance Pathway',
      };

      const jsonStr = storage.exportAssessmentAsJson(record);
      const parsed = JSON.parse(jsonStr);

      expect(parsed.app).toBe(APP_IDENTIFIER);
      expect(parsed.schemaVersion).toBe(SCHEMA_VERSION);
      expect(parsed.id).toBe('test-rec-123');
      expect(parsed.profile.systemName).toBe('Proctoring Auditor');
      expect(parsed.profile.indicativeRisk).toBe('high');
      expect(parsed.selections.context).toBe('assessment');
      expect(parsed.selections.outputs).toEqual(['risk-profile', 'decision-record']);
      expect(parsed.exportedAt).toBeDefined();
      expect(parsed.advisoryNotice).toContain('do not constitute formal legal advice');
    });

    it('imports valid assessment JSON successfully', () => {
      const validPayload = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        id: 'external-id-001',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        profile: {
          systemName: 'Imported System',
          department: 'Engineering',
          indicativeRisk: 'low',
        },
        selections: {
          context: 'workflow-gov',
          stage: 'developing',
          outputs: ['structured-workflow'],
        },
        pathwayId: 'governance-workflow-path',
        pathwayName: 'Strategic Governance Pathway',
      };

      const result = storage.importAssessmentFromJson(JSON.stringify(validPayload));
      expect(result.success).toBe(true);
      expect(result.assessment).toBeDefined();
      expect(result.assessment?.profile.systemName).toBe('Imported System');

      // Verified present in stored assessments
      const list = storage.getSavedAssessments();
      expect(list.some(a => a.profile.systemName === 'Imported System')).toBe(true);
    });

    it('prevents ID collisions by generating a new ID when an imported assessment shares an existing ID', () => {
      const original = storage.saveAssessment({
        profile: { systemName: 'Original System' },
        selections: { context: 'qa', stage: 'governance', outputs: [] },
        pathwayId: 'qa-path',
        pathwayName: 'QA Path',
      });

      const collidingPayload = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        id: original.id, // SAME ID
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        profile: {
          systemName: 'Colliding Import System',
        },
        selections: {
          context: 'research',
          stage: 'exploring',
          outputs: [],
        },
        pathwayId: 'research-path',
        pathwayName: 'Research Path',
      };

      const result = storage.importAssessmentFromJson(JSON.stringify(collidingPayload));
      expect(result.success).toBe(true);
      // New non-colliding ID assigned
      expect(result.assessment?.id).not.toBe(original.id);

      // Both records exist unharmed!
      const list = storage.getSavedAssessments();
      expect(list.length).toBe(2);
      expect(list.some(a => a.id === original.id && a.profile.systemName === 'Original System')).toBe(true);
      expect(list.some(a => a.id === result.assessment?.id && a.profile.systemName === 'Colliding Import System')).toBe(true);
    });

    it('rejects invalid JSON imports with clear error messages without data loss', () => {
      // Save existing record
      storage.saveAssessment({
        profile: { systemName: 'Safe Before Import' },
        selections: { context: 'general', stage: 'exploring', outputs: [] },
        pathwayId: 'general-path',
        pathwayName: 'General Path',
      });

      // 1. Broken JSON syntax
      const resBroken = storage.importAssessmentFromJson('{ bad json');
      expect(resBroken.success).toBe(false);
      expect(resBroken.error).toContain('valid JSON');

      // 2. Wrong app identifier
      const resWrongApp = storage.importAssessmentFromJson(JSON.stringify({
        app: 'some-other-app',
        schemaVersion: 1,
        selections: { context: 'curriculum', stage: 'exploring', outputs: [] },
      }));
      expect(resWrongApp.success).toBe(false);
      expect(resWrongApp.error).toContain('Invalid application identifier');

      // 3. Unsupported future schema version
      const resFuture = storage.importAssessmentFromJson(JSON.stringify({
        app: APP_IDENTIFIER,
        schemaVersion: 99,
        selections: { context: 'curriculum', stage: 'exploring', outputs: [] },
      }));
      expect(resFuture.success).toBe(false);
      expect(resFuture.isUnsupportedVersion).toBe(true);
      expect(resFuture.error).toContain('newer schema version');

      // 4. Exceeds size limit
      const hugeJson = '{"dummy":"' + 'X'.repeat(MAX_IMPORT_SIZE_BYTES + 10) + '"}';
      const resHuge = storage.importAssessmentFromJson(hugeJson);
      expect(resHuge.success).toBe(false);
      expect(resHuge.error).toContain('exceeds maximum allowed size');

      // Confirm existing data is completely intact
      const list = storage.getSavedAssessments();
      expect(list.length).toBe(1);
      expect(list[0].profile.systemName).toBe('Safe Before Import');
    });

    it('safely escapes HTML-like text in profile fields to protect against XSS injection', () => {
      const maliciousScript = '<script>alert("xss")</script><img src="x" onerror="steal()"/>';
      const escaped = escapeHtml(maliciousScript);
      expect(escaped).not.toContain('<script>');
      expect(escaped).not.toContain('<img');
      expect(escaped).toContain('&lt;script&gt;');
      expect(escaped).toContain('&lt;img');
      expect(escaped).toContain('&quot;');
    });
  });

  describe('7. Backup and Restore All Records', () => {
    it('creates a complete archive and restores multiple assessments cleanly', () => {
      storage.saveAssessment({
        profile: { systemName: 'System 1' },
        selections: { context: 'curriculum', stage: 'exploring', outputs: [] },
        pathwayId: 'curriculum-path',
        pathwayName: 'Curriculum Path',
      });
      storage.saveAssessment({
        profile: { systemName: 'System 2' },
        selections: { context: 'research', stage: 'developing', outputs: [] },
        pathwayId: 'research-path',
        pathwayName: 'Research Path',
      });

      const backupStr = storage.exportAllAssessmentsBackup();
      const backupParsed = JSON.parse(backupStr);
      expect(backupParsed.type).toBe('navigator-backup');
      expect(backupParsed.assessments.length).toBe(2);

      // Clear storage
      localStorage.clear();
      expect(storage.getSavedAssessments().length).toBe(0);

      // Restore from backup
      const restoreResult = storage.importBackup(backupStr);
      expect(restoreResult.success).toBe(true);
      expect(restoreResult.importedCount).toBe(2);

      const list = storage.getSavedAssessments();
      expect(list.length).toBe(2);
      expect(list.some(a => a.profile.systemName === 'System 1')).toBe(true);
      expect(list.some(a => a.profile.systemName === 'System 2')).toBe(true);
    });
  });

  describe('8. Batch 3.1 Atomic Backup and Volatile Mode Tests', () => {
    it('detects document types accurately using detectDocumentType', () => {
      expect(detectDocumentType(null)).toBe('unknown');
      expect(detectDocumentType({ app: 'other-app' })).toBe('unknown');
      expect(detectDocumentType({
        app: APP_IDENTIFIER,
        selections: { context: 'curriculum', stage: 'exploring', outputs: [] }
      })).toBe('single-assessment');
      expect(detectDocumentType({
        app: APP_IDENTIFIER,
        type: 'navigator-backup',
        assessments: []
      })).toBe('backup-archive');
    });

    it('routes both single assessments and backup archives seamlessly via importDocument', () => {
      // 1. Single assessment
      const single = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        id: 'single-1',
        profile: { systemName: 'Unified Single' },
        selections: { context: 'qa', stage: 'governance', outputs: [] },
        pathwayId: 'qa-path',
        pathwayName: 'QA Pathway',
      };
      const resSingle = storage.importDocument(JSON.stringify(single));
      expect(resSingle.success).toBe(true);
      expect(resSingle.type).toBe('single-assessment');
      expect(resSingle.importedCount).toBe(1);

      // 2. Backup archive
      const backup = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        type: 'navigator-backup',
        assessments: [
          {
            app: APP_IDENTIFIER,
            schemaVersion: 1,
            id: 'backup-item-1',
            profile: { systemName: 'Archive Item 1' },
            selections: { context: 'research', stage: 'developing', outputs: [] },
            pathwayId: 'research-path',
            pathwayName: 'Research Pathway',
          }
        ]
      };
      const resBackup = storage.importDocument(JSON.stringify(backup));
      expect(resBackup.success).toBe(true);
      expect(resBackup.type).toBe('backup-archive');
      expect(resBackup.importedCount).toBe(1);

      const list = storage.getSavedAssessments();
      expect(list.length).toBe(2);
      expect(list.some(a => a.profile.systemName === 'Unified Single')).toBe(true);
      expect(list.some(a => a.profile.systemName === 'Archive Item 1')).toBe(true);
    });

    it('rejects an entire backup archive atomically if any single record is invalid without partial writes', () => {
      storage.saveAssessment({
        profile: { systemName: 'Existing Pristine Record' },
        selections: { context: 'curriculum', stage: 'exploring', outputs: [] },
        pathwayId: 'curriculum-path',
        pathwayName: 'Curriculum Path',
      });

      const archiveWithOneBad = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        type: 'navigator-backup',
        assessments: [
          {
            app: APP_IDENTIFIER,
            schemaVersion: 1,
            id: 'good-1',
            profile: { systemName: 'Good Record 1' },
            selections: { context: 'general', stage: 'governance', outputs: [] },
            pathwayId: 'gen-path',
            pathwayName: 'General Path',
          },
          {
            app: APP_IDENTIFIER,
            schemaVersion: 1,
            id: 'bad-2',
            profile: { systemName: 'Bad Record' },
            selections: { context: 'INVALID_CONTEXT_XYZ', stage: 'governance', outputs: [] },
            pathwayId: 'gen-path',
            pathwayName: 'General Path',
          }
        ]
      };

      const res = storage.importBackup(JSON.stringify(archiveWithOneBad));
      expect(res.success).toBe(false);
      expect(res.importedCount).toBe(0);
      expect(res.error).toContain('failed validation');

      // Assert atomic guarantee: zero records from the archive were written!
      const list = storage.getSavedAssessments();
      expect(list.length).toBe(1);
      expect(list[0].profile.systemName).toBe('Existing Pristine Record');
      expect(list.some(a => a.profile.systemName === 'Good Record 1')).toBe(false);
    });

    it('rejects empty backup archives with an explicit error', () => {
      const emptyArchive = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        type: 'navigator-backup',
        assessments: []
      };

      const res = storage.importBackup(JSON.stringify(emptyArchive));
      expect(res.success).toBe(false);
      expect(res.importedCount).toBe(0);
      expect(res.error).toContain('zero assessment records');
    });

    it('handles duplicate IDs within an archive by generating unique non-colliding IDs', () => {
      const duplicateIdsArchive = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        type: 'navigator-backup',
        assessments: [
          {
            app: APP_IDENTIFIER,
            schemaVersion: 1,
            id: 'same-id',
            profile: { systemName: 'Dup Record 1' },
            selections: { context: 'assessment', stage: 'exploring', outputs: [] },
            pathwayId: 'assess-path',
            pathwayName: 'Assessment Path',
          },
          {
            app: APP_IDENTIFIER,
            schemaVersion: 1,
            id: 'same-id',
            profile: { systemName: 'Dup Record 2' },
            selections: { context: 'curriculum', stage: 'exploring', outputs: [] },
            pathwayId: 'curr-path',
            pathwayName: 'Curriculum Path',
          }
        ]
      };

      const res = storage.importBackup(JSON.stringify(duplicateIdsArchive));
      expect(res.success).toBe(true);
      expect(res.importedCount).toBe(2);

      const list = storage.getSavedAssessments();
      expect(list.length).toBe(2);
      expect(list[0].id).not.toBe(list[1].id);
    });

    it('aborts backup restoration and reports failure when storage quota fails during restore', () => {
      const quotaStorage = {
        _map: new Map<string, string>(),
        getItem(key: string) { return this._map.get(key) || null; },
        setItem() { throw new Error('QuotaExceededError'); },
        removeItem(key: string) { this._map.delete(key); },
        clear() { this._map.clear(); },
        key: () => null,
        length: 0,
      } as unknown as Storage;

      const quotaService = new StorageService(quotaStorage);

      const backup = {
        app: APP_IDENTIFIER,
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        type: 'navigator-backup',
        assessments: [
          {
            app: APP_IDENTIFIER,
            schemaVersion: 1,
            id: 'item-1',
            profile: { systemName: 'Item 1' },
            selections: { context: 'assessment', stage: 'exploring', outputs: [] },
            pathwayId: 'assess-path',
            pathwayName: 'Assessment Path',
          }
        ]
      };

      const res = quotaService.importBackup(JSON.stringify(backup));
      expect(res.success).toBe(false);
      expect(res.isVolatileStorage).toBe(true);
      expect(res.error).toContain('Storage quota exceeded');
    });

    it('tracks persistent versus volatile storage status dynamically', () => {
      const normalService = new StorageService();
      expect(normalService.isVolatile()).toBe(false);

      const blockedStorage = {
        getItem() { throw new Error('SecurityError'); },
        setItem() { throw new Error('SecurityError'); },
        removeItem() { throw new Error('SecurityError'); },
        clear() {},
        key: () => null,
        length: 0,
      } as unknown as Storage;

      const volatileService = new StorageService(blockedStorage);
      expect(volatileService.isVolatile()).toBe(true);
    });
  });
});
