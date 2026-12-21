import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { initLenis, scrollToTarget } from './lib/lenis';
import { useReducedMotion } from './lib/hooks';
import { studioAudio } from './lib/audio';
import Preloader from './components/Preloader';
import Nav from './components/Nav';
import Cursor from './components/Cursor';
import CommandPalette from './components/CommandPalette';
import Terminal from './components/Terminal';
import Transition from './components/Transition';
import WhatsAppFloat from './components/WhatsAppFloat';
import Home from './pages/Home';

const ProjectPage = lazy(() => import('./pages/ProjectPage'));
const BlogIndex = lazy(() => import('./pages/BlogIndex'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  const location = useLocation();
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(() => !reduced && !sessionStorage.getItem('booted'));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [termOpen, setTermOpen] = useState(false);

  useEffect(() => {
    studioAudio.initAutoPlay();
  }, []);

  useEffect(() => {
    if (reduced) return;
    return initLenis();
  }, [reduced]);

  // global shortcuts: Ctrl/⌘+K → palette, ~ → terminal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea');
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (!typing && (e.key === '~' || e.key === '`')) {
        e.preventDefault();
        setTermOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setTermOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {loading && (
          <Preloader
            onDone={() => {
              sessionStorage.setItem('booted', '1');
              setLoading(false);
            }}
          />
        )}
      </AnimatePresence>

      <Cursor />
      <Nav onOpenPalette={() => setPaletteOpen(true)} />

      <AnimatePresence mode="wait" onExitComplete={() => scrollToTarget(0, true)}>
        <Transition key={location.pathname}>
          <Suspense fallback={<div style={{ minHeight: '100svh' }} />}>
            <Routes location={location}>
              <Route path="/" element={<Home ready={!loading} />} />
              <Route path="/work/:slug" element={<ProjectPage />} />
              <Route path="/blog" element={<BlogIndex />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Transition>
      </AnimatePresence>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onTerminal={() => setTermOpen(true)} />
      <AnimatePresence>{termOpen && <Terminal onClose={() => setTermOpen(false)} />}</AnimatePresence>
      <WhatsAppFloat />
    </MotionConfig>
  );
}
