/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SITE_CONFIG } from '../config/siteConfig.ts';

export type AnalyticsEventName =
  | 'hero_interaction_started'
  | 'hero_switch_toggled'
  | 'ask_system_node_selected'
  | 'ask_system_lever_changed'
  | 'doorway_clicked'
  | 'environment_selected'
  | 'product_page_opened'
  | 'view_toggled'
  | 'video_played'
  | 'cta_clicked'
  | 'form_started'
  | 'form_submitted'
  | 'ambient_audio_toggled';

export function trackEvent(
  event: AnalyticsEventName,
  properties: Record<string, string | number | boolean> = {}
): void {
  const detail = {
    event,
    properties,
    path: window.location.hash || '#/',
    ts: Date.now(),
  };

  window.dispatchEvent(new CustomEvent('fiora:analytics', { detail }));

  if (SITE_CONFIG.analyticsEndpoint) {
    try {
      const payload = JSON.stringify(detail);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          SITE_CONFIG.analyticsEndpoint,
          new Blob([payload], { type: 'application/json' })
        );
      } else {
        fetch(SITE_CONFIG.analyticsEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Never break UX due to analytics transport failures.
    }
  }
}
