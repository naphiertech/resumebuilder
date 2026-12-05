import React from 'react';
import { ResumeData, TemplateId } from '../features/resume/types/resume';
import { PaperSizeId } from '../features/resume/utils/paperSize';

export interface TemplateRenderOptions {
  paperSize?: PaperSizeId;
}

export interface ResumeTemplate {
  id: TemplateId;
  name: string;
  shortName: string;
  description: string;
  previewComponent: React.ComponentType<{ data: ResumeData }>;
  generatePdfDocument: (data: ResumeData, options?: TemplateRenderOptions) => React.ReactElement;
  generateDocxDocument: (data: ResumeData, options?: TemplateRenderOptions) => Promise<Blob>;
}
