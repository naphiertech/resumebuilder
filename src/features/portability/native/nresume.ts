import { ResumeData } from '../../resume/types/resume';
import { SnapshotExtractionResult } from '../types';
import { createResumeSnapshot, CreateSnapshotOptions } from '../serializer';
import { validateResumeSnapshot } from '../validator';

export const NRESUME_EXTENSION = '.nresume';
export const NRESUME_MIME_TYPE = 'application/json';

/**
 * Exports the complete resume state as a native lossless .nresume project file.
 */
export async function exportNativeProjectFile(
  resumeData: ResumeData,
  options: CreateSnapshotOptions = {}
): Promise<Blob> {
  const snapshot = await createResumeSnapshot(resumeData, options);
  const jsonString = JSON.stringify(snapshot, null, 2);
  return new Blob([jsonString], { type: NRESUME_MIME_TYPE });
}

/**
 * Imports and validates a native .nresume project file.
 */
export async function importNativeProjectFile(
  fileOrContent: File | Blob | string
): Promise<SnapshotExtractionResult> {
  try {
    let rawText: string;
    if (typeof fileOrContent === 'string') {
      rawText = fileOrContent;
    } else {
      rawText = await fileOrContent.text();
    }

    if (!rawText.trim()) {
      return {
        isApplicationExport: false,
        sourceFormat: 'nresume',
        error: 'Project file is empty.',
      };
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return {
        isApplicationExport: true,
        sourceFormat: 'nresume',
        rawJson: rawText,
        validationResult: {
          valid: false,
          reason: 'invalid_schema',
          error: 'Native project file does not contain valid JSON.',
        },
        error: 'Invalid JSON format in project file.',
      };
    }

    const validation = await validateResumeSnapshot(parsed);
    if (!validation.valid || !validation.snapshot) {
      return {
        isApplicationExport: true,
        sourceFormat: 'nresume',
        rawJson: rawText,
        validationResult: validation,
        error: validation.error || 'Project file validation failed.',
      };
    }

    return {
      isApplicationExport: true,
      sourceFormat: 'nresume',
      snapshot: validation.snapshot,
      validationResult: validation,
      rawJson: rawText,
    };
  } catch (err: any) {
    return {
      isApplicationExport: false,
      sourceFormat: 'nresume',
      error: err.message || 'Unexpected error reading native project file.',
    };
  }
}
