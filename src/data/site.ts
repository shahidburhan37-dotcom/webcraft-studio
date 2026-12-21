// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE — all WebCraft Studio company info lives here.
//  Anything marked TODO is a placeholder you can customize anytime.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'WebCraft',
  fullName: 'WebCraft Studio',
  monogram: 'WC',
  role: 'Creative Web & 3D Digital Agency',
  tagline: 'We craft websites that feel alive.',
  bio: 'WebCraft Studio is a web design and full-stack engineering agency based in Lahore, Pakistan. We build fast, conversion-focused business websites, e-commerce storefronts, and immersive 3D digital experiences that help brands stand out and win clients.',
  location: 'Lahore, Pakistan',
  timezone: 'Asia/Karachi',
  timezoneLabel: 'PKT',
  coords: '31.52° N, 74.35° E',
  email: 'hello@webcraftstudio.pk', // TODO: update with your company email
  whatsappDisplay: '0348 726 2032',
  whatsappNumber: '923487262032',
  whatsappHref:
    'https://wa.me/923487262032?text=Hi%20WebCraft%20Studio!%20I%20saw%20your%20website%20and%20want%20to%20get%20a%20website%20built.',
  available: true,
  currentlyBuilding: 'Custom 3D brand sites & high-converting storefronts for Q1 clients',
  // Get a free key at https://web3forms.com — leave empty to fall back to mailto:
  web3formsKey: '',
  socials: [
    { label: 'WhatsApp', href: 'https://wa.me/923487262032' },
    { label: 'Instagram', href: 'https://instagram.com/' }, // TODO
    { label: 'LinkedIn', href: 'https://linkedin.com/' }, // TODO
    { label: 'GitHub', href: 'https://github.com/' }, // TODO
  ],
  stats: [
    { value: 25, suffix: '+', label: 'Websites launched' },
    { value: 100, suffix: '%', label: 'Client satisfaction' },
    { value: 98, suffix: '+', label: 'Avg. Lighthouse' },
    { value: 24, suffix: 'h', label: 'Reply time' },
  ],
};

export const skills: { group: string; items: { name: string; years: string }[] }[] = [
  {
    group: 'Web & 3D Experience',
    items: [
      { name: 'Custom Business Websites', years: 'CORE' },
      { name: 'React / Next.js Apps', years: 'CORE' },
      { name: 'Interactive Three.js / WebGL', years: '3D' },
      { name: 'Framer Motion & Storytelling', years: 'UX' },
      { name: 'Mobile-First Responsive UI', years: '100%' },
    ],
  },
  {
    group: 'E-Commerce & Backend',
    items: [
      { name: 'Online Stores & Checkout', years: 'SHOP' },
      { name: 'Node.js / API Architecture', years: 'API' },
      { name: 'WhatsApp & Lead Funnels', years: 'CRO' },
      { name: 'CMS & Admin Dashboards', years: 'CMS' },
      { name: 'MongoDB / Supabase', years: 'DATA' },
    ],
  },
  {
    group: 'Design & Growth',
    items: [
      { name: 'UI / UX Brand Systems', years: 'FIGMA' },
      { name: 'Technical & Local SEO', years: 'RANK' },
      { name: 'Speed & Core Web Vitals', years: '98+' },
      { name: 'Domain, Hosting & Launch', years: 'OPS' },
      { name: 'Ongoing Care & Support', years: '24/7' },
    ],
  },
];

export const marquee = [
  'WEBCRAFT STUDIO',
  'CUSTOM WEBSITES',
  '3D EXPERIENCES',
  'E-COMMERCE',
  'NEXT.JS',
  'THREE.JS',
  'UI/UX DESIGN',
  'SEO & SPEED',
  'BRANDING',
];

export const experience = [
  {
    date: 'PHASE 01',
    role: 'Discovery & Strategy',
    company: 'Day 1–2',
    note: 'We learn your business, audience, and goals — then map out site structure, messaging, and conversion funnels.',
  },
  {
    date: 'PHASE 02',
    role: 'Visual Design & 3D Direction',
    company: 'Day 3–5',
    note: 'Custom brand-matched UI, responsive layouts, and motion concepts tailored specifically to your industry.',
  },
  {
    date: 'PHASE 03',
    role: 'Full-Stack Engineering',
    company: 'Week 2',
    note: 'Clean React / Next.js development, smooth animations, WhatsApp & quote forms, and Lighthouse speed optimization.',
  },
  {
    date: 'PHASE 04',
    role: 'Launch, SEO & Support',
    company: 'Go Live',
    note: 'Domain setup, SSL, Google indexing, mobile testing, and ongoing support as your business grows.',
  },
];

export const testimonials = [
  {
    quote: 'WebCraft Studio turned our brand into a luxury digital storefront that customers immediately trust. Fast, sharp, and effortless to work with.',
    name: 'NutraNoir Team',
    role: 'Artisanal Chocolate Brand',
  },
  {
    quote: 'Our new corporate site brought in consistent WhatsApp and quote inquiries within weeks. Clean design and rock-solid performance.',
    name: 'Pak Aluminium & Steel',
    role: 'Fabrication & Architectural Systems',
  },
  {
    quote: 'They captured the craftsmanship of our wrought iron work beautifully. Every visitor on mobile and desktop compliments the website.',
    name: 'Mian Steel Arts',
    role: 'Lahore Ironwork Specialists',
  },
  {
    quote: 'Clear communication, fast turnaround, and an end result that looks far more expensive than agencies charging 5× more.',
    name: 'Verified Client',
    role: 'E-Commerce Founder',
  },
];
