import resume from '../data/resume.js';

function SkillGroup({ label, items }) {
  return (
    <div className="about-skill">
      <div className="about-skill__label mono">{label}</div>
      <div className="about-skill__items mono">{items.join(' · ')}</div>
    </div>
  );
}

function About() {
  const { about, skills, education, coursework } = resume;

  return (
    <section id="about" className="section section--tinted">
      <span className="corner-tag mono">~/about</span>
      <div className="container">
        <h2 className="section-kicker about__kicker">01 — ABOUT</h2>

        <div className="about-grid">
          <p className="about-copy">{about}</p>
          <div className="about-skills">
            <SkillGroup label="LANGUAGES" items={skills.languages} />
            <SkillGroup label="TOOLS" items={skills.tools} />
            <SkillGroup label="PROTOCOLS" items={skills.protocols} />
          </div>
        </div>

        <div className="about-education">
          {education.map((entry) => (
            <div key={entry.school} className="about-education__row">
              <div>
                <div className="about-education__school">{entry.school}</div>
                <div className="about-education__degree">{entry.degree}</div>
              </div>
              <div className="about-education__meta mono">
                {entry.location.toUpperCase()}
                <br />
                {entry.start.toUpperCase()} – {entry.end.toUpperCase()}
              </div>
            </div>
          ))}
          <div className="about-coursework mono">{coursework.join(' · ')}</div>
        </div>
      </div>
    </section>
  );
}

export default About;
