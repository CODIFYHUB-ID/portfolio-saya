import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// Firebase project used by the site (same one as src/firebase.js).
export const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "chat-2dcc1";

/**
 * FIREBASE_SERVICE_ACCOUNT holds the service-account JSON (Firebase Console →
 * Project settings → Service accounts → Generate new private key), pasted as one line.
 * It is only needed for Firestore. Verifying login tokens works with the project id alone.
 */
function readServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  const json = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  const sa = JSON.parse(json);
  if (sa.private_key) sa.private_key = sa.private_key.replace(/\\n/g, "\n");
  return sa;
}

const serviceAccount = readServiceAccount();
export const hasFirestoreCredentials = Boolean(serviceAccount);

const app =
  getApps()[0] ||
  initializeApp(serviceAccount ? { credential: cert(serviceAccount), projectId: PROJECT_ID } : { projectId: PROJECT_ID });

export const adminAuth = getAuth(app);
export const firestore = () => getFirestore(app);
