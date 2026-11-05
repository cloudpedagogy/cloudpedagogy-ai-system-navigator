import { APP_IDENTIFIER, SCHEMA_VERSION } from './types';
import type {
  IndicativeRiskLevel,
  SystemProfile,
  DraftState,
  SavedAssessment,
  ExportedAssessmentPayload,
  BackupPayload,
  ImportedDocumentType,
} from './types';

export const MAX_IMPORT_SIZE_BYTES = 1024 * 1024; // 1MB

export const VALID_CONTEXTS = [
  'curriculum',
  'assessment',
  'workflow-gov',
  'capability',
  'research',
  'qa',
  'general',
];

export const VALID_STAGES = [
  'exploring',
  'developing',
  'preparing',
  'governance',
  'reviewing',
];

export const VALID_OUTPUTS = [
  'structured-workflow',
  'risk-profile',
  'decision-record',
  'qa-evidence',
  'capability-report',
  'ai-usage-guidance',
];

export const VALID_RISK_LEVELS: IndicativeRiskLevel[] = [
  'unassigned',
  'minimal',
  'low',
  'medium',
  'high',
];

export function escapeHtml(str: string | null | undefined): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeString(val: unknown, maxLength = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLength);
}

export function validateSystemProfile(raw: unknown): SystemProfile {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  const profile: SystemProfile = {};

  if (typeof obj.systemName === 'string') {
    profile.systemName = sanitizeString(obj.systemName, 120);
  }
  if (typeof obj.description === 'string') {
    profile.description = sanitizeString(obj.description, 1000);
  }
  if (typeof obj.department === 'string') {
    profile.department = sanitizeString(obj.department, 120);
  }
  if (typeof obj.responsibleRole === 'string') {
    profile.responsibleRole = sanitizeString(obj.responsibleRole, 120);
  }
  if (typeof obj.indicativeRisk === 'string') {
    const risk = obj.indicativeRisk.toLowerCase().trim();
    if (VALID_RISK_LEVELS.includes(risk as IndicativeRiskLevel)) {
      profile.indicativeRisk = risk as IndicativeRiskLevel;
    } else {
      profile.indicativeRisk = sanitizeString(risk, 50);
    }
  }

  return profile;
}

export interface ValidationResult<T> {
  isValid: boolean;
  data?: T;
  error?: string;
  isUnsupportedVersion?: boolean;
}

export function validateDraft(raw: unknown): ValidationResult<DraftState> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { isValid: false, error: 'Draft record is not a valid JSON object' };
  }

  const obj = raw as Record<string, unknown>;

  if (obj.app !== APP_IDENTIFIER) {
    return { isValid: false, error: `Invalid application identifier: expected ${APP_IDENTIFIER}` };
  }

  if (typeof obj.schemaVersion !== 'number') {
    return { isValid: false, error: 'Draft schemaVersion missing or invalid' };
  }

  if (obj.schemaVersion > SCHEMA_VERSION) {
    return {
      isValid: false,
      isUnsupportedVersion: true,
      error: `Unsupported future draft schema version ${obj.schemaVersion}. Current supported version is ${SCHEMA_VERSION}.`,
    };
  }

  const step = typeof obj.step === 'number' && obj.step >= 1 && obj.step <= 5 ? Math.floor(obj.step) : 1;
  const context = typeof obj.context === 'string' && VALID_CONTEXTS.includes(obj.context) ? obj.context : '';
  const stage = typeof obj.stage === 'string' && VALID_STAGES.includes(obj.stage) ? obj.stage : '';
  
  let outputs: string[] = [];
  if (Array.isArray(obj.outputs)) {
    outputs = obj.outputs.filter((o): o is string => typeof o === 'string' && VALID_OUTPUTS.includes(o));
  }

  const profile = validateSystemProfile(obj.profile);
  const lastModified = typeof obj.lastModified === 'string' ? obj.lastModified : new Date().toISOString();

  return {
    isValid: true,
    data: {
      schemaVersion: obj.schemaVersion,
      app: APP_IDENTIFIER,
      step,
      context,
      stage,
      outputs,
      profile,
      lastModified,
    },
  };
}

export function validateExportedAssessment(raw: unknown): ValidationResult<ExportedAssessmentPayload> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { isValid: false, error: 'Export payload is not a valid JSON object' };
  }

  const obj = raw as Record<string, unknown>;

  if (obj.app !== APP_IDENTIFIER) {
    return {
      isValid: false,
      error: `Invalid application identifier "${String(obj.app)}". Expected "${APP_IDENTIFIER}".`,
    };
  }

  if (typeof obj.schemaVersion !== 'number') {
    return { isValid: false, error: 'Record is missing a valid schemaVersion' };
  }

  if (obj.schemaVersion > SCHEMA_VERSION) {
    return {
      isValid: false,
      isUnsupportedVersion: true,
      error: `This assessment was created with a newer schema version (${obj.schemaVersion}) that is not supported by this version of Navigator (${SCHEMA_VERSION}).`,
    };
  }

  if (obj.schemaVersion < 1) {
    return { isValid: false, error: `Invalid schema version ${obj.schemaVersion}` };
  }

  if (!obj.selections || typeof obj.selections !== 'object') {
    return { isValid: false, error: 'Record missing required "selections" object' };
  }

  const sel = obj.selections as Record<string, unknown>;
  const context = typeof sel.context === 'string' ? sel.context.trim() : '';
  const stage = typeof sel.stage === 'string' ? sel.stage.trim() : '';

  if (!context || !VALID_CONTEXTS.includes(context)) {
    return { isValid: false, error: `Invalid or unsupported context: "${context}"` };
  }

  if (!stage || !VALID_STAGES.includes(stage)) {
    return { isValid: false, error: `Invalid or unsupported stage: "${stage}"` };
  }

  const outputs: string[] = [];
  if (Array.isArray(sel.outputs)) {
    for (const item of sel.outputs) {
      if (typeof item === 'string' && VALID_OUTPUTS.includes(item)) {
        outputs.push(item);
      }
    }
  }

  const id = typeof obj.id === 'string' && obj.id.trim() ? sanitizeString(obj.id, 64) : '';
  const profile = validateSystemProfile(obj.profile);
  const now = new Date().toISOString();
  const createdAt = typeof obj.createdAt === 'string' ? obj.createdAt : now;
  const updatedAt = typeof obj.updatedAt === 'string' ? obj.updatedAt : now;
  const exportedAt = typeof obj.exportedAt === 'string' ? obj.exportedAt : now;
  const pathwayId = typeof obj.pathwayId === 'string' ? sanitizeString(obj.pathwayId, 80) : '';
  const pathwayName = typeof obj.pathwayName === 'string' ? sanitizeString(obj.pathwayName, 120) : '';
  const advisoryNotice = typeof obj.advisoryNotice === 'string' ? sanitizeString(obj.advisoryNotice, 500) : '';

  return {
    isValid: true,
    data: {
      app: APP_IDENTIFIER,
      schemaVersion: obj.schemaVersion,
      id,
      exportedAt,
      createdAt,
      updatedAt,
      profile,
      selections: {
        context,
        stage,
        outputs,
      },
      pathwayId,
      pathwayName,
      advisoryNotice,
    },
  };
}

export function detectDocumentType(raw: unknown): ImportedDocumentType {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return 'unknown';
  }
  const obj = raw as Record<string, unknown>;
  if (obj.app !== APP_IDENTIFIER) {
    return 'unknown';
  }
  if (obj.type === 'navigator-backup' && Array.isArray(obj.assessments)) {
    return 'backup-archive';
  }
  if (obj.selections && typeof obj.selections === 'object') {
    return 'single-assessment';
  }
  return 'unknown';
}

export function validateBackup(raw: unknown): ValidationResult<BackupPayload> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { isValid: false, error: 'Backup payload is not a valid JSON object' };
  }

  const obj = raw as Record<string, unknown>;

  if (obj.app !== APP_IDENTIFIER) {
    return { isValid: false, error: `Invalid application identifier: expected ${APP_IDENTIFIER}` };
  }

  if (obj.type !== 'navigator-backup') {
    return { isValid: false, error: 'Payload is not a valid Navigator backup archive' };
  }

  if (typeof obj.schemaVersion !== 'number') {
    return { isValid: false, error: 'Backup schemaVersion missing or invalid' };
  }

  if (obj.schemaVersion > SCHEMA_VERSION) {
    return {
      isValid: false,
      isUnsupportedVersion: true,
      error: `Unsupported future backup schema version ${obj.schemaVersion}. Current supported version is ${SCHEMA_VERSION}.`,
    };
  }

  if (!Array.isArray(obj.assessments)) {
    return { isValid: false, error: 'Backup payload missing assessments array' };
  }

  if (obj.assessments.length === 0) {
    return { isValid: false, error: 'Backup archive contains zero assessment records' };
  }

  const validAssessments: SavedAssessment[] = [];
  const internalIds = new Set<string>();

  for (let i = 0; i < obj.assessments.length; i++) {
    const item = obj.assessments[i];
    const res = validateExportedAssessment(item);
    if (!res.isValid || !res.data) {
      const itemTitle = (item && typeof item === 'object' && 'profile' in item && typeof (item as Record<string, unknown>).profile === 'object' && ((item as Record<string, unknown>).profile as SystemProfile)?.systemName)
        ? `"${((item as Record<string, unknown>).profile as SystemProfile).systemName}"`
        : `#${i + 1}`;
      return {
        isValid: false,
        error: `Assessment ${itemTitle} in backup failed validation: ${res.error || 'Invalid structure'}`,
      };
    }

    let uniqueId = res.data.id || `backup-rec-${i + 1}`;
    if (internalIds.has(uniqueId)) {
      uniqueId = `${uniqueId}-dup-${i + 1}`;
    }
    internalIds.add(uniqueId);

    validAssessments.push({
      id: uniqueId,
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

  return {
    isValid: true,
    data: {
      app: APP_IDENTIFIER,
      schemaVersion: obj.schemaVersion,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      type: 'navigator-backup',
      assessments: validAssessments,
    },
  };
}
