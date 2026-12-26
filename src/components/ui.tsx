import { useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import type { ProjectWithImages } from '../data/projects';
import { useScramble } from '../lib/hooks';

/** Section header in HUD style: [ LABEL / 00X ] ───── */
export function SectionHead({ label, index }: { label: string; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0 });
  const finalLabel = `[ ${label} / ${String(index).padStart(3, '0')} ]`;
  const text = useScramble(finalLabel, inView, 320);
  return (
    <div className="sec-head" ref={ref}>
      <span className="mono" aria-label={finalLabel}>
        {inView ? text : finalLabel}
      </span>
    </div>
  );
}

/**
 * Masked line-by-line reveal for big headings.
 * Observes the stationary outer wrapper (never the translated inner element) so headings never get stuck invisible.
 */
export function Reveal({
  children,
  delay = 0,
  as = 'div',
  immediate = false,
}: {
  children: React.ReactNode;
  delay?: number;
  as?: 'div' | 'span';
  immediate?: boolean;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0 });
  const visible = immediate || inView;
  const M = as === 'span' ? motion.span : motion.div;

  return (
    <span ref={wrapRef} style={{ display: 'block', overflow: 'hidden', paddingBottom: '0.08em' }}>
      <M
        style={{ display: 'block' }}
        initial={{ y: '42%', opacity: 0.01 }}
        animate={visible ? { y: 0, opacity: 1 } : { y: '42%', opacity: 0.01 }}
        transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </M>
    </span>
  );
}

/** Generated cover art for projects that have no screenshot yet. */
export function ProjectArt({ project, className = '' }: { project: ProjectWithImages; className?: string }) {
  return (
    <div className={`ph ${className}`} style={{ background: '#101218' }}>
      <span>{project.title}</span>
    </div>
  );
}

export function BrowserFrame({
  project,
  full = false,
  video = false,
  hoverVideo = false,
}: {
  project: ProjectWithImages;
  full?: boolean;
  video?: boolean;
  hoverVideo?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<'video' | 'full'>(video && project.video ? 'video' : 'full');
  const showVideo = (mode === 'video' || hoverVideo) && !!project.video;
  const src = full ? project.imageFull ?? project.image : project.image;

  return (
    <div
      className="browser"
      onPointerEnter={() => {
        if (hoverVideo && videoRef.current) {
          videoRef.current.play().catch(() => {});
        }
      }}
      onPointerLeave={() => {
        if (hoverVideo && videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
        }
      }}
    >
      <div className="browser-bar">
        <i />
        <i />
        <i />
        <span>{project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
        {video && project.video && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <button
              type="button"
              className={`mono browser-pill ${mode === 'video' ? 'on' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMode('video');
              }}
            >
              ● LIVE TOUR
            </button>
            <button
              type="button"
              className={`mono browser-pill ${mode === 'full' ? 'on' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMode('full');
              }}
            >
              STILL
            </button>
          </div>
        )}
      </div>
      <div className={`browser-view ${!showVideo && full && src ? 'scrolls' : ''}`}>
        {showVideo ? (
          <video
            ref={videoRef}
            src={`${project.video}${project.videoStart ? `#t=${project.videoStart}` : ''}`}
            poster={project.image}
            autoPlay={video && !hoverVideo}
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const startAt = project.videoStart ?? 0;
              if (startAt > 0 && e.currentTarget.currentTime < startAt) {
                e.currentTarget.currentTime = startAt;
              }
            }}
            onEnded={(e) => {
              e.currentTarget.currentTime = project.videoStart ?? 0;
              e.currentTarget.play().catch(() => {});
            }}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
          />
        ) : src ? (
          <img src={src} alt={`Screenshot of ${project.title}`} loading="lazy" />
        ) : (
          <ProjectArt project={project} />
        )}
      </div>
    </div>
  );
}
