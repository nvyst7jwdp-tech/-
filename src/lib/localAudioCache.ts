const DB_NAME = "gurupo_audio_cache";
const DB_VERSION = 2;
const STORE_NAME = "recordings";
const CHUNK_STORE_NAME = "active_chunks";

export type ActiveChunkSegment = "interview" | "closing";

interface ActiveChunkRow {
  segment: ActiveChunkSegment;
  mimeType: string;
  chunk: Blob;
  createdAt: number;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not supported"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
      if (!db.objectStoreNames.contains(CHUNK_STORE_NAME)) {
        db.createObjectStore(CHUNK_STORE_NAME, { autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

export async function saveLocalAudio(recordingId: string, blob: Blob): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(blob, recordingId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore IndexedDB quota or private mode errors
  }
}

export async function getLocalAudio(recordingId: string): Promise<Blob | null> {
  try {
    const db = await openAudioDb();
    const result = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(recordingId);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

/** この端末の IndexedDB に録音が残っているか（音声本体は読み込まず、キーの有無だけ調べる） */
export async function hasLocalAudio(recordingId: string): Promise<boolean> {
  try {
    const db = await openAudioDb();
    const count = await new Promise<number>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).count(recordingId);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return count > 0;
  } catch {
    return false;
  }
}

export async function deleteLocalAudio(recordingId: string): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(recordingId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function appendActiveChunk(
  segment: ActiveChunkSegment,
  chunk: Blob,
  mimeType: string
): Promise<void> {
  if (!chunk || chunk.size === 0) return;
  try {
    const db = await openAudioDb();
    const row: ActiveChunkRow = {
      segment,
      mimeType: mimeType || chunk.type || "audio/webm",
      chunk,
      createdAt: Date.now(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CHUNK_STORE_NAME, "readwrite");
      tx.objectStore(CHUNK_STORE_NAME).add(row);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore IndexedDB quota or private mode errors
  }
}

export async function getActiveSegmentBlob(
  segment: ActiveChunkSegment
): Promise<{ blob: Blob; mimeType: string } | null> {
  try {
    const db = await openAudioDb();
    const rows = await new Promise<ActiveChunkRow[]>((resolve, reject) => {
      const tx = db.transaction(CHUNK_STORE_NAME, "readonly");
      const req = tx.objectStore(CHUNK_STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? (req.result as ActiveChunkRow[]) : []);
      req.onerror = () => reject(req.error);
    });
    db.close();

    const matched = rows.filter((r) => r && r.segment === segment && r.chunk instanceof Blob && r.chunk.size > 0);
    if (matched.length === 0) return null;
    const mimeType = matched[0].mimeType || matched[0].chunk.type || "audio/webm";
    const blob = new Blob(
      matched.map((r) => r.chunk),
      { type: mimeType }
    );
    return blob.size > 0 ? { blob, mimeType } : null;
  } catch {
    return null;
  }
}

export async function clearActiveChunks(segment?: ActiveChunkSegment): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CHUNK_STORE_NAME, "readwrite");
      const store = tx.objectStore(CHUNK_STORE_NAME);
      if (!segment) {
        store.clear();
      } else {
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) return;
          const val = cursor.value as ActiveChunkRow | undefined;
          if (val && val.segment === segment) {
            cursor.delete();
          }
          cursor.continue();
        };
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}
