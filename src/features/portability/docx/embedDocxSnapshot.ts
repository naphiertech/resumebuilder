import JSZip from 'jszip';
import { ResumeSnapshot } from '../types';

export const DOCX_SNAPSHOT_ENTRY_PATH = 'customXml/resume-builder-data.json';

/**
 * Embeds a validated ResumeSnapshot into a generated DOCX document as a custom XML/JSON part.
 * Preserves Word compatibility, formatting, and editability without triggering repair warnings.
 */
export async function embedResumeSnapshotInDocx(
  docxBytesOrBlob: Blob | ArrayBuffer | Uint8Array,
  snapshot: ResumeSnapshot
): Promise<Blob> {
  const data =
    docxBytesOrBlob instanceof Blob
      ? await docxBytesOrBlob.arrayBuffer()
      : docxBytesOrBlob;

  const zip = await JSZip.loadAsync(data);

  const snapshotJson = JSON.stringify(snapshot, null, 2);
  zip.file(DOCX_SNAPSHOT_ENTRY_PATH, snapshotJson);

  const modifiedDocxBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    compression: 'DEFLATE',
  });

  return modifiedDocxBlob;
}
