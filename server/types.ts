/**
 * Server-side Job Match types and contract interfaces.
 * Kept self-contained within /server to maintain clean TS project isolation.
 */

export type RequirementImportance = 'required' | 'preferred' | 'unclear';

export type JobMatchRecommendation = 'strong_match' | 'worth_applying' | 'weak_match';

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
  resume: any;
  jobDescription: string;
}

export interface JobMatchResponse {
  success: boolean;
  data?: JobMatchAnalysisResult;
  error?: string;
  errorType?: string;
  message?: string;
  retryAfterSeconds?: number;
  requestId?: string;
  cached?: boolean;
}
