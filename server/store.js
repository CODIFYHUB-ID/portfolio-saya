import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { firestore, hasFirestoreCredentials } from "./firebase-admin.js";

const COLLECTION = "projects";

export const loadSeed = () =>
  JSON.parse(readFileSync(new URL("./seed-projects.json", import.meta.url), "utf8")).map((p, i) => ({
    ...p,
    order: i,
  }));

/** Firestore-backed store (production). */
function firestoreStore() {
  const col = () => firestore().collection(COLLECTION);
  return {
    kind: "firestore",
    async list() {
      const snap = await col().orderBy("order", "asc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    async get(id) {
      const doc = await col().doc(id).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    },
    async create(data) {
      const ref = await col().add({ ...data, updatedAt: new Date().toISOString() });
      return { id: ref.id, ...data };
    },
    async update(id, data) {
      const ref = col().doc(id);
      if (!(await ref.get()).exists) return null;
      await ref.set({ ...data, updatedAt: new Date().toISOString() }, { merge: false });
      return { id, ...data };
    },
    async remove(id) {
      const ref = col().doc(id);
      if (!(await ref.get()).exists) return false;
      await ref.delete();
      return true;
    },
  };
}

/** In-memory store for local development without Firebase credentials. Resets on restart. */
function memoryStore() {
  const items = new Map(loadSeed().map((p) => [randomUUID(), p]));
  const sorted = () => [...items].map(([id, p]) => ({ id, ...p })).sort((a, b) => a.order - b.order);
  return {
    kind: "memory",
    async list() {
      return sorted();
    },
    async get(id) {
      return items.has(id) ? { id, ...items.get(id) } : null;
    },
    async create(data) {
      const id = randomUUID();
      items.set(id, data);
      return { id, ...data };
    },
    async update(id, data) {
      if (!items.has(id)) return null;
      items.set(id, data);
      return { id, ...data };
    },
    async remove(id) {
      return items.delete(id);
    },
  };
}

export function createStore() {
  if (hasFirestoreCredentials) return firestoreStore();
  if (process.env.LOCAL_DEV === "1") return memoryStore();
  throw new Error("FIREBASE_SERVICE_ACCOUNT belum diisi. Lihat server/README.md.");
}
