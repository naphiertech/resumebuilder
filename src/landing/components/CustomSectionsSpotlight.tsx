import React, { useState } from 'react';
import { Plus, GripVertical, Sparkles, Check } from 'lucide-react';
import { LearnMoreChevron } from '../../components/ui/MotionPrimitives';

export const CustomSectionsSpotlight: React.FC<{ onOpenEditor: () => void }> = ({ onOpenEditor }) => {
  const [activePreset, setActivePreset] = useState<'awards' | 'certifications' | 'volunteer' | 'publications'>('awards');

  const presets = [
    {
      id: 'awards',
      title: 'Awards & Honors',
      example: 'Distinguished Capstone Innovation Award · Pacific Technology Council',
      badge: 'Award',
    },
    {
      id: 'certifications',
      title: 'Certifications',
      example: 'HashiCorp Certified Terraform Associate · Linux Foundation',
      badge: 'Credential',
    },
    {
      id: 'volunteer',
      title: 'Volunteer Experience',
      example: 'Lead Organizer · Code For Community Open Source Initiative',
      badge: 'Service',
    },
    {
      id: 'publications',
      title: 'Publications',
      example: 'Distributed Telemetry at Scale · IEEE Cloud & Edge Computing Journal',
      badge: 'Research',
    },
  ];

  return (
    <section id="custom-sections" className="py-16 sm:py-24 border-t border-gray-200/80 bg-gray-50/50 dark:bg-gray-900/40 landing-dots">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Copy & Interactive Preset Switcher */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
                Universal Custom Sections
              </span>
              <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-4 leading-tight">
                Your resume doesn't have to fit a rigid template.
              </h2>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                Start with the core sections you need, then add custom sections with custom field schemas. Awards, certifications, publications, volunteer work, or anything unique to your background.
              </p>
            </div>

            {/* Interactive Preset Buttons */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase text-gray-500 font-semibold block">
                Try Suggested Presets:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePreset(p.id as any)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] ${
                      activePreset === p.id
                        ? 'border-orange-500 bg-orange-50/80 dark:bg-orange-950/40 text-orange-900 dark:text-orange-200 shadow-xs'
                        : 'border-gray-200 hover:border-gray-300 bg-background text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span>{p.title}</span>
                    {activePreset === p.id ? (
                      <Check className="w-3.5 h-3.5 text-orange-600" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenEditor}
              className="t-learn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ink text-background text-xs font-semibold hover:opacity-90 transition-[opacity,transform] duration-150 shadow-sm active:scale-[0.97]"
            >
              <span>Build Custom Sections in Editor</span>
              <LearnMoreChevron />
            </button>
          </div>

          {/* Right Column: Visual Section Structure Representation */}
          <div className="lg:col-span-6">
            <div className="p-4 sm:p-6 rounded-2xl bg-background border border-gray-200 shadow-lg space-y-2 font-mono text-xs select-none">
              <div className="flex items-center justify-between pb-3 border-b border-gray-200 text-gray-400 text-[10px]">
                <span>DOCUMENT SECTION OUTLINE</span>
                <span className="text-orange-600 font-semibold">SHARED SECTION ORDER</span>
              </div>

              {/* Built-in Fixed Section */}
              <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-gray-800/40 rounded-lg border border-gray-200/80 text-gray-500">
                <span className="font-semibold">01 PERSONAL INFORMATION</span>
                <span className="text-[10px] text-gray-400 font-sans">Fixed Header</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-gray-200 text-ink">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-gray-400" />
                  <span>02 EDUCATION</span>
                </div>
                <span className="text-[10px] text-gray-400">Draggable</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-gray-200 text-ink">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-gray-400" />
                  <span>03 WORK EXPERIENCE</span>
                </div>
                <span className="text-[10px] text-gray-400">Draggable</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-gray-200 text-ink">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-gray-400" />
                  <span>04 PROJECTS</span>
                </div>
                <span className="text-[10px] text-gray-400">Draggable</span>
              </div>

              {/* Highlighted Custom Section */}
              <div
                key={activePreset}
                className="t-step-panel p-3 bg-orange-50/90 dark:bg-orange-950/50 rounded-lg border-2 border-orange-500/80 text-orange-950 dark:text-orange-100 shadow-md"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-spin" style={{ animationDuration: '6s' }} />
                    <span className="font-bold">
                      05 {presets.find((p) => p.id === activePreset)?.title.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded bg-orange-200 dark:bg-orange-900 text-orange-900 dark:text-orange-100">
                    Custom Section
                  </span>
                </div>
                <p className="text-[11px] font-sans text-orange-800 dark:text-orange-200 truncate mt-1">
                  {presets.find((p) => p.id === activePreset)?.example}
                </p>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-gray-200 text-ink">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-gray-400" />
                  <span>06 ACTIVITIES</span>
                </div>
                <span className="text-[10px] text-gray-400">Draggable</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-background rounded-lg border border-gray-200 text-ink">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-gray-400" />
                  <span>07 ADDITIONAL SKILLS</span>
                </div>
                <span className="text-[10px] text-gray-400">Draggable</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
