import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import resume from '../data/resume.js';
import { dateRange } from '../data/projectMeta.js';
import SignalCanvas from '../components/SignalCanvas.jsx';
import Contact from '../components/Contact.jsx';
import Footer from '../components/Footer.jsx';

function NotFound() {
  return (
    <div className="container project-page__not-found">
      <p className="mono">Project not found.</p>
      <Link to="/" className="btn btn-outline">
        ← Back to portfolio
      </Link>
    </div>
  );
}

function ProjectPage() {
  const { slug } = useParams();
  const { projects, profile } = resume;
  const index = projects.findIndex((p) => p.id === slug);
  const project = projects[index];

  useEffect(() => {
    document.title = project ? `${project.title} — ${profile.name}` : profile.name;
    return () => {
      document.title = profile.name;
    };
  }, [project, profile.name]);

  // Projects with their own standalone page (see resume.js) are linked
  // to directly from Projects.jsx, but this route should still resolve
  // sensibly for anyone who lands on it straight (bookmark, typed URL).
  useEffect(() => {
    if (project?.externalUrl) {
      window.location.replace(project.externalUrl);
    }
  }, [project]);

  if (!project) return <NotFound />;
  if (project.externalUrl) return null;

  return (
    <div>
      <header className="project-hero">
        <span className="corner-tag mono">~/projects/{project.id}</span>
        <SignalCanvas variant="field" style={{ position: 'absolute', inset: 0 }} opacity={0.5} />
        <div className="project-hero__vignette" />
        <div className="container project-hero__content">
          <Link to="/projects" className="project-hero__back mono">
            $ ← Back to projects
          </Link>
          <div className="project-hero__meta mono">
            PROJECT {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} ·{' '}
            {dateRange(project)}
          </div>
          <h1 className="project-hero__title">{project.title}</h1>
          <div className="project-hero__stack">
            {project.stack.map((tech) => (
              <span key={tech} className="chip">
                {tech}
              </span>
            ))}
          </div>
          {project.tags?.length ? (
            <div className="project-card__tags mono">
              {project.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <section className="section">
        <div className="container">
          <p className="project-detail__summary">{project.summary}</p>
          <ul className="exp-row__bullets project-detail__bullets">
            {(project.bullets ?? []).map((bullet) => (
              <li key={bullet.slice(0, 40)}>{bullet}</li>
            ))}
          </ul>
        </div>
      </section>

      <Contact />
      <Footer />
    </div>
  );
}

export default ProjectPage;
