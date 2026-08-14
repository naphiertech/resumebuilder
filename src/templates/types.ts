import React from 'react';
import { ResumeData } from '../features/resume/types/resume';

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  previewComponent: React.ComponentType<{ data: ResumeData }>;
  generatePdfDocument: (data: ResumeData) => React.ReactElement;
  generateDocxDocument: (data: ResumeData) => Promise<Blob>;
}
