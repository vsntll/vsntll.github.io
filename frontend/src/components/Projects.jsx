import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import resume from '../data/resume.js';

function dateRange(project) {
  return project.start === project.end
    ? project.start.toUpperCase()
    : `${project.start.toUpperCase()} – ${project.end.toUpperCase()}`;
}

// Per-project glyph icon, keyed by resume.js's project id. Geometric
// Shapes block characters — reliable monospace-font rendering across
// platforms, unlike emoji/dingbats which can fall back inconsistently.
const GLYPHS = {
  'rtos-kernel': '◈',
  'telemetry-gateway': '▤',
  'plc-training-cell': '⌗',
  'image-compression': '▦',
  'scheduled-processor': '⌬',
  'memory-allocator': '▣',
  'riscv-pipeline': '⧉',
};

// Most projects route to the generic /projects/:id detail page. A
// project can instead set `externalUrl` (see resume.js) to link to its
// own standalone page — e.g. the RTOS Kernel project's full case study
// under public/projects/. Same click target either way, just a plain
// full-navigation <a> instead of a client-side <Link> when external.
const ProjectLink = forwardRef(function ProjectLink({ project, className, children }, ref) {
  if (project.externalUrl) {
    return (
      <a href={project.externalUrl} className={className} ref={ref}>
        {children}
      </a>
    );
  }
  return (
    <Link to={`/projects/${project.id}`} className={className} ref={ref}>
      {children}
    </Link>
  );
});

function ProjectCard({ project, index }) {
  return (
    <ProjectLink project={project} className="project-card">
      <div className="project-card__row mono">
        <span className="project-card__index">{String(index).padStart(2, '0')}</span>
        <span className="project-card__date">{dateRange(project)}</span>
      </div>
      <span className="project-card__glyph" aria-hidden="true">
        {GLYPHS[project.id] ?? '▣'}
      </span>
      <h3 className="project-card__title">{project.title}</h3>
      <div className="project-card__stack mono">{project.stack.join(' · ')}</div>
      <span className="project-card__hint mono">run ./{project.id} →</span>
    </ProjectLink>
  );
}

function Projects() {
  const { projects } = resume;

  return (
    <section id="projects" className="section">
      <span className="corner-tag mono">~/projects</span>
      <div className="container">
        <div className="section__header">
          <h2 className="section-kicker">01 — SELECTED PROJECTS</h2>
          <span className="section__header-note mono">FIRMWARE · HARDWARE · SYSTEMS</span>
        </div>

        <div className="projects-grid">
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i + 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Projects;
