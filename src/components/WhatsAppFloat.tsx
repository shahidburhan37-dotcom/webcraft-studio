import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../data/site';

export function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 13.99c-.25.7-1.44 1.33-1.99 1.41-.51.08-1.15.11-1.85-.12-.43-.14-.98-.32-1.68-.63-2.96-1.28-4.89-4.27-5.04-4.47-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.29.59-.37.79-.37.2 0 .4.01.57.01.18.01.43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.32.02.52-.1.2-.15.32-.29.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.29.39-.25.66-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.13.07.72-.18 1.42Z" />
    </svg>
  );
}

export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(pathname === '/');

  useEffect(() => {
    let heroVisible = false;
    let footerVisible = false;
    const sync = () => setHidden(heroVisible || footerVisible);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target.classList.contains('hero')) heroVisible = entry.isIntersecting;
          if (entry.target.classList.contains('footer')) footerVisible = entry.isIntersecting;
        }
        sync();
      },
      { threshold: 0.05 },
    );

    const attach = () => {
      const hero = document.querySelector('.hero');
      const footer = document.querySelector('.footer');
      if (hero) observer.observe(hero);
      else heroVisible = false;
      if (footer) observer.observe(footer);
      else footerVisible = false;
      sync();
    };

    const timer = window.setTimeout(attach, 120);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [pathname]);

  return (
    <a
      href={site.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      className={`wa-float ${hidden ? 'is-hidden' : ''}`}
      aria-label={`Chat on WhatsApp ${site.whatsappDisplay}`}
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : 0}
      data-cursor="hover"
    >
      <span className="wa-icon">
        <WhatsAppIcon size={18} />
      </span>
      <span className="wa-label">
        <span className="mono wa-top">WHATSAPP</span>
        <strong>{site.whatsappDisplay}</strong>
      </span>
    </a>
  );
}
