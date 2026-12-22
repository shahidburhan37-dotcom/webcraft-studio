/** Native zero-latency scroll helpers (no JS scroll-hijacking RAF loop). */
export function initLenis() {
  return () => {};
}

export function scrollToTarget(target: string | number, immediate = false) {
  const behavior: ScrollBehavior = immediate ? 'auto' : 'smooth';
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior });
    return;
  }
  const el = document.querySelector(target);
  if (el) {
    el.scrollIntoView({ behavior, block: 'start' });
  }
}

export function lockScroll(lock: boolean) {
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}
