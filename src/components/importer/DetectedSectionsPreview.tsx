import React from 'react';
import { Sparkles, Layers, Layout } from 'lucide-react';
import { DetectedSectionSummary, PageLayoutType } from '../../features/importer/types';

interface DetectedSectionsPreviewProps {
  detectedSections: DetectedSectionSummary[];
  totalItemsDetected: number;
  detectedLayout?: PageLayoutType;
  pagesCount?: number;
}

export const DetectedSectionsPreview: React.FC<DetectedSectionsPreviewProps> = ({
  detectedSections,
  totalItemsDetected,
  detectedLayout,
  pagesCount,
}) => {
  if (detectedSections.length === 0 && totalItemsDetected === 0) {
    return null;
  }

  const formatLayoutLabel = (layout?: PageLayoutType) => {
    switch (layout) {
      case 'sidebar-left':
        return 'Left Sidebar';
      case 'sidebar-right':
        return 'Right Sidebar';
      case 'two-column-equal':
        return '2-Column';
      case 'header-with-columns':
        return 'Header + Columns';
      case 'single-column':
      default:
        return '1-Column';
    }
  };

  return (
    <div className="p-3 bg-gray-50/70 dark:bg-gray-900/40 rounded-xl border border-gray-200/70 dark:border-gray-800/70 space-y-2.5">
      {/* Header with live counters */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 font-mono text-gray-500 dark:text-gray-400">
          <Layers className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
          <span>
            {detectedSections.length} section{detectedSections.length === 1 ? '' : 's'} · {totalItemsDetected} item{totalItemsDetected === 1 ? '' : 's'} detected
          </span>
        </div>

        {detectedLayout && (
          <div className="flex items-center gap-1 text-[11px] font-mono text-gray-600 dark:text-gray-400 bg-background px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">
            <Layout className="w-3 h-3 text-orange-500" />
            <span>
              {formatLayoutLabel(detectedLayout)}
              {pagesCount && pagesCount > 1 ? ` · ${pagesCount}p` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Discovered Section Pills */}
      {detectedSections.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {detectedSections.map((sec) => (
            <span
              key={sec.id}
              className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md font-medium transition-all duration-200 ${
                sec.isCustom
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/60'
                  : 'bg-background text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {sec.isCustom ? (
                <Sparkles className="w-2.5 h-2.5 text-amber-600" />
              ) : (
                <span className="text-green-600 font-bold">✓</span>
              )}
              <span className="truncate max-w-[150px] uppercase">{sec.title}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
