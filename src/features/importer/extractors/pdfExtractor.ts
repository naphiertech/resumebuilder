import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { LayoutToken } from '../types';

// Configure locally bundled PDF.js worker for browser execution (no unpinned external CDN)
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      '../../../../node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  } catch (e) {
    console.warn('Could not set workerSrc for PDF.js:', e);
  }
}

const MAX_PDF_PAGES = 100;

export interface PdfExtractionResult {
  tokens: LayoutToken[];
  pagesCount: number;
  pageDimensions: { page: number; width: number; height: number }[];
  rawText: string;
  lines: string[];
  isScannedOrImageOnly: boolean;
}

/**
 * Extracts rich layout tokens from a PDF file across all pages.
 * Preserves exact coordinates (x, y, width, height), font size, font weight, and page numbers.
 */
export async function extractPdfTokens(
  fileOrBuffer: File | ArrayBuffer | Uint8Array
): Promise<PdfExtractionResult> {
  let data: Uint8Array;

  if (fileOrBuffer instanceof Uint8Array) {
    data = fileOrBuffer;
  } else if (fileOrBuffer instanceof ArrayBuffer) {
    data = new Uint8Array(fileOrBuffer);
  } else {
    const arrayBuffer = await fileOrBuffer.arrayBuffer();
    data = new Uint8Array(arrayBuffer);
  }

  const loadingTask = pdfjsLib.getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
  });

  const pdfDocument = await loadingTask.promise;
  const numPages = Math.min(pdfDocument.numPages, MAX_PDF_PAGES);
  const allTokens: LayoutToken[] = [];
  const pageDimensions: { page: number; width: number; height: number }[] = [];
  let totalChars = 0;

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.0 });
    pageDimensions.push({
      page: pageNum,
      width: viewport.width,
      height: viewport.height,
    });

    const textContent = await page.getTextContent();

    for (const rawItem of textContent.items) {
      if ('str' in rawItem && rawItem.str) {
        const item = rawItem as any;
        const tx = item.transform; // [scaleX, skewY, skewX, scaleY, transX, transY]
        const x = tx ? tx[4] : 0;
        const y = tx ? tx[5] : 0;
        const fontSize = tx ? Math.abs(tx[0]) || Math.abs(tx[3]) || item.height || 10 : 10;
        const fontName = item.fontName || '';
        const isBold = /bold|black|heavy|semibold|700|800|900/i.test(fontName);
        const isItalic = /italic|oblique/i.test(fontName);

        const tokenText = item.str;
        if (tokenText.trim()) {
          totalChars += tokenText.trim().length;
          allTokens.push({
            text: tokenText,
            page: pageNum,
            x,
            y,
            width: item.width || 0,
            height: item.height || fontSize,
            fontSize,
            fontName,
            fontWeight: isBold ? 'bold' : 'normal',
            isItalic,
          });
        }
      }
    }
  }

  // Generate fallback raw lines by basic grouping
  const linesMap: { y: number; page: number; texts: string[] }[] = [];
  for (const t of allTokens) {
    let found = false;
    for (const row of linesMap) {
      if (row.page === t.page && Math.abs(row.y - t.y) <= 4.0) {
        row.texts.push(t.text);
        found = true;
        break;
      }
    }
    if (!found) {
      linesMap.push({ y: t.y, page: t.page, texts: [t.text] });
    }
  }

  linesMap.sort((a, b) => (a.page !== b.page ? a.page - b.page : b.y - a.y));
  const fallbackLines = linesMap.map((l) => l.texts.join(' ').trim()).filter(Boolean);
  const rawText = fallbackLines.join('\n');

  return {
    tokens: allTokens,
    pagesCount: numPages,
    pageDimensions,
    rawText,
    lines: fallbackLines,
    isScannedOrImageOnly: totalChars < 35,
  };
}

/**
 * Backward-compatible text extractor using the layout token extractor.
 */
export async function extractTextFromPdf(
  fileOrBuffer: File | ArrayBuffer | Uint8Array
): Promise<{ rawText: string; lines: string[]; pagesCount: number; sourceFormat: 'pdf'; isScannedOrImageOnly: boolean }> {
  const res = await extractPdfTokens(fileOrBuffer);
  return {
    rawText: res.rawText,
    lines: res.lines,
    pagesCount: res.pagesCount,
    sourceFormat: 'pdf',
    isScannedOrImageOnly: res.isScannedOrImageOnly,
  };
}
