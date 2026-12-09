// POST /api/track: records one anonymous usage event (see netlify/lib/analytics.mjs).
// Accepts only same-origin requests, a small JSON body and a fixed list of
// event types. The IP address is used only for a short in-memory rate limit
// on this function instance and is never written anywhere.
import { getStore } from '@netlify/blobs';
import { eventKey } from '../lib/analytics.mjs';

const MAX_BODY = 512;
const LIMIT_PER_MIN = 120; // high: mobile carriers put many users behind one IP (CGNAT)
const hits = new Map(); // ip -> { n, reset } (memory only, per instance)

function rateLimited(ip) {
  if (!ip) return false;
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { n: 1, reset: now + 60_000 });
    return false;
  }
  h.n += 1;
  return h.n > LIMIT_PER_MIN;
}

const empty = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export default async (req, context) => {
  if (req.method !== 'POST') return empty(405);

  const self = new URL(req.url);
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  const sameOrigin = origin ? origin === self.origin : site === 'same-origin';
  if (!sameOrigin) return empty(403);

  if (rateLimited(context.ip)) return empty(429);

  const text = await req.text();
  if (text.length > MAX_BODY) return empty(413);
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return empty(400);
  }

  const key = eventKey(payload, { geo: context.geo, selfHost: self.hostname });
  if (!key) return empty(400);

  await getStore('analytics').set(key, '');
  return empty(204);
};

export const config = { path: '/api/track', method: 'POST' };
