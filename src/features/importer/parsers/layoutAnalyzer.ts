import { LayoutToken, LayoutLine, LayoutRegion, PageLayoutType } from '../types';
import { generateId } from '../../resume/utils/idGenerator';
import { classifyHeading } from './semanticRegistry';

export interface PageLayoutAnalysis {
  page: number;
  layoutType: PageLayoutType;
  regions: LayoutRegion[];
}

/**
 * Clusters layout tokens in a single spatial region into coherent horizontal lines.
 */
export function clusterTokensIntoLines(tokens: LayoutToken[], page: number): LayoutLine[] {
  const TOLERANCE_Y = 3.5;
  const lineBuckets: { y: number; tokens: LayoutToken[] }[] = [];

  for (const token of tokens.filter((t) => t.page === page)) {
    let found = false;
    for (const bucket of lineBuckets) {
      if (Math.abs(bucket.y - token.y) <= TOLERANCE_Y) {
        bucket.tokens.push(token);
        bucket.y = (bucket.y + token.y) / 2;
        found = true;
        break;
      }
    }
    if (!found) {
      lineBuckets.push({ y: token.y, tokens: [token] });
    }
  }

  lineBuckets.sort((a, b) => b.y - a.y);

  const lines: LayoutLine[] = [];
  for (const bucket of lineBuckets) {
    bucket.tokens.sort((a, b) => a.x - b.x);

    let fullText = '';
    let minX = Infinity;
    let maxX = 0;
    let maxFontSize = 0;
    let hasBold = false;

    for (let i = 0; i < bucket.tokens.length; i++) {
      const it = bucket.tokens[i];
      minX = Math.min(minX, it.x);
      maxX = Math.max(maxX, it.x + it.width);
      maxFontSize = Math.max(maxFontSize, it.fontSize);
      if (it.fontWeight === 'bold') hasBold = true;

      if (i === 0) {
        fullText = it.text;
      } else {
        const prev = bucket.tokens[i - 1];
        const gap = it.x - (prev.x + prev.width);
        if (gap > 35) {
          fullText += '\t' + it.text;
        } else if (gap > 2) {
          fullText += ' ' + it.text;
        } else {
          fullText += it.text;
        }
      }
    }

    const trimmed = fullText.trim();
    if (trimmed) {
      const classification = classifyHeading(trimmed, { fontSize: maxFontSize, isBold: hasBold });
      const isHeadingCandidate =
        (!classification.isCustom && classification.type !== 'personal') ||
        ((hasBold || maxFontSize >= 11.5) &&
          trimmed.length < 50 &&
          !/^[•\-\*■➢▪▫]/.test(trimmed) &&
          !/@|\.com|\+?\d{5}/.test(trimmed));

      lines.push({
        id: generateId('line'),
        page,
        x: minX === Infinity ? 0 : minX,
        y: bucket.y,
        width: Math.max(0, maxX - minX),
        height: maxFontSize || 10,
        text: trimmed,
        tokens: bucket.tokens,
        fontSize: maxFontSize,
        isBold: hasBold,
        isHeadingCandidate,
      });
    }
  }

  return lines;
}

/**
 * Finds a vertical gutter dividing the page into two columns.
 * Returns the split X coordinate if a clear gutter exists, or null.
 */
function findVerticalGutter(
  bodyTokens: LayoutToken[],
  pageWidth: number
): { splitX: number; layoutType: PageLayoutType } | null {
  if (bodyTokens.length < 4) return null;

  // Potential split candidates: 33% (sidebar-left), 50% (equal), 67% (sidebar-right)
  const candidateFractions = [
    { frac: 0.33, type: 'sidebar-left' as PageLayoutType },
    { frac: 0.50, type: 'two-column-equal' as PageLayoutType },
    { frac: 0.67, type: 'sidebar-right' as PageLayoutType },
  ];

  for (const candidate of candidateFractions) {
    const splitX = pageWidth * candidate.frac;
    const gutterMin = splitX - 15;
    const gutterMax = splitX + 15;

    // Check if any token crosses or sits in the gutter
    let leftCount = 0;
    let rightCount = 0;
    let crossingCount = 0;

    for (const t of bodyTokens) {
      const tokenStart = t.x;
      const tokenEnd = t.x + t.width;

      if (tokenStart < gutterMin && tokenEnd > gutterMax) {
        crossingCount++;
      } else if (tokenEnd <= splitX + 5) {
        leftCount++;
      } else if (tokenStart >= splitX - 5) {
        rightCount++;
      }
    }

    if (crossingCount === 0 && leftCount >= 2 && rightCount >= 2) {
      return { splitX, layoutType: candidate.type };
    }
  }

  return null;
}

/**
 * Analyzes the layout geometry of a page to detect columns, sidebars, and header regions.
 */
export function analyzePageLayout(
  tokens: LayoutToken[],
  page: number,
  pageWidth = 595.28,
  pageHeight = 841.89
): PageLayoutAnalysis {
  const pageTokens = tokens.filter((t) => t.page === page);
  if (pageTokens.length === 0) {
    return {
      page,
      layoutType: 'single-column',
      regions: [],
    };
  }

  // 1. Separate Top Header Tokens from Body Tokens
  // Header tokens can ONLY be tokens that appear strictly above the first section heading
  let firstHeadingY = -Infinity;
  const sortedTokens = [...pageTokens].sort((a, b) => b.y - a.y);
  for (const t of sortedTokens) {
    const classification = classifyHeading(t.text);
    const isSectionHeading = !classification.isCustom && classification.type !== 'personal';
    if (isSectionHeading) {
      firstHeadingY = t.y;
      break;
    }
  }

  const headerCutoffY = firstHeadingY !== -Infinity ? firstHeadingY : (pageHeight - 90);
  const headerTokens: LayoutToken[] = [];
  const bodyTokens: LayoutToken[] = [];

  for (const t of pageTokens) {
    if (t.y > headerCutoffY && headerTokens.length < 15) {
      headerTokens.push(t);
    } else {
      bodyTokens.push(t);
    }
  }

  const regions: LayoutRegion[] = [];

  if (headerTokens.length > 0) {
    const headerLines = clusterTokensIntoLines(headerTokens, page);
    if (headerLines.length > 0) {
      regions.push({
        id: generateId('region-header'),
        page,
        type: 'header',
        x: 0,
        y: headerCutoffY,
        width: pageWidth,
        height: pageHeight - headerCutoffY,
        lines: headerLines,
      });
    }
  }

  if (bodyTokens.length === 0) {
    return {
      page,
      layoutType: 'single-column',
      regions,
    };
  }

  // 2. Check for Multi-Column Vertical Gutter
  const gutter = findVerticalGutter(bodyTokens, pageWidth);

  if (gutter) {
    const leftTokens = bodyTokens.filter((t) => t.x + t.width <= gutter.splitX + 5);
    const rightTokens = bodyTokens.filter((t) => t.x >= gutter.splitX - 5);

    const leftLines = clusterTokensIntoLines(leftTokens, page);
    const rightLines = clusterTokensIntoLines(rightTokens, page);

    if (gutter.layoutType === 'sidebar-left') {
      regions.push({
        id: generateId('region-sidebar-left'),
        page,
        type: 'sidebar',
        x: 0,
        y: 0,
        width: gutter.splitX,
        height: headerCutoffY,
        lines: leftLines,
      });
      regions.push({
        id: generateId('region-main-right'),
        page,
        type: 'main-column',
        x: gutter.splitX,
        y: 0,
        width: pageWidth - gutter.splitX,
        height: headerCutoffY,
        lines: rightLines,
      });
    } else if (gutter.layoutType === 'sidebar-right') {
      regions.push({
        id: generateId('region-main-left'),
        page,
        type: 'main-column',
        x: 0,
        y: 0,
        width: gutter.splitX,
        height: headerCutoffY,
        lines: leftLines,
      });
      regions.push({
        id: generateId('region-sidebar-right'),
        page,
        type: 'sidebar',
        x: gutter.splitX,
        y: 0,
        width: pageWidth - gutter.splitX,
        height: headerCutoffY,
        lines: rightLines,
      });
    } else {
      regions.push({
        id: generateId('region-col-left'),
        page,
        type: 'left-column',
        x: 0,
        y: 0,
        width: gutter.splitX,
        height: headerCutoffY,
        lines: leftLines,
      });
      regions.push({
        id: generateId('region-col-right'),
        page,
        type: 'right-column',
        x: gutter.splitX,
        y: 0,
        width: gutter.splitX,
        height: headerCutoffY,
        lines: rightLines,
      });
    }

    return {
      page,
      layoutType: gutter.layoutType,
      regions,
    };
  }

  // 3. Fallback: Single Column
  const bodyLines = clusterTokensIntoLines(bodyTokens, page);
  regions.push({
    id: generateId('region-main'),
    page,
    type: 'main-column',
    x: 0,
    y: 0,
    width: pageWidth,
    height: headerCutoffY,
    lines: bodyLines,
  });

  return {
    page,
    layoutType: headerTokens.length > 0 ? 'header-with-columns' : 'single-column',
    regions,
  };
}
