import { Icon } from './ui.jsx';

export default function Footer({ profile }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p className="footer-big serif">{profile.tagline}</p>
        <div className="footer-row">
          <span className="muted">© {new Date().getFullYear()} {profile.name}. Built with MongoDB, Express, React &amp; Node.</span>
          <div className="footer-links">
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Icon.github width={18} /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Icon.linkedin width={18} /></a>
            <a href={`mailto:${profile.email}`} aria-label="Email"><Icon.mail width={18} /></a>
            <a href="#top" className="mono back-top">Back to top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
