// Local API server. `npm run dev:api` (uses .env) or `npm run dev:api:local` (no Firebase needed).
import app from "./app.js";

const port = Number(process.env.API_PORT) || 3001;
app.listen(port, () => {
  console.log(`API berjalan di http://localhost:${port}/api`);
  if (process.env.LOCAL_DEV === "1") console.log("Mode LOCAL_DEV: data disimpan di memori, login dev aktif.");
});
