import { useState } from 'react';
import { motion } from 'motion/react';
import { site } from '../data/site';
import { useMagnetic } from '../lib/hooks';
import { Reveal } from '../components/ui';
import { WhatsAppIcon } from '../components/WhatsAppFloat';

/** Unique Section 5: Full-Bleed Emerald × Gold Spotlight Ribbon with Giant Watermark */
export default function WhatsAppCta() {
  const [copied, setCopied] = useState(false);
  const waBtnRef = useMagnetic<HTMLAnchorElement>(0.22);

  const copy = () => {
    navigator.clipboard?.writeText('03487262032');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="hire" className="sec-wa-ribbon">
      <div className="wa-watermark" aria-hidden="true">
        {site.whatsappDisplay}
      </div>

      <div className="container">
        <motion.div
          className="wa-ribbon-inner"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65 }}
        >
          <span className="mono wa-pill">
            <span className="wa-dot" /> DIRECT WHATSAPP HOTLINE · FAST REPLY
          </span>

          <h2 className="wa-ribbon-title">
            <Reveal>
              Want a website built by <em>WebCraft Studio?</em>
            </Reveal>
          </h2>

          <p className="wa-ribbon-sub">
            Business sites, online stores, or custom 3D brand experiences — message us directly on WhatsApp for a free consultation, estimate, and launch timeline.
          </p>

          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="wa-ribbon-num" data-cursor="hover">
            {site.whatsappDisplay}
          </a>

          <div className="wa-actions" style={{ justifyContent: 'center' }}>
            <a
              ref={waBtnRef}
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn wa-btn"
              data-cursor="hover"
            >
              <WhatsAppIcon size={18} /> Chat on WhatsApp Now →
            </a>
            <button type="button" className="btn btn-ghost" onClick={copy} data-cursor="hover">
              {copied ? '✔ Copied 03487262032' : 'Copy Number'}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
