import React, { useEffect, useState } from 'react';
import { Loader2, Sparkles, FileSearch, Layers, Calendar } from 'lucide-react';

interface ParsingStepProps {
  fileName: string;
}

const PARSING_STAGES = [
  { icon: FileSearch, text: 'Extracting text and structure from document...' },
  { icon: Layers, text: 'Detecting resume sections and headings...' },
  { icon: Calendar, text: 'Mapping semantic fields, dates, and bullet points...' },
  { icon: Sparkles, text: 'Structuring data into editable resume schema...' },
];

export const ParsingStep: React.FC<ParsingStepProps> = ({ fileName }) => {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStage((prev) => (prev < PARSING_STAGES.length - 1 ? prev + 1 : prev));
    }, 450);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="py-12 px-4 text-center space-y-6">
      {/* Icon Spinner */}
      <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
        <div className="absolute inset-0 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 animate-pulse" />
        <Loader2 className="w-8 h-8 text-orange-600 animate-spin relative z-10" />
      </div>

      {/* Main Title */}
      <div className="space-y-1">
        <h3 className="serif-display text-2xl font-bold text-ink">
          Importing your resume...
        </h3>
        <p className="text-xs font-mono text-gray-400 truncate max-w-xs mx-auto">
          {fileName}
        </p>
      </div>

      {/* Stage indicators */}
      <div className="max-w-xs mx-auto space-y-2 text-left pt-2">
        {PARSING_STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isDone = idx < activeStage;
          const isCurrent = idx === activeStage;

          return (
            <div
              key={stage.text}
              className={`flex items-center gap-2.5 text-xs transition-colors duration-200 ${
                isCurrent
                  ? 'text-orange-600 font-semibold'
                  : isDone
                  ? 'text-gray-700 dark:text-gray-300'
                  : 'text-gray-300 dark:text-gray-600'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] shrink-0 ${
                  isCurrent
                    ? 'bg-orange-100 dark:bg-orange-950 text-orange-600 animate-pulse'
                    : isDone
                    ? 'bg-green-100 dark:bg-green-950 text-green-600'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                }`}
              >
                {isDone ? '✓' : <Icon className="w-3 h-3" />}
              </div>
              <span className="truncate">{stage.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
