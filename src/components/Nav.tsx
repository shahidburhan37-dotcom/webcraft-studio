import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { site } from '../data/site';
import { useClock, useGoTo } from '../lib/hooks';
import { lockScroll } from '../lib/lenis';
import { studioAudio } from '../lib/audio';

export const NAV_ITEMS = [
  { id: 'work', label: 'WORK' },
  { id: 'about', label: 'STUDIO' },
  { id: 'blog', label: 'BLOG' },
  { id: 'contact', label: 'CONTACT' },
];

function StudioTimeText() {
  const time = useClock(site.timezone);
  return (
    <>
      {time} {site.timezoneLabel}
    </>
  );
}

export default function Nav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const goTo = useGoTo();
  const [open, setOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  useEffect(() => studioAudio.subscribe(setAudioOn), []);

  useEffect(() => {
    lockScroll(open);
  }, [open]);

  const go = (id: string) => {
    studioAudio.playTick();
    setOpen(false);
    setTimeout(() => goTo(id), open ? 300 : 0);
  };

  return (
    <>
      <motion.header
        className="nav"
        initial={{ y: -80, opacity: 0, x: '-50%' }}
        animate={{ y: 0, opacity: 1, x: '-50%' }}
        transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <nav className="nav-pill" aria-label="Main">
          <Link to="/" className="nav-logo" data-cursor="hover" onClick={() => setOpen(false)}>
            {site.name.toUpperCase()}
            <span>.</span>
          </Link>
          <div className="nav-links">
            {NAV_ITEMS.map((n, i) => (
              <a
                key={n.id}
                href={`/#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.id);
                }}
                data-cursor="hover"
              >
                <i>0{i + 1}/</i>
                {n.label}
              </a>
            ))}
          </div>
          <div className="nav-right">
            <span className="nav-clock" title="Studio local time">
              {site.available && <span className="dot" />}
              {site.available ? 'OPEN FOR CLIENTS' : 'BOOKED'} · <StudioTimeText />
            </span>
            <button
              className={`audio-btn nav-desktop-only ${audioOn ? 'on' : ''}`}
              onClick={() => studioAudio.toggle()}
              aria-label={audioOn ? 'Mute studio audio' : 'Play studio ambient audio'}
              aria-pressed={audioOn}
              title={audioOn ? 'Sound ON (click to mute)' : 'Play ambient studio soundtrack'}
              data-cursor="hover"
            >
              <span className="eq" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              <span className="mono">{audioOn ? 'ON' : 'SOUND'}</span>
            </button>
            <button className="kbd nav-desktop-only" onClick={onOpenPalette} aria-label="Open command menu" data-cursor="hover">
              ⌘K
            </button>
            <button className="nav-burger" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
              {open ? '✕' : '≡'}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            {NAV_ITEMS.map((n, i) => (
              <motion.a
                key={n.id}
                href={`/#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.id);
                }}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 + i * 0.07 }}
              >
                <i>0{i + 1}</i>
                {n.label}
              </motion.a>
            ))}
            <div className="mobile-menu-tools">
              <button
                className={`audio-btn ${audioOn ? 'on' : ''}`}
                onClick={() => studioAudio.toggle()}
                aria-label={audioOn ? 'Mute studio audio' : 'Play studio ambient audio'}
                aria-pressed={audioOn}
              >
                <span className="eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="mono">{audioOn ? 'SOUND ON' : 'PLAY SOUND'}</span>
              </button>
              <button
                className="kbd"
                onClick={() => {
                  setOpen(false);
                  setTimeout(onOpenPalette, 220);
                }}
                aria-label="Open command menu"
              >
                ⌘K MENU
              </button>
            </div>
            <p className="mono muted" style={{ marginTop: '1.6rem' }}>
              <StudioTimeText /> · WhatsApp {site.whatsappDisplay}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
