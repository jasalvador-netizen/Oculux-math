import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Volume2,
  Play,
  Users,
  User,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  Radio,
  Sparkles,
  Check,
  X,
  Printer,
} from 'lucide-react';
import unidadesCiclosJson from '../data/oido_maestro_ciclos.json';
import {
  OidoCiclosBank,
  OidoCicloUnit,
  OidoModality,
  recordCE2Evidence,
} from '../utils/ce2FormativeStore';
import { CicloType } from '../config/evidenceRubricInterpreter';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import {
  isBrowserSpeechSupported,
  startBrowserSpeech,
  stopBrowserSpeech,
} from '../utils/browserSpeechPlayer';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';

const unidadesCiclos = unidadesCiclosJson as OidoCiclosBank;

interface OidoMaestroCopilotProps {
  gradeLevel: number; // 1 to 6
  studentId?: string;
  studentName: string;
  trimestreActual?: number;
  onComplete: (results: {
    score: number;
    scorePct: number;
    criterionId: 'CE2';
    modality: OidoModality;
    correctCount: number;
    totalCount: number;
    unitId: string;
    unitTitle: string;
  }) => void;
  onExit: () => void;
  onOpenPrint?: (unitId: string) => void;
}

export const OidoMaestroCopilot: React.FC<OidoMaestroCopilotProps> = ({
  gradeLevel,
  studentId = 'alumno_01',
  studentName,
  trimestreActual = 1,
  onComplete,
  onExit,
  onOpenPrint,
}) => {
  const bridge = useOculuxBridgeOptional();
  const allowIndividual = !bridge || bridge.isModeAllowed('individual');
  const allowCopiloto = !bridge || bridge.isModeAllowed('copiloto');
  const cicloNum: CicloType = gradeLevel <= 2 ? 1 : gradeLevel <= 4 ? 2 : 3;
  const cicloKey = cicloNum === 1 ? 'ciclo1' : cicloNum === 2 ? 'ciclo2' : 'ciclo3';
  const unidades = useMemo<OidoCicloUnit[]>(
    () => unidadesCiclos[cicloKey] || unidadesCiclos.ciclo1,
    [cicloKey]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string>(() => unidades[0]?.id || 'c1_u1');
  const unit = useMemo<OidoCicloUnit>(
    () => unidades.find((u) => u.id === selectedUnitId) || unidades[0],
    [unidades, selectedUnitId]
  );

  const [modality, setModality] = useState<OidoModality | null>(null);
  const [playbackCount, setPlaybackCount] = useState<number>(0);
  const [manualReadsCount, setManualReadsCount] = useState<number>(0);
  const [speechRate, setSpeechRate] = useState<0.9 | 1.0>(gradeLevel <= 2 ? 0.9 : 1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [phase, setPhase] = useState<'listening' | 'questions' | 'finished'>('listening');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [copilotScriptVisible, setCopilotScriptVisible] = useState<boolean>(false);
  const [evidenceSaved, setEvidenceSaved] = useState<boolean>(false);

  const cooldownTimerRef = useRef<number | null>(null);
  const cooldownIntervalRef = useRef<number | null>(null);

  const totalListensUsed = playbackCount + manualReadsCount;
  const speechSupported = isBrowserSpeechSupported();

  // Sync selected unit if grade/cycle changes
  useEffect(() => {
    if (unidades.length > 0 && !unidades.some((u) => u.id === selectedUnitId)) {
      setSelectedUnitId(unidades[0].id);
    }
  }, [unidades, selectedUnitId]);

  // Cancel speechSynthesis and timers on unmount
  useEffect(() => {
    return () => {
      stopBrowserSpeech();
      if (cooldownTimerRef.current) window.clearTimeout(cooldownTimerRef.current);
      if (cooldownIntervalRef.current) window.clearInterval(cooldownIntervalRef.current);
    };
  }, []);

  const stopSpeech = () => {
    stopBrowserSpeech();
    setIsPlaying(false);
  };

  const resetMissionState = (keepModality: boolean = false) => {
    stopSpeech();
    if (cooldownTimerRef.current) window.clearTimeout(cooldownTimerRef.current);
    if (cooldownIntervalRef.current) window.clearInterval(cooldownIntervalRef.current);
    if (!keepModality) setModality(null);
    setPlaybackCount(0);
    setManualReadsCount(0);
    setTtsNotice(null);
    setPhase('listening');
    setCurrentQuestionIndex(0);
    setSelectedOptionIdx(null);
    setCorrectAnswersCount(0);
    setCooldownSeconds(0);
    setCopilotScriptVisible(false);
    setEvidenceSaved(false);
  };

  const handlePlayAudio = () => {
    if (isPlaying) {
      stopSpeech();
      return;
    }
    if (totalListensUsed >= 2) return;
    if (!speechSupported) {
      setTtsNotice(
        'Este navegador no tiene síntesis de voz local disponible. Usa el guion en Modo Copiloto para leerlo en voz alta.'
      );
      return;
    }

    setTtsNotice(null);
    startBrowserSpeech(unit.audioScript, {
      rate: speechRate,
      lang: 'es-ES',
      onStart: () => {
        setIsPlaying(true);
      },
      onEnd: () => {
        setIsPlaying(false);
        setPlaybackCount((prev) => Math.min(2, prev + 1));
      },
      onError: (msg) => {
        setIsPlaying(false);
        setTtsNotice(
          `${msg} Puedes usar el Modo Copiloto para leer el guion en voz alta.`
        );
      },
    });
  };

  const handleConfirmManualRead = () => {
    if (totalListensUsed >= 2 || isPlaying) return;
    gameAudio.playPop();
    setManualReadsCount((prev) => Math.min(2, prev + 1));
  };

  const handleStartQuestions = () => {
    stopSpeech();
    setCopilotScriptVisible(false);
    gameAudio.playPop();
    setPhase('questions');
  };

  const handleSelectAnswer = (optionIndex: number) => {
    if (cooldownSeconds > 0 || selectedOptionIdx !== null) return;

    const currentQ = unit.questions[currentQuestionIndex];
    const isCorrect = optionIndex === currentQ.correcta;

    setSelectedOptionIdx(optionIndex);
    if (isCorrect) {
      gameAudio.playSuccess();
      setCorrectAnswersCount((prev) => prev + 1);
    } else {
      gameAudio.playError();
    }

    // Bloqueo obligatorio de 2.5 segundos por pregunta para evitar pulsaciones impulsivas
    setCooldownSeconds(2.5);
    const startedAt = Date.now();

    if (cooldownIntervalRef.current) window.clearInterval(cooldownIntervalRef.current);
    cooldownIntervalRef.current = window.setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const remaining = Math.max(0, Number((2.5 - elapsed).toFixed(1)));
      setCooldownSeconds(remaining);
    }, 200);

    if (cooldownTimerRef.current) window.clearTimeout(cooldownTimerRef.current);
    cooldownTimerRef.current = window.setTimeout(() => {
      if (cooldownIntervalRef.current) window.clearInterval(cooldownIntervalRef.current);
      setCooldownSeconds(0);
      setSelectedOptionIdx(null);
      if (currentQuestionIndex < unit.questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        setPhase('finished');
        lanzarConfeti();
      }
    }, 2500);
  };

  const finalizeSession = () => {
    if (evidenceSaved) return;
    const totalCount = unit.questions.length;
    const scorePct = Math.round((correctAnswersCount / Math.max(1, totalCount)) * 100);
    const activeModality: OidoModality = modality || 'INDIVIDUAL';

    const tri = (trimestreActual === 2 ? 2 : trimestreActual === 3 ? 3 : 1) as 1 | 2 | 3;
    recordCE2Evidence({
      studentId: studentId || studentName || 'alumno_01',
      studentName,
      trimestre: tri,
      modality: activeModality,
      ciclo: cicloNum,
      unitId: unit.id,
      correctCount: correctAnswersCount,
      totalCount,
    });

    setEvidenceSaved(true);
    gameAudio.playSuccess();

    onComplete({
      score: Number(((scorePct / 100) * 10).toFixed(1)),
      scorePct,
      criterionId: 'CE2',
      modality: activeModality,
      correctCount: correctAnswersCount,
      totalCount,
      unitId: unit.id,
      unitTitle: unit.title,
    });
  };

  // Pantalla 1: Selector de Unidad + Modalidad (Individual vs Copiloto)
  if (!modality) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border-2 border-slate-200 overflow-hidden animate-in fade-in duration-300">
        {/* Banner superior estilo Oculux */}
        <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 p-6 sm:p-8 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
                <Radio className="w-7 h-7 text-cyan-200" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/30 border border-cyan-300/40 text-cyan-100 text-[11px] font-black uppercase tracking-wider">
                    Comprensión Oral • Criterio CE2 • 0 Tokens
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-black">
                    Ciclo {cicloNum} ({gradeLevel}.º Primaria)
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black font-['Fredoka'] mt-1">
                  Oído Maestro: Transmisión de Radio y Modo Copiloto
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {onOpenPrint && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    gameAudio.playPop();
                    onOpenPrint(unit.id);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md border border-emerald-300"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Fichas Copiloto</span>
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs cursor-pointer border border-white/20"
              >
                Volver a Misiones 16×6
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Selector de Misión del Ciclo */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-600 uppercase tracking-wider">
                1. Elige una transmisión oral de Ciclo {cicloNum}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {unidades.map((u) => {
                const active = u.id === unit.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUnitId(u.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      active
                        ? 'bg-cyan-50/70 border-cyan-500 shadow-md'
                        : 'bg-slate-50 border-slate-200 hover:border-cyan-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                          active
                            ? 'bg-cyan-600 text-white'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {u.genreLabel}
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0" />}
                    </div>
                    <div className="font-black text-sm text-slate-900 font-['Fredoka'] leading-snug">
                      {u.title}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {u.questions.length} preguntas (literal, inferencial, instrucciones)
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selector de Modalidad idéntico al patrón de WorkModeSelector */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-black text-slate-600 uppercase tracking-wider">
              2. ¿Cómo vas a entrenar la escucha hoy?
            </h3>

            <div className={`grid grid-cols-1 ${allowIndividual && allowCopiloto ? 'md:grid-cols-2' : ''} gap-4`}>
              {allowIndividual && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setModality('INDIVIDUAL');
                }}
                className="group text-left p-6 bg-slate-50 hover:bg-cyan-50/60 border-2 border-slate-200 hover:border-cyan-400 rounded-2xl transition-all cursor-pointer shadow-xs hover:shadow-lg flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <User className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-black uppercase">
                    Autónomo
                  </span>
                </div>
                <div>
                  <div className="text-lg font-black text-slate-900 font-['Fredoka']">
                    Modo Individual
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Escuchas el mensaje espacial con auriculares mediante síntesis de voz local (máx. 2 escuchas) y respondes sin ver el guion.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-black text-cyan-700">
                  <span>Iniciar en Modo Individual</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
              )}

              {allowCopiloto && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setModality('COPILOTO');
                }}
                className="group text-left p-6 bg-gradient-to-br from-indigo-50 to-cyan-50/60 hover:from-indigo-100/80 hover:to-cyan-100/70 border-2 border-indigo-300 hover:border-indigo-500 rounded-2xl transition-all cursor-pointer shadow-sm hover:shadow-lg flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <Users className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-black uppercase">
                    En pareja / Con apoyo
                  </span>
                </div>
                <div>
                  <div className="text-lg font-black text-indigo-950 font-['Fredoka']">
                    Modo Copiloto (Locutor + Explorador)
                  </div>
                  <p className="text-xs text-indigo-900/80 mt-1 leading-relaxed">
                    El <strong>Copiloto</strong> controla el audio o lee el guion secreto en voz alta y registra las respuestas del <strong>Explorador</strong> con bloqueo anti-prisas.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded-xl bg-white/80 border border-indigo-200 font-bold text-indigo-900">
                    🎙️ Copiloto: Lee o lanza audio
                  </div>
                  <div className="p-2 rounded-xl bg-white/80 border border-indigo-200 font-bold text-cyan-900">
                    🎧 Explorador: Solo escucha
                  </div>
                </div>
              </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Pantalla 3: Resumen final y guardado en Cuaderno CE2
  if (phase === 'finished') {
    const scorePct = Math.round((correctAnswersCount / Math.max(1, unit.questions.length)) * 100);
    return (
      <div className="max-w-lg mx-auto p-8 bg-white rounded-3xl shadow-2xl text-center space-y-6 mt-6 border-2 border-emerald-200 animate-in zoom-in-95 duration-200">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-11 h-11" />
        </div>
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black uppercase">
            Evidencia CE2 • Modalidad {modality}
          </span>
          <h2 className="text-2xl font-black text-slate-900 font-['Fredoka']">
            ¡Transmisión Analizada con Éxito!
          </h2>
          <p className="text-sm text-slate-600">
            <strong>{unit.title}</strong>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase">Aciertos Orales</div>
            <div className="text-2xl font-black text-emerald-600 font-['Fredoka']">
              {correctAnswersCount} / {unit.questions.length}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase">Dominio CE2</div>
            <div className="text-2xl font-black text-indigo-600 font-['Fredoka']">{scorePct}%</div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {!evidenceSaved ? (
            <button
              type="button"
              onClick={finalizeSession}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-base font-['Fredoka'] cursor-pointer"
            >
              <span>Registrar Evidencia CE2 ({modality})</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black flex items-center justify-center gap-2">
              <Check className="w-4 h-4" />
              <span>Evidencia guardada en el Cuaderno del Profesor (CE2)</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => resetMissionState(false)}
              className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Elegir otra misión</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl text-xs cursor-pointer"
            >
              Volver a Misiones 16×6
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = unit.questions[currentQuestionIndex];

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-2xl border-2 border-slate-200 overflow-hidden animate-in fade-in duration-200">
      {/* Cabecera de Misión Activa */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-cyan-950 text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
            <Headphones className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md bg-indigo-500/40 text-indigo-100 text-[10px] font-black uppercase">
                {modality === 'COPILOTO' ? 'Modo Copiloto' : 'Modo Individual'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-cyan-500/30 text-cyan-200 text-[10px] font-black uppercase">
                Criterio CE2 • {unit.genreLabel}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black font-['Fredoka'] mt-0.5">{unit.title}</h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopSpeech();
            resetMissionState(false);
          }}
          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
        >
          Cambiar modo / Salir
        </button>
      </div>

      {/* FASE 1: Transmisión de Radio (Solo Escucha) */}
      {phase === 'listening' && (
        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-6 sm:p-8 bg-gradient-to-br from-slate-50 to-cyan-50/50 rounded-2xl border-2 border-slate-200 text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-100 text-indigo-800 rounded-full text-xs font-black uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5" />
              <span>Fase 1 • Transmisión de Radio (Solo Escucha)</span>
            </div>

            <p className="text-sm text-slate-600 max-w-lg mx-auto font-medium leading-relaxed">
              {modality === 'COPILOTO'
                ? 'El Copiloto (locutor) reproduce la transmisión o lee el guion en voz alta. El Explorador escucha con atención sin mirar el texto.'
                : 'Escucha atentamente el mensaje de radio. El texto permanece oculto para evaluar tu comprensión oral (máximo 2 escuchas).'}
            </p>

            {/* Aviso RGPD / Regla de Evaluación CE2 */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Escuchas utilizadas: {totalListensUsed} de 2</span>
            </div>

            {ttsNotice && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold">
                {ttsNotice}
              </div>
            )}

            {/* Controles de reproducción local (0 tokens) */}
            <div className="flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={handlePlayAudio}
                disabled={!isPlaying && totalListensUsed >= 2}
                className={`px-8 py-4 rounded-2xl font-black text-white shadow-lg flex items-center gap-3 transition-all text-base font-['Fredoka'] ${
                  !isPlaying && totalListensUsed >= 2
                    ? 'bg-slate-400 cursor-not-allowed'
                    : isPlaying
                    ? 'bg-rose-600 hover:bg-rose-700 cursor-pointer'
                    : 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer'
                }`}
              >
                <Play className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
                <span>
                  {isPlaying
                    ? 'Detener transmisión'
                    : totalListensUsed >= 2
                    ? 'Límite de 2 escuchas completado'
                    : `Escuchar Transmisión (${2 - totalListensUsed} disponibles)`}
                </span>
              </button>

              {/* Selector de velocidad 0.9x / 1.0x */}
              <div className="flex items-center gap-2 text-xs text-slate-600 font-bold">
                <span>Velocidad de locución:</span>
                {([0.9, 1.0] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeechRate(rate)}
                    disabled={isPlaying}
                    className={`px-3 py-1.5 rounded-xl font-black transition-all cursor-pointer ${
                      speechRate === rate
                        ? 'bg-indigo-600 text-white shadow'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {rate.toFixed(1)}x {rate === 0.9 ? '(Pausada)' : '(Normal)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Guion exclusivo para Copiloto */}
            {modality === 'COPILOTO' && (
              <div className="pt-5 border-t border-slate-200 text-left space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCopilotScriptVisible((v) => !v)}
                      className="px-4 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-black flex items-center gap-2 cursor-pointer"
                    >
                      {copilotScriptVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      <span>
                        {copilotScriptVisible
                          ? 'Ocultar Guion del Locutor'
                          : 'Soy el Copiloto — Ver guion para leer en voz alta'}
                      </span>
                    </button>

                    {onOpenPrint && (
                      <button
                        type="button"
                        onClick={() => {
                          stopSpeech();
                          gameAudio.playPop();
                          onOpenPrint(unit.id);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-black flex items-center gap-1.5 cursor-pointer border border-emerald-300"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Imprimir Ficha</span>
                      </button>
                    )}
                  </div>

                  {copilotScriptVisible && totalListensUsed < 2 && (
                    <button
                      type="button"
                      onClick={handleConfirmManualRead}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirmar lectura en voz alta ({totalListensUsed + 1}/2)</span>
                    </button>
                  )}
                </div>

                {copilotScriptVisible && (
                  <div className="p-4 bg-slate-900 text-indigo-50 rounded-2xl border border-indigo-400/40 space-y-2">
                    <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Solo visible para el Copiloto • Mantén la pantalla girada</span>
                    </div>
                    <p className="text-sm leading-relaxed font-medium">{unit.audioScript}</p>
                  </div>
                )}
              </div>
            )}

            {/* Botón para avanzar a Fase 2 */}
            {totalListensUsed > 0 && !isPlaying && (
              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleStartQuestions}
                  className="px-7 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-lg transition-all font-['Fredoka'] flex items-center gap-2 mx-auto cursor-pointer text-sm"
                >
                  <span>Pasar a Fase 2: Validación de Comprensión</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FASE 2: Validación de Comprensión con bloqueo mínimo de 2.5s */}
      {phase === 'questions' && (
        <div className="p-6 sm:p-8 space-y-6">
          <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black uppercase">
              <span className="text-indigo-700">
                Pregunta {currentQuestionIndex + 1} de {unit.questions.length}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-cyan-100 text-cyan-800">
                Comprensión: {currentQ.tipo}
              </span>
            </div>

            {modality === 'COPILOTO' && (
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Copiloto: lee la pregunta en voz alta al Explorador y pulsa la respuesta que te indique.
                </span>
              </div>
            )}

            <h3 className="text-lg sm:text-xl font-black text-slate-900 font-['Fredoka']">
              {currentQ.pregunta}
            </h3>

            <div className="space-y-3">
              {currentQ.opciones.map((option, idx) => {
                const isSelected = selectedOptionIdx === idx;
                const isCorrectOption = idx === currentQ.correcta;
                const showFeedback = selectedOptionIdx !== null;

                let btnStyle =
                  'bg-white hover:bg-indigo-50 border-slate-200 hover:border-indigo-400 text-slate-800';
                if (showFeedback) {
                  if (isCorrectOption) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    btnStyle = 'bg-slate-100 border-slate-200 text-slate-400 opacity-70';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectAnswer(idx)}
                    disabled={cooldownSeconds > 0 || selectedOptionIdx !== null}
                    className={`w-full text-left p-4 border-2 rounded-2xl font-bold transition-all shadow-xs flex items-center justify-between gap-3 cursor-pointer disabled:cursor-not-allowed ${btnStyle}`}
                  >
                    <span className="text-sm">{option}</span>
                    <span className="w-7 h-7 rounded-full border-2 border-current/30 flex items-center justify-center text-xs font-black shrink-0">
                      {showFeedback && isCorrectOption ? (
                        <Check className="w-4 h-4" />
                      ) : showFeedback && isSelected ? (
                        <X className="w-4 h-4" />
                      ) : (
                        String.fromCharCode(65 + idx)
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {cooldownSeconds > 0 && (
              <div className="p-3.5 bg-amber-50 border-2 border-amber-200 text-amber-900 rounded-2xl text-xs font-bold flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 animate-spin" />
                  <span>
                    Validando respuesta (bloqueo anti-prisas de 2,5 s para escucha reflexiva)...
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-200/70 font-mono font-black">
                  {cooldownSeconds.toFixed(1)}s
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
