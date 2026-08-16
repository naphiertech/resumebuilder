import React from 'react';
import { Check, Loader2, Circle } from 'lucide-react';
import { StageStatus } from '../../features/importer/types';

interface ImportStageListProps {
  stages: StageStatus[];
}

export const ImportStageList: React.FC<ImportStageListProps> = ({ stages }) => {
  // Filter out skipped stages or render them subtly
  const visibleStages = stages.filter((s) => s.status !== 'skipped');

  return (
    <div className="space-y-1.5 max-h-[36vh] overflow-y-auto pr-1">
      {visibleStages.map((stage) => {
        const isDone = stage.status === 'completed';
        const isInProgress = stage.status === 'in-progress';
        const isFailed = stage.status === 'failed';

        return (
          <div
            key={stage.id}
            className={`flex items-center justify-between py-1.5 px-2.5 rounded-lg text-xs transition-all duration-200 ${
              isInProgress
                ? 'bg-orange-50/80 dark:bg-orange-950/30 text-orange-900 dark:text-orange-200 border border-orange-200/60 dark:border-orange-900/40'
                : isDone
                ? 'text-gray-700 dark:text-gray-300'
                : isFailed
                ? 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300'
                : 'text-gray-400 dark:text-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {/* Icon / Status Mark */}
              <div className="w-4 h-4 flex items-center justify-center shrink-0">
                {isDone ? (
                  <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400 stroke-[2.5]" />
                ) : isInProgress ? (
                  <Loader2 className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 animate-spin" />
                ) : isFailed ? (
                  <span className="text-red-500 font-bold text-xs">✕</span>
                ) : (
                  <Circle className="w-3 h-3 text-gray-300 dark:text-gray-700 stroke-[1.5]" />
                )}
              </div>

              {/* Stage Name */}
              <span
                className={`truncate ${
                  isInProgress
                    ? 'font-semibold text-orange-700 dark:text-orange-300'
                    : isDone
                    ? 'font-medium text-ink'
                    : 'text-gray-400 dark:text-gray-600'
                }`}
              >
                {stage.label}
              </span>
            </div>

            {/* Optional Detail Badge */}
            {stage.detail && isDone && (
              <span className="text-[10px] font-mono text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/50 px-1.5 py-0.5 rounded ml-2 shrink-0 border border-green-200/50 dark:border-green-900/40">
                {stage.detail}
              </span>
            )}
            {stage.detail && isInProgress && (
              <span className="text-[10px] font-mono text-orange-600 dark:text-orange-400 animate-pulse ml-2 shrink-0">
                {stage.detail}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};
