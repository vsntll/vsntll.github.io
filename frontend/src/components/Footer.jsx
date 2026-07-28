import resume from '../data/resume.js';

function Footer() {
  const { profile, footer } = resume;
  const year = new Date().getFullYear();

  return (
    <footer className="footer mono">
      <span>
        {profile.name.toUpperCase()} — {footer.tag.toUpperCase()}
      </span>
      <span>
        © {year} · {footer.note.toUpperCase()}
      </span>
    </footer>
  );
}

export default Footer;
