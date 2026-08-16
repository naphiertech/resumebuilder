import { create } from 'zustand';
import { ResumeData } from '../../resume/types/resume';
import { JobMatchAnalysisResult, JobMatchStage } from '../types';
import { fetchJobMatchAnalysis } from '../api/jobMatchApi';

interface JobMatchState {
  isOpen: boolean;
  jobDescription: string;
  isAnalyzing: boolean;
  stage: JobMatchStage;
  result: JobMatchAnalysisResult | null;
  error: string | null;
  privacyAccepted: boolean;
  cooldownSeconds: number | null;

  setIsOpen: (open: boolean) => void;
  setJobDescription: (text: string) => void;
  acceptPrivacy: () => void;
  runAnalysis: (resume: ResumeData) => Promise<void>;
  resetAnalysis: () => void;
  clearAll: () => void;
}

const PRIVACY_STORAGE_KEY = 'resumebuilder_gemini_privacy_accepted';

export const useJobMatchStore = create<JobMatchState>((set, get) => ({
  isOpen: false,
  jobDescription: '',
  isAnalyzing: false,
  stage: 'idle',
  result: null,
  error: null,
  privacyAccepted: typeof window !== 'undefined' ? localStorage.getItem(PRIVACY_STORAGE_KEY) === 'true' : false,
  cooldownSeconds: null,

  setIsOpen: (open: boolean) => {
    set({ isOpen: open });
  },

  setJobDescription: (text: string) => {
    set({ jobDescription: text, error: null });
  },

  acceptPrivacy: () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(PRIVACY_STORAGE_KEY, 'true');
    }
    set({ privacyAccepted: true });
  },

  runAnalysis: async (resume: ResumeData) => {
    const { jobDescription, isAnalyzing, cooldownSeconds } = get();

    if (isAnalyzing || (cooldownSeconds && cooldownSeconds > 0)) {
      return;
    }

    if (!jobDescription.trim()) {
      set({ error: 'Please paste a job description before analyzing.' });
      return;
    }

    set({
      isAnalyzing: true,
      error: null,
      result: null,
      stage: 'reading_resume',
    });

    try {
      // Advance stages naturally as processing begins
      setTimeout(() => {
        if (get().isAnalyzing && get().stage === 'reading_resume') {
          set({ stage: 'analyzing_job' });
        }
      }, 400);

      setTimeout(() => {
        if (get().isAnalyzing && get().stage === 'analyzing_job') {
          set({ stage: 'matching_requirements' });
        }
      }, 1200);

      setTimeout(() => {
        if (get().isAnalyzing && get().stage === 'matching_requirements') {
          set({ stage: 'generating_insights' });
        }
      }, 2200);

      const analysisResult = await fetchJobMatchAnalysis(resume, jobDescription);

      set({
        result: analysisResult,
        isAnalyzing: false,
        stage: 'complete',
        error: null,
        cooldownSeconds: null,
      });
    } catch (err: any) {
      const retryAfter = err?.retryAfterSeconds;
      set({
        isAnalyzing: false,
        stage: 'idle',
        error: err.message || 'Job analysis is temporarily unavailable. Please try again.',
        cooldownSeconds: typeof retryAfter === 'number' && retryAfter > 0 ? retryAfter : null,
      });

      if (typeof retryAfter === 'number' && retryAfter > 0) {
        let remaining = retryAfter;
        const interval = setInterval(() => {
          remaining--;
          if (remaining <= 0) {
            clearInterval(interval);
            set({ cooldownSeconds: null });
          } else {
            set({ cooldownSeconds: remaining });
          }
        }, 1000);
      }
    }
  },

  resetAnalysis: () => {
    set({
      isAnalyzing: false,
      stage: 'idle',
      result: null,
      error: null,
    });
  },

  clearAll: () => {
    set({
      jobDescription: '',
      isAnalyzing: false,
      stage: 'idle',
      result: null,
      error: null,
    });
  },
}));
