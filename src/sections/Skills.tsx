import { motion } from 'motion/react';
import { marquee, skills } from '../data/site';
import { Reveal, SectionHead } from '../components/ui';

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHead label="CAPABILITIES" index={2} />
        <h2 className="sec-title">
          <Reveal>
            Services &amp; <em>systems</em>
          </Reveal>
          <Reveal delay={0.08}>we ship with.</Reveal>
        </h2>

        <div className="matrix">
          {skills.map((col, ci) => (
            <motion.div
              className="hud matrix-col"
              key={col.group}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.65, delay: ci * 0.08 }}
            >
              <h3>
                <span>{col.group}</span>
                <span className="signal">0{ci + 1}</span>
              </h3>
              <div>
                {col.items.map((item) => (
                  <div className="matrix-row" key={item.name}>
                    <span>{item.name}</span>
                    <span>{item.years}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Infinite kinetic marquee */}
      <div className="marquee" style={{ marginTop: 'clamp(3rem, 7vw, 5.5rem)' }} aria-hidden="true">
        <div className="marquee-track">
          {[...marquee, ...marquee].map((word, i) => (
            <span key={`${word}-${i}`}>
              {word}
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
