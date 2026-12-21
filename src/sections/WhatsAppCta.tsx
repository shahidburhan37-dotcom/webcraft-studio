import { useState } from 'react';
import { motion } from 'motion/react';
import { site } from '../data/site';
import { useMagnetic } from '../lib/hooks';
import { Reveal, SectionHead } from '../components/ui';
import { WhatsAppIcon } from '../components/WhatsAppFloat';

export default function WhatsAppCta() {
  const [copied, setCopied] = useState(false);
  const waBtnRef = useMagnetic<HTMLAnchorElement>(0.22);

  const copy = () => {
    navigator.clipboard?.writeText('03487262032');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="hire" className="section">
      <div className="container">
        <SectionHead label="BUILD_WITH_US" index={4} />

        <motion.div
          className="hud wa-banner"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.65 }}
        >
          <div className="wa-banner-left">
            <span className="mono wa-pill">
              <span className="wa-dot" /> DIRECT WHATSAPP · FAST REPLY
            </span>
            <h2>
              <Reveal>
                Want a website built by <em>WebCraft Studio?</em>
              </Reveal>
            </h2>
            <p className="muted">
              Business sites, e-commerce stores, custom portfolios, or high-impact 3D web experiences — message us directly on WhatsApp to get a free quote and timeline.
            </p>
            <div className="wa-perks">
              <span className="chip">Custom Design</span>
              <span className="chip">Mobile &amp; SEO Ready</span>
              <span className="chip">Fast Turnaround</span>
            </div>
          </div>

          <div className="wa-banner-right">
            <div className="mono muted">[ WHATSAPP_HOTLINE ]</div>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="wa-number" data-cursor="hover">
              {site.whatsappDisplay}
            </a>
            <div className="wa-actions">
              <a
                ref={waBtnRef}
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn wa-btn"
                data-cursor="hover"
              >
                <WhatsAppIcon size={18} /> Chat on WhatsApp →
              </a>
              <button type="button" className="btn btn-ghost" onClick={copy} data-cursor="hover">
                {copied ? '✔ Copied 03487262032' : 'Copy Number'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
