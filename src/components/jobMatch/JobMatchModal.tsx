import React, { useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Lightbulb, 
  Info, 
  HelpCircle, 
  RotateCcw, 
  ShieldCheck,
  FileText,
  Loader2
} from 'lucide-react';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { useJobMatchStore } from '../../features/jobMatch/store/jobMatchStore';
import { Button } from '../ui/Button';
import { usePresence } from '../ui/usePresence';
import { JobMatchRecommendation, RequirementImportance } from '../../features/jobMatch/types';

export const JobMatchModal: React.FC = () => {
  const { resumeData } = useResumeStore();
  const {
    isOpen,
    jobDescription,
    isAnalyzing,
    stage,
    result,
    error,
    privacyAccepted,
    cooldownSeconds,
    setIsOpen,
    setJobDescription,
    acceptPrivacy,
    runAnalysis,
    resetAnalysis,
  } = useJobMatchStore();

  const { isMounted, stateClassName } = usePresence(isOpen, 150);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isAnalyzing) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isAnalyzing, setIsOpen]);

  if (!isMounted) return null;

  const candidateName = resumeData.personalInfo?.fullName || 'Current Resume';
  const totalSections = resumeData.sectionOrder.length;

  const getRecommendationBadge = (rec: JobMatchRecommendation) => {
    switch (rec) {
      case 'strong_match':
        return {
          label: 'Strong Match',
          className: 'bg-green-100 text-green-800 dark:bg-green-950/80 dark:text-green-300 border-green-300 dark:border-green-800',
          description: 'Your resume demonstrates strong alignment with the key requirements for this role.',
        };
      case 'worth_applying':
        return {
          label: 'Worth Applying',
          className: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-800',
          description: 'You meet meaningful core requirements, though some preferred areas or gaps may need highlighting.',
        };
      case 'weak_match':
      default:
        return {
          label: 'Limited Alignment',
          className: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-300 dark:border-gray-700',
          description: 'The provided resume currently demonstrates limited alignment with the core requirements.',
        };
    }
  };

  const getImportanceBadge = (imp: RequirementImportance) => {
    switch (imp) {
      case 'required':
        return <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">Required</span>;
      case 'preferred':
        return <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">Preferred</span>;
      case 'unclear':
      default:
        return <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">Bonus</span>;
    }
  };

  const viewKey = isAnalyzing ? 'analyzing' : result ? 'result' : 'input';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden">
      <div
        className={`t-backdrop ${stateClassName} fixed inset-0 bg-black/60 backdrop-blur-xs`}
        onClick={() => {
          if (!isAnalyzing) setIsOpen(false);
        }}
        aria-hidden="true"
      />
      <div 
        className={`t-modal ${stateClassName} relative z-10 bg-background border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200/80 dark:border-gray-800 flex items-center justify-between gap-3 bg-gray-50/50 dark:bg-gray-900/40 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-orange-600/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                Job Match
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-900">
                  Gemini AI
                </span>
              </h2>
              <p className="text-xs text-gray-500 truncate">
                Analyze alignment between your resume and a target job description.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-ink p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div key={viewKey} className="t-step-panel flex-1 overflow-y-auto p-5 space-y-5">
          {/* Privacy Consent Banner */}
          {!privacyAccepted && (
            <div className="p-3.5 rounded-xl bg-orange-50/70 dark:bg-orange-950/30 border border-orange-200/80 dark:border-orange-900/60 flex items-start gap-3 text-xs">
              <ShieldCheck className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1">
                <p className="font-semibold text-ink">AI Privacy Notice</p>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  Your structured resume and the pasted job description will be securely sent to Google Gemini for matching analysis. Your document is not stored or used to train public models.
                </p>
              </div>
              <button
                type="button"
                onClick={acceptPrivacy}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-orange-600 text-white hover:bg-orange-500 transition-colors shrink-0"
              >
                I Understand
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-600 dark:text-red-400 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Analysis Notice</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* View 1: Loading State */}
          {isAnalyzing && (
            <div className="py-12 px-6 flex flex-col items-center justify-center text-center space-y-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-orange-600/10 dark:bg-orange-500/20 text-orange-600 flex items-center justify-center animate-pulse">
                  <Sparkles className="w-8 h-8" />
                </div>
                <Loader2 className="w-6 h-6 text-orange-600 animate-spin absolute -bottom-1 -right-1 bg-background rounded-full p-0.5" />
              </div>

              <div className="space-y-1.5 max-w-sm">
                <h3 className="text-base font-bold text-ink">
                  <span className="t-shimmer" data-text="Analyzing Job Alignment...">
                    Analyzing Job Alignment...
                  </span>
                </h3>
                <p className="text-xs text-gray-500">
                  Gemini is evaluating your structured experience against the job requirements.
                </p>
              </div>

              {/* Progress Steps */}
              <div className="w-full max-w-xs space-y-2.5 text-xs text-left bg-gray-50 dark:bg-gray-900/60 p-4 rounded-xl border border-gray-200/60 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">Reading structured resume</span>
                </div>
                <div className="flex items-center gap-2">
                  {stage === 'analyzing_job' || stage === 'matching_requirements' || stage === 'generating_insights' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                  ) : (
                    <Loader2 className="w-3.5 h-3.5 text-orange-600 animate-spin shrink-0" />
                  )}
                  <span className="text-gray-700 dark:text-gray-300">Extracting job requirements</span>
                </div>
                <div className="flex items-center gap-2">
                  {stage === 'matching_requirements' || stage === 'generating_insights' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                  ) : stage === 'analyzing_job' ? (
                    <Loader2 className="w-3.5 h-3.5 text-orange-600 animate-spin shrink-0" />
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border border-gray-300 dark:border-gray-700 shrink-0" />
                  )}
                  <span className="text-gray-700 dark:text-gray-300">Evaluating demonstrated evidence</span>
                </div>
                <div className="flex items-center gap-2">
                  {stage === 'generating_insights' ? (
                    <Loader2 className="w-3.5 h-3.5 text-orange-600 animate-spin shrink-0" />
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border border-gray-300 dark:border-gray-700 shrink-0" />
                  )}
                  <span className="text-gray-700 dark:text-gray-300">Synthesizing recommendations</span>
                </div>
              </div>
            </div>
          )}

          {/* View 2: Results Display */}
          {!isAnalyzing && result && (
            <div className="space-y-6">
              {/* Match Score & Recommendation Card */}
              {(() => {
                const recInfo = getRecommendationBadge(result.recommendation);
                return (
                  <div className="p-5 rounded-2xl bg-gray-50/80 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row items-center sm:items-start gap-4">
                    <div className="flex flex-col items-center justify-center w-24 h-24 rounded-2xl bg-background border border-gray-200 dark:border-gray-700 shadow-xs shrink-0">
                      <span className="text-3xl font-black font-mono text-ink tracking-tight">
                        {result.matchScore}%
                      </span>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-gray-500">
                        Match Score
                      </span>
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${recInfo.className}`}>
                          {recInfo.label}
                        </span>
                        <span className="text-xs text-gray-500 font-mono">
                          Based on demonstrated evidence
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                        {recInfo.description}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Matched Requirements */}
              {result.matchedRequirements.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-green-700 dark:text-green-400 flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Demonstrated Matches ({result.matchedRequirements.length})
                  </h4>
                  <div className="space-y-2">
                    {result.matchedRequirements.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-background border border-green-200/80 dark:border-green-950 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-ink">{item.requirement}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300">
                            {item.confidence}% Match
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic text-[11px]">
                          "{item.evidence}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Potential Matches */}
              {result.potentialMatches.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-1.5 font-mono">
                    <HelpCircle className="w-3.5 h-3.5" />
                    Potential Matches / Semantic Equivalents ({result.potentialMatches.length})
                  </h4>
                  <div className="space-y-2">
                    {result.potentialMatches.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-background border border-blue-200/80 dark:border-blue-950 text-xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-ink">{item.requirement}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                            {item.confidence}% Confidence
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-[11px] leading-relaxed">
                          {item.explanation}
                        </p>
                        {item.evidence && (
                          <p className="text-gray-500 dark:text-gray-500 italic text-[11px]">
                            Source: "{item.evidence}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Requirements */}
              {result.missingRequirements.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5 font-mono">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Missing Requirements ({result.missingRequirements.length})
                  </h4>
                  <div className="space-y-2">
                    {result.missingRequirements.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-background border border-amber-200/80 dark:border-amber-950 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-ink">{item.requirement}</span>
                          {getImportanceBadge(item.importance)}
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-[11px] leading-relaxed">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Experience Gaps */}
              {result.experienceGaps.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 flex items-center gap-1.5 font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    Experience & Seniority Gaps ({result.experienceGaps.length})
                  </h4>
                  <div className="space-y-2">
                    {result.experienceGaps.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-background border border-purple-200/80 dark:border-purple-950 text-xs space-y-1">
                        <span className="font-bold text-ink">{item.requirement}</span>
                        <p className="text-purple-700 dark:text-purple-300 text-[11px]">
                          <strong>Gap:</strong> {item.gap}
                        </p>
                        {item.resumeEvidence && (
                          <p className="text-gray-500 dark:text-gray-400 italic text-[11px]">
                            Current Evidence: "{item.resumeEvidence}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Resume Suggestions */}
              {result.resumeSuggestions.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400 flex items-center gap-1.5 font-mono">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Actionable Resume Suggestions ({result.resumeSuggestions.length})
                  </h4>
                  <div className="space-y-2">
                    {result.resumeSuggestions.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-background border border-orange-200/80 dark:border-orange-950 text-xs space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 uppercase">
                            {item.section}
                          </span>
                          <span className="font-semibold text-ink">{item.suggestion}</span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-[11px] leading-relaxed">
                          <strong>Why:</strong> {item.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warnings */}
              {result.warnings.length > 0 && (
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-800 space-y-1.5 text-xs text-gray-600 dark:text-gray-400">
                  <p className="font-bold flex items-center gap-1.5 text-ink font-mono text-[11px] uppercase">
                    <Info className="w-3.5 h-3.5 text-gray-500" />
                    Analysis Notes
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[11px]">
                    {result.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* View 3: Input Form (Default State) */}
          {!isAnalyzing && !result && (
            <div className="space-y-4">
              {/* Linked Resume Info Banner */}
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/80 dark:border-gray-800 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-orange-600 shrink-0" />
                  <span className="font-semibold text-ink truncate">{candidateName}</span>
                  <span className="text-gray-400">·</span>
                  <span className="text-gray-500">{totalSections} sections in editor</span>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300 font-semibold shrink-0">
                  Auto-Linked
                </span>
              </div>

              {/* Rate Limit Cooldown Notice */}
              {cooldownSeconds && cooldownSeconds > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0" />
                  <p>
                    Quota protection active: Please wait <strong>{cooldownSeconds}s</strong> before initiating another Gemini analysis.
                  </p>
                </div>
              )}

              {/* Job Description Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="job-description-input" className="font-semibold text-ink">
                    Job Description
                  </label>
                  <span className="text-gray-400 font-mono text-[11px]">
                    {jobDescription.length.toLocaleString()} / 12,000 characters
                  </span>
                </div>
                <textarea
                  id="job-description-input"
                  rows={10}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description or requirements here (minimum 20 characters)..."
                  className="w-full p-3.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-background text-ink text-xs focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-hidden transition-colors resize-y font-sans leading-relaxed"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-gray-200/80 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40 flex items-center justify-between gap-3 shrink-0">
          {!result ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                disabled={isAnalyzing}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                size="md"
                disabled={isAnalyzing || !jobDescription.trim() || (Boolean(cooldownSeconds) && cooldownSeconds! > 0)}
                onClick={() => runAnalysis(resumeData)}
                icon={<Sparkles className="w-4 h-4" />}
                className="bg-orange-600 hover:bg-orange-500 text-white shadow-sm disabled:opacity-50"
              >
                {cooldownSeconds && cooldownSeconds > 0
                  ? `Cooldown (${cooldownSeconds}s)`
                  : 'Analyze Job with Gemini'}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetAnalysis}
                icon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Change Job Description
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={() => setIsOpen(false)}
                className="bg-orange-600 hover:bg-orange-500 text-white"
              >
                Done
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
