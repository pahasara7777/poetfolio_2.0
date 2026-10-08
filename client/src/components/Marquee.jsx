import {
  siJavascript, siTypescript, siReact, siNextdotjs, siNodedotjs, siExpress, siNestjs,
  siFlutter, siDart, siFastapi, siFlask, siPython, siOpenjdk, siHtml5, siTailwindcss,
  siMongodb, siPostgresql, siMysql, siRedis, siFirebase, siSupabase, siGit, siGithub,
  siDocker, siPostman, siStripe, siClaude, siVitest, siScikitlearn, siNumpy, siVite,
} from 'simple-icons';

const ROW_A = [
  ['React', siReact], ['Node.js', siNodedotjs], ['Express', siExpress], ['MongoDB', siMongodb],
  ['Next.js', siNextdotjs], ['TypeScript', siTypescript], ['NestJS', siNestjs], ['Flutter', siFlutter],
  ['JavaScript', siJavascript], ['Dart', siDart], ['Java', siOpenjdk], ['Python', siPython],
  ['HTML5', siHtml5], ['Tailwind', siTailwindcss], ['FastAPI', siFastapi], ['Flask', siFlask],
];
const ROW_B = [
  ['PostgreSQL', siPostgresql], ['MySQL', siMysql], ['Redis', siRedis], ['Firebase', siFirebase],
  ['Supabase', siSupabase], ['Docker', siDocker], ['Git', siGit], ['GitHub', siGithub],
  ['Postman', siPostman], ['Stripe', siStripe], ['Claude API', siClaude], ['Vitest', siVitest],
  ['scikit-learn', siScikitlearn], ['NumPy', siNumpy], ['Vite', siVite],
];

// Very dark brand colours (Next.js, Express, GitHub…) would vanish on the dark theme,
// so those follow the text colour instead.
function brandColor(hex) {
  const n = parseInt(hex, 16);
  const lum = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum < 60 ? 'currentColor' : `#${hex}`;
}
const isDim = (hex) => {
  const n = parseInt(hex, 16);
  const lum = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum >= 60 && lum < 120;
};

function Pill({ label, icon }) {
  const color = brandColor(icon.hex);
  return (
    <li className={`tech-pill ${isDim(icon.hex) ? "tech-pill--dim" : ""}`} style={{ '--brand': color === 'currentColor' ? 'var(--text)' : color }}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill={color}><path d={icon.path} /></svg>
      <span>{label}</span>
    </li>
  );
}

function Row({ items, reverse, speed }) {
  return (
    <div className="tech-row">
      <ul className={`tech-track ${reverse ? 'tech-track--reverse' : ''}`} style={{ animationDuration: `${speed}s` }}>
        {[...items, ...items].map(([label, icon], i) => (
          <Pill key={i} label={label} icon={icon} />
        ))}
      </ul>
    </div>
  );
}

export default function Marquee() {
  return (
    <section className="tech-strip" aria-label="Technologies I work with">
      <p className="tech-strip-label mono"><span className="pulse" /> Tech I ship with</p>
      <Row items={ROW_A} speed={55} />
      <Row items={ROW_B} reverse speed={48} />
    </section>
  );
}
