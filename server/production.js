// Production server for Node.js hosting (Hostinger / cPanel "Node.js app", VPS, etc.).
// Serves the built site (dist/), the Express API (/api), SEO files (robots.txt, sitemap.xml)
// and per-page meta tags so Google and social previews see real titles and descriptions.
//
//   npm run build   (once, creates dist/)
//   npm start       (runs server.js, which calls startServer() from this file)
// No top-level await anywhere in this file: LiteSpeed (Hostinger) loads the entry with require().
import { ROOT } from "./env.js"; // must stay the first import: loads .env.production
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import compression from "compression";
import api from "./app.js";
import { createStore, loadSeed } from "./store.js";

const DIST = join(ROOT, "dist");
const SITE_URL = (process.env.SITE_URL || "https://rendy-krisna.my.id").replace(/\/+$/, "");
const DEFAULT_ORIGIN = "https://rendy-krisna.my.id";
const PORT = Number(process.env.PORT) || 3000;

// ------------------------------------------------------------------ helpers
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slugify = (t = "") =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const abs = (url) => (!url ? `${SITE_URL}/og-image.jpg` : /^https?:\/\//.test(url) ? url : `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`);
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

let template = ""; // dist/index.html, loaded in startServer()
// Projects (cached 60s) for sitemap, project pages and crawlable home links.
let store;
let cache = { at: 0, items: [] };
async function getProjects() {
  if (Date.now() - cache.at < 60_000) return cache.items;
  try {
    store ??= createStore();
    cache = { at: Date.now(), items: await store.list() };
  } catch (err) {
    console.error("Gagal mengambil project, memakai data bawaan:", err.message);
    cache = { at: Date.now(), items: loadSeed() };
  }
  return cache.items;
}

/** Fills the HTML template with page-specific meta tags and crawlable fallback content. */
function render({ title, description, path, image, jsonLd, body, noindex }) {
  const url = `${SITE_URL}${path}`;
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(description)}`);
  if (image) {
    html = html
      .replace(/(<meta property="og:image" content=")[^"]*/, `$1${esc(abs(image))}`)
      .replace(/(<meta name="twitter:image" content=")[^"]*/, `$1${esc(abs(image))}`)
      .replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, "");
  }
  if (noindex) html = html.replace(/(<meta name="robots" content=")[^"]*/, "$1noindex, follow");
  const extraHead = jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>` : "";
  return html.replace("<!--app-head-->", extraHead).replace("<!--app-html-->", body || "");
}

// Static HTML inside #root: what crawlers without JavaScript see. React replaces it on load.
const homeBody = (projects) => `
<main style="max-width:860px;margin:0 auto;padding:120px 24px;font-family:Poppins,Arial,sans-serif;color:#d4d4d8;background:#000">
  <h1 style="color:#fff">Muhammad Rendy Krisna — Fullstack Developer</h1>
  <p>Fullstack Developer di Medan dengan 3+ tahun pengalaman membangun aplikasi web dengan React, Next.js, Node.js, Express.js dan Laravel, serta mengintegrasikan AI (LLM, agentic AI), otomasi, SEO dan GEO. 30+ project untuk BUMN, korporasi, instansi pemerintah dan UMKM.</p>
  <h2 style="color:#fff">Project</h2>
  <ul>${projects.map((p) => `<li><a href="/project/${slugify(p.title)}">${esc(p.title)}</a> — ${esc(clip(p.description || "", 140))}</li>`).join("")}</ul>
  <p><a href="/cv/fullstack-developer.pdf">CV Fullstack Developer</a> · <a href="/cv/backend-developer.pdf">CV Backend Developer</a> · <a href="/cv/it-programmer.pdf">CV IT Programmer</a></p>
</main>`;

const projectBody = (p) => `
<main style="max-width:860px;margin:0 auto;padding:120px 24px;font-family:Poppins,Arial,sans-serif;color:#d4d4d8;background:#000">
  <p><a href="/#projects">← Kembali ke Projects</a></p>
  <h1 style="color:#fff">${esc(p.title)}</h1>
  ${(p.media?.length ? p.media : p.image ? [{ type: "image", url: p.image }] : [])
    .map((m, i) =>
      m.type === "video"
        ? `<video src="${esc(m.url)}" controls preload="none" style="max-width:100%"></video>`
        : `<img src="${esc(m.url)}" alt="${esc(p.title)} ${i + 1}" style="max-width:100%" />`
    )
    .join("")}
  <p>${esc(p.description || "")}</p>
  <p>Teknologi: ${esc((p.tech || []).join(", "))}</p>
</main>`;

// ------------------------------------------------------------------ server
export function startServer() {
if (!existsSync(join(DIST, "index.html"))) {
  console.error("dist/ belum ada. Jalankan `npm run build` dulu.");
  process.exit(1);
}
template = readFileSync(join(DIST, "index.html"), "utf8");
if (SITE_URL !== DEFAULT_ORIGIN) template = template.split(DEFAULT_ORIGIN).join(SITE_URL);
if (process.env.GOOGLE_SITE_VERIFICATION) {
  template = template.replace(
    "<!--app-head-->",
    `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}" />
  <!--app-head-->`
  );
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(compression());
app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  });
  next();
});

// Optional: redirect http→https and www→canonical host. Off by default because many shared hosts
// already do this at the proxy; turn on with CANONICAL_REDIRECT=1 if your host does not.
if (process.env.CANONICAL_REDIRECT === "1") {
  const want = new URL(SITE_URL);
  app.use((req, res, next) => {
    const host = req.get("host") || "";
    if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) return next();
    if (req.protocol !== want.protocol.replace(":", "") || host !== want.host) {
      return res.redirect(301, `${SITE_URL}${req.originalUrl}`);
    }
    next();
  });
}

app.use(api); // /api/...

app.get("/robots.txt", (_req, res) => {
  res.type("text/plain").send(
    ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api/", "", `Sitemap: ${SITE_URL}/sitemap.xml`, ""].join("\n")
  );
});

app.get("/sitemap.xml", async (_req, res) => {
  const projects = await getProjects();
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: today, priority: "1.0" },
    ...projects.map((p) => ({
      loc: `${SITE_URL}/project/${slugify(p.title)}`,
      lastmod: (p.updatedAt || today).slice(0, 10),
      priority: "0.8",
    })),
  ];
  res
    .type("application/xml")
    .set("Cache-Control", "public, max-age=3600")
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`)
        .join("\n")}\n</urlset>\n`
    );
});

// Admin panel at /admin, never indexed.
app.get("/admin.html", (req, res) => res.redirect(301, "/admin" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "")));
app.get(["/admin", "/admin/"], (_req, res) => {
  res.set({ "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-cache" }).sendFile(join(DIST, "admin.html"));
});

// Hashed build assets: cache for a year. Other public files: 1 day.
app.use(
  "/assets",
  express.static(join(DIST, "assets"), { immutable: true, maxAge: "1y", fallthrough: false })
);
app.use(express.static(DIST, { index: false, maxAge: "1d" }));

const sendHtml = (res, status, html) =>
  res.status(status).set({ "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" }).send(html);

app.get("/", async (_req, res) => {
  sendHtml(res, 200, render({
    title: "Muhammad Rendy Krisna | Fullstack Developer React, Node.js & AI",
    description:
      "Portfolio Muhammad Rendy Krisna, Fullstack Developer di Medan. Membangun aplikasi web dengan React, Next.js, Node.js, Express, Laravel, serta integrasi AI, otomasi, SEO dan GEO. 30+ project untuk BUMN, korporasi, dan UMKM.",
    path: "/",
    body: homeBody(await getProjects()),
  }));
});

app.get("/project/:slug", async (req, res) => {
  const projects = await getProjects();
  const p = projects.find((x) => slugify(x.title) === req.params.slug.toLowerCase());
  if (!p) {
    return sendHtml(res, 404, render({
      title: "Project tidak ditemukan | Rendy Krisna",
      description: "Project ini tidak ditemukan.",
      path: req.path,
      noindex: true,
    }));
  }
  const path = `/project/${slugify(p.title)}`;
  sendHtml(res, 200, render({
    title: `${p.title} | Project Rendy Krisna`,
    description: clip(p.description || `Project ${p.title} oleh Muhammad Rendy Krisna.`, 158),
    path,
    image: p.image,
    body: projectBody(p),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: p.title,
      description: p.description,
      url: `${SITE_URL}${path}`,
      image: abs(p.image),
      keywords: (p.tech || []).join(", "),
      creator: { "@id": `${SITE_URL}/#person` },
      ...(p.link && p.link !== "#" ? { sameAs: p.link } : {}),
    },
  }));
});

// Anything else: real 404 (keeps soft-404s out of Google), still rendered by the app.
app.use((req, res) => {
  sendHtml(res, 404, render({ title: "Halaman tidak ditemukan | Rendy Krisna", description: "Halaman tidak ditemukan.", path: req.path, noindex: true }));
});

const server = app.listen(PORT, () => console.log(`Portfolio berjalan di port ${PORT} (${SITE_URL})`));
return { app, server };
}

// `node server/production.js` starts directly; `server.js` (the hosting entry) calls startServer().
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) startServer();
