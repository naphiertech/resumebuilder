import { toInputDateFormat } from '../../resume/utils/dateUtils';

const MONTH_MAP: Record<string, string> = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12',
};

const MONTH_NAMES_PATTERN = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';

export interface ParsedDateRangeResult {
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  rawMatchedText?: string;
}

/**
 * Parses a single date token (e.g. "Jan 2024", "05/2023", "2024", "July 13, 2024")
 * into normalized ISO format YYYY-MM-DD or YYYY-MM.
 */
export function parseSingleDateString(str?: string): string {
  if (!str || !str.trim()) return '';
  const trimmed = str.trim();

  // If "Present" or "Current"
  if (/^(present|current|now|ongoing)$/i.test(trimmed)) {
    return '';
  }

  // ISO format already
  if (/^\d{4}-\d{2}(-\d{2})?$/.test(trimmed)) {
    return toInputDateFormat(trimmed);
  }

  // "July 13, 2024" or "Jul 13, 2024"
  const fullDateMatch = trimmed.match(new RegExp(`(${MONTH_NAMES_PATTERN})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})`, 'i'));
  if (fullDateMatch) {
    const monthKey = fullDateMatch[1].toLowerCase();
    const dayNum = String(parseInt(fullDateMatch[2], 10)).padStart(2, '0');
    const year = fullDateMatch[3];
    const monthNum = MONTH_MAP[monthKey] || MONTH_MAP[monthKey.slice(0, 3)];
    if (monthNum) {
      return `${year}-${monthNum}-${dayNum}`;
    }
  }

  // "Jan 2024" or "January 2024"
  const monthYearMatch = trimmed.match(new RegExp(`(${MONTH_NAMES_PATTERN})\\s+(\\d{4})`, 'i'));
  if (monthYearMatch) {
    const monthKey = monthYearMatch[1].toLowerCase();
    const year = monthYearMatch[2];
    const monthNum = MONTH_MAP[monthKey] || MONTH_MAP[monthKey.slice(0, 3)];
    if (monthNum) {
      return `${year}-${monthNum}-01`;
    }
  }

  // "08/2022" or "08-2022"
  const numMonthYearMatch = trimmed.match(/(\d{1,2})[\/\-](\d{4})/);
  if (numMonthYearMatch) {
    const month = String(parseInt(numMonthYearMatch[1], 10)).padStart(2, '0');
    const year = numMonthYearMatch[2];
    return `${year}-${month}-01`;
  }

  // "2024" (4-digit year)
  const yearMatch = trimmed.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    return `${yearMatch[1]}-01-01`;
  }

  return trimmed;
}

/**
 * Extracts date range from text (e.g. "Jan 2024 – Present", "2022–2026", "08/2022 - 05/2024").
 */
export function extractDateRangeFromLine(line: string): ParsedDateRangeResult | null {
  if (!line || !line.trim()) return null;

  // Regex patterns for date ranges
  const rangePatterns: RegExp[] = [
    // Month Year – Present / Current (e.g. "Jan 2024 – Present")
    new RegExp(`(${MONTH_NAMES_PATTERN}\\s+\\d{4})\\s*(?:–|-|—|to)\\s*(present|current|now|ongoing)`, 'i'),
    // Month Year – Month Year (e.g. "Aug 2022 – May 2024", "August 2022 – May 31, 2024")
    new RegExp(`(${MONTH_NAMES_PATTERN}(?:\\s+\\d{1,2})?,?\\s+\\d{4})\\s*(?:–|-|—|to)\\s*(${MONTH_NAMES_PATTERN}(?:\\s+\\d{1,2})?,?\\s+\\d{4})`, 'i'),
    // MM/YYYY – MM/YYYY or MM/YYYY – Present
    /(\d{1,2}[\/\-]\d{4})\s*(?:–|-|—|to)\s*(present|current|now|ongoing|\d{1,2}[\/\-]\d{4})/i,
    // YYYY – Present (e.g. "2024 – Present")
    /(\b(?:19|20)\d{2}\b)\s*(?:–|-|—|to)\s*(present|current|now|ongoing)/i,
    // YYYY – YYYY (e.g. "2021 – 2024", "2022-2026")
    /(\b(?:19|20)\d{2}\b)\s*(?:–|-|—|to)\s*(\b(?:19|20)\d{2}\b)/i,
    // Single Month Year (e.g. "May 2024", "April 2025")
    new RegExp(`\\b(${MONTH_NAMES_PATTERN}\\s+\\d{4})\\b`, 'i'),
    // Single Year (e.g. "2024")
    /(\b(?:19|20)\d{2}\b)/,
  ];

  for (const pattern of rangePatterns) {
    const match = line.match(pattern);
    if (match) {
      const isPresent = match[2] && /^(present|current|now|ongoing)$/i.test(match[2].trim());
      const rawStart = match[1];
      const rawEnd = isPresent ? '' : match[2] || '';

      const startDate = parseSingleDateString(rawStart);
      const endDate = isPresent ? '' : parseSingleDateString(rawEnd);

      return {
        startDate,
        endDate,
        isCurrent: Boolean(isPresent),
        rawMatchedText: match[0],
      };
    }
  }

  return null;
}
