import { ResumeData, SectionId, DEFAULT_SECTION_ORDER, CustomSection } from '../resume/types/resume';
import { extractPdfTokens } from './extractors/pdfExtractor';
import { extractDocxTokens } from './extractors/docxExtractor';
import { reconstructDocumentReadingOrder, segmentOrderedLinesIntoBlocks } from './parsers/readingOrderReconstructor';
import {
  parsePersonalInfo,
  parseEducationEntries,
  parseWorkExperienceEntries,
  parseProjectEntries,
  parseActivityEntries,
  parseSkillsCustomSection,
  parseListCustomSection,
  parseCustomSection,
  parseAdditionalInfo,
} from './parsers/fieldMapper';
import { calculateConfidenceAndWarnings } from './parsers/confidenceScorer';
import { FileValidationResult, ImportParseResult, SupportedFileType, ClassifiedContentItem } from './types';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Validates file type, size, and extension.
 */
export function validateResumeFile(file: File): FileValidationResult {
  if (!file) {
    return { isValid: false, error: 'No file provided.' };
  }

  const name = file.name.toLowerCase();
  let fileType: SupportedFileType | undefined;

  if (name.endsWith('.pdf')) {
    fileType = 'pdf';
  } else if (name.endsWith('.docx')) {
    fileType = 'docx';
  } else {
    return {
      isValid: false,
      error: 'Unsupported file type. Please upload a PDF or DOCX file.',
    };
  }

  if (file.size <= 0) {
    return {
      isValid: false,
      error: 'The uploaded file is empty. Please select a valid document.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File size exceeds the 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  const fileSizeFormatted =
    file.size < 1024 * 1024
      ? `${(file.size / 1024).toFixed(1)} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

  return {
    isValid: true,
    file,
    fileType,
    fileSizeFormatted,
  };
}

/**
 * Universal Resume Importer: Coordinates the full layout-aware, format-agnostic parsing pipeline.
 */
export async function parseResumeDocument(file: File): Promise<ImportParseResult> {
  const validation = validateResumeFile(file);
  if (!validation.isValid || !validation.fileType) {
    throw new Error(validation.error || 'Invalid resume file.');
  }

  // 1. Raw Layout Token Extraction
  const extractionResult =
    validation.fileType === 'pdf'
      ? await extractPdfTokens(file)
      : await extractDocxTokens(file);

  if (extractionResult.tokens.length === 0 && extractionResult.lines.length === 0) {
    throw new Error(
      validation.fileType === 'pdf'
        ? 'Could not extract text from this PDF. It may be scanned or image-based.'
        : 'The document appears to be empty or unreadable.'
    );
  }

  // 2. Layout Analysis & Reading Order Reconstruction
  const pageDims = 'pageDimensions' in extractionResult ? (extractionResult as any).pageDimensions : [];
  const layoutResult = reconstructDocumentReadingOrder(
    extractionResult.tokens,
    extractionResult.pagesCount,
    pageDims
  );

  // 3. Block & Semantic Section Segmentation
  const blocks = segmentOrderedLinesIntoBlocks(
    layoutResult.orderedLines.length > 0 ? layoutResult.orderedLines : extractionResult.lines
  );

  // 4. Section Aggregation and Field Mapping (preserving source sequence)
  const personalLines: string[] = [];
  const education: ReturnType<typeof parseEducationEntries>['entries'] = [];
  const workExperience: ReturnType<typeof parseWorkExperienceEntries>['entries'] = [];
  const projects: ReturnType<typeof parseProjectEntries>['entries'] = [];
  const activities: ReturnType<typeof parseActivityEntries>['entries'] = [];
  const customSectionsMap: Record<string, CustomSection> = {};
  const allClassifiedItems: ClassifiedContentItem[] = [];

  const rawSkillsLines: string[] = [];
  const rawCertLines: string[] = [];
  const rawLangLines: string[] = [];

  const sectionOrder: SectionId[] = ['personal'];

  for (const block of blocks) {
    switch (block.type) {
      case 'personal':
      case 'summary':
        personalLines.push(...block.lines);
        break;

      case 'skills': {
        rawSkillsLines.push(...block.lines);
        const { customSection, classified } = parseSkillsCustomSection(block);
        customSectionsMap[customSection.id] = customSection;
        if (!sectionOrder.includes(customSection.id)) {
          sectionOrder.push(customSection.id);
        }
        allClassifiedItems.push(...classified);
        break;
      }

      case 'workExperience': {
        const { entries, classified } = parseWorkExperienceEntries(block.lines);
        workExperience.push(...entries);
        if (!sectionOrder.includes('workExperience')) {
          sectionOrder.push('workExperience');
        }
        allClassifiedItems.push(...classified);
        break;
      }

      case 'projects': {
        const { entries, classified } = parseProjectEntries(block.lines);
        projects.push(...entries);
        if (!sectionOrder.includes('projects')) {
          sectionOrder.push('projects');
        }
        allClassifiedItems.push(...classified);
        break;
      }

      case 'education': {
        const { entries, classified } = parseEducationEntries(block.lines);
        education.push(...entries);
        if (!sectionOrder.includes('education')) {
          sectionOrder.push('education');
        }
        allClassifiedItems.push(...classified);
        break;
      }

      case 'certifications': {
        rawCertLines.push(...block.lines);
        const { customSection, classified } = parseListCustomSection(
          block,
          block.originalHeading || 'CERTIFICATIONS & TRAINING'
        );
        customSectionsMap[customSection.id] = customSection;
        if (!sectionOrder.includes(customSection.id)) {
          sectionOrder.push(customSection.id);
        }
        allClassifiedItems.push(...classified);
        break;
      }

      case 'awards': {
        const { customSection, classified } = parseListCustomSection(
          block,
          block.originalHeading || 'ACHIEVEMENTS'
        );
        customSectionsMap[customSection.id] = customSection;
        if (!sectionOrder.includes(customSection.id)) {
          sectionOrder.push(customSection.id);
        }
        allClassifiedItems.push(...classified);
        break;
      }

      case 'activities': {
        const { entries, classified } = parseActivityEntries(block.lines);
        activities.push(...entries);
        if (!sectionOrder.includes('activities')) {
          sectionOrder.push('activities');
        }
        allClassifiedItems.push(...classified);
        break;
      }

      case 'volunteer':
      case 'publications':
      case 'languages':
      case 'references':
      case 'custom':
      case 'unknown':
      default: {
        const { customSection, classified } = parseCustomSection(block);
        customSectionsMap[customSection.id] = customSection;
        if (!sectionOrder.includes(customSection.id)) {
          sectionOrder.push(customSection.id);
        }
        allClassifiedItems.push(...classified);
        break;
      }
    }
  }

  const { personalInfo, classified: personalClassified } = parsePersonalInfo(personalLines);
  allClassifiedItems.push(...personalClassified);

  const additional = parseAdditionalInfo(rawSkillsLines, rawCertLines, rawLangLines);

  // Append any standard sections not present at end
  for (const defId of DEFAULT_SECTION_ORDER) {
    if (!sectionOrder.includes(defId) && defId !== 'additional') {
      sectionOrder.push(defId);
    }
  }

  const resumeData: ResumeData = {
    personalInfo,
    education,
    workExperience,
    projects,
    activities,
    additional,
    customSections: customSectionsMap,
    sectionOrder,
  };

  // 5. Diagnostics, Field-Level Confidence, and Information Loss Audit
  const { warnings, statistics, needsReviewItems, sectionConfidence, coverageAudit } = calculateConfidenceAndWarnings(
    resumeData,
    blocks,
    allClassifiedItems,
    extractionResult.rawText,
    file.name,
    file.size,
    validation.fileType,
    extractionResult.isScannedOrImageOnly,
    layoutResult.layoutType
  );

  return {
    resumeData,
    rawText: extractionResult.rawText,
    blocks,
    classifiedItems: allClassifiedItems,
    needsReviewItems,
    sectionConfidence,
    warnings,
    statistics,
    layoutResult,
    coverageAudit,
    isScannedPdf: extractionResult.isScannedOrImageOnly,
  };
}
