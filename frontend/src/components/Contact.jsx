import resume from '../data/resume.js';
import SignalCanvas from './SignalCanvas.jsx';

function Contact() {
  const { contact, profile } = resume;
  const githubHandle = profile.github.replace('https://', '');
  const linkedinHandle = profile.linkedin.replace('https://', '');
  // Split the trailing period off so the blinking cursor can wrap just
  // that character instead of sitting after it as a separate element.
  const trailEndsInPeriod = contact.headline.trail.endsWith('.');
  const trailBody = trailEndsInPeriod ? contact.headline.trail.slice(0, -1) : contact.headline.trail;

  return (
    <section id="contact" className="section contact">
      <span className="corner-tag mono">~/contact</span>
      <SignalCanvas variant="scope" opacity={0.32} style={{ position: 'absolute', inset: 0 }} />
      <div className="contact__vignette" />

      <div className="container contact__content">
        <h2 className="contact__headline">
          {contact.headline.lead}
          <em>{contact.headline.emphasis}</em>
          {trailBody}
          {trailEndsInPeriod ? <span className="cursor">.</span> : null}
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
