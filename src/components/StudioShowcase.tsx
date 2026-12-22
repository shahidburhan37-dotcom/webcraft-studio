import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { projects } from '../data/projects';
import { studioAudio } from '../lib/audio';

type Mode = 'reel' | 'compare' | 'speed' | 'styles' | 'motion';

const MODES: { id: Mode; label: string }[] = [
  { id: 'reel', label: 'REEL' },
  { id: 'compare', label: 'COMPARE' },
  { id: 'speed', label: 'SPEED' },
  { id: 'styles', label: 'STYLES' },
  { id: 'motion', label: 'MOTION' },
];

const REEL_DURATION_MS = 6500;

/* ── 1. Auto-Cycling Showreel of Real Shipped Client Websites ── */
function ClientReelView({ active, reduced }: { active: boolean; reduced: boolean }) {
  const reelItems = projects.filter((p) => p.video || p.image);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(reduced);
  const videoRef = useRef<HTMLVideoElement>(null);
  const current = reelItems[idx] ?? projects[0];

  useEffect(() => {
    if (!active || paused || reduced || reelItems.length <= 1) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % reelItems.length);
    }, REEL_DURATION_MS);
    return () => window.clearInterval(id);
  }, [active, paused, reduced, reelItems.length, idx]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    if (active && !paused && !reduced) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [idx, active, paused, reduced]);

  return (
    <div className="lab-pane lab-reel">
      {current.video ? (
        <video
          key={current.slug}
          ref={videoRef}
          className="lab-video"
          src={current.video}
          poster={current.image}
          autoPlay={!reduced && !paused}
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={`Live preview of ${current.title}`}
        />
      ) : (
        <img className="lab-video" src={current.image} alt={current.title} />
      )}
      <div className="lab-vignette" aria-hidden="true" />

      <div className="lab-reel-top">
        <span className="lab-badge mono">
          <span className={`studio-video-dot ${paused ? 'is-paused' : ''}`} />
          SHIPPED · 0{idx + 1}/0{reelItems.length}
        </span>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className="lab-chip-btn mono"
            onClick={() => {
              studioAudio.playTick();
              setPaused((p) => !p);
            }}
            aria-label={paused ? 'Play showreel' : 'Pause showreel'}
            data-cursor="hover"
          >
            {paused ? '▶ PLAY' : '❚❚ PAUSE'}
          </button>
          <Link
            to={`/work/${current.slug}`}
            className="lab-chip-btn lab-chip-gold mono"
            onClick={() => studioAudio.playTick()}
            data-cursor="hover"
          >
            INSPECT ↗
          </Link>
        </div>
      </div>

      <div className="lab-reel-bottom">
        <div className="lab-reel-meta">
          <div>
            <div className="lab-reel-title">{current.title}</div>
            <div className="mono muted" style={{ fontSize: '0.64rem' }}>
              {current.outcome ?? current.role}
            </div>
          </div>
          <div className="lab-reel-dots" role="tablist" aria-label="Select project clip">
            {reelItems.map((item, i) => (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={i === idx}
                className={`lab-dot-btn mono ${i === idx ? 'on' : ''}`}
                onClick={() => {
                  studioAudio.playTick();
                  setIdx(i);
                }}
                data-cursor="hover"
              >
                0{i + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="lab-progress-track" aria-hidden="true">
          <motion.span
            key={`${current.slug}-${paused}`}
            className="lab-progress-bar"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: active && !paused && !reduced ? 1 : 0 }}
            transition={{ duration: REEL_DURATION_MS / 1000, ease: 'linear' }}
          />
        </div>
      </div>
    </div>
  );
}

/* ── 2. Interactive Before / After Slider: Generic Template vs. WebCraft ── */
function CompareSliderView() {
  const [split, setSplit] = useState(46);

  return (
    <div className="lab-pane lab-compare">
      {/* Right / Base Layer: WebCraft Custom Build */}
      <div className="cmp-layer cmp-after">
        <div className="cmp-tag cmp-tag-right mono">WEBCRAFT CUSTOM · 99 SCORE</div>
        <div className="cmp-after-ui">
          <div className="cmp-after-nav">
            <span className="mono signal" style={{ fontSize: '0.62rem' }}>
              BRAND.
            </span>
            <span className="cmp-after-pill mono">START PROJECT →</span>
          </div>
          <div className="cmp-after-hero">
            <span className="mono signal" style={{ fontSize: '0.58rem' }}>
              BESPOKE ARCHITECTURE · 0.6S LOAD
            </span>
            <h4>Crafted to convert at first glance.</h4>
            <div className="cmp-after-cards">
              <div>
                <strong>99</strong>
                <span>SPEED</span>
              </div>
              <div>
                <strong>3.2×</strong>
                <span>LEADS</span>
              </div>
              <div>
                <strong>60fps</strong>
                <span>MOTION</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Left / Clipped Layer: Generic Template */}
      <div className="cmp-layer cmp-before" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
        <div className="cmp-tag cmp-tag-left mono">GENERIC TEMPLATE · 54 SCORE</div>
        <div className="cmp-before-ui">
          <div className="cmp-before-nav">
            <span>CompanyLogo</span>
            <span>Home · About · Blog · Contact</span>
          </div>
          <div className="cmp-before-hero">
            <h4>Welcome to Our Business Website</h4>
            <p>Lorem ipsum dolor sit amet, generic stock theme with slow 4.8s load time and heavy plugins.</p>
            <div className="cmp-before-btns">
              <span>Learn More</span>
              <span>Read More</span>
            </div>
          </div>
        </div>
      </div>

      {/* Divider + Handle */}
      <div className="cmp-divider" style={{ left: `${split}%` }} aria-hidden="true">
        <span className="cmp-handle">↔</span>
      </div>

      <input
        type="range"
        min={10}
        max={90}
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        className="cmp-range"
        aria-label="Drag to compare generic template against WebCraft custom build"
      />
      <div className="cmp-hint mono">DRAG SLIDER TO COMPARE</div>
    </div>
  );
}

/* ── 3. Live Lighthouse Speed & Engineering Proof ── */
const GAUGES = {
  webcraft: [
    { label: 'PERFORMANCE', score: 99, color: '#f2b63d' },
    { label: 'SEO RANK', score: 100, color: '#f2b63d' },
    { label: 'ACCESSIBILITY', score: 98, color: '#f2b63d' },
    { label: 'BEST PRACTICES', score: 100, color: '#f2b63d' },
  ],
  template: [
    { label: 'PERFORMANCE', score: 54, color: '#f87171' },
    { label: 'SEO RANK', score: 71, color: '#fbbf24' },
    { label: 'ACCESSIBILITY', score: 66, color: '#fbbf24' },
    { label: 'BEST PRACTICES', score: 74, color: '#fbbf24' },
  ],
};

function SpeedProofView() {
  const [preset, setPreset] = useState<'webcraft' | 'template'>('webcraft');
  const items = GAUGES[preset];
  const radius = 26;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="lab-pane lab-speed">
      <div className="spd-top">
        <span className="mono signal" style={{ fontSize: '0.68rem' }}>
          LIGHTHOUSE BENCHMARK
        </span>
        <div className="spd-switch" role="tablist" aria-label="Compare build performance">
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'webcraft'}
            className={`mono ${preset === 'webcraft' ? 'on' : ''}`}
            onClick={() => {
              studioAudio.playTick();
              setPreset('webcraft');
            }}
            data-cursor="hover"
          >
            WEBCRAFT
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'template'}
            className={`mono ${preset === 'template' ? 'on' : ''}`}
            onClick={() => {
              studioAudio.playTick();
              setPreset('template');
            }}
            data-cursor="hover"
          >
            TYPICAL THEME
          </button>
        </div>
      </div>

      <div className="spd-rings">
        {items.map((g) => {
          const offset = circ - (g.score / 100) * circ;
          return (
            <div className="spd-ring-item" key={g.label}>
              <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true">
                <circle cx="34" cy="34" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                <motion.circle
                  cx="34"
                  cy="34"
                  r={radius}
                  fill="none"
                  stroke={g.color}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  animate={{ strokeDashoffset: offset }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  transform="rotate(-90 34 34)"
                />
                <text x="34" y="38" textAnchor="middle" fill="#f5f3ef" fontSize="15" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
                  {g.score}
                </text>
              </svg>
              <span className="mono">{g.label}</span>
            </div>
          );
        })}
      </div>

      <div className="spd-metrics mono">
        <div>
          <span className="muted">FIRST PAINT</span>
          <strong style={{ color: preset === 'webcraft' ? '#f2b63d' : '#f87171' }}>
            {preset === 'webcraft' ? '0.6s' : '4.8s'}
          </strong>
        </div>
        <div>
          <span className="muted">BUNDLE WEIGHT</span>
          <strong>{preset === 'webcraft' ? 'Lean React/Vite' : 'Bloated Plugins'}</strong>
        </div>
        <div>
          <span className="muted">CONVERSION</span>
          <strong style={{ color: preset === 'webcraft' ? '#f2b63d' : '#b4b8c2' }}>
            {preset === 'webcraft' ? '+3.2× Leads' : 'High Bounce'}
          </strong>
        </div>
      </div>
    </div>
  );
}

/* ── 4. Interactive Brand Style Customizer ── */
const BRAND_STYLES = [
  {
    id: 'luxury',
    name: 'Luxury Store',
    bg: '#0c0a08',
    card: '#161310',
    accent: '#e8b959',
    text: '#f8f4ec',
    eyebrow: 'ARTISANAL E-COMMERCE',
    headline: 'Elevated packaging, effortless checkout.',
    cta: 'Shop Collection →',
  },
  {
    id: 'corporate',
    name: 'Corporate B2B',
    bg: '#090d14',
    card: '#111827',
    accent: '#60a5fa',
    text: '#f1f5f9',
    eyebrow: 'INDUSTRIAL & ARCHITECTURE',
    headline: 'Built for authority & direct quote leads.',
    cta: 'Request Quote →',
  },
  {
    id: 'creative',
    name: '3D Creative',
    bg: '#0b0812',
    card: '#161124',
    accent: '#c084fc',
    text: '#f5f3ff',
    eyebrow: 'INTERACTIVE WEBGL STUDIO',
    headline: 'Immersive motion that makes brands unforgettable.',
    cta: 'Launch Experience →',
  },
] as const;

function StylePlaygroundView() {
  const [selected, setSelected] = useState(0);
  const theme = BRAND_STYLES[selected];

  return (
    <div className="lab-pane lab-styles" style={{ background: theme.bg }}>
      <div className="sty-bar">
        <span className="mono" style={{ fontSize: '0.64rem', color: theme.accent }}>
          LIVE THEME PREVIEW
        </span>
        <div className="sty-pills" role="tablist" aria-label="Brand style presets">
          {BRAND_STYLES.map((st, i) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={i === selected}
              className={`mono ${i === selected ? 'on' : ''}`}
              style={i === selected ? { background: st.accent, color: '#090704', borderColor: st.accent } : undefined}
              onClick={() => {
                studioAudio.playTick();
                setSelected(i);
              }}
              data-cursor="hover"
            >
              {st.name}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        key={theme.id}
        className="sty-preview"
        style={{ background: theme.card, borderColor: `${theme.accent}44` }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="sty-preview-top">
          <span className="mono" style={{ fontSize: '0.6rem', color: theme.accent }}>
            {theme.eyebrow}
          </span>
          <span className="sty-dots" aria-hidden="true">
            <i style={{ background: theme.accent }} />
            <i />
            <i />
          </span>
        </div>
        <h4 style={{ color: theme.text }}>{theme.headline}</h4>
        <div className="sty-preview-foot">
          <span className="sty-cta mono" style={{ background: theme.accent, color: '#090704' }}>
            {theme.cta}
          </span>
          <span className="mono" style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.55)' }}>
            CUSTOM DESIGN SYSTEM
          </span>
        </div>
      </motion.div>
    </div>
  );
}

/* ── 5. Ambient Dark-Gold Studio Motion Video ── */
function AmbientMotionView({ active, reduced }: { active: boolean; reduced: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(reduced);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (active && !paused && !reduced) el.play().catch(() => {});
    else el.pause();
  }, [active, paused, reduced]);

  return (
    <div className="lab-pane lab-reel">
      <video
        ref={videoRef}
        className="lab-video"
        src="/video/studio-reel.mp4"
        poster="/video/studio-reel-poster.jpg"
        autoPlay={!reduced && !paused}
        loop
        muted
        playsInline
        preload="metadata"
        aria-label="WebCraft Studio ambient dark gold motion background"
      />
      <div className="lab-vignette" aria-hidden="true" />
      <div className="lab-reel-top">
        <span className="lab-badge mono">
          <span className={`studio-video-dot ${paused ? 'is-paused' : ''}`} />
          AMBIENT MOTION
        </span>
        <button
          type="button"
          className="lab-chip-btn mono"
          onClick={() => {
            studioAudio.playTick();
            setPaused((p) => !p);
          }}
          data-cursor="hover"
        >
          {paused ? '▶ PLAY' : '❚❚ PAUSE'}
        </button>
      </div>
      <div className="studio-video-foot">
        <span className="mono signal">ATMOSPHERE &amp; LIGHT</span>
        <span className="mono muted">OBS // GOLD · LOOP</span>
      </div>
    </div>
  );
}

export default function StudioShowcase({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [mode, setMode] = useState<Mode>('reel');

  return (
    <div className="studio-lab">
      <div className="lab-tabs" role="tablist" aria-label="Interactive studio showcase modes">
        {MODES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            className={`lab-tab mono ${mode === m.id ? 'on' : ''}`}
            onClick={() => {
              studioAudio.playTick();
              setMode(m.id);
            }}
            data-cursor="hover"
          >
            <span>0{i + 1}</span>
            {m.label}
          </button>
        ))}
      </div>

      <div className="lab-viewport">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            className="lab-motion-wrap"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            {mode === 'reel' && <ClientReelView active={active} reduced={reduced} />}
            {mode === 'compare' && <CompareSliderView />}
            {mode === 'speed' && <SpeedProofView />}
            {mode === 'styles' && <StylePlaygroundView />}
            {mode === 'motion' && <AmbientMotionView active={active} reduced={reduced} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
