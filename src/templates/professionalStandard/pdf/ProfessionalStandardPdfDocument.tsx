import React from 'react';
import { ResumeData } from '../../../features/resume/types/resume';
import { PaperSizeId } from '../../../features/resume/utils/paperSize';
import { DeveloperPdfDocument } from '../../developer/pdf/DeveloperPdfDocument';

interface ProfessionalStandardPdfDocumentProps {
  data: ResumeData;
  paperSize?: PaperSizeId;
}

export const ProfessionalStandardPdfDocument: React.FC<ProfessionalStandardPdfDocumentProps> = ({
  data,
  paperSize,
}) => {
  return <DeveloperPdfDocument data={data} variant="professional-standard" paperSize={paperSize} />;
};
