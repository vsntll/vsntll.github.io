import { useEffect, useRef } from 'react';

/**
 * Returns a ref to attach to an element. Continuously writes a
 * `--proximity` CSS custom property onto that element (1 = its center
 * is at the viewport's center, fading to 0 at the viewport edges) as
 * the page scrolls, so CSS can scale/fade it based on how close to
 * center it currently is — not a one-shot "seen once" trigger.
 *
 * Writes directly to the DOM via the ref (no React state) so scrolling
 * doesn't cause a re-render on every frame; updates are throttled to
 * one per animation frame.
 */
export function useScrollProximity() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    let raf = null;

    const update = () => {
      raf = null;
      const rect = el.getBoundingClientRect();
      const elCenter = rect.top + rect.height / 2;
      const viewportCenter = window.innerHeight / 2;
      const maxDistance = window.innerHeight / 2 + rect.height / 2;
      const distance = Math.abs(elCenter - viewportCenter);
      const proximity = maxDistance > 0 ? Math.max(0, 1 - distance / maxDistance) : 1;
      el.style.setProperty('--proximity', proximity.toFixed(3));
    };

    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
