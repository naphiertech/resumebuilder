import React, { useRef, useEffect, useState } from 'react';
import { useResumeStore } from '../../features/resume/store/resumeStore';
import { getPaperSizeSpec } from '../../features/resume/utils/paperSize';

interface A4DocumentProps {
  children: React.ReactNode;
}

export const A4Document: React.FC<A4DocumentProps> = ({ children }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const paperSize = useResumeStore((state) => state.paperSize);
  const spec = getPaperSizeSpec(paperSize);
  const [pageCount, setPageCount] = useState(1);

  useEffect(() => {
    if (contentRef.current) {
      const height = contentRef.current.scrollHeight;
      const calculatedPages = Math.max(1, Math.ceil(height / spec.domHeightPx));
      setPageCount(calculatedPages);
    }
  }, [children, spec.domHeightPx, spec.domWidthPx]);

  return (
    <div className="relative flex flex-col items-center">
      {/* Paper Sheet Container */}
      <div
        ref={contentRef}
        style={{
          width: `${spec.domWidthPx}px`,
          minHeight: `${spec.domHeightPx}px`,
        }}
        className="relative bg-white text-black border border-neutral-200/90 shadow-[0_10px_35px_rgba(0,0,0,0.08)] rounded-[2px] p-[42px] transition-shadow duration-200"
      >
        {/* Subtle multi-page break guide indicators */}
        {pageCount > 1 &&
          Array.from({ length: pageCount - 1 }).map((_, i) => (
            <div
              key={i}
              style={{ top: `${(i + 1) * spec.domHeightPx}px` }}
              className="absolute left-0 right-0 border-b border-dashed border-red-300 pointer-events-none z-10 flex items-center justify-end px-3 -mt-[1px]"
            >
              <span className="font-mono text-[9px] text-red-400 bg-white/90 px-1 py-0.5 rounded border border-red-200 select-none">
                Page {i + 2} Break Guide
              </span>
            </div>
          ))}

        {/* Dynamic Resume Template Content */}
        {children}
      </div>

      {/* Page count pill below the sheet */}
      <div className="mt-3 font-mono text-[10.5px] text-gray-400 select-none">
        {pageCount === 1
          ? `1 Page (${spec.name})`
          : `${pageCount} Pages (${spec.name})`}
      </div>
    </div>
  );
};
