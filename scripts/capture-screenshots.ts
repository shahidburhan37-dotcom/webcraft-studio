import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, type Page } from 'playwright';
import { projects } from '../src/data/projects';

const OUT_DIR = path.resolve('public/projects');
const TMP_VIDEO_DIR = path.resolve('public/projects/_tmp_vid');
const SHOTS_MANIFEST = path.resolve('src/data/shots.json');

const COOKIE_SELECTORS = [
  'button:has-text("SKIP")',
  'button:has-text("Skip")',
  'button:has-text("Enter")',
  'button:has-text("Accept all")',
  'button:has-text("Accept All")',
  'button:has-text("Accept")',
  'button:has-text("I agree")',
  'button:has-text("Got it")',
  '[id*="cookie"] button',
  '[class*="cookie"] button',
];

async function dismissBanners(page: Page) {
  for (const sel of COOKIE_SELECTORS) {
    try {
      const btn = page.locator(sel).first();
      if (await btn.isVisible({ timeout: 500 })) {
        await btn.click({ timeout: 1000 });
        await page.waitForTimeout(900);
      }
    } catch {
      // ignore missing/unclickable banners
    }
  }
}

async function smoothScrollTour(page: Page) {
  const maxScroll = await page.evaluate(() =>
    Math.min(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), 4200),
  );
  if (maxScroll < 120) {
    await page.waitForTimeout(2500);
    return;
  }

  // Smooth cinematic scroll down in small steps (~5.5 seconds total)
  const steps = 65;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(eased * maxScroll));
    await page.waitForTimeout(75);
  }
  await page.waitForTimeout(700);
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(TMP_VIDEO_DIR, { recursive: true });

  const onlyArg = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1];
  const targets = onlyArg ? projects.filter((p) => p.slug === onlyArg) : projects;

  console.log(`Capturing screenshots + showcase videos for ${targets.length} project(s)…`);
  const browser = await chromium.launch();
  let manifest: Record<string, { image?: boolean; video?: boolean }> = {};
  try {
    manifest = JSON.parse(await fs.readFile(SHOTS_MANIFEST, 'utf8'));
  } catch {
    manifest = {};
  }

  for (const p of targets) {
    console.log(`\n→ ${p.title} (${p.url})`);
    let hasImage = false;
    let hasVideo = false;

    // 1. Desktop + full + mobile screenshots + metadata inspection
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();

    try {
      await page.goto(p.url, { waitUntil: 'networkidle', timeout: 45000 }).catch(async () => {
        await page.goto(p.url, { waitUntil: 'load', timeout: 45000 });
      });
      await page.waitForTimeout(1800);
      await dismissBanners(page);

      const meta = await page.evaluate(() => ({
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        h1: document.querySelector('h1')?.textContent?.trim().replace(/\s+/g, ' ') || '',
        h2s: Array.from(document.querySelectorAll('h2'))
          .slice(0, 4)
          .map((e) => e.textContent?.trim().replace(/\s+/g, ' '))
          .filter(Boolean),
      }));
      console.log(`  META: title="${meta.title}" | h1="${meta.h1}" | desc="${meta.desc}"`);
      if (meta.h2s.length) console.log(`  H2s: ${meta.h2s.join(' | ')}`);

      // Desktop above-the-fold thumbnail (1440x900)
      await page.screenshot({
        path: path.join(OUT_DIR, `${p.slug}.jpg`),
        type: 'jpeg',
        quality: 88,
      });

      // Trigger any scroll-reveal animations then scroll back up for full-page shot
      const fullHeight = await page.evaluate(() => Math.min(document.documentElement.scrollHeight, 5400));
      for (let y = 0; y <= fullHeight; y += 600) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(160);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);

      await page.screenshot({
        path: path.join(OUT_DIR, `${p.slug}-full.jpg`),
        type: 'jpeg',
        quality: 82,
        clip: { x: 0, y: 0, width: 1440, height: Math.max(900, fullHeight) },
      });

      // Mobile viewport screenshot (390x844)
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(800);
      await page.screenshot({
        path: path.join(OUT_DIR, `${p.slug}-mobile.jpg`),
        type: 'jpeg',
        quality: 86,
      });

      hasImage = true;
      console.log(`  ✔ saved ${p.slug}.jpg, ${p.slug}-full.jpg, ${p.slug}-mobile.jpg`);
    } catch (err) {
      console.warn(`  ✖ screenshot failed for ${p.slug}: ${err instanceof Error ? err.message : err}`);
    } finally {
      await ctx.close();
    }

    // 2. Smooth auto-scrolling WebM video recording (1280x800)
    if (hasImage) {
      const vCtx = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        recordVideo: { dir: TMP_VIDEO_DIR, size: { width: 1280, height: 800 } },
      });
      const vPage = await vCtx.newPage();
      try {
        await vPage.goto(p.url, { waitUntil: 'networkidle', timeout: 45000 }).catch(async () => {
          await vPage.goto(p.url, { waitUntil: 'load', timeout: 45000 });
        });
        await vPage.waitForTimeout(1200);
        await dismissBanners(vPage);
        await smoothScrollTour(vPage);

        const video = vPage.video();
        await vCtx.close();
        if (video) {
          const rawPath = await video.path();
          const finalPath = path.join(OUT_DIR, `${p.slug}.webm`);
          await fs.copyFile(rawPath, finalPath);
          await fs.unlink(rawPath).catch(() => {});
          hasVideo = true;
          console.log(`  ✔ saved ${p.slug}.webm (live scroll tour)`);
        }
      } catch (err) {
        await vCtx.close().catch(() => {});
        console.warn(`  ✖ video failed for ${p.slug}: ${err instanceof Error ? err.message : err}`);
      }
    }

    manifest[p.slug] = { image: hasImage, video: hasVideo };
  }

  await browser.close();
  await fs.rm(TMP_VIDEO_DIR, { recursive: true, force: true }).catch(() => {});
  await fs.writeFile(SHOTS_MANIFEST, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`\nDone! Manifest updated: src/data/shots.json`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
