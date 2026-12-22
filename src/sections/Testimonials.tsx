import { useState } from 'react';
import { motion } from 'motion/react';
import { testimonials } from '../data/site';
import { studioAudio } from '../lib/audio';

/** Section 7: Interactive 3D Stacked Physical Card Deck */
export default function Testimonials() {
  const [idx, setIdx] = useState(0);
  const total = testimonials.length;

  const step = (delta: number) => {
    studioAudio.playTick();
    setIdx((prev) => (prev + delta + total) % total);
  };

  return (
    <section id="testimonials" className="sec-spotlight" style={{ overflow: 'hidden' }}>
      <div className="container">
        <div className="spot-wrap">
          <span className="mono signal">05 — CLIENT VOICES</span>
          <h2 className="sec-title" style={{ marginBottom: '0.2rem' }}>
            What clients <em>say</em>
          </h2>

          {/* 3D Stacked Physical Card Deck */}
          <div className="deck-stage" style={{ perspective: '1200px' }}>
            {testimonials.map((t, i) => {
              const offset = (i - idx + total) % total; // 0 = front card, 1..3 = stacked behind
              const isFront = offset === 0;
              return (
                <motion.article
                  key={t.name}
                  className={`deck-card ${isFront ? 'is-front' : ''}`}
                  onClick={() => {
                    if (isFront) step(1);
                    else {
                      studioAudio.playTick();
                      setIdx(i);
                    }
                  }}
                  animate={{
                    y: offset * 18,
                    scale: 1 - offset * 0.055,
                    rotateZ: offset === 0 ? 0 : offset % 2 === 1 ? 2.4 : -2.2,
                    rotateX: offset * -3,
                    opacity: offset > 2 ? 0.25 : 1 - offset * 0.22,
                    zIndex: total - offset,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  data-cursor-label={isFront ? 'NEXT' : undefined}
                >
                  <div className="deck-top">
                    <span className="spot-stars" aria-label="5 stars">
                      ★★★★★
                    </span>
                    <span className="mono muted">
                      0{i + 1} / 0{total}
                    </span>
                  </div>
                  <blockquote className="deck-quote">“{t.quote}”</blockquote>
                  <div className="deck-author">
                    <strong>{t.name}</strong>
                    <span className="mono muted">{t.role}</span>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <div className="deck-controls">
            <button type="button" className="btn btn-ghost" onClick={() => step(-1)} data-cursor="hover">
              ← Prev
            </button>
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
            <button type="button" className="btn btn-signal" onClick={() => step(1)} data-cursor="hover">
              Next →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
