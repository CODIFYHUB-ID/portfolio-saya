// Entry file for Node.js hosting panels that expect "server.js" in the project root
// (Hostinger: Preset "Express", Entry file "server.js").
//
// Hostinger runs apps through LiteSpeed, which loads this file with require(). That only works for
// ES modules WITHOUT top-level await, so everything here (and in server/) is synchronous at load time.
//
// dist/ is built locally (`npm run build`) and committed: shared hosting kills long CPU-heavy
// processes, so building inside the web server there fails ("The service was stopped").
// Auto-build only when explicitly allowed (AUTO_BUILD=1), e.g. on a VPS.
import { ROOT } from "./server/env.js"; // loads .env.production first
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { startServer } from "./server/production.js";

if (!existsSync(join(ROOT, "dist", "index.html"))) {
  if (process.env.AUTO_BUILD !== "1") {
    console.error("dist/ tidak ditemukan. Jalankan `npm run build` di komputer, commit folder dist/, lalu push.");
    process.exit(1);
  }
  console.log("dist/ belum ada, menjalankan build Vite sekali (AUTO_BUILD=1)...");
  const vite = join(ROOT, "node_modules", "vite", "bin", "vite.js");
  const result = spawnSync(process.execPath, [vite, "build"], {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production" },
  });
  if (result.status !== 0) {
    console.error("Build gagal. Cek log di atas.");
    process.exit(1);
  }
}

startServer();
