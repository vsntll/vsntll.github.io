import { useParams } from 'react-router-dom';
import resume from '../data/resume.js';

// Fleshed out in full in the next commit — this is just the routing
// scaffold's placeholder so /projects/:slug resolves to something.
function ProjectPage() {
  const { slug } = useParams();
  const project = resume.projects.find((p) => p.id === slug);

  return (
    <div id="top" className="container" style={{ padding: '96px var(--gutter)' }}>
      {project ? <h1>{project.title}</h1> : <p>Project not found.</p>}
    </div>
  );
}

export default ProjectPage;
