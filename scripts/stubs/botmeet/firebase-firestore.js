// テスト用のメモリ上の Firestore 代替
const g = globalThis;
g.__fs = g.__fs || { stores: new Map(), seq: 0 };
export function collection(db, name) { return { col: name }; }
export function doc(db, name, id) { return { col: name, id }; }
export async function addDoc(colRef, data) {
  const id = `auto${++g.__fs.seq}`;
  if (!g.__fs.stores.has(colRef.col)) g.__fs.stores.set(colRef.col, new Map());
  g.__fs.stores.get(colRef.col).set(id, JSON.parse(JSON.stringify(data)));
  return { id };
}
export async function updateDoc(docRef, patch) {
  const m = g.__fs.stores.get(docRef.col) || new Map();
  g.__fs.stores.set(docRef.col, m);
  const cur = m.get(docRef.id) || {};
  m.set(docRef.id, { ...cur, ...JSON.parse(JSON.stringify(patch)) });
}
export async function deleteDoc() {}
export async function getDocs() { return { docs: [] }; }
export function onSnapshot() { return () => {}; }
export function query(...a) { return a; }
export function where() { return {}; }
export function orderBy() { return {}; }
export function limit() { return {}; }
export function getFirestore() { return { __stub: true }; }
export async function getDoc(docRef) {
  const m = g.__fs.stores.get(docRef.col);
  const d = m && docRef.id !== undefined ? m.get(docRef.id) : undefined;
  return { exists: () => Boolean(d), data: () => (d ? JSON.parse(JSON.stringify(d)) : undefined), id: docRef.id };
}
export async function setDoc() {}
export function arrayUnion(...a) { return a; }
export function arrayRemove(...a) { return a; }
export async function runTransaction() {}
export function serverTimestamp() { return new Date().toISOString(); }
