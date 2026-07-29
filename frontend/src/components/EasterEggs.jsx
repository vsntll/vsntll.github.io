import { useCallback, useEffect, useState } from 'react';
import resume from '../data/resume.js';
import { useKonamiCode } from '../hooks/useKonamiCode.js';
import { useTypedKeyword } from '../hooks/useTypedKeyword.js';
import Terminal from './Terminal.jsx';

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
    '%cPS: try the konami code, or type "terminal", "sudo", or "help" anywhere on the page.',
    'color:#52684f;font-family:monospace;font-size:11px;'
  );
}

const MESSAGES = {
  sudo: 'permission denied — you are not root on this machine.',
  help: 'try: typing "terminal" (or the konami code) for something to actually play with, "sudo", or clicking the probe LED.',
};

/**
 * Ambient easter eggs live here: a styled console banner on load, a
 * couple of typed-keyword toasts ("sudo"/"help"), and the real prize —
 * a playable little terminal (see Terminal.jsx) unlocked by the Konami
 * code or typing "terminal" anywhere on the page. (The clickable
 * channel-switching LED lives in Nav.jsx, since it needs to be the LED
 * itself.)
 */
function EasterEggs() {
  const [toast, setToast] = useState(null);
  const [terminalOpen, setTerminalOpen] = useState(false);

  useEffect(() => {
    logConsoleBanner();
  }, []);

  const openTerminal = useCallback(() => setTerminalOpen(true), []);
  const closeTerminal = useCallback(() => setTerminalOpen(false), []);
  const handleSudo = useCallback(() => setToast(MESSAGES.sudo), []);
  const handleHelp = useCallback(() => setToast(MESSAGES.help), []);

  useKonamiCode(openTerminal);
  useTypedKeyword('terminal', openTerminal);
  useTypedKeyword('sudo', handleSudo);
  useTypedKeyword('help', handleHelp);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <>
      {toast ? (
        <div className="debug-toast mono" role="status">
          <span className="debug-toast__dot" />
          {toast}
        </div>
      ) : null}
      {terminalOpen ? <Terminal onClose={closeTerminal} /> : null}
    </>
  );
}

export default EasterEggs;
