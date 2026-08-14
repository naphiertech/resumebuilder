import React from 'react';
import { ResumeTemplate } from './types';
import { DeveloperTemplate } from './developer/DeveloperTemplate';
import { DeveloperPdfDocument } from './developer/pdf/DeveloperPdfDocument';
import { generateDeveloperDocx } from './developer/docx/generateDeveloperDocx';
import { ResumeData } from '../features/resume/types/resume';

export const developerTemplate: ResumeTemplate = {
  id: 'developer',
  name: 'Developer Template',
  description: 'Classic single/multi-page Garamond resume template based on the source DOCX specification.',
  previewComponent: DeveloperTemplate,
  generatePdfDocument: (data: ResumeData) => React.createElement(DeveloperPdfDocument, { data }),
  generateDocxDocument: generateDeveloperDocx,
};

export const TEMPLATES: Record<string, ResumeTemplate> = {
  developer: developerTemplate,
};

export const getTemplate = (id: string = 'developer'): ResumeTemplate => {
  return TEMPLATES[id] || developerTemplate;
};
