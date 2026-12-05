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
import { validateResumeDocument } from './parsers/resumeDocumentValidator';
import {
  FileValidationResult,
  ImportParseResult,
  SupportedFileType,
  ClassifiedContentItem,
  ImportStageId,
  StageStatus,
  DetectedSectionSummary,
  ImportProgressState,
  ProgressCallback,
} from './types';

import { inspectDocumentProvenance, migrateResumeSnapshot, restoreResumeSnapshot } from '../portability';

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
  } else if (name.endsWith('.nresume')) {
    fileType = 'nresume';
  } else if (name.endsWith('.json')) {
    fileType = 'json';
  } else {
    return {
      isValid: false,
      error: 'Unsupported file type. Please upload a PDF, DOCX, or .nresume file.',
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
 * Creates default list of pipeline stages.
 */
function createInitialStageList(): StageStatus[] {
  return [
    { id: 'uploading', label: 'Uploading document', status: 'pending' },
    { id: 'reading', label: 'Reading document structure', status: 'pending' },
    { id: 'layout', label: 'Analyzing layout & columns', status: 'pending' },
    { id: 'reading-order', label: 'Reconstructing reading order', status: 'pending' },
    { id: 'sections', label: 'Detecting sections & headings', status: 'pending' },
    { id: 'personal', label: 'Extracting personal information', status: 'pending' },
    { id: 'education', label: 'Extracting education', status: 'pending' },
    { id: 'experience', label: 'Extracting work experience', status: 'pending' },
    { id: 'projects', label: 'Extracting projects', status: 'pending' },
    { id: 'skills', label: 'Extracting skills & certifications', status: 'pending' },
    { id: 'custom', label: 'Detecting custom sections', status: 'pending' },
    { id: 'validation', label: 'Validating content & coverage', status: 'pending' },
    { id: 'preparing', label: 'Preparing visual editor', status: 'pending' },
  ];
}

/**
 * Helper to yield to main event loop so React can render intermediate state smoothly.
 */
function yieldFrame(delayMs = 80): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

/**
 * Universal Resume Importer: Coordinates the full layout-aware, format-agnostic parsing pipeline
 * with real-time staged progress emission.
 */
export async function parseResumeDocument(
  file: File,
  onProgress?: ProgressCallback
): Promise<ImportParseResult> {
  const stages = createInitialStageList();
  const detectedSections: DetectedSectionSummary[] = [];
  let totalItemsDetected = 0;

  const emit = (
    stageId: ImportStageId,
    progressPercent: number,
    message: string,
    extra?: Partial<ImportProgressState>
  ) => {
    if (!onProgress) return;
    onProgress({
      stage: stageId,
      progressPercent: Math.min(100, Math.max(0, Math.round(progressPercent))),
      message,
      stages: [...stages],
      detectedSections: [...detectedSections],
      totalItemsDetected,
      ...extra,
    });
  };

  const updateStage = (
    id: ImportStageId,
    status: StageStatus['status'],
    detail?: string,
    itemCount?: number
  ) => {
    const idx = stages.findIndex((s) => s.id === id);
    if (idx !== -1) {
      stages[idx] = {
        ...stages[idx],
        status,
        detail: detail !== undefined ? detail : stages[idx].detail,
        itemCount: itemCount !== undefined ? itemCount : stages[idx].itemCount,
      };
    }
  };

  // ----------------------------------------------------
  // Stage 1: Upload & Validate
  // ----------------------------------------------------
  updateStage('uploading', 'in-progress', 'Validating format and size...');
  emit('uploading', 5, 'Validating file format and size...');
  await yieldFrame(60);

  const validation = validateResumeFile(file);
  if (!validation.isValid || !validation.fileType) {
    updateStage('uploading', 'failed', validation.error || 'Invalid file');
    emit('uploading', 5, validation.error || 'Invalid file', { error: validation.error });
    throw new Error(validation.error || 'Invalid resume file.');
  }

  updateStage('uploading', 'completed', `${validation.fileType.toUpperCase()} · ${validation.fileSizeFormatted}`);
  emit('reading', 12, 'Checking document provenance & embedded data...');
  await yieldFrame(60);

  // ----------------------------------------------------
  // Provenance Fast-Path: Inspect for embedded ResumeSnapshot
  // ----------------------------------------------------
  const provenance = await inspectDocumentProvenance(file);

  if (provenance.isApplicationExport && provenance.snapshot) {
    updateStage('reading', 'completed', 'Naphix Resume Document Detected');
    emit('validation', 45, '✓ Naphix Resume document detected. Verifying data integrity...', {
      stages: [...stages],
    });
    await yieldFrame(80);

    const snapshot = migrateResumeSnapshot(provenance.snapshot);
    const restored = restoreResumeSnapshot(snapshot);

    updateStage('layout', 'skipped', 'Bypassed (Lossless Structured Data)');
    updateStage('reading-order', 'skipped', 'Bypassed (Exact Section Order)');

    const secCount = restored.resumeData.sectionOrder?.length || 6;
    updateStage('sections', 'completed', `${secCount} exact sections`);
    updateStage('personal', 'completed', restored.resumeData.personalInfo.fullName || 'Complete');
    updateStage('education', 'completed', `${restored.resumeData.education.length} entries`);
    updateStage('experience', 'completed', `${restored.resumeData.workExperience.length} entries`);
    updateStage('projects', 'completed', `${restored.resumeData.projects.length} entries`);
    updateStage('skills', 'completed', 'Complete');
    updateStage(
      'custom',
      'completed',
      `${Object.keys(restored.resumeData.customSections || {}).length} custom sections`
    );
    updateStage('validation', 'completed', '100% Integrity Verified (SHA-256)');
    updateStage('preparing', 'completed', 'Ready');

    emit('complete', 100, '✓ Original structured resume data recovered', {
      stages: [...stages],
      detectedSections: restored.resumeData.sectionOrder.map((secId) => {
        if (secId.startsWith('custom:')) {
          const custom = restored.resumeData.customSections[secId];
          return {
            id: secId,
            title: custom?.title || 'Custom Section',
            type: 'custom',
            isCustom: true,
            itemCount: custom?.entries?.length || 0,
          };
        }
        if (secId === 'characterReferences') {
          return {
            id: secId,
            title: 'CHARACTER REFERENCES',
            type: 'references',
            itemCount: restored.resumeData.characterReferences?.length || 0,
          };
        }
        return {
          id: secId,
          title: secId.toUpperCase(),
          type: secId as any,
          itemCount: 1,
        };
      }),
      totalItemsDetected:
        restored.resumeData.education.length +
        restored.resumeData.workExperience.length +
        restored.resumeData.projects.length +
        restored.resumeData.activities.length +
        Object.keys(restored.resumeData.customSections || {}).length,
    });
    await yieldFrame(100);

    return {
      resumeData: restored.resumeData,
      rawText: '',
      blocks: [],
      classifiedItems: [],
      needsReviewItems: [],
      sectionConfidence: [],
      warnings: [],
      statistics: {
        totalItems:
          restored.resumeData.education.length +
          restored.resumeData.workExperience.length +
          restored.resumeData.projects.length +
          restored.resumeData.activities.length +
          Object.keys(restored.resumeData.customSections || {}).length,
        sectionsDetected: restored.resumeData.sectionOrder.length,
        customSectionsCount: Object.keys(restored.resumeData.customSections || {}).length,
        confidenceScore: 100,
        fourFactorConfidence: {
          resumeDetection: 100,
          layoutUnderstanding: 100,
          fieldExtraction: 100,
          contentPreservation: 100,
        },
        warningsCount: 0,
        sourceFormat: validation.fileType,
        fileName: file.name,
        fileSizeFormatted: validation.fileSizeFormatted || '',
        coverageRatio: 1.0,
      },
      isApplicationRestore: true,
      snapshotMetadata: {
        templateName: restored.templateId,
        paperSize:
          typeof snapshot.template?.settings?.paperSize === 'string'
            ? snapshot.template.settings.paperSize
            : undefined,
        exportedAt: snapshot.exportedAt,
        sectionCount: restored.resumeData.sectionOrder.length,
        hasIntegrityVerified: true,
      },
    };
  }

  if (provenance.isApplicationExport && !provenance.snapshot && provenance.error) {
    console.warn('Application snapshot failed verification:', provenance.error);
    emit('reading', 15, 'Embedded resume data could not be verified. Analyzing document layout instead...');
    await yieldFrame(60);
  }

  // ----------------------------------------------------
  // Stage 2: Raw Document Reading & Token Extraction (Universal Resume Importer)
  // ----------------------------------------------------
  emit('reading', 15, 'Reading document content and typography...');
  updateStage('reading', 'in-progress', 'Extracting text and spatial coordinates...');
  emit('reading', 18, 'Extracting text tokens and font styling...');

  const extractionResult =
    validation.fileType === 'pdf'
      ? await extractPdfTokens(file)
      : await extractDocxTokens(file);

  if (extractionResult.tokens.length === 0 && extractionResult.lines.length === 0) {
    const readErr =
      validation.fileType === 'pdf'
        ? 'Could not extract selectable text from this PDF. It may be scanned or image-based.'
        : 'The document appears to be empty or unreadable.';
    updateStage('reading', 'failed', readErr);
    emit('reading', 18, readErr, { error: readErr });
    throw new Error(readErr);
  }

  const pagesCount = extractionResult.pagesCount || 1;
  const documentValidation = validateResumeDocument(
    extractionResult.rawText,
    extractionResult.lines,
    extractionResult.tokens
  );

  updateStage(
    'reading',
    'completed',
    `${pagesCount} page${pagesCount > 1 ? 's' : ''} · ${documentValidation.confidence}% Resume Match`
  );
  emit('layout', 28, 'Analyzing page layout geometry & column gutters...', {
    pagesCount,
    documentValidation,
  });
  await yieldFrame(70);

  // ----------------------------------------------------
  // Stage 3: Layout Analysis & Column Detection
  // ----------------------------------------------------
  updateStage('layout', 'in-progress', 'Detecting columns and sidebar structures...');
  emit('layout', 35, 'Detecting column boundaries and gutters...', { pagesCount });

  const pageDims = 'pageDimensions' in extractionResult ? (extractionResult as any).pageDimensions : [];
  const layoutResult = reconstructDocumentReadingOrder(
    extractionResult.tokens,
    extractionResult.pagesCount,
    pageDims
  );

  const layoutLabel =
    layoutResult.layoutType === 'sidebar-left'
      ? 'Left Sidebar layout'
      : layoutResult.layoutType === 'sidebar-right'
      ? 'Right Sidebar layout'
      : layoutResult.layoutType === 'two-column-equal'
      ? '2-Column layout'
      : 'Single Column layout';

  updateStage('layout', 'completed', layoutLabel);
  emit('reading-order', 44, 'Reconstructing logical reading stream...', {
    detectedLayout: layoutResult.layoutType,
    pagesCount,
  });
  await yieldFrame(70);

  // ----------------------------------------------------
  // Stage 4: Reading Order Reconstruction
  // ----------------------------------------------------
  updateStage('reading-order', 'in-progress', 'Sequencing headers, body, and sidebars...');
  emit('reading-order', 50, 'Sequencing layout blocks across pages...');

  const orderedLines = layoutResult.orderedLines.length > 0 ? layoutResult.orderedLines : extractionResult.lines;
  updateStage('reading-order', 'completed', `${orderedLines.length} text lines ordered`);
  emit('sections', 56, 'Segmenting and classifying resume sections...');
  await yieldFrame(70);

  // ----------------------------------------------------
  // Stage 5: Section Detection & Block Segmentation
  // ----------------------------------------------------
  updateStage('sections', 'in-progress', 'Identifying section headings...');
  emit('sections', 62, 'Detecting canonical and custom section boundaries...');

  const blocks = segmentOrderedLinesIntoBlocks(orderedLines);

  for (const block of blocks) {
    if (block.type !== 'personal') {
      const isCustom = block.type === 'custom' || block.type === 'unknown';
      detectedSections.push({
        id: block.id,
        title: block.suggestedCustomTitle || block.originalHeading,
        type: block.type,
        isCustom,
      });
    }
  }

  updateStage('sections', 'completed', `${blocks.length} sections identified`);
  emit('personal', 68, 'Extracting personal contact details...', {
    detectedSections: [...detectedSections],
  });
  await yieldFrame(70);

  // ----------------------------------------------------
  // Stage 6: Extraction of Personal Information
  // ----------------------------------------------------
  updateStage('personal', 'in-progress', 'Parsing name, email, phone, location...');
  const personalLines: string[] = [];
  for (const b of blocks) {
    if (b.type === 'personal' || b.type === 'summary') {
      personalLines.push(...b.lines);
    }
  }

  const { personalInfo, classified: personalClassified } = parsePersonalInfo(personalLines);
  const allClassifiedItems: ClassifiedContentItem[] = [...personalClassified];

  let personalFieldCount = 0;
  if (personalInfo.fullName) personalFieldCount++;
  if (personalInfo.email) personalFieldCount++;
  if (personalInfo.phone) personalFieldCount++;
  if (personalInfo.location) personalFieldCount++;
  if (personalInfo.linkedin) personalFieldCount++;
  if (personalInfo.github) personalFieldCount++;
  totalItemsDetected += personalFieldCount;

  updateStage('personal', 'completed', `${personalFieldCount} contact fields`);
  emit('education', 74, 'Extracting education credentials...', {
    totalItemsDetected,
  });
  await yieldFrame(60);

  // ----------------------------------------------------
  // Stage 7: Education Extraction
  // ----------------------------------------------------
  const eduBlocks = blocks.filter((b) => b.type === 'education');
  const education: ReturnType<typeof parseEducationEntries>['entries'] = [];

  if (eduBlocks.length > 0) {
    updateStage('education', 'in-progress', 'Parsing degrees, institutions, dates...');
    for (const b of eduBlocks) {
      const { entries, classified } = parseEducationEntries(b.lines);
      education.push(...entries);
      allClassifiedItems.push(...classified);
    }
    totalItemsDetected += education.length;
    updateStage('education', 'completed', `${education.length} degree${education.length === 1 ? '' : 's'}`);
  } else {
    updateStage('education', 'skipped', 'Not present');
  }

  emit('experience', 80, 'Extracting work experience & responsibilities...', {
    totalItemsDetected,
  });
  await yieldFrame(60);

  // ----------------------------------------------------
  // Stage 8: Work Experience Extraction
  // ----------------------------------------------------
  const workBlocks = blocks.filter((b) => b.type === 'workExperience');
  const workExperience: ReturnType<typeof parseWorkExperienceEntries>['entries'] = [];

  if (workBlocks.length > 0) {
    updateStage('experience', 'in-progress', 'Parsing positions, companies, bullet points...');
    for (const b of workBlocks) {
      const { entries, classified } = parseWorkExperienceEntries(b.lines);
      workExperience.push(...entries);
      allClassifiedItems.push(...classified);
    }
    totalItemsDetected += workExperience.length;
    updateStage('experience', 'completed', `${workExperience.length} position${workExperience.length === 1 ? '' : 's'}`);
  } else {
    updateStage('experience', 'skipped', 'Not present');
  }

  emit('projects', 85, 'Extracting projects & key achievements...', {
    totalItemsDetected,
  });
  await yieldFrame(60);

  // ----------------------------------------------------
  // Stage 9: Projects Extraction
  // ----------------------------------------------------
  const projBlocks = blocks.filter((b) => b.type === 'projects');
  const projects: ReturnType<typeof parseProjectEntries>['entries'] = [];

  if (projBlocks.length > 0) {
    updateStage('projects', 'in-progress', 'Parsing project names and tech stacks...');
    for (const b of projBlocks) {
      const { entries, classified } = parseProjectEntries(b.lines);
      projects.push(...entries);
      allClassifiedItems.push(...classified);
    }
    totalItemsDetected += projects.length;
    updateStage('projects', 'completed', `${projects.length} project${projects.length === 1 ? '' : 's'}`);
  } else {
    updateStage('projects', 'skipped', 'Not present');
  }

  emit('skills', 90, 'Extracting skills, certifications, and tools...', {
    totalItemsDetected,
  });
  await yieldFrame(60);

  // ----------------------------------------------------
  // Stage 10: Skills & Certifications Extraction
  // ----------------------------------------------------
  updateStage('skills', 'in-progress', 'Categorizing technologies and credentials...');
  const customSectionsMap: Record<string, CustomSection> = {};
  const sectionOrder: SectionId[] = ['personal'];

  const rawSkillsLines: string[] = [];
  const rawCertLines: string[] = [];
  const rawLangLines: string[] = [];
  const activities: ReturnType<typeof parseActivityEntries>['entries'] = [];

  for (const block of blocks) {
    if (block.type === 'skills') {
      rawSkillsLines.push(...block.lines);
      const { customSection, classified } = parseSkillsCustomSection(block);
      customSectionsMap[customSection.id] = customSection;
      totalItemsDetected += customSection.entries.length;
      if (!sectionOrder.includes(customSection.id)) {
        sectionOrder.push(customSection.id);
      }
      allClassifiedItems.push(...classified);
    } else if (block.type === 'certifications') {
      rawCertLines.push(...block.lines);
      const { customSection, classified } = parseListCustomSection(
        block,
        block.originalHeading || 'CERTIFICATIONS & TRAINING'
      );
      customSectionsMap[customSection.id] = customSection;
      totalItemsDetected += customSection.entries.length;
      if (!sectionOrder.includes(customSection.id)) {
        sectionOrder.push(customSection.id);
      }
      allClassifiedItems.push(...classified);
    } else if (block.type === 'awards') {
      const { customSection, classified } = parseListCustomSection(
        block,
        block.originalHeading || 'ACHIEVEMENTS'
      );
      customSectionsMap[customSection.id] = customSection;
      totalItemsDetected += customSection.entries.length;
      if (!sectionOrder.includes(customSection.id)) {
        sectionOrder.push(customSection.id);
      }
      allClassifiedItems.push(...classified);
    } else if (block.type === 'activities') {
      const { entries, classified } = parseActivityEntries(block.lines);
      activities.push(...entries);
      totalItemsDetected += entries.length;
      if (!sectionOrder.includes('activities')) {
        sectionOrder.push('activities');
      }
      allClassifiedItems.push(...classified);
    } else if (block.type === 'workExperience') {
      if (!sectionOrder.includes('workExperience')) {
        sectionOrder.push('workExperience');
      }
    } else if (block.type === 'projects') {
      if (!sectionOrder.includes('projects')) {
        sectionOrder.push('projects');
      }
    } else if (block.type === 'education') {
      if (!sectionOrder.includes('education')) {
        sectionOrder.push('education');
      }
    }
  }

  const additional = parseAdditionalInfo(rawSkillsLines, rawCertLines, rawLangLines);
  updateStage('skills', 'completed', 'Skills & certs mapped');

  emit('custom', 94, 'Structuring custom sections & preserving headings...', {
    totalItemsDetected,
  });
  await yieldFrame(60);

  // ----------------------------------------------------
  // Stage 11: Custom Sections Extraction
  // ----------------------------------------------------
  updateStage('custom', 'in-progress', 'Preserving non-standard sections...');
  const customBlocks = blocks.filter(
    (b) =>
      b.type === 'volunteer' ||
      b.type === 'publications' ||
      b.type === 'languages' ||
      b.type === 'references' ||
      b.type === 'custom' ||
      b.type === 'unknown'
  );

  if (customBlocks.length > 0) {
    for (const block of customBlocks) {
      const { customSection, classified } = parseCustomSection(block);
      customSectionsMap[customSection.id] = customSection;
      totalItemsDetected += customSection.entries.length;
      if (!sectionOrder.includes(customSection.id)) {
        sectionOrder.push(customSection.id);
      }
      allClassifiedItems.push(...classified);
    }
    updateStage('custom', 'completed', `${customBlocks.length} custom section${customBlocks.length === 1 ? '' : 's'}`);
  } else {
    updateStage('custom', 'skipped', 'None required');
  }

  emit('validation', 97, 'Auditing content coverage & calculating confidence...', {
    totalItemsDetected,
  });
  await yieldFrame(60);

  // ----------------------------------------------------
  // Stage 12: Content Validation & Final Schema
  // ----------------------------------------------------
  updateStage('validation', 'in-progress', 'Comparing source words against structured model...');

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

  const { warnings, statistics, needsReviewItems, sectionConfidence, coverageAudit } = calculateConfidenceAndWarnings(
    resumeData,
    blocks,
    allClassifiedItems,
    extractionResult.rawText,
    file.name,
    file.size,
    (validation.fileType === 'docx' ? 'docx' : 'pdf'),
    extractionResult.isScannedOrImageOnly,
    layoutResult.layoutType,
    documentValidation
  );

  const coveragePct = Math.round((coverageAudit?.coverageRatio || 1) * 100);
  updateStage('validation', 'completed', `${coveragePct}% content coverage`);
  updateStage('preparing', 'completed', `${statistics.totalItems} items ready`);

  emit('complete', 100, 'Import completed successfully!', {
    totalItemsDetected: statistics.totalItems,
  });
  await yieldFrame(80);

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
    documentValidation,
    isScannedPdf: extractionResult.isScannedOrImageOnly,
  };
}
