import { Reveal, SectionHead } from './ui.jsx';

export default function Journey({ timeline }) {
  return (
    <section className="section section--alt" id="journey">
      <div className="container">
        <SectionHead index="03" label="Journey" title={<>Experience &amp; <em className="serif">education</em>.</>} />

        <ol className="timeline">
          {timeline.map((item, i) => (
            <Reveal as="li" key={i} delay={0.06 * i} className="tl-item">
              <div className="tl-period mono">{item.period}</div>
              <div className="tl-dot" data-type={item.type} />
              <div className="tl-card">
                <span className={`tag tag--${item.type}`}>{item.type === 'work' ? 'Work' : 'Education'}</span>
                <h3 className="tl-title">{item.title}</h3>
                <p className="tl-org">
                  {item.links?.length ? (
                    item.links.map((l, j) => (
                      <span key={l.url}>
                        {j > 0 && ' · '}
                        <a href={l.url} target="_blank" rel="noreferrer" className="tl-link">{l.label} ↗</a>
                      </span>
                    ))
                  ) : item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer" className="tl-link">{item.org} ↗</a>
                  ) : item.org}
                </p>
                {item.points?.length > 0 && (
                  <ul className="tl-points">{item.points.map((p) => <li key={p}>{p}</li>)}</ul>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
