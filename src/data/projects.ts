// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE — your websites.
//  After adding/changing URLs run:  npm run shots
//  Screenshots & videos are saved to public/projects/<slug>* automatically.
// ─────────────────────────────────────────────────────────────
import shots from './shots.json';

export interface Project {
  slug: string;
  title: string;
  url: string;
  repo?: string;
  summary: string;
  outcome?: string;
  body?: string;
  role: string;
  tech: string[];
  year: number;
  /** non-blank timestamp (seconds) where the recorded walkthrough begins */
  videoStart?: number;
  /** fallback accent used for generated placeholder art */
  hue?: number;
}

const raw: Project[] = [
  {
    slug: 'nutranoir',
    title: 'NutraNoir',
    url: 'https://nutranoir.vercel.app/',
    summary: 'Luxury artisanal, plant-based functional chocolate storefront with immersive packaging storytelling.',
    outcome: 'Interactive 360° packaging tour & luxury storefront experience',
    body: 'Designed and built a rich dark-luxury web experience for NutraNoir — featuring a custom intro sequence, 360° packaging showcase ("Our Packaging In Every Angle"), ingredient storytelling, and a streamlined shop flow deployed on Vercel.',
    role: 'Design & Development',
    tech: ['Next.js', 'React', 'Tailwind CSS', 'Motion'],
    year: 2026,
    videoStart: 1.8,
    hue: 38,
  },
  {
    slug: 'pak-aluminum',
    title: 'Pak Aluminium & Steel',
    url: 'https://pakaluminum.com/',
    summary: 'Precision aluminium & steel fabrication website for windows, railings, doors, and custom architectural builds.',
    outcome: 'Direct WhatsApp & quote funnel showcasing 500+ completed builds',
    body: 'Built the official corporate website for Pak Aluminium & Steel in Pakistan — highlighting 10+ years of expertise and 500+ completed projects with product categories, fabrication process walkthroughs, WhatsApp lead capture, and quote request funnels.',
    role: 'Full-Stack Web Development',
    tech: ['React', 'Tailwind CSS', 'SEO', 'WhatsApp API'],
    year: 2025,
    videoStart: 2.9,
    hue: 152,
  },
  {
    slug: 'mian-steel-arts',
    title: 'Mian Steel Arts',
    url: 'https://miansteelarts.vercel.app/',
    summary: 'Handcrafted wrought iron gates, doors, railings & architectural ironwork showcase in Lahore.',
    outcome: 'Mobile-first visual catalog with instant WhatsApp inquiry paths',
    body: 'Created a high-impact visual showcase for Mian Steel Arts in Lahore — spotlighting bespoke residential and commercial wrought iron gates, project galleries, client reviews, and instant WhatsApp & quote conversion paths.',
    role: 'Design & Development',
    tech: ['React', 'Tailwind CSS', 'Motion', 'Vercel'],
    year: 2026,
    videoStart: 1.5,
    hue: 162,
  },
];

type ShotMap = Record<string, { image?: boolean; video?: boolean }>;
const manifest = shots as ShotMap;

export const projects = raw.map((p) => {
  const entry = manifest[p.slug];
  return {
    ...p,
    image: entry?.image ? `/projects/${p.slug}.jpg` : undefined,
    imageFull: entry?.image ? `/projects/${p.slug}-full.jpg` : undefined,
    imageMobile: entry?.image ? `/projects/${p.slug}-mobile.jpg` : undefined,
    video: entry?.video ? `/projects/${p.slug}.webm` : undefined,
  };
});

export type ProjectWithImages = (typeof projects)[number];
