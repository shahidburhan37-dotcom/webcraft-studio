import { lazy, Suspense, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { site } from '../data/site';
import { ScrollTrigger, useGSAP } from '../lib/gsap';
import { useGoTo, useMagnetic, useReducedMotion } from '../lib/hooks';
import { studioAudio } from '../lib/audio';

const FoldSculptureCanvas = lazy(() => import('../components/three/FoldSculptureCanvas'));

const LINES = ['HARBORFOLD', 'STUDIO'];

export default function Hero({ ready }: { ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const inView = useInView(sectionRef, { margin: '120px 0px' });
  const reduced = useReducedMotion();
  const goTo = useGoTo();
  const workBtnRef = useMagnetic<HTMLButtonElement>(0.24);
  const contactBtnRef = useMagnetic<HTMLButtonElement>(0.24);

  // Smoothly unfold the 12-blade obsidian & gold 3D monolith as the visitor scrolls through the Hero
  useGSAP(
    () => {
      if (!sectionRef.current || reduced) return;
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
      return () => st.kill();
    },
    { scope: sectionRef, dependencies: [reduced] },
  );

  return (
    <section className="hero" ref={sectionRef} aria-label="Harborfold Studio Introduction">
      <div style={{ position: 'relative', height: '100%' }}>
        {/* Signature Interactive Obsidian & Gold 3D Origami Monolith */}
        <div className="hero-canvas" aria-hidden="true">
          <Suspense fallback={null}>
            <FoldSculptureCanvas active={inView && !reduced} scrollProgressRef={scrollProgressRef} />
          </Suspense>
        </div>

        {/* Contrast scrim so hero subcopy and typography always read cleanly over 3D sculpture */}
        <div className="hero-scrim" aria-hidden="true" />

        {/* Minimal HUD Readouts */}
        <div className="hero-hud tl mono">[ STUDIO · LAHORE, PK ]</div>
        <div className="hero-hud br mono">
          <span>[ DRAG · SCROLL TO UNFOLD ]</span>
          <span className="scroll-line" aria-hidden="true" />
        </div>

        <div className="container hero-inner">
          <h1 className="hero-title" aria-label="Harborfold Studio">
            <span className="sr-only">Harborfold Studio</span>
            {LINES.map((word, wi) => (
              <span className={`row ${wi === 1 ? 'row-right' : ''}`} key={word} aria-hidden="true">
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
              <strong>{site.fullName}</strong> — {site.tagline} High-converting business websites, e-commerce stores
              &amp; interactive 3D experiences.
            </p>
            <div className="hero-cta">
              <button
                ref={contactBtnRef}
                className="btn btn-signal"
                onClick={() => {
                  studioAudio.playTick();
                  goTo('contact');
                }}
                data-cursor="hover"
              >
                Start a project →
              </button>
              <button
                ref={workBtnRef}
                className="btn btn-ghost"
                onClick={() => {
                  studioAudio.playTick();
                  goTo('work');
                }}
                data-cursor="hover"
              >
                View our work
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
