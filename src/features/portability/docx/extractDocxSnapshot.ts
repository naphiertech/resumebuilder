import JSZip from 'jszip';
import { SnapshotExtractionResult, MAX_SNAPSHOT_SIZE_BYTES } from '../types';
import { validateResumeSnapshot } from '../validator';
import { DOCX_SNAPSHOT_ENTRY_PATH } from './embedDocxSnapshot';

/**
 * Inspects a DOCX document package for an embedded Naphix Resume Snapshot.
 * Fast-path check: does not invoke Mammoth or XML token extraction if snapshot exists.
 */
export async function extractResumeSnapshotFromDocx(
  fileOrBytes: File | Blob | ArrayBuffer | Uint8Array
): Promise<SnapshotExtractionResult> {
  try {
    const data =
      fileOrBytes instanceof Blob
        ? await fileOrBytes.arrayBuffer()
        : fileOrBytes;

    if (!data || (data as any).byteLength === 0 || (data as any).length === 0) {
      return {
        isApplicationExport: false,
        sourceFormat: 'docx',
        error: 'DOCX file is empty.',
      };
    }

    let zip: JSZip;
    try {
      zip = await JSZip.loadAsync(data);
    } catch {
      return {
        isApplicationExport: false,
        sourceFormat: 'docx',
        error: 'Unable to open DOCX package as a valid ZIP archive.',
      };
    }

    // Check potential snapshot file paths
    const candidates = [
      DOCX_SNAPSHOT_ENTRY_PATH,
      'customXml/resume-builder-data.json',
      'docProps/resume-builder-data.json',
      'word/resume-builder-data.json',
    ];

    let targetFile: JSZip.JSZipObject | null = null;
    for (const path of candidates) {
      const entry = zip.file(path);
      if (entry) {
        targetFile = entry;
        break;
      }
    }

    if (!targetFile) {
      return {
        isApplicationExport: false,
        sourceFormat: 'docx',
      };
    }

    const declaredSize = (targetFile as any)._data?.uncompressedSize;
    if (typeof declaredSize === 'number' && declaredSize > MAX_SNAPSHOT_SIZE_BYTES) {
      return {
        isApplicationExport: true,
        sourceFormat: 'docx',
        validationResult: {
          valid: false,
          reason: 'oversized',
          error: `Embedded DOCX snapshot exceeds maximum safety size (${MAX_SNAPSHOT_SIZE_BYTES} bytes).`,
        },
        error: 'Embedded DOCX snapshot exceeds maximum safety size.',
      };
    }

    const snapshotBytes = await targetFile.async('uint8array');
    if (snapshotBytes.byteLength > MAX_SNAPSHOT_SIZE_BYTES) {
      return {
        isApplicationExport: true,
        sourceFormat: 'docx',
        validationResult: {
          valid: false,
          reason: 'oversized',
          error: `Embedded DOCX snapshot exceeds maximum safety size (${MAX_SNAPSHOT_SIZE_BYTES} bytes).`,
        },
        error: 'Embedded DOCX snapshot exceeds maximum safety size.',
      };
    }
    const snapshotRawJson = new TextDecoder('utf-8').decode(snapshotBytes);

    let parsed: any;
    try {
      parsed = JSON.parse(snapshotRawJson);
    } catch {
      return {
        isApplicationExport: true,
        sourceFormat: 'docx',
        rawJson: snapshotRawJson,
        validationResult: {
          valid: false,
          reason: 'invalid_schema',
          error: 'Embedded DOCX JSON snapshot is malformed.',
        },
        error: 'Embedded DOCX JSON snapshot is malformed.',
      };
    }

    const validation = await validateResumeSnapshot(parsed);
    if (!validation.valid || !validation.snapshot) {
      return {
        isApplicationExport: true,
        sourceFormat: 'docx',
        rawJson: snapshotRawJson,
        validationResult: validation,
        error: validation.error || 'Snapshot validation failed.',
      };
    }

    return {
      isApplicationExport: true,
      sourceFormat: 'docx',
      snapshot: validation.snapshot,
      validationResult: validation,
      rawJson: snapshotRawJson,
    };
  } catch (err: any) {
    console.error('Error during DOCX snapshot extraction:', err);
    return {
      isApplicationExport: false,
      sourceFormat: 'docx',
      error: err.message || 'Unexpected error inspecting DOCX snapshot.',
    };
  }
}
