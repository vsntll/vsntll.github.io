import resume from '../data/resume.js';
import { GLYPHS, dateRange } from '../data/projectMeta.js';
import { ProjectLink } from './Projects.jsx';

// Spotlights the single project flagged `featured: true` in resume.js
// (currently the RTOS kernel) on the Home page. Reuses the .project-card
// styling/hover behavior from Projects.jsx with a --featured modifier
// that widens the card and reveals the project summary + tags.
function FeaturedProject() {
  const project = resume.projects.find((p) => p.featured);
  if (!project) return null;

  return (
    <section className="section">
      <span className="corner-tag mono">~/featured</span>
      <div className="container">
        <h2 className="section-kicker">03 — FEATURED PROJECT</h2>
        <ProjectLink project={project} className="project-card project-card--featured">
          <div className="project-card__row mono">
            <span className="project-card__index">FEATURED</span>
            <span className="project-card__date">{dateRange(project)}</span>
          </div>
          <span className="project-card__glyph" aria-hidden="true">
            {GLYPHS[project.id] ?? '▣'}
          </span>
          <h3 className="project-card__title">{project.title}</h3>
          <p className="project-card__summary">{project.summary}</p>
          <div className="project-card__stack mono">{project.stack.join(' · ')}</div>
          {project.tags?.length ? (
            <div className="project-card__tags mono">
              {project.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          ) : null}
          <span className="project-card__hint mono">run ./{project.id} →</span>
        </ProjectLink>
      </div>
    </section>
  );
}

export default FeaturedProject;
