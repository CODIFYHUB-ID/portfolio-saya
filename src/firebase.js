import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth"; // TAMBAHAN

// --- PASTE KONFIGURASI DARI FIREBASE CONSOLE DI SINI ---
const firebaseConfig = {
  apiKey: "AIzaSyDJroA3j7vFRaxN_TownJyFrmV5IYG66Y4",
  authDomain: "chat-2dcc1.firebaseapp.com",
  projectId: "chat-2dcc1",
  storageBucket: "chat-2dcc1.firebasestorage.app",
  messagingSenderId: "626845758447",
  appId: "1:626845758447:web:a4257952578f0edeb6bc1a",
  measurementId: "G-9ED5R15H68"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);              // Export Auth
export const provider = new GoogleAuthProvider(); // Export Provider Google