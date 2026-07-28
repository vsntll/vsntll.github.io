import resume from '../data/resume.js';
import SignalCanvas from './SignalCanvas.jsx';

function Contact() {
  const { contact, profile } = resume;
  const githubHandle = profile.github.replace('https://', '');
  const linkedinHandle = profile.linkedin.replace('https://', '');

  return (
    <section id="contact" className="section contact">
      <SignalCanvas variant="scope" opacity={0.32} style={{ position: 'absolute', inset: 0 }} />
      <div className="contact__vignette" />

      <div className="container contact__content">
        <h2 className="contact__headline">
          {contact.headline.lead}
          <em>{contact.headline.emphasis}</em>
          {contact.headline.trail}
        </h2>
        <a href={`mailto:${profile.email}`} className="btn btn-primary contact__cta">
          {profile.email} →
        </a>
        <div className="contact__links mono">
          <a href={profile.github}>↗ {githubHandle}</a>
          <a href={profile.linkedin}>↗ {linkedinHandle}</a>
          <span>
            ◷ {profile.location}
            {profile.openToRelocation ? ' — open to relocation' : ''}
          </span>
        </div>
      </div>
    </section>
  );
}

export default Contact;
