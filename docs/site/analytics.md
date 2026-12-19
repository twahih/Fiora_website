# FIORA Analytics Events & Funnel Definition

Lightweight, vendor-neutral client analytics (`src/lib/analytics.ts`). Dispatches events via `window.dispatchEvent(new CustomEvent('fiora:analytics', { detail }))` and optionally posts JSON to `import.meta.env.VITE_ANALYTICS_ENDPOINT` (with `navigator.sendBeacon` / `fetch` keepalive) when configured. Zero third-party trackers are loaded by default.

## Event Taxonomy

| Event Name | Trigger | Payload Properties |
| :--- | :--- | :--- |
| `hero_interaction_started` | First pointer move, drag, or node click on the hero canvas | `tier`: quality tier |
| `hero_switch_toggled` | Visitor toggles `Numbers ↔ System` switch | `state`: `'numbers' \| 'system'` |
| `ask_system_node_selected` | Visitor selects a node in `Ask the system` | `nodeId` |
| `ask_system_lever_changed` | Visitor adjusts the scenario perturbation lever | `value`: `0–100` |
| `doorway_clicked` | Visitor clicks Strata or Iris doorway | `product`: `'strata' \| 'iris'`, `source`: `'hero' \| 'doorways' \| 'selector'` |
| `environment_selected` | Visitor picks an environment in `Where does it apply?` | `environmentId`, `recommendedProduct` |
| `product_page_opened` | Visitor enters `/strata` or `/iris` | `product`, `perspective` |
| `view_toggled` | Visitor toggles `Business ↔ Technology` | `product`, `perspective` |
| `video_played` | Visitor starts playback of Strata or Iris film | `product`, `context`: `'inline' \| 'modal'` |
| `cta_clicked` | Visitor clicks a primary conversion CTA | `label`, `product`, `location` |
| `form_started` | Visitor focuses or edits first contact form field | `prefilledProduct` |
| `form_submitted` | Visitor submits the contact form | `product`, `environment`, `delivery`: `'endpoint' \| 'dev_fallback'` |
| `ambient_audio_toggled` | Visitor toggles optional ambient sound | `enabled`: `boolean` |

## Primary Conversion Funnel

1. **Arrival:** Homepage loaded (`analytics` boot).
2. **Comprehension (10-second test):** `hero_switch_toggled` OR `ask_system_node_selected` OR `environment_selected`.
3. **Product Interest:** `doorway_clicked` → `product_page_opened`.
4. **Evaluation / Proof:** `view_toggled` (Business/Technology) OR `video_played`.
5. **Intent:** `cta_clicked` (prefills product & context on `/contact`).
6. **Conversion:** `form_started` → `form_submitted`.
