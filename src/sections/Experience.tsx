import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { experience } from '../data/site';
import { useReducedMotion } from '../lib/hooks';
import { Reveal } from '../components/ui';
import Tilt3D from '../components/Tilt3D';

/** Section 6: 3D Floor Flip-Up Blueprint Cascade with Interactive 3D Pop-Out Cards */
export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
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

        <div className="proc-rail" aria-hidden="true">
          <motion.i style={{ scaleX }} />
        </div>

        <div className="proc-grid" style={{ perspective: '1100px' }}>
          {experience.map((item, idx) => (
            <motion.div
              key={item.role}
              initial={reduced ? undefined : { opacity: 0, rotateX: 44, y: 70, scale: 0.92 }}
              whileInView={reduced ? undefined : { opacity: 1, rotateX: 0, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ type: 'spring', stiffness: 130, damping: 20, delay: idx * 0.11 }}
              style={{ transformOrigin: 'center bottom', willChange: 'transform, opacity' }}
            >
              <Tilt3D className="slab-3d proc-step" maxTilt={10}>
                <div className="proc-ghost" aria-hidden="true">
                  0{idx + 1}
                </div>
                <div className="pop-z">
                  <div className="proc-top">
                    <span className="proc-dot" />
                    <span className="mono signal">{item.date}</span>
                    <span className="mono muted">· {item.company}</span>
                  </div>
                  <h3>{item.role}</h3>
                  <p className="muted">{item.note}</p>
                </div>
              </Tilt3D>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
