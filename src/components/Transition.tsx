import type { ReactNode } from 'react';
import { motion } from 'motion/react';

/** Fast, non-blocking route fade without heavy curtain delays. */
export default function Transition({ children }: { children: ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0.01 }}
      animate={{ opacity: 1, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.14 } }}
    >
      {children}
    </motion.main>
  );
}
