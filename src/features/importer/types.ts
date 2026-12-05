import { ResumeData } from '../resume/types/resume';

export type SupportedFileType = 'pdf' | 'docx' | 'nresume' | 'json';

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
  file?: File;
  fileType?: SupportedFileType;
  fileSizeFormatted?: string;
}

export type PageLayoutType =
  | 'single-column'
  | 'two-column-equal'
  | 'sidebar-left'
  | 'sidebar-right'
  | 'header-with-columns'
  | 'multi-column'
  | 'grid-table';

export interface LayoutToken {
  text: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontName?: string;
  fontWeight?: 'normal' | 'bold';
  isItalic?: boolean;
}

export interface LayoutLine {
  id: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  tokens: LayoutToken[];
  fontSize: number;
  isBold: boolean;
  isHeadingCandidate: boolean;
  regionId?: string;
}

export interface LayoutRegion {
  id: string;
  page: number;
  type: 'header' | 'main-column' | 'sidebar' | 'left-column' | 'right-column' | 'footer' | 'full-width';
  x: number;
  y: number;
  width: number;
  height: number;
  lines: LayoutLine[];
}

export interface DocumentLayoutResult {
  pagesCount: number;
  pageDimensions: { page: number; width: number; height: number }[];
  layoutType: PageLayoutType;
  regions: LayoutRegion[];
  orderedLines: LayoutLine[];
  rawText: string;
  isScannedOrImageOnly: boolean;
}

export type DetectedSectionType =
  | 'personal'
  | 'summary'
  | 'education'
  | 'workExperience'
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'awards'
  | 'activities'
  | 'volunteer'
  | 'publications'
  | 'languages'
  | 'references'
  | 'custom'
  | 'unknown';

export type SemanticContentType =
  | 'personName'
  | 'email'
  | 'phone'
  | 'location'
  | 'url'
  | 'jobTitle'
  | 'company'
  | 'school'
  | 'degree'
  | 'dateRange'
  | 'singleDate'
  | 'skill'
  | 'certification'
  | 'project'
  | 'responsibility'
  | 'achievement'
  | 'award'
  | 'activity'
  | 'language'
  | 'sectionHeading'
  | 'unclassified';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface ClassifiedContentItem {
  id: string;
  text: string;
  type: SemanticContentType;
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number; // 0 to 100
  suggestedDestination: string;
  contextSection?: DetectedSectionType;
  resolvedAction?: string;
}

export interface NeedsReviewItem {
  id: string;
  originalText: string;
  detectedType: SemanticContentType;
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number;
  suggestedDestination: string;
  availableActions: {
    actionId: string;
    label: string;
    targetSection: string;
  }[];
  appliedActionId?: string;
}

export interface FieldSourceEvidence {
  page?: number;
  x?: number;
  y?: number;
  rawText?: string;
}

export interface FieldConfidence {
  fieldName: string;
  value: string;
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number;
  source?: FieldSourceEvidence;
}

export interface SectionConfidenceInfo {
  sectionType: DetectedSectionType;
  sectionTitle: string;
  itemCount: number;
  confidenceLevel: ConfidenceLevel;
  confidenceScore: number;
  fieldConfidences?: FieldConfidence[];
}

export interface UniversalSectionEntry {
  id: string;
  title?: string;
  subtitle?: string;
  date?: string;
  location?: string;
  description?: string;
  bullets?: string[];
  metadata?: Record<string, string>;
}

export interface ParsedSectionBlock {
  id: string;
  originalHeading: string;
  type: DetectedSectionType;
  confidence: number; // 0 to 1
  lines: string[];
  layoutLines?: LayoutLine[];
  suggestedSectionId?: string;
  suggestedCustomTitle?: string;
  isReviewed?: boolean;
}

export interface ImportWarning {
  id: string;
  type: 'uncertain_section' | 'missing_dates' | 'scanned_pdf' | 'unmapped_text' | 'format_warning';
  title: string;
  message: string;
  suggestedAction?: string;
  blockId?: string;
  lines?: string[];
}

export interface CoverageAuditResult {
  rawWordsCount: number;
  structuredWordsCount: number;
  matchedWordsCount: number;
  coverageRatio: number; // 0.0 to 1.0
  unmatchedTokens: string[];
}

export interface FourFactorConfidence {
  resumeDetection: number;     // "Does this look like a resume?"
  layoutUnderstanding: number; // "Did we understand the document structure?"
  fieldExtraction: number;     // "How confident are we about the fields we created?"
  contentPreservation: number; // "How much meaningful source content survived the import?"
}

export interface ImportStatistics {
  totalItems: number;
  sectionsDetected: number;
  customSectionsCount: number;
  confidenceScore: number;
  fourFactorConfidence: FourFactorConfidence;
  warningsCount: number;
  sourceFormat: SupportedFileType;
  fileName: string;
  fileSizeFormatted: string;
  layoutDetected?: PageLayoutType;
  coverageRatio?: number;
}

export interface DocumentValidationSignal {
  category: 'contact' | 'education' | 'experience' | 'skills' | 'projects' | 'structure' | 'negative';
  name: string;
  isPositive: boolean;
  scoreImpact: number;
  evidence?: string;
}

export type ResumeConfidenceTier = 'high' | 'likely' | 'uncertain' | 'low';

export interface ResumeDocumentValidationResult {
  isResume: boolean;
  confidence: number; // 0 to 100
  tier: ResumeConfidenceTier;
  signals: DocumentValidationSignal[];
  detectedPositiveSignals: string[];
  detectedNegativeSignals: string[];
  warnings: string[];
  recommendation: 'proceed' | 'warn' | 'prompt_anyway';
}

export interface SnapshotImportMetadata {
  templateName: string;
  paperSize?: string;
  exportedAt: string;
  sectionCount: number;
  hasIntegrityVerified: boolean;
}

export interface ImportParseResult {
  resumeData: ResumeData;
  rawText: string;
  blocks: ParsedSectionBlock[];
  classifiedItems: ClassifiedContentItem[];
  needsReviewItems: NeedsReviewItem[];
  sectionConfidence: SectionConfidenceInfo[];
  warnings: ImportWarning[];
  statistics: ImportStatistics;
  layoutResult?: DocumentLayoutResult;
  coverageAudit?: CoverageAuditResult;
  documentValidation?: ResumeDocumentValidationResult;
  isScannedPdf?: boolean;
  isApplicationRestore?: boolean;
  snapshotMetadata?: SnapshotImportMetadata;
}

// ----------------------------------------------------
// Real-time Pipeline Progress Types
// ----------------------------------------------------

export type ImportStageId =
  | 'uploading'
  | 'reading'
  | 'layout'
  | 'reading-order'
  | 'sections'
  | 'personal'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'custom'
  | 'validation'
  | 'preparing'
  | 'complete';

export interface StageStatus {
  id: ImportStageId;
  label: string;
  status: 'pending' | 'in-progress' | 'completed' | 'skipped' | 'failed';
  detail?: string;
  itemCount?: number;
}

export interface DetectedSectionSummary {
  id: string;
  title: string;
  type: DetectedSectionType;
  isCustom?: boolean;
  itemCount?: number;
}

export interface ImportProgressState {
  stage: ImportStageId;
  progressPercent: number; // 0 to 100
  message: string;
  stages: StageStatus[];
  detectedSections: DetectedSectionSummary[];
  detectedLayout?: PageLayoutType;
  totalItemsDetected: number;
  pagesCount?: number;
  documentValidation?: ResumeDocumentValidationResult;
  error?: string;
}

export type ProgressCallback = (progress: ImportProgressState) => void;
