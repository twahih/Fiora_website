# FIORA — Measured Build & Asset Budgets (Round 2)

Measured directly from the repository production build (`npx vite build --outDir /tmp/fiora-dist-min`) and filesystem on this pass using Python `gzip.compress(..., compresslevel=9)`.

## Before / After Production Bundle Sizes (Minified, gzip level 9)

| Asset | Round 1 Raw | Round 1 Gzip | Round 2 Raw | Round 2 Gzip | Delta (Gzip) | Load Strategy |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `index-*.js` (App shell + routes + React 19 + `systemGraph.ts`) | 574.8 KB | 157.9 KB | 608.7 KB (623,288 B) | 166.0 KB (169,947 B) | +8.1 KB | Initial bundle |
| `SystemsObservatoryCanvas-*.js` (3D-projected Canvas engine) | 6.9 KB | 3.1 KB | 9.0 KB (9,166 B) | 4.0 KB (4,052 B) | +0.9 KB | Lazy chunk (after first paint) |
| `index-*.css` (Tailwind v4 + design tokens) | 41.2 KB | 8.0 KB | 48.1 KB (49,282 B) | 8.8 KB (8,967 B) | +0.8 KB | Initial stylesheet |
| **Total JavaScript (initial + lazy)** | **581.7 KB** | **161.0 KB** | **617.7 KB (632,454 B)** | **170.0 KB (173,999 B)** | **+9.0 KB** | **Within < 200 KB gzip budget** |

> Note: Vite's internal gzip reporter showed `171.98 kB` (`index`), `4.08 kB` (`SystemsObservatoryCanvas`), and `9.14 kB` (`css`). Both are comfortably under the `200 KB` gzip JavaScript budget.

### Dependency Decision
- **Zero extra runtime animation/3D libraries added** (no Three.js, React Three Fiber, GSAP, or Framer Motion).
- `computeHopMap` / `countAffectedNodes` live in `src/lib/systemGraph.ts` so `SystemsObservatoryCanvas.tsx` remains strictly lazy-loaded (`4.0 KB` gzip).
- Ambient observatory audio (`src/lib/ambientAudio.ts`) uses native Web Audio API synthesis (zero audio bytes, off by default).

## Media Assets (`/public/assets/aistudio/`)

| File | Bytes | Human Size | Role |
| --- | ---: | ---: | --- |
| `strata-web-720p.mp4` | 4,089,356 B | 3.90 MiB | Primary Strata stream (1280×720 H.264/AAC, `faststart`) |
| `iris-web-720p.mp4` | 2,777,133 B | 2.65 MiB | Primary Iris stream (1280×720 H.264/AAC, `faststart`, captioned clip) |
| `strata-poster.jpg` | 67,804 B | 66.2 KiB | Strata video poster frame |
| `iris-poster.jpg` | 70,450 B | 68.8 KiB | **Round 2 upgraded** Iris video poster (real entrance camera frame at `39s`, verified `200 OK` `image/jpeg`) |
| `introducing-fiora-v4_46e9f303.mp4` | 14,760,387 B | 14.08 MiB | Fallback `<source>` for Strata (`faststart`) |
| `Fiora_Iris_Connect_any_camera_with_captions_ebcdb20f.mp4` | 15,470,138 B | 14.75 MiB | Fallback `<source>` for Iris (`faststart`) |
| `og-banner_8eac2458.png` | 480,743 B | 469.5 KiB | Open Graph / Twitter social share card (1200×630) |

## Canvas Quality Tiers & Degradation
- **Tiers** (`SystemsObservatoryCanvas.tsx`):
  - `high`: 140 depth-sorted particles, bokeh halos on near particles, DPR capped at 2.
  - `medium`: 88 particles, DPR capped at 1.5 (auto-downgrades from `high` after sustained frame-time hysteresis).
  - `low`: 38 particles, DPR capped at 1 (mobile `< 768px`, `≤ 2` cores, or reduced motion).
  - `none` / canvas failure fallback: Clean static observatory surface with retry control.
- **Reduced Motion**: Skips continuous camera travel, idle edge pulses, particle jitter, and agent animation; resolves immediately to clean static states (`System` mode, active BFS highlight, scenario deltas, Iris divider).
- **Video Auto-Pause**: `IrisSplitVisual` and product videos pause playback when scrolled off-screen via `IntersectionObserver`.

## Unmeasured Runtime Checks (Sandbox Limitation)
No headless browser binary (`playwright`, `chromium`, `google-chrome`) or `lighthouse` CLI exists in this sandbox. Therefore, the following remain **unverified** here (no scores or screenshots were fabricated):
- Automated Round 2 screenshots (`docs/site/screens/round2/`)
- Lighthouse scores (Performance, Accessibility, Best Practices, SEO)
- Live Core Web Vitals (`LCP`, `INP`, `CLS`)
- Live runtime screen-reader / axe-core audit

## Static Checks Verified
- `tsc --noEmit` (`lint_applet`): **passed** (0 errors).
- `vite build` (`compile_applet`): **passed**.
- Production minified build (`npx vite build --outDir /tmp/fiora-dist-min`): **passed** in `992ms` (`170.0 KB` gzip total JS; `SystemsObservatoryCanvas` lazy-loaded at `4.0 KB` gzip).
- Public `"venture"` string audit (`grep -rni 'venture' src index.html metadata.json public`): **0 matches**.
- Local HTTP header check on upgraded `iris-poster.jpg`: **`200 OK`**, `Content-Type: image/jpeg`, `Content-Length: 70450`.
