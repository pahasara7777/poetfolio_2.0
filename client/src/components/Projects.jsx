import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon, Reveal, SectionHead } from './ui.jsx';

const FILTERS = [
  ['all', 'All'],
  ['web', 'Web'],
  ['mobile', 'Mobile'],
  ['ai', 'AI / ML'],
  ['backend', 'Backend'],
  ['work', 'Work'],
];

const HUES = [78, 165, 28, 260, 195, 340, 120, 50];

function Cover({ project, index }) {
  const hue = HUES[index % HUES.length];
  return (
    <div className="cover" style={{ '--h': hue }}>
      {project.image ? (
        <img src={project.image} alt="" loading="lazy" />
      ) : (
        <>
          <div className="cover-orb" />
          <div className="cover-lines" />
          <span className="cover-word serif">{project.title}</span>
          <ul className="cover-stack mono">
            {project.tech.slice(0, 4).map((t) => <li key={t}>{t}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}

function ProjectCard({ project, index, onOpen, large }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`project ${large ? 'project--large' : ''}`}
    >
      <button className="project-hit" onClick={() => onOpen(project)} aria-label={`Open ${project.title} details`} />
      <Cover project={project} index={index} />
      <div className="project-body">
        <div className="project-top mono">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span className="project-tags">
            {project.isPrivate && <span className="tag tag--private">🔒 Private</span>}
            <span className="tag">{project.kind === 'Work' && project.company ? `Work @ ${project.company}` : project.kind}</span>
          </span>
        </div>
        <h3 className="project-title">{project.title}</h3>
        <p className="project-subtitle">{project.subtitle}</p>
        <p className="project-summary">{project.summary}</p>
        <div className="project-foot">
          <ul className="chips">
            {project.tech.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
          <span className="project-open"><Icon.arrow width={20} /></span>
        </div>
      </div>
    </motion.article>
  );
}

function ProjectModal({ project, index, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <motion.div
        className="modal-panel"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><Icon.close width={20} /></button>
        <Cover project={project} index={index} />
        <div className="modal-body">
          <p className="mono modal-kind">{project.kind === 'Work' && project.company ? `Work project @ ${project.company}` : `${project.kind} project`}{project.isPrivate ? ' · Private' : ''}</p>
          <h3 className="modal-title">{project.title}</h3>
          <p className="modal-subtitle">{project.subtitle}</p>
          <p>{project.summary}</p>
          {project.highlights?.length > 0 && (
            <>
              <h4 className="mono modal-h">Highlights</h4>
              <ul className="highlights">
                {project.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </>
          )}
          <h4 className="mono modal-h">Built with</h4>
          <ul className="chips">{project.tech.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
          <div className="modal-actions">
            {project.github && (
              <a className="btn btn--accent" href={project.github} target="_blank" rel="noreferrer">
                <Icon.github width={18} /> View source
              </a>
            )}
            {project.live && (
              <a className="btn btn--ghost" href={project.live} target="_blank" rel="noreferrer">
                Live demo <Icon.arrow width={18} />
              </a>
            )}
            {!project.github && !project.live && (
              <p className="muted">{project.isPrivate ? '🔒 The code is private, but I’m happy to walk through it or give a demo on request.' : 'Source available on request.'}</p>
            )}
          </div>
        </div>
      </motion.div>
    </dialog>
  );
}

export default function Projects({ projects, profile }) {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);

  const indexed = useMemo(() => projects.map((p, i) => ({ ...p, _i: i })), [projects]);
  const shown = filter === 'all' ? indexed : indexed.filter((p) => p.categories?.includes(filter));
  const count = (key) => (key === 'all' ? projects.length : projects.filter((p) => p.categories?.includes(key)).length);

  return (
    <section className="section" id="work">
      <div className="container">
        <SectionHead index="02" label="Selected work" title={<>Things I've <em className="serif">built</em>.</>}>
          From multi-branch business platforms to AI travel planners. Click any project for the details.
        </SectionHead>

        <Reveal>
          <div className="filters" role="tablist" aria-label="Filter projects">
            {FILTERS.filter(([key]) => count(key) > 0).map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={filter === key}
                className={`filter ${filter === key ? 'is-active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {filter === key && <motion.span layoutId="filter-pill" className="filter-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="filter-label">{label}</span>
                <span className="filter-count mono">{count(key)}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <motion.div layout className="projects-grid">
          <AnimatePresence mode="popLayout">
            {shown.map((p) => (
              <ProjectCard
                key={p._id || p.title}
                project={p}
                index={p._i}
                large={filter === 'all' && p.featured && p._i < 3}
                onOpen={setOpen}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {profile?.github && (
          <Reveal>
            <a className="more-work" href={profile.github} target="_blank" rel="noreferrer">
              <span className="more-work-num serif">20+</span>
              <span className="more-work-text">
                <strong>These are the highlights.</strong>
                <span className="muted">I've built 20+ projects in total. Browse the rest on GitHub.</span>
              </span>
              <span className="btn btn--ghost btn--small"><Icon.github width={16} /> View GitHub <Icon.arrow width={16} /></span>
            </a>
          </Reveal>
        )}
      </div>

      {open && <ProjectModal project={open} index={open._i} onClose={() => setOpen(null)} />}
    </section>
  );
}
