import { Link } from 'react-router-dom';
import resume from '../data/resume.js';
import SignalCanvas from './SignalCanvas.jsx';
import RotatingTitle from './RotatingTitle.jsx';

function Hero() {
  const { hero, profile } = resume;
  const firstName = profile.name.split(' ')[0];
  const githubHandle = profile.github.replace('https://', '');

  return (
    <header className="hero">
      <span className="corner-tag mono">~/hero</span>
      <SignalCanvas variant="field" style={{ position: 'absolute', inset: 0 }} />
      <div className="hero__grid-lines" />
      <div className="hero__vignette" />

      <div className="hero__content container rise">
        <div className="eyebrow">{hero.eyebrow}</div>
        <h1 className="hero__headline">
          {"Hi, I'm "}
          {firstName} —
          <br />
          <span className="hero__role-wrap">
            <RotatingTitle titles={hero.titles} />
            <span className="cursor">.</span>
          </span>
        </h1>
        <p className="hero__subhead">{hero.subhead}</p>
        <div className="hero__actions">
          <Link to={hero.primaryCta.href} className="btn btn-primary">
            {hero.primaryCta.label.toUpperCase()} →
          </Link>
          <Link to={hero.secondaryCta.href} className="btn btn-outline">
            {hero.secondaryCta.label.toUpperCase()}
          </Link>
          <a href={profile.github} className="hero__github mono">
            ↗ {githubHandle}
          </a>
          <span className="hero__tag mono">{hero.tag}</span>
        </div>
      </div>

      <div className="hero__scope container rise">
        <div className="hero__scope-panel">
          <div className="hero__scope-header mono">
            <span className="hero__scope-live">● CH1 — LIVE SIGNAL</span>
            <span>20mV/div · 1ms/div</span>
            <span>TRIG ▸ AUTO</span>
          </div>
          <SignalCanvas variant="scope" style={{ width: '100%', height: '150px' }} />
        </div>
      </div>
    </header>
  );
}

export default Hero;
