# Burhan — 3D Developer Portfolio

Built with **Vite + React + TypeScript + Three.js (`@react-three/fiber`) + Motion + Lenis**.

## Quick start

```bash
npm install
npm run dev
```

## Customizing your content (no components to touch)

1. **Personal info, skills, experience, testimonials, Web3Forms key:** edit `src/data/site.ts`.
2. **Your websites:** edit `src/data/projects.ts` and add each site's `slug`, `title`, `url`, `summary`, `tech`, and `year`.
3. **Blog posts:** add or edit Markdown files in `src/content/blog/*.md`.

## Auto-capturing project screenshots

Once you've added your real website URLs to `src/data/projects.ts`, install Chromium once and run the capture script:

```bash
npx playwright install chromium
npm run shots
```

It saves desktop (`1440×900`), full-page scroll preview, and mobile (`390×844`) screenshots into `public/projects/` and updates `src/data/shots.json` automatically.

## Production build

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
