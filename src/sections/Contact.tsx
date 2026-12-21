import { useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { site } from '../data/site';
import { useMagnetic } from '../lib/hooks';
import { SectionHead } from '../components/ui';

const TYPES = ['Portfolio / Marketing', 'Full-Stack Web App', 'E-Commerce', 'Redesign / Speed-up'];
const BUDGETS = ['< $1k', '$1k – $3k', '$3k – $8k', '$8k+'];

function MagneticSocial({ label, href }: { label: string; href: string }) {
  const ref = useMagnetic<HTMLAnchorElement>(0.25);
  return (
    <a ref={ref} href={href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" data-cursor="hover">
      {label} ↗
    </a>
  );
}

export default function Contact() {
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

  // Giant kinetic CTA leans subtly toward the cursor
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
        // Mailto fallback when no Web3Forms access key is configured yet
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
      className="section"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        tiltX.set(nx * 18);
        tiltY.set(ny * 10);
      }}
      onPointerLeave={() => {
        tiltX.set(0);
        tiltY.set(0);
      }}
    >
      <div className="container">
        <SectionHead label="INIT_CONVERSATION" index={8} />

        <motion.h2 className="contact-big" style={{ x: sx, y: sy }}>
          <span>Let&apos;s craft</span>
          <span>
            <em>something</em> bold.
          </span>
        </motion.h2>

        <div className="contact-grid">
          <div className="contact-info">
            <div>
              <div className="mono muted" style={{ marginBottom: '0.5rem' }}>
                [ DIRECT_WHATSAPP ]
              </div>
              <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="contact-email" data-cursor="hover">
                {site.whatsappDisplay}
              </a>
            </div>

            <div>
              <div className="mono muted" style={{ marginBottom: '0.5rem' }}>
                [ DIRECT_EMAIL ]
              </div>
              <a href={`mailto:${site.email}`} className="contact-email" data-cursor="hover">
                {site.email}
              </a>
              <div style={{ marginTop: '0.8rem' }}>
                <button className="mono signal" onClick={copyEmail} data-cursor="hover">
                  {copied ? '✔ COPIED TO CLIPBOARD' : '[ COPY EMAIL ]'}
                </button>
              </div>
            </div>

            <div>
              <div className="mono muted" style={{ marginBottom: '0.8rem' }}>
                [ SOCIAL_LINKS ]
              </div>
              <div className="socials">
                {site.socials.map((s) => (
                  <MagneticSocial key={s.label} label={s.label} href={s.href} />
                ))}
              </div>
            </div>

            <p className="muted" style={{ maxWidth: '28rem' }}>
              Have a business website, online store, or 3D redesign in mind? Fill out the quick 4-step brief or message us on WhatsApp — our team replies within 24 hours.
            </p>
          </div>

          {/* 4-step inline contact widget (Zac-inspired) */}
          <div className="hud form">
            <span className="hud-label mono" style={{ paddingLeft: 0 }}>
              [ PROJECT_BRIEF / 0{step + 1} OF 04 ]
            </span>

            <div className="form-steps" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} className={i <= step ? 'on' : ''} />
              ))}
            </div>

            {sent ? (
              <div className="form-done">
                <h3>
                  Message <span className="signal">ready.</span>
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
                    <span className="mono muted">STEP 1/4</span>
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
          </div>
        </div>
      </div>
    </section>
  );
}
