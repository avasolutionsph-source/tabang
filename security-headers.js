// One source of truth for Tabang's security headers. Used by vite.config.js
// (meta CSP baked into the built index.html, so it works on any static host)
// and mirrored in public/_headers (Netlify / Cloudflare Pages) and vercel.json.
//
// The app loads nothing from other sites: fonts, scripts and images are all
// self-hosted. data:/blob: images are for the QR code and the saved summary.
export const CSP_DIRECTIVES = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  'style-src': ["'self'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'", 'data:'],
  'connect-src': ["'self'"],
  'manifest-src': ["'self'"],
  'worker-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'none'"],
  'frame-src': ["'none'"],
};

export const cspString = (extra = {}) =>
  Object.entries({ ...CSP_DIRECTIVES, ...extra })
    .map(([k, v]) => (v.length ? `${k} ${v.join(' ')}` : k))
    .join('; ');

// Header-only directives (ignored inside a <meta> tag).
export const HEADER_CSP = cspString({ 'frame-ancestors': ["'none'"], 'upgrade-insecure-requests': [] });

export const SECURITY_HEADERS = {
  'Content-Security-Policy': HEADER_CSP,
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), interest-cohort=(), browsing-topics=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Permitted-Cross-Domain-Policies': 'none',
};
