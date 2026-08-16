import React from 'react';
import { ImportProgressState } from '../../features/importer/types';
import { ImportProgressBar } from './ImportProgressBar';
import { ImportStageList } from './ImportStageList';
import { DetectedSectionsPreview } from './DetectedSectionsPreview';

interface ParsingStepProps {
  fileName: string;
  progressState?: ImportProgressState;
}

export const ParsingStep: React.FC<ParsingStepProps> = ({
  fileName,
  progressState,
}) => {
  const percent = progressState?.progressPercent || 10;
  const message = progressState?.message || 'Analyzing document layout and content...';
  const stages = progressState?.stages || [];
  const detectedSections = progressState?.detectedSections || [];
  const totalItems = progressState?.totalItemsDetected || 0;
  const detectedLayout = progressState?.detectedLayout;
  const pagesCount = progressState?.pagesCount;

  return (
    <div className="py-4 sm:py-6 px-1 text-center space-y-5">
      {/* Title and File Subtitle */}
      <div className="space-y-1">
        <h3 className="serif-display text-2xl font-bold text-ink">
          Importing your resume
        </h3>
        <p className="text-xs font-mono text-gray-400 truncate max-w-xs mx-auto">
          {fileName}
        </p>
      </div>

      {/* Progress Bar with current message & percent */}
      <div className="max-w-md mx-auto text-left">
        <ImportProgressBar progressPercent={percent} message={message} />
      </div>

      {/* Live Section & Layout Detection Preview */}
      <div className="max-w-md mx-auto text-left">
        <DetectedSectionsPreview
          detectedSections={detectedSections}
          totalItemsDetected={totalItems}
          detectedLayout={detectedLayout}
          pagesCount={pagesCount}
        />
      </div>

      {/* Staged Execution Checklist */}
      {stages.length > 0 && (
        <div className="max-w-md mx-auto text-left pt-1">
          <ImportStageList stages={stages} />
        </div>
      )}
    </div>
  );
};
