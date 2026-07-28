import resume from '../data/resume.js';
import ChannelLed from './ChannelLed.jsx';

function Nav() {
  const { profile, nav } = resume;

  return (
    <nav className="nav">
      <a href="#top" className="nav__brand mono">
        <ChannelLed />
        {profile.name.toUpperCase()}
      </a>
      <div className="nav__links mono">
        {nav.map((item) => (
          <a key={item.href} href={item.href} className="nav__link">
            {item.label.toUpperCase()}
          </a>
        ))}
        <a href="#contact" className="nav__link nav__link--contact">
          CONTACT
        </a>
      </div>
    </nav>
  );
}

export default Nav;
