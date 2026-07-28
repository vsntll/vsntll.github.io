import { useCallback, useEffect, useState } from 'react';
import resume from '../data/resume.js';
import { useKonamiCode } from '../hooks/useKonamiCode.js';

function logConsoleBanner() {
  const wave = '▁▂▃▅▇█▇▅▃▂▁▂▃▅▇█▇▅▃▂▁';
  console.log(
    `%c${wave}\n%cCH1 — LIVE SIGNAL`,
    'color:#9fb4c7;font-family:monospace;font-size:14px;letter-spacing:2px;',
    'color:#9fb4c7;font-family:monospace;font-size:13px;font-weight:bold;letter-spacing:2px;'
  );
  console.log(
    `%cPoking around in here, huh? I like that already.\n` +
      `Hiring, or just curious? ${resume.profile.email}\n` +
      `Source: ${resume.profile.github}`,
    'color:#9aa1ab;font-family:monospace;font-size:12px;line-height:1.6;'
  );
  console.log(
    '%cPS: this page still remembers a 30-year-old cheat code.',
    'color:#5a616b;font-family:monospace;font-size:11px;'
  );
}

/**
 * Ambient, non-visual easter eggs live here: a styled console banner on
 * load, and a Konami-code listener that pops a "debug mode" toast for a
 * few seconds. (The clickable channel-switching LED lives in Nav.jsx,
 * since it needs to be the LED itself.)
 */
function EasterEggs() {
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    logConsoleBanner();
  }, []);

  const handleUnlock = useCallback(() => setUnlocked(true), []);
  useKonamiCode(handleUnlock);

  useEffect(() => {
    if (!unlocked) return undefined;
    const timer = setTimeout(() => setUnlocked(false), 5000);
    return () => clearTimeout(timer);
  }, [unlocked]);

  if (!unlocked) return null;

  return (
    <div className="debug-toast mono" role="status">
      <span className="debug-toast__dot" />
      DEBUG MODE ENABLED — you found the code.
    </div>
  );
}

export default EasterEggs;
