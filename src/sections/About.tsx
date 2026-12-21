import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { site } from '../data/site';
import { useClock, useReducedMotion } from '../lib/hooks';
import { Reveal, SectionHead } from '../components/ui';

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2];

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
    <div className="num" ref={ref}>
      {n}
      <span>{suffix}</span>
    </div>
  );
}

export default function About() {
  const time = useClock(site.timezone);

  return (
    <section id="about" className="section">
      <div className="container">
        <SectionHead label="STUDIO_PROFILE" index={1} />
        <h2 className="sec-title">
          <Reveal>
            Crafting digital <em>products</em>
          </Reveal>
          <Reveal delay={0.08}>that win customers.</Reveal>
        </h2>

        <div className="bento">
          {/* HUD Agency ID Card */}
          <motion.div
            className="hud b-id"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.7 }}
          >
            <span className="hud-label mono">[ AGENCY_ID / 001 ]</span>
            <div className="idcard-photo" aria-hidden="true">
              <div className="avatar">{site.monogram}.</div>
              <div className="scan" />
            </div>
            <div className="idcard-body">
              <div className="idcard-name">
                <h4>{site.fullName.toUpperCase()}</h4>
                <div className="barcode" aria-hidden="true">
                  {BARCODE_WIDTHS.map((w, i) => (
                    <i key={i} style={{ width: `${w}px` }} />
                  ))}
                </div>
              </div>
              <p className="idcard-role mono">{site.role}</p>
              <div className="idcard-rows">
                <div>
                  <span>HQ</span>
                  <span>{site.location}</span>
                </div>
                <div>
                  <span>WHATSAPP</span>
                  <span>{site.whatsappDisplay}</span>
                </div>
                <div>
                  <span>RESPONSE</span>
                  <span>&lt; 24H</span>
                </div>
                <div>
                  <span>STATUS</span>
                  <span className="ok">
                    <span className="dot" /> {site.available ? 'OPEN FOR CLIENTS' : 'BOOKED'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Studio Bio Tile */}
          <motion.div
            className="hud b-bio"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.7, delay: 0.08 }}
          >
            <span className="hud-label mono" style={{ paddingLeft: 0 }}>
              [ ABOUT_WEBCRAFT / 002 ]
            </span>
            <h3>
              We turn ambitious brands into <em>memorable</em>, high-performing websites built to convert.
            </h3>
            <p>{site.bio}</p>
          </motion.div>

          {/* 4 Studio KPI Counters */}
          {site.stats.map((st, idx) => (
            <motion.div
              className="hud b-stat"
              key={st.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, delay: 0.1 + idx * 0.06 }}
            >
              <span className="mono muted">0{idx + 1}</span>
              <div>
                <Counter value={st.value} suffix={st.suffix} />
                <div className="mono muted" style={{ marginTop: '0.45rem' }}>
                  {st.label}
                </div>
              </div>
            </motion.div>
          ))}

          {/* Currently Building */}
          <motion.div
            className="hud b-now"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <span className="mono signal">[ CURRENTLY_CRAFTING ]</span>
            <div>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.4rem' }}>{site.currentlyBuilding}</h3>
              <p className="muted">Pushing the boundaries of speed, custom 3D motion, and conversion-focused engineering.</p>
            </div>
          </motion.div>

          {/* Studio Telemetry Clock */}
          <motion.div
            className="hud b-loc"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <span className="mono signal">[ STUDIO_TELEMETRY ]</span>
            <div>
              <div className="clock">{time}</div>
              <div className="mono muted" style={{ marginTop: '0.35rem' }}>
                {site.location} · {site.coords}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
