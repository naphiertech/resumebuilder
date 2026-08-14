import React from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '../ui/Button';

interface ZoomControlsProps {
  zoomLevel: number;
  onZoomChange: (newZoom: number) => void;
  onFitToWidth?: () => void;
  onResetZoom?: () => void;
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({
  zoomLevel,
  onZoomChange,
  onFitToWidth,
  onResetZoom,
}) => {
  const zoomPercentages = [35, 45, 55, 65, 75, 85, 100, 115, 130, 150];

  const handleZoomIn = () => {
    const next = zoomPercentages.find((z) => z > Math.round(zoomLevel * 100));
    if (next) {
      onZoomChange(next / 100);
    } else {
      onZoomChange(Math.min(zoomLevel + 0.1, 2.0));
    }
  };

  const handleZoomOut = () => {
    const prev = [...zoomPercentages].reverse().find((z) => z < Math.round(zoomLevel * 100));
    if (prev) {
      onZoomChange(prev / 100);
    } else {
      onZoomChange(Math.max(zoomLevel - 0.1, 0.35));
    }
  };

  return (
    <div className="inline-flex items-center gap-0.5 sm:gap-1 bg-background/95 dark:bg-gray-900/95 backdrop-blur border border-gray-200 rounded-lg p-1 shadow-bryl-card select-none">
      <Button
        variant="ghost"
        size="xs"
        onClick={handleZoomOut}
        disabled={zoomLevel <= 0.35}
        title="Zoom Out"
        aria-label="Zoom Out"
        className="h-7 w-7 p-0 text-gray-500 hover:text-ink flex items-center justify-center shrink-0"
      >
        <ZoomOut className="w-3.5 h-3.5" />
      </Button>

      {/* Zoom percentage selector / reset */}
      <button
        type="button"
        onClick={onResetZoom || (() => onZoomChange(1.0))}
        title="Click to reset to 100%"
        className="font-mono text-[11px] font-semibold text-ink px-1.5 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors min-w-[42px] text-center"
      >
        {Math.round(zoomLevel * 100)}%
      </button>

      <Button
        variant="ghost"
        size="xs"
        onClick={handleZoomIn}
        disabled={zoomLevel >= 2.0}
        title="Zoom In"
        aria-label="Zoom In"
        className="h-7 w-7 p-0 text-gray-500 hover:text-ink flex items-center justify-center shrink-0"
      >
        <ZoomIn className="w-3.5 h-3.5" />
      </Button>

      {onFitToWidth && (
        <>
          <div className="h-3.5 w-[1px] bg-gray-200 mx-0.5" />
          <Button
            variant="ghost"
            size="xs"
            onClick={onFitToWidth}
            title="Fit to Screen"
            aria-label="Fit to Screen"
            className="h-7 px-2 text-[11px] font-mono font-medium text-gray-600 dark:text-gray-300 hover:text-ink"
          >
            Fit
          </Button>
        </>
      )}
    </div>
  );
};
