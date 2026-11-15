import React, { useState, useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';

interface PageLoaderProps {
  onComplete?: () => void;
}

// Module-level guard to ensure the loader runs only once per page session
let hasCompletedSessionLoad = false;

export const PageLoader: React.FC<PageLoaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'entering' | 'loading' | 'exiting' | 'hidden'>(() => {
    return hasCompletedSessionLoad ? 'hidden' : 'entering';
  });

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    // If already loaded in this page session, complete immediately and hide
    if (hasCompletedSessionLoad) {
      onCompleteRef.current?.();
      return;
    }

    // Check if user prefers reduced motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      hasCompletedSessionLoad = true;
      const timer = setTimeout(() => {
        setStage('hidden');
        onCompleteRef.current?.();
      }, 200);
      return () => clearTimeout(timer);
    }

    // Preload critical above-the-fold assets during the loader window
    const criticalImages = [
      '/landing/screenshots/desktop_100_percent_zoom.png',
      '/landing/screenshots/landing_page_mobile_wide.png',
    ];
    criticalImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    // Lifecycle Timeline:
    // 0ms: 'entering' (document icon scales in)
    // 120ms: 'loading' (wordmark slides in, progress bar starts)
    // 120ms - 1100ms: progress fills 0% -> 100%
    // 1200ms: 'exiting' (loader slides up & fades out, landing page fades in)
    // 1600ms: 'hidden' (unmounts completely)

    const stageTimer = setTimeout(() => {
      setStage('loading');
    }, 120);

    const startTime = Date.now();
    const duration = 1000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(interval);
      }
    }, 20);

    const exitTimer = setTimeout(() => {
      hasCompletedSessionLoad = true;
      setStage('exiting');
      onCompleteRef.current?.();
    }, 1150);

    const finishTimer = setTimeout(() => {
      setStage('hidden');
    }, 1550);

    return () => {
      clearTimeout(stageTimer);
      clearInterval(interval);
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, []); // Run effect only on initial mount, ignoring prop identity changes

  if (stage === 'hidden') return null;

  return (
    <div
      aria-label="Loading Resume Editor"
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-background landing-dots select-none transition-[opacity,transform] duration-400 ease-[var(--ease-smooth-out)] ${
        stage === 'exiting' ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Centered Minimal Brand Container */}
      <div className="flex flex-col items-center max-w-xs w-full px-6">
        {/* Document Icon with subtle scale-in */}
        <div
          className={`w-12 h-12 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-lg shadow-orange-600/15 border border-orange-500/20 mb-4 transition-[opacity,transform] duration-500 ease-[var(--ease-smooth-out)] ${
            stage === 'entering' ? 'scale-75 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          <FileText className="w-6 h-6 animate-pulse" />
        </div>

        {/* Wordmark with smooth fade & slide */}
        <div
          className={`text-center space-y-1 transition-[opacity,transform] duration-500 delay-100 ease-[var(--ease-smooth-out)] ${
            stage === 'entering' ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
          }`}
        >
          <span className="font-mono text-xs uppercase font-bold tracking-[0.25em] text-ink block">
            Resume Editor
          </span>
          <span className="font-mono text-[10px] text-gray-400 tracking-wider block">
            A4 Document Workspace
          </span>
        </div>

        {/* Minimal Progress Line Container */}
        <div
          className={`w-40 h-[2px] bg-gray-200 dark:bg-gray-800 rounded-full mt-6 overflow-hidden relative transition-opacity duration-300 ${
            stage === 'entering' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div
            className="w-full h-full bg-orange-600 rounded-full origin-left transition-transform duration-75 ease-out will-change-transform"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>

        {/* Subtle Status Label */}
        <span
          className={`font-mono text-[9px] uppercase tracking-widest text-gray-400 mt-2.5 transition-opacity duration-300 ${
            stage === 'entering' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {progress < 100 ? 'Initializing' : 'Ready'}
        </span>
      </div>
    </div>
  );
};
