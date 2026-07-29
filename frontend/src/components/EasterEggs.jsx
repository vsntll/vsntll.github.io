import { useCallback, useEffect, useState } from 'react';
import resume from '../data/resume.js';
import { useKonamiCode } from '../hooks/useKonamiCode.js';
import { useTypedKeyword } from '../hooks/useTypedKeyword.js';

function logConsoleBanner() {
  const wave = '▁▂▃▅▇█▇▅▃▂▁▂▃▅▇█▇▅▃▂▁';
  console.log(
    `%c${wave}\n%cCH1 — LIVE SIGNAL`,
    'color:#4ade80;font-family:monospace;font-size:14px;letter-spacing:2px;',
    'color:#4ade80;font-family:monospace;font-size:13px;font-weight:bold;letter-spacing:2px;'
  );
  console.log(
    `%cPoking around in here, huh? I like that already.\n` +
      `Hiring, or just curious? ${resume.profile.email}\n` +
      `Source: ${resume.profile.github}`,
    'color:#9db8a2;font-family:monospace;font-size:12px;line-height:1.6;'
  );
  console.log(
    '%cPS: try the konami code, or just type "sudo" or "help" anywhere on the page.',
    'color:#52684f;font-family:monospace;font-size:11px;'
  );
}

const MESSAGES = {
  konami: 'DEBUG MODE ENABLED — you found the code.',
  sudo: 'permission denied — you are not root on this machine.',
  help: 'try: the konami code, typing "sudo", or clicking the probe LED.',
};

/**
 * Ambient, non-visual easter eggs live here: a styled console banner on
 * load, and a few keyboard listeners (Konami code, typing "sudo" or
 * "help" anywhere) that each pop a themed toast for a few seconds. (The
 * clickable channel-switching LED lives in Nav.jsx, since it needs to
 * be the LED itself.)
 */
function EasterEggs() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    logConsoleBanner();
  }, []);

  const handleKonami = useCallback(() => setToast(MESSAGES.konami), []);
  const handleSudo = useCallback(() => setToast(MESSAGES.sudo), []);
  const handleHelp = useCallback(() => setToast(MESSAGES.help), []);

  useKonamiCode(handleKonami);
  useTypedKeyword('sudo', handleSudo);
  useTypedKeyword('help', handleHelp);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <div className="debug-toast mono" role="status">
      <span className="debug-toast__dot" />
      {toast}
    </div>
  );
}

export default EasterEggs;
