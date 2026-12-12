import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  FlaskConical,
  Sparkles,
  Mic,
  Pause,
  Play,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  Hand,
  AlertTriangle,
  Award,
  Flame,
  Lock,
  Unlock,
  Volume2,
} from 'lucide-react';
import {
  AlquimiaLexicaMission,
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

export interface AlquimiaLexicaCompleteResult {
  missionId: string;
  pcpm: number;
  precisionLectura: number;
  scoreFinal: number;
  tiempoSegundos: number;
  palabrasCapturadas: string[];
  totalFallos: number;
}

interface AlquimiaLexicaGameProps {
  mission: AlquimiaLexicaMission;
  studentId: string;
  studentAlias: string;
  studentAvatar?: string;
  colegioId?: string;
  aulaId?: string;
  hasNextMission?: boolean;
  onNextMission?: () => void;
  onMissionComplete?: (result: AlquimiaLexicaCompleteResult) => void;
  onScoreEarned?: (delta: number, newCombo: number) => void;
}

export const AlquimiaLexicaGame: React.FC<AlquimiaLexicaGameProps> = ({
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
  const [estrofaIndex, setEstrofaIndex] = useState<number>(0);
  const [tolerarTildes, setTolerarTildes] = useState<boolean>(true);
  const [tactileMode, setTactileMode] = useState<boolean>(false);
  const [combo, setCombo] = useState<number>(0);
  const [sessionScore, setSessionScore] = useState<number>(0);
  const [totalSecondsAcc, setTotalSecondsAcc] = useState<number>(0);
  const [tactileMisses, setTactileMisses] = useState<number>(0);
  const [flyingWord, setFlyingWord] = useState<{ word: string; slotIndex: number } | null>(null);
  const [reactionFlash, setReactionFlash] = useState<boolean>(false);
  const [allCapturedWords, setAllCapturedWords] = useState<string[]>([]);
  const [capturedBySlot, setCapturedBySlot] = useState<
    Record<number, { word: string; categoria: string; explicacion: string }>
  >({});
  const [completedSummary, setCompletedSummary] =
    useState<AlquimiaLexicaCompleteResult | null>(null);

  const flyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stanzaTransitionedRef = useRef<boolean>(false);
  const hasPersistedRef = useRef<boolean>(false);

  const currentEstrofa = mission.estrofas[estrofaIndex] || mission.estrofas[0];

  const { allTokens, lineTokenRanges, resolvedTargets } = useMemo(() => {
    if (!currentEstrofa) {
      return { allTokens: [], lineTokenRanges: [], resolvedTargets: [] };
    }
    return buildTokenizedLinesAndTargets(
      currentEstrofa.lineas,
      currentEstrofa.ingredientes.map((ing) => ({
        id: ing.id,
        word: ing.palabraEnTexto,
        acceptedVariants: ing.acceptedVariants,
        categoria: ing.categoriaMorfologica,
        hint: ing.etiquetaPista,
        slotIndex: ing.slotIndex,
      }))
    );
  }, [currentEstrofa]);

  const targetByWordIndex = useMemo(() => {
    const map = new Map<number, LexicalTarget>();
    resolvedTargets.forEach((t) => {
      map.set(t.wordIndex, t);
    });
    return map;
  }, [resolvedTargets]);

  const handleIngredientDetected = useCallback(
    (target: LexicalTarget, spokenWord: string) => {
      gameAudio.playSuccess();
      const nextCombo = combo + 1;
      const earned = 65 + Math.min(5, nextCombo) * 15;
      setCombo(nextCombo);
      setSessionScore((prev) => prev + earned);
      onScoreEarned?.(earned, nextCombo);

      const ingDef = currentEstrofa?.ingredientes.find((i) => i.id === target.id);
      const slotIdx = ingDef ? ingDef.slotIndex : target.slotIndex ?? 0;
      const displayWord = ingDef?.palabraEnTexto || spokenWord || target.word;

      setCapturedBySlot((prev) => ({
        ...prev,
        [slotIdx]: {
          word: displayWord,
          categoria: ingDef?.categoriaMorfologica || target.category || 'Alquimia',
          explicacion: ingDef?.explicacion || '',
        },
      }));

      setAllCapturedWords((prev) =>
        prev.includes(displayWord) ? prev : [...prev, displayWord]
      );

      // Animación de palabra "volando" hacia el caldero
      setFlyingWord({ word: displayWord, slotIndex: slotIdx });
      if (flyTimeoutRef.current) clearTimeout(flyTimeoutRef.current);
      flyTimeoutRef.current = setTimeout(() => {
        setFlyingWord(null);
      }, 950);
    },
    [combo, currentEstrofa, onScoreEarned]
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
    onTargetDetected: handleIngredientDetected,
  });

  useEffect(() => {
    if (status === 'unsupported' || status === 'denied') {
      setTactileMode(true);
    }
  }, [status]);

  // Reinicio completo al cambiar de misión
  useEffect(() => {
    hasPersistedRef.current = false;
    stanzaTransitionedRef.current = false;
    setEstrofaIndex(0);
    setCombo(0);
    setSessionScore(0);
    setTotalSecondsAcc(0);
    setTactileMisses(0);
    setAllCapturedWords([]);
    setCapturedBySlot({});
    setCompletedSummary(null);
    setReactionFlash(false);
    setFlyingWord(null);
    resetDetector();
  }, [mission.id, resetDetector]);

  useEffect(() => {
    return () => {
      if (flyTimeoutRef.current) clearTimeout(flyTimeoutRef.current);
      if (reactionTimeoutRef.current) clearTimeout(reactionTimeoutRef.current);
      stopAndCleanup();
    };
  }, [stopAndCleanup]);

  // Al completar los 3 ingredientes de la estrofa actual -> Reacción Alquímica
  useEffect(() => {
    if (
      resolvedTargets.length > 0 &&
      matchedTargetIds.length >= resolvedTargets.length &&
      !stanzaTransitionedRef.current
    ) {
      stanzaTransitionedRef.current = true;
      const stanzaSecs = Math.max(8, elapsedSeconds);
      const nextTotalSecs = totalSecondsAcc + stanzaSecs;
      setTotalSecondsAcc(nextTotalSecs);

      setReactionFlash(true);
      gameAudio.playFanfare();
      lanzarConfeti();

      const hasMoreStanzas = estrofaIndex < mission.estrofas.length - 1;

      if (hasMoreStanzas) {
        stopAndCleanup();
        if (reactionTimeoutRef.current) clearTimeout(reactionTimeoutRef.current);
        reactionTimeoutRef.current = setTimeout(() => {
          setReactionFlash(false);
          setCapturedBySlot({});
          stanzaTransitionedRef.current = false;
          setEstrofaIndex((idx) => idx + 1);
          resetDetector();
        }, 1800);
      } else if (!hasPersistedRef.current) {
        hasPersistedRef.current = true;
        stopAndCleanup();

        const totalNarrativeWords = mission.estrofas.reduce(
          (acc, e) => acc + e.lineas.join(' ').split(/\s+/).filter(Boolean).length,
          0
        );
        const totalIngredients = mission.estrofas.reduce(
          (acc, e) => acc + e.ingredientes.length,
          0
        );
        const rawPcpm = Math.round((totalNarrativeWords / Math.max(12, nextTotalSecs)) * 60);
        const rawPrecision = Math.max(
          65,
          Math.round(
            ((totalIngredients - Math.min(tactileMisses, totalIngredients - 1)) /
              Math.max(1, totalIngredients)) *
              100
          )
        );
        const clamped = clampElevaAntiCheatMetrics(
          rawPcpm,
          rawPrecision,
          sessionScore + 150
        );

        const finalWords = Array.from(
          new Set([
            ...allCapturedWords,
            ...currentEstrofa.ingredientes.map((i) => i.palabraEnTexto),
          ])
        );

        const summary: AlquimiaLexicaCompleteResult = {
          missionId: mission.id,
          pcpm: clamped.pcpm,
          precisionLectura: clamped.precisionLectura,
          scoreFinal: clamped.scoreFinal,
          tiempoSegundos: Math.max(12, nextTotalSecs),
          palabrasCapturadas: finalWords,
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
          habilidadEleva: 'lexico_sustitucion',
          actividadId: mission.id,
          tituloActividad: `ELEVA [ALQUIMIA LÉXICA]: Reto ${mission.numeroActividad} - ${mission.titulo}`,
          pcpm: clamped.pcpm,
          precisionLectura: clamped.precisionLectura,
          scoreFinal: clamped.scoreFinal,
          tiempoSegundos: Math.max(12, nextTotalSecs),
          palabrasCapturadas: finalWords,
          totalFallos: tactileMisses,
          observaciones: `Alquimia Léxica completada (${mission.estrofas.length} pociones destiladas por lectura oral).`,
        }).catch(() => {});
      }
    }
  }, [
    matchedTargetIds.length,
    resolvedTargets.length,
    elapsedSeconds,
    totalSecondsAcc,
    estrofaIndex,
    mission,
    tactileMisses,
    sessionScore,
    allCapturedWords,
    currentEstrofa,
    studentId,
    studentAlias,
    colegioId,
    aulaId,
    stopAndCleanup,
    resetDetector,
    onMissionComplete,
  ]);

  const handleRestart = () => {
    gameAudio.playPop();
    hasPersistedRef.current = false;
    stanzaTransitionedRef.current = false;
    setEstrofaIndex(0);
    setCombo(0);
    setSessionScore(0);
    setTotalSecondsAcc(0);
    setTactileMisses(0);
    setAllCapturedWords([]);
    setCapturedBySlot({});
    setCompletedSummary(null);
    setReactionFlash(false);
    setFlyingWord(null);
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
          advanceCursorTo(globalIdx);
          gameAudio.playPop();
        }
      }
    } else {
      advanceCursorTo(globalIdx);
      gameAudio.playPop();
    }
  };

  const ingredientsFoundCount = Object.keys(capturedBySlot).length;
  const totalInStanza = currentEstrofa?.ingredientes.length || 3;

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* CABECERA ALQUÍMICA (PRIVACIDAD RGPD-K: SOLO ALIAS Y AVATAR) */}
      <div className="bg-indigo-950 text-white rounded-3xl p-5 sm:p-6 border border-violet-500/40 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-violet-500/25 border border-violet-400/40 flex items-center justify-center shrink-0">
              <FlaskConical className="w-7 h-7 text-amber-300" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-violet-200 font-semibold">
                <span>Alquimia Léxica · {mission.curso}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Estrofa {estrofaIndex + 1} de {mission.estrofas.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-200">
                  <span>{studentAvatar || '🧪'}</span>
                  <span>{studentAlias}</span>
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black font-['Fredoka'] text-white leading-tight">
                {mission.titulo}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
            <div className="px-3.5 py-2 rounded-2xl bg-indigo-900/80 border border-violet-400/30 text-center min-w-[96px]">
              <span className="text-[11px] font-bold text-violet-200 block">Ingredientes</span>
              <span className="text-base font-black text-emerald-300">
                {ingredientsFoundCount} / {totalInStanza}
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-indigo-900/80 border border-violet-400/30 text-center min-w-[88px]">
              <span className="text-[11px] font-bold text-violet-200 block">Puntos</span>
              <span className="text-base font-black text-amber-300">{sessionScore}</span>
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-indigo-900/80 border border-violet-400/30 text-center min-w-[80px]">
              <span className="text-[11px] font-bold text-violet-200 block">Combo</span>
              <span className="text-base font-black text-pink-300 inline-flex items-center gap-1">
                <Flame className="w-4 h-4 text-orange-400" />
                x{Math.max(1, combo)}
              </span>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-violet-900/60 border border-violet-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-violet-100">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{mission.misionAlquimia}</span>
          </div>
          {mission.estrofas.length > 1 && (
            <div className="flex items-center gap-1.5 shrink-0">
              {mission.estrofas.map((est, idx) => (
                <span
                  key={est.id}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border ${
                    idx < estrofaIndex || (idx === estrofaIndex && completedSummary)
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                      : idx === estrofaIndex
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-indigo-950/60 text-slate-400 border-slate-700'
                  }`}
                >
                  {idx <= estrofaIndex ? (
                    <Unlock className="w-3 h-3" />
                  ) : (
                    <Lock className="w-3 h-3" />
                  )}
                  <span>Estrofa {idx + 1}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CONTENEDOR PRINCIPAL: TEXTO NARRATIVO (7 cols) + CALDERO ALQUÍMICO (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LIBRO DE POCIONES (TEXTO CON LECTURA EN VOZ ALTA) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm flex flex-col justify-between space-y-5 relative overflow-hidden">
          {/* Animación de palabra volando al caldero */}
          {flyingWord && (
            <div
              key={flyingWord.word}
              className="pointer-events-none absolute right-6 top-1/2 z-20 px-4 py-2 rounded-2xl bg-gradient-to-r from-violet-600 to-amber-500 text-white font-black text-base shadow-xl animate-bounce"
            >
              ✨ {flyingWord.word} → Caldero
            </div>
          )}

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-black text-violet-700 uppercase tracking-wide block">
                  {currentEstrofa?.tituloEstrofa}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium mt-0.5">
                  <Volume2 className="w-3.5 h-3.5 text-violet-600" />
                  <span>
                    {tactileMode
                      ? 'Modo táctil: toca en el texto las palabras que cumplan cada pista.'
                      : 'Lee la estrofa en voz alta; los ingredientes volarán solos al caldero.'}
                  </span>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={tolerarTildes}
                  onChange={(e) => setTolerarTildes(e.target.checked)}
                  className="rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                />
                <span>Tolerar tildes</span>
              </label>
            </div>

            {/* Líneas de la estrofa activa */}
            <div className="space-y-3.5 text-lg sm:text-xl leading-[1.9] text-slate-900 font-medium">
              {lineTokenRanges.map((line) => (
                <p
                  key={line.lineIndex}
                  className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 p-3 rounded-2xl bg-violet-50/40 border border-violet-100"
                >
                  {line.words.map((tokenObj) => {
                    const target = targetByWordIndex.get(tokenObj.globalIndex);
                    const isMatched = target ? matchedTargetIds.includes(target.id) : false;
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
                        className={`px-1.5 py-0.5 rounded-xl transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                          isMatched
                            ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-extrabold shadow-sm scale-105'
                            : isCursor
                            ? 'bg-amber-200/90 text-slate-950 font-bold underline decoration-violet-600 decoration-2 underline-offset-4'
                            : isInWindow
                            ? 'bg-violet-100/70 text-slate-900 border-b-2 border-violet-300'
                            : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <span>{tokenObj.text}</span>
                        {isMatched && (
                          <Sparkles
                            className="inline-block w-3.5 h-3.5 text-amber-200 ml-1 -mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>

            {/* Estrofas bloqueadas siguientes (preview) */}
            {estrofaIndex < mission.estrofas.length - 1 && (
              <div className="p-4 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-between gap-3 text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-xs font-bold">
                    {mission.estrofas[estrofaIndex + 1].tituloEstrofa} (Se desbloquea al completar la reacción del caldero)
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-slate-700 shrink-0">Voz detectada:</span>
              <span className="italic truncate max-w-sm text-slate-600">
                {interimTranscript
                  ? `«${interimTranscript}»`
                  : isListening
                  ? 'Leyendo en vivo...'
                  : 'Pulsa «Activar Alquimia» para comenzar.'}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
              Solo en memoria (sin grabaciones)
            </span>
          </div>
        </div>

        {/* CALDERO ALQUÍMICO Y 3 RANURAS DE INGREDIENTES */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Control del Micrófono */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 border border-violet-500/30 shadow-md space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-violet-300">
                Micrófono Alquímico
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
                  ? '✓ Reacción lista'
                  : tactileMode
                  ? '👆 Modo Táctil'
                  : 'En espera'}
              </span>
            </div>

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
                    className="w-full min-h-[52px] py-3.5 px-5 rounded-2xl bg-gradient-to-r from-violet-500 to-amber-400 hover:from-violet-400 hover:to-amber-300 disabled:opacity-40 text-slate-950 font-black text-base flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-transform active:scale-98"
                  >
                    <Mic className="w-5 h-5" />
                    <span>{status === 'paused' ? 'Reanudar Lectura' : 'Activar Alquimia'}</span>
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
                    <span>Pausar Lectura</span>
                  </button>
                )}

                {isListening && (
                  <div className="flex items-end gap-1 h-6 bg-slate-950 rounded-xl p-2 border border-slate-800">
                    {[0.3, 0.55, 0.85, 0.95, 0.7, 0.9, 0.5, 0.8, 0.6, 0.35].map((f, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-full bg-gradient-to-t from-violet-500 to-amber-300 transition-all duration-100"
                        style={{
                          height: `${Math.max(18, Math.min(100, Math.round(volumeLevel * f + 15)))}%`,
                        }}
                      />
                    ))}
                  </div>
                )}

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
                  className={`w-full min-h-[44px] py-2 px-4 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 cursor-pointer transition-colors ${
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

          {/* CALDERO ALQUÍMICO VISUAL Y RANURAS */}
          <div
            className={`rounded-3xl border p-5 shadow-md flex-1 flex flex-col justify-between space-y-4 transition-all duration-300 ${
              reactionFlash
                ? 'bg-gradient-to-b from-amber-50 via-violet-50 to-emerald-50 border-amber-400 ring-4 ring-amber-300/60 scale-[1.01]'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="space-y-3.5">
              {/* Caldero visual con nivel de energía */}
              <div className="flex items-center justify-between gap-3 bg-indigo-950 text-white rounded-2xl p-4 relative overflow-hidden">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${
                      currentEstrofa?.colorPocion || 'from-violet-600 to-cyan-500'
                    } flex items-center justify-center shadow-lg transition-transform ${
                      reactionFlash ? 'scale-110 animate-bounce' : ''
                    }`}
                  >
                    <FlaskConical className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-violet-300 uppercase block">
                      Caldero Alquímico
                    </span>
                    <h4 className="font-black text-base font-['Fredoka'] text-amber-300 leading-tight">
                      {reactionFlash
                        ? '¡Reacción Alquímica Completada!'
                        : currentEstrofa?.nombrePocion}
                    </h4>
                  </div>
                </div>
                <span className="text-sm font-black tabular-nums bg-white/10 px-2.5 py-1 rounded-xl">
                  {ingredientsFoundCount}/{totalInStanza}
                </span>
              </div>

              {/* Ranuras de los 3 ingredientes */}
              <div className="space-y-2.5">
                {currentEstrofa?.ingredientes.map((ing) => {
                  const captured = capturedBySlot[ing.slotIndex];
                  return (
                    <div
                      key={ing.id}
                      className={`p-3 rounded-2xl border transition-all duration-200 ${
                        captured
                          ? 'bg-emerald-50 border-emerald-300 shadow-xs'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <span
                            className={`text-xs font-black block ${
                              captured ? 'text-emerald-900' : 'text-slate-800'
                            }`}
                          >
                            {ing.etiquetaPista}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500 block">
                            {ing.categoriaMorfologica}
                          </span>
                        </div>

                        {captured ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-violet-600 text-white font-black text-xs shrink-0 shadow-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                            <span>{captured.word}</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-xl bg-white border border-dashed border-slate-300 text-[11px] font-bold text-slate-400 shrink-0">
                            Vacío
                          </span>
                        )}
                      </div>

                      {captured?.explicacion && (
                        <p className="text-[11px] text-emerald-800 font-medium mt-1.5 pt-1.5 border-t border-emerald-200/70">
                          {captured.explicacion}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleRestart}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar Poción</span>
            </button>
          </div>
        </div>
      </div>

      {/* RESUMEN DE FINALIZACIÓN DE ALQUIMIA LÉXICA */}
      {completedSummary && (
        <div className="bg-gradient-to-r from-violet-50 via-amber-50 to-emerald-50 rounded-3xl border-2 border-violet-300 p-6 sm:p-8 shadow-md space-y-5 animate-in fade-in duration-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-violet-600 text-white flex items-center justify-center shadow-md shrink-0">
                <Award className="w-8 h-8 text-amber-300" />
              </div>
              <div>
                <span className="text-xs font-black uppercase text-violet-800 tracking-wide block">
                  ¡Poción Maestra Completada!
                </span>
                <h4 className="text-2xl font-black text-slate-900 font-['Fredoka']">
                  ¡Gran dominio léxico, {studentAlias}!
                </h4>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 tabular-nums">
              <div className="px-4 py-2 rounded-2xl bg-white border border-violet-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 block">Velocidad</span>
                <span className="text-lg font-black text-violet-700">
                  {completedSummary.pcpm} PCPM
                </span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-white border border-violet-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 block">Precisión</span>
                <span className="text-lg font-black text-emerald-700">
                  {completedSummary.precisionLectura}%
                </span>
              </div>
              <div className="px-4 py-2 rounded-2xl bg-white border border-violet-200 text-center">
                <span className="text-[11px] font-bold text-slate-500 block">Score Final</span>
                <span className="text-lg font-black text-amber-600">
                  {completedSummary.scoreFinal} pts
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-violet-200/60">
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 text-violet-600" />
              <span>Repetir Poción</span>
            </button>

            {hasNextMission && onNextMission && (
              <button
                type="button"
                onClick={onNextMission}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-black flex items-center gap-2 shadow-md cursor-pointer"
              >
                <span>Siguiente Experimento</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
