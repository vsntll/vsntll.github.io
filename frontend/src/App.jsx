import { Routes, Route } from 'react-router-dom';
import './styles/sections.css';
import Nav from './components/Nav.jsx';
import EasterEggs from './components/EasterEggs.jsx';
import CrtBoot from './components/CrtBoot.jsx';
import Home from './pages/Home.jsx';
import ExperiencePage from './pages/ExperiencePage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import NowPage from './pages/NowPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import { useScrollToTop } from './hooks/useScrollToTop.js';

function App() {
  useScrollToTop();

  return (
    // No background here — body owns it (theme.css), so the fixed
    // scanline texture shows through instead of being painted over.
    <div style={{ minHeight: '100vh' }}>
      <EasterEggs />
      {/* Mounted once at the app level (not inside Home) so the one-shot
          power-on plays no matter which route is loaded first. */}
      <CrtBoot />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/experience" element={<ExperiencePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/now" element={<NowPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
      </Routes>
    </div>
  );
}

export default App;
