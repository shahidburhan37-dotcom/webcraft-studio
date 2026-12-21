import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { experience } from '../data/site';
import { Reveal, SectionHead } from '../components/ui';

export default function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 80%', 'end 60%'],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });

  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionHead label="OUR_PROCESS" index={5} />
        <h2 className="sec-title">
          <Reveal>
            How we <em>build</em>
          </Reveal>
        </h2>

        <div className="log" ref={ref}>
          <div className="log-rail" aria-hidden="true">
            <motion.i style={{ scaleY }} />
          </div>

          {experience.map((item, idx) => (
            <motion.div
              className="log-item"
              key={`${item.date}-${item.role}`}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.6, delay: idx * 0.06 }}
            >
              <div className="date">[{item.date}]</div>
              <div>
                <h3>
                  {item.role} <span>@ {item.company}</span>
                </h3>
                <p>{item.note}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
