import resume from '../data/resume.js';

function Nav() {
  const { profile, nav } = resume;
  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('');

  return (
    <nav className="nav">
      <a href="#top" className="nav__brand mono">
        <span className="led" title={initials} />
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
