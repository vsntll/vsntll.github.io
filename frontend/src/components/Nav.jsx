import { Link } from 'react-router-dom';
import resume from '../data/resume.js';
import ChannelLed from './ChannelLed.jsx';
import TitleBarDots from './TitleBarDots.jsx';

function Nav() {
  const { profile, nav } = resume;

  return (
    <nav className="nav">
      <div className="nav__chrome">
        <TitleBarDots />
        <Link to={{ pathname: '/', hash: '#top' }} className="nav__brand mono">
          <ChannelLed />
          {profile.name.toUpperCase()}
        </Link>
      </div>
      <div className="nav__links mono">
        {nav.map((item) => (
          <Link
            key={item.href}
            to={{ pathname: '/', hash: item.href }}
            className="nav__link"
          >
            $ {item.label.toLowerCase()}
          </Link>
        ))}
        <Link to={{ pathname: '/', hash: '#contact' }} className="nav__link nav__link--contact">
          $ contact
        </Link>
      </div>
    </nav>
  );
}

export default Nav;
