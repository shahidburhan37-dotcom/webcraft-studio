import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { marquee, skills } from '../data/site';
import { studioAudio } from '../lib/audio';
import { Reveal } from '../components/ui';

const PILLAR_DESC = [
  'Bespoke visual architecture, smooth Framer Motion choreography, and interactive Three.js 3D scenes engineered to run at 60fps on desktop and mobile.',
  'High-converting online storefronts, custom APIs, instant WhatsApp & quote lead capture, and clean admin dashboards built to scale with your business.',
  'Brand-aligned UI/UX systems in Figma, technical & local SEO setup, 98+ Lighthouse performance tuning, and full hosting + launch support.',
];

/** Unique Section 3: Deep-Indigo Interactive Tabbed Studio Blueprint + Dual Opposing Marquee */
export default function Skills() {
  const [active, setActive] = useState(0);
  const current = skills[active];

  return (
    <section id="skills" className="sec-caps">
      <div className="container">
        <div className="caps-head">
          <div>
            <span className="mono signal">02 — CAPABILITIES</span>
            <h2 className="sec-title" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
              <Reveal>
                Built for <em>impact</em>
              </Reveal>
              <Reveal delay={0.08}>&amp; conversion.</Reveal>
            </h2>
          </div>

          {/* Interactive Pillar Selector Tabs */}
          <div className="caps-tabs" role="tablist" aria-label="Studio capabilities">
            {skills.map((s, idx) => (
              <button
                key={s.group}
                type="button"
                role="tab"
                aria-selected={active === idx}
                className={`caps-tab ${active === idx ? 'on' : ''}`}
                onClick={() => {
                  studioAudio.playTick();
                  setActive(idx);
                }}
                data-cursor="hover"
              >
                {active === idx && <motion.span layoutId="capsPill" className="caps-pill" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                <span className="mono">0{idx + 1}</span>
                <span>{s.group}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Active Pillar Showcase Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.group}
            className="caps-stage"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <div className="caps-summary">
              <div className="caps-big-num">0{active + 1}</div>
              <h3>{current.group}</h3>
              <p className="muted">{PILLAR_DESC[active]}</p>
            </div>

            <div className="caps-list">
              {current.items.map((item, i) => (
                <div className="caps-item" key={item.name}>
                  <span className="mono signal">0{i + 1}</span>
                  <span className="caps-name">{item.name}</span>
                  <span className="caps-tag mono">{item.years}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dual Opposing Kinetic Marquee Ribbons */}
      <div className="dual-marquee" aria-hidden="true">
        <div className="marquee marquee-clean">
          <div className="marquee-track">
            {[...marquee, ...marquee].map((word, i) => (
              <span key={`a-${word}-${i}`}>
                {word}
                <i>✦</i>
              </span>
            ))}
          </div>
        </div>
        <div className="marquee marquee-clean marquee-rev">
          <div className="marquee-track">
            {[...marquee, ...marquee].reverse().map((word, i) => (
              <span key={`b-${word}-${i}`}>
                {word}
                <i>◆</i>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
