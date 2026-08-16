import { LayoutToken, LayoutLine, ParsedSectionBlock, DocumentLayoutResult, PageLayoutType } from '../types';
import { analyzePageLayout } from './layoutAnalyzer';
import { classifyHeading } from './semanticRegistry';
import { generateId } from '../../resume/utils/idGenerator';

/**
 * Reconstructs the logical reading order of a document from its layout tokens.
 */
export function reconstructDocumentReadingOrder(
  tokens: LayoutToken[],
  pagesCount: number,
  pageDimensions: { page: number; width: number; height: number }[] = []
): DocumentLayoutResult {
  const allOrderedLines: LayoutLine[] = [];
  const allRegions: any[] = [];
  let dominantLayout: PageLayoutType = 'single-column';

  for (let pageNum = 1; pageNum <= Math.max(1, pagesCount); pageNum++) {
    const dim = pageDimensions.find((d) => d.page === pageNum) || { page: pageNum, width: 595.28, height: 841.89 };
    const analysis = analyzePageLayout(tokens, pageNum, dim.width, dim.height);

    if (analysis.layoutType !== 'single-column' && analysis.layoutType !== 'header-with-columns') {
      dominantLayout = analysis.layoutType;
    }

    allRegions.push(...analysis.regions);

    // Reconstruct Reading Order: Header -> Main Column (or Left Col) -> Sidebar (or Right Col)
    const headerRegion = analysis.regions.find((r) => r.type === 'header');
    const mainRegion = analysis.regions.find((r) => r.type === 'main-column' || r.type === 'left-column' || r.type === 'full-width');
    const sidebarRegion = analysis.regions.find((r) => r.type === 'sidebar' || r.type === 'right-column');

    if (headerRegion) {
      allOrderedLines.push(...headerRegion.lines);
    }
    if (mainRegion) {
      allOrderedLines.push(...mainRegion.lines);
    }
    if (sidebarRegion) {
      allOrderedLines.push(...sidebarRegion.lines);
    }

    // Fallback for any unassigned regions
    for (const reg of analysis.regions) {
      if (reg !== headerRegion && reg !== mainRegion && reg !== sidebarRegion) {
        allOrderedLines.push(...reg.lines);
      }
    }
  }

  const rawText = allOrderedLines.map((l) => l.text).join('\n');

  return {
    pagesCount,
    pageDimensions,
    layoutType: dominantLayout,
    regions: allRegions,
    orderedLines: allOrderedLines,
    rawText,
    isScannedOrImageOnly: allOrderedLines.length === 0,
  };
}

/**
 * Segments ordered layout lines into logical section blocks using semantic heading detection.
 * Preserves source document section sequence and unknown custom headings.
 */
export function segmentOrderedLinesIntoBlocks(lines: (LayoutLine | string)[]): ParsedSectionBlock[] {
  const normalizedLines: { text: string; isHeadingCandidate: boolean; isBold: boolean; fontSize: number; lineObj?: LayoutLine }[] = [];

  for (const item of lines) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (!trimmed) continue;
      const isBold = /^[A-Z0-9\s&,–—\-\|\/]+$/.test(trimmed) && trimmed.length < 50;
      normalizedLines.push({
        text: trimmed,
        isHeadingCandidate: isBold,
        isBold,
        fontSize: isBold ? 12 : 10,
      });
    } else {
      if (!item.text.trim()) continue;
      normalizedLines.push({
        text: item.text.trim(),
        isHeadingCandidate: item.isHeadingCandidate,
        isBold: item.isBold,
        fontSize: item.fontSize,
        lineObj: item,
      });
    }
  }

  const blocks: ParsedSectionBlock[] = [];
  let currentBlock: ParsedSectionBlock = {
    id: generateId('block-personal'),
    originalHeading: 'PERSONAL INFORMATION',
    type: 'personal',
    confidence: 1.0,
    lines: [],
  };

  let hasFoundFirstSection = false;

  for (let i = 0; i < normalizedLines.length; i++) {
    const { text, isHeadingCandidate, isBold, fontSize } = normalizedLines[i];

    // Check if line is a section heading
    const classification = classifyHeading(text, { fontSize, isBold });

    const hasDateOrDelim =
      /\b(19\d{2}|20\d{2}|present|ongoing)\b/i.test(text) ||
      ((text.includes('|') || text.includes('—') || text.includes('–')) && text.length > 18);

    // Canonical headings (e.g. WORK EXPERIENCE, EDUCATION, SKILLS) can open sections at any point.
    // Custom headings require either having found a prior section or appearing after contact details.
    const isCanonicalHeading = !classification.isCustom && classification.type !== 'personal' && !hasDateOrDelim;
    const isCustomHeading =
      classification.isCustom &&
      isHeadingCandidate &&
      !hasDateOrDelim &&
      text.length < 40 &&
      !text.includes('@') &&
      !text.includes('.com') &&
      !/^\+?\d{5}/.test(text) &&
      (hasFoundFirstSection || (i >= 2 && currentBlock.lines.length >= 2));

    const isHeading = isCanonicalHeading || isCustomHeading;

    if (isHeading) {
      hasFoundFirstSection = true;

      // Close previous block if it has lines or if it was an explicit section heading
      if (currentBlock.lines.length > 0 || currentBlock.type !== 'personal') {
        blocks.push(currentBlock);
      }

      // Check if a block with this heading already exists (e.g. cross-page continuation)
      const existingBlock = blocks.find(
        (b) => b.originalHeading.toLowerCase() === text.toLowerCase() && b.type === classification.type
      );

      if (existingBlock) {
        currentBlock = existingBlock;
      } else {
        currentBlock = {
          id: generateId(`block-${classification.type}`),
          originalHeading: text,
          type: classification.type,
          confidence: classification.confidence,
          lines: [],
          suggestedCustomTitle: classification.isCustom ? text : undefined,
        };
      }
    } else {
      currentBlock.lines.push(text);
    }
  }

  if ((currentBlock.lines.length > 0 || currentBlock.type !== 'personal') && !blocks.includes(currentBlock)) {
    blocks.push(currentBlock);
  }

  // Handle headless resume (document with no headings detected)
  if (blocks.length === 1 && blocks[0].type === 'personal' && blocks[0].lines.length >= 4) {
    return segmentHeadlessResume(blocks[0].lines);
  }

  return blocks;
}

/**
 * Fallback segmenter for resumes that lack explicit section headings.
 * Identifies work, education, and skills by structural cues and repeated patterns.
 */
function segmentHeadlessResume(lines: string[]): ParsedSectionBlock[] {
  const blocks: ParsedSectionBlock[] = [];
  const personalLines: string[] = [];
  const workLines: string[] = [];
  const eduLines: string[] = [];
  const skillLines: string[] = [];
  const otherLines: string[] = [];

  let currentTarget: 'personal' | 'work' | 'edu' | 'skills' | 'other' = 'personal';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (i < 4 && (/@|\+?\d{6}|linkedin|github/i.test(line) || i === 0)) {
      personalLines.push(line);
      continue;
    }

    if (/bachelor|master|degree|university|college|polytechnic|gpa/i.test(line)) {
      currentTarget = 'edu';
    } else if (/software|engineer|developer|manager|intern|analyst|specialist|\b20\d{2}\b/i.test(line)) {
      currentTarget = 'work';
    } else if (/javascript|typescript|react|python|html|css|sql|tools|frameworks/i.test(line)) {
      currentTarget = 'skills';
    }

    if (currentTarget === 'edu') eduLines.push(line);
    else if (currentTarget === 'work') workLines.push(line);
    else if (currentTarget === 'skills') skillLines.push(line);
    else otherLines.push(line);
  }

  if (personalLines.length > 0) {
    blocks.push({
      id: generateId('block-personal'),
      originalHeading: 'PERSONAL INFORMATION',
      type: 'personal',
      confidence: 0.9,
      lines: personalLines,
    });
  }
  if (workLines.length > 0) {
    blocks.push({
      id: generateId('block-work'),
      originalHeading: 'WORK EXPERIENCE',
      type: 'workExperience',
      confidence: 0.75,
      lines: workLines,
    });
  }
  if (eduLines.length > 0) {
    blocks.push({
      id: generateId('block-edu'),
      originalHeading: 'EDUCATION',
      type: 'education',
      confidence: 0.75,
      lines: eduLines,
    });
  }
  if (skillLines.length > 0) {
    blocks.push({
      id: generateId('block-skills'),
      originalHeading: 'SKILLS',
      type: 'skills',
      confidence: 0.75,
      lines: skillLines,
    });
  }
  if (otherLines.length > 0) {
    blocks.push({
      id: generateId('block-custom'),
      originalHeading: 'ADDITIONAL INFORMATION',
      type: 'custom',
      confidence: 0.6,
      lines: otherLines,
    });
  }

  return blocks;
}
