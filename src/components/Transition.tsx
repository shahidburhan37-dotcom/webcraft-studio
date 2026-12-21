import type { ReactNode } from 'react';
import { motion } from 'motion/react';

const ease = [0.76, 0, 0.24, 1] as const;

/** Curtain wipe between routes: lime + black panels sweep across. */
export default function Transition({ children }: { children: ReactNode }) {
  return (
    <>
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.35, duration: 0.4 } }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
        {children}
      </motion.main>
      {/* sweep out on enter */}
      <motion.div
        className="curtain"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.7, ease, delay: 0.05 } }}
        exit={{ scaleY: 0 }}
        style={{ originY: 0 }}
      />
      {/* sweep in on exit */}
      <motion.div
        className="curtain dark"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.55, ease } }}
        style={{ originY: 1 }}
      />
    </>
  );
}
