import { lazy, Suspense, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { site } from '../data/site';
import { useIsMobile, useMagnetic, useReducedMotion } from '../lib/hooks';

const ContactGlobe3D = lazy(() => import('../components/three/ContactGlobe3D'));

const TYPES = ['Business Website', 'E-Commerce Store', '3D Brand Experience', 'Redesign / Speed-up'];
const BUDGETS = ['< $500', '$500 – $1.5k', '$1.5k – $4k', '$4k+'];

function MagneticSocial({ label, href }: { label: string; href: string }) {
  const ref = useMagnetic<HTMLAnchorElement>(0.25);
  return (
    <a ref={ref} href={href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" data-cursor="hover">
      {label} ↗
    </a>
  );
}

/** Section 9: Deep Solid Obsidian Concierge + Interactive 3D Dotted Globe + 3D Pop-Up Brief */
export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const globeVisible = useInView(sectionRef, { margin: '200px 0px' });
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const skipShift = reduced || isMobile;
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState(TYPES[0]);
  const [budget, setBudget] = useState(BUDGETS[1]);
  const [message, setMessage] = useState('');
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 95%', 'start 55%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  const line1X = useTransform(smooth, [0, 1], [-45, 0]);
  const line2X = useTransform(smooth, [0, 1], [45, 0]);
  const cardRotateX = useTransform(smooth, [0, 1], [10, 0]);
  const cardY = useTransform(smooth, [0, 1], [40, 0]);
  const cardScale = useTransform(smooth, [0, 1], [0.95, 1]);
  const cardOpacity = useTransform(smooth, [0, 1], [0.55, 1]);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const sx = useSpring(tiltX, { stiffness: 120, damping: 20 });
  const sy = useSpring(tiltY, { stiffness: 120, damping: 20 });

  const next = () => {
    setErr('');
    if (step === 0) {
      if (!name.trim()) return setErr('Please enter your name.');
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr('Please enter a valid email.');
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const submit = async () => {
    setErr('');
    if (!message.trim()) return setErr('Tell us a little about what you are building.');
    setSending(true);
    try {
      if (site.web3formsKey) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: site.web3formsKey,
            subject: `WebCraft Studio inquiry from ${name} (${projectType})`,
            name,
            email,
            project_type: projectType,
            budget,
            message,
          }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Submission failed');
        setSent(true);
      } else {
        const subject = encodeURIComponent(`WebCraft Studio Inquiry: ${projectType} (${budget})`);
        const body = encodeURIComponent(`Hi ${site.fullName},\n\nName: ${name}\nEmail: ${email}\nType: ${projectType}\nBudget: ${budget}\n\n${message}`);
        window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
        setSent(true);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Something went wrong. Please message us on WhatsApp or email directly.');
    } finally {
      setSending(false);
    }
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(site.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="sec-contact"
      style={{ overflow: 'hidden' }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        tiltX.set(nx * 14);
        tiltY.set(ny * 8);
      }}
      onPointerLeave={() => {
        tiltX.set(0);
        tiltY.set(0);
      }}
    >
      <div className="container">
        <span className="mono signal">07 — START A PROJECT</span>

        <motion.h2 className="contact-big" style={skipShift ? { marginTop: '0.8rem' } : { x: sx, y: sy, marginTop: '0.8rem' }}>
          <motion.span style={skipShift ? undefined : { x: line1X, willChange: 'transform' }}>Let&apos;s craft</motion.span>
          <motion.span style={skipShift ? undefined : { x: line2X, willChange: 'transform' }}>
            <em>something</em> bold.
          </motion.span>
        </motion.h2>

        <div className="contact-grid" style={{ perspective: '1200px' }}>
          <div className="contact-info">
            {/* Interactive 3D Dotted Studio Globe */}
            <Suspense fallback={<div className="globe-box" />}>
              <ContactGlobe3D active={globeVisible} />
            </Suspense>

            <div className="contact-direct">
              <div>
                <div className="mono muted" style={{ marginBottom: '0.35rem' }}>
                  WHATSAPP HOTLINE
                </div>
                <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="contact-email" data-cursor="hover">
                  {site.whatsappDisplay}
                </a>
              </div>

              <div>
                <div className="mono muted" style={{ marginBottom: '0.35rem' }}>
                  STUDIO EMAIL
                </div>
                <a href={`mailto:${site.email}`} className="contact-email" data-cursor="hover">
                  {site.email}
                </a>
                <div style={{ marginTop: '0.6rem' }}>
                  <button className="mono signal" onClick={copyEmail} data-cursor="hover">
                    {copied ? '✔ COPIED TO CLIPBOARD' : 'COPY EMAIL →'}
                  </button>
                </div>
              </div>
            </div>

            <div className="socials">
              {site.socials.map((s) => (
                <MagneticSocial key={s.label} label={s.label} href={s.href} />
              ))}
            </div>
          </div>

          <motion.div
            className="concierge-card"
            style={
              reduced
                ? undefined
                : {
                    rotateX: cardRotateX,
                    y: cardY,
                    scale: cardScale,
                    opacity: cardOpacity,
                    transformOrigin: 'center bottom',
                    willChange: 'transform, opacity',
                  }
            }
          >
            <div className="concierge-top mono">
              <span className="signal">PROJECT BRIEF</span>
              <span className="muted">STEP 0{step + 1} / 04</span>
            </div>

            <div className="form-steps" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} className={i <= step ? 'on' : ''} />
              ))}
            </div>

            {sent ? (
              <div className="form-done">
                <h3>
                  Brief <span className="signal">ready.</span>
                </h3>
                <p className="muted" style={{ marginBottom: '1.5rem' }}>
                  {site.web3formsKey
                    ? `Thanks ${name}! Our team received your brief and will get back to you shortly.`
                    : `Thanks ${name}! Your email client should have opened with the pre-filled brief. You can also message us directly on WhatsApp at ${site.whatsappDisplay}.`}
                </p>
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    setSent(false);
                    setStep(0);
                    setMessage('');
                  }}
                >
                  Send another
                </button>
              </div>
            ) : (
              <form
                className="form"
                style={{ padding: 0 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (step < 3) next();
                  else submit();
                }}
              >
                <AnimatePresence mode="wait">
                  {step === 0 && (
                    <motion.div key="s0" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                      <label htmlFor="c-name">Who are we speaking with?</label>
                      <input id="c-name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                      <input
                        id="c-email"
                        type="email"
                        placeholder="you@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        style={{ marginTop: '1rem' }}
                      />
                    </motion.div>
                  )}

                  {step === 1 && (
                    <motion.div key="s1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                      <label>What are we building?</label>
                      <div className="opts">
                        {TYPES.map((t) => (
                          <button type="button" key={t} className={`opt ${projectType === t ? 'on' : ''}`} onClick={() => setProjectType(t)}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div key="s2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                      <label>Estimated budget range?</label>
                      <div className="opts">
                        {BUDGETS.map((b) => (
                          <button type="button" key={b} className={`opt ${budget === b ? 'on' : ''}`} onClick={() => setBudget(b)}>
                            {b}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div key="s3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                      <label htmlFor="c-msg">Tell us about your project.</label>
                      <textarea id="c-msg" rows={4} placeholder="Goals, timeline, reference links…" value={message} onChange={(e) => setMessage(e.target.value)} />
                    </motion.div>
                  )}
                </AnimatePresence>

                {err && <div className="form-err">{err}</div>}

                <div className="form-nav">
                  {step > 0 ? (
                    <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
                      ← Back
                    </button>
                  ) : (
                    <span className="mono muted">QUICK BRIEF</span>
                  )}
                  {step < 3 ? (
                    <button type="submit" className="btn btn-signal" data-cursor="hover">
                      Continue →
                    </button>
                  ) : (
                    <button type="submit" className="btn btn-signal" disabled={sending} data-cursor="hover">
                      {sending ? 'Sending…' : 'Send brief →'}
                    </button>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
