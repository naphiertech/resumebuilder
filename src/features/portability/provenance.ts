import { SnapshotExtractionResult } from './types';
import { extractResumeSnapshotFromPdf } from './pdf/extractPdfSnapshot';
import { extractResumeSnapshotFromDocx } from './docx/extractDocxSnapshot';
import { importNativeProjectFile } from './native/nresume';

/**
 * Inspects any incoming resume file to determine if it is an application export with
 * an embedded ResumeSnapshot, before any text parsing or layout analysis is executed.
 */
export async function inspectDocumentProvenance(file: File): Promise<SnapshotExtractionResult> {
  if (!file) {
    return {
      isApplicationExport: false,
      sourceFormat: 'unknown',
      error: 'No file provided.',
    };
  }

  const name = file.name.toLowerCase();

  if (name.endsWith('.pdf')) {
    return extractResumeSnapshotFromPdf(file);
  }

  if (name.endsWith('.docx')) {
    return extractResumeSnapshotFromDocx(file);
  }

  if (name.endsWith('.nresume') || name.endsWith('.json')) {
    return importNativeProjectFile(file);
  }

  return {
    isApplicationExport: false,
    sourceFormat: 'unknown',
  };
}
