export type PaperSizeId = 'a4' | 'letter' | 'long' | 'legal';

export interface PaperSizeSpec {
  id: PaperSizeId;
  name: string;
  badge: string;
  dimensionsLabel: string;
  domWidthPx: number;
  domHeightPx: number;
  pdfSize: 'A4' | [number, number];
  docxWidthDxa: number;
  docxHeightDxa: number;
  docxContentWidthDxa: number;
}

export const PAPER_SIZES: Record<PaperSizeId, PaperSizeSpec> = {
  a4: {
    id: 'a4',
    name: 'A4',
    badge: 'Default',
    dimensionsLabel: '210 × 297 mm',
    domWidthPx: 794,
    domHeightPx: 1123,
    pdfSize: 'A4',
    docxWidthDxa: 11906,
    docxHeightDxa: 16838,
    docxContentWidthDxa: 10140,
  },
  letter: {
    id: 'letter',
    name: 'Short / Letter',
    badge: '8.5 × 11"',
    dimensionsLabel: '8.5 × 11 in',
    domWidthPx: 816,
    domHeightPx: 1056,
    pdfSize: [612, 792],
    docxWidthDxa: 12240,
    docxHeightDxa: 15840,
    docxContentWidthDxa: 10480,
  },
  long: {
    id: 'long',
    name: 'Long / Folio',
    badge: '8.5 × 13"',
    dimensionsLabel: '8.5 × 13 in',
    domWidthPx: 816,
    domHeightPx: 1248,
    pdfSize: [612, 936],
    docxWidthDxa: 12240,
    docxHeightDxa: 18720,
    docxContentWidthDxa: 10480,
  },
  legal: {
    id: 'legal',
    name: 'Legal',
    badge: '8.5 × 14"',
    dimensionsLabel: '8.5 × 14 in',
    domWidthPx: 816,
    domHeightPx: 1344,
    pdfSize: [612, 1008],
    docxWidthDxa: 12240,
    docxHeightDxa: 20160,
    docxContentWidthDxa: 10480,
  },
};

export const PAPER_SIZE_LIST: PaperSizeSpec[] = [
  PAPER_SIZES.a4,
  PAPER_SIZES.letter,
  PAPER_SIZES.long,
  PAPER_SIZES.legal,
];

export const isValidPaperSizeId = (id: unknown): id is PaperSizeId =>
  typeof id === 'string' && id in PAPER_SIZES;

export const getPaperSizeSpec = (id?: string): PaperSizeSpec => {
  if (id && id in PAPER_SIZES) {
    return PAPER_SIZES[id as PaperSizeId];
  }
  return PAPER_SIZES.a4;
};
