import { useState, useEffect } from 'react';

export type PresenceState = 'open' | 'closing' | 'closed';

/**
 * Manages two-phase surface presence (`is-open` -> `is-closing` -> unmounted)
 * so modals, dropdowns, and overlays can play their CSS exit transition before unmounting.
 */
export function usePresence(isOpen: boolean, closeDurationMs = 150): {
  isMounted: boolean;
  state: PresenceState;
  stateClassName: string;
} {
  const [isMounted, setIsMounted] = useState(isOpen);
  const [state, setState] = useState<PresenceState>(isOpen ? 'open' : 'closed');

  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      // Wait one animation frame after mount so `.t-modal` / `.t-dropdown`
      // transitions from its pre-open resting scale to `.is-open`.
      let raf1 = 0;
      let raf2 = 0;
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setState('open');
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    } else if (isMounted) {
      setState('closing');
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const delay = prefersReducedMotion ? 0 : closeDurationMs;
      const timer = setTimeout(() => {
        setState('closed');
        setIsMounted(false);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isMounted, closeDurationMs]);

  const stateClassName =
    state === 'open' ? 'is-open' : state === 'closing' ? 'is-closing' : '';

  return { isMounted, state, stateClassName };
}
