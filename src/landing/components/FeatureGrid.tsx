import React from 'react';
import { 
  Eye, 
  MoveVertical, 
  Sparkles, 
  FileText, 
  FileCode, 
  Smartphone, 
  CheckCircle2,
  GripVertical
} from 'lucide-react';
import { FEATURES_DATA } from '../data/landingContent';

export const FeatureGrid: React.FC = () => {
  const renderCardVisual = (previewType?: string) => {
    switch (previewType) {
      case 'dnd':
        return (
          <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-800/60 rounded-lg border border-gray-200/60 space-y-1.5 font-mono text-[10px]">
            <div className="flex items-center justify-between p-1.5 bg-background rounded border border-gray-200 text-ink shadow-xs">
              <span className="flex items-center gap-1">
                <GripVertical className="w-3 h-3 text-gray-400" />
                <span>02 EDUCATION</span>
              </span>
              <span className="text-[9px] text-gray-400">⠿</span>
            </div>
            <div className="flex items-center justify-between p-1.5 bg-background rounded border border-orange-400 text-orange-700 dark:text-orange-300 shadow-xs">
              <span className="flex items-center gap-1">
                <GripVertical className="w-3 h-3 text-orange-500" />
                <span className="font-semibold">03 PROJECTS</span>
              </span>
              <span className="text-[9px] text-orange-500 font-bold">Dragging</span>
            </div>
          </div>
        );

      case 'custom':
        return (
          <div className="mt-3 flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
            <span className="px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200/70">
              + Awards
            </span>
            <span className="px-2 py-0.5 rounded-md bg-background text-ink border border-gray-200">
              + Certifications
            </span>
            <span className="px-2 py-0.5 rounded-md bg-background text-ink border border-gray-200">
              + Volunteer
            </span>
            <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500">
              + Custom Schema
            </span>
          </div>
        );

      case 'export':
        return (
          <div className="mt-3 flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800/60 rounded-lg border border-gray-200/60">
            <div className="w-6 h-6 rounded bg-red-100 text-red-700 flex items-center justify-center font-bold text-[10px]">
              PDF
            </div>
            <div className="flex-1 min-w-0 font-mono text-[10px]">
              <p className="text-ink font-semibold truncate">resume_export.pdf</p>
              <p className="text-gray-400 text-[9px]">Vector A4 • Print Ready</p>
            </div>
          </div>
        );

      case 'format':
        return (
          <div className="mt-3 flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800/60 rounded-lg border border-gray-200/60">
            <div className="w-6 h-6 rounded bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
              DOC
            </div>
            <div className="flex-1 min-w-0 font-mono text-[10px]">
              <p className="text-ink font-semibold truncate">developer_resume.docx</p>
              <p className="text-gray-400 text-[9px]">Editable Word • Native Tabs</p>
            </div>
          </div>
        );

      case 'mirror':
        return (
          <div className="mt-3 flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800/60 rounded-lg border border-gray-200/60 font-mono text-[10px]">
            <span className="text-gray-600 dark:text-gray-400">Editor State</span>
            <span className="text-orange-600 font-bold">⇄</span>
            <span className="text-ink font-semibold">A4 Sheet</span>
          </div>
        );

      default:
        return null;
    }
  };

  const getIcon = (name: string) => {
    switch (name) {
      case 'Eye':
        return <Eye className="w-4 h-4 text-orange-600" />;
      case 'MoveVertical':
        return <MoveVertical className="w-4 h-4 text-orange-600" />;
      case 'Sparkles':
        return <Sparkles className="w-4 h-4 text-orange-600" />;
      case 'FileText':
        return <FileText className="w-4 h-4 text-orange-600" />;
      case 'FileCode':
        return <FileCode className="w-4 h-4 text-orange-600" />;
      case 'Smartphone':
        return <Smartphone className="w-4 h-4 text-orange-600" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-orange-600" />;
    }
  };

  return (
    <section id="features" className="py-16 sm:py-24 border-t border-gray-200/80 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-orange-600 font-bold block mb-2">
            Essential Features
          </span>
          <h2 className="serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-4">
            Everything you need to build your resume
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            A focused tool built around structured data, instant feedback, and clean exports.
          </p>
        </div>

        {/* 3-Column Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {FEATURES_DATA.map((feature) => (
            <div
              key={feature.id}
              className="flex flex-col justify-between p-5 sm:p-6 rounded-2xl border border-gray-200 bg-background hover:border-gray-300 dark:hover:border-gray-700 shadow-xs hover:shadow-md transition-all duration-200 group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 flex items-center justify-center">
                    {getIcon(feature.iconName)}
                  </div>
                  {feature.tag && (
                    <span className="font-mono text-[10px] uppercase font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                      {feature.tag}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-ink mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Mini UI Demonstration Fragment */}
              {renderCardVisual(feature.previewType)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
