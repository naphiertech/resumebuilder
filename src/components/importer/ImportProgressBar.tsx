import React from 'react';

interface ImportProgressBarProps {
  progressPercent: number;
  message: string;
}

export const ImportProgressBar: React.FC<ImportProgressBarProps> = ({
  progressPercent,
  message,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-gray-500 dark:text-gray-400 truncate pr-2">
          {message || 'Processing...'}
        </span>
        <span className="font-mono font-bold text-orange-600 dark:text-orange-400 shrink-0">
          {progressPercent}%
        </span>
      </div>

      <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden border border-gray-200/60 dark:border-gray-700/60">
        <div
          className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-300 ease-out shadow-xs"
          style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
        />
      </div>
    </div>
  );
};
