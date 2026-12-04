import { adminAuth } from "./firebase-admin.js";

const adminEmails = () =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

// Local-only shortcut so the admin page can be tested without Google sign-in.
// Never active on Vercel or when NODE_ENV=production.
const devBypassAllowed = () =>
  process.env.LOCAL_DEV === "1" && !process.env.VERCEL && process.env.NODE_ENV !== "production";

/** Express middleware: only Google accounts listed in ADMIN_EMAILS may continue. */
export async function requireAdmin(req, res, next) {
  if (devBypassAllowed() && req.get("x-dev-admin") === "1") {
    req.admin = { email: "dev@localhost" };
    return next();
  }

  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Login diperlukan." });

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || "").toLowerCase();
    if (!decoded.email_verified || !adminEmails().includes(email)) {
      return res.status(403).json({ error: `Akun ${decoded.email || "ini"} tidak punya akses admin.` });
    }
    req.admin = { email, uid: decoded.uid };
    next();
  } catch {
    res.status(401).json({ error: "Sesi login tidak valid atau sudah kedaluwarsa." });
  }
}
