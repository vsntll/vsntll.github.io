import CrtBoot from '../components/CrtBoot.jsx';
import Hero from '../components/Hero.jsx';
import Projects from '../components/Projects.jsx';
import Experience from '../components/Experience.jsx';
import Now from '../components/Now.jsx';
import About from '../components/About.jsx';
import Contact from '../components/Contact.jsx';
import Footer from '../components/Footer.jsx';
import { useScrollToHash } from '../hooks/useScrollToHash.js';

function Home() {
  useScrollToHash();

  return (
    <div id="top">
      <CrtBoot />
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

export default Home;
