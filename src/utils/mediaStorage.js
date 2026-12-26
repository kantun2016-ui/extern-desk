// Local-first IndexedDB storage for de-identified case photos & videos (Wound, Lab, EKG)

const DB_NAME = 'extern_desk_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'case_media';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('caseId', 'caseId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCaseMedia({ caseId, category, caption, date, file }) {
  const db = await openDb();
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const record = {
    id,
    caseId,
    category: category || 'wound',
    caption: (caption || '').trim(),
    date: date || new Date().toISOString().slice(0, 10),
    mimeType: file.type || 'application/octet-stream',
    fileName: file.name || 'upload',
    size: file.size || 0,
    blob: file,
    createdAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

export async function listMediaForCase(caseId) {
  if (typeof window === 'undefined' || !window.indexedDB) return [];
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const idx = tx.objectStore(STORE_NAME).index('caseId');
    const req = idx.getAll(caseId);
    req.onsuccess = () => {
      const items = (req.result || []).sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || '')
      );
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function countMediaByCase() {
  if (typeof window === 'undefined' || !window.indexedDB) return {};
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const counts = {};
      (req.result || []).forEach((item) => {
        counts[item.caseId] = (counts[item.caseId] || 0) + 1;
      });
      resolve(counts);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteMediaItem(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteAllMediaForCase(caseId) {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  const items = await listMediaForCase(caseId);
  if (items.length === 0) return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    items.forEach((item) => store.delete(item.id));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export const MEDIA_CATEGORIES = [
  { id: 'wound', label: 'ภาพแผล (Wound)' },
  { id: 'lab', label: 'ผล Lab' },
  { id: 'ekg', label: 'EKG' },
  { id: 'imaging', label: 'CXR / Imaging' },
  { id: 'other', label: 'อื่นๆ' },
];
