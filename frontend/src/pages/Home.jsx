import { Link } from 'react-router-dom';
import resume from '../data/resume.js';
import Hero from '../components/Hero.jsx';
import Footer from '../components/Footer.jsx';

// Short teasers for Home — full content lives on their own pages
// (About.jsx / Now.jsx via /about and /now); these just give a quick
// read + a link out, so Home stays a fast landing page rather than
// duplicating the skills/education list or the full status board.

function AboutTeaser() {
  const { about } = resume;

  return (
    <section className="section section--tinted">
      <span className="corner-tag mono">~/about</span>
      <div className="container">
        <h2 className="section-kicker">01 — ABOUT</h2>
        <p className="about-copy">{about}</p>
        <Link to="/about" className="teaser-link mono">
          More about me →
        </Link>
      </div>
    </section>
  );
}

function CurrentlyTeaser() {
  const { now } = resume;

  return (
    <section className="section">
      <span className="corner-tag mono">~/now</span>
      <div className="container">
        <h2 className="section-kicker">02 — CURRENTLY</h2>
        <div className="now__status mono">
          <span className="now__status-dot" />
          {now.status.toUpperCase()}
        </div>
        <p className="now__headline">{now.headline}</p>
        <p className="now__body">{now.body}</p>
        <Link to="/now" className="teaser-link mono">
          What I'm working on →
        </Link>
      </div>
    </section>
  );
}

function Home() {
  return (
    <div>
      <Hero />
      <AboutTeaser />
      <CurrentlyTeaser />
      <Footer />
    </div>
  );
}

export default Home;
