import { useEffect, useState } from 'react';

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
// Acronyms spoken letter-by-letter (RTOS -> "ar-tee-oh-es") take "an" if
// their first letter's *name* starts with a vowel sound, even though the
// letter itself is a consonant — same rule as "an FBI agent".
const ACRONYM_VOWEL_SOUND_LETTERS = new Set(['F', 'H', 'L', 'M', 'N', 'R', 'S', 'X']);

function articleFor(word) {
  const first = word?.[0]?.toUpperCase();
  const isAcronym = /^[A-Z]{2,}/.test(word ?? '');
  if (isAcronym && ACRONYM_VOWEL_SOUND_LETTERS.has(first)) return 'an';
  return VOWELS.has(first) ? 'an' : 'a';
}

/** Cycles through `titles`, rendering "a(n) <title>" with the article
 *  computed from the current title's first letter. Restarts its fade-in
 *  animation on every change via the `key`. */
function RotatingTitle({ titles, intervalMs = 4000 }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (titles.length < 2) return undefined;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % titles.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [titles, intervalMs]);

  const title = titles[index];

  return (
    <>
      {articleFor(title)} <em key={index} className="hero__role">{title}</em>
    </>
  );
}

export default RotatingTitle;
