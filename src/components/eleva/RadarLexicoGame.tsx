import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  Radio,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  Hand,
  Sparkles,
  Volume2,
  AlertTriangle,
  Award,
  Flame,
  Radar,
} from 'lucide-react';
import {
  RadarLexicoMission,
  buildTokenizedLinesAndTargets,
} from '../../data/elevaMissions3Primaria';
import {
  useSpeechLexicalDetector,
  LexicalTarget,
} from '../../hooks/useSpeechLexicalDetector';
import { gameAudio, lanzarConfeti } from '../../utils/gameAudioAndEffects';
import {
  clampElevaAntiCheatMetrics,
  persistElevaOralSession,
} from '../../utils/elevaProgressPersistence';

export interface RadarLexicoCompleteResult {
  missionId: string;
  pcpm: number;
  precisionLectura: number;
  scoreFinal: number;
  tiempoSegundos: number;
  palabrasCapturadas: string[];
  totalFallos: number;
}

interface RadarLexicoGameProps {
  mission: RadarLexicoMission;
  studentId: string;
  studentAlias: string;
  studentAvatar?: string;
  colegioId?: string;
  aulaId?: string;
  hasNextMission?: boolean;
  onNextMission?: () => void;
  onMissionComplete?: (result: RadarLexicoCompleteResult) => void;
  onScoreEarned?: (delta: number, newCombo: number) => void;
}

export const RadarLexicoGame: React.FC<RadarLexicoGameProps> = ({
  mission,
  studentId,
  studentAlias,
  studentAvatar,
  colegioId,
  aulaId,
  hasNextMission = false,
  onNextMission,
  onMissionComplete,
  onScoreEarned,
}) => {
  const [tolerarTildes, setTolerarTildes] = useState<boolean>(true);
  const [tactileMode, setTactileMode] = useState<boolean>(false);
  const [combo, setCombo] = useState<number>(0);
  const [sessionScore, setSessionScore] = useState<number>(0);
  const [tactileMisses, setTactileMisses] = useState<number>(0);
  const [pulseTargetId, setPulseTargetId] = useState<string | null>(null);
  const [capturedDetails, setCapturedDetails] = useState<
    { id: string; word: string; categoria: string; pista: string; puntos: number }[]
  >([]);
  const [completedSummary, setCompletedSummary] =
    useState<RadarLexicoCompleteResult | null>(null);

  const pulseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasPersistedRef = useRef<boolean>(false);

  const { allTokens, lineTokenRanges, resolvedTargets } = useMemo(() => {
    return buildTokenizedLinesAndTargets(
      mission.lineas,
      mission.objetivos.map((o) => ({
        id: o.id,
        word: o.word,
        acceptedVariants: o.acceptedVariants,
        categoria: o.categoria,
        hint: o.pista,
      }))
    );
  }, [mission]);

  const targetByWordIndex = useMemo(() => {
    const map = new Map<number, LexicalTarget>();
    resolvedTargets.forEach((t) => {
      map.set(t.wordIndex, t);
    });
    return map;
  }, [resolvedTargets]);

  const handleTargetDetected = useCallback(
    (target: LexicalTarget) => {
      gameAudio.playSuccess();
      const nextCombo = combo + 1;
      const earned = 50 + Math.min(5, nextCombo) * 15;
      setCombo(nextCombo);
      setSessionScore((prev) => prev + earned);
      onScoreEarned?.(earned, nextCombo);

      const objDef = mission.objetivos.find((o) => o.id === target.id);
      setCapturedDetails((prev) => {
        if (prev.some((p) => p.id === target.id)) return prev;
        return [
          ...prev,
          {
            id: target.id,
            word: objDef?.word || target.word,
            categoria: objDef?.categoria || target.category || 'Objetivo',
            pista: objDef?.pista || target.hint || '',
            puntos: earned,
          },
        ];
      });

      setPulseTargetId(target.id);
      if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
      pulseTimeoutRef.current = setTimeout(() => {
        setPulseTargetId(null);
      }, 900);
    },
    [combo, mission.objetivos, onScoreEarned]
  );

  const {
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
    isListening,
    startListening,
    pauseListening,
    stopAndCleanup,
    resetDetector,
    advanceCursorTo,
    triggerTactileWord,
  } = useSpeechLexicalDetector({
    tokens: allTokens,
    targets: resolvedTargets,
    tolerarTildes,
    windowRadius: 4,
    language: 'es-ES',
    onTargetDetected: handleTargetDetected,
  });

  // Activar automáticamente modo táctil si el navegador no soporta voz o deniega permiso
  useEffect(() => {
    if (status === 'unsupported' || status === 'denied') {
      setTactileMode(true);
    }
  }, [status]);

  // Reiniciar estado completo al cambiar de misión
  useEffect(() => {
    hasPersistedRef.current = false;
    setCombo(0);
    setSessionScore(0);
    setTactileMisses(0);
    setCapturedDetails([]);
    setCompletedSummary(null);
    setPulseTargetId(null);
    resetDetector();
  }, [mission.id, resetDetector]);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
      stopAndCleanup();
    };
  }, [stopAndCleanup]);

  // Finalización automática cuando se capturan todas las palabras objetivo
  useEffect(() => {
    if (
      resolvedTargets.length > 0 &&
      matchedTargetIds.length >= resolvedTargets.length &&
      !hasPersistedRef.current
    ) {
      hasPersistedRef.current = true;
      stopAndCleanup();
      gameAudio.playFanfare();
      lanzarConfeti();

      const safeSecs = Math.max(12, elapsedSeconds);
      const rawPcpm = Math.round((allTokens.length / safeSecs) * 60);
      const rawPrecision = Math.max(
        60,
        Math.round(
          ((resolvedTargets.length - Math.min(tactileMisses, resolvedTargets.length - 1)) /
            resolvedTargets.length) *
            100
        )
      );
      const bonusTiempo = safeSecs <= 90 ? 120 : 60;
      const clamped = clampElevaAntiCheatMetrics(
        rawPcpm,
        rawPrecision,
        sessionScore + bonusTiempo
      );

      const capturedWords = capturedDetails.map((c) => c.word);
      const summary: RadarLexicoCompleteResult = {
        missionId: mission.id,
        pcpm: clamped.pcpm,
        precisionLectura: clamped.precisionLectura,
        scoreFinal: clamped.scoreFinal,
        tiempoSegundos: safeSecs,
        palabrasCapturadas: capturedWords,
        totalFallos: tactileMisses,
      };
      setCompletedSummary(summary);
      onMissionComplete?.(summary);

      persistElevaOralSession({
        alumnoId: studentId,
        alumnoAlias: studentAlias,
        colegioId,
        aulaId,
        curso: mission.curso,
        habilidadEleva: 'anticipacion_ocular',
        actividadId: mission.id,
        tituloActividad: `ELEVA [RADAR LÉXICO]: Reto ${mission.numeroActividad} - ${mission.titulo}`,
        pcpm: clamped.pcpm,
        precisionLectura: clamped.precisionLectura,
        scoreFinal: clamped.scoreFinal,
        tiempoSegundos: safeSecs,
        palabrasCapturadas: capturedWords,
        totalFallos: tactileMisses,
        observaciones: `Radar Léxico completado (${capturedWords.length}/${resolvedTargets.length} palabras rastreadas).`,
      }).catch(() => {});
    }
  }, [
    matchedTargetIds.length,
    resolvedTargets.length,
    allTokens.length,
    elapsedSeconds,
    sessionScore,
    tactileMisses,
    capturedDetails,
    mission,
    studentId,
    studentAlias,
    colegioId,
    aulaId,
    stopAndCleanup,
    onMissionComplete,
  ]);

  const handleRestart = () => {
    gameAudio.playPop();
    hasPersistedRef.current = false;
    setCombo(0);
    setSessionScore(0);
    setTactileMisses(0);
    setCapturedDetails([]);
    setCompletedSummary(null);
    setPulseTargetId(null);
    resetDetector();
  };

  const handleWordInteraction = (globalIdx: number) => {
    if (completedSummary) return;
    if (tactileMode) {
      const hit = triggerTactileWord(globalIdx);
      if (!hit) {
        const isInWindow = globalIdx >= windowStart && globalIdx <= windowEnd;
        if (isInWindow) {
          gameAudio.playError();
          setCombo(0);
          setTactileMisses((m) => m + 1);
        } else {
          // Calibración si pulsa más adelante para recolocar el puntero de lectura
          advanceCursorTo(globalIdx);
          gameAudio.playPop();
        }
      }
    } else {
      // En modo voz, tocar una palabra permite al alumno recolocar suavemente la ventana de lectura
      advanceCursorTo(globalIdx);
      gameAudio.playPop();
    }
  };

  const progressPercent =
    resolvedTargets.length > 0
      ? Math.round((matchedTargetIds.length / resolvedTargets.length) * 100)
      : 0;

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* CABECERA DE MISIÓN DEL RADAR (SIN EXPONER EMAILS NI PII) */}
      <div className="bg-slate-950 text-white rounded-3xl p-5 sm:p-6 border border-sky-500/40 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
              <Radar
                className={`w-7 h-7 text-sky-300 ${isListening ? 'animate-spin' : ''}`}
                style={isListening ? { animationDuration: '4s' } : undefined}
              />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300 font-semibold">
                <span>Radar Léxico · {mission.curso}</span>
                <span aria-hidden="true">·</span>
                <span>{mission.nivelDificultad}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-200">
                  <span>{studentAvatar || '🛰️'}</span>
                  <span>{studentAlias}</span>
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black font-['Fredoka'] text-white leading-tight">
                {mission.titulo}
              </h3>
            </div>
          </div>

          {/* Marcadores Numéricos Tabulares */}
          <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
            <div className="px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-700 text-center min-w-[92px]">
              <span className="text-[11px] font-bold text-slate-400 block">Capturas</span>
              <span className="text-base font-black text-emerald-400">
                {matchedTargetIds.length} / {resolvedTargets.length}
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-700 text-center min-w-[92px]">
              <span className="text-[11px] font-bold text-slate-400 block">Puntos</span>
              <span className="text-base font-black text-amber-400">{sessionScore}</span>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-700 text-center min-w-[82px]">
              <span className="text-[11px] font-bold text-slate-400 block">Combo</span>
              <span className="text-base font-black text-sky-300 inline-flex items-center gap-1">
                <Flame className="w-4 h-4 text-orange-400" />
                x{Math.max(1, combo)}
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-700 text-center min-w-[78px]">
              <span className="text-[11px] font-bold text-slate-400 block">Tiempo</span>
              <span className="text-base font-black text-slate-100">
                {Math.floor(elapsedSeconds / 60)}:
                {String(elapsedSeconds % 60).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Consigna Pedagógica / Misión del Radar */}
        <div className="p-4 rounded-2xl bg-sky-900/50 border border-sky-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Radio className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-black text-amber-300 uppercase tracking-wide block">
                Misión del Radar
              </span>
              <p className="text-sm sm:text-base font-bold text-white leading-snug">
                {mission.misionRadar}
              </p>
            </div>
          </div>

          {/* Barra de progreso del escaneo */}
          <div className="w-full sm:w-44 shrink-0 space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-sky-200 tabular-nums">
              <span>Progreso</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ZONA PRINCIPAL EN 2 COLUMNAS: ESCENARIO DE LECTURA (65%) + PANEL DE CAPTURAS Y MICRÓFONO (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* COLUMNA IZQUIERDA: TEXTO NARRATIVO TIPO SONAR DE ALTO CONTRASTE */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <Volume2 className="w-4 h-4 text-sky-600" />
                <span>
                  {tactileMode
                    ? 'Modo táctil activo: lee en orden y toca las palabras objetivo dentro de la zona azul.'
                    : 'Lee el texto en voz alta en orden. El radar escaneará las palabras objetivo automáticamente.'}
                </span>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={tolerarTildes}
                  onChange={(e) => setTolerarTildes(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <span>Tolerar tildes</span>
              </label>
            </div>

            {/* Líneas narrativas con puntero deslizante ±4 palabras */}
            <div className="space-y-3.5 text-lg sm:text-xl leading-[1.9] text-slate-900 font-medium">
              {lineTokenRanges.map((line) => (
                <p
                  key={line.lineIndex}
                  className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 p-2.5 rounded-2xl bg-slate-50/80 border border-slate-100"
                >
                  <span className="text-xs font-mono font-bold text-slate-400 mr-1 select-none tabular-nums">
                    L{line.lineIndex + 1}
                  </span>
                  {line.words.map((tokenObj) => {
                    const target = targetByWordIndex.get(tokenObj.globalIndex);
                    const isMatched = target ? matchedTargetIds.includes(target.id) : false;
                    const isPulsing = target ? pulseTargetId === target.id : false;
                    const isCursor = tokenObj.globalIndex === cursorIndex && !completedSummary;
                    const isInWindow =
                      tokenObj.globalIndex >= windowStart &&
                      tokenObj.globalIndex <= windowEnd &&
                      !completedSummary;

                    return (
                      <button
                        key={tokenObj.globalIndex}
                        type="button"
                        onClick={() => handleWordInteraction(tokenObj.globalIndex)}
                        title={
                          tactileMode
                            ? 'Toca esta palabra si corresponde al objetivo'
                            : 'Toca para recolocar tu punto de lectura'
                        }
                        className={`relative px-1.5 py-0.5 rounded-xl transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                          isMatched
                            ? 'bg-emerald-100 text-emerald-950 font-extrabold border border-emerald-400 shadow-xs'
                            : isCursor
                            ? 'bg-sky-200/90 text-sky-950 font-bold underline decoration-sky-600 decoration-2 underline-offset-4'
                            : isInWindow
                            ? 'bg-sky-50 text-slate-900 border-b-2 border-sky-300'
                            : 'hover:bg-slate-200/70 text-slate-800'
                        } ${isPulsing ? 'scale-110 ring-4 ring-emerald-300' : ''}`}
                      >
                        <span>{tokenObj.text}</span>
                        {isMatched && (
                          <CheckCircle2
                            className="inline-block w-4 h-4 text-emerald-700 ml-1 -mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>
          </div>

          {/* Barra inferior discreta de transcripción efímera en vivo (solo memoria) */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-slate-700 shrink-0">Lectura detectada:</span>
              <span className="italic truncate max-w-md text-slate-600">
                {interimTranscript
                  ? `«${interimTranscript}»`
                  : isListening
                  ? 'Escuchando tu voz en directo...'
                  : 'Pulsa «Activar Radar» para comenzar a leer.'}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
              Privacidad: audio en memoria (no se graba)
            </span>
          </div>
        </div>

        {/* COLUMNA DERECHA: CONTROL DEL RADAR + PANEL DE CAPTURAS */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Control del Micrófono y Estado */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-700 shadow-md space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-sky-300">
                Control de Voz
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                  isListening
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                    : tactileMode
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                    : 'bg-slate-800 text-slate-300 border-slate-600'
                }`}
              >
                {isListening
                  ? '● Escuchando'
                  : status === 'completed'
                  ? '✓ Completado'
                  : status === 'paused'
                  ? '⏸ Pausado'
                  : tactileMode
                  ? '👆 Modo Táctil'
                  : 'En espera'}
              </span>
            </div>

            {/* Botón Principal >= 44px */}
            {!completedSummary && (
              <div className="space-y-2.5">
                {!isListening ? (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playMicStart();
                      startListening();
                    }}
                    disabled={!isSupported}
                    className="w-full min-h-[52px] py-3.5 px-5 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 disabled:opacity-40 text-slate-950 font-black text-base flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-transform active:scale-98"
                  >
                    <Mic className="w-5 h-5" />
                    <span>{status === 'paused' ? 'Reanudar Radar' : 'Activar Radar'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playMicStop();
                      pauseListening();
                    }}
                    className="w-full min-h-[52px] py-3.5 px-5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-base flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-transform active:scale-98"
                  >
                    <Pause className="w-5 h-5" />
                    <span>Pausar Radar</span>
                  </button>
                )}

                {/* Visualizador de onda sonora en vivo */}
                {isListening && (
                  <div className="bg-slate-950 rounded-2xl p-3 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-sky-300">
                      <span>Señal de micrófono</span>
                      <span className="tabular-nums">{volumeLevel}%</span>
                    </div>
                    <div className="flex items-end gap-1 h-7">
                      {[0.25, 0.45, 0.7, 0.95, 0.85, 0.65, 0.9, 0.55, 0.75, 0.4, 0.6, 0.3].map(
                        (factor, idx) => {
                          const h = Math.max(
                            18,
                            Math.min(100, Math.round(volumeLevel * factor + 12))
                          );
                          return (
                            <div
                              key={idx}
                              className="flex-1 rounded-full bg-gradient-to-t from-sky-500 to-emerald-400 transition-all duration-100"
                              style={{ height: `${h}%` }}
                            />
                          );
                        }
                      )}
                    </div>
                  </div>
                )}

                {/* Aviso o conmutador accesible al Modo Práctica Táctil */}
                {errorMessage && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-100 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setTactileMode((prev) => !prev);
                  }}
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    tactileMode
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                  }`}
                >
                  <Hand className="w-4 h-4" />
                  <span>
                    {tactileMode
                      ? 'Modo Práctica Táctil Activo'
                      : '¿Sin micrófono? Usar Modo Táctil'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Panel de Capturas del Radar */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h4 className="font-black text-slate-900 font-['Fredoka'] text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  <span>Panel de Capturas</span>
                </h4>
                <span className="text-xs font-black text-sky-700 tabular-nums">
                  {capturedDetails.length} / {resolvedTargets.length}
                </span>
              </div>

              {capturedDetails.length === 0 ? (
                <div className="py-6 text-center space-y-1.5 text-slate-500">
                  <MicOff className="w-6 h-6 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold">
                    Aún no has capturado palabras objetivo.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Lee despacio y con claridad desde la línea 1.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                  {capturedDetails.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 animate-in fade-in duration-200"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-black text-sm text-emerald-950 truncate">
                            {item.word}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-800 block pl-5">
                          {item.categoria}
                        </span>
                      </div>
                      <span className="text-xs font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-lg shrink-0 tabular-nums">
                        +{item.puntos}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleRestart}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar Misión</span>
            </button>
          </div>
        </div>
      </div>

      {/* RESUMEN DE VICTORIA AL COMPLETAR EL RADAR LÉXICO */}
      {completedSummary && (
        <div className="bg-gradient-to-r from-emerald-50 via-sky-50 to-indigo-50 rounded-3xl border-2 border-emerald-300 p-6 sm:p-8 shadow-md space-y-5 animate-in fade-in duration-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shrink-0">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-black uppercase text-emerald-800 tracking-wide block">
                  ¡Escaneo Radar Completado!
                </span>
                <h4 className="text-2xl font-black text-slate-900 font-['Fredoka']">
                  ¡Excelente lectura, {studentAlias}!
                </h4>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 tabular-nums">
              <div className="px-4 py-2 rounded-2xl bg-white border border-emerald-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 block">Velocidad</span>
                <span className="text-lg font-black text-sky-700">
                  {completedSummary.pcpm} PCPM
                </span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-white border border-emerald-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 block">Precisión</span>
                <span className="text-lg font-black text-emerald-700">
                  {completedSummary.precisionLectura}%
                </span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-white border border-emerald-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 block">Score Final</span>
                <span className="text-lg font-black text-amber-600">
                  {completedSummary.scoreFinal} pts
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-200/60">
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 text-sky-600" />
              <span>Repetir Misión</span>
            </button>

            {hasNextMission && onNextMission && (
              <button
                type="button"
                onClick={onNextMission}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-black flex items-center gap-2 shadow-md cursor-pointer"
              >
                <span>Siguiente Misión Radar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
