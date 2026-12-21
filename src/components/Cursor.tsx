import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useIsTouch } from '../lib/hooks';

/**
 * Custom cursor. Elements can opt in with:
 *   data-cursor="hover"         → ring grows
 *   data-cursor-label="VIEW"    → ring fills lime and shows label
 */
export default function Cursor() {
  const touch = useIsTouch();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 1200, damping: 45, mass: 0.18 });
  const ry = useSpring(y, { stiffness: 1200, damping: 45, mass: 0.18 });
  const [label, setLabel] = useState('');
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (touch) return;
    document.documentElement.classList.add('has-cursor');
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = (e.target as HTMLElement)?.closest?.('[data-cursor-label], [data-cursor], a, button') as HTMLElement | null;
      setLabel(t?.dataset.cursorLabel ?? '');
      setHover(!!t && !t.dataset.cursorLabel);
    };
    window.addEventListener('pointermove', move);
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
