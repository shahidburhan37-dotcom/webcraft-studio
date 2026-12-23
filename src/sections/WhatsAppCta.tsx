import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { site } from '../data/site';
import { useMagnetic, useReducedMotion } from '../lib/hooks';
import { Reveal } from '../components/ui';
import { WhatsAppIcon } from '../components/WhatsAppFloat';
import Tilt3D from '../components/Tilt3D';

/** Section 5: Solid 3D Extruded WhatsApp Poster Block (Zero Gradients!) + Circular Iris Burst */
export default function WhatsAppCta() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const waBtnRef = useMagnetic<HTMLAnchorElement>(0.22);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'start 32%'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 105, damping: 24, mass: 0.35 });
  const clipPath = useTransform(smooth, [0, 1], ['circle(16% at 50% 50%)', 'circle(100% at 50% 50%)']);
  const innerScale = useTransform(smooth, [0, 1], [0.85, 1]);

  const { scrollYProgress: fullPass } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  });
  const watermarkX = useTransform(fullPass, [0, 1], ['-10%', '10%']);

  const copy = () => {
    navigator.clipboard?.writeText('+923254313870');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div ref={wrapRef} style={{ background: '#050608' }}>
      <motion.section
        id="hire"
        className="sec-wa-ribbon"
        style={reduced ? undefined : { clipPath, willChange: 'clip-path' }}
      >
        <motion.div className="wa-watermark" style={reduced ? undefined : { x: watermarkX }} aria-hidden="true">
          {site.whatsappDisplay}
        </motion.div>

        <div className="container">
          <motion.div style={reduced ? undefined : { scale: innerScale, willChange: 'transform' }}>
            <Tilt3D className="wa-slab-3d" maxTilt={6}>
              <div className="wa-ribbon-inner pop-z">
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
                    {copied ? '✔ Copied +92 325 4313870' : 'Copy Number'}
                  </button>
                </div>
              </div>
            </Tilt3D>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}
