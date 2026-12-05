import React from 'react';
import { ResumeData } from '../../features/resume/types/resume';
import { DeveloperTemplate } from '../developer/DeveloperTemplate';

interface ProfessionalStandardTemplateProps {
  data: ResumeData;
}

export const ProfessionalStandardTemplate: React.FC<ProfessionalStandardTemplateProps> = ({
  data,
}) => {
  return <DeveloperTemplate data={data} variant="professional-standard" />;
};
