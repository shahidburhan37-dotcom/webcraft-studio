import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react';
import { site } from '../data/site';
import { useClock, useIsMobile, useReducedMotion } from '../lib/hooks';
import { studioAudio } from '../lib/audio';
import { Reveal } from '../components/ui';
import Tilt3D from '../components/Tilt3D';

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

function StudioVideoReel({ active, reduced }: { active: boolean; reduced: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(reduced);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (active && !paused && !reduced) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [active, paused, reduced]);

  const toggle = () => {
    studioAudio.playTick();
    setPaused((p) => !p);
  };

  return (
    <div className="studio-video-stage">
      <video
        ref={videoRef}
        className="studio-video-el"
        src="/video/studio-reel.mp4"
        poster="/video/studio-reel-poster.jpg"
        autoPlay={!reduced}
        loop
        muted
        playsInline
        preload="metadata"
        aria-label="WebCraft Studio visual atmosphere showreel"
      />
      <div className="studio-video-vignette" aria-hidden="true" />
      <div className="studio-video-hud">
        <span className="studio-video-pill mono">
          <span className={`studio-video-dot ${paused ? 'is-paused' : ''}`} />
          STUDIO REEL
        </span>
        <button
          type="button"
          className="studio-video-toggle mono"
          onClick={toggle}
          aria-label={paused ? 'Play studio reel video' : 'Pause studio reel video'}
          data-cursor="hover"
        >
          {paused ? '▶ PLAY' : '❚❚ PAUSE'}
        </button>
      </div>
      <div className="studio-video-foot">
        <span className="mono signal">MOTION &amp; CRAFT</span>
        <span className="mono muted">OBS // GOLD · 60FPS</span>
      </div>
    </div>
  );
}

/** Section 2: Editorial Manifesto + Studio Video Showcase + 3D Pop-Out Metrics */
export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoVisible = useInView(sectionRef, { margin: '180px 0px' });
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const skipShift = reduced || isMobile;
  const time = useClock(site.timezone);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 95%', 'start 55%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  const leftX = useTransform(smooth, [0, 1], [-45, 0]);
  const rightX = useTransform(smooth, [0, 1], [45, 0]);
  const opacity = useTransform(smooth, [0, 1], [0.55, 1]);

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
            style={skipShift ? undefined : { x: leftX, opacity, willChange: 'transform, opacity' }}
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
          </motion.div>

          <motion.div
            className="ed-right"
            style={skipShift ? undefined : { x: rightX, opacity, willChange: 'transform, opacity' }}
          >
            {/* Ambient Dark-Gold Studio Video Showcase */}
            <StudioVideoReel active={videoVisible} reduced={reduced} />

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
          </motion.div>
        </div>
      </div>
    </section>
  );
}
