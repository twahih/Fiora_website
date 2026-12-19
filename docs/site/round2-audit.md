# FIORA Website — Round 2 Honest Audit

Audited directly from the rendered full-page desktop screenshot (`public/assets/aistudio/image_6e7b2c76.png`, 1440px viewport width) plus source review of all routes and components.

## 1. Scored Audit Table (0–5)

| Section / Flow | Depth (3D / spatial) | Clarity (no-read grasp) | Curiosity (invites touch) | Polish | Performance | Notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **Hero (`Analytics, reimagined.`)** | 2 | 3 | 2 | 3 | 5 | Network is too small and tightly bunched at center-top; labels overlap edges; no depth-of-field fog/glow hierarchy; no `"Try touching a node"` hint; disconnected from `Ask the system` below. |
| **Ask the system** | 1 | 3 | 3 | 3 | 5 | Useful interaction, but visually trapped in a flat boxed strip separated from the canvas by a horizontal border. Missing visible ripple feedback, effect counter (`N parts affected`), and hover/focus cue. |
| **Beyond dashboards** | 1 | 2 | 1 | 3 | 5 | Three static SaaS-style cards with tiny 120×36px SVGs. Breaks the spatial continuity — reads as a separate section instead of the same living system transforming. |
| **Doorways (Strata & Iris)** | 2 | 3 | 3 | 3 | 5 | Strata planes tilt too steeply (`rotateX(58deg)`) and feel compressed without real inter-layer depth glow or pointer lean. Iris split frame shows overlapping `ID` reticles and a dark title-heavy video frame on the left instead of a crisp real spatial frame; right-side summary footer is hidden in compact mode. |
| **How FIORA thinks** | 1 | 2 | 1 | 3 | 5 | Five identical bordered cards with tiny static SVGs. No persistent scroll progress indicator (`Observe → Decide`) linking the page journey. |
| **Where does it apply?** | 1 | 4 | 3 | 4 | 5 | Clear, credible conversion helper that prefills Contact. Visually flat and quiet compared to the observatory ambition. |
| **Strata product page** | 2 | 4 | 3 | 4 | 5 | Good 3-scenario Lab + Business/Technology views + video/transcript. Visual layer stack needs cleaner spacing, stronger amber depth glow, and clearer shock ripple propagation. |
| **Iris product page** | 3 | 4 | 4 | 3 | 5 | Interactive layer toggles (`Zones`, `Tracks`, `Flow`, `Heatmap`) work well, but reticle layout overlaps labels at smaller widths and poster frame should highlight live spatial camera UI. |
| **Contact flow** | 1 | 5 | 4 | 4 | 5 | 5-field form, prefill, honeypot, confirmation receipt, copy/download, and optional remote POST/calendar are solid and conversion-capable. |

**Average Round 1 Baseline:** Depth **1.6 / 5** · Clarity **3.3 / 5** · Curiosity **2.7 / 5** · Polish **3.4 / 5** · Performance **5.0 / 5** (`161.0 KB` gzip total JS).

---

## 2. 5-Second Hero Test (from `image_6e7b2c76.png` alone)

- **What a stranger understands in 5 seconds:** *"A dark analytics company with a big headline 'Analytics, reimagined.', two colored buttons ('Explore Strata', 'Explore Iris'), and a small glowing spiderweb diagram behind it."*
- **What fails the 5-second test:** The scattered-numbers → connected-system transformation is **not** immediately unmistakable at a glance because the network sits too small and cramped behind the upper-center of the hero, and there are no crisp floating KPI fragments or depth layers framing the entire canvas. A visitor has to *read* `"Beyond dashboards"` below to truly grasp the thesis.

---

## 3. Where Text Is Carrying an Idea a Visual Should Carry

1. **Hero thesis (`Numbers become a system`):** Needs spacious, depth-sorted floating KPI cards (`LCR`, `Dwell`, `Queue`, `Churn`, `Cash Flow`, `Ratio`, `Exposure`) visibly dispersing and snapping into a large, rotating, well-spaced 3D observatory graph with glowing edge pulses.
2. **Continuous transformation (`Beyond dashboards`):** Currently relies on a 2-sentence headline + 3 card paragraphs instead of letting the **same hero network** expand and lock into connected clusters with one-line micro-captions (`"Isolated figures"`, `"Connected relations"`, `"Patterns emerge"`, `"What if?"`).
3. **Propagation inside `Ask the system`:** Currently tells you `"Load at 78%: stress ripples..."` in small grey text instead of **lighting up the affected edges sequentially, shifting impacted nodes to warm amber, and counting affected nodes live (`5 / 7 nodes affected`)**.
4. **Strata depth & shockwave:** Needs stronger spatial separation between the 5 translucent planes, clearer vertical amber agent beams, and a visible downward/upward shock pulse wave.
5. **How FIORA thinks (`Observe → Decide`):** Five bordered cards look like a textbook checklist. Needs an integrated visual sequence inside the observatory narrative plus a persistent scroll-linked mini-progress rail (`01 Observe` → `05 Decide`).

---

## 4. Decorative Motion That Does Not Explain Anything (Remove / Repurpose)

- **Static concentric hero ovals:** Faint uniform ellipses sit behind the hero network without responding to depth, pointer tilt, or state. *Action:* Repurpose into perspective-tilted orbital coordinate rings that respond to pointer parallax and morph intensity with `Numbers ↔ System`.
- **Disconnected mini-SVG boxes in `Beyond dashboards` & `How FIORA thinks`:** Tiny static graphics repeat the hero story in miniature. *Action:* Replace the hero-to-dimensions monotony with a **single continuous scroll-linked ambient observatory backdrop** whose camera/state shifts per beat (`scattered` → `connected` → `split amber/teal` → `focused dimension`) paired with crisp one-line visual micro-captions.
- **Overlapping horizontal `border-b` bands:** Hard alternating `#0A121F` / `#0F1929` / `#070D17` slabs cut the page into stacked boxes instead of one continuous space. *Action:* Remove heavy boxed alternating backgrounds and use subtle atmospheric gradients over the persistent observatory canvas so the homepage flows as **one continuous 3D camera journey**.

---

## 5. Honesty System Alignment Check

- **Fix required in Round 2:** The previous pass replaced `CONCEPT` and `IN DEVELOPMENT` badge text with `INTERACTIVE` / `SYSTEMS`. Round 2 explicitly re-affirms the original Honesty System (`LIVE NOW` / `IN DEVELOPMENT` / `CONCEPT` — and every illustrative simulation/visual must carry a **`CONCEPT`** tag). We will restore crisp `CONCEPT`, `LIVE NOW`, and `IN DEVELOPMENT` labels while keeping **all rich interactive content, 4 full Insights articles, 3-scenario Strata Lab, and multi-layer Iris overlay intact**.
