import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Zap,
  Play,
  CheckCircle2,
  Clock,
  ChevronLeft,
  Eye,
  Star,
  Lock,
} from 'lucide-react';
import {
  useRegisterConsoleControls,
  ExposureSpeedMode,
} from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import {
  MasteryProgressBar,
  AdaptiveScaffoldPanel,
  CpaErrorScaffoldCard,
  MasterySummaryCard,
} from './math/MasterySessionUI';
import {
  getFlashMissions,
  normalizeCursoPrimaria,
  FlashMision,
  FlashItem,
  TipoEstimuloFlash,
  ErrorConceptualTipo,
} from '../data/math';
import {
  getMasterySettings,
  getMissionMasteryStatus,
  getStudentMathProgress,
  isMissionUnlocked,
  normalizeStudentKey,
  recordMathMissionResult,
} from '../utils/mathProgressStore';
import {
  advanceMissionQueue,
  createMissionSession,
  getMissionMasterySummary,
  requestMissionVisualHint,
  submitMissionAnswer,
  type MissionSessionState,
} from '../engine/MissionEngine';
import {
  createFlashChallengeGenerator,
  type FlashChallengePayload,
} from '../engine/ChallengeGenerator';
import { shuffleOptionsWithIndex } from '../utils/mathOptionShuffler';
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { formatCursoLabel, formatNumberLocale, useTranslation } from '../i18n';
import type { Usuario, TipoMicrohabilidad, Aula, ModuloAlumnoId } from '../types/assessment';
import type { MainTabType } from './Header';

interface TachistoscopeGameViewProps {
  palabrasEntrenamiento?: string[];
  palabrasDistractoras?: string[];
  cursoActual: string;
  currentUser?: Usuario;
  availableClassrooms?: Aula[];
  availableStudents?: Usuario[];
  allowedStudentModules?: ModuloAlumnoId[];
  allowedCourses?: string[];
  schoolName?: string;
  classroomName?: string;
  onCompletarEntrenamiento?: (resultado: {
    alumnoNombre?: string;
    habilidad: TipoMicrohabilidad;
    aciertos: number;
    total: number;
    velocidadMs: number;
    nivelAlcanzado: number;
    tiempoReaccionMedioMs?: number;
    tiempoReaccionMedianaMs?: number;
    calificacion?: 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';
    puntuacionAgilidadOcular?: number;
  }) => void;
  onVolverAlMenuPrincipal?: () => void;
  onTabChange?: (tab: MainTabType) => void;
}

const FlashStimulusSvg: React.FC<{ item: FlashItem }> = ({ item }) => {
  const { pick } = useTranslation();

  if (item.tipo === 'marco_10') {
    const qty = Math.max(0, Math.min(20, item.cantidad || 0));
    const numFrames = qty > 10 ? 2 : 1;
    return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        {Array.from({ length: numFrames }).map((_, frameIdx) => {
          const frameStart = frameIdx * 10;
          return (
            <svg
              key={frameIdx}
              viewBox="0 0 260 110"
              className="w-60 sm:w-64 h-auto bg-slate-950/90 rounded-2xl border-2 border-cyan-400/50 p-2 shadow-inner"
              role="img"
              aria-label={pick({
                es: `Marco del 10 (${frameIdx + 1})`,
                eu: `10eko markoa (${frameIdx + 1})`,
                ca: `Marc del 10 (${frameIdx + 1})`,
                gl: `Marco do 10 (${frameIdx + 1})`,
              })}
            >
              {Array.from({ length: 10 }).map((__, cellIdx) => {
                const row = Math.floor(cellIdx / 5);
                const col = cellIdx % 5;
                const x = 10 + col * 48;
                const y = 10 + row * 45;
                const filled = frameStart + cellIdx < qty;
                return (
                  <g key={cellIdx}>
                    <rect
                      x={x}
                      y={y}
                      width={42}
                      height={38}
                      rx={8}
                      fill={filled ? '#0f172a' : '#020617'}
                      stroke="#38bdf8"
                      strokeOpacity={0.45}
                      strokeWidth={2}
                    />
                    {filled && (
                      <circle
                        cx={x + 21}
                        cy={y + 19}
                        r={12}
                        fill={frameIdx === 0 ? '#fbbf24' : '#34d399'}
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          );
        })}
      </div>
    );
  }

  if (item.tipo === 'dados') {
    const dice = item.dadosValores && item.dadosValores.length > 0 ? item.dadosValores : [3, 4];
    const pipPositions: Record<number, [number, number][]> = {
      1: [[50, 50]],
      2: [[28, 28], [72, 72]],
      3: [[28, 28], [50, 50], [72, 72]],
      4: [[28, 28], [72, 28], [28, 72], [72, 72]],
      5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
      6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]],
    };
    return (
      <div className="flex flex-wrap items-center justify-center gap-4">
        {dice.map((val, idx) => {
          const safeVal = Math.max(1, Math.min(6, val));
          const pips = pipPositions[safeVal] || pipPositions[1];
          return (
            <svg
              key={idx}
              viewBox="0 0 100 100"
              className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg"
              role="img"
              aria-label={pick({
                es: `Dado con ${safeVal} puntos`,
                eu: `${safeVal} puntuko dadoa`,
                ca: `Dau amb ${safeVal} punts`,
                gl: `Dado con ${safeVal} puntos`,
              })}
            >
              <rect
                x={4}
                y={4}
                width={92}
                height={92}
                rx={18}
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeWidth={3}
              />
              {pips.map(([cx, cy], pIdx) => (
                <circle key={pIdx} cx={cx} cy={cy} r={8.5} fill="#0f172a" />
              ))}
            </svg>
          );
        })}
      </div>
    );
  }

  if (item.tipo === 'base_10') {
    const c = Math.max(0, Math.min(9, item.base10?.centenas || 0));
    const d = Math.max(0, Math.min(9, item.base10?.decenas || 0));
    const u = Math.max(0, Math.min(9, item.base10?.unidades || 0));
    return (
      <div className="flex flex-wrap items-end justify-center gap-5 bg-slate-950/80 border border-amber-400/30 rounded-2xl px-6 py-4">
        {c > 0 && (
          <div className={c > 4 ? 'grid grid-cols-3 gap-2' : 'flex flex-wrap gap-2 items-center justify-center'}>
            {Array.from({ length: c }).map((_, idx) => (
              <svg key={idx} viewBox="0 0 60 60" className="w-12 h-12 sm:w-14 sm:h-14">
                <rect x={2} y={2} width={56} height={56} rx={6} fill="#10b981" stroke="#a7f3d0" strokeWidth={2} />
                {[12, 22, 32, 42, 50].map((pos) => (
                  <line key={`h-${pos}`} x1={4} y1={pos} x2={56} y2={pos} stroke="#047857" strokeWidth={1} />
                ))}
                {[12, 22, 32, 42, 50].map((pos) => (
                  <line key={`v-${pos}`} x1={pos} y1={4} x2={pos} y2={56} stroke="#047857" strokeWidth={1} />
                ))}
              </svg>
            ))}
          </div>
        )}
        {d > 0 && (
          <div className="flex gap-1.5 items-end">
            {Array.from({ length: d }).map((_, idx) => (
              <svg key={idx} viewBox="0 0 16 70" className="w-4 h-16">
                <rect x={1} y={1} width={14} height={68} rx={3} fill="#38bdf8" stroke="#bae6fd" strokeWidth={1.5} />
                {[14, 28, 42, 56].map((y) => (
                  <line key={y} x1={2} y1={y} x2={14} y2={y} stroke="#0369a1" strokeWidth={1} />
                ))}
              </svg>
            ))}
          </div>
        )}
        {u > 0 && (
          <div className="grid grid-cols-3 gap-1.5 items-end">
            {Array.from({ length: u }).map((_, idx) => (
              <div
                key={idx}
                className="w-4 h-4 rounded bg-amber-400 border border-amber-200 shadow-xs"
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (item.tipo === 'cuadricula_100') {
    const qty = Math.max(0, Math.min(100, item.cantidad || 0));
    return (
      <svg
        viewBox="0 0 220 220"
        className="w-48 h-48 sm:w-52 sm:h-52 bg-slate-950 rounded-2xl border-2 border-indigo-400/50 p-2"
        role="img"
        aria-label={pick({
          es: `Cuadrícula de 100 con ${qty} casillas`,
          eu: `100eko sarea, ${qty} lauki`,
          ca: `Graella de 100 amb ${qty} caselles`,
          gl: `Grade de 100 con ${qty} casas`,
        })}
      >
        {Array.from({ length: 100 }).map((_, idx) => {
          const row = Math.floor(idx / 10);
          const col = idx % 10;
          const filled = idx < qty;
          return (
            <rect
              key={idx}
              x={10 + col * 20}
              y={10 + row * 20}
              width={17}
              height={17}
              rx={3}
              fill={filled ? '#818cf8' : '#1e293b'}
              stroke={filled ? '#c7d2fe' : '#334155'}
              strokeWidth={1}
            />
          );
        })}
      </svg>
    );
  }

  return (
    <div className="text-center space-y-2 px-4 py-3">
      <div className="text-4xl sm:text-5xl font-black font-mono tabular-nums tracking-tight text-amber-300 drop-shadow">
        {item.expresionFlash || `${item.cantidad ?? ''}`}
      </div>
      {item.subtextoFlash && (
        <div className="text-sm font-bold text-cyan-200">{item.subtextoFlash}</div>
      )}
    </div>
  );
};

export const TachistoscopeGameView: React.FC<TachistoscopeGameViewProps> = ({
  cursoActual,
  currentUser,
  availableStudents = [],
  allowedStudentModules,
  allowedCourses,
  schoolName,
  classroomName,
  onCompletarEntrenamiento,
}) => {
  const { locale, t, pick } = useTranslation();
  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser?.curso);
  const isDocente = Boolean(currentUser && currentUser.rol !== 'alumno');
  const studentKey = normalizeStudentKey(currentUser?.id, currentUser?.nombre);

  const tipoEstimuloMeta: Record<TipoEstimuloFlash, { label: string; icon: string; badge: string }> =
    useMemo(
      () => ({
        marco_10: {
          label: pick({ es: 'Marcos del 10', eu: '10eko Markoak', ca: 'Marcs del 10', gl: 'Marcos do 10' }),
          icon: '🔟',
          badge: 'text-cyan-300',
        },
        dados: {
          label: pick({ es: 'Dados Visuales', eu: 'Dado Bisualak', ca: 'Daus Visuals', gl: 'Dados Visuais' }),
          icon: '🎲',
          badge: 'text-emerald-300',
        },
        base_10: {
          label: t('mastery.tools.base10'),
          icon: '🧱',
          badge: 'text-amber-300',
        },
        cuadricula_100: {
          label: pick({
            es: 'Cuadrícula del 100',
            eu: '100eko Sarea',
            ca: 'Graella del 100',
            gl: 'Grade do 100',
          }),
          icon: '🟦',
          badge: 'text-indigo-300',
        },
        amigos_10_100: {
          label: pick({
            es: 'Amigos del 10 / 100',
            eu: '10 / 100en Lagunak',
            ca: 'Amics del 10 / 100',
            gl: 'Amigos do 10 / 100',
          }),
          icon: '🤝',
          badge: 'text-violet-300',
        },
        dobles_mitades: {
          label: pick({
            es: 'Dobles y Mitades',
            eu: 'Bikoitzak eta Erdiak',
            ca: 'Dobles i Meitats',
            gl: 'Dobres e Metades',
          }),
          icon: '⚡',
          badge: 'text-rose-300',
        },
        redondeo_estimacion: {
          label: pick({
            es: 'Redondeo y Estimación',
            eu: 'Biribiltzea eta Estimazioa',
            ca: 'Arrodoniment i Estimació',
            gl: 'Redondeo e Estimación',
          }),
          icon: '🎯',
          badge: 'text-sky-300',
        },
      }),
      [pick, t]
    );

  const misiones = useMemo(() => getFlashMissions(cursoNorm, locale), [cursoNorm, locale]);
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(1);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [phase, setPhase] = useState<'map' | 'ready' | 'flashing' | 'answering' | 'feedback' | 'summary'>('map');

  const [session, setSession] = useState<MissionSessionState<FlashChallengePayload> | null>(null);
  const [reactionTimesMs, setReactionTimesMs] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [flashRemainingPct, setFlashRemainingPct] = useState<number>(100);
  const [vistaDocente, setVistaDocente] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [progressTick, setProgressTick] = useState<number>(0);

  const [speedMode, setSpeedMode] = useState<ExposureSpeedMode>('curso');
  const [customMs, setCustomMs] = useState<number | null>(null);
  const [isSpeedConfigOpen, setIsSpeedConfigOpen] = useState<boolean>(false);

  const answerStartRef = useRef<number>(Date.now());
  const missionStartRef = useRef<number>(Date.now());
  const recordedRef = useRef<boolean>(false);

  const [workModeConfig, setWorkModeConfig] = useState<WorkModeConfig>(() => ({
    modo: 'individual',
    pilotoId: currentUser?.id || 'alum_local',
    pilotoNombre: currentUser ? getPublicStudentAlias(currentUser) : 'Explorador',
  }));

  const studentProgress = useMemo(
    () => getStudentMathProgress(studentKey, cursoNorm),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [studentKey, cursoNorm, progressTick]
  );

  const activeMission: FlashMision = useMemo(
    () => misiones.find((m) => m.numero === selectedMissionNum) || misiones[0],
    [misiones, selectedMissionNum]
  );

  const activeGenerator = useMemo(
    () => createFlashChallengeGenerator(activeMission),
    [activeMission]
  );

  const currentEntry = session && !session.completed ? session.queue[session.currentIndex] : null;
  const currentItem: FlashItem = currentEntry?.challenge.payload.item || activeMission.items[0];

  const shuffledCurrentItem = useMemo(
    () =>
      shuffleOptionsWithIndex(
        currentItem.opciones,
        currentItem.correctaIndex,
        `${studentKey}_${activeMission.id}_${currentEntry?.entryId || currentItem.id}_${attemptCount}`
      ),
    [currentItem, studentKey, activeMission.id, currentEntry?.entryId, attemptCount]
  );

  const effectiveMs = useMemo(() => {
    const level = session?.adaptive.scaffoldingLevel ?? 2;
    const base =
      currentEntry?.challenge.payload.exposicionMs ??
      (level === 1
        ? Math.min(3600, activeMission.exposicionDefaultMs + 700)
        : level === 3
        ? Math.max(850, Math.round(activeMission.exposicionDefaultMs * 0.72))
        : activeMission.exposicionDefaultMs);
    if (speedMode === 'personalizado' && customMs) return customMs;
    if (speedMode === 'reto') return Math.max(850, Math.round(activeMission.exposicionDefaultMs * 0.72));
    if (speedMode === 'apoyo_dua') return Math.min(3600, Math.round(activeMission.exposicionDefaultMs * 1.35));
    return base;
  }, [
    activeMission.exposicionDefaultMs,
    currentEntry?.challenge.payload.exposicionMs,
    session?.adaptive.scaffoldingLevel,
    speedMode,
    customMs,
  ]);

  useRegisterConsoleControls({
    canToggleTeacherView: isDocente,
    isTeacherView: vistaDocente,
    onToggleTeacherView: () => setVistaDocente((v) => !v),
    canPrint: true,
    printTooltip: pick({
      es: 'Imprimir tarjeta Flash Numérico para trabajo cooperativo',
      eu: 'Lan kooperatiborako Flash Zenbakizkoa txartela inprimatu',
      ca: 'Imprimir targeta Flash Numèric per a treball cooperatiu',
      gl: 'Imprimir tarxeta Flash Numérico para traballo cooperativo',
    }),
    onOpenPrint: () => setShowPrintModal(true),
    speedControl: {
      active: phase !== 'map',
      mode: speedMode,
      effectiveMs,
      baseMs: activeMission.exposicionDefaultMs,
      customMs,
      isConfigOpen: isSpeedConfigOpen,
      onCycleMode: () => {
        setSpeedMode((prev) =>
          prev === 'curso'
            ? 'reto'
            : prev === 'reto'
            ? 'apoyo_dua'
            : prev === 'apoyo_dua'
            ? 'personalizado'
            : 'curso'
        );
        setIsSpeedConfigOpen((open) => !open);
      },
      onChangeCustomMs: (ms: number) => {
        setSpeedMode('personalizado');
        setCustomMs(Math.max(800, Math.min(3500, ms)));
      },
      onCloseConfig: () => setIsSpeedConfigOpen(false),
    },
  });

  useEffect(() => {
    if (phase !== 'flashing') return;
    const totalMs = effectiveMs;
    const started = Date.now();
    setFlashRemainingPct(100);

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - started;
      const rem = Math.max(0, 100 - (elapsed / totalMs) * 100);
      setFlashRemainingPct(rem);
      if (elapsed >= totalMs) {
        window.clearInterval(interval);
        answerStartRef.current = Date.now();
        setPhase('answering');
      }
    }, 45);

    return () => window.clearInterval(interval);
  }, [phase, effectiveMs]);

  const launchSession = (mision: FlashMision, focusErrors?: ErrorConceptualTipo[]) => {
    gameAudio.playPop();
    const settings = getMasterySettings(cursoNorm);
    const gen = createFlashChallengeGenerator(mision);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    setSelectedMissionNum(mision.numero);
    setSession(
      createMissionSession(gen, {
        retosPorMision: settings.retosPorMision,
        porcentajeMinimoDesbloqueo: settings.porcentajeMinimoDesbloqueo,
        focusErrors,
        seedOffset: nextAttempt * 29,
      })
    );
    setReactionTimesMs([]);
    setSelectedOption(null);
    recordedRef.current = false;
    missionStartRef.current = Date.now();
    setPhase('ready');
  };

  const handleRequestHint = () => {
    setSession((prev) => (prev ? requestMissionVisualHint(prev) : prev));
  };

  const triggerFlash = () => {
    gameAudio.playPop();
    setSelectedOption(null);
    setPhase('flashing');
  };

  const handleSelectAnswer = (optIdx: number) => {
    if (phase !== 'answering' || !session || !currentEntry) return;
    const rt = Math.max(250, Date.now() - answerStartRef.current);
    setReactionTimesMs((prev) => [...prev, rt]);
    setSelectedOption(optIdx);

    const isCorrect = optIdx === shuffledCurrentItem.correctIndex;
    if (isCorrect) {
      gameAudio.playSuccess();
    } else {
      gameAudio.playError();
    }

    setSession((prev) =>
      prev ? submitMissionAnswer(prev, activeGenerator, isCorrect) : prev
    );
    setPhase('feedback');
  };

  const handleNextItem = () => {
    if (!session) return;
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);
    setSelectedOption(null);

    if (!nextState.completed) {
      setPhase('ready');
      return;
    }

    if (!recordedRef.current) {
      recordedRef.current = true;
      const summary = getMissionMasterySummary(nextState);
      const duracionSegundos = Math.max(12, Math.round((Date.now() - missionStartRef.current) / 1000));
      const avgRt =
        reactionTimesMs.length > 0
          ? Math.round(reactionTimesMs.reduce((a, b) => a + b, 0) / reactionTimesMs.length)
          : 1500;

      recordMathMissionResult({
        alumnoId: currentUser?.id,
        alumnoNombre: currentUser ? getPublicStudentAlias(currentUser) : 'Explorador',
        colegioId: currentUser?.colegioId,
        aulaId: currentUser?.aulaId,
        curso: cursoNorm,
        modulo: 'flash_numerico',
        misionNumero: activeMission.numero,
        tituloMision: activeMission.titulo,
        modo: workModeConfig.modo === 'individual' ? 'individual' : 'copiloto',
        aciertos: summary.totalCorrect,
        total: Math.max(1, summary.totalAttempts),
        duracionSegundos,
        erroresConceptuales: summary.errorsDetected,
        erroresSinCorregir: summary.uncorrectedErrors,
        estadoDominio: summary.estadoDominio,
        adaptiveBreakdown: summary.adaptiveBreakdown,
        adaptiveGrading: summary.adaptiveGrading,
        fastMasteryEarned: summary.fastMasteryEarned,
        stuckInLevel1: summary.stuckInLevel1,
      });
      setProgressTick((tick) => tick + 1);

      if (onCompletarEntrenamiento) {
        onCompletarEntrenamiento({
          alumnoNombre: currentUser
            ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
            : 'Alumno',
          habilidad: 'calculo_mental' as unknown as TipoMicrohabilidad,
          aciertos: summary.totalCorrect,
          total: summary.totalAttempts,
          velocidadMs: effectiveMs,
          nivelAlcanzado: activeMission.numero,
          tiempoReaccionMedioMs: avgRt,
          calificacion: summary.mastered
            ? 'Verde'
            : summary.accuracyPct >= 60
            ? 'Amarillo'
            : summary.accuracyPct >= 40
            ? 'Naranja'
            : 'Rojo',
        });
      }

      if (summary.mastered) {
        gameAudio.playFanfare();
        lanzarConfeti();
      }
    }
    setPhase('summary');
  };

  const summary = session?.completed ? getMissionMasterySummary(session) : null;
  const nextMissionObj = misiones.find((m) => m.numero === activeMission.numero + 1);
  const formattedSeconds = formatNumberLocale(Number((effectiveMs / 1000).toFixed(1)), locale);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <WorkModeSelector
        currentModeConfig={workModeConfig}
        onModeConfigChange={setWorkModeConfig}
        availableStudents={availableStudents}
        hideStudentPii={currentUser?.rol === 'alumno'}
        onOpenCoEvaluation={() => setShowCoEvalModal(true)}
      />

      {vistaDocente && isDocente && (
        <MathTeacherPanel cursoInicial={cursoNorm} availableStudents={availableStudents} />
      )}

      {phase === 'map' ? (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-sky-500/40 rounded-3xl p-5 sm:p-6 text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-cyan-300">
                <Zap className="w-4 h-4" />
                <span>
                  {pick({
                    es: `Flash Numérico · Taquitoscopio Matemático (${formatCursoLabel(cursoNorm, locale)})`,
                    eu: `Flash Zenbakizkoa · Matematika Takistoskopioa (${formatCursoLabel(cursoNorm, locale)})`,
                    ca: `Flash Numèric · Taquistoscopi Matemàtic (${formatCursoLabel(cursoNorm, locale)})`,
                    gl: `Flash Numérico · Taquistoscopio Matemático (${formatCursoLabel(cursoNorm, locale)})`,
                  })}
                </span>
              </div>
              <h2 className="text-2xl font-black font-['Fredoka']">
                {pick({
                  es: '12 Misiones de Subitización y Cálculo Relámpago',
                  eu: 'Subitizazio eta Tximista-Kalkuluko 12 Misio',
                  ca: '12 Missions de Subitització i Càlcul Llampec',
                  gl: '12 Misións de Subitización e Cálculo Lóstrego',
                })}
              </h2>
            </div>
            <div className="bg-slate-950/80 border border-sky-400/30 rounded-2xl px-4 py-3 text-right">
              <span className="text-[11px] font-bold text-slate-400 block">
                {pick({ es: 'Dominadas', eu: 'Menderatuak', ca: 'Dominades', gl: 'Dominadas' })}
              </span>
              <span className="text-2xl font-black font-mono tabular-nums text-cyan-300">
                {studentProgress.completedByModule.flash_numerico.length} / 12
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {misiones.map((m) => {
              const meta = tipoEstimuloMeta[m.tipoPredominante];
              const mKey = `flash_numerico_${m.numero}`;
              const stars = studentProgress.starsByMissionKey[mKey] || 0;
              const best = studentProgress.bestScoreByMissionKey[mKey];
              const status = getMissionMasteryStatus(studentProgress, 'flash_numerico', m.numero);
              const unlocked = isMissionUnlocked(studentProgress, 'flash_numerico', m.numero, isDocente);

              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && launchSession(m)}
                  className={`group text-left rounded-3xl p-4 border-2 transition-all flex flex-col justify-between gap-3 shadow-lg ${
                    !unlocked
                      ? 'bg-slate-950/70 border-slate-800/80 opacity-60 cursor-not-allowed'
                      : status === 'dominada'
                      ? 'bg-slate-900/95 hover:bg-slate-900 border-cyan-400/60 hover:border-cyan-300 cursor-pointer'
                      : status === 'en_progreso'
                      ? 'bg-slate-900/95 hover:bg-slate-900 border-amber-400/50 cursor-pointer'
                      : 'bg-slate-900/95 hover:bg-slate-900 border-slate-800 hover:border-sky-400/70 cursor-pointer'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-black uppercase tracking-wide ${meta.badge}`}>
                        {meta.icon} {meta.label}
                      </span>
                      <span className="text-xs font-mono font-black text-slate-400 tabular-nums">
                        {formatNumberLocale(Number((m.exposicionDefaultMs / 1000).toFixed(1)), locale)}s · M{m.numero}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-black text-white group-hover:text-cyan-300 transition-colors">
                        {m.titulo}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{m.objetivoCurricular}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                          }`}
                        />
                      ))}
                      {typeof best === 'number' && (
                        <span className="ml-1.5 text-[11px] font-mono tabular-nums font-bold text-cyan-300">
                          {best}%
                        </span>
                      )}
                    </div>
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {pick({
                            es: `Domina M${m.numero - 1}`,
                            eu: `Menderatu M${m.numero - 1}`,
                            ca: `Domina M${m.numero - 1}`,
                            gl: `Domina M${m.numero - 1}`,
                          })}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black ${
                          status === 'dominada'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-sky-600 group-hover:bg-sky-500 text-white'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>
                          {status === 'dominada'
                            ? pick({ es: 'Dominada', eu: 'Menderatuta', ca: 'Dominada', gl: 'Dominada' })
                            : status === 'en_progreso'
                            ? pick({ es: 'En progreso', eu: 'Abian', ca: 'En progrés', gl: 'En progreso' })
                            : 'Flash'}
                        </span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-sky-500/40 rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <button
              type="button"
              onClick={() => setPhase('map')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Mapa Flash (12 Misiones)',
                  eu: 'Flash Mapa (12 misio)',
                  ca: 'Mapa Flash (12 missions)',
                  gl: 'Mapa Flash (12 misións)',
                })}
              </span>
            </button>

            <div className="text-center">
              <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                {t('common.mission')} {activeMission.numero} / 12 · {tipoEstimuloMeta[currentItem.tipo].label}
              </div>
              <h3 className="text-lg font-black font-['Fredoka'] text-white">
                {activeMission.titulo}
              </h3>
            </div>

            <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono tabular-nums font-bold text-cyan-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formattedSeconds}s
            </span>
          </div>

          {session && <MasteryProgressBar session={session} />}

          {phase === 'ready' && currentEntry && (
            <div className="py-8 text-center space-y-5 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center mx-auto text-3xl">
                {tipoEstimuloMeta[currentItem.tipo].icon}
              </div>
              <div className="space-y-2">
                {currentEntry.isRetry && (
                  <span className="text-xs font-black uppercase text-amber-300 block">
                    {pick({
                      es: 'Refuerzo Visual CPA (mismo patrón, nuevos valores)',
                      eu: 'CPA Ikus-indartzea (patroi bera, balio berriak)',
                      ca: 'Reforç Visual CPA (mateix patró, nous valors)',
                      gl: 'Reforzo Visual CPA (mesmo patrón, novos valores)',
                    })}
                  </span>
                )}
                <h4 className="text-xl font-black text-white">{currentItem.consigna}</h4>
                <p className="text-xs text-slate-300">
                  {pick({
                    es: `El estímulo aparecerá durante ${formattedSeconds} segundos. ¡Fija la vista en el centro y agrupa mentalmente sin contar uno a uno!`,
                    eu: `Estimulua ${formattedSeconds} segundoz agertuko da. Jarri begirada erdian eta multzokatu buruz banan-banan zenbatu gabe!`,
                    ca: `L’estímul apareixerà durant ${formattedSeconds} segons. Fixa la vista al centre i agrupa mentalment sense comptar d’un en un!`,
                    gl: `O estímulo aparecerá durante ${formattedSeconds} segundos. Fixa a vista no centro e agrupa mentalmente sen contar un a un!`,
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={triggerFlash}
                className="min-h-[48px] px-7 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-sm shadow-lg inline-flex items-center gap-2 cursor-pointer"
              >
                <Eye className="w-5 h-5" />
                <span>
                  {pick({
                    es: '¡Lanzar Destello!',
                    eu: 'Bota distira!',
                    ca: 'Llança el llampec!',
                    gl: 'Lanzar escintileo!',
                  })}
                </span>
              </button>
            </div>
          )}

          {phase === 'flashing' && (
            <div className="py-8 flex flex-col items-center justify-center space-y-6 min-h-[260px]">
              <div className="w-full max-w-md bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-cyan-400 transition-all duration-75"
                  style={{ width: `${flashRemainingPct}%` }}
                />
              </div>
              <div className="p-6 rounded-3xl bg-slate-900/90 border-2 border-cyan-400/60 shadow-2xl">
                <FlashStimulusSvg item={currentItem} />
              </div>
              <p className="text-xs font-bold text-cyan-300 uppercase tracking-widest">
                {pick({
                  es: '¡Capta el patrón visual!',
                  eu: 'Harrapatu patroi bisuala!',
                  ca: 'Capta el patró visual!',
                  gl: 'Capta o patrón visual!',
                })}
              </p>
            </div>
          )}

          {(phase === 'answering' || phase === 'feedback') && currentEntry && session && (
            <div className="space-y-5 max-w-2xl mx-auto py-2">
              <div className="text-center space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                  {pick({
                    es: '¿Qué cantidad o resultado mostraba el destello?',
                    eu: 'Zer kantitate edo emaitza erakutsi du distirak?',
                    ca: 'Quina quantitat o resultat mostrava el llampec?',
                    gl: 'Que cantidade ou resultado mostraba o escintileo?',
                  })}
                </span>
                <h4 className="text-lg sm:text-xl font-black text-white">{currentItem.consigna}</h4>
              </div>

              {phase === 'answering' && (
                <AdaptiveScaffoldPanel
                  session={session}
                  scaffold={currentEntry.challenge.cpaScaffold}
                  onRequestHint={handleRequestHint}
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shuffledCurrentItem.options.map((opt, idx) => {
                  const isCorrect = idx === shuffledCurrentItem.correctIndex;
                  const isChosen = selectedOption === idx;
                  let style = 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white';
                  if (phase === 'feedback') {
                    if (isCorrect) {
                      style = 'bg-emerald-600/30 border-emerald-400 text-emerald-100';
                    } else if (isChosen) {
                      style = 'bg-rose-600/30 border-rose-400 text-rose-100';
                    } else {
                      style = 'bg-slate-900/50 border-slate-800 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={phase === 'feedback'}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`min-h-[56px] p-4 rounded-2xl border-2 text-left font-black text-base font-mono tabular-nums transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>{opt}</span>
                      {phase === 'feedback' && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {phase === 'feedback' && (
                <div className="space-y-4">
                  <CpaErrorScaffoldCard
                    isCorrect={Boolean(session.lastAnswerCorrect)}
                    explanation={currentItem.explicacion}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    requeuedVariant={session.lastRequeuedVariant}
                    onNext={handleNextItem}
                    nextLabel={
                      session.currentIndex + 1 < session.queue.length
                        ? pick({
                            es: 'Siguiente destello',
                            eu: 'Hurrengo distira',
                            ca: 'Següent llampec',
                            gl: 'Seguinte escintileo',
                          })
                        : pick({
                            es: 'Ver resumen Flash',
                            eu: 'Ikusi Flash laburpena',
                            ca: 'Veure resum Flash',
                            gl: 'Ver resumo Flash',
                          })
                    }
                  />
                  <div className="pt-2 flex justify-center">
                    <FlashStimulusSvg item={currentItem} />
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === 'summary' && summary && (
            <MasterySummaryCard
              summary={summary}
              tituloMision={activeMission.titulo}
              hasNextMission={Boolean(nextMissionObj)}
              onPracticeFocused={(errs) => launchSession(activeMission, errs)}
              onReplayFresh={() => launchSession(activeMission)}
              onNextMission={
                nextMissionObj ? () => launchSession(nextMissionObj) : undefined
              }
              onBackToMap={() => setPhase('map')}
            />
          )}
        </div>
      )}

      <WorkbookPrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        cursoActual={cursoNorm}
        defaultModulo="flash_numerico"
        defaultMissionNumber={activeMission.numero}
        currentUser={currentUser}
        allowedStudentModules={allowedStudentModules}
        allowedCourses={allowedCourses}
        schoolName={schoolName}
        classroomName={classroomName}
      />

      <CoEvaluationModal
        isOpen={showCoEvalModal}
        onClose={() => setShowCoEvalModal(false)}
        pilotoNombre={workModeConfig.pilotoNombre}
        copilotoNombre={
          workModeConfig.copilotoNombre ||
          pick({ es: 'Copiloto', eu: 'Kopilotua', ca: 'Copilot', gl: 'Copiloto' })
        }
        miembros={workModeConfig.miembros}
        onConfirmEvaluation={() => {
          gameAudio.playFanfare();
        }}
      />
    </div>
  );
};
