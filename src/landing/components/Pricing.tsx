import React from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { LearnMoreChevron } from '../../components/ui/MotionPrimitives';

interface PricingProps {
  onOpenEditor: () => void;
}

export const Pricing: React.FC<PricingProps> = ({ onOpenEditor }) => {
  return (
    <section id="pricing" className="py-16 sm:py-24 border-t border-gray-200/80 bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
            Pricing
          </span>
          <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-4">
            Free to use. Always.
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            No subscriptions, no hidden watermarks, and no sign-up paywalls. Your data stays in your browser.
          </p>
        </div>

        {/* Free Plan Card */}
        <div className="p-6 sm:p-8 rounded-3xl border-2 border-orange-500/80 bg-orange-50/15 dark:bg-orange-950/20 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-orange-200/60 dark:border-orange-900/60">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl font-bold text-ink">Community Edition</span>
                <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-orange-600 text-white">
                  100% Free
                </span>
              </div>
              <p className="text-xs text-gray-500">All features unlocked for everyone.</p>
            </div>

            <div className="text-left sm:text-right">
              <span className="serif-display text-4xl font-bold text-ink">$0</span>
              <span className="text-xs font-mono text-gray-400 ml-1">/ forever</span>
            </div>
          </div>

          {/* Feature checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-6 text-xs text-gray-700 dark:text-gray-300 font-medium">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Full Visual Resume Editor</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Real-time Live A4 Preview</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Drag & Drop Section Reordering</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Universal Custom Sections</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Vector PDF Export (No watermark)</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Editable Word .docx Export</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Automatic Local Browser Saving</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Mobile & Tablet Touch Support</span>
            </div>
          </div>

          <div className="pt-4 border-t border-orange-200/60 dark:border-orange-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-gray-500">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>No account required • Instant browser access</span>
            </div>

            <button
              type="button"
              onClick={onOpenEditor}
              className="t-learn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold shadow-md active:scale-[0.98] transition-[background-color,transform] duration-150"
            >
              <span>Start Building Your Resume</span>
              <LearnMoreChevron />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
