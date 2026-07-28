import resume from '../data/resume.js';
import SignalCanvas from './SignalCanvas.jsx';
import RotatingTitle from './RotatingTitle.jsx';

function Hero() {
  const { hero, profile } = resume;
  const firstName = profile.name.split(' ')[0];

  return (
    <header className="hero">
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
            <RotatingTitle titles={hero.titles} />.
          </span>
        </h1>
        <p className="hero__subhead">{hero.subhead}</p>
        <div className="hero__actions">
          <a href={hero.primaryCta.href} className="btn btn-primary">
            {hero.primaryCta.label.toUpperCase()} →
          </a>
          <a href={hero.secondaryCta.href} className="btn btn-outline">
            {hero.secondaryCta.label.toUpperCase()}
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
