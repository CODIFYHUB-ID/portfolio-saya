import { initializeApp } from "firebase/app";

// Admin login uses the Firebase project that holds the portfolio data (portfolio-rendy),
// separate from the project used by the public chat (src/firebaseApp.js).
// Values come from .env (VITE_FIREBASE_*); the web API key is public by design.
const env = import.meta.env;
const projectId = env.VITE_FIREBASE_PROJECT_ID || "portfolio-rendy";

export const adminFirebaseConfigured = Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_APP_ID);

const adminApp = initializeApp(
  {
    apiKey: env.VITE_FIREBASE_API_KEY || "missing",
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    projectId,
    appId: env.VITE_FIREBASE_APP_ID || "missing",
  },
  "admin"
);

export default adminApp;
