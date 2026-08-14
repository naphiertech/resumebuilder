/**
 * Utility functions for date parsing, formatting, and validation in Resume Builder.
 * Separates raw stored data (e.g. "2026-07-13", "2026-07") from presentation formats (e.g. "Jul 2026", "July 13, 2026").
 */

const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Parses any date string (ISO YYYY-MM-DD, YYYY-MM, or legacy human text)
 * into a formatted resume display string.
 */
export function formatResumeDate(dateStr?: string, fullMonth = false): string {
  if (!dateStr || !dateStr.trim()) return '';
  const trimmed = dateStr.trim();

  // If already "Present" or "Current", return as-is
  if (/^present|current$/i.test(trimmed)) {
    return 'Present';
  }

  // Check for ISO date format: YYYY-MM-DD (e.g. "2026-07-13")
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIndex = parseInt(isoMatch[2], 10) - 1;
    const day = isoMatch[3] ? parseInt(isoMatch[3], 10) : null;

    if (monthIndex >= 0 && monthIndex < 12) {
      const monthStr = fullMonth ? MONTH_NAMES_FULL[monthIndex] : MONTH_NAMES_SHORT[monthIndex];
      // If full date with day was specified and not 1st of month
      if (day && day > 1) {
        return `${monthStr} ${day}, ${year}`;
      }
      return `${monthStr} ${year}`;
    }
    return `${year}`;
  }

  // Check for Year only: "2024"
  if (/^\d{4}$/.test(trimmed)) {
    return trimmed;
  }

  // Fallback: return as-is (handles legacy "Jan 2024", "Aug 2022", "2021–2024", etc.)
  return trimmed;
}

/**
 * Formats a start and end date into a standard resume date range.
 * E.g.: "Jan 2024 – Present", "Jun 2022 – Dec 2023", "2023 – 2024"
 */
export function formatResumeDateRange(
  startDate?: string,
  endDate?: string,
  isCurrent?: boolean
): string {
  const formattedStart = formatResumeDate(startDate);
  
  if (isCurrent) {
    return formattedStart ? `${formattedStart} – Present` : 'Present';
  }

  const formattedEnd = formatResumeDate(endDate);

  if (formattedStart && formattedEnd) {
    return `${formattedStart} – ${formattedEnd}`;
  }

  return formattedStart || formattedEnd || '';
}

/**
 * Normalizes legacy date strings ("Jan 2024", "2024") into YYYY-MM-DD or YYYY-MM
 * for native HTML5 date input values when possible.
 */
export function toInputDateFormat(dateStr?: string): string {
  if (!dateStr || !dateStr.trim()) return '';
  const trimmed = dateStr.trim();

  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  // YYYY-MM -> pad to YYYY-MM-01
  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    return `${trimmed}-01`;
  }

  // "Jan 2024" or "January 2024"
  const textMonthMatch = trimmed.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (textMonthMatch) {
    const monthName = textMonthMatch[1].toLowerCase();
    const year = textMonthMatch[2];
    const monthIndex = MONTH_NAMES_SHORT.findIndex((m) => m.toLowerCase() === monthName.slice(0, 3));
    if (monthIndex !== -1) {
      const monthNum = String(monthIndex + 1).padStart(2, '0');
      return `${year}-${monthNum}-01`;
    }
  }

  // "2024"
  if (/^\d{4}$/.test(trimmed)) {
    return `${trimmed}-01-01`;
  }

  return trimmed;
}

/**
 * Validates whether a date range is logical (startDate <= endDate).
 * Returns an error string if invalid, or null if valid.
 */
export function validateDateRange(
  startDate?: string,
  endDate?: string,
  isCurrent?: boolean
): string | null {
  if (isCurrent || !startDate || !endDate) {
    return null;
  }

  const cleanStart = toInputDateFormat(startDate.trim());
  const cleanEnd = toInputDateFormat(endDate.trim());

  if (!cleanStart || !cleanEnd) return null;

  // If normalized to ISO format, compare directly
  if (/^\d{4}-\d{2}(-\d{2})?$/.test(cleanStart) && /^\d{4}-\d{2}(-\d{2})?$/.test(cleanEnd)) {
    if (cleanStart > cleanEnd) {
      return 'Start date cannot be later than end date';
    }
  }

  return null;
}
