export const SCHEMA_VERSION = 1;
export const APP_IDENTIFIER = 'cloudpedagogy-ai-system-navigator';

export type IndicativeRiskLevel = 'unassigned' | 'minimal' | 'low' | 'medium' | 'high';

export interface SystemProfile {
  systemName?: string;
  description?: string;
  department?: string;
  responsibleRole?: string;
  indicativeRisk?: IndicativeRiskLevel | string;
}

export interface UserSelections {
  context: string;
  stage: string;
  outputs: string[];
}

export interface DraftState {
  schemaVersion: number;
  app: string;
  step: number;
  context: string;
  stage: string;
  outputs: string[];
  profile: SystemProfile;
  lastModified: string;
}

export interface SavedAssessment {
  id: string;
  schemaVersion: number;
  app: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  profile: SystemProfile;
  selections: UserSelections;
  pathwayId: string;
  pathwayName: string;
}

export interface ExportedAssessmentPayload {
  app: string;
  schemaVersion: number;
  id: string;
  exportedAt: string;
  createdAt: string;
  updatedAt: string;
  profile: SystemProfile;
  selections: UserSelections;
  pathwayId: string;
  pathwayName: string;
  advisoryNotice: string;
}

export interface BackupPayload {
  app: string;
  schemaVersion: number;
  exportedAt: string;
  type: 'navigator-backup';
  assessments: SavedAssessment[];
}

export type StorageMode = 'persistent' | 'volatile';

export type ImportedDocumentType = 'single-assessment' | 'backup-archive' | 'unknown';

export interface ImportResult {
  success: boolean;
  type: ImportedDocumentType;
  importedCount: number;
  assessment?: SavedAssessment;
  isUnsupportedVersion?: boolean;
  isVolatileStorage?: boolean;
  error?: string;
}
