import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { lockScroll } from '../lib/lenis';

const LINES = [
  '> initializing webcraft studio',
  '> loading modules: react, three, motion ........ ok',
  '> compiling 3D shaders ......................... ok',
  '> mounting client showcase ..................... ok',
  '> status: accepting new client projects',
];

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    lockScroll(true);
    const start = performance.now();
    const total = 2200;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - p, 2.2);
      setPct(Math.round(eased * 100));
      setShown(Math.min(LINES.length, Math.floor(eased * (LINES.length + 0.6))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(onDone, 350);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lockScroll(false);
    };
  }, [onDone]);

  const blocks = 24;
  const filled = Math.round((pct / 100) * blocks);

  return (
    <motion.div
      className="preloader"
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      aria-label="Loading"
      role="status"
    >
      <div className="big">{String(pct).padStart(3, '0')}</div>
      {LINES.slice(0, shown).map((l, i) => (
        <div className="line" key={i}>
          {l.endsWith('ok') ? (
            <>
              {l.slice(0, -2)}
              <b>ok</b>
            </>
          ) : (
            l
          )}
        </div>
      ))}
      <div className="bar">
        [{'■'.repeat(filled)}
        {'□'.repeat(blocks - filled)}] {pct}% <span className="caret" />
      </div>
    </motion.div>
  );
}
