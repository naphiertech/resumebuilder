import {
  ResumeSnapshot,
  SnapshotValidationResult,
  CURRENT_APP_ID,
  CURRENT_FORMAT_VERSION,
  MAX_SNAPSHOT_SIZE_BYTES,
} from './types';
import { canonicalizeToJson, computeSha256, computeSha256Sync } from './checksum';
import { sanitizePhotoDataUrl } from '../resume/utils/photoUtils';

function hasUnsafePrototypeKeys(value: unknown, depth = 0): boolean {
  if (depth > 20 || !value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasUnsafePrototypeKeys(item, depth + 1));
  }
  const record = value as Record<string, unknown>;
  if (
    Object.prototype.hasOwnProperty.call(record, '__proto__') ||
    Object.prototype.hasOwnProperty.call(record, 'prototype') ||
    Object.prototype.hasOwnProperty.call(record, 'constructor')
  ) {
    return true;
  }
  return Object.values(record).some((v) => hasUnsafePrototypeKeys(v, depth + 1));
}

/**
 * Validates untrusted snapshot data parsed from file metadata.
 * Performs deep schema validation, boundary checks, and SHA-256 integrity verification.
 */
export async function validateResumeSnapshot(raw: unknown): Promise<SnapshotValidationResult> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'Snapshot must be a non-null JSON object.',
    };
  }

  const obj = raw as Record<string, any>;

  // Recursive prototype pollution defense
  if (hasUnsafePrototypeKeys(obj)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'Invalid object prototype key in snapshot payload.',
    };
  }

  // 1. App ID validation
  if (typeof obj.appId !== 'string' || obj.appId.trim() !== CURRENT_APP_ID) {
    return {
      valid: false,
      reason: 'invalid_app_id',
      error: `Snapshot appId "${obj.appId}" does not match "${CURRENT_APP_ID}".`,
    };
  }

  // 2. Version validation
  if (typeof obj.formatVersion !== 'number' || obj.formatVersion <= 0) {
    return {
      valid: false,
      reason: 'unsupported_version',
      error: 'Invalid or missing formatVersion in snapshot.',
    };
  }

  if (obj.formatVersion > CURRENT_FORMAT_VERSION) {
    return {
      valid: false,
      reason: 'unsupported_version',
      error: `Snapshot formatVersion ${obj.formatVersion} is newer than supported version (${CURRENT_FORMAT_VERSION}).`,
    };
  }

  // 3. Checksum presence
  if (typeof obj.checksum !== 'string' || obj.checksum.trim().length !== 64) {
    return {
      valid: false,
      reason: 'corrupted_checksum',
      error: 'Snapshot checksum is missing or invalid SHA-256 format.',
    };
  }

  // 4. Resume structure validation
  if (!obj.resume || typeof obj.resume !== 'object' || Array.isArray(obj.resume)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'Snapshot resume property must be an object.',
    };
  }

  const resume = obj.resume;
  if (!resume.personalInfo || typeof resume.personalInfo !== 'object' || Array.isArray(resume.personalInfo)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'personalInfo must be an object.',
    };
  }

  // Array checks
  const arrayFields = ['education', 'workExperience', 'projects', 'activities', 'characterReferences'];
  for (const field of arrayFields) {
    if (resume[field] !== undefined && !Array.isArray(resume[field])) {
      return {
        valid: false,
        reason: 'invalid_schema',
        error: `Section "${field}" must be an array.`,
      };
    }
    if (Array.isArray(resume[field]) && resume[field].length > 200) {
      return {
        valid: false,
        reason: 'oversized',
        error: `Section "${field}" exceeds maximum allowed entry count (200).`,
      };
    }
  }

  // Custom sections check
  if (resume.customSections !== undefined) {
    if (typeof resume.customSections !== 'object' || Array.isArray(resume.customSections)) {
      return {
        valid: false,
        reason: 'invalid_schema',
        error: 'customSections must be a key-value object.',
      };
    }
    const customKeys = Object.keys(resume.customSections);
    if (customKeys.length > 50) {
      return {
        valid: false,
        reason: 'oversized',
        error: 'Too many custom sections in snapshot (max 50).',
      };
    }
  }

  // 5. Size check
  const serialized = JSON.stringify(obj);
  if (serialized.length > MAX_SNAPSHOT_SIZE_BYTES) {
    return {
      valid: false,
      reason: 'oversized',
      error: `Snapshot payload size (${serialized.length} bytes) exceeds safety limit (${MAX_SNAPSHOT_SIZE_BYTES} bytes).`,
    };
  }

  // 6. SHA-256 Integrity Verification
  const { checksum: storedChecksum, ...payloadWithoutChecksum } = obj;
  const canonicalJson = canonicalizeToJson(payloadWithoutChecksum);
  const recomputedChecksum = await computeSha256(canonicalJson);

  if (recomputedChecksum.toLowerCase() !== storedChecksum.toLowerCase()) {
    return {
      valid: false,
      reason: 'corrupted_checksum',
      error: `Snapshot integrity check failed. Checksum mismatch. (Stored: ${storedChecksum.slice(0, 8)}..., Computed: ${recomputedChecksum.slice(0, 8)}...)`,
    };
  }

  const safePhotoDataUrl = sanitizePhotoDataUrl(resume.personalInfo.photoDataUrl);
  const validSnapshot: ResumeSnapshot = {
    appId: obj.appId,
    formatVersion: obj.formatVersion,
    schemaVersion: obj.schemaVersion || 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    template: {
      id: obj.template?.id || 'developer',
      version: obj.template?.version || 1,
      settings: obj.template?.settings || {},
    },
    sectionOrder: Array.isArray(obj.sectionOrder) ? obj.sectionOrder : [],
    resume: {
      personalInfo: {
        fullName: String(resume.personalInfo.fullName || ''),
        location: String(resume.personalInfo.location || ''),
        phone: String(resume.personalInfo.phone || ''),
        email: String(resume.personalInfo.email || ''),
        linkedin: String(resume.personalInfo.linkedin || ''),
        github: String(resume.personalInfo.github || ''),
        ...(safePhotoDataUrl !== undefined ? { photoDataUrl: safePhotoDataUrl } : {}),
        ...(Array.isArray(resume.personalInfo.headerBullets)
          ? { headerBullets: resume.personalInfo.headerBullets }
          : {}),
      },
      education: Array.isArray(resume.education) ? resume.education : [],
      workExperience: Array.isArray(resume.workExperience) ? resume.workExperience : [],
      projects: Array.isArray(resume.projects) ? resume.projects : [],
      activities: Array.isArray(resume.activities) ? resume.activities : [],
      additional: {
        technicalSkills: String(resume.additional?.technicalSkills || ''),
        certifications: String(resume.additional?.certifications || ''),
        languages: String(resume.additional?.languages || ''),
      },
      ...(Array.isArray(resume.characterReferences)
        ? { characterReferences: resume.characterReferences }
        : {}),
      customSections: resume.customSections || {},
    },
    appearanceSettings: obj.appearanceSettings || { theme: 'light' },
    checksum: storedChecksum,
  };

  return {
    valid: true,
    reason: 'valid',
    snapshot: validSnapshot,
  };
}

/**
 * Synchronous validation variant for synchronous testing.
 */
export function validateResumeSnapshotSync(raw: unknown): SnapshotValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'Snapshot must be a non-null JSON object.',
    };
  }

  const obj = raw as Record<string, any>;

  if (hasUnsafePrototypeKeys(obj)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'Invalid object prototype key in snapshot payload.',
    };
  }

  if (typeof obj.appId !== 'string' || obj.appId.trim() !== CURRENT_APP_ID) {
    return {
      valid: false,
      reason: 'invalid_app_id',
      error: `Snapshot appId "${obj.appId}" does not match "${CURRENT_APP_ID}".`,
    };
  }

  if (typeof obj.formatVersion !== 'number' || obj.formatVersion <= 0) {
    return {
      valid: false,
      reason: 'unsupported_version',
      error: 'Invalid or missing formatVersion in snapshot.',
    };
  }

  if (obj.formatVersion > CURRENT_FORMAT_VERSION) {
    return {
      valid: false,
      reason: 'unsupported_version',
      error: `Snapshot formatVersion ${obj.formatVersion} is newer than supported version (${CURRENT_FORMAT_VERSION}).`,
    };
  }

  if (typeof obj.checksum !== 'string' || obj.checksum.trim().length !== 64) {
    return {
      valid: false,
      reason: 'corrupted_checksum',
      error: 'Snapshot checksum is missing or invalid SHA-256 format.',
    };
  }

  if (!obj.resume || typeof obj.resume !== 'object' || Array.isArray(obj.resume)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'Snapshot resume property must be an object.',
    };
  }

  const resume = obj.resume;
  if (!resume.personalInfo || typeof resume.personalInfo !== 'object' || Array.isArray(resume.personalInfo)) {
    return {
      valid: false,
      reason: 'invalid_schema',
      error: 'personalInfo must be an object.',
    };
  }

  const { checksum: storedChecksum, ...payloadWithoutChecksum } = obj;
  const canonicalJson = canonicalizeToJson(payloadWithoutChecksum);
  const recomputedChecksum = computeSha256Sync(canonicalJson);

  if (recomputedChecksum.toLowerCase() !== storedChecksum.toLowerCase()) {
    return {
      valid: false,
      reason: 'corrupted_checksum',
      error: `Snapshot integrity check failed. Checksum mismatch. (Stored: ${storedChecksum.slice(0, 8)}..., Computed: ${recomputedChecksum.slice(0, 8)}...)`,
    };
  }

  const safePhotoDataUrl = sanitizePhotoDataUrl(resume.personalInfo.photoDataUrl);
  const validSnapshot: ResumeSnapshot = {
    appId: obj.appId,
    formatVersion: obj.formatVersion,
    schemaVersion: obj.schemaVersion || 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    template: {
      id: obj.template?.id || 'developer',
      version: obj.template?.version || 1,
      settings: obj.template?.settings || {},
    },
    sectionOrder: Array.isArray(obj.sectionOrder) ? obj.sectionOrder : [],
    resume: {
      personalInfo: {
        fullName: String(resume.personalInfo.fullName || ''),
        location: String(resume.personalInfo.location || ''),
        phone: String(resume.personalInfo.phone || ''),
        email: String(resume.personalInfo.email || ''),
        linkedin: String(resume.personalInfo.linkedin || ''),
        github: String(resume.personalInfo.github || ''),
        ...(safePhotoDataUrl !== undefined ? { photoDataUrl: safePhotoDataUrl } : {}),
        ...(Array.isArray(resume.personalInfo.headerBullets)
          ? { headerBullets: resume.personalInfo.headerBullets }
          : {}),
      },
      education: Array.isArray(resume.education) ? resume.education : [],
      workExperience: Array.isArray(resume.workExperience) ? resume.workExperience : [],
      projects: Array.isArray(resume.projects) ? resume.projects : [],
      activities: Array.isArray(resume.activities) ? resume.activities : [],
      additional: {
        technicalSkills: String(resume.additional?.technicalSkills || ''),
        certifications: String(resume.additional?.certifications || ''),
        languages: String(resume.additional?.languages || ''),
      },
      ...(Array.isArray(resume.characterReferences)
        ? { characterReferences: resume.characterReferences }
        : {}),
      customSections: resume.customSections || {},
    },
    appearanceSettings: obj.appearanceSettings || { theme: 'light' },
    checksum: storedChecksum,
  };

  return {
    valid: true,
    reason: 'valid',
    snapshot: validSnapshot,
  };
}
