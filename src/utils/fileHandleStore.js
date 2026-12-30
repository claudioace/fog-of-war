const DB_NAME = 'fog-of-war-handles';
const STORE_NAME = 'handles';

function openHandlesDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveFileHandle(key, handle) {
  if (!key || !handle || typeof indexedDB === 'undefined') return;
  try {
    const db = await openHandlesDb();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(handle, key);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore IndexedDB errors
  }
}

export async function getFileHandle(key) {
  if (!key || typeof indexedDB === 'undefined') return null;
  try {
    const db = await openHandlesDb();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).get(key);
    return await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return null;
  }
}

export async function resolveFileFromHandle(key) {
  const handle = await getFileHandle(key);
  if (!handle) return null;

  try {
    let permission = await handle.queryPermission({ mode: 'read' });
    if (permission !== 'granted') {
      permission = await handle.requestPermission({ mode: 'read' });
    }
    if (permission !== 'granted') return null;
    return await handle.getFile();
  } catch {
    return null;
  }
}
