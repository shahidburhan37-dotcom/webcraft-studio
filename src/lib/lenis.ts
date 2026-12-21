import Lenis from 'lenis';

let instance: Lenis | null = null;
let rafId = 0;

export function initLenis() {
  instance = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  const raf = (t: number) => {
    instance?.raf(t);
    rafId = requestAnimationFrame(raf);
  };
  rafId = requestAnimationFrame(raf);
  return () => {
    cancelAnimationFrame(rafId);
    instance?.destroy();
    instance = null;
  };
}

export function scrollToTarget(target: string | number, immediate = false) {
  if (instance) {
    instance.scrollTo(target as never, { offset: typeof target === 'string' ? -10 : 0, immediate });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  else document.querySelector(target)?.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}

export function lockScroll(lock: boolean) {
  if (lock) instance?.stop();
  else instance?.start();
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}
