import express from "express";
import { requireAdmin } from "./auth.js";
import { createStore } from "./store.js";
import { createStats, parseHit } from "./stats.js";
import { MAX_UPLOAD_BYTES, UPLOAD_DIR, mediaKind, removeUpload, upload } from "./uploads.js";

let store;
let stats;
const getStore = () => (store ??= createStore());
const getStats = () => (stats ??= createStats());

// Small per-instance rate limit for the public tracking endpoint (60 hits/minute per IP).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > 60_000) {
    hits.set(ip, { start: now, count: 1 });
    if (hits.size > 5000) hits.clear();
    return false;
  }
  return ++entry.count > 60;
}

const CATEGORIES = ["web", "app"];
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validates and normalises a project payload. Returns { data } or { error }. */
function parseProject(body = {}) {
  const data = {
    title: str(body.title, 120),
    category: str(body.category, 10),
    description: str(body.description, 2000),
    image: str(body.image, 500),
    duration: str(body.duration, 40),
    link: str(body.link, 500) || "#",
    github: str(body.github, 500) || "#",
    tech: (Array.isArray(body.tech) ? body.tech : String(body.tech || "").split(","))
      .map((t) => str(t, 40))
      .filter(Boolean)
      .slice(0, 12),
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    // Gallery: images and videos shown on the project detail page (first image = cover).
    media: (Array.isArray(body.media) ? body.media : [])
      .map((m) => ({ type: m?.type === "video" ? "video" : "image", url: str(m?.url, 500) }))
      .filter((m) => m.url)
      .slice(0, 30),
  };
  if (!data.title) return { error: "Judul wajib diisi." };
  if (!CATEGORIES.includes(data.category)) return { error: "Kategori harus 'web' atau 'app'." };
  const isUrl = (v) => !v || v === "#" || v.startsWith("/") || /^https?:\/\//i.test(v);
  for (const key of ["image", "link", "github"]) {
    if (!isUrl(data[key])) return { error: `${key} harus berupa URL (https://...) atau path yang diawali "/".` };
  }
  if (data.media.some((m) => !isUrl(m.url))) return { error: "URL media harus https://... atau path yang diawali \"/\"." };
  // Cover image for cards and social previews: first image in the gallery unless set explicitly.
  if (!data.image) data.image = data.media.find((m) => m.type === "image")?.url || "";
  return { data };
}

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "200kb" }));
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "7d", fallthrough: false }));

const api = express.Router();

api.get("/health", (_req, res) => res.json({ ok: true, store: getStore().kind }));

// Public: list projects for the portfolio. Cached briefly at the CDN edge.
api.get(
  "/projects",
  wrap(async (_req, res) => {
    const items = await getStore().list();
    res.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
    res.json(items);
  })
);

// Public: page views and button clicks from the portfolio (sent with navigator.sendBeacon).
api.post(
  "/track",
  wrap(async (req, res) => {
    const ip = req.get("x-forwarded-for")?.split(",")[0].trim() || req.socket.remoteAddress || "?";
    const hit = parseHit(req.body);
    if (hit && !rateLimited(ip) && !/bot|crawl|spider|preview|headless/i.test(req.get("user-agent") || "")) {
      await getStats().record(hit);
    }
    res.status(204).end();
  })
);

// Admin-only below.
api.get("/admin/me", requireAdmin, (req, res) => res.json({ email: req.admin.email }));

api.get(
  "/admin/stats",
  requireAdmin,
  wrap(async (req, res) => {
    const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const projects = await getStore().list();
    const titles = new Map(projects.map((p) => [p.id, p.title]));
    const summary = await getStats().summary(days, titles);
    res.set("Cache-Control", "no-store");
    res.json({ ...summary, rangeDays: days, sample: Boolean(getStats().sample) });
  })
);

// Admin: upload images/videos (field "files", up to 10 at once, 20 MB each).
api.post("/admin/upload", requireAdmin, (req, res) => {
  upload.array("files", 10)(req, res, (err) => {
    if (err) {
      const msg =
        err.code === "LIMIT_FILE_SIZE"
          ? `File terlalu besar. Maksimal ${MAX_UPLOAD_BYTES / 1024 / 1024} MB per file.`
          : err.code === "LIMIT_FILE_COUNT"
            ? "Maksimal 10 file sekali upload."
            : err.message || "Upload gagal.";
      return res.status(err.status || 400).json({ error: msg });
    }
    res.status(201).json((req.files || []).map((f) => ({ type: mediaKind(f.mimetype), url: `/uploads/${f.filename}`, size: f.size })));
  });
});

// Admin: delete an uploaded file (only /uploads/... paths).
api.delete(
  "/admin/upload",
  requireAdmin,
  wrap(async (req, res) => {
    removeUpload(req.body?.url);
    res.status(204).end();
  })
);

api.post(
  "/projects",
  requireAdmin,
  wrap(async (req, res) => {
    const { data, error } = parseProject(req.body);
    if (error) return res.status(400).json({ error });
    res.status(201).json(await getStore().create(data));
  })
);

api.put(
  "/projects/:id",
  requireAdmin,
  wrap(async (req, res) => {
    const { data, error } = parseProject(req.body);
    if (error) return res.status(400).json({ error });
    const updated = await getStore().update(req.params.id, data);
    if (!updated) return res.status(404).json({ error: "Project tidak ditemukan." });
    res.json(updated);
  })
);

api.delete(
  "/projects/:id",
  requireAdmin,
  wrap(async (req, res) => {
    const ok = await getStore().remove(req.params.id);
    if (!ok) return res.status(404).json({ error: "Project tidak ditemukan." });
    res.status(204).end();
  })
);

app.use("/api", api);
app.use("/api", (_req, res) => res.status(404).json({ error: "Endpoint tidak ditemukan." }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server." });
});

export default app;
