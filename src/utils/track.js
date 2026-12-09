// Anonymous usage counts (see /privacy and netlify/lib/analytics.mjs).
// Sends only: event type, device class (mobile/tablet/desktop), new vs
// returning, the referring site's domain on the first page of a visit, and for
// a finished check how many programs matched. No answers, no names, no
// cookies, no third-party scripts. Off when the browser asks not to be tracked
// (Do Not Track / Global Privacy Control) or the user opts out on /privacy.

const ENDPOINT = '/api/track';
const OPT_OUT_KEY = 'tabang-no-stats';
const SEEN_KEY = 'tabang-seen';
const VISIT_KEY = 'tabang-visit-sent';

const safe = (fn, fallback) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const isOptedOut = () => safe(() => localStorage.getItem(OPT_OUT_KEY) === '1', false);

export const setOptOut = (off) =>
  safe(() => (off ? localStorage.setItem(OPT_OUT_KEY, '1') : localStorage.removeItem(OPT_OUT_KEY)));

export const browserSaysNo = () =>
  navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;

const enabled = () =>
  import.meta.env.PROD &&
  !navigator.webdriver &&
  !/bot|crawl|spider|preview|headless|lighthouse/i.test(navigator.userAgent) &&
  !browserSaysNo() &&
  !isOptedOut();

const device = () => {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 't';
  if (/Mobi|iPhone|Android/i.test(ua)) return 'm';
  return 'd';
};

export function track(type, extra = {}) {
  if (!enabled()) return;
  const body = JSON.stringify({
    t: type,
    d: device(),
    v: safe(() => localStorage.getItem(SEEN_KEY), null) ? 'r' : 'n',
    ...extra,
  });
  safe(() => {
    const blob = new Blob([body], { type: 'text/plain' });
    if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob)) return;
    fetch(ENDPOINT, { method: 'POST', body, keepalive: true, credentials: 'omit' }).catch(() => {});
  });
}

// Once per browser session (a new tab or a return visit counts again).
export function trackVisit() {
  if (safe(() => sessionStorage.getItem(VISIT_KEY), null)) return;
  safe(() => sessionStorage.setItem(VISIT_KEY, '1'));
  let ref = safe(() => (document.referrer ? new URL(document.referrer).hostname : ''), '');
  // Facebook's in-app browser often sends no referrer but tags links with
  // fbclid (Google ads: gclid). Only the site category is sent, never the ID.
  if (!ref) {
    const q = safe(() => new URLSearchParams(location.search), new URLSearchParams());
    if (q.has('fbclid')) ref = 'facebook.com';
    else if (q.has('gclid')) ref = 'google.com';
  }
  track('visit', { ref });
  // Marks this browser as seen so the next visit counts as "returning".
  // It is a plain flag, not an ID: nothing about it is sent.
  safe(() => localStorage.setItem(SEEN_KEY, '1'));
}
