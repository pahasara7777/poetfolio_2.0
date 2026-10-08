import { Reveal, SectionHead } from './ui.jsx';

export default function Skills({ skills }) {
  return (
    <section className="section" id="skills">
      <div className="container">
        <SectionHead index="04" label="Toolbox" title={<>The <em className="serif">stack</em> I reach for.</>} />
        <div className="skills-grid">
          {skills.map((g, i) => (
            <Reveal key={g.group} delay={0.05 * i} className={`skill-card ${i === 0 || i === 1 ? 'skill-card--wide' : ''}`}>
              <div className="skill-head">
                <h3>{g.group}</h3>
                <span className="mono muted">{String(g.items.length).padStart(2, '0')}</span>
              </div>
              <ul className="skill-list">
                {g.items.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
