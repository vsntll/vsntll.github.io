import { Routes, Route } from 'react-router-dom';
import './styles/sections.css';
import Nav from './components/Nav.jsx';
import EasterEggs from './components/EasterEggs.jsx';
import Home from './pages/Home.jsx';
import ProjectPage from './pages/ProjectPage.jsx';

function App() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-deep)' }}>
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
