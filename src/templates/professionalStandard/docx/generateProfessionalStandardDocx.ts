import { ResumeData } from '../../../features/resume/types/resume';
import { GenerateDocxOptions, generateDeveloperDocx } from '../../developer/docx/generateDeveloperDocx';

export const generateProfessionalStandardDocx = async (
  data: ResumeData,
  options: Omit<GenerateDocxOptions, 'variant'> = {}
): Promise<Blob> => {
  return generateDeveloperDocx(data, { ...options, variant: 'professional-standard' });
};
