import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useIsTouch, useReducedMotion } from '../lib/hooks';

/**
 * True 3D Pop-Out Card Wrapper (`preserve-3d`).
 * Tilts smoothly toward the cursor so child elements with `transform: translateZ(...)`
 * physically float above the card surface.
 */
export default function Tilt3D({
  children,
  className = '',
  maxTilt = 10,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const touch = useIsTouch();
  const reduced = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 320, damping: 24, mass: 0.35 });
  const sy = useSpring(my, { stiffness: 320, damping: 24, mass: 0.35 });

  const rotateY = useTransform(sx, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [maxTilt, -maxTilt]);

  if (touch || reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1000px', height: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
      <motion.div
        ref={ref}
        className={`tilt3d ${className}`}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d', willChange: 'transform', flex: 1 }}
        onPointerMove={(e) => {
          const r = ref.current?.getBoundingClientRect();
          if (!r) return;
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
