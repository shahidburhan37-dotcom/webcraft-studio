import { lazy, Suspense, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, useScroll } from 'motion/react';
import { projects, type ProjectWithImages } from '../data/projects';
import { useIsMobile, useReducedMotion } from '../lib/hooks';
import { studioAudio } from '../lib/audio';
import { BrowserFrame, Reveal } from '../components/ui';

const ProjectBurst = lazy(() => import('../components/three/ProjectBurst'));

/** Unique Section 4: 3D Curved Mirror-Floor Starburst + Alternating Full-Width Editorial Case-Study Rows */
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
      {/* 3D Curved Cinema Starburst + Dark Mirror Floor */}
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

      {/* Alternating Full-Width Editorial Project Showcases (Zig-Zag Cinema Rows) */}
      <div className="container zig-list">
        {projects.map((p, i) => {
          const reversed = i % 2 === 1;
          return (
            <motion.article
              key={p.slug}
              className={`zig-row ${reversed ? 'is-rev' : ''}`}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.7 }}
            >
              <Link
                to={`/work/${p.slug}`}
                className="zig-media"
                data-cursor-label="INSPECT"
                onClick={() => studioAudio.playTick()}
              >
                <BrowserFrame project={p} />
              </Link>

              <div className="zig-info">
                <div className="zig-num">0{i + 1}</div>
                <div className="mono signal">
                  {p.role.toUpperCase()} · {p.year}
                </div>
                <h3>{p.title}</h3>
                <p className="muted">{p.summary}</p>
                <div className="zig-tags">
                  {p.tech.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="zig-actions">
                  <Link
                    to={`/work/${p.slug}`}
                    className="btn btn-signal"
                    data-cursor="hover"
                    onClick={() => studioAudio.playTick()}
                  >
                    Case Study →
                  </Link>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                    data-cursor="hover"
                  >
                    Live Website ↗
                  </a>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
