# Harborfold Studio — Project Memory & Guidelines

This file is automatically loaded by every Antigravity chat in this workspace so all sessions share the same brand context, architecture, and design rules.

## Brand Identity & Contact
- **Brand Name**: Harborfold Studio (short nav name: `Harborfold`, monogram: `HF`, favicon: `H.`)
- **Tagline**: Creative Web & 3D Digital Agency — *"We craft websites that feel alive."*
- **Positioning Rule (`2026-12-23`)**: Do **not** restrict marketing/bios to `"custom-coded"` only — position Harborfold Studio as building **any kind of modern, high-speed website** (Business Sites, E-Commerce, Shops, Restaurants, Clinics, Real Estate, Startups, Portfolios & 3D experiences) across all channels.
- **Location / Timezone**: Lahore, Pakistan (`Asia/Karachi` / `PKT`)
- **Primary Domain**: `https://harborfold.vercel.app/`
- **Email**: `shahidburhan37@gmail.com`
- **WhatsApp**: `0325 431 3870` (`https://wa.me/923254313870`)
- **Git Repository**: `https://github.com/shahidburhan37-dotcom/webcraft-studio.git` (branch: `main`)
- **Vercel Project**: `webcraft-studio` (`prj_fMPPHoQu7qQRH15savQUGBEShYZO`, auto-deploys on push to `main`)

## Tech Stack
- React 19 + TypeScript + Vite 8 + React Router 7
- Motion (`motion/react`) + Three.js (`@react-three/fiber`, `@react-three/drei`)
- Fonts: `Space Grotesk` (display), `Inter` (body), `JetBrains Mono` (mono/HUD)
- Build command: `npm run build` (`tsc --noEmit && vite build`)

## Design System ("Obsidian Atelier")
Defined in `src/styles/global.css`:
- `--bg`: `#070709` (neutral obsidian)
- `--surface`: `#0f1014` | `--surface-2`: `#181a20`
- `--text`: `#f5f3ef` (warm ivory) | `--muted`: `#b4b8c2` | `--subtle`: `#7c8290`
- `--signal`: `#f2b63d` (luxury amber-gold primary accent) | `--signal-hover`: `#ffc95c`
- `--pulse`: `#60a5fa` (restrained secondary 3D accent)
- `--line`: `rgba(255, 255, 255, 0.09)` | `--line-strong`: `rgba(255, 255, 255, 0.17)`

## Locked-In Design & UX Decisions
Keep these intentional decisions unless the user explicitly asks to change them:
1. **No Blocking Preloader**: The site loads directly into the Hero on `/` and all subpages (`src/App.tsx`).
2. **Hero (`src/sections/Hero.tsx`)**:
   - Minimal HUD only (`[ STUDIO · LAHORE, PK ]` top-left, `[ SCROLL ]` bottom-right).
   - Directional dark `.hero-scrim` guarantees WCAG AA contrast behind subcopy over the 3D orb.
   - Primary CTA is solid gold `Start a project →`; secondary CTA is ghost `View our work`.
   - `--fs-hero` is sized cleanly (`clamp(2.55rem, 11.4vw, 11.8rem)`) for the 10-letter `HARBORFOLD` title with 0px horizontal overflow on 390px mobile.
3. **Navbar (`src/components/Nav.tsx`)**:
   - High-opacity dark glass pill (`rgba(7, 7, 9, 0.96)`) with semantic `<a>` links.
   - Mobile top bar stays uncluttered (`HARBORFOLD.` + `44×44px` menu button); `SOUND` and `⌘K` controls live inside the mobile drawer at `>= 44px` tap targets.
4. **Section 01 — Studio (`src/sections/About.tsx` & `src/components/StudioShowcase.tsx`)**:
   - Right column displays the standalone **Lighthouse Speed Benchmark** card (animated `99 / 100 / 98 / 100` gauges with live `HARBORFOLD` ↔ `TYPICAL THEME` toggle) above the `HF.` Official Agency card.
   - Do not re-add the 3D cube or multi-tab switcher here unless asked.
   - Stats reflect verifiable studio standards (`100% Custom code`, `98+ Target Lighthouse`, `14d Typical launch`, `24h Direct reply`).
5. **WhatsApp UX (`src/components/WhatsAppFloat.tsx`)**:
   - Restyled as a dark charcoal pill with a subtle green status dot (`48×48px` circular icon on mobile) — no bright neon-green button.
   - Automatically hides via `IntersectionObserver` whenever `.hero` or `.footer` is in view to prevent overlaps.
   - Standalone mid-page WhatsApp banner (`WhatsAppCta`) is intentionally removed from `Home.tsx`.
6. **Portfolio & Testimonials (`src/data/projects.ts`, `src/data/site.ts`)**:
   - Showcases 3 real shipped projects (`NutraNoir`, `Pak Aluminium & Steel`, `Mian Steel Arts`), each with an `outcome` (`IMPACT` badge) and 3 real named client testimonials.
   - Do not add placeholder testimonials or dead root-domain social links.

## Performance Guardrails (60fps Target)
- Do **not** re-introduce full-screen animated SVG noise (`body::after` `feTurbulence`), `MeshReflectorMaterial` double-render floors, Lenis JS scroll-hijacking, or heavy scroll-linked `clip-path` / 3D `rotateX` wrappers.
- Keep WebGL `dpr` capped at `[1, 1.25]`, pause offscreen `<Canvas>` loops (`frameloop={active ? 'always' : 'demand'}`), and keep clock intervals isolated to small subcomponents (`HH:MM`, 15s interval) so parent sections never re-render every second.

## Social Media Accounts & Brand Assets
- **Facebook Page (Live)**: `https://www.facebook.com/profile.php?id=61597509167956` (`Harborfold Studio`, categories: `Web designer` + `Software company`, primary website `https://harborfold.vercel.app/`, secondary `https://wa.me/923254313870`, email `shahidburhan37@gmail.com`, service area: `Lahore, Punjab, Pakistan`, Always open; native WhatsApp button OTP link optional/pending).
- **Instagram (Live)**: `https://www.instagram.com/harborfoldstudio/` (`@harborfoldstudio`, Business Account `Web Designer`, gold `HF` logo, bio & business email/phone saved; add clickable `https://harborfold.vercel.app/` link via Instagram mobile app).
- **TikTok (Live)**: `https://www.tiktok.com/@harborfolddtudios` (`@harborfolddtudios`, `Harborfold Studio`, gold `HF` logo, 76-char bio with `harborfold.vercel.app` & `0325-4313870`, old posts deleted / `0` videos).
- **Active Social Platforms (3)**: Facebook Page, Instagram (`@harborfoldstudio`), and TikTok (`@harborfolddtudios`) — YouTube Shorts intentionally skipped for now (`2026-12-23`).
- **Upwork Freelancer Profile (Live & Overhauled)**: `https://www.upwork.com/freelancers/~0168579f4752174d50` (`Muhammad B.`, Title: `Custom React, TypeScript & 3D Web Developer | 98+ Lighthouse Speed`, Rate: `$25.00/hr`, 15 Web/3D skills, **4 Published Portfolio Projects — ALL with real live website Hero covers + `.mp4` scroll walkthrough videos**: `Harborfold Studio`, `NutraNoir`, `Pak Aluminium & Steel`, `Mian Steel Arts`; user action pending: complete Upwork **ID Verification** and add **Connects** before applying).
- **Fiverr Seller Account (Live + Gig #1 ACTIVE)**: `https://www.fiverr.com/burhan_sh` (`Muhammad B.` / `Harborfold Studio`, Title: `Custom React, TypeScript and 3D Web Developer`, gold `HF` logo, 8 Pro skills, visible to buyers).
  - **Gig #1 LIVE (`ACTIVE`)**: `https://www.fiverr.com/s/r3xvRKP` — `I will build a custom 3D interactive React website for your brand or startup` (`$150 / $450 / $950`, 2 FAQs, 3 Gallery images + `4_Harborfold_Walkthrough_Video.mp4`).
  - **Fiverr Portfolio (4 / 4 Published & Linked to Gig #1)**: `https://www.fiverr.com/users/burhan_sh/portfolio` — `Harborfold Studio - 3D Interactive Agency Site`, `NutraNoir - Luxury Artisanal E-Commerce Website`, `Pak Aluminium & Steel - Corporate Fabrication Site`, and `Mian Steel Arts - Architectural Ironwork Showcase` (all with real website Hero covers).
- **Brand Graphics (`C:\Users\Lenovo\Downloads\`)**:
  - Profile Logo (DP, 1:1): `Harborfold_Studio_Logo.jpg` (obsidian matte-black `#0D1015` + brushed gold `HF` origami monogram + `HARBORFOLD STUDIO`)
  - Cover Banner (16:9): `Harborfold_Studio_Cover_Banner.png` (matching dark-and-gold banner with `WhatsApp: 0325-4313870`, safe-centered for Facebook & YouTube)

## Social Video Production System (Client Acquisition)
- **Video Kit & Scripts Folder**: `C:\Users\Lenovo\.gemini\antigravity\scratch\webdev-flow-video-kit\`
  - `01_google_flow_production_guide.md` — Google Flow 9:16 SOP, fast-pacing & CapCut/FFmpeg workflow
  - `02_scripts_english.md` — 6 fast-talking English scripts (`EN-01` to `EN-06`)
  - `03_scripts_urdu.md` — 6 fast-talking Urdu / Roman-Urdu scripts (`UR-01` to `UR-06`) with `0325-4313870` CTA
  - `04_reusable_ingredients_library.md` — 6 reusable Google Flow Ingredients
  - `05_30_day_posting_and_conversion_plan.md` — 30-day schedule, bio templates & English/Urdu DM closing scripts
  - `06_social_account_setup_kit.md` — 4-platform account setup & warm-up checklist
  - `07_fiverr_upwork_client_playbook.md` — Fiverr 4-gig strategy, Upwork specialist profile, job filter rules & high-reply proposal templates
- **Google Flow Studio Project**: `https://flow.google.com/project/1c829c34-f731-4f35-bb1c-ab31b52005d9`
  - Defaults: `9:16` Portrait (`Nano Banana 3` images, `Omni 1.2 Flash` 8s videos, 24 credits/clip).
  - Saved Ingredients (6/6 generated in Library): `ING_LOCAL_OWNER`, `ING_STARTUP_FOUNDER`, `ING_IMPATIENT_CUSTOMER`, `ING_WEB_STRATEGIST`, `ING_LOCAL_SHOP_COUNTER`, `ING_CUSTOM_STUDIO_DESK`.
- **Locked-In Video Style & Voiceover Preferences**:
  - **Style**: 100% faceless AI cinematic skits & problem-solution stories (9:16 vertical for Reels, TikTok, Shorts), fast-talking from Frame 1 with zero slow dead silences.
  - **Core Urdu Pitch**: *"Jin logon ki apni website hai woh zyada kama rahe hain — koi bhi dukan ho ya koi bhi karobar, apni pehchan online le kar aayein!"*
  - **Signature CTA**: *"Kya aap ke karobar ki apni website hai? Agar nahi hai to abhi hum se banwayein — `0325-4313870` is number pe rabta karein!"*
  - **Preferred Voiceover**: **ElevenLabs (`Kamran M - Dramatic & Suspenseful`)** — silence-trimmed + `1.20x` formant-preserved `rubberband` speed via `ffmpeg` + real notification/order SFX. Do **not** use robotic free Edge-TTS.
  - **Preferred Premium Edit Style (`ffmpeg`)**: Smooth `xfade` scene transitions (`smoothleft`, `zoomin`, golden morning `fadewhite`), subtle cinema color polish + vignette, animated thin gold top progress bar (`#FFD700`), bouncy pop-in Roman Urdu ASS captions (white + gold keyword highlights), dark-and-gold top hook pill, and bright green **`WhatsApp: 0325-4313870`** CTA banner in Scene 4.
- **Produced Videos (`C:\Users\Lenovo\Downloads\`)**:
  - `UR01_Kamran_ElevenLabs_Premium_FINAL.mp4` (`33.05s`) — **Ready to post!** (`UR-01` Raat Ke 2 Bajay with Kamran M ElevenLabs VO, 3 transitions, synced captions, `0325-4313870` spoken & on-screen).
  - `UR06_Karobar_Online_Captioned.mp4` (`31.43s`) — (`UR-06` Koi Bhi Dukan/Karobar with bold captions & `0325-4313870` on-screen; note: Flow AI audio skipped `20` in spoken phone digits — upgradeable with ElevenLabs Kamran M VO + premium transitions).

## Shared Session Notes
*(Future chats can append major changes or decisions here to stay in sync.)*
- `2026-12-22`: Full UI/UX redesign, speed overhaul, email updated to `shahidburhan37@gmail.com`, standalone Lighthouse Speed Benchmark card selected for Section 01, rebranded to **Harborfold Studio**, and attached `https://harborfold.vercel.app/`.
- `2026-12-22 / 2026-12-23`: Built complete bilingual (English + Urdu) Google Flow video kit (`webdev-flow-video-kit`), generated all 6 Flow Ingredients + `UR-01` & `UR-06` videos, created obsidian-and-gold `HF` Logo & Cover Banner, produced final ElevenLabs Kamran M premium edit (`UR01_Kamran_ElevenLabs_Premium_FINAL.mp4`), and launched live branded **Harborfold Studio** accounts on **Facebook**, **Instagram (`@harborfoldstudio`)**, and **TikTok (`@harborfolddtudios`)** (YouTube Shorts channel next).
