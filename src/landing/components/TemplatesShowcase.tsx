import React from 'react';
import { TEMPLATES_DATA } from '../data/landingContent';
import { LearnMoreChevron } from '../../components/ui/MotionPrimitives';
import { TemplateId } from '../../features/resume/types/resume';

interface TemplatesShowcaseProps {
  onOpenEditor: (templateId?: TemplateId) => void;
}

export const TemplatesShowcase: React.FC<TemplatesShowcaseProps> = ({ onOpenEditor }) => {
  return (
    <section id="templates" className="py-16 sm:py-24 border-t border-gray-200/80 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
            Proven Typography
          </span>
          <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-4">
            Start with a structure that works
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Engineered around recruiter readability, rigorous A4 proportions, and single-page ATS compliance.
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEMPLATES_DATA.map((tmpl) => (
            <div
              key={tmpl.id}
              className={`flex flex-col justify-between p-5 sm:p-6 rounded-2xl border ${
                tmpl.active
                  ? 't-card-hover border-orange-500/80 bg-orange-50/20 dark:bg-orange-950/20 shadow-md ring-1 ring-orange-500/20'
                  : 'border-gray-200 bg-background opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-base font-bold text-ink">{tmpl.name}</span>
                  <span
                    className={`font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                      tmpl.active
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                    }`}
                  >
                    {tmpl.tag}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-5 leading-relaxed">
                  {tmpl.description}
                </p>

                {/* Template Mini Preview Sheet */}
                <div className="p-3 bg-background rounded-xl border border-gray-200/80 shadow-xs mb-4 font-mono text-[10px] space-y-1.5">
                  <div className="flex justify-between items-center text-gray-400 pb-1 border-b border-gray-100 dark:border-gray-800">
                    <span>Typography</span>
                    <span className="text-ink font-semibold">{tmpl.font}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-400">
                    <span>Category</span>
                    <span className="text-gray-600 dark:text-gray-300">{tmpl.style}</span>
                  </div>
                </div>
              </div>

              <div>
                {tmpl.active ? (
                  <button
                    type="button"
                    onClick={() => onOpenEditor(tmpl.id as TemplateId)}
                    className="t-learn w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold shadow-sm transition-[background-color,transform] duration-150 active:scale-[0.98]"
                  >
                    <span>Use {tmpl.name}</span>
                    <LearnMoreChevron />
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full py-2.5 px-4 rounded-xl bg-gray-100 dark:bg-gray-800/60 text-gray-400 text-xs font-medium cursor-not-allowed"
                  >
                    In Active Development
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
