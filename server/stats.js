// Visitor analytics: one counter document per day. No IP addresses or personal data are stored.
import { FieldValue } from "firebase-admin/firestore";
import { firestore, hasFirestoreCredentials } from "./firebase-admin.js";

const COLLECTION = "stats_daily";
export const EVENTS = ["cv_download", "project_visit", "project_source", "project_detail", "hire_me", "contact_login"];
const CVS = ["fullstack", "backend", "it-programmer"];
const DEVICES = ["mobile", "tablet", "desktop"];

/** Calendar day in Indonesian western time (WIB), e.g. "2026-12-04". */
export const dayKey = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(date);

const shiftDay = (day, delta) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
};

/** Normalises a tracking payload; returns null if it should be ignored. */
export function parseHit(body = {}) {
  const type = body.type === "event" ? "event" : body.type === "view" ? "view" : null;
  if (!type) return null;
  const event = type === "event" ? (EVENTS.includes(body.event) ? body.event : null) : null;
  if (type === "event" && !event) return null;
  const host = String(body.referrer || "").toLowerCase().replace(/^www\./, "");
  return {
    type,
    event,
    newVisitor: type === "view" && body.newVisitor === true,
    device: DEVICES.includes(body.device) ? body.device : "desktop",
    referrer: !host ? "direct" : /^[a-z0-9.-]{1,80}$/.test(host) ? host : "other",
    cv: event === "cv_download" && CVS.includes(body.cv) ? body.cv : null,
    projectId: typeof body.projectId === "string" && /^[\w-]{1,64}$/.test(body.projectId) ? body.projectId : null,
  };
}

const emptyDay = (day) => ({ day, views: 0, visitors: 0, ref: {}, dev: {}, evt: {}, proj: {}, cv: {} });
const bump = (obj, key, n = 1) => (obj[key] = (obj[key] || 0) + n);

/** Turns raw day docs into the dashboard payload. */
function summarise(range, docs, projectTitles) {
  const byDay = new Map(docs.map((d) => [d.day, d]));
  const days = range.map((day) => ({ ...emptyDay(day), ...byDay.get(day) }));
  const half = days.length / 2;
  const current = days.slice(half);
  const previous = days.slice(0, half);
  const total = (list) => {
    const t = { views: 0, visitors: 0, ref: {}, dev: {}, evt: {}, proj: {}, cv: {} };
    for (const d of list) {
      t.views += d.views || 0;
      t.visitors += d.visitors || 0;
      for (const k of ["ref", "dev", "evt", "proj", "cv"]) for (const [key, n] of Object.entries(d[k] || {})) bump(t[k], key, n);
    }
    return t;
  };
  const cur = total(current);
  const prev = total(previous);
  const ranked = (obj, label = (k) => k) =>
    Object.entries(obj)
      .map(([key, count]) => ({ key, label: label(key), count }))
      .sort((a, b) => b.count - a.count);

  return {
    days: current.map(({ day, views, visitors }) => ({ day, views, visitors })),
    totals: { views: cur.views, visitors: cur.visitors, events: cur.evt },
    previous: { views: prev.views, visitors: prev.visitors, events: prev.evt },
    referrers: ranked(cur.ref).slice(0, 8),
    devices: ranked(cur.dev),
    projects: ranked(cur.proj, (id) => projectTitles.get(id) || "(project dihapus)").slice(0, 8),
    cvs: ranked(cur.cv),
  };
}

/** Both the current range and the equally long range before it, oldest first. */
const rangeFor = (days) => {
  const today = dayKey();
  return Array.from({ length: days * 2 }, (_, i) => shiftDay(today, i - days * 2 + 1));
};

function firestoreStats() {
  const col = () => firestore().collection(COLLECTION);
  return {
    async record(hit) {
      const inc = FieldValue.increment(1);
      const update = { day: dayKey() };
      if (hit.type === "view") {
        update.views = inc;
        if (hit.newVisitor) update.visitors = inc;
        update.ref = { [hit.referrer]: inc };
        update.dev = { [hit.device]: inc };
      } else {
        update.evt = { [hit.event]: inc };
        if (hit.projectId) update.proj = { [hit.projectId]: inc };
        if (hit.cv) update.cv = { [hit.cv]: inc };
      }
      await col().doc(update.day).set(update, { merge: true });
    },
    async summary(days, projectTitles) {
      const range = rangeFor(days);
      const snaps = await firestore().getAll(...range.map((d) => col().doc(d)));
      return summarise(range, snaps.filter((s) => s.exists).map((s) => s.data()), projectTitles);
    },
  };
}

/** Local development: counters in memory, pre-filled with clearly-labelled sample data. */
function memoryStats() {
  const days = new Map();
  const get = (day) => days.get(day) || days.set(day, emptyDay(day)).get(day);
  let seeded = false;
  const seed = (projectIds) => {
    if (seeded) return;
    seeded = true;
    const refs = ["direct", "google.com", "linkedin.com", "github.com", "instagram.com"];
    const range = rangeFor(90);
    range.forEach((day, i) => {
      const d = get(day);
      const wave = 18 + Math.round(10 * Math.sin(i / 5) + (i % 7 === 5 || i % 7 === 6 ? -8 : 0) + i * 0.15);
      d.views = Math.max(3, wave + (i * 7) % 9);
      d.visitors = Math.max(2, Math.round(d.views * 0.62));
      refs.forEach((r, j) => (d.ref[r] = Math.max(0, Math.round(d.views / (j + 1.6)) - j)));
      d.dev = { mobile: Math.round(d.views * 0.58), desktop: Math.round(d.views * 0.36), tablet: Math.round(d.views * 0.06) };
      d.evt = { cv_download: (i * 3) % 5, project_visit: (i * 5) % 7, project_source: i % 3, hire_me: i % 4 === 0 ? 1 : 0 };
      projectIds.forEach((id, j) => (d.proj[id] = Math.max(0, ((i + j * 3) % 6) - j)));
      d.cv = { fullstack: (i * 3) % 4, backend: i % 3, "it-programmer": i % 2 };
    });
  };
  return {
    sample: true,
    async record(hit) {
      const d = get(dayKey());
      if (hit.type === "view") {
        d.views++;
        if (hit.newVisitor) d.visitors++;
        bump(d.ref, hit.referrer);
        bump(d.dev, hit.device);
      } else {
        bump(d.evt, hit.event);
        if (hit.projectId) bump(d.proj, hit.projectId);
        if (hit.cv) bump(d.cv, hit.cv);
      }
    },
    async summary(n, projectTitles) {
      seed([...projectTitles.keys()]);
      const range = rangeFor(n);
      return summarise(range, range.filter((d) => days.has(d)).map((d) => days.get(d)), projectTitles);
    },
  };
}

export function createStats() {
  if (hasFirestoreCredentials) return firestoreStats();
  if (process.env.LOCAL_DEV === "1") return memoryStats();
  throw new Error("FIREBASE_SERVICE_ACCOUNT belum diisi. Lihat server/README.md.");
}
