import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Smooth-scrolls to the element matching the current URL hash whenever
 * it changes — needed because client-side route changes (e.g. Nav links
 * using `to={{ pathname: '/', hash: '#projects' }}` from a project page)
 * don't trigger the browser's native hash-scroll behavior.
 */
export function useScrollToHash() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);
}
