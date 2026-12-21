import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { testimonials } from '../data/site';
import { Reveal, SectionHead } from '../components/ui';

export default function Testimonials() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const diff = trackRef.current.scrollWidth - viewportRef.current.clientWidth + 48;
      setMaxDrag(Math.max(0, diff));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <section id="testimonials" className="section">
      <div className="container">
        <SectionHead label="CLIENT_FEEDBACK" index={6} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: 'clamp(2rem, 4vw, 3rem)' }}>
          <h2 className="sec-title" style={{ marginBottom: 0 }}>
            <Reveal>
              Kind <em>words</em>
            </Reveal>
          </h2>
          <span className="mono muted">← DRAG TO EXPLORE →</span>
        </div>
      </div>

      <div className="tst-viewport" ref={viewportRef} data-cursor-label="DRAG">
        <motion.div
          ref={trackRef}
          className="tst-track"
          drag="x"
          dragConstraints={{ left: -maxDrag, right: 0 }}
          dragElastic={0.12}
          dragTransition={{ bounceStiffness: 260, bounceDamping: 26 }}
        >
          {testimonials.map((t, idx) => {
            const initials = t.name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <motion.article
                className="hud tst-card"
                key={idx}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              >
                <blockquote>{t.quote}</blockquote>
                <div className="tst-who">
                  <div className="av" aria-hidden="true">
                    {initials}
                  </div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{t.name}</div>
                    <div className="mono muted">{t.role}</div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
