import { Link, NavLink } from 'react-router-dom';
import resume from '../data/resume.js';
import ChannelLed from './ChannelLed.jsx';

function navLinkClassName(item) {
  return ({ isActive }) =>
    ['nav__link', item.label === 'Contact' ? 'nav__link--contact' : '', isActive ? 'nav__link--active' : '']
      .filter(Boolean)
      .join(' ');
}

function Nav() {
  const { profile, nav } = resume;

  return (
    <nav className="nav">
      <div className="nav__identity">
        <Link to="/" className="nav__brand mono">
          <ChannelLed />
          {profile.name.toUpperCase()}
        </Link>
        <span className="nav__school mono">{profile.school}</span>
      </div>
      <div className="nav__links mono">
        {nav.map((item) => (
          <NavLink key={item.href} to={item.href} className={navLinkClassName(item)}>
            $ {item.label.toLowerCase()}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default Nav;
