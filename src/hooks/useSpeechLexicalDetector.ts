import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

export type DetectorStatus =
  | 'idle'
  | 'listening'
  | 'paused'
  | 'completed'
  | 'unsupported'
  | 'denied'
  | 'error';

export interface LexicalTarget {
  id: string;
  wordIndex: number;
  word: string;
  acceptedVariants?: string[];
  category?: string;
  hint?: string;
  slotIndex?: number;
}

export interface NormalizeWordOptions {
  tolerarTildes?: boolean;
}

export interface SpeechLexicalDetectorOptions {
  tokens: string[];
  targets: LexicalTarget[];
  tolerarTildes?: boolean;
  windowRadius?: number;
  language?: string;
  onTargetDetected?: (target: LexicalTarget, spokenWord: string) => void;
  onAllTargetsCompleted?: () => void;
}

export interface SpeechLexicalDetectorResult {
  status: DetectorStatus;
  errorMessage: string | null;
  cursorIndex: number;
  windowStart: number;
  windowEnd: number;
  matchedTargetIds: string[];
  interimTranscript: string;
  volumeLevel: number;
  elapsedSeconds: number;
  isSupported: boolean;
  isListening: boolean;
  startListening: () => Promise<void>;
  pauseListening: () => void;
  stopAndCleanup: () => void;
  resetDetector: () => void;
  advanceCursorTo: (newIndex: number) => void;
  triggerTactileWord: (wordIndex: number) => boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

/**
 * Normaliza una palabra para comparación fonética/ortográfica en español.
 * - Convierte a minúsculas
 * - Elimina signos de puntuación
 * - Preserva la 'ñ' y aplica tolerancia opcional de tildes para evitar frustración en Primaria
 */
export function normalizeWord(
  rawWord: string,
  options: NormalizeWordOptions = { tolerarTildes: true }
): string {
  if (!rawWord) return '';
  const tolerarTildes = options.tolerarTildes !== false;

  let cleaned = rawWord
    .toLowerCase()
    .trim()
    .replace(/[.,;:¡!¿?«»"'()\[\]{}…—–\-_/\\]/g, '');

  if (tolerarTildes) {
    cleaned = cleaned
      .replace(/[áàäâ]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o')
      .replace(/[úùüû]/g, 'u');
  }

  return cleaned.trim();
}

/**
 * Tokeniza una frase o texto en palabras limpias preservando índices paralelos al renderizado.
 */
export function tokenizeTextWords(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

/**
 * Comprueba si una palabra pronunciada coincide con una palabra objetivo o sus variantes aceptadas.
 * Incluye tolerancia ortográfica leve de tildes y equivalencia fonética común en es-ES (b/v).
 */
function matchesLexicalWord(
  spokenRaw: string,
  targetWord: string,
  acceptedVariants: string[] = [],
  tolerarTildes = true
): boolean {
  const spoken = normalizeWord(spokenRaw, { tolerarTildes });
  if (!spoken) return false;

  const candidates = [targetWord, ...acceptedVariants]
    .map((c) => normalizeWord(c, { tolerarTildes }))
    .filter(Boolean);

  if (candidates.includes(spoken)) return true;

  // Tolerancia fonética mínima en español oral (b/v indistinguibles en SpeechRecognition)
  const phoneticSpoken = spoken.replace(/v/g, 'b');
  return candidates.some((c) => c.replace(/v/g, 'b') === phoneticSpoken);
}

export function useSpeechLexicalDetector(
  options: SpeechLexicalDetectorOptions
): SpeechLexicalDetectorResult {
  const {
    tokens,
    targets,
    tolerarTildes = true,
    windowRadius = 4,
    language = 'es-ES',
    onTargetDetected,
    onAllTargetsCompleted,
  } = options;

  const isSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

  const [status, setStatus] = useState<DetectorStatus>(() =>
    isSupported ? 'idle' : 'unsupported'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cursorIndex, setCursorIndex] = useState<number>(0);
  const [matchedTargetIds, setMatchedTargetIds] = useState<string[]>([]);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [volumeLevel, setVolumeLevel] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Referencias para acceso seguro en callbacks asíncronos y limpieza estricta de memoria
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timeoutsRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const shouldBeListeningRef = useRef<boolean>(false);

  const cursorIndexRef = useRef<number>(0);
  const matchedIdsRef = useRef<Set<string>>(new Set());
  const tokensRef = useRef<string[]>(tokens);
  const targetsRef = useRef<LexicalTarget[]>(targets);
  const onTargetDetectedRef = useRef(onTargetDetected);
  const onAllTargetsCompletedRef = useRef(onAllTargetsCompleted);

  useEffect(() => {
    tokensRef.current = tokens;
  }, [tokens]);

  useEffect(() => {
    targetsRef.current = targets;
  }, [targets]);

  useEffect(() => {
    onTargetDetectedRef.current = onTargetDetected;
  }, [onTargetDetected]);

  useEffect(() => {
    onAllTargetsCompletedRef.current = onAllTargetsCompleted;
  }, [onAllTargetsCompleted]);

  const registerTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timeoutsRef.current.delete(id);
      fn();
    }, ms);
    timeoutsRef.current.add(id);
    return id;
  }, []);

  const clearAllTimersAndFrames = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerIntervalRef.current !== null) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    timeoutsRef.current.forEach((id) => clearTimeout(id));
    timeoutsRef.current.clear();
  }, []);

  const releaseMicrophoneResources = useCallback(() => {
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch {
        // Ignorar errores al cerrar pistas de micrófono
      }
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        if (audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close().catch(() => {});
        }
      } catch {
        // Ignorar errores de cierre de AudioContext
      }
      audioContextRef.current = null;
      analyserRef.current = null;
    }
    if (isMountedRef.current) {
      setVolumeLevel(0);
    }
  }, []);

  const stopRecognitionInstance = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onstart = null;
        recognitionRef.current.stop();
      } catch {
        // Ignorar si ya estaba detenido
      }
      recognitionRef.current = null;
    }
  }, []);

  const stopAndCleanup = useCallback(() => {
    shouldBeListeningRef.current = false;
    stopRecognitionInstance();
    clearAllTimersAndFrames();
    releaseMicrophoneResources();
  }, [stopRecognitionInstance, clearAllTimersAndFrames, releaseMicrophoneResources]);

  const pauseListening = useCallback(() => {
    stopAndCleanup();
    if (isMountedRef.current) {
      setStatus((prev) => (prev === 'completed' ? 'completed' : 'paused'));
    }
  }, [stopAndCleanup]);

  /**
   * Procesa palabras pronunciadas aplicando la ventana deslizante (±windowRadius)
   * respecto al puntero de lectura actual.
   */
  const processSpokenTokens = useCallback(
    (spokenWords: string[]) => {
      if (!spokenWords.length || !isMountedRef.current) return;

      const currentTokens = tokensRef.current;
      const currentTargets = targetsRef.current;
      let nextCursor = cursorIndexRef.current;

      for (const spokenRaw of spokenWords) {
        const minWindow = Math.max(0, nextCursor - windowRadius);
        const maxWindow = Math.min(currentTokens.length - 1, nextCursor + windowRadius);

        // 1. Evaluar primero si alguna palabra objetivo dentro de la ventana deslizante coincide
        const matchedTarget = currentTargets.find(
          (t) =>
            !matchedIdsRef.current.has(t.id) &&
            t.wordIndex >= minWindow &&
            t.wordIndex <= maxWindow &&
            matchesLexicalWord(spokenRaw, t.word, t.acceptedVariants, tolerarTildes)
        );

        if (matchedTarget) {
          matchedIdsRef.current.add(matchedTarget.id);
          const updatedMatched = Array.from(matchedIdsRef.current);
          setMatchedTargetIds(updatedMatched);

          // Avanzar puntero de lectura de forma natural más allá de la palabra capturada
          if (matchedTarget.wordIndex >= nextCursor) {
            nextCursor = Math.min(currentTokens.length - 1, matchedTarget.wordIndex + 1);
            cursorIndexRef.current = nextCursor;
            setCursorIndex(nextCursor);
          }

          onTargetDetectedRef.current?.(matchedTarget, spokenRaw);

          // Comprobar si se completaron todos los objetivos
          if (
            currentTargets.length > 0 &&
            updatedMatched.length >= currentTargets.length
          ) {
            stopAndCleanup();
            setStatus('completed');
            onAllTargetsCompletedRef.current?.();
            return;
          }
          continue;
        }

        // 2. Si no es palabra objetivo, comprobar palabras de contexto del texto hacia adelante
        // para mover el puntero de lectura en tiempo real sin saltos bruscos
        const spokenNorm = normalizeWord(spokenRaw, { tolerarTildes });
        if (spokenNorm.length >= 3) {
          const forwardLimit = Math.min(currentTokens.length - 1, nextCursor + windowRadius);
          for (let idx = nextCursor; idx <= forwardLimit; idx++) {
            const tokenNorm = normalizeWord(currentTokens[idx], { tolerarTildes });
            if (tokenNorm === spokenNorm) {
              nextCursor = Math.min(currentTokens.length - 1, idx + 1);
              cursorIndexRef.current = nextCursor;
              setCursorIndex(nextCursor);
              break;
            }
          }
        }
      }
    },
    [windowRadius, tolerarTildes, stopAndCleanup]
  );

  const startVolumeMonitor = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!isMountedRef.current || !shouldBeListeningRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateVolume = () => {
        if (!isMountedRef.current || !shouldBeListeningRef.current || !analyserRef.current) {
          return;
        }
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setVolumeLevel(normalized);
        rafRef.current = requestAnimationFrame(updateVolume);
      };
      rafRef.current = requestAnimationFrame(updateVolume);
    } catch {
      // Si el analizador visual falla pero SpeechRecognition continúa, degradar silenciosamente
      setVolumeLevel(0);
    }
  }, []);

  const createAndStartRecognition = useCallback(() => {
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRecCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      setStatus('unsupported');
      setErrorMessage(
        'Tu navegador no admite reconocimiento de voz en directo. Puedes usar el Modo Práctica Táctil.'
      );
      shouldBeListeningRef.current = false;
      return;
    }

    stopRecognitionInstance();

    const recognition = new SpeechRecCtor();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 2;

    recognition.onstart = () => {
      if (!isMountedRef.current) return;
      setStatus('listening');
      setErrorMessage(null);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      if (!isMountedRef.current || !shouldBeListeningRef.current) return;

      let latestInterim = '';
      const wordsToProcess: string[] = [];

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result || result.length === 0) continue;
        const transcript = result[0].transcript || '';
        latestInterim = transcript;

        // Usar resultados provisionales (interimResults) y finales para latencia mínima
        const chunkWords = tokenizeTextWords(transcript);
        // Procesamos las últimas 6 palabras del fragmento activo para evitar re-evaluar todo
        const recentWords = chunkWords.slice(-6);
        wordsToProcess.push(...recentWords);
      }

      setInterimTranscript(latestInterim.trim());
      if (wordsToProcess.length > 0) {
        processSpokenTokens(wordsToProcess);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (!isMountedRef.current) return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        stopAndCleanup();
        setStatus('denied');
        setErrorMessage(
          'No tenemos permiso para usar el micrófono. Activa el modo táctil para jugar tocando las palabras.'
        );
      } else if (event.error === 'no-speech' || event.error === 'aborted') {
        // Silencio momentáneo o cierre controlado; no mostramos error alarmante
      } else {
        setStatus('error');
        setErrorMessage(
          'Hubo una pequeña interferencia con el micrófono. Puedes reintentar o usar el modo táctil.'
        );
      }
    };

    recognition.onend = () => {
      if (!isMountedRef.current) return;
      if (shouldBeListeningRef.current) {
        // Re-enganchar escucha continua mientras la misión esté activa
        registerTimeout(() => {
          if (isMountedRef.current && shouldBeListeningRef.current) {
            try {
              recognition.start();
            } catch {
              // Si falla el reinicio directo, recrear instancia
              createAndStartRecognition();
            }
          }
        }, 180);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setStatus('error');
      setErrorMessage('No se pudo iniciar el micrófono. Prueba el modo táctil.');
      shouldBeListeningRef.current = false;
    }
  }, [
    language,
    stopRecognitionInstance,
    stopAndCleanup,
    processSpokenTokens,
    registerTimeout,
  ]);

  const startListening = useCallback(async () => {
    if (!isSupported) {
      setStatus('unsupported');
      setErrorMessage(
        'Este dispositivo no soporta reconocimiento de voz continuo. Usa el Modo Práctica Táctil.'
      );
      return;
    }

    if (matchedIdsRef.current.size >= targetsRef.current.length && targetsRef.current.length > 0) {
      setStatus('completed');
      return;
    }

    shouldBeListeningRef.current = true;
    setErrorMessage(null);
    setStatus('listening');

    if (timerIntervalRef.current === null) {
      timerIntervalRef.current = setInterval(() => {
        if (isMountedRef.current && shouldBeListeningRef.current) {
          setElapsedSeconds((s) => s + 1);
        }
      }, 1000);
    }

    createAndStartRecognition();
    await startVolumeMonitor();
  }, [isSupported, createAndStartRecognition, startVolumeMonitor]);

  const advanceCursorTo = useCallback((newIndex: number) => {
    const clamped = Math.max(0, Math.min(tokensRef.current.length - 1, newIndex));
    cursorIndexRef.current = clamped;
    setCursorIndex(clamped);
  }, []);

  /**
   * Respaldo de accesibilidad táctil: permite seleccionar una palabra en pantalla
   * dentro de la ventana deslizante cuando el micrófono falla o no está disponible.
   */
  const triggerTactileWord = useCallback(
    (wordIndex: number): boolean => {
      const currentTokens = tokensRef.current;
      const currentTargets = targetsRef.current;
      const minWindow = Math.max(0, cursorIndexRef.current - windowRadius);
      const maxWindow = Math.min(currentTokens.length - 1, cursorIndexRef.current + windowRadius);

      // Permitimos capturar si está en la ventana deslizante o es un objetivo próximo
      const matchedTarget = currentTargets.find(
        (t) =>
          !matchedIdsRef.current.has(t.id) &&
          (t.wordIndex === wordIndex ||
            (t.wordIndex >= minWindow &&
              t.wordIndex <= maxWindow &&
              matchesLexicalWord(currentTokens[wordIndex] || '', t.word, t.acceptedVariants, tolerarTildes)))
      );

      if (matchedTarget && matchedTarget.wordIndex >= minWindow && matchedTarget.wordIndex <= maxWindow) {
        matchedIdsRef.current.add(matchedTarget.id);
        const updatedMatched = Array.from(matchedIdsRef.current);
        setMatchedTargetIds(updatedMatched);

        if (matchedTarget.wordIndex >= cursorIndexRef.current) {
          const nextCursor = Math.min(currentTokens.length - 1, matchedTarget.wordIndex + 1);
          cursorIndexRef.current = nextCursor;
          setCursorIndex(nextCursor);
        }

        onTargetDetectedRef.current?.(matchedTarget, currentTokens[wordIndex] || matchedTarget.word);

        if (currentTargets.length > 0 && updatedMatched.length >= currentTargets.length) {
          stopAndCleanup();
          setStatus('completed');
          onAllTargetsCompletedRef.current?.();
        }
        return true;
      }

      // Si pulsa una palabra normal cercana, avanza el puntero de lectura para calibrarse
      if (wordIndex >= cursorIndexRef.current && wordIndex <= maxWindow + 2) {
        advanceCursorTo(wordIndex + 1);
      }
      return false;
    },
    [windowRadius, tolerarTildes, stopAndCleanup, advanceCursorTo]
  );

  const resetDetector = useCallback(() => {
    stopAndCleanup();
    cursorIndexRef.current = 0;
    matchedIdsRef.current = new Set();
    setCursorIndex(0);
    setMatchedTargetIds([]);
    setInterimTranscript('');
    setElapsedSeconds(0);
    setErrorMessage(null);
    setStatus(isSupported ? 'idle' : 'unsupported');
  }, [stopAndCleanup, isSupported]);

  // Limpieza obligatoria al desmontar componente (sin fugas de micrófono ni timers)
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopAndCleanup();
    };
  }, [stopAndCleanup]);

  const windowStart = Math.max(0, cursorIndex - windowRadius);
  const windowEnd = Math.min(Math.max(0, tokens.length - 1), cursorIndex + windowRadius);

  return {
    status,
    errorMessage,
    cursorIndex,
    windowStart,
    windowEnd,
    matchedTargetIds,
    interimTranscript,
    volumeLevel,
    elapsedSeconds,
    isSupported,
    isListening: status === 'listening',
    startListening,
    pauseListening,
    stopAndCleanup,
    resetDetector,
    advanceCursorTo,
    triggerTactileWord,
  };
}
