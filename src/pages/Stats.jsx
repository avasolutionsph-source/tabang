// /stats: the owner's anonymous usage dashboard. Data comes from /api/stats,
// protected by the STATS_PASSWORD set in Netlify. Counts only; nothing here
// can tell who a visitor is.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Loader2, RefreshCw, LogOut, ShieldCheck, Table2, LineChart } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const KEY = 'tabang-stats-pass'; // sessionStorage: cleared when the tab closes
const RANGES = [
  { days: 7, label: '7 araw' },
  { days: 30, label: '30 araw' },
  { days: 90, label: '90 araw' },
  { days: 400, label: 'Lahat' },
];
const SERIES = [
  { key: 'visit', label: 'Bumisita', color: '#1B72B5' },
  { key: 'check_done', label: 'Natapos ang check', color: '#E4573D' },
];
const REF_LABELS = {
  facebook: 'Facebook',
  messenger: 'Messenger',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  x: 'X / Twitter',
  google: 'Google',
  search: 'Ibang search engine',
  youtube: 'YouTube',
  direct: 'Direkta (link, QR, naka-install)',
  other: 'Ibang website',
};
const DEVICE_LABELS = { mobile: 'Phone', tablet: 'Tablet', desktop: 'Computer' };
const VISITOR_LABELS = { new: 'Unang beses', returning: 'Bumalik' };
const BUCKET_LABELS = { 0: 'Wala', '1-3': '1–3', '4-6': '4–6', '7-10': '7–10', '11+': '11 pataas' };

const fmt = (n) => new Intl.NumberFormat('en-PH').format(n || 0);
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '–');
const dayLabel = (d, long = false) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('fil-PH', long ? { month: 'long', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' });

const titleCase = (s) => s.replace(/(^|-)([a-z])/g, (_, p, c) => (p ? ' ' : '') + c.toUpperCase());
const placeLabel = (key) => {
  const [cc, city] = key.split('.');
  if (!city || city === '-') return cc && cc !== '-' ? `Hindi alam ang lungsod (${cc.toUpperCase()})` : 'Hindi alam';
  return `${titleCase(city)}${cc && cc !== 'ph' && cc !== '-' ? `, ${cc.toUpperCase()}` : ''}`;
};

const niceMax = (v) => {
  if (v <= 5) return 5;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
};

async function fetchStats(password, range) {
  try {
    const res = await fetch(`/api/stats?days=${range}`, {
      headers: { Authorization: `Bearer ${password}` },
      cache: 'no-store',
    });
    if (res.status === 401) return { unauthorized: true, error: 'Mali ang password.' };
    if (res.status === 503) return { error: 'Hindi pa naka-set ang STATS_PASSWORD sa Netlify (Environment variables).' };
    if (!res.ok) return { error: 'Hindi makuha ang datos ngayon. Subukan ulit mamaya.' };
    return { data: await res.json() };
  } catch {
    return { error: 'May problema sa koneksyon.' };
  }
}

/* ---------- pieces ---------- */

const Tile = ({ label, value, note }) => (
  <div className="bg-white border border-line rounded-2xl p-4">
    <p className="text-sm text-muted">{label}</p>
    <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
    {note && <p className="mt-1 text-xs text-muted">{note}</p>}
  </div>
);

const Card = ({ title, children, action }) => (
  <section className="bg-white border border-line rounded-2xl p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3 mb-3">
      <h2 className="font-semibold">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

// Horizontal bars, one series: label left, bar, value at the tip.
const Bars = ({ rows, empty = 'Wala pang datos.' }) => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  const total = rows.reduce((a, r) => a + r.count, 0);
  if (!total) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[minmax(0,8rem)_1fr_3.5rem] sm:grid-cols-[minmax(0,12rem)_1fr_4rem] items-center gap-3 text-sm" title={`${r.label}: ${fmt(r.count)} (${pct(r.count, total)})`}>
          <span className="truncate text-foreground">{r.label}</span>
          <span className="h-3 min-w-0">
            <span className="block h-3 rounded-r bg-primary-500" style={{ width: `${Math.max(1.5, (r.count / max) * 100)}%` }} />
          </span>
          <span className="tabular-nums text-muted">{fmt(r.count)}</span>
        </li>
      ))}
    </ul>
  );
};

// Daily lines: visits + finished checks, one count axis, hover crosshair.
const DailyChart = ({ series }) => {
  const wrap = useRef(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const h = 220;
  const pad = { l: 36, r: 12, t: 12, b: 26 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const n = series.length;
  const max = niceMax(Math.max(1, ...series.flatMap((d) => SERIES.map((s) => d[s.key]))));
  const x = (i) => pad.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const ticks = [0, max / 2, max];
  const labelEvery = Math.ceil(n / Math.max(2, Math.floor(iw / 70)));

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * w;
    const i = Math.round(((px - pad.l) / iw) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  const hv = hover != null ? series[hover] : null;
  const tipLeft = hover != null ? Math.min(Math.max(x(hover), 90), w - 90) : 0;

  return (
    <div>
      <div className="flex flex-wrap gap-4 mb-2 text-sm">
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2 text-muted">
            <svg width="16" height="8" aria-hidden="true"><line x1="0" y1="4" x2="16" y2="4" stroke={s.color} strokeWidth="2" strokeLinecap="round" /></svg>
            {s.label}
          </span>
        ))}
      </div>
      <div ref={wrap} className="relative">
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label="Bilang ng bumisita at natapos ang check bawat araw"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          className="block touch-pan-y"
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="#E3E7EC" strokeWidth="1" />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#6B7280">{fmt(t)}</text>
            </g>
          ))}
          {series.map((d, i) =>
            i % labelEvery === 0 || i === n - 1 ? (
              <text key={d.day} x={x(i)} y={h - 6} textAnchor={i === n - 1 ? 'end' : i === 0 ? 'start' : 'middle'} fontSize="11" fill="#6B7280">
                {dayLabel(d.day)}
              </text>
            ) : null
          )}
          {hover != null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="#9CA3AF" strokeWidth="1" />}
          {SERIES.map((s) => (
            <polyline
              key={s.key}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={series.map((d, i) => `${x(i)},${y(d[s.key])}`).join(' ')}
            />
          ))}
          {SERIES.map((s) => {
            const i = hover ?? n - 1;
            return <circle key={s.key} cx={x(i)} cy={y(series[i][s.key])} r="4" fill={s.color} stroke="#fff" strokeWidth="2" />;
          })}
        </svg>
        {hv && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 bg-white border border-line rounded-xl shadow-sm px-3 py-2 text-xs"
            style={{ left: tipLeft }}
          >
            <p className="font-semibold mb-1">{dayLabel(hv.day, true)}</p>
            {SERIES.map((s) => (
              <p key={s.key} className="flex items-center gap-2 text-muted">
                <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                {s.label}
                <span className="ml-auto pl-3 tabular-nums text-foreground font-medium">{fmt(hv[s.key])}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const DailyTable = ({ series }) => (
  <div className="overflow-x-auto max-h-80 overflow-y-auto">
    <table className="w-full text-sm tabular-nums">
      <thead className="text-muted text-left sticky top-0 bg-white">
        <tr>
          <th className="font-medium py-2 pr-3">Araw</th>
          <th className="font-medium py-2 pr-3 text-right">Bumisita</th>
          <th className="font-medium py-2 pr-3 text-right">Nagsimula</th>
          <th className="font-medium py-2 text-right">Natapos</th>
        </tr>
      </thead>
      <tbody>
        {[...series].reverse().map((d) => (
          <tr key={d.day} className="border-t border-line">
            <td className="py-2 pr-3">{dayLabel(d.day, true)}</td>
            <td className="py-2 pr-3 text-right">{fmt(d.visit)}</td>
            <td className="py-2 pr-3 text-right">{fmt(d.check_start)}</td>
            <td className="py-2 text-right">{fmt(d.check_done)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ---------- page ---------- */

const Stats = () => {
  const [pass, setPass] = useState(() => sessionStorage.getItem(KEY) || '');
  const [input, setInput] = useState('');
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [state, setState] = useState(() => (sessionStorage.getItem(KEY) ? 'loading' : 'idle')); // idle | loading | error
  const [error, setError] = useState('');
  const [asTable, setAsTable] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    document.title = 'Bilang · Tabang';
    return () => meta.parentNode?.removeChild(meta);
  }, []);

  // Fetch on login, range change or refresh (nonce). State is set only in
  // the promise callback; callers set 'loading' beforehand.
  useEffect(() => {
    if (!pass) return undefined;
    let alive = true;
    fetchStats(pass, days).then((r) => {
      if (!alive) return;
      if (r.data) {
        setData(r.data);
        setError('');
        setState('idle');
        return;
      }
      if (r.unauthorized) {
        sessionStorage.removeItem(KEY);
        setPass('');
      }
      setError(r.error);
      setState('error');
    });
    return () => {
      alive = false;
    };
  }, [pass, days, nonce]);

  const login = (e) => {
    e.preventDefault();
    if (!input) return;
    sessionStorage.setItem(KEY, input);
    setState('loading');
    setError('');
    setPass(input);
    setInput('');
  };

  const logout = () => {
    sessionStorage.removeItem(KEY);
    setPass('');
    setData(null);
  };

  const view = useMemo(() => {
    if (!data) return null;
    const t = data.totals;
    const toRows = (obj, labels) => Object.entries(obj || {}).map(([key, count]) => ({ key, count, label: labels[key] || key })).sort((a, b) => b.count - a.count);
    return {
      t,
      saved: t.save_image + t.save_pdf,
      refs: (data.refs || []).map((r) => ({ ...r, label: REF_LABELS[r.key] || r.key })),
      places: (data.places || []).map((r) => ({ ...r, label: placeLabel(r.key) })),
      devices: toRows(data.devices, DEVICE_LABELS),
      visitors: toRows(data.visitors, VISITOR_LABELS),
      buckets: Object.keys(BUCKET_LABELS).map((key) => ({ key, count: data.buckets?.[key] || 0, label: BUCKET_LABELS[key] })),
    };
  }, [data]);

  if (!pass) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center px-5">
        <BrandLogo className="mb-8" />
        <form onSubmit={login} className="w-full max-w-sm bg-white border border-line rounded-2xl p-6">
          <Lock className="w-5 h-5 text-primary-500" />
          <h1 className="mt-3 text-lg font-semibold">Bilang ng gumamit</h1>
          <p className="mt-1 text-sm text-muted">Para lang sa may-ari ng Tabang.</p>
          <label htmlFor="pw" className="block mt-5 text-sm font-medium">Password</label>
          <input
            id="pw"
            type="password"
            autoComplete="current-password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="mt-1.5 w-full px-3.5 py-3 border border-line rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button type="submit" className="mt-4 w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition">
            Buksan
          </button>
        </form>
        <Link to="/" className="mt-6 text-sm text-muted hover:text-primary-600">Bumalik sa Tabang</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="bg-white border-b border-line">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between gap-3">
          <Link to="/"><BrandLogo /></Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setState('loading');
                setNonce((n) => n + 1);
              }} className="p-2.5 rounded-xl border border-line hover:border-primary-200" aria-label="I-refresh">
              <RefreshCw className={`w-4 h-4 ${state === 'loading' ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={logout} className="p-2.5 rounded-xl border border-line hover:border-primary-200" aria-label="Mag-logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Bilang ng gumamit</h1>
            {data && <p className="text-sm text-muted mt-1">Hanggang {dayLabel(data.today, true)} (oras sa Pilipinas)</p>}
          </div>
          <div className="inline-flex bg-white border border-line rounded-xl p-1" role="group" aria-label="Saklaw">
            {RANGES.map((r) => (
              <button
                key={r.days}
                onClick={() => {
                  if (r.days === days) return;
                  setState('loading');
                  setDays(r.days);
                }}
                aria-pressed={days === r.days}
                className={`px-3 py-1.5 text-sm rounded-lg transition ${days === r.days ? 'bg-primary-500 text-white font-semibold' : 'text-muted hover:text-foreground'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="bg-white border border-line rounded-2xl p-4 text-sm text-red-600">{error}</p>}
        {!data && state === 'loading' && (
          <p className="flex items-center gap-2 text-sm text-muted"><Loader2 className="w-4 h-4 animate-spin" /> Kinukuha ang datos...</p>
        )}

        {view && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Tile label="Bumisita" value={fmt(view.t.visit)} note="Pagbisita, hindi tao" />
              <Tile label="Nagsimula ng check" value={fmt(view.t.check_start)} />
              <Tile label="Natapos ang check" value={fmt(view.t.check_done)} note={`${pct(view.t.check_done, view.t.check_start)} ng nagsimula`} />
              <Tile label="Nag-save ng resulta" value={fmt(view.saved)} note={`${fmt(view.t.save_image)} larawan · ${fmt(view.t.save_pdf)} print/PDF`} />
            </div>

            <Card
              title="Bawat araw"
              action={
                <button onClick={() => setAsTable((v) => !v)} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary-600">
                  {asTable ? <LineChart className="w-4 h-4" /> : <Table2 className="w-4 h-4" />}
                  {asTable ? 'Tsart' : 'Talahanayan'}
                </button>
              }
            >
              {asTable ? <DailyTable series={data.series} /> : <DailyChart series={data.series} />}
            </Card>

            <div className="grid lg:grid-cols-2 gap-4">
              <Card title="Saan nanggaling"><Bars rows={view.refs} /></Card>
              <Card title="Lugar (tantiya)">
                <Bars rows={view.places} />
                <p className="mt-3 text-xs text-muted">Hula ng network batay sa koneksyon, hindi eksakto. Madalas lumalabas na Manila ang mobile data.</p>
              </Card>
              <Card title="Gamit na device"><Bars rows={view.devices} /></Card>
              <Card title="Bago o bumalik"><Bars rows={view.visitors} /></Card>
              <Card title="Ilang programa ang tugma sa resulta">
                <Bars rows={view.buckets} empty="Wala pang natapos na check." />
              </Card>
              <Card title="Na-install ang app">
                <p className="text-3xl font-semibold tabular-nums">{fmt(view.t.install)}</p>
                <p className="mt-1 text-sm text-muted">Beses na idinagdag sa home screen (Android/Chrome lang ang nakakabilang).</p>
              </Card>
            </div>

            <div className="flex gap-2 text-xs text-muted leading-relaxed pt-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-primary-500" />
              <p>
              Bilang lang ito. Walang pangalan, sagot, IP address o cookie na naitatala, kaya hindi malalaman kung sino ang
              gumamit. Hindi rin nabibilang ang naka-Do Not Track o nag-opt out. Tingnan ang <Link to="/privacy" className="underline">Patakaran sa Privacy</Link>.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Stats;
