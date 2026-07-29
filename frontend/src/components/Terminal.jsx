import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import resume from '../data/resume.js';

const SECTION_ROUTES = {
  home: '/',
  '~': '/',
  experience: '/experience',
  projects: '/projects',
  now: '/now',
  about: '/about',
  contact: '/contact',
};

const HELP_LINES = [
  'available commands:',
  '  help              show this list',
  '  whoami            who is browsing',
  '  ls                list sections',
  '  cd <section>      go to a section (experience, projects, now, about, contact, ~)',
  '  cat about.txt     print the about blurb',
  '  cat contact.txt   print contact info',
  '  projects          list all projects',
  '  open <n|slug>     open a project by number or id',
  '  date              current date/time',
  '  echo <text>       echo text back',
  '  sudo              try it',
  '  clear             clear the screen',
  '  exit              close this terminal',
];

const BANNER = [
  'guest@avie-portfolio:~$ connected.',
  'type "help" to see what this thing does.',
  '',
];

/** Runs one command line against site data/navigation, returning the
 *  output lines to print. `close`/`clear`/navigation are handled via
 *  the passed callbacks rather than being just more printed text. */
function runCommand(raw, { navigate, close, clearScreen }) {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const [cmd, ...rest] = trimmed.split(/\s+/);
  const arg = rest.join(' ');
  const lower = cmd.toLowerCase();

  if (lower === 'help') return HELP_LINES;
  if (lower === 'whoami') {
    return ["guest — just visiting Avie's portfolio. Nothing to install, nothing to break."];
  }
  if (lower === 'ls') return ['experience/  projects/  now/  about/  contact/'];
  if (lower === 'date') return [new Date().toString()];
  if (lower === 'sudo') return ['permission denied — you are not root on this machine.'];
  if (lower === 'clear') {
    clearScreen();
    return null;
  }
  if (lower === 'exit' || lower === 'quit') {
    close();
    return null;
  }
  if (lower === 'echo') return [arg || ''];

  if (lower === 'cd') {
    const key = arg.trim().toLowerCase().replace(/^\/|\/$/g, '');
    const route = SECTION_ROUTES[key];
    if (!route) return [`cd: no such section: ${arg || '(none given)'} — try "ls"`];
    navigate(route);
    return [`→ ${route}`];
  }

  if (lower === 'cat') {
    const file = arg.trim().toLowerCase();
    if (file === 'about.txt') return [resume.about];
    if (file === 'contact.txt') {
      const { email, github, linkedin, location } = resume.profile;
      return [`email: ${email}`, `github: ${github}`, `linkedin: ${linkedin}`, `location: ${location}`];
    }
    return [`cat: ${arg || '(no file given)'}: no such file`];
  }

  if (lower === 'projects') {
    return resume.projects.map((p, i) => `  ${String(i + 1).padStart(2, '0')}  ${p.id.padEnd(22)} ${p.title}`);
  }

  if (lower === 'open') {
    const key = arg.trim().toLowerCase();
    const byIndex = Number.isInteger(Number(key)) ? resume.projects[Number(key) - 1] : null;
    const byId = resume.projects.find((p) => p.id === key || p.id.includes(key));
    const project = byIndex ?? byId;
    if (!project) return [`open: no project matching "${arg}" — try "projects" to list them`];
    if (project.externalUrl) {
      window.location.href = project.externalUrl;
    } else {
      navigate(`/projects/${project.id}`);
    }
    return [`→ opening ${project.title}...`];
  }

  return [`command not found: ${cmd} — try "help"`];
}

function Terminal({ onClose }) {
  const [lines, setLines] = useState(() => BANNER.map((text, i) => ({ id: `b${i}`, kind: 'output', text })));
  const [value, setValue] = useState('');
  const inputRef = useRef(null);
  const bodyRef = useRef(null);
  const nextId = useRef(BANNER.length);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const clearScreen = useCallback(() => setLines([]), []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const command = value;
    setValue('');

    const output = runCommand(command, { navigate, close: onClose, clearScreen });
    // clear/exit mutate state (or close the terminal) themselves and
    // return null — nothing left to echo or append in that case.
    if (output === null) return;

    const echoLine = { id: `i${nextId.current++}`, kind: 'input', text: command };
    setLines((prev) => [
      ...prev,
      echoLine,
      ...output.map((text) => ({ id: `o${nextId.current++}`, kind: 'output', text })),
    ]);
  };

  return (
    <div className="term-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="term-window" role="dialog" aria-label="Hidden terminal">
        <div className="term-titlebar">
          <span className="term-titlebar__dots" aria-hidden="true">
            <span className="term-dot term-dot--red" />
            <span className="term-dot term-dot--yellow" />
            <span className="term-dot term-dot--green" />
          </span>
          <span className="mono">guest@avie-portfolio</span>
          <button type="button" className="term-close" onClick={onClose} aria-label="Close terminal">
            ×
          </button>
        </div>
        <div className="term-body mono" ref={bodyRef}>
          {lines.map((line) => (
            <div key={line.id} className={line.kind === 'input' ? 'term-line term-line--input' : 'term-line'}>
              {line.kind === 'input' ? <span className="term-prompt">$</span> : null}
              <span>{line.text}</span>
            </div>
          ))}
        </div>
        <form className="term-input-row mono" onSubmit={handleSubmit}>
          <span className="term-prompt">$</span>
          <input
            ref={inputRef}
            className="term-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Terminal command input"
          />
        </form>
      </div>
    </div>
  );
}

export default Terminal;
