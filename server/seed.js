// Copies server/seed-projects.json into the Firestore "projects" collection.
// Run once after setting FIREBASE_SERVICE_ACCOUNT:  npm run seed
// Add --force to overwrite a collection that already has projects.
import { firestore, hasFirestoreCredentials } from "./firebase-admin.js";
import { loadSeed } from "./store.js";

if (!hasFirestoreCredentials) {
  console.error("FIREBASE_SERVICE_ACCOUNT belum diisi di .env");
  process.exit(1);
}

const col = firestore().collection("projects");
const existing = await col.limit(1).get();
if (!existing.empty && !process.argv.includes("--force")) {
  console.error("Koleksi 'projects' sudah berisi data. Jalankan dengan --force untuk menambah ulang.");
  process.exit(1);
}

const batch = firestore().batch();
for (const p of loadSeed()) batch.set(col.doc(), { ...p, updatedAt: new Date().toISOString() });
await batch.commit();
console.log(`Berhasil menambahkan ${loadSeed().length} project ke Firestore.`);
