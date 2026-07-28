import { Routes, Route } from 'react-router-dom';
import './styles/sections.css';
import Nav from './components/Nav.jsx';
import EasterEggs from './components/EasterEggs.jsx';
import Home from './pages/Home.jsx';
import ProjectPage from './pages/ProjectPage.jsx';

function App() {
  return (
    // No background here — body owns it (theme.css), so the fixed
    // dot-grid texture shows through instead of being painted over.
    <div style={{ minHeight: '100vh' }}>
      <EasterEggs />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
      </Routes>
    </div>
  );
}

export default App;
