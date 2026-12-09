# Security

Tabang is a static app with no accounts, and nothing the user types leaves
their device. The only server code is two small Netlify Functions for
anonymous usage counts (`/api/track`, `/api/stats`).

## What is in place

- **Content-Security-Policy** with no third-party origins: scripts, styles,
  fonts and images are all self-hosted (`script-src 'self'`, `style-src 'self'`,
  `connect-src 'self'`, `object-src 'none'`, `form-action 'none'`,
  `frame-src 'none'`). Only `data:`/`blob:` images are allowed, for the QR code
  and the saved result image.
  - Baked into the built `index.html` as a `<meta>` tag (works on any host).
  - Sent as a header, with `frame-ancestors 'none'` and
    `upgrade-insecure-requests`, via `public/_headers` (Netlify, Cloudflare Pages)
    and `vercel.json` (Vercel).
  - Single source of truth: `security-headers.js`.
- **Other headers:** HSTS (2 years, preload), `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
  a locked-down `Permissions-Policy` (no camera, mic, location, payment, etc.),
  `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy: same-origin`.
- **No third-party requests:** the Inter font is self-hosted
  (`@fontsource-variable/inter`); no third-party analytics, trackers or CDNs.
- **Usage counts** (`netlify/functions`, `netlify/lib/analytics.mjs`):
  - `/api/track` accepts same-origin POSTs only (Origin / Sec-Fetch-Site), a
    body of at most 512 bytes, a fixed list of event types, and an in-memory
    per-IP rate limit. Stored per event: type, day, device class,
    new/returning, approximate city (Netlify edge geo), referrer category and a
    matched-programs bucket. Never stored: IP, user agent, URLs, answers,
    cookies or IDs. Raw events are deleted after 400 days.
  - The client (`src/utils/track.js`) sends nothing in dev, for bots, under Do
    Not Track / Global Privacy Control, or after the user opts out on `/privacy`.
  - `/api/stats` requires `Authorization: Bearer <STATS_PASSWORD>`, compared
    in constant time with a delay on failure; it is disabled when the
    variable is unset or shorter than 8 characters. Responses are `no-store`
    and `noindex`. The `/stats` page keeps the password in sessionStorage only.
  - The service worker never caches `/api/`.
- **Safe links:** URLs from `benefits.json` are rendered only if they are
  `https:` (`src/utils/safeUrl.js`); every external link uses
  `rel="noopener noreferrer"`.
- **No raw HTML:** no `dangerouslySetInnerHTML`, `innerHTML` or `eval`.
- **Service worker** handles same-origin GET requests only, and caches only
  successful, non-redirected responses, so an error or proxy page can never
  become the offline app shell.
- **User data:** answers stay in `localStorage` on the device; the home screen
  has "Burahin ang mga sagot ko" to delete them. See `/privacy` (RA 10173) and
  `/terms`.
- **Dependencies:** `npm audit` reports 0 vulnerabilities (Dec 2026). No source
  maps in production builds.

## Deploying

Serve over HTTPS only. On Netlify or Cloudflare Pages, `public/_headers` and
`public/_redirects` are picked up automatically; on Vercel, `vercel.json`. On any
other host, copy the headers from `security-headers.js` into the server config.
Set `STATS_PASSWORD` (long and random) in Netlify → Site configuration →
Environment variables to turn on `/stats`.
If you change the CSP, update `security-headers.js` and regenerate
`public/_headers` and `vercel.json`.

## Reporting a problem

Message [AVA Solutions PH](https://www.facebook.com/avasolutionsph) privately
instead of opening a public issue.
