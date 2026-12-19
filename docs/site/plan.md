# FIORA Website — Entry Point Plan

## 1. Objective & Thesis
Re-architect the FIORA site around a single unmistakable entry-point thesis: **"Numbers become a system."**

- **Category:** Analytics company (`Analytics, reimagined.`)
- **Proposition:** `Understanding complex systems beyond the numbers.`
- **Two principal products:**
  - **FIORA Strata** — Institutional & financial analytics (signal: warm amber `#E59A38`)
  - **FIORA Iris** — Physical & operational analytics (signal: luminous teal `#0DD3BC`)
- **Strict identity rule:** Zero occurrences of the word "venture" anywhere in public copy, navigation, metadata, or URLs.

## 2. Inspection Summary: Keep vs. Replace vs. Add

### Keep
- Vite + React 19 + TypeScript + Tailwind CSS v4 stack (lean bundle, no extra heavy dependencies).
- Real branding marks and icons under `/public/assets/aistudio/`.
- Both real product videos (`introducing-fiora-v4_46e9f303.mp4` for Strata and `Fiora_Iris_Connect_any_camera_with_captions_ebcdb20f.mp4` for Iris).
- Top Bar single-row 3-zone structure (`FIORA · Approach · Strata · Iris · Insights · About` + persistent quiet CTA `Talk to FIORA`).
- Honest empty state on **Insights** (zero fabricated articles).
- Hash-routed dedicated views with clean URL paths for Business and Technology product perspectives.

### Replace / Refine
- **Colour tokens:** Shift from blue-cyan monopoly (`#05070C` / `#06B6D4`) to observatory deep ink (`#0A121F` family), ice-white parent text (`#EEF3F8`), **STRATA warm amber (`#E59A38`)**, and **IRIS signal teal (`#0DD3BC`)** — both signals meet only where parent meets products. Both dark (hero default) and light theme tokens defined in `src/index.css`.
- **Hero:** Replace static split-column hero with a full-bleed HTML-first hero (`Analytics, reimagined.` + sub + `Explore Strata`, `Explore Iris`, quiet `Discuss an application`) layered over a lazy-loaded, perspective-projected 3D spatial network where scattered luminous points and floating KPI fragments self-organise into a connected system.
- **Signature Hero Interactions:**
  - Keyboard/touch `Numbers ↔ System` switch.
  - **`Ask the system`** micro-interaction: click any node to see `What is happening / Why / What if` + a single lever slider that perturbs the network and propagates influence with a plain-language caption (tagged `CONCEPT`).
- **Homepage Flow (6 tight beats):**
  1. Hero (`Analytics, reimagined.`) + `Numbers ↔ System` + `Ask the system`.
  2. Beyond dashboards (visual progression from isolated indicators to connected system; respects dashboards as a foundation).
  3. Two full-width doorways (`Strata` layers preview + `Iris` split camera/structured preview).
  4. `How FIORA thinks` — the five dimensions (`Observe`, `Represent`, `Understand`, `Explore`, `Decide`) expressed visually with honest `LIVE NOW` / `IN DEVELOPMENT` / `CONCEPT` tags.
  5. `Where does it apply?` environment selector (`Bank or financial institution`, `Retail or branch`, `Facility or transport`, `Operations`) that recommends the product and prefills the Contact form.
  6. Closing conversion band leading to `/contact`.
- **Strata Product Page:** Add **translucent layered-planes signature visual** (Customers · Products · Accounts · Balance Sheet · Risk) that peels apart on scroll/control, animated agents traversing layers, and a `Run a scenario` shock propagation button (tagged `CONCEPT`), alongside **Business** / **Technology** views switched in place, `What's real today` panel, honest tags, and the compressed Strata cinematic video + transcript summary.
- **Iris Product Page:** Add **draggable camera-vs-structured split divider** overlaying the real Iris video (`left`: raw footage, `right`: clearly labelled `CONCEPT` structured layer with tracking reticles, zone polygons, dwell timers, flow arrows, heatmap bloom), **Business** / **Technology** views switched in place, `What's real today` panel, and transcript summary.
- **Conversion & Contact System:** 5-field form (Name, Work email, Organisation, Product `Strata / Iris / Not sure`, Role or Environment) with honeypot field, `Request a 20-minute walkthrough` submit label, prefill from URL/selector/product page, configurable `VITE_CONTACT_ENDPOINT` / `VITE_CALENDAR_URL` / `VITE_REPLY_SLA`, honest dev notice when no endpoint is configured, and copyable address from config.
- **Ambient Audio:** Optional Web Audio API synthesizer drone (zero byte asset cost), strictly **off by default**, with clear toggle control and instant mute.
- **Honesty System:** Single reusable `HonestyTag` component (`LIVE NOW`, `IN DEVELOPMENT`, `CONCEPT`) with screen-reader descriptions + `What's real today` panel on both product pages.
- **SEO & Accessibility:** Unique per-route `<title>` and `<meta name="description">`, Organization JSON-LD, canonical link, `public/sitemap.xml`, `public/robots.txt`, skip link, keyboard-accessible custom controls, `<noscript>` fallback inside hero canvas wrapper, `prefers-reduced-motion` support, and context-loss/error recovery fallback.

### Dependency Decision
- **No Three.js installed.** Adding `three` would add ~165–180 KB gzip to the JS bundle and risk WebGL context-loss complexity across mobile/iframe previews. Instead, we implement a **custom lazy-loaded perspective-projected 3D Canvas engine** (`SystemsObservatoryCanvas.tsx`) with quality tiers (`high` / `medium` / `low` / `none`), pixel-ratio capping, frame-time monitoring with hysteresis, pointer proximity pulses, and seamless 2D/CSS degradation on mobile and reduced motion. Byte cost: **< 8 KB gzip**.

## 3. Verification Limits in This Sandbox
- `ffmpeg` and `ffprobe` are available: we will compress both clips to web-budget 720p MP4s + posters and inspect exact byte sizes.
- No headless browser binary (`playwright`, `chromium`, `google-chrome`) or `lighthouse` CLI exists in this container. Visual screenshots (`docs/site/screens/`), real-browser keyboard audits, and Lighthouse runtime scores cannot be generated inside this sandbox and will be explicitly reported as unverified instead of fabricated.
