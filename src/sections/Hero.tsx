import { lazy, Suspense, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { site } from '../data/site';
import { useGoTo, useMagnetic } from '../lib/hooks';
import { studioAudio } from '../lib/audio';

const HeroCanvas = lazy(() => import('../components/three/HeroCanvas'));

const LINES = ['WEBCRAFT', 'STUDIO'];

export default function Hero({ ready }: { ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: '120px 0px' });
  const goTo = useGoTo();
  const workBtnRef = useMagnetic<HTMLButtonElement>(0.28);
  const contactBtnRef = useMagnetic<HTMLButtonElement>(0.28);

  return (
    <section className="hero" ref={sectionRef} aria-label="WebCraft Studio Introduction">
      {/* 3D Liquid Core + Particles live ONLY in the Hero */}
      <div className="hero-canvas" aria-hidden="true">
        <Suspense fallback={null}>
          <HeroCanvas active={inView} />
        </Suspense>
      </div>

      {/* HUD Corner Readouts */}
      <div className="hero-hud tl mono">[ AGENCY / EST. {new Date().getFullYear()} ]</div>
      <div className="hero-hud tr mono">
        {site.coords}
        <br />
        <span className="signal">STUDIO.ONLINE</span>
      </div>
      <div className="hero-hud bl mono">
        HOLD TO CHARGE CORE · CLICK <span className="signal">SOUND</span> FOR AUDIO
      </div>
      <div className="hero-hud br mono">
        <span>[ SCROLL ]</span>
        <span className="scroll-line" aria-hidden="true" />
      </div>

      <div className="container hero-inner">
        <h1 className="hero-title" aria-label="WebCraft Studio">
          {LINES.map((word, wi) => (
            <span className="row" key={word} aria-hidden="true">
              {word.split('').map((ch, ci) => (
                <motion.span
                  className="ch"
                  key={`${wi}-${ci}`}
                  initial={{ y: '115%', rotate: 4 }}
                  animate={ready ? { y: '0%', rotate: 0 } : { y: '115%', rotate: 4 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.08 + wi * 0.14 + ci * 0.032,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          ))}
        </h1>

        <motion.div
          className="hero-meta"
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.8, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <p>
            <strong>{site.fullName}</strong> — {site.tagline} High-converting business websites, e-commerce stores &amp; interactive 3D experiences.
          </p>
          <div className="hero-cta">
            <button
              ref={workBtnRef}
              className="btn btn-signal"
              onClick={() => {
                studioAudio.playTick();
                goTo('work');
              }}
              data-cursor="hover"
            >
              View our work →
            </button>
            <button
              ref={contactBtnRef}
              className="btn btn-ghost"
              onClick={() => {
                studioAudio.playTick();
                goTo('contact');
              }}
              data-cursor="hover"
            >
              Start a project
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
