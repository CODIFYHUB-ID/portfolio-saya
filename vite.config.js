import path from "path"
import { fileURLToPath } from "url"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

// --- DEFINISI __DIRNAME UNTUK ESM ---
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  plugins: [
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
})