import { ResumeData } from '../../resume/types/resume';
import { 
  ParsedSectionBlock, 
  ImportWarning, 
  ImportStatistics, 
  ClassifiedContentItem, 
  NeedsReviewItem, 
  SectionConfidenceInfo,
  FieldConfidence,
  CoverageAuditResult,
  PageLayoutType,
  ResumeDocumentValidationResult,
  FourFactorConfidence
} from '../types';

export function calculateConfidenceAndWarnings(
  resumeData: ResumeData,
  blocks: ParsedSectionBlock[],
  _classifiedItems: ClassifiedContentItem[],
  rawText: string,
  fileName: string,
  fileSize: number,
  sourceFormat: 'pdf' | 'docx',
  isScanned?: boolean,
  layoutType: PageLayoutType = 'single-column',
  documentValidation?: ResumeDocumentValidationResult
): {
  warnings: ImportWarning[];
  statistics: ImportStatistics;
  needsReviewItems: NeedsReviewItem[];
  sectionConfidence: SectionConfidenceInfo[];
  coverageAudit: CoverageAuditResult;
} {
  const warnings: ImportWarning[] = [];
  const needsReviewItems: NeedsReviewItem[] = [];
  const sectionConfidence: SectionConfidenceInfo[] = [];
  let scorePoints = 100;

  // 1. Scanned Document Warning
  if (isScanned) {
    warnings.push({
      id: 'warn-scanned',
      type: 'scanned_pdf',
      title: 'Scanned or Image-Based Document',
      message: 'This document contains little or no selectable text. Information extraction was limited and may require manual review.',
      suggestedAction: 'Review fields manually or upload a text-based document.',
    });
    scorePoints -= 60;
  }

  // 2. Personal Info Confidence Assessment
  let personalConfidence = 100;
  const personalFields: FieldConfidence[] = [];

  if (resumeData.personalInfo.fullName) {
    personalFields.push({ fieldName: 'Full Name', value: resumeData.personalInfo.fullName, confidenceLevel: 'high', confidenceScore: 98 });
  } else {
    personalConfidence -= 40;
    scorePoints -= 15;
    warnings.push({
      id: 'warn-no-name',
      type: 'unmapped_text',
      title: 'Full Name not found',
      message: 'Could not confidently identify the candidate name in the document header.',
      suggestedAction: 'Please enter your full name in the editor.',
    });
  }

  if (resumeData.personalInfo.email) {
    personalFields.push({ fieldName: 'Email', value: resumeData.personalInfo.email, confidenceLevel: 'high', confidenceScore: 99 });
  }
  if (resumeData.personalInfo.phone) {
    personalFields.push({ fieldName: 'Phone', value: resumeData.personalInfo.phone, confidenceLevel: 'high', confidenceScore: 95 });
  }
  if (resumeData.personalInfo.location) {
    personalFields.push({ fieldName: 'Location', value: resumeData.personalInfo.location, confidenceLevel: 'high', confidenceScore: 90 });
  }

  if (!resumeData.personalInfo.email && !resumeData.personalInfo.phone) {
    personalConfidence -= 30;
    scorePoints -= 10;
    warnings.push({
      id: 'warn-no-contact',
      type: 'unmapped_text',
      title: 'Contact details missing',
      message: 'No email address or phone number could be extracted from the header.',
      suggestedAction: 'Check personal information after import.',
    });
  }

  sectionConfidence.push({
    sectionType: 'personal',
    sectionTitle: 'Personal Information',
    itemCount: personalFields.length,
    confidenceLevel: personalConfidence >= 80 ? 'high' : personalConfidence >= 50 ? 'medium' : 'low',
    confidenceScore: personalConfidence,
    fieldConfidences: personalFields,
  });

  // 3. Education Confidence Assessment
  if (resumeData.education.length > 0) {
    const hasIncomplete = resumeData.education.some((e) => !e.degree || !e.institution);
    const eduFields: FieldConfidence[] = resumeData.education.map((e) => ({
      fieldName: `${e.degree} — ${e.institution}`,
      value: e.year || '',
      confidenceLevel: e.degree && e.institution ? 'high' : 'medium',
      confidenceScore: e.degree && e.institution ? 98 : 75,
    }));

    sectionConfidence.push({
      sectionType: 'education',
      sectionTitle: 'Education',
      itemCount: resumeData.education.length,
      confidenceLevel: hasIncomplete ? 'medium' : 'high',
      confidenceScore: hasIncomplete ? 75 : 98,
      fieldConfidences: eduFields,
    });
  }

  // 4. Work Experience Confidence Assessment
  if (resumeData.workExperience.length > 0) {
    const workMissingDates = resumeData.workExperience.filter(
      (w) => !w.startDate && !w.endDate && !w.isCurrent
    );
    if (workMissingDates.length > 0) {
      warnings.push({
        id: 'warn-work-dates',
        type: 'missing_dates',
        title: `${workMissingDates.length} Work Experience item(s) missing dates`,
        message: 'Some employment positions did not have recognized date ranges.',
        suggestedAction: 'Add start/end dates in the Work Experience section.',
      });
      scorePoints -= 5;
    }

    const workFields: FieldConfidence[] = resumeData.workExperience.map((w) => ({
      fieldName: `${w.position} at ${w.company}`,
      value: w.startDate ? `${w.startDate} – ${w.endDate || 'Present'}` : 'No date',
      confidenceLevel: w.startDate ? 'high' : 'medium',
      confidenceScore: w.startDate ? 98 : 80,
    }));

    sectionConfidence.push({
      sectionType: 'workExperience',
      sectionTitle: 'Work Experience',
      itemCount: resumeData.workExperience.length,
      confidenceLevel: workMissingDates.length > 0 ? 'medium' : 'high',
      confidenceScore: workMissingDates.length > 0 ? 80 : 98,
      fieldConfidences: workFields,
    });
  }

  // 5. Projects Confidence Assessment
  if (resumeData.projects.length > 0) {
    const projFields: FieldConfidence[] = resumeData.projects.map((p) => ({
      fieldName: p.name,
      value: p.type || '',
      confidenceLevel: 'high',
      confidenceScore: 98,
    }));

    sectionConfidence.push({
      sectionType: 'projects',
      sectionTitle: 'Projects',
      itemCount: resumeData.projects.length,
      confidenceLevel: 'high',
      confidenceScore: 98,
      fieldConfidences: projFields,
    });
  }

  // 6. Custom Sections & Canonical Sections
  for (const block of blocks) {
    if (['skills', 'certifications', 'awards', 'activities', 'volunteer', 'publications', 'languages'].includes(block.type)) {
      sectionConfidence.push({
        sectionType: block.type,
        sectionTitle: block.originalHeading,
        itemCount: block.lines.length,
        confidenceLevel: 'high',
        confidenceScore: 95,
      });
    } else if (block.type === 'custom' || block.type === 'unknown') {
      const isKnownCustom = /awards|honors|publications|volunteer|community|leadership|languages|references|affiliations/i.test(
        block.originalHeading
      );

      const confidenceLevel = isKnownCustom ? 'medium' : 'low';
      const confidenceScore = isKnownCustom ? 80 : 55;

      sectionConfidence.push({
        sectionType: 'custom',
        sectionTitle: block.originalHeading,
        itemCount: block.lines.length,
        confidenceLevel,
        confidenceScore,
      });

      if (confidenceLevel === 'low') {
        needsReviewItems.push({
          id: `review-${block.id}`,
          originalText: block.originalHeading,
          detectedType: 'unclassified',
          confidenceLevel,
          confidenceScore,
          suggestedDestination: 'Custom Section: ' + block.originalHeading,
          availableActions: [
            {
              actionId: 'keep_custom',
              label: 'Keep as Custom Section',
              targetSection: block.originalHeading,
            },
            {
              actionId: 'move_to_skills',
              label: 'Move to Skills',
              targetSection: 'additional.technicalSkills',
            },
            {
              actionId: 'exclude',
              label: 'Exclude',
              targetSection: 'exclude',
            },
          ],
        });
      }
    }
  }

  // 7. Content Extraction Integrity Check (Information Loss Detection)
  const rawWords = (rawText.toLowerCase().match(/[a-z0-9]{3,}/g) || []);
  const structuredText = [
    resumeData.personalInfo.fullName,
    resumeData.personalInfo.location,
    resumeData.personalInfo.email,
    resumeData.personalInfo.phone,
    resumeData.education.map((e) => `${e.degree} ${e.institution} ${e.year} ${e.coursework || ''}`).join(' '),
    resumeData.workExperience.map((w) => `${w.position} ${w.company} ${w.highlights.join(' ')}`).join(' '),
    resumeData.projects.map((p) => `${p.name} ${p.type || ''} ${p.highlights.join(' ')}`).join(' '),
    resumeData.activities.map((a) => `${a.role} ${a.organization} ${a.highlights.join(' ')}`).join(' '),
    resumeData.additional.technicalSkills,
    resumeData.additional.certifications,
    resumeData.additional.languages,
    Object.values(resumeData.customSections || {})
      .map((c) => c.entries.map((e) => Object.values(e.values).join(' ')).join(' '))
      .join(' '),
  ]
    .join(' ')
    .toLowerCase();

  const structuredWords = new Set(structuredText.match(/[a-z0-9]{3,}/g) || []);
  const uniqueRawWords = Array.from(new Set(rawWords));
  const matchedWords = uniqueRawWords.filter((w) => structuredWords.has(w));
  const unmatchedWords = uniqueRawWords.filter((w) => !structuredWords.has(w));
  const coverageRatio = uniqueRawWords.length > 0 ? matchedWords.length / uniqueRawWords.length : 1;

  if (coverageRatio < 0.65 && !isScanned) {
    warnings.push({
      id: 'warn-content-loss',
      type: 'unmapped_text',
      title: 'Some Content May Require Review',
      message: `Extracted content coverage is ${(coverageRatio * 100).toFixed(0)}%. Some text fragments may not have been fully assigned to standard fields.`,
      suggestedAction: 'Please verify all imported entries in the editor.',
    });
  }

  const coverageAudit: CoverageAuditResult = {
    rawWordsCount: uniqueRawWords.length,
    structuredWordsCount: structuredWords.size,
    matchedWordsCount: matchedWords.length,
    coverageRatio,
    unmatchedTokens: unmatchedWords.slice(0, 20),
  };

  const totalItems =
    (resumeData.personalInfo.fullName ? 1 : 0) +
    resumeData.education.length +
    resumeData.workExperience.length +
    resumeData.projects.length +
    resumeData.activities.length +
    Object.values(resumeData.customSections || {}).reduce((acc, sec) => acc + sec.entries.length, 0);

  const customSectionsCount = Object.keys(resumeData.customSections || {}).length;

  const fileSizeFormatted =
    fileSize < 1024 * 1024
      ? `${(fileSize / 1024).toFixed(1)} KB`
      : `${(fileSize / (1024 * 1024)).toFixed(1)} MB`;

  // Calculate Four-Factor Confidence Scores:
  // 1. Resume Detection: From multi-signal validator
  const resumeDetection = documentValidation
    ? documentValidation.confidence
    : (isScanned ? 35 : Math.max(10, Math.min(100, scorePoints)));

  // 2. Layout Understanding: Structural clarity, multi-column and block coherence
  let layoutScore = isScanned ? 45 : 95;
  if (layoutType === 'two-column-equal' || layoutType === 'sidebar-left' || layoutType === 'sidebar-right') {
    layoutScore = Math.min(98, layoutScore + 3);
  }
  if (blocks.length >= 3) {
    layoutScore = Math.min(98, layoutScore + 2);
  }
  const layoutUnderstanding = isScanned ? 40 : Math.max(50, Math.min(99, layoutScore));

  // 3. Field Extraction: Average of field and section confidences
  const sectionScores = sectionConfidence.map((s) => s.confidenceScore);
  const avgSectionScore = sectionScores.length > 0
    ? sectionScores.reduce((a, b) => a + b, 0) / sectionScores.length
    : 85;
  const fieldExtraction = Math.max(20, Math.min(99, Math.round(avgSectionScore)));

  // 4. Content Preservation: Coverage audit percentage
  const contentPreservation = Math.max(10, Math.min(100, Math.round(coverageRatio * 100)));

  const fourFactorConfidence: FourFactorConfidence = {
    resumeDetection,
    layoutUnderstanding,
    fieldExtraction,
    contentPreservation,
  };

  const statistics: ImportStatistics = {
    totalItems,
    sectionsDetected: blocks.length,
    customSectionsCount,
    confidenceScore: Math.max(10, Math.min(100, scorePoints)),
    fourFactorConfidence,
    warningsCount: warnings.length + needsReviewItems.length,
    sourceFormat,
    fileName,
    fileSizeFormatted,
    layoutDetected: layoutType,
    coverageRatio,
  };

  return { warnings, statistics, needsReviewItems, sectionConfidence, coverageAudit };
}
