import React from 'react';
import { HOW_IT_WORKS_STEPS } from '../data/landingContent';
import { UserCheck, Sliders, Download, Check } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const getStepIcon = (index: number) => {
    switch (index) {
      case 0:
        return <UserCheck className="w-5 h-5 text-orange-600" />;
      case 1:
        return <Sliders className="w-5 h-5 text-orange-600" />;
      case 2:
        return <Download className="w-5 h-5 text-orange-600" />;
      default:
        return <Check className="w-5 h-5 text-orange-600" />;
    }
  };

  const getStepVisual = (index: number) => {
    switch (index) {
      case 0:
        return (
          <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200/60 space-y-1.5 font-mono text-[10px]">
            <div className="flex justify-between items-center text-gray-500">
              <span>01 PERSONAL INFO</span>
              <span className="text-green-600">✓ Complete</span>
            </div>
            <div className="p-1.5 bg-background rounded border border-gray-200 text-ink font-semibold truncate">
              DAMIAN S. MERCER
            </div>
          </div>
        );
      case 1:
        return (
          <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200/60 space-y-1.5 font-mono text-[10px]">
            <div className="flex justify-between items-center text-gray-500">
              <span>Universal Sections</span>
              <span className="text-orange-600">+ Add Custom</span>
            </div>
            <div className="flex gap-1">
              <span className="px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300">Awards</span>
              <span className="px-1.5 py-0.5 rounded bg-background border border-gray-200 text-ink">Projects</span>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200/60 flex items-center justify-between font-mono text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="font-bold text-ink">A4 Standard</span>
            </div>
            <div className="flex gap-1">
              <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded font-bold">.PDF</span>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded font-bold">.DOCX</span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section id="how-it-works" className="py-16 sm:py-24 border-t border-gray-200/80 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
            Simple 3-Step Process
          </span>
          <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-4">
            How It Works
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            From empty template to application-ready resume in minutes.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <div
              key={step.step}
              className="flex flex-col justify-between p-6 rounded-2xl border border-gray-200 bg-background hover:border-gray-300 dark:hover:border-gray-700 shadow-xs hover:shadow-md transition-all duration-200"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-2xl font-bold text-orange-600/80">
                    {step.step}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 flex items-center justify-center">
                    {getStepIcon(index)}
                  </div>
                </div>

                <h3 className="text-base font-semibold text-ink mb-2">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                  {step.description}
                </p>
              </div>

              {getStepVisual(index)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
