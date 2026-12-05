import { ResumeData, DEFAULT_SECTION_ORDER } from '../types/resume';

export const emptyResume: ResumeData = {
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  personalInfo: {
    fullName: '',
    location: '',
    phone: '',
    email: '',
    linkedin: '',
    github: '',
  },
  education: [],
  workExperience: [],
  projects: [],
  activities: [],
  additional: {
    technicalSkills: '',
    certifications: '',
    languages: '',
  },
  characterReferences: [],
  customSections: {},
};
