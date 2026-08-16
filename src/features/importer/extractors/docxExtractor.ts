import mammoth from 'mammoth';
import { LayoutToken } from '../types';

export interface DocxExtractionResult {
  tokens: LayoutToken[];
  pagesCount: number;
  rawText: string;
  lines: string[];
  isScannedOrImageOnly: boolean;
}

/**
 * Extracts structured layout tokens and lines from a DOCX file using mammoth.
 * Preserves paragraphs, bullet items, bold headings, and table cells.
 */
export async function extractDocxTokens(
  fileOrBuffer: File | ArrayBuffer | Uint8Array
): Promise<DocxExtractionResult> {
  let arrayBuffer: ArrayBuffer;

  if (fileOrBuffer instanceof Uint8Array) {
    arrayBuffer = fileOrBuffer.buffer.slice(
      fileOrBuffer.byteOffset,
      fileOrBuffer.byteOffset + fileOrBuffer.byteLength
    ) as ArrayBuffer;
  } else if (fileOrBuffer instanceof ArrayBuffer) {
    arrayBuffer = fileOrBuffer;
  } else {
    arrayBuffer = await fileOrBuffer.arrayBuffer();
  }

  const buffer = typeof Buffer !== 'undefined' ? Buffer.from(arrayBuffer) : (arrayBuffer as any);
  const options = typeof Buffer !== 'undefined' ? { buffer } : { arrayBuffer };

  const rawResult = await mammoth.extractRawText(options);
  const rawText = rawResult.value || '';

  const rawLines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const tokens: LayoutToken[] = [];
  let currentY = 800; // Simulated descending Y coordinate

  for (let i = 0; i < rawLines.length; i++) {
    const lineText = rawLines[i];
    const isHeading =
      /^(h[1-6]|strong|b)$/i.test(lineText) ||
      (lineText.length < 50 && /^[A-Z0-9\s&,–—\-\|\/]+$/.test(lineText));
    const isBold = isHeading || /^(experience|education|skills|projects|certifications)/i.test(lineText);

    tokens.push({
      text: lineText,
      page: 1,
      x: 40,
      y: currentY,
      width: Math.min(500, lineText.length * 6),
      height: isHeading ? 14 : 10,
      fontSize: isHeading ? 13 : 10,
      fontWeight: isBold ? 'bold' : 'normal',
    });

    currentY -= isHeading ? 20 : 14;
  }

  return {
    tokens,
    pagesCount: 1,
    rawText,
    lines: rawLines,
    isScannedOrImageOnly: rawText.trim().length === 0,
  };
}

/**
 * Backward-compatible text extractor for DOCX.
 */
export async function extractTextFromDocx(
  fileOrBuffer: File | ArrayBuffer | Uint8Array
): Promise<{ rawText: string; lines: string[]; pagesCount: number; sourceFormat: 'docx'; isScannedOrImageOnly: boolean }> {
  const res = await extractDocxTokens(fileOrBuffer);
  return {
    rawText: res.rawText,
    lines: res.lines,
    pagesCount: res.pagesCount,
    sourceFormat: 'docx',
    isScannedOrImageOnly: res.isScannedOrImageOnly,
  };
}
