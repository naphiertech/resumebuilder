import { z } from 'zod';

export const customFieldTypeSchema = z.enum([
  'text',
  'textarea',
  'date',
  'number',
  'email',
  'tel',
  'url',
  'checkbox',
  'select',
  'dateRange',
  'location',
  'bullets',
]);

export const customFieldDefinitionSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: customFieldTypeSchema,
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  options: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
});

export const customSectionEntrySchema = z.object({
  id: z.string(),
  values: z.record(z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])),
});

export const customSectionSchema = z.object({
  id: z.string(),
  type: z.literal('custom'),
  title: z.string(),
  fields: z.array(customFieldDefinitionSchema),
  entries: z.array(customSectionEntrySchema),
});

export const personalInfoSchema = z.object({
  fullName: z.string(),
  location: z.string(),
  phone: z.string(),
  email: z.string(),
  linkedin: z.string(),
  github: z.string(),
  photoDataUrl: z.string().optional(),
  headerBullets: z.array(z.string()).optional(),
});

export const educationEntrySchema = z.object({
  id: z.string(),
  institution: z.string(),
  location: z.string(),
  degree: z.string(),
  year: z.string(),
  major: z.string().optional(),
  minor: z.string().optional(),
  gwa: z.string().optional(),
  coursework: z.string().optional(),
  description: z.string().optional(),
});

export const workExperienceEntrySchema = z.object({
  id: z.string(),
  company: z.string(),
  companyDescription: z.string().optional(),
  location: z.string(),
  position: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  isCurrent: z.boolean().optional(),
  highlights: z.array(z.string()),
});

export const projectEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string().optional(),
  year: z.string(),
  highlights: z.array(z.string()),
});

export const activityEntrySchema = z.object({
  id: z.string(),
  organization: z.string(),
  location: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  isCurrent: z.boolean().optional(),
  highlights: z.array(z.string()),
});

export const additionalInfoSchema = z.object({
  technicalSkills: z.string(),
  certifications: z.string(),
  languages: z.string(),
});

export const characterReferenceEntrySchema = z.object({
  id: z.string(),
  fullName: z.string(),
  position: z.string(),
  company: z.string(),
  phone: z.string(),
  email: z.string(),
  relationship: z.string().optional(),
});

export const resumeSchema = z.object({
  sectionOrder: z.array(z.string()).optional(),
  personalInfo: personalInfoSchema,
  education: z.array(educationEntrySchema),
  workExperience: z.array(workExperienceEntrySchema),
  projects: z.array(projectEntrySchema),
  activities: z.array(activityEntrySchema),
  additional: additionalInfoSchema,
  characterReferences: z.array(characterReferenceEntrySchema).optional(),
  customSections: z.record(customSectionSchema).optional(),
});
