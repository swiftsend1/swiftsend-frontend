import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Runs 0 → 1 over `ms` each time `key` changes (instantly with reduced motion).
 * Returns the eased progress.
 */
export function useFlight(key, ms = 1600) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (key === null || key === undefined) return undefined;
    if (prefersReducedMotion()) {
      setProgress(1);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / ms);
      setProgress(easeInOut(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    setProgress(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key, ms]);
  return progress;
}

/** The value, held back until it has stopped changing for `ms`. */
export function useSettled(value, ms = 450) {
  const [settled, setSettled] = useState(value);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const id = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return settled;
}
