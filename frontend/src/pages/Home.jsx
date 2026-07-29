import resume from '../data/resume.js';
import Hero from '../components/Hero.jsx';
import About from '../components/About.jsx';
import FeaturedProject from '../components/FeaturedProject.jsx';
import Footer from '../components/Footer.jsx';

// Compact "currently in progress" snapshot — the same resume.now data
// shown in full (with the SYSTEM STATUS board) on the standalone /now
// page, but trimmed to just the status pill + headline + body here so
// Home stays a quick landing page rather than duplicating that panel.
function CurrentlySnippet() {
  const { now } = resume;

  return (
    <section className="section">
      <span className="corner-tag mono">~/now</span>
      <div className="container">
        <h2 className="section-kicker">02 — CURRENTLY IN PROGRESS</h2>
        <div className="now__status mono">
          <span className="now__status-dot" />
          {now.status.toUpperCase()}
        </div>
        <p className="now__headline">{now.headline}</p>
        <p className="now__body">{now.body}</p>
      </div>
    </section>
  );
}

function Home() {
  return (
    <div>
      <Hero />
      <About />
      <CurrentlySnippet />
      <FeaturedProject />
      <Footer />
    </div>
  );
}

export default Home;
