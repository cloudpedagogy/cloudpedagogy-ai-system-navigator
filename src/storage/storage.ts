import { APP_IDENTIFIER, SCHEMA_VERSION } from './types';
import type {
  DraftState,
  SavedAssessment,
  ExportedAssessmentPayload,
  BackupPayload,
  SystemProfile,
  UserSelections,
  ImportResult,
} from './types';
import {
  MAX_IMPORT_SIZE_BYTES,
  validateDraft,
  validateExportedAssessment,
  validateBackup,
  detectDocumentType,
} from './validation';

export const DRAFT_STORAGE_KEY = 'cloudpedagogy_navigator_draft_v1';
export const SAVED_STORAGE_KEY = 'cloudpedagogy_navigator_saved_v1';

// In-memory fallback if localStorage is disabled or throws QuotaExceededError / SecurityError
const inMemoryFallback = new Map<string, string>();

export function clearInMemoryStorage(): void {
  inMemoryFallback.clear();
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export class StorageService {
  private customStorage?: Storage;
  private isOperatingVolatile = false;

  constructor(customStorage?: Storage) {
    this.customStorage = customStorage;
  }

  private getStorage(): Storage | null {
    if (this.customStorage) {
      return this.customStorage;
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch {
      // Storage access blocked by security policy
    }
    return null;
  }

  public isLocalStorageAvailable(): boolean {
    const storage = this.getStorage();
    if (!storage) return false;
    try {
      const testKey = '__storage_test__';
      storage.setItem(testKey, testKey);
      storage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  public isVolatile(): boolean {
    if (this.isOperatingVolatile) return true;
    return !this.isLocalStorageAvailable();
  }

  public resetVolatileStatus(): void {
    this.isOperatingVolatile = false;
  }

  private getItem(key: string): string | null {
    if (inMemoryFallback.has(key)) {
      return inMemoryFallback.get(key) || null;
    }
    const storage = this.getStorage();
    if (storage) {
      try {
        return storage.getItem(key);
      } catch {
        // Fall back to memory
      }
    }
    return null;
  }

  private setItem(key: string, value: string): boolean {
    const storage = this.getStorage();
    if (storage) {
      try {
        storage.setItem(key, value);
        // Clear any prior memory fallback if real storage succeeded
        inMemoryFallback.delete(key);
        return true;
      } catch {
        // QuotaExceededError or security policy failure: fall back to memory
        this.isOperatingVolatile = true;
      }
    } else {
      this.isOperatingVolatile = true;
    }
    inMemoryFallback.set(key, value);
    return false;
  }

  private removeItem(key: string): boolean {
    inMemoryFallback.delete(key);
    const storage = this.getStorage();
    if (storage) {
      try {
        storage.removeItem(key);
      } catch {
        // Ignored
      }
    }
    return true;
  }

  // --- Draft Persistence ---

  public saveDraft(draft: {
    step: number;
    context: string;
    stage: string;
    outputs: string[];
    profile: SystemProfile;
  }): boolean {
    try {
      const fullDraft: DraftState = {
        schemaVersion: SCHEMA_VERSION,
        app: APP_IDENTIFIER,
        step: draft.step,
        context: draft.context,
        stage: draft.stage,
        outputs: draft.outputs,
        profile: draft.profile,
        lastModified: new Date().toISOString(),
      };
      this.setItem(DRAFT_STORAGE_KEY, JSON.stringify(fullDraft));
      return true;
    } catch {
      return false;
    }
  }

  public loadDraft(): DraftState | null {
    const raw = this.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw);
      const res = validateDraft(parsed);
      if (res.isValid && res.data) {
        return res.data;
      }
      // If unsupported future version, do not delete - preserve it!
      if (res.isUnsupportedVersion) {
        return null;
      }
      // Malformed or corrupt: safe to clear draft
      this.clearDraft();
      return null;
    } catch {
      // Malformed JSON: clear corrupt draft
      this.clearDraft();
      return null;
    }
  }

  public clearDraft(): boolean {
    return this.removeItem(DRAFT_STORAGE_KEY);
  }

  // --- Saved Assessments ---

  public getSavedAssessments(): SavedAssessment[] {
    const raw = this.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      const list: SavedAssessment[] = [];
      for (const item of parsed) {
        const res = validateExportedAssessment(item);
        if (res.isValid && res.data) {
          list.push({
            id: res.data.id || generateId(),
            schemaVersion: res.data.schemaVersion,
            app: APP_IDENTIFIER,
            title: res.data.profile.systemName || res.data.pathwayName || 'Saved Assessment',
            createdAt: res.data.createdAt,
            updatedAt: res.data.updatedAt,
            profile: res.data.profile,
            selections: res.data.selections,
            pathwayId: res.data.pathwayId,
            pathwayName: res.data.pathwayName,
          });
        }
      }
      return list;
    } catch {
      return [];
    }
  }

  public getSavedAssessment(id: string): SavedAssessment | null {
    const list = this.getSavedAssessments();
    return list.find(a => a.id === id) || null;
  }

  public saveAssessment(params: {
    id?: string;
    profile: SystemProfile;
    selections: UserSelections;
    pathwayId: string;
    pathwayName: string;
    title?: string;
  }): SavedAssessment {
    const list = this.getSavedAssessments();
    const now = new Date().toISOString();
    const id = params.id && list.some(a => a.id === params.id) ? params.id : generateId();

    const title = params.title || params.profile.systemName || params.pathwayName || 'Saved Assessment';

    const record: SavedAssessment = {
      id,
      schemaVersion: SCHEMA_VERSION,
      app: APP_IDENTIFIER,
      title,
      createdAt: now,
      updatedAt: now,
      profile: params.profile,
      selections: params.selections,
      pathwayId: params.pathwayId,
      pathwayName: params.pathwayName,
    };

    const existingIdx = list.findIndex(a => a.id === id);
    if (existingIdx !== -1) {
      record.createdAt = list[existingIdx].createdAt;
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }

    this.setItem(SAVED_STORAGE_KEY, JSON.stringify(list));
    return record;
  }

  public deleteAssessment(id: string): boolean {
    const list = this.getSavedAssessments();
    const filtered = list.filter(a => a.id !== id);
    if (filtered.length === list.length) {
      return false; // Not found
    }
    return this.setItem(SAVED_STORAGE_KEY, JSON.stringify(filtered));
  }

  // --- JSON Export & Import ---

  public exportAssessmentAsJson(
    assessmentOrState:
      | SavedAssessment
      | {
          id?: string;
          profile: SystemProfile;
          selections: UserSelections;
          pathwayId: string;
          pathwayName: string;
          createdAt?: string;
          updatedAt?: string;
        }
  ): string {
    const now = new Date().toISOString();
    const payload: ExportedAssessmentPayload = {
      app: APP_IDENTIFIER,
      schemaVersion: SCHEMA_VERSION,
      id: assessmentOrState.id || generateId(),
      exportedAt: now,
      createdAt: assessmentOrState.createdAt || now,
      updatedAt: assessmentOrState.updatedAt || now,
      profile: assessmentOrState.profile || {},
      selections: assessmentOrState.selections,
      pathwayId: assessmentOrState.pathwayId,
      pathwayName: assessmentOrState.pathwayName,
      advisoryNotice:
        'Advisory Note: Recommendations provide structured guidance for educational and institutional governance. They do not constitute formal legal advice, regulatory compliance certification, or binding approval under statutory frameworks.',
    };

    return JSON.stringify(payload, null, 2);
  }

  public importAssessmentFromJson(jsonString: string): {
    success: boolean;
    assessment?: SavedAssessment;
    isUnsupportedVersion?: boolean;
    error?: string;
  } {
    if (!jsonString || typeof jsonString !== 'string') {
      return { success: false, error: 'Empty or invalid import content' };
    }

    if (jsonString.length > MAX_IMPORT_SIZE_BYTES) {
      return {
        success: false,
        error: `Import file exceeds maximum allowed size of ${MAX_IMPORT_SIZE_BYTES / 1024} KB`,
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      return { success: false, error: 'Import file is not valid JSON' };
    }

    const res = validateExportedAssessment(parsed);
    if (!res.isValid || !res.data) {
      return {
        success: false,
        isUnsupportedVersion: res.isUnsupportedVersion,
        error: res.error || 'Failed schema validation',
      };
    }

    // Assign a new collision-free ID
    const list = this.getSavedAssessments();
    let uniqueId = res.data.id || generateId();
    if (list.some(a => a.id === uniqueId)) {
      uniqueId = generateId(); // Prevent silent overwrite on collision
    }

    const title = res.data.profile.systemName || res.data.pathwayName || 'Imported Assessment';

    const assessment: SavedAssessment = {
      id: uniqueId,
      schemaVersion: res.data.schemaVersion,
      app: APP_IDENTIFIER,
      title,
      createdAt: res.data.createdAt,
      updatedAt: res.data.updatedAt,
      profile: res.data.profile,
      selections: res.data.selections,
      pathwayId: res.data.pathwayId,
      pathwayName: res.data.pathwayName,
    };

    // Save imported assessment to history
    list.unshift(assessment);
    this.setItem(SAVED_STORAGE_KEY, JSON.stringify(list));

    return {
      success: true,
      assessment,
    };
  }

  public exportAllAssessmentsBackup(): string {
    const list = this.getSavedAssessments();
    const backup: BackupPayload = {
      app: APP_IDENTIFIER,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      type: 'navigator-backup',
      assessments: list,
    };
    return JSON.stringify(backup, null, 2);
  }

  public importBackup(jsonString: string): {
    success: boolean;
    importedCount: number;
    isUnsupportedVersion?: boolean;
    isVolatileStorage?: boolean;
    error?: string;
  } {
    if (!jsonString || typeof jsonString !== 'string') {
      return { success: false, importedCount: 0, error: 'Empty or invalid backup content' };
    }

    if (jsonString.length > MAX_IMPORT_SIZE_BYTES * 5) {
      return { success: false, importedCount: 0, error: 'Backup file exceeds maximum allowed size' };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      return { success: false, importedCount: 0, error: 'Backup file is not valid JSON' };
    }

    const res = validateBackup(parsed);
    if (!res.isValid || !res.data) {
      return {
        success: false,
        importedCount: 0,
        isUnsupportedVersion: res.isUnsupportedVersion,
        error: res.error || 'Failed backup validation',
      };
    }

    const currentList = this.getSavedAssessments();
    const existingIds = new Set(currentList.map(a => a.id));
    const mergedList = [...currentList];
    let importedCount = 0;

    for (const item of res.data.assessments) {
      let uniqueId = item.id;
      if (existingIds.has(uniqueId)) {
        uniqueId = generateId();
      }
      existingIds.add(uniqueId);
      mergedList.unshift({
        ...item,
        id: uniqueId,
      });
      importedCount++;
    }

    // Atomic write to persistent storage
    const persisted = this.setItem(SAVED_STORAGE_KEY, JSON.stringify(mergedList));
    if (!persisted) {
      // Revert in-memory fallback state to currentList to prevent partial restore state
      this.setItem(SAVED_STORAGE_KEY, JSON.stringify(currentList));
      return {
        success: false,
        importedCount: 0,
        isVolatileStorage: true,
        error: 'Storage quota exceeded or persistent browser storage unavailable. Backup restoration aborted to protect data integrity.',
      };
    }

    return { success: true, importedCount };
  }

  public importDocument(jsonString: string): ImportResult {
    if (!jsonString || typeof jsonString !== 'string') {
      return { success: false, type: 'unknown', importedCount: 0, error: 'Empty or invalid import content' };
    }

    if (jsonString.length > MAX_IMPORT_SIZE_BYTES * 5) {
      return { success: false, type: 'unknown', importedCount: 0, error: 'Import file exceeds maximum allowed size' };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      return { success: false, type: 'unknown', importedCount: 0, error: 'Import file is not valid JSON' };
    }

    const docType = detectDocumentType(parsed);

    if (docType === 'single-assessment') {
      if (jsonString.length > MAX_IMPORT_SIZE_BYTES) {
        return {
          success: false,
          type: docType,
          importedCount: 0,
          error: `Single assessment file exceeds maximum allowed size of ${MAX_IMPORT_SIZE_BYTES / 1024} KB`,
        };
      }
      const res = this.importAssessmentFromJson(jsonString);
      return {
        success: res.success,
        type: 'single-assessment',
        importedCount: res.success ? 1 : 0,
        assessment: res.assessment,
        isUnsupportedVersion: res.isUnsupportedVersion,
        isVolatileStorage: this.isVolatile(),
        error: res.error,
      };
    }

    if (docType === 'backup-archive') {
      const res = this.importBackup(jsonString);
      return {
        success: res.success,
        type: 'backup-archive',
        importedCount: res.importedCount,
        isUnsupportedVersion: res.isUnsupportedVersion,
        isVolatileStorage: res.isVolatileStorage || this.isVolatile(),
        error: res.error,
      };
    }

    const obj = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    if (obj && obj.app && obj.app !== APP_IDENTIFIER) {
      return {
        success: false,
        type: 'unknown',
        importedCount: 0,
        error: `Invalid application identifier "${String(obj.app)}". Expected "${APP_IDENTIFIER}".`,
      };
    }

    return {
      success: false,
      type: 'unknown',
      importedCount: 0,
      error: 'Unrecognized document format: expected a Navigator assessment or backup archive',
    };
  }
}

export const storageService = new StorageService();
