// Tabang usage counts: anonymous, cookieless, first-party.
//
// What one event is: a type ("visit", "check_done", ...), the day (Manila
// time), a device class, new-vs-returning, an approximate city from Netlify's
// edge geolocation, a referrer *category* and, for finished checks, a bucket of
// how many programs matched. Never stored: IP address, user agent, exact
// referrer URL, any answer from the form, or anything that could single a
// person out.
//
// Storage: Netlify Blobs. Every event is its own blob whose KEY carries the
// fields (list() returns keys only), so concurrent writes never race and a
// day is counted by listing one prefix. Finished days are folded into a small
// summary blob and the raw events are deleted after RETENTION_DAYS.
//
// This module takes the store as an argument so it can be tested in memory.

export const EVENT_TYPES = ['visit', 'check_start', 'check_done', 'save_image', 'save_pdf', 'install'];
const DEVICES = { m: 'mobile', t: 'tablet', d: 'desktop' };
const BUCKETS = ['0', '1-3', '4-6', '7-10', '11+'];
export const RETENTION_DAYS = 400; // raw events; daily summaries hold counts only
const MAX_RANGE_DAYS = 400;

// Referrer → category. Only the category is kept, never the URL.
const REF_RULES = [
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|fb\.watch)$/, 'facebook'],
  [/(^|\.)messenger\.com$/, 'messenger'],
  [/(^|\.)(instagram\.com)$/, 'instagram'],
  [/(^|\.)(tiktok\.com)$/, 'tiktok'],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'x'],
  [/(^|\.)google\.[a-z.]+$/, 'google'],
  [/(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|yandex\.[a-z]+)$/, 'search'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
];

export const manilaDay = (date = new Date()) =>
  new Date(date.getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);

const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const slug = (s, max = 40) =>
  String(s || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max) || '-';

export function refCategory(host, selfHost) {
  const h = String(host || '').toLowerCase().replace(/^www\./, '').slice(0, 253);
  if (!h || !/^[a-z0-9.-]+$/.test(h)) return 'direct';
  if (selfHost && h === String(selfHost).toLowerCase().replace(/^www\./, '')) return 'direct';
  for (const [re, name] of REF_RULES) if (re.test(h)) return name;
  return 'other';
}

const bucketOf = (n) => {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > 500) return '-';
  if (x === 0) return '0';
  if (x <= 3) return '1-3';
  if (x <= 6) return '4-6';
  if (x <= 10) return '7-10';
  return '11+';
};

// Turns an untrusted payload + edge geo into a blob key, or null if invalid.
export function eventKey(payload, { geo = {}, selfHost = '', now = new Date(), rand = Math.random } = {}) {
  if (!payload || typeof payload !== 'object') return null;
  const type = payload.t;
  if (!EVENT_TYPES.includes(type)) return null;
  const device = Object.hasOwn(DEVICES, payload.d) ? payload.d : 'd';
  const visitor = payload.v === 'r' ? 'r' : 'n';
  const cc = slug(geo?.country?.code, 2);
  const city = slug(geo?.city);
  const ref = type === 'visit' ? refCategory(payload.ref, selfHost) : '-';
  const bucket = type === 'check_done' ? bucketOf(payload.n) : '-';
  const id = `${now.getTime().toString(36)}${Math.floor(rand() * 2 ** 32).toString(36)}`;
  return `e/${manilaDay(now)}/${type}/${device}/${visitor}/${cc}.${city}/${ref}/${bucket}/${id}`;
}

const emptyDay = () => ({ counts: {}, devices: {}, visitors: {}, places: {}, refs: {}, buckets: {} });
const inc = (obj, k, n = 1) => { obj[k] = (obj[k] || 0) + n; };

function foldKey(day, key) {
  const p = key.split('/');
  if (p.length !== 9) return;
  const [, , type, device, visitor, place, ref, bucket] = p;
  if (!EVENT_TYPES.includes(type)) return;
  inc(day.counts, type);
  if (type === 'visit') {
    inc(day.devices, DEVICES[device] || 'desktop');
    inc(day.visitors, visitor === 'r' ? 'returning' : 'new');
    inc(day.places, place);
    inc(day.refs, ref);
  }
  if (type === 'check_done' && BUCKETS.includes(bucket)) inc(day.buckets, bucket);
}

async function listAll(store, prefix) {
  const keys = [];
  for await (const page of store.list({ prefix, paginate: true })) {
    for (const b of page.blobs) keys.push(b.key);
  }
  return keys;
}

async function countDay(store, day) {
  const agg = emptyDay();
  for (const key of await listAll(store, `e/${day}/`)) foldKey(agg, key);
  return agg;
}

// One day's counts. Days older than yesterday are final (late beacons and
// eventually-consistent listing have settled), so they are cached in
// summary/<day> and never recounted.
async function dayStats(store, day, today) {
  if (day < addDays(today, -1)) {
    const cached = await store.get(`summary/${day}`, { type: 'json' });
    if (cached) return cached;
    const agg = await countDay(store, day);
    await store.setJSON(`summary/${day}`, agg);
    return agg;
  }
  return countDay(store, day);
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  const worker = async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

const topEntries = (obj, n) =>
  Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map(([key, count]) => ({ key, count }));

export async function buildStats(store, { days = 30, now = new Date() } = {}) {
  const range = Math.max(1, Math.min(MAX_RANGE_DAYS, Math.floor(Number(days)) || 30));
  const today = manilaDay(now);
  const dayList = Array.from({ length: range }, (_, i) => addDays(today, i - range + 1));
  const perDay = await mapLimit(dayList, 8, (d) => dayStats(store, d, today));

  const total = emptyDay();
  const series = dayList.map((day, i) => {
    const d = perDay[i];
    for (const part of Object.keys(total)) for (const [k, v] of Object.entries(d[part] || {})) inc(total[part], k, v);
    return {
      day,
      visit: d.counts.visit || 0,
      check_start: d.counts.check_start || 0,
      check_done: d.counts.check_done || 0,
    };
  });

  return {
    range,
    today,
    generatedAt: now.toISOString(),
    totals: Object.fromEntries(EVENT_TYPES.map((t) => [t, total.counts[t] || 0])),
    series,
    devices: total.devices,
    visitors: total.visitors,
    places: topEntries(total.places, 15),
    refs: topEntries(total.refs, 10),
    buckets: Object.fromEntries(BUCKETS.map((b) => [b, total.buckets[b] || 0])),
  };
}

// Deletes raw events older than RETENTION_DAYS (a small window per run, so it
// stays cheap; the stats page runs it on each load).
export async function pruneOld(store, { now = new Date(), window = 14 } = {}) {
  const today = manilaDay(now);
  let removed = 0;
  for (let i = 0; i < window; i++) {
    const day = addDays(today, -RETENTION_DAYS - i);
    const keys = await listAll(store, `e/${day}/`);
    if (!keys.length) continue;
    // Make sure the day's summary exists before its raw events go.
    if (!(await store.get(`summary/${day}`, { type: 'json' }))) {
      const agg = emptyDay();
      for (const k of keys) foldKey(agg, k);
      await store.setJSON(`summary/${day}`, agg);
    }
    await mapLimit(keys, 10, (k) => store.delete(k));
    removed += keys.length;
  }
  return removed;
}
