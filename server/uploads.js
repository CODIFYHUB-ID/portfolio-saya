// Media uploads for projects (images + videos up to 20 MB), stored on disk.
//
// Where files go (UPLOAD_DIR):
//  - Production: ~/portfolio-uploads. Hostinger creates a fresh app folder on every redeploy
//    (hbuilds/versions/...), so uploads must live OUTSIDE the app or they would disappear.
//  - Local dev: ./uploads inside the project (git-ignored).
// Served at /uploads/<file>.
import { mkdirSync, unlinkSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import multer from "multer";

// Not importing ./env.js on purpose: it defaults NODE_ENV to production, which dev must not get.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

export const UPLOAD_DIR =
  process.env.UPLOAD_DIR ||
  (process.env.NODE_ENV === "production" ? join(homedir(), "portfolio-uploads") : join(ROOT, "uploads"));

mkdirSync(UPLOAD_DIR, { recursive: true });

const TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export const mediaKind = (mime) => (mime.startsWith("video/") ? "video" : "image");

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}${TYPES[file.mimetype]}`),
  }),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (TYPES[file.mimetype]) return cb(null, true);
    const err = new Error("Format tidak didukung. Pakai JPG, PNG, WebP, GIF, AVIF, MP4, WebM, atau MOV.");
    err.status = 400;
    cb(err);
  },
});

/** Deletes an uploaded file given its public URL (/uploads/...). Ignores anything else. */
export function removeUpload(url) {
  if (typeof url !== "string" || !url.startsWith("/uploads/")) return false;
  const file = join(UPLOAD_DIR, basename(url));
  if (!extname(file) || !existsSync(file)) return false;
  unlinkSync(file);
  return true;
}
