"use client";

/**
 * The /start draft lives in the browser until the user signs up:
 * text fields in localStorage, the CV file itself in IndexedDB (it can be up to 5 MB).
 */

export type Draft = {
  jd: string;
  url: string;
  cvName: string | null;
  cvSize: number | null;
  updatedAt: number;
};

const KEY = "offerazi:draft";
const DB = "offerazi";
const STORE = "files";
const FILE_KEY = "cv";

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

export function saveDraft(patch: Partial<Draft>) {
  try {
    const current = loadDraft() ?? { jd: "", url: "", cvName: null, cvSize: null, updatedAt: 0 };
    localStorage.setItem(KEY, JSON.stringify({ ...current, ...patch, updatedAt: Date.now() }));
  } catch {
    /* storage blocked: the form still works, it just won't survive a refresh */
  }
}

/** True when the draft has everything needed to create a job. */
export function isDraftComplete(d: Draft | null): d is Draft {
  return !!d && d.jd.trim().length >= 200 && !!d.url && !!d.cvName;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDraftFile(file: File | null) {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      if (file) tx.objectStore(STORE).put(file, FILE_KEY);
      else tx.objectStore(STORE).delete(FILE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    /* ignore */
  }
}

export async function loadDraftFile(): Promise<File | null> {
  try {
    const db = await openDb();
    const file = await new Promise<File | null>((resolve, reject) => {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).get(FILE_KEY);
      req.onsuccess = () => resolve((req.result as File | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return file;
  } catch {
    return null;
  }
}

export async function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  await saveDraftFile(null);
}
