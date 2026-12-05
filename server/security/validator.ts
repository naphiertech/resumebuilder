import { LIMITS } from '../config';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalized?: string;
}

/**
 * Normalizes input text safely:
 * - Strips unsafe control characters (keeps \r, \n, \t)
 * - Collapses excessive repeated whitespace and newlines (max 2 consecutive newlines)
 * - Limits run of identical characters to prevent compression / token bomb attacks
 */
export function normalizeText(text: string): string {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return (
    text
      // Remove null bytes and ASCII control chars (except tab and newlines)
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      // Collapse excessive consecutive identical characters (e.g., 'aaaaa...' > 50 -> max 20)
      .replace(/(.)\1{40,}/g, '$1$1$1$1$1')
      // Normalize line breaks
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      // Collapse more than 2 consecutive newlines into 2
      .replace(/\n{3,}/g, '\n\n')
      // Trim bounding whitespace
      .trim()
  );
}

/**
 * Validates target job description against strict boundaries.
 */
export function validateJobDescription(jobDesc: unknown): ValidationResult {
  if (typeof jobDesc !== 'string') {
    return {
      valid: false,
      error: 'Job description must be a text string.',
    };
  }

  const normalized = normalizeText(jobDesc);

  if (normalized.length < LIMITS.MIN_JOB_DESCRIPTION_LENGTH) {
    return {
      valid: false,
      error: `Job description is too short (minimum ${LIMITS.MIN_JOB_DESCRIPTION_LENGTH} characters required for meaningful match analysis).`,
    };
  }

  if (normalized.length > LIMITS.MAX_JOB_DESCRIPTION_LENGTH) {
    return {
      valid: false,
      error: `Job description exceeds maximum allowed length (${LIMITS.MAX_JOB_DESCRIPTION_LENGTH.toLocaleString()} characters).`,
    };
  }

  return {
    valid: true,
    normalized,
  };
}

/**
 * Deep validation of resume payload against size, entry, and field bounds.
 */
export function validateResumePayload(resume: unknown): ValidationResult {
  if (!resume || typeof resume !== 'object' || Array.isArray(resume)) {
    return {
      valid: false,
      error: 'Invalid resume data structure.',
    };
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(resume);
  } catch {
    return {
      valid: false,
      error: 'Malformed resume payload (circular or non-serializable data).',
    };
  }

  if (serialized.length > LIMITS.MAX_RESUME_PAYLOAD_BYTES) {
    return {
      valid: false,
      error: `Resume payload exceeds maximum size (${LIMITS.MAX_RESUME_PAYLOAD_BYTES / 1024} KB). Please reduce content size.`,
    };
  }

  const r = resume as Record<string, any>;

  // Check section counts
  const education = Array.isArray(r.education) ? r.education : [];
  const workExperience = Array.isArray(r.workExperience) ? r.workExperience : [];
  const projects = Array.isArray(r.projects) ? r.projects : [];
  const activities = Array.isArray(r.activities) ? r.activities : [];
  const customSections = r.customSections && typeof r.customSections === 'object' ? Object.values(r.customSections) : [];

  if (
    education.length > LIMITS.MAX_ENTRIES_PER_SECTION ||
    workExperience.length > LIMITS.MAX_ENTRIES_PER_SECTION ||
    projects.length > LIMITS.MAX_ENTRIES_PER_SECTION ||
    activities.length > LIMITS.MAX_ENTRIES_PER_SECTION
  ) {
    return {
      valid: false,
      error: `Too many entries in a resume section (maximum ${LIMITS.MAX_ENTRIES_PER_SECTION} entries per section).`,
    };
  }

  if (customSections.length > LIMITS.MAX_SECTIONS_COUNT) {
    return {
      valid: false,
      error: `Too many custom sections (maximum ${LIMITS.MAX_SECTIONS_COUNT} custom sections allowed).`,
    };
  }

  // Validate field lengths inside entries
  const checkFieldLength = (val: unknown, max: number = LIMITS.MAX_FIELD_LENGTH): boolean => {
    if (typeof val === 'string' && val.length > max) {
      return false;
    }
    return true;
  };

  const checkHighlights = (highlights: unknown[]): boolean => {
    for (const h of highlights) {
      if (typeof h === 'string' && h.length > LIMITS.MAX_BULLET_LENGTH) {
        return false;
      }
    }
    return true;
  };

  for (const w of workExperience) {
    if (!checkFieldLength(w?.company) || !checkFieldLength(w?.position) || !checkFieldLength(w?.companyDescription)) {
      return { valid: false, error: 'Field length exceeded in work experience.' };
    }
    if (Array.isArray(w?.highlights) && !checkHighlights(w.highlights)) {
      return { valid: false, error: `A bullet point exceeds maximum length (${LIMITS.MAX_BULLET_LENGTH} characters).` };
    }
  }

  for (const p of projects) {
    if (!checkFieldLength(p?.name) || !checkFieldLength(p?.type)) {
      return { valid: false, error: 'Field length exceeded in projects.' };
    }
    if (Array.isArray(p?.highlights) && !checkHighlights(p.highlights)) {
      return { valid: false, error: `A bullet point exceeds maximum length (${LIMITS.MAX_BULLET_LENGTH} characters).` };
    }
  }

  for (const e of education) {
    if (
      !checkFieldLength(e?.institution) ||
      !checkFieldLength(e?.degree) ||
      !checkFieldLength(e?.coursework) ||
      !checkFieldLength(e?.description)
    ) {
      return { valid: false, error: 'Field length exceeded in education.' };
    }
  }

  for (const a of activities) {
    if (!checkFieldLength(a?.organization) || !checkFieldLength(a?.role)) {
      return { valid: false, error: 'Field length exceeded in activities.' };
    }
    if (Array.isArray(a?.highlights) && !checkHighlights(a.highlights)) {
      return { valid: false, error: `A bullet point exceeds maximum length (${LIMITS.MAX_BULLET_LENGTH} characters).` };
    }
  }

  for (const sec of customSections as any[]) {
    if (!sec || typeof sec !== 'object') continue;
    if (!checkFieldLength(sec.title)) {
      return { valid: false, error: 'Field length exceeded in custom section.' };
    }
    const entries = Array.isArray(sec.entries) ? sec.entries : [];
    if (entries.length > LIMITS.MAX_ENTRIES_PER_SECTION) {
      return {
        valid: false,
        error: `Too many entries in custom section (maximum ${LIMITS.MAX_ENTRIES_PER_SECTION} entries per section).`,
      };
    }
    for (const entry of entries) {
      const vals = entry?.values;
      if (!vals || typeof vals !== 'object') continue;
      for (const v of Object.values(vals)) {
        if (typeof v === 'string' && !checkFieldLength(v)) {
          return { valid: false, error: 'Field length exceeded in custom section entry.' };
        }
        if (Array.isArray(v) && !checkHighlights(v)) {
          return { valid: false, error: `A bullet point exceeds maximum length (${LIMITS.MAX_BULLET_LENGTH} characters).` };
        }
      }
    }
  }

  return { valid: true };
}
