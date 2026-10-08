import { Reveal, SectionHead } from './ui.jsx';

export default function Services({ services }) {
  return (
    <section className="section section--alt" id="services">
      <div className="container">
        <SectionHead index="05" label="What I do" title={<>How I can <em className="serif">help</em>.</>} />
        <div className="services">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={0.06 * i} className="service">
              <span className="service-num serif">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              <ul className="chips">{s.tags?.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
