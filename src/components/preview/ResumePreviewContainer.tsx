import React, { useRef, useEffect, useCallback } from 'react';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { getPaperSizeSpec } from '../../features/resume/utils/paperSize';
import { getTemplate } from '../../templates/registry';
import { A4Document } from './A4Document';
import { ZoomControls } from './ZoomControls';

export const ResumePreviewContainer: React.FC = () => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const activeTemplateId = useResumeStore((state) => state.activeTemplateId);
  const paperSize = useResumeStore((state) => state.paperSize);
  const zoomLevel = useResumeStore((state) => state.zoomLevel);
  const setZoomLevel = useResumeStore((state) => state.setZoomLevel);
  const activeMobileTab = useResumeStore((state) => state.activeMobileTab);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasInitializedZoom = useRef(false);

  const template = getTemplate(activeTemplateId);
  const PreviewComponent = template.previewComponent;
  const spec = getPaperSizeSpec(paperSize);

  // Fit to screen width & height helper (explicit user action or initial mobile fit)
  const handleFitToWidth = useCallback(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      if (containerWidth <= 0) return;

      const isMobile = containerWidth < 640;
      const horizontalPadding = isMobile ? 24 : 48;
      const verticalPadding = isMobile ? 80 : 100; // Account for zoom controls & margins

      const availableWidth = Math.max(200, containerWidth - horizontalPadding);
      const availableHeight = Math.max(300, containerHeight - verticalPadding);

      const widthScale = availableWidth / spec.domWidthPx;
      const heightScale = availableHeight / spec.domHeightPx;

      // On mobile / small screens prioritize width fit for readability
      const calculatedScale = isMobile
        ? Math.min(1.15, Math.max(0.35, widthScale))
        : Math.min(1.15, Math.max(0.35, Math.min(widthScale, heightScale * 1.05)));

      setZoomLevel(Math.round(calculatedScale * 100) / 100);
    }
  }, [setZoomLevel]);

  // Initial fit adjustment: on desktop (>= 1024px) keep default 100% (1.0), on mobile/tablet (< 1024px) auto-fit
  useEffect(() => {
    if (hasInitializedZoom.current) return;
    hasInitializedZoom.current = true;

    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      handleFitToWidth();
    } else {
      setZoomLevel(1.0);
    }
  }, [handleFitToWidth, setZoomLevel]);

  // Auto-fit when switching to preview tab on mobile/tablet
  useEffect(() => {
    if (activeMobileTab === 'preview' && typeof window !== 'undefined' && window.innerWidth < 1024) {
      const timer = setTimeout(() => {
        handleFitToWidth();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeMobileTab, handleFitToWidth]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-0 overflow-auto halftone-dots flex flex-col items-center p-3 sm:p-6 select-none box-border"
    >
      {/* Zoom Toolbar floating at top */}
      <div className="sticky top-1 sm:top-2 z-20 mb-3 shadow-sm shrink-0">
        <ZoomControls
          zoomLevel={zoomLevel}
          onZoomChange={(zoom) => setZoomLevel(zoom)}
          onFitToWidth={handleFitToWidth}
          onResetZoom={() => setZoomLevel(1.0)}
        />
      </div>

      {/* Scaled A4 Document */}
      <div
        className="transition-transform duration-100 ease-out origin-top my-1 sm:my-2 shrink-0"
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
  );
};
