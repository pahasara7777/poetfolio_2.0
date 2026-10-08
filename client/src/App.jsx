import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { getContent, fallbackContent } from './lib/api.js';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Marquee from './components/Marquee.jsx';
import About from './components/About.jsx';
import Projects from './components/Projects.jsx';
import Journey from './components/Journey.jsx';
import Skills from './components/Skills.jsx';
import Services from './components/Services.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  // Render instantly with bundled content, then swap in live data from MongoDB
  const [content, setContent] = useState(fallbackContent);

  useEffect(() => {
    let alive = true;
    getContent().then((c) => alive && setContent(c));
    return () => { alive = false; };
  }, []);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  const { profile, projects, timeline, skills, services } = content;

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <Nav profile={profile} />
      <main>
        <Hero profile={profile} />
        <Marquee />
        <About profile={profile} />
        <Projects projects={projects} profile={profile} />
        <Journey timeline={timeline} />
        <Skills skills={skills} />
        <Services services={services} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
    </>
  );
}
