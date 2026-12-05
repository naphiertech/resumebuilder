import React from 'react';
import { ResumeTemplate, TemplateRenderOptions } from './types';
import { DeveloperTemplate } from './developer/DeveloperTemplate';
import { DeveloperPdfDocument } from './developer/pdf/DeveloperPdfDocument';
import { generateDeveloperDocx } from './developer/docx/generateDeveloperDocx';
import { ProfessionalStandardTemplate } from './professionalStandard/ProfessionalStandardTemplate';
import { ProfessionalStandardPdfDocument } from './professionalStandard/pdf/ProfessionalStandardPdfDocument';
import { generateProfessionalStandardDocx } from './professionalStandard/docx/generateProfessionalStandardDocx';
import { ResumeData, TemplateId } from '../features/resume/types/resume';

export const developerTemplate: ResumeTemplate = {
  id: 'developer',
  name: 'Developer Standard',
  shortName: 'Developer',
  description: 'Classic single/multi-page Garamond resume template based on the source DOCX specification.',
  previewComponent: DeveloperTemplate,
  generatePdfDocument: (data: ResumeData, options?: TemplateRenderOptions) =>
    React.createElement(DeveloperPdfDocument, { data, paperSize: options?.paperSize }),
  generateDocxDocument: (data: ResumeData, options?: TemplateRenderOptions) =>
    generateDeveloperDocx(data, { paperSize: options?.paperSize }),
};

export const professionalStandardTemplate: ResumeTemplate = {
  id: 'professional-standard',
  name: 'Professional Standard',
  shortName: 'Pro (2×2 + Refs)',
  description:
    'Formal Garamond resume format with a 3-column 2×2 photo header, highlight bullets, and Character References.',
  previewComponent: ProfessionalStandardTemplate,
  generatePdfDocument: (data: ResumeData, options?: TemplateRenderOptions) =>
    React.createElement(ProfessionalStandardPdfDocument, {
      data,
      paperSize: options?.paperSize,
    }),
  generateDocxDocument: (data: ResumeData, options?: TemplateRenderOptions) =>
    generateProfessionalStandardDocx(data, { paperSize: options?.paperSize }),
};

export const TEMPLATES: Record<TemplateId, ResumeTemplate> = {
  developer: developerTemplate,
  'professional-standard': professionalStandardTemplate,
};

export const TEMPLATE_LIST: ResumeTemplate[] = [
  developerTemplate,
  professionalStandardTemplate,
];

export const getTemplate = (id: string = 'developer'): ResumeTemplate => {
  return TEMPLATES[id as TemplateId] || developerTemplate;
};
