import {
  PDFDocument,
  PDFName,
  PDFDict,
  PDFArray,
  PDFStream,
  PDFRef,
  PDFHexString,
  PDFString,
  decodePDFRawStream,
} from 'pdf-lib';
import { SnapshotExtractionResult } from '../types';
import { validateResumeSnapshot } from '../validator';
import { PDF_ATTACHMENT_FILENAME } from './embedPdfSnapshot';

function decodePdfString(obj: any): string {
  if (!obj) return '';
  if (obj instanceof PDFHexString || obj instanceof PDFString) {
    try {
      return obj.decodeText();
    } catch {
      return obj.toString();
    }
  }
  return obj.toString ? obj.toString() : String(obj);
}

/**
 * Inspects a PDF document for an embedded Naphix Resume Snapshot.
 * Fast-path check: does not execute text extraction, OCR, or layout reconstruction.
 */
export async function extractResumeSnapshotFromPdf(
  fileOrBytes: File | Blob | ArrayBuffer | Uint8Array
): Promise<SnapshotExtractionResult> {
  try {
    const bytes =
      fileOrBytes instanceof Blob
        ? new Uint8Array(await fileOrBytes.arrayBuffer())
        : fileOrBytes instanceof ArrayBuffer
        ? new Uint8Array(fileOrBytes)
        : fileOrBytes;

    if (!bytes || bytes.length === 0) {
      return {
        isApplicationExport: false,
        sourceFormat: 'pdf',
        error: 'PDF file is empty.',
      };
    }

    // Load PDF structure
    let pdfDoc: PDFDocument;
    try {
      pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    } catch {
      return {
        isApplicationExport: false,
        sourceFormat: 'pdf',
        error: 'Unable to parse PDF document structure.',
      };
    }

    const catalog = pdfDoc.catalog;
    if (!catalog) {
      return { isApplicationExport: false, sourceFormat: 'pdf' };
    }

    let snapshotRawJson: string | null = null;

    // 1. Check Names -> EmbeddedFiles
    const namesRaw = catalog.get(PDFName.of('Names'));
    if (namesRaw) {
      const namesDict =
        namesRaw instanceof PDFRef
          ? (pdfDoc.context.lookup(namesRaw) as PDFDict)
          : (namesRaw as PDFDict);

      if (namesDict && namesDict instanceof PDFDict) {
        const embeddedFilesRaw = namesDict.get(PDFName.of('EmbeddedFiles'));
        if (embeddedFilesRaw) {
          const efDict =
            embeddedFilesRaw instanceof PDFRef
              ? (pdfDoc.context.lookup(embeddedFilesRaw) as PDFDict)
              : (embeddedFilesRaw as PDFDict);

          if (efDict && efDict instanceof PDFDict) {
            const namesArrRaw = efDict.get(PDFName.of('Names'));
            if (namesArrRaw) {
              const namesArr =
                namesArrRaw instanceof PDFRef
                  ? (pdfDoc.context.lookup(namesArrRaw) as PDFArray)
                  : (namesArrRaw as PDFArray);

              if (namesArr && namesArr instanceof PDFArray) {
                for (let i = 0; i < namesArr.size(); i += 2) {
                  const nameObj = namesArr.get(i);
                  const nameStr = decodePdfString(nameObj);

                  const fileSpecRef = namesArr.get(i + 1);
                  const fileSpec =
                    fileSpecRef instanceof PDFRef
                      ? (pdfDoc.context.lookup(fileSpecRef) as PDFDict)
                      : (fileSpecRef as PDFDict);

                  if (!fileSpec || !(fileSpec instanceof PDFDict)) continue;

                  const fObj = fileSpec.get(PDFName.of('F'));
                  const ufObj = fileSpec.get(PDFName.of('UF'));
                  const fStr = decodePdfString(fObj);
                  const ufStr = decodePdfString(ufObj);

                  const isMatch =
                    nameStr.includes('resume-builder-data') ||
                    nameStr.includes(PDF_ATTACHMENT_FILENAME) ||
                    fStr.includes('resume-builder-data') ||
                    fStr.includes(PDF_ATTACHMENT_FILENAME) ||
                    ufStr.includes('resume-builder-data') ||
                    ufStr.includes(PDF_ATTACHMENT_FILENAME);

                  if (isMatch) {
                    const efObj = fileSpec.get(PDFName.of('EF'));
                    const efLookup =
                      efObj instanceof PDFRef
                        ? (pdfDoc.context.lookup(efObj) as PDFDict)
                        : (efObj as PDFDict);

                    if (efLookup && efLookup instanceof PDFDict) {
                      const fStreamRef =
                        efLookup.get(PDFName.of('F')) || efLookup.get(PDFName.of('UF'));
                      const fStream =
                        fStreamRef instanceof PDFRef
                          ? (pdfDoc.context.lookup(fStreamRef) as PDFStream)
                          : (fStreamRef as PDFStream);

                      if (fStream && fStream instanceof PDFStream) {
                        try {
                          const decodedBytes = decodePDFRawStream(fStream as any).decode();
                          snapshotRawJson = new TextDecoder('utf-8').decode(decodedBytes);
                          break;
                        } catch (streamErr) {
                          console.warn('Failed to decode embedded PDF stream:', streamErr);
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    // 2. Fallback check: Catalog -> AF (Associated Files array)
    if (!snapshotRawJson) {
      const afRaw = catalog.get(PDFName.of('AF'));
      if (afRaw) {
        const afArr =
          afRaw instanceof PDFRef
            ? (pdfDoc.context.lookup(afRaw) as PDFArray)
            : (afRaw as PDFArray);

        if (afArr && afArr instanceof PDFArray) {
          for (let i = 0; i < afArr.size(); i++) {
            const fileSpecRef = afArr.get(i);
            const fileSpec =
              fileSpecRef instanceof PDFRef
                ? (pdfDoc.context.lookup(fileSpecRef) as PDFDict)
                : (fileSpecRef as PDFDict);

            if (!fileSpec || !(fileSpec instanceof PDFDict)) continue;

            const fObj = fileSpec.get(PDFName.of('F'));
            const ufObj = fileSpec.get(PDFName.of('UF'));
            const fStr = decodePdfString(fObj);
            const ufStr = decodePdfString(ufObj);

            if (
              fStr.includes('resume-builder-data') ||
              fStr.includes(PDF_ATTACHMENT_FILENAME) ||
              ufStr.includes('resume-builder-data') ||
              ufStr.includes(PDF_ATTACHMENT_FILENAME)
            ) {
              const efObj = fileSpec.get(PDFName.of('EF'));
              const efLookup =
                efObj instanceof PDFRef
                  ? (pdfDoc.context.lookup(efObj) as PDFDict)
                  : (efObj as PDFDict);

              if (efLookup && efLookup instanceof PDFDict) {
                const fStreamRef =
                  efLookup.get(PDFName.of('F')) || efLookup.get(PDFName.of('UF'));
                const fStream =
                  fStreamRef instanceof PDFRef
                    ? (pdfDoc.context.lookup(fStreamRef) as PDFStream)
                    : (fStreamRef as PDFStream);

                if (fStream && fStream instanceof PDFStream) {
                  try {
                    const decodedBytes = decodePDFRawStream(fStream as any).decode();
                    snapshotRawJson = new TextDecoder('utf-8').decode(decodedBytes);
                    break;
                  } catch (streamErr) {
                    console.warn('Failed to decode AF stream:', streamErr);
                  }
                }
              }
            }
          }
        }
      }
    }

    if (!snapshotRawJson) {
      return {
        isApplicationExport: false,
        sourceFormat: 'pdf',
      };
    }

    // Parse JSON
    let parsed: any;
    try {
      parsed = JSON.parse(snapshotRawJson);
    } catch {
      return {
        isApplicationExport: true,
        sourceFormat: 'pdf',
        rawJson: snapshotRawJson,
        validationResult: {
          valid: false,
          reason: 'invalid_schema',
          error: 'Embedded PDF JSON snapshot is malformed.',
        },
        error: 'Embedded PDF JSON snapshot is malformed.',
      };
    }

    // Validate Schema and Integrity Checksum
    const validation = await validateResumeSnapshot(parsed);
    if (!validation.valid || !validation.snapshot) {
      return {
        isApplicationExport: true,
        sourceFormat: 'pdf',
        rawJson: snapshotRawJson,
        validationResult: validation,
        error: validation.error || 'Snapshot validation failed.',
      };
    }

    return {
      isApplicationExport: true,
      sourceFormat: 'pdf',
      snapshot: validation.snapshot,
      validationResult: validation,
      rawJson: snapshotRawJson,
    };
  } catch (err: any) {
    console.error('Error during PDF snapshot extraction:', err);
    return {
      isApplicationExport: false,
      sourceFormat: 'pdf',
      error: err.message || 'Unexpected error inspecting PDF snapshot.',
    };
  }
}
