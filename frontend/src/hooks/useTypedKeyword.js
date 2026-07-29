import { useEffect } from 'react';

/** Calls `onType` whenever `word` is typed anywhere on the page — same
 *  progress-tracking approach as useKonamiCode, generalized to any
 *  plain word instead of one fixed key sequence. */
export function useTypedKeyword(word, onType) {
  useEffect(() => {
    const target = word.toLowerCase();
    let progress = 0;

    function handleKeyDown(event) {
      if (event.key.length !== 1) return;
      const key = event.key.toLowerCase();
      const expected = target[progress];

      if (key === expected) {
        progress += 1;
        if (progress === target.length) {
          progress = 0;
          onType();
        }
      } else {
        progress = key === target[0] ? 1 : 0;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [word, onType]);
}
