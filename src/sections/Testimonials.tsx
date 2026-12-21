import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { testimonials } from '../data/site';
import { useReducedMotion } from '../lib/hooks';
import { studioAudio } from '../lib/audio';

/** Effect 7: IMAX Lens Focus Pull (zooms down from 1.18 -> 1.0 and pulls from soft blur to razor-sharp on scroll) */
export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const current = testimonials[idx];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 35%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 105, damping: 24, mass: 0.35 });
  const scale = useTransform(smooth, [0, 1], [1.16, 1]);
  const opacity = useTransform(smooth, [0, 0.65, 1], [0.15, 0.85, 1]);
  const filter = useTransform(smooth, [0, 0.85, 1], ['blur(9px)', 'blur(1px)', 'blur(0px)']);

  return (
    <section id="testimonials" className="sec-spotlight" ref={sectionRef} style={{ overflow: 'hidden' }}>
      <div className="container">
        <motion.div
          className="spot-wrap"
          style={reduced ? undefined : { scale, opacity, filter, willChange: 'transform, opacity, filter' }}
        >
          <span className="mono signal">05 — CLIENT VOICES</span>

          <div className="spot-stars" aria-label="5 out of 5 stars">
            ★★★★★
          </div>

          <div className="spot-stage">
            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.98 }}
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
        </motion.div>
      </div>
    </section>
  );
}
