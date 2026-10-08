import { Reveal, SectionHead } from './ui.jsx';
import { Portrait } from './Hero.jsx';

export default function About({ profile }) {
  return (
    <section className="section" id="about">
      <div className="container">
        <SectionHead index="01" label="About" title={<>Engineer by training, <em className="serif">builder</em> by habit.</>} />

        <div className="about-grid">
          <Reveal className="about-photo">
            <Portrait src={profile.aboutPhoto || profile.photo} name={profile.name} className="about-portrait" />
            <div className="about-photo-caption mono">
              <span>{profile.location}</span>
              <span>{profile.languages?.join(' · ')}</span>
            </div>
          </Reveal>

          <div className="about-body">
            {profile.about?.map((p, i) => (
              <Reveal key={i} delay={0.05 * i}><p className={i === 0 ? 'about-lead' : ''}>{p}</p></Reveal>
            ))}

            <Reveal delay={0.2}>
              <dl className="stats">
                {profile.stats?.map((s) => (
                  <div key={s.label} className="stat">
                    <dt className="serif">{s.value}</dt>
                    <dd>{s.label}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
