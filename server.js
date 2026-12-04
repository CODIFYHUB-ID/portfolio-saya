// Entry file for Node.js hosting panels that expect "server.js" in the project root
// (Hostinger: Preset "Express", Entry file "server.js").
//
// Hostinger runs apps through LiteSpeed, which loads this file with require(). That only works for
// ES modules WITHOUT top-level await, so everything here (and in server/) is synchronous at load time.
//
// If the site has not been built yet (dist/ missing, e.g. the panel's build command is "none"),
// it builds once with Vite before starting the production server.
import { ROOT } from "./server/env.js"; // loads .env.production first
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { startServer } from "./server/production.js";

if (!existsSync(join(ROOT, "dist", "index.html"))) {
  console.log("dist/ belum ada, menjalankan build Vite sekali...");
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
