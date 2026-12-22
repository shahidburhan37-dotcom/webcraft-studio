import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { site } from '../data/site';
import { useClock, useReducedMotion } from '../lib/hooks';
import { Reveal } from '../components/ui';
import Tilt3D from '../components/Tilt3D';
import StudioShowcase from '../components/StudioShowcase';

function StudioClockLabel() {
  const time = useClock(site.timezone);
  return (
    <span className="mono muted">
      {site.location.toUpperCase()} · {time} {site.timezoneLabel}
    </span>
  );
}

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

/** Section 2: Editorial Manifesto + Live Lighthouse Speed Benchmark + 3D Pop-Out Metrics */
export default function About() {
  return (
    <section id="about" className="sec-editorial">
      <div className="container">
        <div className="ed-kicker">
          <span className="mono signal">01 — THE STUDIO</span>
          <StudioClockLabel />
        </div>

        <div className="ed-split">
          <div className="ed-left">
            <h2 className="ed-manifesto">
              <Reveal>We don&apos;t ship</Reveal>
              <Reveal delay={0.07}>
                <em>generic</em> templates.
              </Reveal>
              <Reveal delay={0.14}>We craft digital</Reveal>
              <Reveal delay={0.21}>landmarks.</Reveal>
            </h2>
            <p className="ed-lead">{site.bio}</p>

            {/* 3D Extruded Pop-Out Stat Slabs */}
            <div className="ed-stats-3d">
              {site.stats.map((st, idx) => (
                <motion.div
                  key={st.label}
                  initial={{ opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22, delay: idx * 0.08 }}
                >
                  <Tilt3D className="slab-3d ed-stat-card" maxTilt={11}>
                    <div className="pop-z">
                      <Counter value={st.value} suffix={st.suffix} />
                      <div className="mono muted">{st.label}</div>
                    </div>
                  </Tilt3D>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="ed-right">
            {/* Live Lighthouse Performance Benchmark */}
            <StudioShowcase />

            <Tilt3D className="ed-badge" maxTilt={7}>
              <div className="ed-badge-top pop-z">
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
            </Tilt3D>
          </div>
        </div>
      </div>
    </section>
  );
}
