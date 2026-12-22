import { lazy, Suspense, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react';
import { projects, type ProjectWithImages } from '../data/projects';
import { useIsMobile, useReducedMotion } from '../lib/hooks';
import { studioAudio } from '../lib/audio';
import { BrowserFrame, Reveal } from '../components/ui';
import Tilt3D from '../components/Tilt3D';

const ProjectBurst = lazy(() => import('../components/three/ProjectBurst'));

/** Effect 4: Each zig-zag project card swings & unfolds out of alternating 3D perspective on scroll */
function PerspectiveProjectRow({ project, index }: { project: ProjectWithImages; index: number }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const reversed = index % 2 === 1;

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start 95%', 'start 62%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 130, damping: 26, mass: 0.3 });

  // Subtle 3D perspective unfold that settles quickly so screenshots stay bright and crisp
  const rotateY = useTransform(smooth, [0, 1], [reversed ? -8 : 8, 0]);
  const rotateX = useTransform(smooth, [0, 1], [5, 0]);
  const scale = useTransform(smooth, [0, 1], [0.96, 1]);
  const opacity = useTransform(smooth, [0, 1], [0.65, 1]);
  const infoY = useTransform(smooth, [0, 1], [28, 0]);

  return (
    <div ref={rowRef} style={{ perspective: '1200px' }}>
      <article className={`zig-row ${reversed ? 'is-rev' : ''}`}>
        <motion.div
          className="zig-media"
          style={
            reduced
              ? undefined
              : {
                  rotateY,
                  rotateX,
                  scale,
                  opacity,
                  transformStyle: 'preserve-3d',
                  willChange: 'transform, opacity',
                }
          }
        >
          <Tilt3D maxTilt={7}>
            <Link
              to={`/work/${project.slug}`}
              data-cursor-label="INSPECT"
              onClick={() => studioAudio.playTick()}
              style={{ display: 'block' }}
            >
              <BrowserFrame project={project} />
            </Link>
          </Tilt3D>
        </motion.div>

        <motion.div
          className="zig-info"
          style={reduced ? undefined : { y: infoY, opacity, willChange: 'transform, opacity' }}
        >
          <div className="zig-num">0{index + 1}</div>
          <div className="mono signal">
            {project.role.toUpperCase()} · {project.year}
          </div>
          <h3>{project.title}</h3>
          <p className="muted">{project.summary}</p>
          {project.outcome && (
            <div className="zig-outcome">
              <b>IMPACT</b>
              <span>{project.outcome}</span>
            </div>
          )}
          <div className="zig-tags">
            {project.tech.map((t) => (
              <span className="chip" key={t}>
                {t}
              </span>
            ))}
          </div>
          <div className="zig-actions">
            <Link
              to={`/work/${project.slug}`}
              className="btn btn-signal"
              data-cursor="hover"
              onClick={() => studioAudio.playTick()}
            >
              Case Study →
            </Link>
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" data-cursor="hover">
              Live Website ↗
            </a>
          </div>
        </motion.div>
      </article>
    </div>
  );
}

export default function Work() {
  const nav = useNavigate();
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();

  const burstRef = useRef<HTMLDivElement>(null);
  const burstInView = useInView(burstRef, { margin: '200px 0px' });
  const { scrollYProgress } = useScroll({
    target: burstRef,
    offset: ['start start', 'end end'],
  });

  const [burstHover, setBurstHover] = useState<ProjectWithImages | null>(null);
  const show3DBurst = !reduced;

  return (
    <section id="work" className="sec-work">
      {show3DBurst ? (
        <div className="burst-wrap" ref={burstRef}>
          <div className="burst-sticky">
            <Suspense fallback={null}>
              <ProjectBurst
                projects={projects}
                active={burstInView}
                isMobile={isMobile}
                scrollProgress={scrollYProgress}
                onSelect={(slug) => {
                  studioAudio.playTick();
                  nav(`/work/${slug}`);
                }}
                onHoverProject={setBurstHover}
              />
            </Suspense>

            <div className="burst-hud">
              <div className="row">
                <div>
                  <span className="mono signal">03 — SELECTED CLIENT WORK</span>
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
                <span>[ 3D_GALLERY ]</span>
                <span>SCROLL TO EXPLORE ↓</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="container" style={{ paddingTop: '4rem' }}>
          <span className="mono signal">03 — SELECTED CLIENT WORK</span>
          <h2 className="sec-title">
            <Reveal>
              Websites <em>shipped</em>
            </Reveal>
          </h2>
        </div>
      )}

      <div className="container zig-list">
        {projects.map((p, i) => (
          <PerspectiveProjectRow key={p.slug} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}
