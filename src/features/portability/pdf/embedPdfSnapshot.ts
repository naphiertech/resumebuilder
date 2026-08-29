import { PDFDocument } from 'pdf-lib';
import { ResumeSnapshot, CURRENT_APP_ID } from '../types';

export const PDF_ATTACHMENT_FILENAME = 'resume-builder-data.json';

/**
 * Embeds a validated ResumeSnapshot into a generated PDF document as an embedded file attachment.
 * Preserves the exact visual appearance and layout of the PDF.
 */
export async function embedResumeSnapshotInPdf(
  pdfBytesOrBlob: Blob | ArrayBuffer | Uint8Array,
  snapshot: ResumeSnapshot
): Promise<Blob> {
  const bytes =
    pdfBytesOrBlob instanceof Blob
      ? new Uint8Array(await pdfBytesOrBlob.arrayBuffer())
      : pdfBytesOrBlob instanceof ArrayBuffer
      ? new Uint8Array(pdfBytesOrBlob)
      : pdfBytesOrBlob;

  const pdfDoc = await PDFDocument.load(bytes);

  const snapshotJson = JSON.stringify(snapshot, null, 2);
  const snapshotBytes = new TextEncoder().encode(snapshotJson);

  // Attach standard embedded file (PDF /EmbeddedFiles NameTree)
  await pdfDoc.attach(snapshotBytes, PDF_ATTACHMENT_FILENAME, {
    mimeType: 'application/json',
    description: 'Naphix Resume Structured Snapshot',
    creationDate: new Date(snapshot.exportedAt),
    modificationDate: new Date(snapshot.exportedAt),
  });

  // Set document metadata provenance
  pdfDoc.setProducer('Naphix Resume Builder (https://naphix-resume.netlify.app)');
  pdfDoc.setCreator('Naphix Resume Builder');
  pdfDoc.setKeywords([
    `${CURRENT_APP_ID}:v${snapshot.formatVersion}`,
    `template:${snapshot.template.id}`,
    'naphix-resume',
  ]);

  const modifiedPdfBytes = await pdfDoc.save();
  return new Blob([modifiedPdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}
