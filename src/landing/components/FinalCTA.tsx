import React from 'react';
import { Sparkles, Check } from 'lucide-react';
import { LearnMoreChevron } from '../../components/ui/MotionPrimitives';

interface FinalCTAProps {
  onOpenEditor: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({ onOpenEditor }) => {
  return (
    <section className="py-20 sm:py-28 border-t border-gray-200/80 bg-background relative overflow-hidden landing-dots">
      <div className="absolute inset-0 landing-glow pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-orange-500/30 bg-orange-50/80 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 text-[11px] font-mono font-medium tracking-wide mb-6">
          <Sparkles className="w-3.5 h-3.5 text-orange-600" />
          <span>Ready to build?</span>
        </div>

        <h2 className="serif-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink mb-6 leading-tight">
          Your next application starts here.
        </h2>

        <p className="max-w-xl mx-auto text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-8 sm:mb-10 leading-relaxed">
          Build your resume in minutes, see it live on a real A4 page, and export clean PDF or Word files whenever you need them.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenEditor}
            className="t-learn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.98]"
          >
            <span>Create Your Resume</span>
            <LearnMoreChevron />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-gray-500 mt-8">
          <span className="inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-orange-600" /> No signup required
          </span>
          <span className="inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-orange-600" /> 100% Free
          </span>
          <span className="inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-orange-600" /> Stored locally in your browser
          </span>
        </div>
      </div>
    </section>
  );
};
