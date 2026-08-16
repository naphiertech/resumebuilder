import { ResumeData } from '../resume/types/resume';

export type JobMatchRecommendation = 'strong_match' | 'worth_applying' | 'weak_match';

export type RequirementImportance = 'required' | 'preferred' | 'unclear';

export interface MatchedRequirement {
  requirement: string;
  evidence: string;
  confidence: number;
}

export interface PotentialMatch {
  requirement: string;
  evidence: string;
  explanation: string;
  confidence: number;
}

export interface MissingRequirement {
  requirement: string;
  importance: RequirementImportance;
  explanation: string;
}

export interface ExperienceGap {
  requirement: string;
  resumeEvidence: string;
  gap: string;
}

export interface ResumeSuggestion {
  section: string;
  suggestion: string;
  reason: string;
}

export interface JobMatchAnalysisResult {
  matchScore: number;
  recommendation: JobMatchRecommendation;
  matchedRequirements: MatchedRequirement[];
  potentialMatches: PotentialMatch[];
  missingRequirements: MissingRequirement[];
  experienceGaps: ExperienceGap[];
  resumeSuggestions: ResumeSuggestion[];
  warnings: string[];
}

export interface JobMatchRequest {
  resume: ResumeData;
  jobDescription: string;
}

export interface JobMatchResponse {
  success: boolean;
  data?: JobMatchAnalysisResult;
  error?: string;
  message?: string;
  retryAfterSeconds?: number;
  requestId?: string;
  cached?: boolean;
}

export type JobMatchStage =
  | 'idle'
  | 'reading_resume'
  | 'analyzing_job'
  | 'matching_requirements'
  | 'generating_insights'
  | 'complete';
