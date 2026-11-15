import React from 'react';
import { Check, Sparkles, UploadCloud } from 'lucide-react';
import { HERO_CONTENT } from '../data/landingContent';
import { LearnMoreChevron } from '../../components/ui/MotionPrimitives';

interface HeroProps {
  isLoaded?: boolean;
  onOpenEditor: () => void;
  onImportResume: () => void;
}

export const Hero: React.FC<HeroProps> = ({ isLoaded = true, onOpenEditor, onImportResume }) => {
  return (
    <section className="relative pt-12 sm:pt-20 pb-16 sm:pb-24 overflow-hidden landing-dots">
      {/* Background radial glow */}
      <div className="absolute inset-0 landing-glow pointer-events-none" />

      <div className={`relative max-w-5xl mx-auto px-4 sm:px-6 text-center t-stagger ${isLoaded ? 'is-shown' : ''}`}>
        {/* Announcement Badge */}
        <div className="t-stagger-line t-stagger-line--1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-orange-500/30 bg-orange-50/80 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 text-[11px] font-mono font-medium tracking-wide mb-5 sm:mb-6 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-orange-600" />
          <span>{HERO_CONTENT.badge}</span>
        </div>

        {/* Main Display Heading */}
        <h1 className="t-stagger-line t-stagger-line--2 serif-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-ink mb-5 sm:mb-6 leading-[1.1]">
          Build your resume. <br className="hidden sm:inline" />
          <span className="italic font-normal text-neutral-800 dark:text-neutral-200">
            See it come to life.
          </span>
        </h1>

        {/* Supporting Copy */}
        <p className="t-stagger-line t-stagger-line--3 max-w-2xl mx-auto text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-8 sm:mb-10 leading-relaxed">
          {HERO_CONTENT.subtitle}
        </p>

        {/* Dual Primary CTA Options: Create From Scratch & Import Existing Resume */}
        <div className="t-stagger-line t-stagger-line--4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-10 max-w-md sm:max-w-none mx-auto">
          <button
            type="button"
            onClick={onOpenEditor}
            className="t-learn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.98]"
          >
            <span>Create From Scratch</span>
            <LearnMoreChevron />
          </button>

          <button
            type="button"
            onClick={onImportResume}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-background/90 text-ink text-sm font-medium transition-[border-color,background-color,transform] duration-150 shadow-xs active:scale-[0.98]"
          >
            <UploadCloud className="w-4 h-4 text-orange-600" />
            <span>Import Existing Resume</span>
          </button>
        </div>

        {/* Supporting Points */}
        <div className="t-stagger-line t-stagger-line--5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-gray-500 mb-12 sm:mb-16">
          {HERO_CONTENT.proofPoints.map((point) => (
            <span key={point} className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span>{point}</span>
            </span>
          ))}
        </div>

        {/* Hero Visual Mockup */}
        <div className="t-stagger-line t-stagger-line--6 relative max-w-4xl mx-auto">
          {/* Laptop Mockup Wrapper */}
          <div className="laptop-frame p-2 sm:p-3 pb-0 bg-neutral-900 border border-neutral-800 rounded-t-2xl shadow-2xl">
            {/* Browser top chrome */}
            <div className="flex items-center justify-between px-3 py-2 bg-neutral-800/80 rounded-t-lg mb-1 border-b border-neutral-700/50">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
              </div>
              <div className="flex items-center gap-2 px-3 py-0.5 rounded bg-neutral-900 text-neutral-400 font-mono text-[10px]">
                <span>app.resume-editor.local</span>
              </div>
              <div className="w-10" />
            </div>

            {/* Product Screenshot */}
            <div className="relative rounded-b-md overflow-hidden bg-background border border-neutral-200/20 aspect-16/10 sm:aspect-16/9.5">
              <img
                src="/landing/screenshots/desktop_100_percent_zoom.png"
                alt="CraftCV Resume Builder split-screen workspace with visual editor and live synchronized A4 preview"
                className="w-full h-full object-cover object-top"
                loading="eager"
                fetchPriority="high"
                width="1200"
                height="750"
              />

              {/* Floating Live Sync Badge */}
              <div className="absolute bottom-3 right-3 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ink/90 text-background backdrop-blur border border-white/20 shadow-lg text-[11px] font-mono">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                <span>Live Preview Synchronized</span>
              </div>
            </div>
          </div>
          <div className="laptop-base" />
        </div>
      </div>
    </section>
  );
};
