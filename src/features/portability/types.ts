import { ResumeData, SectionId, CustomSection } from '../resume/types/resume';

export const CURRENT_APP_ID = 'naphix-resume-builder';
export const CURRENT_FORMAT_VERSION = 1;
export const CURRENT_SCHEMA_VERSION = 1;

export const MAX_SNAPSHOT_SIZE_BYTES = 1024 * 1024; // 1 MB safety cap

export interface SnapshotTemplateInfo {
  id: string;
  version?: number;
  settings?: Record<string, any>;
}

export interface SnapshotAppearanceSettings {
  theme?: 'light' | 'dark';
}

/**
 * Portable, self-contained snapshot of a resume created by Naphix Resume Builder.
 */
export interface ResumeSnapshot {
  appId: string;
  formatVersion: number;
  schemaVersion: number;
  exportedAt: string; // ISO 8601 string
  template: SnapshotTemplateInfo;
  sectionOrder: SectionId[];
  resume: {
    personalInfo: ResumeData['personalInfo'];
    education: ResumeData['education'];
    workExperience: ResumeData['workExperience'];
    projects: ResumeData['projects'];
    activities: ResumeData['activities'];
    additional: ResumeData['additional'];
    characterReferences?: ResumeData['characterReferences'];
    customSections: Record<string, CustomSection>;
  };
  appearanceSettings?: SnapshotAppearanceSettings;
  checksum: string; // SHA-256 hex digest of normalized canonical payload
}

export type SnapshotValidationReason =
  | 'valid'
  | 'missing'
  | 'corrupted_checksum'
  | 'invalid_schema'
  | 'unsupported_version'
  | 'oversized'
  | 'invalid_app_id';

export interface SnapshotValidationResult {
  valid: boolean;
  snapshot?: ResumeSnapshot;
  error?: string;
  reason: SnapshotValidationReason;
  warnings?: string[];
}

export interface SnapshotExtractionResult {
  isApplicationExport: boolean;
  snapshot?: ResumeSnapshot;
  sourceFormat: 'pdf' | 'docx' | 'nresume' | 'unknown';
  validationResult?: SnapshotValidationResult;
  error?: string;
  rawJson?: string;
}

export interface RestoredResumeResult {
  resumeData: ResumeData;
  templateId: string;
  theme?: 'light' | 'dark';
  warnings: string[];
  restoredFromSnapshot: true;
}
