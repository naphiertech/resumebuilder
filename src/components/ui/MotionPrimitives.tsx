import React, { useEffect, useRef, useState } from 'react';

/**
 * Symmetric 16x16 chevron for `.t-acc-chevron` (21-accordion).
 * Flips vertically via `scaleY(-1)` when `isOpen` is true, passing through a flat line at midpoint.
 */
export const AccordionChevron: React.FC<{ isOpen: boolean; className?: string }> = ({
  isOpen,
  className = 'w-3.5 h-3.5',
}) => (
  <span className={`t-acc-chevron ${className}`} data-open={isOpen ? 'true' : 'false'} aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none" className="w-full h-full stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6L8 10L12 6" />
    </svg>
  </span>
);

/**
 * Spreading chevron arrow for `.t-learn` CTAs (24-learn-more-hover).
 * Shifts right and spreads its two arms apart on hover.
 */
export const LearnMoreChevron: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <span className={`t-learn-chevron ${className}`} aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none" className="w-full h-full stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path className="t-learn-arm t-learn-arm-top" d="M6 4L10 8" />
      <path className="t-learn-arm t-learn-arm-bot" d="M10 8L6 12" />
    </svg>
  </span>
);

/**
 * Stroke-drawn celebratory checkmark for `.t-success-check` (10-success-check).
 */
export const SuccessCheckIcon: React.FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-4 h-4 text-green-600',
}) => (
  <span
    className={`t-success-check ${className}`}
    data-state={active ? 'in' : 'out'}
    aria-hidden="true"
  >
    <svg viewBox="0 0 20 20" fill="none" className="w-full h-full stroke-current" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10.5L8.2 14.7L16.2 5.8" />
    </svg>
  </span>
);

/**
 * Three-phase blurred text swap for status labels (04-text-states-swap).
 */
export const TextStateSwap: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const [displayedText, setDisplayedText] = useState(text);
  const [phaseClass, setPhaseClass] = useState('');
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (text === displayedText) return;
    setPhaseClass('is-exit');
    const timer = setTimeout(() => {
      setDisplayedText(text);
      setPhaseClass('is-enter-start');
      if (spanRef.current) {
        void spanRef.current.offsetHeight;
      }
      requestAnimationFrame(() => {
        setPhaseClass('');
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [text, displayedText]);

  return (
    <span ref={spanRef} className={`t-text-swap ${phaseClass} ${className}`}>
      {displayedText}
    </span>
  );
};
