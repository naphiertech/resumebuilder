import { ResumeSnapshot, CURRENT_FORMAT_VERSION, CURRENT_APP_ID } from './types';
import { DEFAULT_SECTION_ORDER } from '../resume/types/resume';
import { sanitizePhotoDataUrl } from '../resume/utils/photoUtils';

/**
 * Migration engine for ResumeSnapshot payloads.
 * Ensures older exported snapshots are seamlessly migrated to current schema version.
 */
export function migrateResumeSnapshot(raw: any): ResumeSnapshot {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Cannot migrate invalid snapshot object.');
  }

  const formatVersion = raw.formatVersion || 1;

  if (formatVersion > CURRENT_FORMAT_VERSION) {
    throw new Error(
      `This document was created with a newer version of Naphix Resume Builder (Format v${formatVersion}). Please update your application to open this file.`
    );
  }

  // Currently at Format v1
  let current: ResumeSnapshot = {
    appId: raw.appId || CURRENT_APP_ID,
    formatVersion: 1,
    schemaVersion: raw.schemaVersion || 1,
    exportedAt: raw.exportedAt || new Date().toISOString(),
    template: {
      id: raw.template?.id || 'developer',
      version: raw.template?.version || 1,
      settings: raw.template?.settings || {},
    },
    sectionOrder: Array.isArray(raw.sectionOrder) && raw.sectionOrder.length > 0
      ? raw.sectionOrder
      : [...DEFAULT_SECTION_ORDER],
    resume: {
      personalInfo: {
        fullName: raw.resume?.personalInfo?.fullName || '',
        location: raw.resume?.personalInfo?.location || '',
        phone: raw.resume?.personalInfo?.phone || '',
        email: raw.resume?.personalInfo?.email || '',
        linkedin: raw.resume?.personalInfo?.linkedin || '',
        github: raw.resume?.personalInfo?.github || '',
        ...(sanitizePhotoDataUrl(raw.resume?.personalInfo?.photoDataUrl) !== undefined
          ? { photoDataUrl: sanitizePhotoDataUrl(raw.resume.personalInfo.photoDataUrl) }
          : {}),
        ...(Array.isArray(raw.resume?.personalInfo?.headerBullets)
          ? { headerBullets: raw.resume.personalInfo.headerBullets }
          : {}),
      },
      education: Array.isArray(raw.resume?.education) ? raw.resume.education : [],
      workExperience: Array.isArray(raw.resume?.workExperience) ? raw.resume.workExperience : [],
      projects: Array.isArray(raw.resume?.projects) ? raw.resume.projects : [],
      activities: Array.isArray(raw.resume?.activities) ? raw.resume.activities : [],
      additional: {
        technicalSkills: raw.resume?.additional?.technicalSkills || '',
        certifications: raw.resume?.additional?.certifications || '',
        languages: raw.resume?.additional?.languages || '',
      },
      ...(Array.isArray(raw.resume?.characterReferences)
        ? { characterReferences: raw.resume.characterReferences }
        : {}),
      customSections: raw.resume?.customSections || {},
    },
    appearanceSettings: raw.appearanceSettings || { theme: 'light' },
    checksum: raw.checksum || '',
  };

  return current;
}
