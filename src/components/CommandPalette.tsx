import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { AnimatePresence, motion } from 'motion/react';
import { site } from '../data/site';
import { projects } from '../data/projects';
import { useGoTo } from '../lib/hooks';
import { studioAudio } from '../lib/audio';
import { NAV_ITEMS } from './Nav';

interface Props {
  open: boolean;
  onClose: () => void;
  onTerminal: () => void;
}

export default function CommandPalette({ open, onClose, onTerminal }: Props) {
  const nav = useNavigate();
  const goTo = useGoTo();
  const run = (fn: () => void) => {
    onClose();
    setTimeout(fn, 120);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="cmdk-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="cmdk-box"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: -20, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          >
            <Command label="Command menu" loop>
              <Command.Input autoFocus placeholder="Type a command or search…" />
              <Command.List>
                <Command.Empty>No results.</Command.Empty>
                <Command.Group heading="Navigate">
                  <Command.Item onSelect={() => run(() => nav('/'))}>
                    <span>Home</span>
                    <span>/</span>
                  </Command.Item>
                  {NAV_ITEMS.map((n) => (
                    <Command.Item key={n.id} onSelect={() => run(() => goTo(n.id))}>
                      <span>{n.label.charAt(0) + n.label.slice(1).toLowerCase()}</span>
                      <span>#{n.id}</span>
                    </Command.Item>
                  ))}
                  <Command.Item onSelect={() => run(() => nav('/blog'))}>
                    <span>All blog posts</span>
                    <span>/blog</span>
                  </Command.Item>
                </Command.Group>
                <Command.Group heading="Projects">
                  {projects.map((p) => (
                    <Command.Item key={p.slug} value={`project ${p.title}`} onSelect={() => run(() => nav(`/work/${p.slug}`))}>
                      <span>{p.title}</span>
                      <span>{p.year}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
                <Command.Group heading="Actions">
                  <Command.Item onSelect={() => run(() => studioAudio.toggle())}>
                    <span>Toggle ambient studio music</span>
                    <span>AUDIO</span>
                  </Command.Item>
                  <Command.Item onSelect={() => run(() => window.open(site.whatsappHref, '_blank', 'noopener'))}>
                    <span>Chat on WhatsApp</span>
                    <span>{site.whatsappDisplay}</span>
                  </Command.Item>
                  <Command.Item onSelect={() => run(() => navigator.clipboard?.writeText(site.email))}>
                    <span>Copy studio email</span>
                    <span>{site.email}</span>
                  </Command.Item>
                  {site.socials.map((s) => (
                    <Command.Item key={s.label} onSelect={() => run(() => window.open(s.href, '_blank', 'noopener'))}>
                      <span>Open {s.label}</span>
                      <span>↗</span>
                    </Command.Item>
                  ))}
                  <Command.Item onSelect={() => run(onTerminal)}>
                    <span>Open terminal</span>
                    <span>~</span>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
            <div className="cmdk-foot mono">
              <span>↑↓ navigate · ↵ select</span>
              <span>esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
