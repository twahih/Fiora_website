# FIORA Website — Round 2 Upgrade Plan

## Objective
Raise Depth from **1.6 → 4+**, Curiosity from **2.7 → 4+**, and Clarity from **3.3 → 4.5+** without sacrificing performance budgets (`< 200 KB` gzip total JS) or adding unnecessary heavy dependencies.

## Dependency Decision
- **No Three.js / React Three Fiber / drei added.** Adding `three` + R3F would add ~185–240 KB gzip and increase WebGL context-loss risk across mobile/iframe previews.
- Instead, we upgrade our lazy-loaded perspective-projected **3D Canvas Observatory engine** (`SystemsObservatoryCanvas.tsx`) with:
  - True **depth-sorted particle field** with radial bokeh/fog opacity falloff by `z` depth (calm instrument depth-of-field).
  - **Scroll-driven camera & topology state** persisting continuously across the homepage (`0.0` scattered → `0.28` connected network → `0.58` dual amber/teal split for Strata & Iris → `0.85` focused constellation).
  - **Sequential propagation wave queue** for `Ask the system`: clicking a node or moving the lever ripples outward along BFS hop layers (`hop 0 → hop 1 → hop 2`), shifting affected nodes & edges with clear timing and exposing an exact **effect counter** (`N of 7 affected`).
  - **Continuous subtle idle pulse** traveling an edge every few seconds so the observatory never feels frozen.
  - **Graceful quality tiers** (`high` / `medium` / `low` / `none`) with frame-time hysteresis, DPR capping, canvas-loss/error recovery fallback, and `prefers-reduced-motion` static state transitions.
- **Estimated incremental byte cost:** ~2.5 KB gzip on the lazy chunk (still well under the 200 KB total JS budget).

## Priority Order

1. **P0 — Persistent Continuous Observatory Backdrop & Hero (`SystemsObservatoryCanvas.tsx` + `HomePage.tsx`)**
   - Make the hero network **large, spacious, uncramped, and offset cleanly to the right/center** on desktop so the H1 (`Analytics, reimagined.`) sits over calm dark ink with high legibility while the luminous 3D network breathes across the full viewport.
   - Spread out the 7 primary node coordinates and declutter label collisions (clean subtle pill backing behind labels only when hovered/selected, short crisp names).
   - Add crisp floating **KPI fragment cards** (`KPI · Footfall`, `KPI · Dwell`, `KPI · Queue`, `KPI · Churn`, `KPI · Cash Flow`, `KPI · Ratio`, `KPI · Exposure`) scattered across varying `z` depths in `Numbers` mode that smoothly converge into connected nodes over **1.2 s slow ease** on load, scroll, drag, or `Numbers ↔ System` toggle.
   - Add `"Try touching a node"` hint next to the canvas that fades out permanently after the first node click/hover or lever change.
   - Integrate `Ask the system` directly at the **bottom edge of the hero viewport** (inside the same visual space — no jarring section cut!) with a live **effect counter** (`X / 7 system parts affected`), BFS hop glow on the canvas, and a plain-language one-sentence caption of what moved.

2. **P1 — One Continuous Scroll Journey, Micro-Captions & Dimension Progress Rail**
   - Run the upgraded observatory canvas as a subtle `fixed` atmospheric layer inside the homepage wrapper so scroll drives the camera morph seamlessly across beats:
     1. *Hero* — Scattered figures → connected system (`"Isolated figures"` → `"Connected relations"`)
     2. *Beyond dashboards* — Tight 1-line beat + expansive interactive state strip (`"Patterns emerge"`)
     3. *Two Doorways (Strata / Iris)* — Canvas splits gently into warm amber left-field and luminous teal right-field; concise 1-line doorways with pointer-reactive **3D tilt + signal glow**
     4. *How FIORA thinks* — Five dimensions presented cleanly along a visual continuum with one-line micro-captions (`"What if?"`) and a **persistent mini-progress rail** (`01 Observe → 05 Decide`) tracking scroll position on desktop.
     5. *Where does it apply?* — Clean sculptural selector that pre-fills Contact.
     6. *Closing conversion* — Direct 20-minute walkthrough CTA.
   - Keep total homepage tight and scannable with **every body statement ≤ 2 short sentences**.

3. **P2 — Doorways Signature Visual Upgrades (`StrataLayersVisual.tsx` & `IrisSplitVisual.tsx`)**
   - **Strata:** Reduce tilt angle slightly (`rotateX(46deg) rotateZ(-6deg)`) and increase vertical `z`/plane spacing so all 5 planes (`Customers`, `Products`, `Accounts`, `Balance Sheet`, `Risk & Governance`) read effortlessly in true depth! Add soft amber rim glow, visible upward/downward animated agent trails, sequential shock pulse down/up across layers, and subtle pointer-tilt on hover/focus.
   - **Iris:** Select a clean real spatial camera frame from `iris-web-720p.mp4` for `iris-poster.jpg` so the left side never shows a dark title slide on first paint. Re-position `ID · 01 / 02 / 03` tracks cleanly inside the zone polygon so labels never collide with zone headers or the divider handle, add pointer-reactive subtle lean/teal edge glow on hover/focus, and keep independent `Zones / Tracks / Flow / Heatmap` toggles + keyboard range control.

4. **P3 — Restore Consistent Honesty System (`LIVE NOW` / `IN DEVELOPMENT` / `CONCEPT`)**
   - Restore exact original tag strings in `HonestyTag.tsx` (`LIVE NOW`, `IN DEVELOPMENT`, `CONCEPT`) with clear screen-reader labels while keeping all rich interactive demos and the full 4-article `Insights` library intact.
   - Tag every illustrative visualization (`Numbers ↔ System`, `Ask the system`, `Strata` layer shock simulator, `Iris` structured overlay, `Beyond dashboards`) explicitly with **`CONCEPT`**.
   - Sync `docs/site/honesty-tags.md` and `docs/site/budgets.md` with fresh measured before/after numbers.

5. **P4 — Mobile & Reduced-Motion Parity**
   - Mobile (`< 768px`): Single-column hero with reserved aspect-ratio canvas (`low` tier particle count, DPR capped at 1.0), full `Numbers ↔ System` switch, tap-a-node + lever toggle for `Ask the system`, stacked doorways with poster-first video fallback.
   - Reduced motion: Replaces continuous camera travel, idle pulses, and agent motion with clean instant/short state changes while keeping every single control (`Numbers ↔ System`, node selector, lever, scenario buttons, Iris split divider, Business/Technology tabs) 100% operable.

## Sandbox Verification Limits
- No Playwright Chromium or Lighthouse binary is installed in this sandbox (`which chromium google-chrome playwright lighthouse` returned none). Automated screenshots (`docs/site/screens/round2/`) and live Lighthouse LCP/INP/CLS scores will be reported explicitly as unverified rather than fabricated.
- We will verify: `tsc --noEmit`, `vite build`, exact before/after minified gzip bundle sizes, media asset HTTP headers, zero `"venture"` strings, and zero console/syntax issues in source.
