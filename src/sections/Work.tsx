import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../data/projects';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { useReducedMotion } from '../lib/hooks';
import { studioAudio } from '../lib/audio';
import { Reveal } from '../components/ui';
import { ArrowRightIcon, ArrowUpRightIcon, PauseIcon, PlayIcon } from '../components/Icons';

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageMediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [liveTour, setLiveTour] = useState(false);
  const reduced = useReducedMotion();

  const activeProject = projects[activeIdx] ?? projects[0];

  // ScrollTrigger syncs desktop sticky preview stage with each project's chapter
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 960px)', () => {
        const chapters = gsap.utils.toArray<HTMLElement>('.exhibit-chapter');
        chapters.forEach((el, idx) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 52%',
            end: 'bottom 52%',
            onEnter: () => setActiveIdx(idx),
            onEnterBack: () => setActiveIdx(idx),
          });
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Subtle transition polish whenever the active preview switches
  useEffect(() => {
    if (reduced || !stageMediaRef.current) return;
    gsap.fromTo(
      stageMediaRef.current,
      { opacity: 0.35, y: 14 },
      { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', overwrite: true },
    );
  }, [activeIdx, liveTour, reduced]);

  // Zero-flash Live Scroll Tour playback starting past blank browser load frames
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const startAt = activeProject.videoStart ?? 0;
    if (liveTour && !reduced) {
      if (vid.readyState >= 1) {
        vid.currentTime = startAt;
      }
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [liveTour, activeIdx, activeProject.videoStart, reduced]);

  return (
    <section id="work" className="exhibit-section" ref={sectionRef} aria-label="Selected Client Work">
      <div className="container">
        <div className="exhibit-header">
          <div>
            <span className="mono signal">03 — SELECTED CLIENT WORK</span>
            <h2 className="sec-title" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
              <Reveal>
                Websites <em>shipped</em>
              </Reveal>
            </h2>
          </div>
          <p className="exhibit-intro muted">
            Three live production websites currently serving real businesses across artisanal retail, architectural
            fabrication, and bespoke ironwork.
          </p>
        </div>

        {/* Desktop Scroll-Synchronized Sticky Exhibition */}
        <div className="exhibit-desktop">
          <div className="exhibit-chapters">
            {projects.map((project, idx) => {
              const isActive = idx === activeIdx;
              return (
                <article
                  key={project.slug}
                  className={`exhibit-chapter ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                >
                  <div className="exhibit-chapter-meta">
                    <span className="mono signal">
                      0{idx + 1} / 0{projects.length}
                    </span>
                    <span className="mono muted">{project.year}</span>
                    <span className="mono muted">{project.role}</span>
                  </div>

                  <h3 className="exhibit-title">{project.title}</h3>
                  <p className="exhibit-summary muted">{project.summary}</p>

                  {project.outcome && (
                    <div className="zig-outcome">
                      <b>IMPACT</b>
                      <span>{project.outcome}</span>
                    </div>
                  )}

                  <div className="zig-tags" aria-label="Technology stack">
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
                      onClick={() => studioAudio.playTick()}
                      data-cursor="hover"
                    >
                      <span>Case Study</span>
                      <ArrowRightIcon size={15} />
                    </Link>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                      data-cursor="hover"
                    >
                      <span>Live Website</span>
                      <ArrowUpRightIcon size={15} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="exhibit-stage-col">
            <div className="exhibit-sticky-stage">
              <div className="exhibit-stage-toolbar">
                <div className="exhibit-switcher" role="tablist" aria-label="Select project preview">
                  {projects.map((p, i) => (
                    <button
                      key={p.slug}
                      type="button"
                      role="tab"
                      aria-selected={i === activeIdx}
                      className={`exhibit-tab ${i === activeIdx ? 'is-on' : ''}`}
                      onClick={() => {
                        studioAudio.playTick();
                        setActiveIdx(i);
                      }}
                      data-cursor="hover"
                    >
                      <span className="mono">0{i + 1}</span>
                      <span>{p.title}</span>
                    </button>
                  ))}
                </div>

                {activeProject.video && (
                  <button
                    type="button"
                    className={`exhibit-tour-btn ${liveTour ? 'is-on' : ''}`}
                    onClick={() => {
                      studioAudio.playTick();
                      setLiveTour((v) => !v);
                    }}
                    aria-pressed={liveTour}
                    data-cursor="hover"
                  >
                    {liveTour ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                    <span>{liveTour ? 'Still Preview' : 'Live Scroll Tour'}</span>
                  </button>
                )}
              </div>

              <div className="exhibit-stage-frame" ref={stageMediaRef}>
                <div className="hf-browser">
                  <div className="hf-browser-bar">
                    <span className="hf-browser-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="mono hf-browser-url">
                      {activeProject.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </span>
                    <a
                      href={activeProject.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hf-browser-visit"
                      aria-label={`Open ${activeProject.title} live website`}
                    >
                      <ArrowUpRightIcon size={14} />
                    </a>
                  </div>

                  <div className="hf-browser-viewport">
                    {liveTour && activeProject.video ? (
                      <video
                        ref={videoRef}
                        key={activeProject.video}
                        src={`${activeProject.video}${activeProject.videoStart ? `#t=${activeProject.videoStart}` : ''}`}
                        poster={activeProject.image}
                        autoPlay
                        muted
                        playsInline
                        preload="auto"
                        onLoadedMetadata={(e) => {
                          const startAt = activeProject.videoStart ?? 0;
                          if (startAt > 0 && e.currentTarget.currentTime < startAt) {
                            e.currentTarget.currentTime = startAt;
                          }
                        }}
                        onEnded={(e) => {
                          e.currentTarget.currentTime = activeProject.videoStart ?? 0;
                          e.currentTarget.play().catch(() => {});
                        }}
                        aria-label={`Recorded walkthrough of ${activeProject.title}`}
                      />
                    ) : (
                      <img
                        src={activeProject.image}
                        alt={`Desktop preview of ${activeProject.title}`}
                        loading="eager"
                      />
                    )}
                  </div>
                </div>

                {activeProject.imageMobile && !liveTour && (
                  <div className="exhibit-phone-inset" aria-hidden="true">
                    <div className="exhibit-phone-screen">
                      <img src={activeProject.imageMobile} alt="" loading="lazy" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Editorial Exhibition Plates */}
        <div className="exhibit-mobile-list">
          {projects.map((project, idx) => (
            <article className="exhibit-mobile-item" key={project.slug}>
              <Link
                to={`/work/${project.slug}`}
                className="hf-browser exhibit-mobile-browser"
                onClick={() => studioAudio.playTick()}
              >
                <div className="hf-browser-bar">
                  <span className="hf-browser-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="mono hf-browser-url">
                    {project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </span>
                </div>
                <div className="hf-browser-viewport">
                  <img src={project.image} alt={`Preview of ${project.title}`} loading="lazy" />
                </div>
              </Link>

              <div className="exhibit-chapter-meta">
                <span className="mono signal">0{idx + 1}</span>
                <span className="mono muted">{project.year}</span>
                <span className="mono muted">{project.role}</span>
              </div>

              <h3 className="exhibit-title">{project.title}</h3>
              <p className="exhibit-summary muted">{project.summary}</p>
              {project.outcome && (
                <div className="zig-outcome">
                  <b>IMPACT</b>
                  <span>{project.outcome}</span>
                </div>
              )}

              <div className="zig-actions">
                <Link to={`/work/${project.slug}`} className="btn btn-signal">
                  <span>Case Study</span>
                  <ArrowRightIcon size={15} />
                </Link>
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <span>Live Site</span>
                  <ArrowUpRightIcon size={15} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
