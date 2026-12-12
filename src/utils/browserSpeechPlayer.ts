/**
 * Reproductor de síntesis de voz multilingüe (ES | EU | CA | GL) para navegadores Chromium, Firefox y Safari.
 * Estrategia híbrida:
 * 1. Si el dispositivo dispone de una voz local del navegador que coincide exactamente con el idioma
 *    solicitado (ej. es-ES, ca-ES, eu-ES, gl-ES), usa Web Speech API (0 tokens, segmentación <= 165 chars).
 * 2. Si el navegador carece de voz nativa para ese idioma (habitual en Euskara/Galego/Català) o falla
 *    al reproducir, recurre automáticamente al endpoint /api/tts (gemini-3.8-flash-lite-tts) leyendo
 *    el guion cerrado palabra por palabra con caché en memoria.
 */

import { getOculuxAuthHeaders } from './authHeaders';

export interface BrowserSpeechCallbacks {
  rate?: number;
  lang?: string;
  onStart?: (estimatedSeconds: number) => void;
  onProgress?: (pct: number, elapsedSec: number, estimatedSeconds: number) => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
  onLoadingChange?: (loading: boolean) => void;
  onEngineSelected?: (engine: 'web-speech' | 'server-tts') => void;
}

export interface BrowserSpeechSession {
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

// Retención activa para evitar GC prematuro en Chromium
let activeRetainedUtterance: SpeechSynthesisUtterance | null = null;
let activeAudioElement: HTMLAudioElement | null = null;
let activeTimerId: number | null = null;
let activeProgressIntervalId: number | null = null;
let activeWatchdogId: number | null = null;
let activeFetchAbort: AbortController | null = null;
let activeSessionId = 0;

// Caché en memoria para clips generados por /api/tts (evita llamadas repetidas al pulsar "Escuchar de nuevo")
const ttsAudioCache = new Map<string, { base64: string; mimeType: string }>();

function cacheTtsAudio(key: string, value: { base64: string; mimeType: string }): void {
  if (ttsAudioCache.size >= 40) {
    const firstKey = ttsAudioCache.keys().next().value;
    if (firstKey) ttsAudioCache.delete(firstKey);
  }
  ttsAudioCache.set(key, value);
}

export function isBrowserSpeechSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined';
}

export function stopBrowserSpeech(): void {
  activeSessionId += 1;
  if (activeFetchAbort) {
    try {
      activeFetchAbort.abort();
    } catch {
      // Ignore abort errors
    }
    activeFetchAbort = null;
  }
  if (activeTimerId !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeTimerId);
    activeTimerId = null;
  }
  if (activeProgressIntervalId !== null && typeof window !== 'undefined') {
    window.clearInterval(activeProgressIntervalId);
    activeProgressIntervalId = null;
  }
  if (activeWatchdogId !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeWatchdogId);
    activeWatchdogId = null;
  }
  activeRetainedUtterance = null;
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.src = '';
    } catch {
      // Ignore audio cleanup errors
    }
    activeAudioElement = null;
  }
  if (isBrowserSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

export function splitTextIntoSpeechChunks(text: string, maxChunkLen = 165): string[] {
  const normalized = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return [];

  const sentences = normalized
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxChunkLen) {
      chunks.push(sentence);
      continue;
    }

    const clauses = sentence
      .split(/(?<=[,;:])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);

    let buffer = '';
    for (const clause of clauses) {
      if (clause.length > maxChunkLen) {
        if (buffer) {
          chunks.push(buffer);
          buffer = '';
        }
        const words = clause.split(' ');
        let wordLine = '';
        for (const w of words) {
          const candidate = wordLine ? `${wordLine} ${w}` : w;
          if (candidate.length > maxChunkLen && wordLine) {
            chunks.push(wordLine);
            wordLine = w;
          } else {
            wordLine = candidate;
          }
        }
        if (wordLine) chunks.push(wordLine);
      } else {
        const candidate = buffer ? `${buffer} ${clause}` : clause;
        if (candidate.length > maxChunkLen && buffer) {
          chunks.push(buffer);
          buffer = clause;
        } else {
          buffer = candidate;
        }
      }
    }
    if (buffer) chunks.push(buffer);
  }

  return chunks;
}

export function resolveVoiceForLang(targetLang: string): SpeechSynthesisVoice | null {
  if (!isBrowserSpeechSupported()) return null;
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length === 0) return null;

    const normalized = targetLang.toLowerCase().replace('_', '-');
    const baseLang = normalized.split('-')[0];

    const exact = voices.find((v) => v.lang.toLowerCase().replace('_', '-') === normalized);
    if (exact) return exact;

    const sameBase = voices.find((v) => {
      const vl = v.lang.toLowerCase().replace('_', '-');
      return vl === baseLang || vl.startsWith(`${baseLang}-`);
    });
    return sameBase || null;
  } catch {
    return null;
  }
}

async function waitForLocalVoice(targetLang: string): Promise<SpeechSynthesisVoice | null> {
  const immediate = resolveVoiceForLang(targetLang);
  if (immediate || !isBrowserSpeechSupported()) return immediate;

  const currentVoices = window.speechSynthesis.getVoices() || [];
  if (currentVoices.length > 0) {
    // Voices are already loaded and none match this language
    return null;
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
      resolve(resolveVoiceForLang(targetLang));
    };
    const onVoicesChanged = () => finish();
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
    window.setTimeout(finish, 260);
  });
}

export function startBrowserSpeech(
  text: string,
  callbacks: BrowserSpeechCallbacks = {}
): BrowserSpeechSession {
  stopBrowserSpeech();

  const normalizedText = String(text || '').trim();
  if (!normalizedText) {
    callbacks.onError?.('El guion de audio está vacío.');
    return { pause: () => {}, resume: () => {}, stop: () => {} };
  }

  const sessionId = activeSessionId;
  const rate = Math.min(1.5, Math.max(0.6, Number(callbacks.rate || 1.0)));
  const lang = callbacks.lang || 'es-ES';
  const wordCount = normalizedText.split(/\s+/).filter(Boolean).length;
  const estimatedSeconds = Math.max(4, Math.round(wordCount / 2.2 / rate));

  let paused = false;
  let audioMode: 'web-speech' | 'server-tts' | null = null;

  const clearTimersOnly = () => {
    if (activeProgressIntervalId !== null) {
      window.clearInterval(activeProgressIntervalId);
      activeProgressIntervalId = null;
    }
    if (activeWatchdogId !== null) {
      window.clearTimeout(activeWatchdogId);
      activeWatchdogId = null;
    }
  };

  const startServerTtsFallback = async () => {
    if (sessionId !== activeSessionId) return;
    audioMode = 'server-tts';
    callbacks.onEngineSelected?.('server-tts');

    const cacheKey = `${lang}::${normalizedText}`;
    let clip = ttsAudioCache.get(cacheKey);

    if (!clip) {
      callbacks.onLoadingChange?.(true);
      const controller = new AbortController();
      activeFetchAbort = controller;
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ text: normalizedText, lang }),
          signal: controller.signal,
        });
        if (sessionId !== activeSessionId) return;
        const payload = await res.json().catch(() => ({}));
        if (!res.ok || !payload?.audioBase64) {
          throw new Error(payload?.error || 'No se pudo sintetizar el audio en la nube.');
        }
        clip = {
          base64: payload.audioBase64,
          mimeType: payload.mimeType || 'audio/wav',
        };
        cacheTtsAudio(cacheKey, clip);
      } catch (err: any) {
        if (sessionId !== activeSessionId || err?.name === 'AbortError') return;
        callbacks.onLoadingChange?.(false);
        callbacks.onError?.(err?.message || 'Error al reproducir el audio multilingüe.');
        return;
      } finally {
        if (activeFetchAbort === controller) {
          activeFetchAbort = null;
        }
        if (sessionId === activeSessionId) {
          callbacks.onLoadingChange?.(false);
        }
      }
    }

    if (sessionId !== activeSessionId || !clip) return;

    const audio = new Audio(`data:${clip.mimeType};base64,${clip.base64}`);
    audio.playbackRate = rate;
    activeAudioElement = audio;

    audio.onplay = () => {
      if (sessionId !== activeSessionId) return;
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : estimatedSeconds;
      callbacks.onStart?.(Math.round(dur));
      if (activeProgressIntervalId !== null) window.clearInterval(activeProgressIntervalId);
      activeProgressIntervalId = window.setInterval(() => {
        if (sessionId !== activeSessionId || !activeAudioElement || paused) return;
        const total =
          Number.isFinite(activeAudioElement.duration) && activeAudioElement.duration > 0
            ? activeAudioElement.duration / rate
            : estimatedSeconds;
        const cur = activeAudioElement.currentTime / rate;
        const pct = Math.min(99, Math.max(2, Math.round((cur / Math.max(1, total)) * 100)));
        callbacks.onProgress?.(pct, cur, Math.round(total));
      }, 200);
    };

    audio.onended = () => {
      if (sessionId !== activeSessionId) return;
      clearTimersOnly();
      activeAudioElement = null;
      callbacks.onProgress?.(100, estimatedSeconds, estimatedSeconds);
      callbacks.onEnd?.();
    };

    audio.onerror = () => {
      if (sessionId !== activeSessionId) return;
      clearTimersOnly();
      activeAudioElement = null;
      callbacks.onError?.('No se pudo reproducir el archivo de audio generado.');
    };

    try {
      await audio.play();
    } catch {
      if (sessionId !== activeSessionId) return;
      clearTimersOnly();
      activeAudioElement = null;
      callbacks.onError?.('El navegador bloqueó la reproducción automática. Pulsa de nuevo para escuchar.');
    }
  };

  const startWebSpeechWithVoice = (voice: SpeechSynthesisVoice) => {
    if (sessionId !== activeSessionId) return;
    audioMode = 'web-speech';
    callbacks.onEngineSelected?.('web-speech');

    const chunks = splitTextIntoSpeechChunks(normalizedText);
    if (chunks.length === 0) {
      callbacks.onError?.('El guion de audio está vacío.');
      return;
    }

    let started = false;
    let currentIdx = 0;
    let elapsedAccumulatedMs = 0;
    let activeResumeAtMs = 0;

    const startProgressTicker = () => {
      if (activeProgressIntervalId !== null) {
        window.clearInterval(activeProgressIntervalId);
      }
      activeResumeAtMs = Date.now();
      activeProgressIntervalId = window.setInterval(() => {
        if (sessionId !== activeSessionId || paused) return;
        const totalElapsedSec = (elapsedAccumulatedMs + (Date.now() - activeResumeAtMs)) / 1000;
        const chunkFloorPct = Math.round((currentIdx / chunks.length) * 100);
        const timePct = Math.round((totalElapsedSec / estimatedSeconds) * 100);
        const pct = Math.min(98, Math.max(2, Math.max(chunkFloorPct, timePct)));
        callbacks.onProgress?.(pct, Math.min(estimatedSeconds, totalElapsedSec), estimatedSeconds);
      }, 220);
    };

    const speakNextChunk = () => {
      if (sessionId !== activeSessionId) return;
      if (currentIdx >= chunks.length) {
        clearTimersOnly();
        activeRetainedUtterance = null;
        callbacks.onProgress?.(100, estimatedSeconds, estimatedSeconds);
        callbacks.onEnd?.();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[currentIdx]);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.voice = voice;
      activeRetainedUtterance = utterance;

      if (!started && activeWatchdogId === null) {
        activeWatchdogId = window.setTimeout(() => {
          if (sessionId !== activeSessionId || started) return;
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            started = true;
            startProgressTicker();
            callbacks.onStart?.(estimatedSeconds);
            return;
          }
          // Fall back cleanly to server TTS if local voice failed to trigger
          try {
            window.speechSynthesis.cancel();
          } catch {
            // ignore
          }
          clearTimersOnly();
          activeRetainedUtterance = null;
          void startServerTtsFallback();
        }, 1800);
      }

      utterance.onstart = () => {
        if (sessionId !== activeSessionId) return;
        if (activeWatchdogId !== null) {
          window.clearTimeout(activeWatchdogId);
          activeWatchdogId = null;
        }
        if (!started) {
          started = true;
          startProgressTicker();
          callbacks.onStart?.(estimatedSeconds);
        }
      };

      utterance.onend = () => {
        if (sessionId !== activeSessionId) return;
        currentIdx += 1;
        speakNextChunk();
      };

      utterance.onerror = (ev) => {
        if (sessionId !== activeSessionId) return;
        const errCode = (ev as SpeechSynthesisErrorEvent | undefined)?.error || '';
        if (errCode === 'canceled' || errCode === 'interrupted') return;
        clearTimersOnly();
        activeRetainedUtterance = null;
        void startServerTtsFallback();
      };

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        clearTimersOnly();
        activeRetainedUtterance = null;
        void startServerTtsFallback();
      }
    };

    activeTimerId = window.setTimeout(() => {
      activeTimerId = null;
      if (sessionId !== activeSessionId) return;
      speakNextChunk();
    }, 60);
  };

  void (async () => {
    const matchedVoice = await waitForLocalVoice(lang);
    if (sessionId !== activeSessionId) return;
    if (matchedVoice) {
      startWebSpeechWithVoice(matchedVoice);
    } else {
      await startServerTtsFallback();
    }
  })();

  return {
    pause: () => {
      if (sessionId !== activeSessionId || paused) return;
      paused = true;
      if (audioMode === 'server-tts' && activeAudioElement) {
        try {
          activeAudioElement.pause();
        } catch {
          // ignore
        }
      } else if (audioMode === 'web-speech' && isBrowserSpeechSupported()) {
        try {
          window.speechSynthesis.pause();
        } catch {
          // ignore
        }
      }
    },
    resume: () => {
      if (sessionId !== activeSessionId || !paused) return;
      paused = false;
      if (audioMode === 'server-tts' && activeAudioElement) {
        try {
          void activeAudioElement.play();
        } catch {
          // ignore
        }
      } else if (audioMode === 'web-speech' && isBrowserSpeechSupported()) {
        try {
          window.speechSynthesis.resume();
        } catch {
          // ignore
        }
      }
    },
    stop: () => {
      if (sessionId === activeSessionId) {
        stopBrowserSpeech();
      }
    },
  };
}
