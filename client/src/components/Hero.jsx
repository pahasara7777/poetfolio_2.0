import { useState } from 'react';
import { motion } from 'framer-motion';
import { Icon } from './ui.jsx';

const ease = [0.22, 1, 0.36, 1];
const rise = (delay) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease },
});

export function Portrait({ src, name, className = '' }) {
  const [failed, setFailed] = useState(!src);
  const initials = (name || '').split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <div className={`portrait ${className}`}>
      {failed ? (
        <div className="portrait-fallback" aria-label={name}>
          <span>{initials}</span>
        </div>
      ) : (
        <img src={src} alt={`Portrait of ${name}`} onError={() => setFailed(true)} loading="eager" />
      )}
    </div>
  );
}

export default function Hero({ profile }) {
  const [first, ...rest] = (profile.name || '').split(' ');
  return (
    <section className="hero" id="top">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-glow" />
      </div>

      <div className="container hero-inner">
        <div className="hero-copy">
          <motion.div {...rise(0.05)} className="status-pill">
            <span className="pulse" />
            {profile.currentRole ? (
              <>{profile.currentRole.title} @ <a href={profile.currentRole.url} target="_blank" rel="noreferrer" className="status-link">{profile.currentRole.company.replace(/ \(Pvt\) Ltd/, '')}</a></>
            ) : profile.availability}
          </motion.div>

          <h1 className="hero-title">
            <motion.span className="line" {...rise(0.12)}>{first}</motion.span>
            <motion.span className="line line--indent" {...rise(0.2)}>
              {rest.join(' ')}<span className="accent-dot">.</span>
            </motion.span>
          </h1>

          <motion.p className="hero-sub" {...rise(0.32)}>
            <span className="mono hero-role">{profile.role}</span>
            {' '}— I make the <em className="serif">complex</em> simple. {profile.intro}
          </motion.p>

          <motion.div className="hero-ctas" {...rise(0.42)}>
            <a href="#work" className="btn btn--accent">
              View my work <Icon.arrow width={18} />
            </a>
            <a href={profile.cvUrl} className="btn btn--ghost" download>
              <Icon.download width={18} /> Download CV
            </a>
          </motion.div>

          <motion.ul className="hero-meta" {...rise(0.5)}>
            <li><Icon.pin width={16} /> {profile.location}</li>
            <li><a href={profile.github} target="_blank" rel="noreferrer"><Icon.github width={16} /> GitHub</a></li>
            <li><a href={profile.linkedin} target="_blank" rel="noreferrer"><Icon.linkedin width={16} /> LinkedIn</a></li>
          </motion.ul>
        </div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.2, ease }}
        >
          <Portrait src={profile.photo} name={profile.name} className="hero-portrait" />

          <motion.div
            className="code-card"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease }}
          >
            <div className="code-card-bar"><i /><i /><i /><span className="mono">developer.ts</span></div>
            <pre className="mono">
<span className="tok-k">const</span> <span className="tok-v">pahasara</span> = {'{'}
{'\n'}  stack: [<span className="tok-s">'MERN'</span>, <span className="tok-s">'Nest'</span>, <span className="tok-s">'Flutter'</span>],
{'\n'}  interning: <span className="tok-s">'@Raxwo'</span>,
{'\n'}  building: <span className="tok-s">'TravelMate.lk'</span>,
{'\n'}  loves: <span className="tok-s">'clean APIs'</span>,
{'\n'}  openToWork: <span className="tok-b">true</span>,
{'\n'}{'}'};
            </pre>
          </motion.div>

          <motion.div
            className="badge-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease }}
          >
            <span className="badge-card-num serif">20+</span>
            <span className="badge-card-label">projects across<br />web · mobile · AI</span>
          </motion.div>
        </motion.div>
      </div>

      <motion.a
        href="#about"
        className="scroll-cue mono"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <span className="scroll-cue-line" /> scroll
      </motion.a>
    </section>
  );
}
