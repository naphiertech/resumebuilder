import { ResumeData, DEFAULT_SECTION_ORDER } from '../resume/types/resume';
import {
  ResumeSnapshot,
  CURRENT_APP_ID,
  CURRENT_FORMAT_VERSION,
  CURRENT_SCHEMA_VERSION,
  RestoredResumeResult,
} from './types';
import { canonicalizeToJson, computeSha256, computeSha256Sync } from './checksum';

export interface CreateSnapshotOptions {
  templateId?: string;
  templateVersion?: number;
  templateSettings?: Record<string, any>;
  theme?: 'light' | 'dark';
}

/**
 * Creates a deterministic, portable ResumeSnapshot from current ResumeData.
 */
export async function createResumeSnapshot(
  resumeData: ResumeData,
  options: CreateSnapshotOptions = {}
): Promise<ResumeSnapshot> {
  const payloadWithoutChecksum: Omit<ResumeSnapshot, 'checksum'> = {
    appId: CURRENT_APP_ID,
    formatVersion: CURRENT_FORMAT_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    template: {
      id: options.templateId || 'developer',
      version: options.templateVersion || 1,
      settings: options.templateSettings || {},
    },
    sectionOrder: resumeData.sectionOrder && resumeData.sectionOrder.length > 0
      ? [...resumeData.sectionOrder]
      : [...DEFAULT_SECTION_ORDER],
    resume: {
      personalInfo: {
        fullName: resumeData.personalInfo.fullName || '',
        location: resumeData.personalInfo.location || '',
        phone: resumeData.personalInfo.phone || '',
        email: resumeData.personalInfo.email || '',
        linkedin: resumeData.personalInfo.linkedin || '',
        github: resumeData.personalInfo.github || '',
        ...(resumeData.personalInfo.photoDataUrl !== undefined
          ? { photoDataUrl: resumeData.personalInfo.photoDataUrl }
          : {}),
        ...(Array.isArray(resumeData.personalInfo.headerBullets)
          ? { headerBullets: [...resumeData.personalInfo.headerBullets] }
          : {}),
      },
      education: (resumeData.education || []).map((e) => ({ ...e })),
      workExperience: (resumeData.workExperience || []).map((w) => ({
        ...w,
        highlights: [...(w.highlights || [])],
      })),
      projects: (resumeData.projects || []).map((p) => ({
        ...p,
        highlights: [...(p.highlights || [])],
      })),
      activities: (resumeData.activities || []).map((a) => ({
        ...a,
        highlights: [...(a.highlights || [])],
      })),
      additional: {
        technicalSkills: resumeData.additional?.technicalSkills || '',
        certifications: resumeData.additional?.certifications || '',
        languages: resumeData.additional?.languages || '',
      },
      ...(Array.isArray(resumeData.characterReferences)
        ? { characterReferences: resumeData.characterReferences.map((r) => ({ ...r })) }
        : {}),
      customSections: JSON.parse(JSON.stringify(resumeData.customSections || {})),
    },
    appearanceSettings: {
      theme: options.theme || 'light',
    },
  };

  const canonicalJson = canonicalizeToJson(payloadWithoutChecksum);
  const checksum = await computeSha256(canonicalJson);

  return {
    ...payloadWithoutChecksum,
    checksum,
  };
}

/**
 * Synchronous variant for test suites or synchronous build operations.
 */
export function createResumeSnapshotSync(
  resumeData: ResumeData,
  options: CreateSnapshotOptions = {}
): ResumeSnapshot {
  const payloadWithoutChecksum: Omit<ResumeSnapshot, 'checksum'> = {
    appId: CURRENT_APP_ID,
    formatVersion: CURRENT_FORMAT_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    template: {
      id: options.templateId || 'developer',
      version: options.templateVersion || 1,
      settings: options.templateSettings || {},
    },
    sectionOrder: resumeData.sectionOrder && resumeData.sectionOrder.length > 0
      ? [...resumeData.sectionOrder]
      : [...DEFAULT_SECTION_ORDER],
    resume: {
      personalInfo: {
        fullName: resumeData.personalInfo.fullName || '',
        location: resumeData.personalInfo.location || '',
        phone: resumeData.personalInfo.phone || '',
        email: resumeData.personalInfo.email || '',
        linkedin: resumeData.personalInfo.linkedin || '',
        github: resumeData.personalInfo.github || '',
        ...(resumeData.personalInfo.photoDataUrl !== undefined
          ? { photoDataUrl: resumeData.personalInfo.photoDataUrl }
          : {}),
        ...(Array.isArray(resumeData.personalInfo.headerBullets)
          ? { headerBullets: [...resumeData.personalInfo.headerBullets] }
          : {}),
      },
      education: (resumeData.education || []).map((e) => ({ ...e })),
      workExperience: (resumeData.workExperience || []).map((w) => ({
        ...w,
        highlights: [...(w.highlights || [])],
      })),
      projects: (resumeData.projects || []).map((p) => ({
        ...p,
        highlights: [...(p.highlights || [])],
      })),
      activities: (resumeData.activities || []).map((a) => ({
        ...a,
        highlights: [...(a.highlights || [])],
      })),
      additional: {
        technicalSkills: resumeData.additional?.technicalSkills || '',
        certifications: resumeData.additional?.certifications || '',
        languages: resumeData.additional?.languages || '',
      },
      ...(Array.isArray(resumeData.characterReferences)
        ? { characterReferences: resumeData.characterReferences.map((r) => ({ ...r })) }
        : {}),
      customSections: JSON.parse(JSON.stringify(resumeData.customSections || {})),
    },
    appearanceSettings: {
      theme: options.theme || 'light',
    },
  };

  const canonicalJson = canonicalizeToJson(payloadWithoutChecksum);
  const checksum = computeSha256Sync(canonicalJson);

  return {
    ...payloadWithoutChecksum,
    checksum,
  };
}

/**
 * Restores structured ResumeData directly from a validated ResumeSnapshot.
 */
export function restoreResumeSnapshot(snapshot: ResumeSnapshot): RestoredResumeResult {
  const warnings: string[] = [];

  const resumeData: ResumeData = {
    sectionOrder: snapshot.sectionOrder && snapshot.sectionOrder.length > 0
      ? [...snapshot.sectionOrder]
      : [...DEFAULT_SECTION_ORDER],
    personalInfo: {
      fullName: snapshot.resume?.personalInfo?.fullName || '',
      location: snapshot.resume?.personalInfo?.location || '',
      phone: snapshot.resume?.personalInfo?.phone || '',
      email: snapshot.resume?.personalInfo?.email || '',
      linkedin: snapshot.resume?.personalInfo?.linkedin || '',
      github: snapshot.resume?.personalInfo?.github || '',
      ...(snapshot.resume?.personalInfo?.photoDataUrl !== undefined
        ? { photoDataUrl: snapshot.resume.personalInfo.photoDataUrl }
        : {}),
      ...(Array.isArray(snapshot.resume?.personalInfo?.headerBullets)
        ? { headerBullets: [...snapshot.resume.personalInfo.headerBullets] }
        : {}),
    },
    education: (snapshot.resume?.education || []).map((e) => ({ ...e })),
    workExperience: (snapshot.resume?.workExperience || []).map((w) => ({
      ...w,
      highlights: [...(w.highlights || [])],
    })),
    projects: (snapshot.resume?.projects || []).map((p) => ({
      ...p,
      highlights: [...(p.highlights || [])],
    })),
    activities: (snapshot.resume?.activities || []).map((a) => ({
      ...a,
      highlights: [...(a.highlights || [])],
    })),
    additional: {
      technicalSkills: snapshot.resume?.additional?.technicalSkills || '',
      certifications: snapshot.resume?.additional?.certifications || '',
      languages: snapshot.resume?.additional?.languages || '',
    },
    ...(Array.isArray(snapshot.resume?.characterReferences)
      ? { characterReferences: snapshot.resume.characterReferences.map((r) => ({ ...r })) }
      : {}),
    customSections: JSON.parse(JSON.stringify(snapshot.resume?.customSections || {})),
  };

  const templateId = snapshot.template?.id || 'developer';
  const theme = snapshot.appearanceSettings?.theme;

  return {
    resumeData,
    templateId,
    theme,
    warnings,
    restoredFromSnapshot: true,
  };
}
