import resume from '../data/resume.js';

function ExperienceRow({ job }) {
  return (
    <div className="exp-row">
      <div>
        <div className="exp-row__company">{job.company}</div>
        <div className="exp-row__meta mono">
          {job.location.toUpperCase()}
          <br />
          {job.start.toUpperCase()} – {job.end.toUpperCase()}
        </div>
      </div>
      <div>
        <div className="exp-row__role mono">{job.role.toUpperCase()}</div>
        <ul className="exp-row__bullets">
          {job.bullets.map((bullet) => (
            <li key={bullet.slice(0, 40)}>{bullet}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Experience() {
  const { experience } = resume;

  return (
    <section id="experience" className="section section--tinted">
      <span className="corner-tag mono">~/experience</span>
      <div className="container">
        <h2 className="section-kicker exp__kicker">02 — EXPERIENCE</h2>
        <div className="exp-list">
          {experience.map((job) => (
            <ExperienceRow key={job.company} job={job} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experience;
