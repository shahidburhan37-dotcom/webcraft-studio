import { useState } from 'react';
import { motion } from 'motion/react';
import { studioAudio } from '../lib/audio';

const GAUGES = {
  harborfold: [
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
} as const;

export default function StudioShowcase() {
  const [preset, setPreset] = useState<'harborfold' | 'template'>('harborfold');
  const items = GAUGES[preset];
  const radius = 32;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="speed-card">
      <div className="spd-top">
        <span className="spd-title mono">
          <span className="studio-video-dot" />
          LIGHTHOUSE BENCHMARK
        </span>
        <div className="spd-switch" role="tablist" aria-label="Compare build performance">
          <button
            type="button"
            role="tab"
            aria-selected={preset === 'harborfold'}
            className={`mono ${preset === 'harborfold' ? 'on' : ''}`}
            onClick={() => {
              studioAudio.playTick();
              setPreset('harborfold');
            }}
            data-cursor="hover"
          >
            HARBORFOLD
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
              <svg width="82" height="82" viewBox="0 0 82 82" aria-hidden="true">
                <circle cx="41" cy="41" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5.5" />
                <motion.circle
                  cx="41"
                  cy="41"
                  r={radius}
                  fill="none"
                  stroke={g.color}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  initial={false}
                  animate={{ strokeDashoffset: offset }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  transform="rotate(-90 41 41)"
                />
                <text
                  x="41"
                  y="46"
                  textAnchor="middle"
                  fill="#f5f3ef"
                  fontSize="18"
                  fontWeight="700"
                  fontFamily="Space Grotesk, sans-serif"
                >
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
          <strong style={{ color: preset === 'harborfold' ? '#f2b63d' : '#f87171' }}>
            {preset === 'harborfold' ? '0.6s' : '4.8s'}
          </strong>
        </div>
        <div>
          <span className="muted">ARCHITECTURE</span>
          <strong>{preset === 'harborfold' ? 'Lean React/Vite' : 'Bloated Plugins'}</strong>
        </div>
        <div>
          <span className="muted">CONVERSION</span>
          <strong style={{ color: preset === 'harborfold' ? '#f2b63d' : '#b4b8c2' }}>
            {preset === 'harborfold' ? '+3.2× Leads' : 'High Bounce'}
          </strong>
        </div>
      </div>
    </div>
  );
}
