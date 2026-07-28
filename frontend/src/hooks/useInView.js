import { useEffect, useRef, useState } from 'react';

/**
 * Returns a ref to attach to an element and a boolean that flips to
 * true (and stays true) once that element scrolls into view. Used for
 * the "expand as you scroll" project rows — one-shot, not a toggle, so
 * scrolling back up doesn't collapse them again.
 *
 * Default rootMargin shrinks the viewport by 30% at the bottom, so the
 * trigger point is a percentage of the *viewport*, not of the target
 * element's own height. A threshold expressed as a fraction of a short
 * element (e.g. a ~200px row) crosses after only a few dozen pixels of
 * scroll — effectively instant, and easy to miss entirely.
 */
export function useInView({ threshold = 0, rootMargin = '0px 0px -30% 0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, threshold, rootMargin]);

  return [ref, inView];
}
