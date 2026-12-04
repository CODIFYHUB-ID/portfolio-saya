import app from "./firebaseApp";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth"; // TAMBAHAN

export const db = getFirestore(app);
export const auth = getAuth(app);              // Export Auth
export const provider = new GoogleAuthProvider(); // Export Provider Google