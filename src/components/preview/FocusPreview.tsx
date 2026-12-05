import React, { useRef, useEffect, useCallback } from 'react';
import { Minimize2, Download, Sun, Moon } from 'lucide-react';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { getPaperSizeSpec } from '../../features/resume/utils/paperSize';
import { getTemplate } from '../../templates/registry';
import { A4Document } from './A4Document';
import { ZoomControls } from './ZoomControls';
import { Button } from '../ui/Button';
import { usePresence } from '../ui/usePresence';

export const FocusPreview: React.FC = () => {
  const {
    resumeData,
    activeTemplateId,
    paperSize,
    zoomLevel,
    setZoomLevel,
    focusMode,
    toggleFocusMode,
    theme,
    toggleTheme,
    setExportModalOpen,
  } = useResumeStore();

  const { isMounted, stateClassName } = usePresence(focusMode, 150);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasInitializedZoom = useRef(false);
  const template = getTemplate(activeTemplateId);
  const PreviewComponent = template.previewComponent;
  const spec = getPaperSizeSpec(paperSize);

  const handleFitToWidth = useCallback(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      if (containerWidth <= 0) return;

      const isMobile = containerWidth < 640;
      const horizontalPadding = isMobile ? 24 : 48;
      const verticalPadding = isMobile ? 80 : 100;

      const availableWidth = Math.max(200, containerWidth - horizontalPadding);
      const availableHeight = Math.max(300, containerHeight - verticalPadding);

      const widthScale = availableWidth / spec.domWidthPx;
      const heightScale = availableHeight / spec.domHeightPx;

      const calculatedScale = isMobile
        ? Math.min(1.2, Math.max(0.35, widthScale))
        : Math.min(1.2, Math.max(0.35, Math.min(widthScale, heightScale * 1.05)));

      setZoomLevel(Math.round(calculatedScale * 100) / 100);
    }
  }, [setZoomLevel]);

  useEffect(() => {
    if (!focusMode) {
      hasInitializedZoom.current = false;
      return;
    }
    if (hasInitializedZoom.current) return;
    hasInitializedZoom.current = true;

    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      handleFitToWidth();
    } else {
      setZoomLevel(1.0);
    }
  }, [focusMode, handleFitToWidth, setZoomLevel]);

  if (!isMounted) return null;

  return (
    <div
      className={`t-modal ${stateClassName} fixed inset-0 z-40 bg-background/98 backdrop-blur-md flex flex-col items-center overflow-hidden`}
    >
      {/* Minimal Floating Top Bar */}
      <div className="w-full h-13 sm:h-14 border-b border-gray-200 px-3 sm:px-6 flex items-center justify-between bg-background/90 backdrop-blur z-50 pt-safe shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs uppercase font-bold tracking-wider text-ink truncate">
            Focus
          </span>
          <span className="micro-label hidden md:inline">(Press Esc to exit)</span>
        </div>

        {/* Zoom Controls */}
        <ZoomControls
          zoomLevel={zoomLevel}
          onZoomChange={(zoom) => setZoomLevel(zoom)}
          onFitToWidth={handleFitToWidth}
          onResetZoom={() => setZoomLevel(1.0)}
        />

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Button
            variant="ghost"
            size="xs"
            onClick={toggleTheme}
            title="Toggle theme"
            aria-label="Toggle theme"
            className="h-8 w-8 p-0"
          >
            <span className="t-icon-swap" data-state={theme === 'light' ? 'a' : 'b'}>
              <span className="t-icon" data-icon="a">
                <Moon className="w-4 h-4" />
              </span>
              <span className="t-icon" data-icon="b">
                <Sun className="w-4 h-4" />
              </span>
            </span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setExportModalOpen(true)}
            icon={<Download className="w-3.5 h-3.5" />}
            className="h-7.5 sm:h-8 text-xs px-2.5 sm:px-3"
          >
            Export
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleFocusMode(false)}
            icon={<Minimize2 className="w-3.5 h-3.5" />}
            className="h-7.5 sm:h-8 text-xs px-2.5"
          >
            <span className="hidden sm:inline">Exit Focus</span>
          </Button>
        </div>
      </div>

      {/* Fullscreen Canvas with auto-fit */}
      <div
        ref={containerRef}
        className="flex-1 w-full overflow-auto halftone-dots p-3 sm:p-8 flex flex-col items-center select-none box-border"
      >
        <div
          className="transition-transform duration-150 ease-[var(--ease-smooth-out)] origin-top my-2 sm:my-4 shrink-0"
          style={{
            transform: `scale(${zoomLevel})`,
            marginBottom: `${Math.max(0, (zoomLevel - 1) * 700)}px`,
          }}
        >
          <A4Document>
            <PreviewComponent data={resumeData} />
          </A4Document>
        </div>
      </div>
    </div>
  );
};
