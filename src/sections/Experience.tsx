import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { experience } from '../data/site';
import { Reveal } from '../components/ui';

/** Unique Section 6: 4-Column Horizontal Architectural Blueprint Stepper */
export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 85%', 'end 60%'],
  });
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section id="experience" className="sec-process" ref={ref}>
      <div className="container">
        <div className="proc-head">
          <div>
            <span className="mono signal">04 — OUR PROCESS</span>
            <h2 className="sec-title" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
              <Reveal>
                From idea to <em>launch</em>
              </Reveal>
            </h2>
          </div>
          <p className="muted proc-sub">A fast, transparent 4-phase workflow designed to take your brand online without agency bloat.</p>
        </div>

        {/* Horizontal Animated Gold Blueprint Line */}
        <div className="proc-rail" aria-hidden="true">
          <motion.i style={{ scaleX }} />
        </div>

        <div className="proc-grid">
          {experience.map((item, idx) => (
            <motion.article
              className="proc-step"
              key={item.role}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: idx * 0.08 }}
            >
              <div className="proc-ghost" aria-hidden="true">
                0{idx + 1}
              </div>
              <div className="proc-top">
                <span className="proc-dot" />
                <span className="mono signal">{item.date}</span>
                <span className="mono muted">· {item.company}</span>
              </div>
              <h3>{item.role}</h3>
              <p className="muted">{item.note}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
