import path from "path"
import { fileURLToPath } from "url"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

// --- DEFINISI __DIRNAME UNTUK ESM ---
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Serve the admin panel at /admin (and /admin/...) instead of /admin.html, in dev and preview.
// Production on Vercel does the same through "cleanUrls" in vercel.json.
function adminCleanUrl() {
  const rewrite = (req, res, next) => {
    const [pathname, query = ""] = req.url.split("?");
    if (pathname === "/admin.html") {
      res.statusCode = 301;
      res.setHeader("Location", `/admin${query ? `?${query}` : ""}`);
      return res.end();
    }
    if (pathname === "/admin" || pathname === "/admin/") req.url = `/admin.html${query ? `?${query}` : ""}`;
    next();
  };
  return {
    name: "admin-clean-url",
    // Block bodies on purpose: a returned value would be treated by Vite as a post-middleware hook.
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig({
  plugins: [
    adminCleanUrl(),
    react(),
    tailwindcss(),
  ],
  // --- IZINKAN FILE 3D (.glb) ---
  assetsInclude: ['**/*.glb'], 
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Two pages: the portfolio (index.html) and the admin panel (admin.html).
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        admin: path.resolve(__dirname, "admin.html"),
      },
    },
  },
  // During `npm run dev`, forward /api to the Express server (`npm run dev:api` or `dev:api:local`).
  server: {
    proxy: { "/api": `http://localhost:${process.env.API_PORT || 3001}`, "/uploads": `http://localhost:${process.env.API_PORT || 3001}` },
  },
  preview: {
    proxy: { "/api": `http://localhost:${process.env.API_PORT || 3001}`, "/uploads": `http://localhost:${process.env.API_PORT || 3001}` },
  },
})