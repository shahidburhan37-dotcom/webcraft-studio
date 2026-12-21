import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { testimonials } from '../data/site';
import { studioAudio } from '../lib/audio';

/** Unique Section 7: Centered Cinema Spotlight Quote Stage with Interactive Client Switcher */
export default function Testimonials() {
  const [idx, setIdx] = useState(0);
  const current = testimonials[idx];

  return (
    <section id="testimonials" className="sec-spotlight">
      <div className="container">
        <div className="spot-wrap">
          <span className="mono signal">05 — CLIENT VOICES</span>

          <div className="spot-stars" aria-label="5 out of 5 stars">
            ★★★★★
          </div>

          <div className="spot-stage">
            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <blockquote className="spot-quote">“{current.quote}”</blockquote>
                <div className="spot-author">
                  <strong>{current.name}</strong>
                  <span className="mono muted"> · {current.role}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Client Selector Tabs */}
          <div className="spot-tabs" role="tablist" aria-label="Client testimonials">
            {testimonials.map((t, i) => (
              <button
                key={t.name}
                type="button"
                role="tab"
                aria-selected={i === idx}
                className={`spot-tab ${i === idx ? 'on' : ''}`}
                onClick={() => {
                  studioAudio.playTick();
                  setIdx(i);
                }}
                data-cursor="hover"
              >
                <span className="mono">0{i + 1}</span>
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
