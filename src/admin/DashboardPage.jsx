import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, LayoutDashboard, Minus, RefreshCw } from "lucide-react";
import { ACCENT, btnGhost, PageHeader, panel, Tabs } from "./ui";

const RANGES = [
  { value: 7, label: "7 hari" },
  { value: 30, label: "30 hari" },
  { value: 90, label: "90 hari" },
];

const EVENT_LABELS = {
  cv_download: "Download CV",
  project_visit: "Klik Visit project",
  project_source: "Klik Source project",
  project_detail: "Buka detail project",
  hire_me: "Klik Hire Me",
  contact_login: "Login chat",
};
const CV_LABELS = { fullstack: "CV Fullstack Developer", backend: "CV Backend Developer", "it-programmer": "CV IT Programmer" };
const DEVICE_LABELS = { mobile: "HP", desktop: "Desktop", tablet: "Tablet" };
const REF_LABELS = { direct: "Langsung / tidak diketahui", other: "Lainnya" };

const fmt = new Intl.NumberFormat("id-ID");
const fmtDay = (day, opts = { day: "numeric", month: "short" }) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("id-ID", { ...opts, timeZone: "UTC" });

export default function DashboardPage({ api }) {
  const [range, setRange] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api(`/admin/stats?days=${range}`)
      .then((d) => !cancelled && (setData(d), setError("")))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [api, range, reload]);

  const ev = (d, k) => d?.events?.[k] || 0;
  const clicks = (d) => ev(d, "project_visit") + ev(d, "project_source");

  return (
    <div className="max-w-6xl space-y-8">
      <PageHeader
        crumb="Dashboard"
        title="Dashboard"
        icon={LayoutDashboard}
        actions={
          <button className={btnGhost} onClick={() => setReload((n) => n + 1)}>
            <RefreshCw size={16} /> Muat ulang
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-4">
        <Tabs value={range} onChange={(v) => (setData(null), setRange(v))} options={RANGES} />
        {data?.sample && (
          <span className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5">
            Mode lokal: angka di bawah adalah data contoh
          </span>
        )}
      </div>

      {error && <p className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-xl px-4 py-2">{error}</p>}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile label="Kunjungan" value={data?.totals.views} prev={data?.previous.views} />
        <StatTile label="Pengunjung unik" value={data?.totals.visitors} prev={data?.previous.visitors} />
        <StatTile label="Download CV" value={data && ev(data.totals, "cv_download")} prev={data && ev(data.previous, "cv_download")} />
        <StatTile label="Klik project" value={data && clicks(data.totals)} prev={data && clicks(data.previous)} />
      </section>

      <VisitsChart days={data?.days} />

      <section className="grid md:grid-cols-2 gap-4">
        <RankedList title="Sumber kunjungan" items={data?.referrers} label={(i) => REF_LABELS[i.key] || i.label} />
        <RankedList title="Perangkat" items={data?.devices} label={(i) => DEVICE_LABELS[i.key] || i.key} />
        <RankedList title="Project paling banyak diklik" items={data?.projects} label={(i) => i.label} empty="Belum ada klik project." />
        <RankedList title="CV yang diunduh" items={data?.cvs} label={(i) => CV_LABELS[i.key] || i.key} empty="Belum ada CV diunduh." />
        <RankedList
          title="Klik tombol"
          items={data && Object.entries(data.totals.events).map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count)}
          label={(i) => EVENT_LABELS[i.key] || i.key}
          empty="Belum ada klik."
        />
      </section>

      <p className="text-xs text-zinc-600">
        Dibandingkan dengan {range} hari sebelumnya. Tanggal memakai WIB. Pengunjung unik dihitung per browser per hari,
        tanpa cookie dan tanpa menyimpan IP.
      </p>
    </div>
  );
}

function StatTile({ label, value, prev }) {
  const loading = value === undefined || value === null;
  const delta = !loading && prev ? Math.round(((value - prev) / prev) * 100) : null;
  const Icon = delta === null || delta === 0 ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <div className={`${panel} p-5 space-y-3 min-w-0`}>
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="text-3xl font-semibold tracking-tight text-white tabular-nums">{loading ? "–" : fmt.format(value)}</p>
      <p className="flex items-center gap-1 text-xs text-zinc-400">
        <Icon size={14} />
        {delta === null ? "Belum ada pembanding" : `${delta > 0 ? "+" : ""}${delta}% dari periode sebelumnya`}
      </p>
    </div>
  );
}

const H = 260;
const pad = { top: 16, right: 8, bottom: 28, left: 40 };

/** Daily visits as a single-series column chart with hover tooltip and a table view. */
function VisitsChart({ days }) {
  const [view, setView] = useState("chart");
  const [hover, setHover] = useState(null);
  const wrap = useRef(null);
  const [width, setWidth] = useState(800);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(320, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);

  const geo = useMemo(() => {
    if (!days?.length) return null;
    const max = Math.max(1, ...days.map((d) => d.views));
    const step = niceStep(max / 4);
    const top = Math.ceil(max / step) * step;
    const plotW = width - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const band = plotW / days.length;
    const barW = Math.max(2, Math.min(24, band - 2)); // capped at 24px, ≥2px surface gap between bars
    const y = (v) => pad.top + plotH - (v / top) * plotH;
    const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
    const labelEvery = Math.ceil(days.length / Math.max(2, Math.floor(plotW / 70)));
    return { band, barW, y, ticks, plotW, labelEvery, base: pad.top + plotH };
  }, [days, width]);

  return (
    <section className={`${panel} p-5 md:p-6 space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Kunjungan per hari</h2>
          <p className="text-sm text-zinc-500">Jumlah halaman portfolio dibuka</p>
        </div>
        <Tabs
          value={view}
          onChange={setView}
          options={[
            { value: "chart", label: "Grafik" },
            { value: "table", label: "Tabel" },
          ]}
        />
      </div>

      {!days ? (
        <div className="h-[260px] rounded-xl bg-[#141416] animate-pulse" />
      ) : view === "table" ? (
        <div className="max-h-[320px] overflow-y-auto rounded-xl border border-[#26262b]">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[#1c1c20] text-zinc-400">
              <tr>
                <th className="text-left font-medium px-4 py-2">Tanggal</th>
                <th className="text-right font-medium px-4 py-2">Kunjungan</th>
                <th className="text-right font-medium px-4 py-2">Pengunjung unik</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-t border-[#232327] text-zinc-200">
                  <td className="px-4 py-2">{fmtDay(d.day, { weekday: "short", day: "numeric", month: "short" })}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{fmt.format(d.views)}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{fmt.format(d.visitors)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={wrap} className="relative" onMouseLeave={() => setHover(null)}>
          <svg width="100%" height={H} viewBox={`0 0 ${width} ${H}`} role="img" aria-label="Grafik kunjungan per hari">
            {geo.ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={geo.y(t)} y2={geo.y(t)} stroke="#26262b" strokeWidth="1" />
                <text x={pad.left - 8} y={geo.y(t)} dy="0.32em" textAnchor="end" className="fill-zinc-500 text-[11px] tabular-nums">
                  {fmt.format(t)}
                </text>
              </g>
            ))}
            {days.map((d, i) => {
              const cx = pad.left + geo.band * i + geo.band / 2;
              const x = cx - geo.barW / 2;
              const top = geo.y(d.views);
              const h = geo.base - top;
              const r = Math.min(4, geo.barW / 2, h);
              const active = hover === i;
              return (
                <g key={d.day}>
                  {h > 0 && (
                    <path
                      d={`M${x},${geo.base} V${top + r} Q${x},${top} ${x + r},${top} H${x + geo.barW - r} Q${x + geo.barW},${top} ${x + geo.barW},${top + r} V${geo.base} Z`}
                      fill={ACCENT}
                      opacity={hover === null || active ? 1 : 0.45}
                    />
                  )}
                  {i % geo.labelEvery === 0 && (
                    <text x={cx} y={H - 8} textAnchor="middle" className="fill-zinc-500 text-[11px]">
                      {fmtDay(d.day)}
                    </text>
                  )}
                  {/* Hit target wider than the bar */}
                  <rect
                    x={pad.left + geo.band * i}
                    y={pad.top}
                    width={geo.band}
                    height={geo.base - pad.top}
                    fill="transparent"
                    tabIndex={0}
                    aria-label={`${fmtDay(d.day)}: ${d.views} kunjungan, ${d.visitors} pengunjung unik`}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    className="outline-none"
                  />
                </g>
              );
            })}
            <line x1={pad.left} x2={width - pad.right} y1={geo.base} y2={geo.base} stroke="#3a3a40" />
          </svg>

          {hover !== null && days[hover] && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl border border-[#34343a] bg-[#1c1c20] px-3 py-2 text-xs shadow-xl"
              style={{
                left: Math.min(Math.max(pad.left + geo.band * hover + geo.band / 2, 80), width - 80),
                top: geo.y(days[hover].views) - 8,
              }}
            >
              <p className="text-zinc-400 mb-1">{fmtDay(days[hover].day, { weekday: "long", day: "numeric", month: "long" })}</p>
              <p className="flex items-center gap-2 text-white">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: ACCENT }} />
                <span className="tabular-nums font-semibold">{fmt.format(days[hover].views)}</span> kunjungan
              </p>
              <p className="text-zinc-300 pl-[18px] tabular-nums">{fmt.format(days[hover].visitors)} pengunjung unik</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function niceStep(raw) {
  const pow = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

function RankedList({ title, items, label, empty = "Belum ada data." }) {
  const max = Math.max(1, ...(items || []).map((i) => i.count));
  return (
    <div className={`${panel} p-5 space-y-4`}>
      <h3 className="font-semibold text-white">{title}</h3>
      {!items ? (
        <div className="h-24 rounded-xl bg-[#141416] animate-pulse" />
      ) : !items.length || items.every((i) => !i.count) ? (
        <p className="text-sm text-zinc-500">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {items
            .filter((i) => i.count > 0)
            .map((i) => (
              <li key={i.key} className="space-y-1.5">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-zinc-300 truncate">{label(i)}</span>
                  <span className="text-zinc-200 tabular-nums">{fmt.format(i.count)}</span>
                </div>
                <div className="h-2 rounded-full bg-[#232327] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(i.count / max) * 100}%`, background: ACCENT }} />
                </div>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
