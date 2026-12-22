import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { site, skills } from '../data/site';
import { projects } from '../data/projects';
import { useGoTo } from '../lib/hooks';
import { studioAudio } from '../lib/audio';

type Line = { kind: 'in' | 'out'; text: string };

const HELP = `available commands:
  help        show this list
  about       who is Harborfold Studio?
  projects    list client work
  open <n>    open project n
  services    what we build
  whatsapp    direct WhatsApp hotline
  audio       toggle ambient studio music
  goto <sec>  work | about | blog | contact
  clear       clear the screen
  exit        close terminal`;

export default function Terminal({ onClose }: { onClose: () => void }) {
  const nav = useNavigate();
  const goTo = useGoTo();
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: `harborfold.studio terminal v2.0 — type "help" to begin.` }]);
  const [value, setValue] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const exec = (raw: string) => {
    const cmd = raw.trim();
    const [c, ...args] = cmd.split(/\s+/);
    const out = (text: string) => setLines((l) => [...l, { kind: 'out', text }]);
    setLines((l) => [...l, { kind: 'in', text: cmd }]);
    if (!cmd) return;
    setHist((h) => [cmd, ...h]);
    switch (c.toLowerCase()) {
      case 'help':
        return out(HELP);
      case 'about':
      case 'whoami':
        return out(`${site.fullName} — ${site.role} based in ${site.location}.\n${site.bio}`);
      case 'projects':
        return out(projects.map((p, i) => `  [${i + 1}] ${p.title.padEnd(22)} ${p.year}  ${p.tech.join(', ')}`).join('\n') + '\n\ntype "open <n>" to inspect one.');
      case 'open': {
        const p = projects[Number(args[0]) - 1];
        if (!p) return out('usage: open <n>  (see "projects")');
        out(`opening ${p.title}…`);
        setTimeout(() => {
          onClose();
          nav(`/work/${p.slug}`);
        }, 400);
        return;
      }
      case 'services':
      case 'skills':
        return out(skills.map((g) => `${g.group.toUpperCase()}\n  ${g.items.map((i) => i.name).join(' · ')}`).join('\n'));
      case 'whatsapp':
      case 'contact':
        return out(`WhatsApp: ${site.whatsappDisplay}\nEmail: ${site.email}\nor type "goto contact"`);
      case 'audio':
      case 'music':
        studioAudio.toggle().then((on) => out(on ? '♫ ambient studio soundscape: ON' : '■ ambient studio soundscape: OFF'));
        return;
      case 'goto':
        if (!['work', 'about', 'blog', 'contact'].includes(args[0])) return out('usage: goto work|about|blog|contact');
        onClose();
        return goTo(args[0]);
      case 'clear':
        return setLines([]);
      case 'exit':
        return onClose();
      case 'sudo':
        if (args.join(' ').includes('hire'))
          return (
            out('✔ permission granted. welcome to Harborfold Studio.\n→ redirecting you to start your project…'),
            setTimeout(() => (onClose(), goTo('contact')), 1200)
          );
        return out('nice try. (hint: sudo hire harborfold)');
      case 'ls':
        return out('work/  studio.txt  blog/  whatsapp.sh  secrets/');
      default:
        return out(`command not found: ${c}. type "help".`);
    }
  };

  return (
    <motion.div
      className="term"
      role="dialog"
      aria-label="Harborfold Studio Terminal"
      initial={{ y: 30, opacity: 0, scale: 0.97 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 20, opacity: 0, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      data-lenis-prevent
    >
      <div className="term-bar">
        <div className="lights">
          <i />
          <i />
          <i />
        </div>
        <span>guest@harborfold.studio: ~</span>
        <button onClick={onClose} aria-label="Close terminal">
          ✕
        </button>
      </div>
      <div className="term-body" ref={bodyRef}>
        {lines.map((l, i) =>
          l.kind === 'in' ? (
            <div className="in" key={i}>
              <b>$</b> {l.text}
            </div>
          ) : (
            <div className="out" key={i}>
              {l.text}
            </div>
          ),
        )}
      </div>
      <form
        className="term-form"
        onSubmit={(e) => {
          e.preventDefault();
          exec(value);
          setValue('');
          setHi(-1);
        }}
      >
        <b>$</b>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="Terminal input"
          spellCheck={false}
          autoComplete="off"
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' && hist.length) {
              e.preventDefault();
              const n = Math.min(hist.length - 1, hi + 1);
              setHi(n);
              setValue(hist[n]);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              const n = hi - 1;
              setHi(n);
              setValue(n >= 0 ? hist[n] : '');
            }
          }}
        />
      </form>
    </motion.div>
  );
}
