// GET /api/stats?days=30: the owner's usage dashboard data.
// Protected by the STATS_PASSWORD environment variable (set it in Netlify →
// Site configuration → Environment variables). Without it the endpoint is off.
import { createHash, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { buildStats, pruneOld } from '../lib/analytics.mjs';

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });

const digest = (s) => createHash('sha256').update(String(s)).digest();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default async (req) => {
  if (req.method !== 'GET') return json(405, { error: 'method' });

  const secret = process.env.STATS_PASSWORD || globalThis.Netlify?.env?.get('STATS_PASSWORD');
  if (!secret || secret.length < 8) return json(503, { error: 'not_configured' });

  const auth = req.headers.get('authorization') || '';
  const given = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!given || !timingSafeEqual(digest(given), digest(secret))) {
    await wait(800); // slows down password guessing
    return json(401, { error: 'unauthorized' });
  }

  const store = getStore('analytics');
  const days = new URL(req.url).searchParams.get('days');
  const stats = await buildStats(store, { days });
  try {
    stats.pruned = await pruneOld(store);
  } catch {
    stats.pruned = 0;
  }
  return json(200, stats);
};

export const config = { path: '/api/stats', method: 'GET' };
