import './styles/sections.css';
import CrtBoot from './components/CrtBoot.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Projects from './components/Projects.jsx';
import Experience from './components/Experience.jsx';
import Now from './components/Now.jsx';
import About from './components/About.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import EasterEggs from './components/EasterEggs.jsx';

function App() {
  return (
    <div id="top" style={{ minHeight: '100vh', background: 'var(--bg-deep)' }}>
      <CrtBoot />
      <EasterEggs />
      <Nav />
      <Hero />
      <Projects />
      <Experience />
      <Now />
      <About />
      <Contact />
      <Footer />
    </div>
  );
}

export default App;
