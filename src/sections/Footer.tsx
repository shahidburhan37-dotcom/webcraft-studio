import { site } from '../data/site';
import { scrollToTarget } from '../lib/lenis';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <span className="mono muted">
          © {new Date().getFullYear()} {site.fullName.toUpperCase()} — CREATIVE WEB &amp; 3D AGENCY
        </span>
        <span className="mono muted">
          <span className="signal">⌘K</span> COMMANDS · <span className="signal">~</span> TERMINAL
        </span>
        <button className="mono signal" onClick={() => scrollToTarget(0)} data-cursor="hover">
          [ BACK TO TOP ↑ ]
        </button>
      </div>
    </footer>
  );
}
