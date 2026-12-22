---
title: Why Harborfold Studio builds interactive 3D websites
date: 2026-12-01
summary: How we add Three.js & motion to brand sites without sacrificing speed.
---

Adding 3D to a website is easy. Adding it **without** wrecking performance is the real craft.

## 1. Render only when visible

We pause WebGL render loops whenever a 3D scene scrolls off screen so mobile and desktop batteries stay happy.

## 2. Cap the pixel ratio

Keeping `dpr={[1, 1.5]}` delivers razor-sharp visuals on retina screens at a fraction of the GPU cost.

## 3. Respect reduced motion

Every Harborfold Studio site honors `prefers-reduced-motion` with a clean, calm fallback.
