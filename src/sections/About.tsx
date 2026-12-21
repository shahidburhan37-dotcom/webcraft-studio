import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react';
import { site } from '../data/site';
import { useClock, useReducedMotion } from '../lib/hooks';
import { Reveal } from '../components/ui';

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0 });
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    const start = performance.now();
    const dur = 1100;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduced]);

  return (
    <div className="ed-num" ref={ref}>
      {n}
      <span>{suffix}</span>
    </div>
  );
}

/** Effect 2: Opposing Split-Doors Glide (Left enters from -X, Right enters from +X on scroll) */
export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const time = useClock(site.timezone);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 32%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.35 });
  const leftX = useTransform(smooth, [0, 1], [-85, 0]);
  const rightX = useTransform(smooth, [0, 1], [85, 0]);
  const opacity = useTransform(smooth, [0, 0.55, 1], [0.15, 0.85, 1]);

  return (
    <section id="about" className="sec-editorial" ref={sectionRef} style={{ overflow: 'hidden' }}>
      <div className="container">
        <div className="ed-kicker">
          <span className="mono signal">01 — THE STUDIO</span>
          <span className="mono muted">
            {site.location.toUpperCase()} · {time} {site.timezoneLabel}
          </span>
        </div>

        <div className="ed-split">
          <motion.div
            className="ed-left"
            style={reduced ? undefined : { x: leftX, opacity, willChange: 'transform, opacity' }}
          >
            <h2 className="ed-manifesto">
              <Reveal>We don&apos;t ship</Reveal>
              <Reveal delay={0.07}>
                <em>generic</em> templates.
              </Reveal>
              <Reveal delay={0.14}>We craft digital</Reveal>
              <Reveal delay={0.21}>landmarks.</Reveal>
            </h2>
            <p className="ed-lead">{site.bio}</p>
          </motion.div>

          <motion.div
            className="ed-right"
            style={reduced ? undefined : { x: rightX, opacity, willChange: 'transform, opacity' }}
          >
            <div className="ed-badge">
              <div className="ed-badge-top">
                <div className="ed-monogram">{site.monogram}.</div>
                <div>
                  <div className="mono signal">OFFICIAL AGENCY</div>
                  <h3>{site.fullName}</h3>
                  <p className="muted" style={{ fontSize: '0.9rem' }}>
                    {site.role}
                  </p>
                </div>
              </div>
              <div className="ed-badge-foot">
                <span className="mono muted">CURRENTLY CRAFTING</span>
                <span>{site.currentlyBuilding}</span>
              </div>
            </div>

            <div className="ed-stats">
              {site.stats.map((st, idx) => (
                <motion.div
                  className="ed-stat"
                  key={st.label}
                  initial={{ opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22, delay: idx * 0.08 }}
                >
                  <Counter value={st.value} suffix={st.suffix} />
                  <div className="mono muted">{st.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
