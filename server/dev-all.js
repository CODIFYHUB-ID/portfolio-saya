// `npm run dev:all` — starts the Express API (port 3001, uses .env) and Vite (port 5173) together.
// Stop both with Ctrl+C.
import { spawn } from "node:child_process";

const procs = [
  spawn(process.execPath, ["--env-file-if-exists=.env", "server/dev.js"], { stdio: "inherit" }),
  spawn(process.execPath, ["node_modules/vite/bin/vite.js"], { stdio: "inherit" }),
];

const stop = () => {
  for (const p of procs) p.kill();
  process.exit();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const p of procs) p.on("exit", (code) => code && stop());
