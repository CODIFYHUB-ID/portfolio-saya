// Entry file for Node.js hosting panels that expect "server.js" in the project root
// (Hostinger: Preset "Express", Entry file "server.js").
//
// If the site has not been built yet (dist/ missing, e.g. the panel's build command is "none"),
// it builds once with Vite before starting the production server.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

if (!existsSync(join(root, "dist", "index.html"))) {
  console.log("dist/ belum ada, menjalankan build Vite sekali...");
  const vite = join(root, "node_modules", "vite", "bin", "vite.js");
  const result = spawnSync(process.execPath, [vite, "build"], { cwd: root, stdio: "inherit", env: { ...process.env, NODE_ENV: "production" } });
  if (result.status !== 0) {
    console.error("Build gagal. Cek log di atas.");
    process.exit(1);
  }
}

await import("./server/production.js");
