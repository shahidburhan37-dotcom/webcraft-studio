import { lazy, Suspense, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { marquee, site } from '../data/site';
import { studioAudio } from '../lib/audio';
import { Reveal } from '../components/ui';
import type { SpecimenMaterial } from '../components/three/MaterialBenchCanvas';
import { ArrowRightIcon, CheckIcon, MonitorIcon, PhoneIcon, WhatsAppIcon } from '../components/Icons';

const MaterialBenchCanvas = lazy(() => import('../components/three/MaterialBenchCanvas'));

type ActId = 'web' | 'commerce' | 'three';

/* ── Act I: Live Multi-Industry Web Architecture Simulator ── */
const INDUSTRIES = [
  {
    id: 'clinic',
    label: 'Aesthetic Clinic',
    brand: 'Aurelia Skin Clinic',
    city: 'Gulberg, Lahore',
    headline: 'Dermatology shaped around calm precision.',
    sub: 'Same-day consultation booking, verified specialist profiles, and clear treatment guides.',
    cta: 'Book Appointment',
    metrics: ['Mobile booking in 2 taps', 'Local SEO ready', 'WhatsApp reception desk'],
    surface: '#111216',
  },
  {
    id: 'restaurant',
    label: 'Fine Dining',
    brand: 'Saffron & Ember',
    city: 'DHA Phase 5',
    headline: 'Wood-fired seasonal plates, reserved in seconds.',
    sub: 'Interactive evening menu, private dining inquiry, and instant table reservations without commission apps.',
    cta: 'Reserve a Table',
    metrics: ['Zero-PDF mobile menu', 'Direct WhatsApp tables', 'Sub-second photography'],
    surface: '#151210',
  },
  {
    id: 'realestate',
    label: 'Real Estate',
    brand: 'Veridian Estates',
    city: 'Lahore & Islamabad',
    headline: 'Architectural residences presented with clarity.',
    sub: 'Interactive floorplans, neighborhood guides, and qualified investor call scheduling.',
    cta: 'Request Floorplan',
    metrics: ['Filterable listings', 'Direct agent WhatsApp', 'Fast image galleries'],
    surface: '#101412',
  },
  {
    id: 'startup',
    label: 'SaaS & Tech',
    brand: 'RelayOps Cloud',
    city: 'Global Remote',
    headline: 'Ship reliability without operational noise.',
    sub: 'Interactive product narrative, clear pricing architecture, and instant demo booking.',
    cta: 'Start Free Trial',
    metrics: ['React & TypeScript', 'WCAG AA contrast', 'Clean conversion hierarchy'],
    surface: '#0e1015',
  },
] as const;

function WebDesignAct() {
  const [indIdx, setIndIdx] = useState(0);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const item = INDUSTRIES[indIdx];

  return (
    <div className="atelier-split">
      <div className="atelier-narrative">
        <h3>Websites tailored to how your customers actually decide.</h3>
        <p>
          We build any category of modern website — clinics, restaurants, real estate firms, shops, corporate brands,
          and startups. Switch industries and screen widths to inspect how layout hierarchy, readability, and direct
          inquiry paths adapt without losing speed.
        </p>

        <div className="atelier-control-block">
          <span className="mono atelier-label">Test a Business Category</span>
          <div className="atelier-pills" role="tablist" aria-label="Business website categories">
            {INDUSTRIES.map((ind, i) => (
              <button
                key={ind.id}
                type="button"
                role="tab"
                aria-selected={i === indIdx}
                className={`atelier-pill ${i === indIdx ? 'is-on' : ''}`}
                onClick={() => {
                  studioAudio.playTick();
                  setIndIdx(i);
                }}
              >
                {ind.label}
              </button>
            ))}
          </div>
        </div>

        <div className="atelier-control-block">
          <span className="mono atelier-label">Inspect Responsive Viewport</span>
          <div className="atelier-toggle-group">
            <button
              type="button"
              className={`atelier-pill ${viewport === 'desktop' ? 'is-on' : ''}`}
              onClick={() => {
                studioAudio.playTick();
                setViewport('desktop');
              }}
              aria-pressed={viewport === 'desktop'}
            >
              <MonitorIcon size={14} />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              className={`atelier-pill ${viewport === 'mobile' ? 'is-on' : ''}`}
              onClick={() => {
                studioAudio.playTick();
                setViewport('mobile');
              }}
              aria-pressed={viewport === 'mobile'}
            >
              <PhoneIcon size={14} />
              <span>Mobile</span>
            </button>
          </div>
        </div>
      </div>

      <div className="atelier-instrument">
        <div className="instrument-caption mono">
          <span>Interactive Layout Prototype</span>
          <span>{viewport === 'desktop' ? '1440px Grid' : '390px Mobile'}</span>
        </div>

        <div className={`web-sim-stage ${viewport === 'mobile' ? 'is-mobile' : ''}`}>
          <div className="web-sim-shell" style={{ background: item.surface }}>
            <div className="web-sim-nav">
              <strong className="web-sim-brand">{item.brand}</strong>
              <span className="mono" style={{ color: '#b4b8c2', fontSize: '0.68rem' }}>
                {item.city}
              </span>
            </div>

            <div className="web-sim-body">
              <h4 className="web-sim-headline">{item.headline}</h4>
              <p className="web-sim-sub">{item.sub}</p>

              <div className="web-sim-cta-row">
                <span className="web-sim-cta">
                  {item.cta}
                  <ArrowRightIcon size={13} />
                </span>
              </div>

              <ul className="web-sim-features">
                {item.metrics.map((m) => (
                  <li key={m}>
                    <CheckIcon size={13} />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Act II: Interactive Luxury E-Commerce Micro-Storefront ── */
const SKUS = [
  { id: 'dark', name: '75% Obsidian Cacao', note: 'Single-origin dark bar · 100g', price: 1850, swatch: '#1c1816' },
  { id: 'cardamom', name: 'Saffron & Cardamom', note: 'Slow-tempered spice bar · 100g', price: 2100, swatch: '#5e4422' },
  { id: 'reserve', name: 'Champagne Gold Box', note: 'Curated 6-piece tasting edition', price: 6400, swatch: '#c9942a' },
] as const;

function EcommerceAct() {
  const [skuIdx, setSkuIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [bagCount, setBagCount] = useState(0);
  const [bagTotal, setBagTotal] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const sku = SKUS[skuIdx];

  const handleAdd = () => {
    studioAudio.playTick();
    setBagCount((c) => c + qty);
    setBagTotal((t) => t + sku.price * qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="atelier-split">
      <div className="atelier-narrative">
        <h3>Storefronts engineered to remove checkout friction.</h3>
        <p>
          Great online stores make product storytelling effortless and ordering instantaneous. Try selecting an edition,
          adjusting quantity, and adding to the bag — the same tactile speed we build for retail brands and
          WhatsApp-connected storefronts.
        </p>

        <dl className="atelier-spec-list">
          <div>
            <dt className="mono">Variant Switching</dt>
            <dd>Zero page reload, instant price &amp; inventory state</dd>
          </div>
          <div>
            <dt className="mono">Checkout Options</dt>
            <dd>Card payments, Cash on Delivery, or 1-tap WhatsApp order</dd>
          </div>
          <div>
            <dt className="mono">Mobile Ergonomics</dt>
            <dd>44px+ tap targets designed for thumb-driven shopping</dd>
          </div>
        </dl>
      </div>

      <div className="atelier-instrument">
        <div className="instrument-caption mono">
          <span>Interactive Storefront Demo</span>
          <span>
            Bag: {bagCount} {bagCount === 1 ? 'item' : 'items'}
            {bagTotal > 0 ? ` · PKR ${bagTotal.toLocaleString()}` : ''}
          </span>
        </div>

        <div className="ecom-demo-card">
          <div className="ecom-demo-head">
            <div>
              <span className="mono ecom-edition-tag">Artisanal Sample Product</span>
              <h4>{sku.name}</h4>
              <p className="ecom-note">{sku.note}</p>
            </div>
            <div className="ecom-price">
              <span className="mono">PKR</span>
              <strong>{sku.price.toLocaleString()}</strong>
            </div>
          </div>

          <div className="ecom-variants" role="radiogroup" aria-label="Select product edition">
            {SKUS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={i === skuIdx}
                className={`ecom-variant-btn ${i === skuIdx ? 'is-on' : ''}`}
                onClick={() => {
                  studioAudio.playTick();
                  setSkuIdx(i);
                }}
              >
                <span className="ecom-swatch" style={{ background: s.swatch }} aria-hidden="true" />
                <span>{s.name}</span>
              </button>
            ))}
          </div>

          <div className="ecom-actions-row">
            <div className="ecom-qty" aria-label="Quantity selector">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="mono">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(9, q + 1))}
              >
                +
              </button>
            </div>

            <button type="button" className="ecom-add-btn" onClick={handleAdd}>
              {justAdded ? <CheckIcon size={15} /> : null}
              <span>{justAdded ? 'Added to Bag' : `Add to Bag · PKR ${(sku.price * qty).toLocaleString()}`}</span>
            </button>
          </div>

          {bagCount > 0 && (
            <div className="ecom-bag-bar">
              <span className="mono">
                Ready to order {bagCount} item{bagCount > 1 ? 's' : ''} (PKR {bagTotal.toLocaleString()})
              </span>
              <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="ecom-clear-btn mono"
                  onClick={() => {
                    setBagCount(0);
                    setBagTotal(0);
                  }}
                >
                  Reset
                </button>
                <a
                  href={site.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ecom-wa-preview mono"
                >
                  <WhatsAppIcon size={13} />
                  <span>Build Your Store</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Act III: Real-Time 3D Material, Lighting & Fold Bench ── */
function ThreeDAct({ visible }: { visible: boolean }) {
  const [finish, setFinish] = useState<SpecimenMaterial>('obsidian');
  const [foldAngle, setFoldAngle] = useState(34);
  const [lightAzimuth, setLightAzimuth] = useState(42);

  return (
    <div className="atelier-split">
      <div className="atelier-narrative">
        <h3>Interactive 3D built for brand memory — and 60fps.</h3>
        <p>
          When a product or flagship brand needs unmistakable visual presence, we author bespoke Three.js geometry,
          metallic PBR materials, and custom GLSL shaders that pause cleanly when offscreen. Adjust the live specimen
          to test real-time lighting and geometry fold.
        </p>

        <div className="atelier-control-block">
          <span className="mono atelier-label">Material Finish</span>
          <div className="atelier-pills" role="tablist" aria-label="3D material finish">
            {(
              [
                { id: 'obsidian', label: 'Polished Obsidian' },
                { id: 'champagne', label: 'Brushed Champagne' },
                { id: 'wireframe', label: 'Architectural Wire' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={finish === m.id}
                className={`atelier-pill ${finish === m.id ? 'is-on' : ''}`}
                onClick={() => {
                  studioAudio.playTick();
                  setFinish(m.id);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bench-sliders">
          <label className="bench-slider-row">
            <span className="mono">
              Fold Aperture <strong>{foldAngle}°</strong>
            </span>
            <input
              type="range"
              min={8}
              max={78}
              value={foldAngle}
              onChange={(e) => setFoldAngle(Number(e.target.value))}
            />
          </label>

          <label className="bench-slider-row">
            <span className="mono">
              Studio Key Light <strong>{lightAzimuth}°</strong>
            </span>
            <input
              type="range"
              min={0}
              max={360}
              value={lightAzimuth}
              onChange={(e) => setLightAzimuth(Number(e.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="atelier-instrument">
        <div className="instrument-caption mono">
          <span>Live WebGL Specimen · DPR ≤ 1.25</span>
          <span>{finish.toUpperCase()}</span>
        </div>
        <div className="bench-canvas-stage">
          <Suspense fallback={<div className="bench-fallback mono">Initializing 3D specimen…</div>}>
            <MaterialBenchCanvas active={visible} finish={finish} foldAngle={foldAngle} lightAzimuth={lightAzimuth} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: '140px 0px' });
  const [act, setAct] = useState<ActId>('web');

  return (
    <section id="skills" className="atelier-ivory-section" ref={sectionRef} aria-label="Interactive Capabilities Atelier">
      <div className="container">
        <div className="atelier-header">
          <div>
            <span className="mono atelier-eyebrow">02 — INTERACTIVE CAPABILITIES</span>
            <h2 className="sec-title atelier-title" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
              <Reveal>
                Test the craft <em>firsthand.</em>
              </Reveal>
            </h2>
          </div>

          <div className="atelier-tabs" role="tablist" aria-label="Studio capabilities">
            {(
              [
                { id: 'web', label: 'Web & Business' },
                { id: 'commerce', label: 'E-Commerce' },
                { id: 'three', label: '3D & Motion' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={act === tab.id}
                className={`atelier-tab ${act === tab.id ? 'is-on' : ''}`}
                onClick={() => {
                  studioAudio.playTick();
                  setAct(tab.id);
                }}
                data-cursor="hover"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="atelier-stage-body">
          {act === 'web' && <WebDesignAct />}
          {act === 'commerce' && <EcommerceAct />}
          {act === 'three' && <ThreeDAct visible={inView} />}
        </div>
      </div>

      {/* Signature Harborfold kinetic marquee bridging Warm Ivory back into Obsidian */}
      <div className="dual-marquee atelier-marquee-bridge" aria-hidden="true">
        <div className="marquee marquee-clean">
          <div className="marquee-track">
            {[...marquee, ...marquee].map((word, i) => (
              <span key={`a-${word}-${i}`}>
                {word}
                <i>✦</i>
              </span>
            ))}
          </div>
        </div>
        <div className="marquee marquee-clean marquee-rev">
          <div className="marquee-track">
            {[...marquee, ...marquee].reverse().map((word, i) => (
              <span key={`b-${word}-${i}`}>
                {word}
                <i>◆</i>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
