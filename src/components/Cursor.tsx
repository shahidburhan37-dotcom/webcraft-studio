import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useIsTouch } from '../lib/hooks';

/**
 * Custom cursor optimized to avoid per-pixel DOM traversal and redundant React re-renders.
 */
export default function Cursor() {
  const touch = useIsTouch();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 900, damping: 42, mass: 0.16 });
  const ry = useSpring(y, { stiffness: 900, damping: 42, mass: 0.16 });
  const [label, setLabel] = useState('');
  const [hover, setHover] = useState(false);
  const lastTargetRef = useRef<EventTarget | null>(null);
  const stateRef = useRef({ label: '', hover: false });

  useEffect(() => {
    if (touch) return;
    document.documentElement.classList.add('has-cursor');
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (e.target === lastTargetRef.current) return;
      lastTargetRef.current = e.target;
      const t = (e.target as HTMLElement)?.closest?.('[data-cursor-label], [data-cursor], a, button') as HTMLElement | null;
      const nextLabel = t?.dataset.cursorLabel ?? '';
      const nextHover = !!t && !nextLabel;
      if (stateRef.current.label !== nextLabel) {
        stateRef.current.label = nextLabel;
        setLabel(nextLabel);
      }
      if (stateRef.current.hover !== nextHover) {
        stateRef.current.hover = nextHover;
        setHover(nextHover);
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [touch, x, y]);

  if (touch) return null;
  return (
    <>
      <motion.div className="cursor-dot" style={{ x, y }} />
      <motion.div className={`cursor-ring ${label ? 'is-label' : hover ? 'is-hover' : ''}`} style={{ x: rx, y: ry }}>
        {label}
      </motion.div>
    </>
  );
}
