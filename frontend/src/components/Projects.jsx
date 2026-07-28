import { Link } from 'react-router-dom';
import resume from '../data/resume.js';
import { useInView } from '../hooks/useInView.js';

function dateRange(project) {
  return project.start === project.end
    ? project.start.toUpperCase()
    : `${project.start.toUpperCase()} – ${project.end.toUpperCase()}`;
}

function FeaturedProject({ project, index }) {
  return (
    <Link to={`/projects/${project.id}`} className="project-feature">
      <div className="project-feature__figure">
        <div className="project-feature__figure-glow" />
        <div className="project-feature__figure-tag mono">FIG.{String(index).padStart(2, '0')}</div>
        <div className="project-feature__figure-caption mono">[ {project.title.toUpperCase()} ]</div>
      </div>
      <div>
        <div className="project-feature__meta mono">
          PROJECT {String(index).padStart(2, '0')} · {dateRange(project)}
        </div>
        <h3 className="project-feature__title">{project.title}</h3>
        <p className="project-feature__summary">{project.summary}</p>
        <div className="project-feature__stack">
          {project.stack.map((tech) => (
            <span key={tech} className="chip">
              {tech}
            </span>
          ))}
        </div>
        <span className="project-link-hint mono">VIEW PROJECT →</span>
      </div>
    </Link>
  );
}

// Rows start compact (clamped summary, stack hidden) and open up to a
// broader view — full summary, stack line, "view project" hint — once
// scrolled far enough into the viewport. See hooks/useInView.js.
function ProjectRow({ project, index }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const className = inView ? 'project-row project-row--expanded' : 'project-row';

  return (
    <Link to={`/projects/${project.id}`} className={className} ref={ref}>
      <div className="project-row__index">
        <div className="project-row__number mono">{String(index).padStart(2, '0')}</div>
        <div className="project-row__date mono">{dateRange(project)}</div>
      </div>
      <div>
        <h3 className="project-row__title">{project.title}</h3>
        <p className="project-row__summary">{project.summary}</p>
        <div className="project-row__stack mono">{project.stack.join(' · ')}</div>
        <span className="project-link-hint mono">VIEW PROJECT →</span>
      </div>
    </Link>
  );
}

function Projects() {
  const { projects } = resume;
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p !== featured);

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className="section__header">
          <h2 className="section-kicker">01 — SELECTED PROJECTS</h2>
          <span className="section__header-note mono">FIRMWARE · HARDWARE · SYSTEMS</span>
        </div>

        <FeaturedProject project={featured} index={1} />

        <div className="project-rows">
          {rest.map((project, i) => (
            <ProjectRow key={project.id} project={project} index={i + 2} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Projects;
