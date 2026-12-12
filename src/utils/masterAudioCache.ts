/**
 * Caché IndexedDB para audio neuronal generado en el módulo Oído Maestro.
 * Indexado por hash determinista del texto, modo ('cuento' | 'entrevista'), curso y locutores,
 * evitando regenerar o consumir cuota de Gemini API al repetir escuchas.
 */

export type MasterAudioMode = 'cuento' | 'entrevista';

export interface MasterAudioSpeakersConfig {
  narratorVoice?: string;
  interviewerVoice?: string;
  intervieweeVoice?: string;
}

export interface CachedMasterAudioEntry {
  key: string;
  audioBase64: string;
  mimeType: string;
  audioUrl?: string;
  cacheHash?: string;
  mode: MasterAudioMode;
  gradeLevel: string;
  voiceUsed?: string;
  createdAt: number;
  lastAccessedAt: number;
}

const DB_NAME = 'oculux_oido_maestro_audio_v1';
const DB_VERSION = 1;
const STORE_NAME = 'master_audios';
const MAX_CACHED_ITEMS = 64;

function fnv1aHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv_${(hash >>> 0).toString(16).padStart(8, '0')}_${input.length}`;
}

export async function computeServerAudioHash(params: {
  text: string;
  mode: MasterAudioMode;
  gradeLevel: string;
  speakers?: MasterAudioSpeakersConfig;
}): Promise<string | null> {
  const canonical = JSON.stringify({
    text: params.text.trim(),
    mode: params.mode,
    gradeLevel: params.gradeLevel.trim(),
    speakers: params.speakers || {},
  });

  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const encoded = new TextEncoder().encode(canonical);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      const bytes = Array.from(new Uint8Array(digest));
      return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      return null;
    }
  }
  return null;
}

export async function computeMasterAudioCacheKey(params: {
  text: string;
  mode: MasterAudioMode;
  gradeLevel: string;
  speakers?: MasterAudioSpeakersConfig;
}): Promise<string> {
  const canonical = JSON.stringify({
    v: 2,
    format: 'mp3',
    text: params.text.trim(),
    mode: params.mode,
    gradeLevel: params.gradeLevel.trim(),
    speakers: params.speakers || {},
  });

  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const encoded = new TextEncoder().encode(canonical);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      const bytes = Array.from(new Uint8Array(digest));
      return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      // Fallback to FNV-1a
    }
  }
  return fnv1aHash(canonical);
}

function openAudioDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('lastAccessedAt', 'lastAccessedAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getCachedMasterAudio(
  key: string
): Promise<CachedMasterAudioEntry | null> {
  const db = await openAudioDatabase();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(key);

      getReq.onsuccess = () => {
        const entry = getReq.result as CachedMasterAudioEntry | undefined;
        if (entry && entry.audioBase64) {
          entry.lastAccessedAt = Date.now();
          try {
            store.put(entry);
          } catch {
            // Ignore timestamp update failure
          }
          resolve(entry);
        } else {
          resolve(null);
        }
      };
      getReq.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function saveCachedMasterAudio(
  entry: Omit<CachedMasterAudioEntry, 'createdAt' | 'lastAccessedAt'>
): Promise<void> {
  const db = await openAudioDatabase();
  if (!db) return;

  const now = Date.now();
  const fullEntry: CachedMasterAudioEntry = {
    ...entry,
    createdAt: now,
    lastAccessedAt: now,
  };

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(fullEntry);

      // Evict oldest entries if store exceeds MAX_CACHED_ITEMS
      const countReq = store.count();
      countReq.onsuccess = () => {
        const total = countReq.result;
        if (total > MAX_CACHED_ITEMS) {
          const idx = store.index('lastAccessedAt');
          const excess = total - MAX_CACHED_ITEMS;
          let removed = 0;
          const cursorReq = idx.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor && removed < excess) {
              cursor.delete();
              removed++;
              cursor.continue();
            }
          };
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export function base64AudioToBlobUrl(
  audioBase64: string,
  mimeType = 'audio/mpeg'
): string {
  const cleanBase64 = audioBase64.includes(',')
    ? audioBase64.split(',')[1]
    : audioBase64;
  const binary = window.atob(cleanBase64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/mpeg' });
  return URL.createObjectURL(blob);
}
