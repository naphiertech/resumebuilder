import { CustomSection } from './customSection';
export * from './customSection';

export type BuiltInSectionId = 
  | 'personal' 
  | 'education' 
  | 'workExperience' 
  | 'projects' 
  | 'activities' 
  | 'additional';

export type SectionId = BuiltInSectionId | string;

export interface PersonalInfo {
  fullName: string;
  location: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  location: string;
  degree: string;
  year: string;
  major?: string;
  minor?: string;
  gwa?: string;
  coursework?: string;
  description?: string;
}

export interface WorkExperienceEntry {
  id: string;
  company: string;
  companyDescription?: string;
  location: string;
  position: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
  highlights: string[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  type?: string;
  year: string;
  highlights: string[];
}

export interface ActivityEntry {
  id: string;
  organization: string;
  location: string;
  role: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
  highlights: string[];
}

export interface AdditionalInfo {
  technicalSkills: string;
  certifications: string;
  languages: string;
}

export interface ResumeData {
  sectionOrder: SectionId[];
  personalInfo: PersonalInfo;
  education: EducationEntry[];
  workExperience: WorkExperienceEntry[];
  projects: ProjectEntry[];
  activities: ActivityEntry[];
  additional: AdditionalInfo;
  customSections: Record<string, CustomSection>;
}

export type SectionType = SectionId;

export const DEFAULT_SECTION_ORDER: SectionId[] = [
  'personal',
  'education',
  'workExperience',
  'projects',
  'activities',
  'additional',
];
