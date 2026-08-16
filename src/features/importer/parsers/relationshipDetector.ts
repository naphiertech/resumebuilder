import { extractDateRangeFromLine } from './dateParser';
import { isKnownJobTitle } from './contentClassifier';
import { generateId } from '../../resume/utils/idGenerator';
import { 
  WorkExperienceEntry, 
  EducationEntry, 
  ProjectEntry 
} from '../../resume/types/resume';

/**
 * Splits raw section lines into entry chunks based on bullet boundaries,
 * blank lines, or structural date transitions.
 */
export function chunkSectionLinesIntoEntries(lines: string[]): string[][] {
  const chunks: string[][] = [];
  let currentChunk: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      if (currentChunk.length > 0) {
        chunks.push(currentChunk);
        currentChunk = [];
      }
      continue;
    }

    const isBullet = /^[•\-\*■➢▪▫]\s+/.test(line) || /^\d+[\.\)]\s+/.test(line);

    // If current chunk already has bullets and now we encounter a NON-BULLET line:
    // this signifies the start of a new entry!
    if (!isBullet && currentChunk.some((l) => /^[•\-\*■➢▪▫]\s+/.test(l) || /^\d+[\.\)]\s+/.test(l))) {
      chunks.push(currentChunk);
      currentChunk = [line];
    } else {
      currentChunk.push(line);
    }
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }

  return chunks;
}

/**
 * Extracts bullet highlights cleanly without bullet symbols.
 */
export function extractCleanHighlights(lines: string[]): string[] {
  const highlights: string[] = [];
  for (const line of lines) {
    const clean = line.replace(/^[•\-\*■➢▪▫]\s+/, '').replace(/^\d+[\.\)]\s+/, '').trim();
    if (clean) highlights.push(clean);
  }
  return highlights.length > 0 ? highlights : [''];
}

/**
 * Detects relationships in Work Experience: Position, Company, Location, Date Range, Bullets.
 */
export function detectWorkExperienceEntry(chunk: string[]): WorkExperienceEntry | null {
  let position = '';
  let company = '';
  let location = '';
  let startDate = '';
  let endDate = '';
  let isCurrent = false;

  const bulletLines = chunk.filter((l) => /^[•\-\*■➢▪▫]\s+/.test(l));
  const nonBulletLines = chunk.filter((l) => !/^[•\-\*■➢▪▫]\s+/.test(l));

  const fullHeader = nonBulletLines.join(' ');
  const dateRange = extractDateRangeFromLine(fullHeader);
  if (dateRange) {
    if (dateRange.startDate) startDate = dateRange.startDate;
    if (dateRange.endDate) endDate = dateRange.endDate;
    if (dateRange.isCurrent) isCurrent = true;
  }

  const cleanHeader = fullHeader.replace(dateRange?.rawMatchedText || '', '').trim();

  // Multi-delimiter analysis: '|', '—', '–', '\t', ' at '
  if (cleanHeader.includes('|') || cleanHeader.includes('—') || cleanHeader.includes('–') || cleanHeader.includes('\t')) {
    let parts: string[] = [];
    if (cleanHeader.includes('|')) {
      parts = cleanHeader.split('|').map((p) => p.trim()).filter(Boolean);
    } else if (cleanHeader.includes('\t')) {
      parts = cleanHeader.split('\t').map((p) => p.trim()).filter(Boolean);
    } else {
      parts = cleanHeader.split(/[—–]/).map((p) => p.trim()).filter(Boolean);
    }

    if (parts.length >= 2) {
      if (isKnownJobTitle(parts[0])) {
        position = parts[0];
        company = parts[1];
      } else {
        company = parts[0];
        position = parts[1];
      }
      if (parts[2]) location = parts[2];
    } else if (parts.length === 1) {
      if (isKnownJobTitle(parts[0])) {
        position = parts[0];
      } else {
        company = parts[0];
      }
    }
  } else if (nonBulletLines.length >= 2) {
    const l0 = nonBulletLines[0].replace(dateRange?.rawMatchedText || '', '').trim();
    const l1 = nonBulletLines[1].replace(dateRange?.rawMatchedText || '', '').trim();
    if (isKnownJobTitle(l0)) {
      position = l0;
      company = l1;
    } else {
      company = l0;
      position = l1;
    }
  } else if (cleanHeader.includes(' at ')) {
    const parts = cleanHeader.split(/\s+at\s+/i);
    position = parts[0].trim();
    company = parts[1].trim();
  } else {
    if (isKnownJobTitle(cleanHeader)) {
      position = cleanHeader;
    } else {
      company = cleanHeader;
    }
  }

  const highlights = extractCleanHighlights(bulletLines);

  if (!position && !company) return null;

  return {
    id: generateId('work'),
    position: position || 'Role / Position',
    company: company || '',
    location,
    companyDescription: '',
    startDate,
    endDate,
    isCurrent,
    highlights,
  };
}

/**
 * Detects relationships in Education: Degree, Institution, Location, Year, Coursework, GPA.
 */
export function detectEducationEntry(group: string[]): EducationEntry | null {
  let institution = '';
  let degree = '';
  let location = '';
  let year = '';
  let coursework = '';
  let gwa = '';

  const nonBulletLines = group.filter((l) => !/^[•\-\*■➢▪▫]\s+/.test(l));
  const fullText = nonBulletLines.join(' ');
  const dateRange = extractDateRangeFromLine(fullText);
  if (dateRange) {
    year = dateRange.rawMatchedText || '';
  }

  let cleanText = fullText.replace(dateRange?.rawMatchedText || '', '').trim();

  // Check for GPA / Coursework in the group
  for (const line of group) {
    const gpaMatch = line.match(/\b(?:gpa|gwa|cum\s*laude|dean's\s*list):\s*([0-9\.]+|[a-zA-Z\s]+)/i);
    if (gpaMatch) gwa = gpaMatch[0];

    const cwMatch = line.match(/(?:relevant\s*coursework|courses?):\s*(.+)$/i);
    if (cwMatch) coursework = cwMatch[1].trim();
  }

  if (cleanText.includes('—') || cleanText.includes('–') || cleanText.includes('|') || cleanText.includes('\t') || cleanText.includes(' - ')) {
    let parts: string[] = [];
    if (cleanText.includes('—')) {
      parts = cleanText.split('—').map((p) => p.trim()).filter(Boolean);
    } else if (cleanText.includes('|')) {
      parts = cleanText.split('|').map((p) => p.trim()).filter(Boolean);
    } else if (cleanText.includes('\t')) {
      parts = cleanText.split('\t').map((p) => p.trim()).filter(Boolean);
    } else {
      parts = cleanText.split(/–|\s+-\s+/).map((p) => p.trim()).filter(Boolean);
    }

    if (parts.length >= 2) {
      const isP0Degree = /bachelor|master|doctorate|b\.s|b\.a|m\.s|m\.a|phd|diploma|senior high|high school|track|associate/i.test(parts[0]);
      if (isP0Degree) {
        degree = parts[0];
        institution = parts.slice(1).join(' — ');
      } else {
        institution = parts[0];
        degree = parts.slice(1).join(' — ');
      }
    } else {
      degree = cleanText;
    }
  } else if (nonBulletLines.length >= 2) {
    const l0 = nonBulletLines[0].replace(dateRange?.rawMatchedText || '', '').trim();
    const l1 = nonBulletLines[1].replace(dateRange?.rawMatchedText || '', '').trim();
    if (/university|college|school|institute|academy/i.test(l0)) {
      institution = l0;
      degree = l1;
    } else {
      degree = l0;
      institution = l1;
    }
  } else {
    if (/university|college|school|institute|academy/i.test(cleanText)) {
      institution = cleanText;
    } else {
      degree = cleanText;
    }
  }

  if (!institution && !degree) return null;

  return {
    id: generateId('edu'),
    institution: institution || 'Institution',
    degree: degree || 'Degree',
    location,
    year: year || '',
    coursework: coursework || undefined,
    gwa: gwa || undefined,
  };
}

/**
 * Detects relationships in Projects: Project Name, Technology Type, Year, Bullets.
 */
export function detectProjectEntry(chunk: string[]): ProjectEntry | null {
  let name = '';
  let type = '';
  let year = '';

  const bulletLines = chunk.filter((l) => /^[•\-\*■➢▪▫]\s+/.test(l));
  const nonBulletLines = chunk.filter((l) => !/^[•\-\*■➢▪▫]\s+/.test(l));

  const fullHeader = nonBulletLines.join(' ');
  const dateRange = extractDateRangeFromLine(fullHeader);
  if (dateRange) {
    year = dateRange.rawMatchedText || '';
  }

  const cleanHeader = fullHeader.replace(dateRange?.rawMatchedText || '', '').trim();

  // Extract parenthetical type, e.g. "BudgetBuddy – Mobile App (Flutter)"
  const parenMatch = cleanHeader.match(/^([^\(]+)\s*\(([^\)]+)\)$/);
  if (parenMatch) {
    name = parenMatch[1].trim();
    type = parenMatch[2].trim();
  } else if (cleanHeader.includes('|')) {
    const parts = cleanHeader.split('|').map((p) => p.trim());
    name = parts[0];
    if (parts[1]) type = parts[1];
  } else {
    name = cleanHeader;
  }

  const highlights = extractCleanHighlights(bulletLines);

  if (!name) return null;

  return {
    id: generateId('proj'),
    name,
    type,
    year,
    highlights,
  };
}
