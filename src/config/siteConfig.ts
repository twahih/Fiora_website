/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const SITE_CONFIG = {
  contactEndpoint: (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() || '',
  calendarUrl: (import.meta.env.VITE_CALENDAR_URL as string | undefined)?.trim() || '',
  analyticsEndpoint: (import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined)?.trim() || '',
  replySla: (import.meta.env.VITE_REPLY_SLA as string | undefined)?.trim() || '',
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || 'hervetwajean@gmail.com',
  contactPhone: (import.meta.env.VITE_CONTACT_PHONE as string | undefined)?.trim() || '+250 794 297 837',
};
