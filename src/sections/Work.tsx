import { lazy, Suspense, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useMotionValue, useScroll, useSpring } from 'motion/react';
import { projects, type ProjectWithImages } from '../data/projects';
import { useIsMobile, useIsTouch, useReducedMotion } from '../lib/hooks';
import { BrowserFrame, ProjectArt, Reveal, SectionHead } from '../components/ui';

const ProjectBurst = lazy(() => import('../components/three/ProjectBurst'));

export default function Work() {
  const nav = useNavigate();
  const isMobile = useIsMobile();
  const isTouch = useIsTouch();
  const reduced = useReducedMotion();

  const burstRef = useRef<HTMLDivElement>(null);
  const burstInView = useInView(burstRef, { margin: '200px 0px' });
  const { scrollYProgress } = useScroll({
    target: burstRef,
    offset: ['start start', 'end end'],
  });

  const [burstHover, setBurstHover] = useState<ProjectWithImages | null>(null);
  const [rowHover, setRowHover] = useState<ProjectWithImages | null>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 800, damping: 38, mass: 0.25 });
  const sy = useSpring(py, { stiffness: 800, damping: 38, mass: 0.25 });

  const show3DBurst = !reduced;

  return (
    <section id="work" className="section" style={{ paddingTop: 0 }}>
      {/* TITARVL-inspired sticky 3D starburst on desktop */}
      {show3DBurst ? (
        <div className="burst-wrap" ref={burstRef}>
          <div className="burst-sticky">
            <Suspense fallback={null}>
              <ProjectBurst
                projects={projects}
                active={burstInView}
                isMobile={isMobile}
                scrollProgress={scrollYProgress}
                onSelect={(slug) => nav(`/work/${slug}`)}
                onHoverProject={setBurstHover}
              />
            </Suspense>

            <div className="burst-hud">
              <div className="row">
                <div>
                  <span className="mono signal">[ SELECTED_WORK / 003 ]</span>
                  <h2>
                    Websites <em>shipped</em>
                  </h2>
                </div>
                <div className="mono burst-hint" style={{ textAlign: 'right' }}>
                  DRAG TO ORBIT · CLICK TO INSPECT
                  <br />
                  <span className="signal">{burstHover ? `→ ${burstHover.title.toUpperCase()}` : `VOL. 0${projects.length}`}</span>
                </div>
              </div>
              <div className="row mono burst-hint">
                <span>[ 3D_ARCHIVE ]</span>
                <span>SCROLL TO EXPLODE ↓</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="container" style={{ paddingTop: 'clamp(4rem, 10vw, 7rem)' }}>
          <SectionHead label="SELECTED_WORK" index={3} />
          <h2 className="sec-title">
            <Reveal>
              Websites <em>shipped</em>
            </Reveal>
          </h2>
        </div>
      )}

      {/* Featured Visual Showcase Cards (crisp hero screenshots only) */}
      <div className="container" style={{ paddingTop: show3DBurst ? 'clamp(3rem, 6vw, 5rem)' : '0.5rem' }}>
        <div className="sec-head">
          <span className="mono">[ FEATURED_PROJECTS ]</span>
        </div>

        <div className="work-showcase">
          {projects.map((p, i) => (
            <motion.article
              key={p.slug}
              className="hud showcase-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
            >
              <Link to={`/work/${p.slug}`} className="card" data-cursor-label="INSPECT">
                <BrowserFrame project={p} />
              </Link>
              <div className="showcase-body">
                <div className="showcase-top">
                  <Link to={`/work/${p.slug}`} data-cursor="hover">
                    <span className="mono signal">0{i + 1} · {p.year}</span>
                    <h3>{p.title}</h3>
                  </Link>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost showcase-live" data-cursor="hover">
                    Live ↗
                  </a>
                </div>
                <p className="muted" style={{ fontSize: '0.94rem' }}>
                  {p.summary}
                </p>
                <div className="showcase-tags">
                  {p.tech.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Indexed project list with floating live video/screenshot preview */}
      <div
        className="container"
        style={{ paddingTop: 'clamp(3rem, 6vw, 5rem)' }}
        onPointerMove={(e) => {
          if (isTouch) return;
          px.set(e.clientX + 28);
          py.set(e.clientY - 120);
        }}
      >
        <div className="sec-head">
          <span className="mono">[ INDEX / ALL PROJECTS ]</span>
        </div>

        <div className="work-list">
          {projects.map((p, i) => (
            <Link
              to={`/work/${p.slug}`}
              className="work-row"
              key={p.slug}
              data-cursor-label="VIEW"
              onPointerEnter={() => !isTouch && setRowHover(p)}
              onPointerLeave={() => setRowHover(null)}
            >
              <span className="mono muted">0{i + 1}</span>
              <div>
                <h3>{p.title}</h3>
                <p className="muted" style={{ fontSize: '0.92rem', marginTop: '0.2rem' }}>
                  {p.summary}
                </p>
              </div>
              <div className="tags">
                {p.tech.map((t) => (
                  <span className="chip" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              <span className="mono muted yr">{p.year} ↗</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Floating spring preview card (crisp hero screenshot only) */}
      <AnimatePresence>
        {rowHover && !isTouch && (
          <motion.div
            className="work-preview"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.16 }}
          >
            {rowHover.image ? (
              <img src={rowHover.image} alt="" />
            ) : (
              <ProjectArt project={rowHover} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
