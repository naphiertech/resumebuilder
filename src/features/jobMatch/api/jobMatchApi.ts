import { ResumeData } from '../../resume/types/resume';
import { JobMatchAnalysisResult, JobMatchResponse } from '../types';

export async function fetchJobMatchAnalysis(
  resume: ResumeData,
  jobDescription: string
): Promise<JobMatchAnalysisResult> {
  // Strip binary photo data and third-party character reference contacts before API transmission
  const { photoDataUrl: _omittedPhoto, ...cleanPersonalInfo } = resume.personalInfo;
  const { characterReferences: _omittedRefs, ...cleanRest } = resume;
  const payloadResume: ResumeData = {
    ...cleanRest,
    personalInfo: cleanPersonalInfo,
  };

  const response = await fetch('/api/job-match', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      resume: payloadResume,
      jobDescription,
    }),
  });

  let data: JobMatchResponse;
  try {
    data = await response.json();
  } catch {
    throw new Error('Received an invalid response from the server.');
  }

  if (!response.ok || !data.success || !data.data) {
    const errorMsg = data.message || data.error || 'Job analysis is temporarily unavailable. Please try again.';
    const customErr: any = new Error(errorMsg);
    if (data.retryAfterSeconds) {
      customErr.retryAfterSeconds = data.retryAfterSeconds;
    }
    throw customErr;
  }

  return data.data;
}
