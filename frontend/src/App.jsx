import './styles/sections.css';
import CrtBoot from './components/CrtBoot.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';

function App() {
  return (
    <div id="top" style={{ minHeight: '100vh', background: 'var(--bg-deep)' }}>
      <CrtBoot />
      <Nav />
      <Hero />
      {/* More sections are added incrementally in follow-up commits. */}
    </div>
  );
}

export default App;
