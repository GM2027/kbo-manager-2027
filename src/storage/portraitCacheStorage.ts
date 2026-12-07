/**
 * 선수 프로필 이미지 전용 영구 캐시 스토리지 (In-Memory LRU + IndexedDB)
 * - 기본 실루엣 SVG 캐시를 경량으로 유지하고, CareerSave JSON 용량 증가를 0으로 유지합니다.
 * - 레거시 AI 프로필 캐시 DB(v1)는 자동으로 정리합니다.
 */

const LEGACY_IDB_NAME = 'kbo_gm_2027_portraits_idb_v1';
const IDB_NAME = 'kbo_gm_2027_portraits_idb_v2';
const IDB_STORE = 'portraits';
const MAX_MEMORY_ENTRIES = 250;

const memoryCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

let dbPromise: Promise<IDBDatabase | null> | null = null;
let legacyCleaned = false;
let legacyXferPruned = false;

function pruneLegacyTransferCompositeCacheOnce(db: IDBDatabase): void {
  if (legacyXferPruned) return;
  legacyXferPruned = true;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (!cursor) return;
      const key = typeof cursor.key === 'string' ? cursor.key : '';
      if (key.startsWith('xfer::')) {
        cursor.delete();
      }
      cursor.continue();
    };
  } catch {
    // Ignore restricted storage environments
  }
}

function cleanupLegacyPortraitDbOnce(): void {
  if (legacyCleaned || typeof indexedDB === 'undefined') return;
  legacyCleaned = true;
  try {
    indexedDB.deleteDatabase(LEGACY_IDB_NAME);
  } catch {
    // Ignore restricted storage environments
  }
}

function openPortraitDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  cleanupLegacyPortraitDbOnce();
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => {
          dbPromise = null;
        };
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        pruneLegacyTransferCompositeCacheOnce(db);
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });
  return dbPromise;
}

function setMemoryEntry(key: string, dataUrl: string): void {
  if (memoryCache.has(key)) {
    memoryCache.delete(key);
  }
  memoryCache.set(key, dataUrl);
  if (memoryCache.size > MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
}

export function getMemoryCachedPortrait(key: string): string | null {
  return memoryCache.get(key) ?? null;
}

export async function getCachedPortrait(key: string): Promise<string | null> {
  const mem = memoryCache.get(key);
  if (mem) return mem;

  const db = await openPortraitDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => {
        const row = req.result as { key: string; dataUrl: string } | undefined;
        if (row?.dataUrl) {
          setMemoryEntry(key, row.dataUrl);
          resolve(row.dataUrl);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
      tx.onabort = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function putCachedPortrait(key: string, dataUrl: string): Promise<void> {
  setMemoryEntry(key, dataUrl);
  const db = await openPortraitDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({
        key,
        dataUrl,
        updatedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * 캐시 조회 후 미존재 시에만 1회 생성·영구 저장하며, 동시 호출 시 중복 생성을 차단합니다.
 */
export async function getOrCreateCachedPortrait(
  key: string,
  generator: () => string | Promise<string>
): Promise<{ dataUrl: string; fromCache: boolean }> {
  const mem = memoryCache.get(key);
  if (mem) return { dataUrl: mem, fromCache: true };

  const existingPromise = inFlightCache.get(key);
  if (existingPromise) {
    const dataUrl = await existingPromise;
    return { dataUrl, fromCache: true };
  }

  let cacheHit = false;
  const task = (async () => {
    const stored = await getCachedPortrait(key);
    if (stored) {
      cacheHit = true;
      return stored;
    }
    const created = await generator();
    await putCachedPortrait(key, created);
    return created;
  })();

  inFlightCache.set(key, task);
  try {
    const dataUrl = await task;
    return { dataUrl, fromCache: cacheHit };
  } finally {
    inFlightCache.delete(key);
  }
}

export function clearMemoryPortraitCacheForPrefix(identityKey: string): void {
  const prefix = `${identityKey}::`;
  for (const k of Array.from(memoryCache.keys())) {
    if (k.startsWith(prefix)) {
      memoryCache.delete(k);
    }
  }
}

export function getPortraitMemoryCacheSize(): number {
  return memoryCache.size;
}

/**
 * 앱 시작 시 1회 호출하여 레거시 프로필 DB(v1) 및 제거된 유니폼 합성 캐시(`xfer::`)를 정리합니다.
 */
export async function cleanupLegacyPortraitCaches(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  await openPortraitDb();
}
