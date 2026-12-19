import React, { useState, useMemo } from 'react';
import {
  Compass,
  Map as MapIcon,
  Star,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
  User,
  BookOpen,
  Table as TableIcon,
  Lock,
  ArrowRight,
  PlusCircle,
  Zap,
  RotateCcw,
} from 'lucide-react';
import { BrujulaInicialModal } from './math/BrujulaInicialModal';
import { useStageTheme } from './math/ChallengeArenaShell';
import { ModuleHeader } from './math/MissionCardChrome';
import {
  CURSOS_PRIMARIA,
  CursoPrimaria,
  getMathHeuristicBadges,
  getMathModulesMeta,
  ModuloMatematicasId,
  normalizeCursoPrimaria,
} from '../data/math';
import { useTranslation } from '../i18n/I18nContext';
import { formatCursoLabel, formatNumberLocale } from '../i18n/mathGlossary';
import {
  getStudentMathProgress,
  normalizeStudentKey,
  recordMathMissionResult,
} from '../utils/mathProgressStore';
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio } from '../utils/gameAudioAndEffects';
import type { Usuario, GradoSemaforo } from '../types/assessment';

export interface AlumnoFilaDiario {
  id: string;
  nombre: string;
  calificaciones: Record<string, GradoSemaforo[]>;
}

interface ReadingDiaryViewProps {
  currentUser: Usuario;
  cursoActual: string;
  alumnosRegistrados?: AlumnoFilaDiario[];
  onActualizarAlumnos?: (alumnos: any[]) => void;
  onIrAlCuaderno?: () => void;
}

export const ReadingDiaryView: React.FC<ReadingDiaryViewProps> = ({
  currentUser,
  cursoActual,
  onIrAlCuaderno,
}) => {
  const { locale, bcp47, pick, t } = useTranslation();
  const isDocente = currentUser.rol !== 'alumno';
  const studentKey = normalizeStudentKey(currentUser.id, currentUser.nombre);

  const modulesMeta = useMemo(() => getMathModulesMeta(locale), [locale]);
  const heuristicBadges = useMemo(() => getMathHeuristicBadges(locale), [locale]);

  const [selectedCurso, setSelectedCurso] = useState<CursoPrimaria>(() =>
    normalizeCursoPrimaria(cursoActual || currentUser.curso)
  );
  const [subTab, setSubTab] = useState<'mapa' | 'partidas' | 'insignias'>('mapa');
  const [tick, setTick] = useState<number>(0);
  const [showBrujula, setShowBrujula] = useState<boolean>(false);

  // Registro rápido de sesión Copiloto en papel
  const [showManualCopilot, setShowManualCopilot] = useState<boolean>(false);
  const [manualMod, setManualMod] = useState<ModuloMatematicasId>('salon_juegos');
  const [manualMisionNum, setManualMisionNum] = useState<number>(1);
  const [manualNotas, setManualNotas] = useState<string>('');

  const progress = useMemo(
    () => getStudentMathProgress(studentKey, selectedCurso),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [studentKey, selectedCurso, tick]
  );

  const totalCompleted = useMemo(
    () =>
      modulesMeta.reduce(
        (acc, mod) => acc + (progress.completedByModule[mod.id]?.length || 0),
        0
      ),
    [progress, modulesMeta]
  );

  const totalStars = useMemo(
    () => Object.values(progress.starsByMissionKey).reduce((acc, s) => acc + s, 0),
    [progress]
  );

  const mediaPrecision = useMemo(() => {
    if (progress.matchLogs.length === 0) return 0;
    return Math.round(
      progress.matchLogs.reduce((acc, l) => acc + l.porcentaje, 0) / progress.matchLogs.length
    );
  }, [progress.matchLogs]);

  const copilotoSessionsCount = useMemo(
    () => progress.matchLogs.filter((l) => l.modo === 'copiloto').length,
    [progress.matchLogs]
  );

  const paperSessionDefaultLabel = pick({
    es: 'Sesión en Ficha Papel',
    eu: 'Paperezko Fitxa Saioa',
    ca: 'Sessió en Fitxa Paper',
    gl: 'Sesión en Ficha Papel',
  });

  const handleSaveManualCopilotLog = (e: React.FormEvent) => {
    e.preventDefault();
    const modMeta = modulesMeta.find((m) => m.id === manualMod);
    recordMathMissionResult({
      alumnoId: currentUser.id,
      alumnoNombre: getPublicStudentAlias(currentUser),
      colegioId: currentUser.colegioId,
      aulaId: currentUser.aulaId,
      curso: selectedCurso,
      modulo: manualMod,
      misionNumero: manualMisionNum,
      tituloMision: manualNotas.trim()
        ? `${modMeta?.nombreCorto || manualMod} · ${manualNotas.trim()}`
        : `${modMeta?.nombreCorto || manualMod} · ${paperSessionDefaultLabel}`,
      modo: 'copiloto',
      aciertos: 4,
      total: 4,
      duracionSegundos: 180,
      erroresConceptuales: [],
    });
    gameAudio.playFanfare();
    setManualNotas('');
    setShowManualCopilot(false);
    setTick((tVal) => tVal + 1);
  };

  const cursoDisplay = formatCursoLabel(selectedCurso, locale);
  const { isDarkStage } = useStageTheme(selectedCurso);

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <ModuleHeader
        title={pick({
          es: 'Bitácora de Misiones',
          eu: 'Misioen Bitakora',
          ca: 'Bitàcola de Missions',
          gl: 'Bitácora de Misións',
        })}
        icon={<MapIcon className="w-5 h-5" />}
        accent="teal"
        completedCount={totalCompleted}
        totalCount={72}
        isDarkStage={isDarkStage}
      />

      {/* Resumen compacto y controles */}
      <div className="oculux-stage-card p-3.5 sm:p-4 space-y-3.5">
        {((isDocente || currentUser.permitirSeleccionCurso) || (isDocente && onIrAlCuaderno)) && (
          <div className="flex items-center justify-between gap-2 flex-nowrap overflow-x-auto touch-pan-x no-scrollbar pb-0.5">
            {(isDocente || currentUser.permitirSeleccionCurso) ? (
              <div className="flex items-center gap-1 flex-nowrap shrink-0">
                {CURSOS_PRIMARIA.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedCurso(c)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-black border cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedCurso === c
                        ? 'bg-teal-600 text-white border-teal-700'
                        : 'oculux-stage-subcard hover:opacity-85'
                    }`}
                  >
                    {formatCursoLabel(c, locale)}
                  </button>
                ))}
              </div>
            ) : (
              <span />
            )}
            {isDocente && onIrAlCuaderno && (
              <button
                type="button"
                onClick={onIrAlCuaderno}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t('header.tabs.cuaderno')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="oculux-stage-subcard rounded-2xl p-3">
            <span className="text-[11px] font-bold block" style={{ color: 'var(--stage-muted)' }}>
              {pick({
                es: 'Mapa Completado',
                eu: 'Osatutako Mapa',
                ca: 'Mapa Completat',
                gl: 'Mapa Completado',
              })}
            </span>
            <span className={`text-xl sm:text-2xl font-black font-mono tabular-nums ${isDarkStage ? 'text-teal-300' : 'text-teal-700'}`}>
              {totalCompleted} / 80
            </span>
          </div>
          <div className="oculux-stage-subcard rounded-2xl p-3">
            <span className="text-[11px] font-bold block" style={{ color: 'var(--stage-muted)' }}>
              {pick({
                es: 'Estrellas Totales',
                eu: 'Izar Guztira',
                ca: 'Estrelles Totals',
                gl: 'Estrelas Totais',
              })}
            </span>
            <span className={`text-xl sm:text-2xl font-black font-mono tabular-nums ${isDarkStage ? 'text-teal-300' : 'text-teal-700'}`}>
              {totalStars} / 240
            </span>
          </div>
          <div className="oculux-stage-subcard rounded-2xl p-3">
            <span className="text-[11px] font-bold block" style={{ color: 'var(--stage-muted)' }}>
              {pick({
                es: 'Precisión Media',
                eu: 'Batez Besteko Zehaztasuna',
                ca: 'Precisió Mitjana',
                gl: 'Precisión Media',
              })}
            </span>
            <span className={`text-xl sm:text-2xl font-black font-mono tabular-nums ${isDarkStage ? 'text-teal-300' : 'text-teal-700'}`}>
              {mediaPrecision}%
            </span>
          </div>
          <div className="oculux-stage-subcard rounded-2xl p-3">
            <span className="text-[11px] font-bold block" style={{ color: 'var(--stage-muted)' }}>
              {pick({
                es: 'Partidas Copiloto',
                eu: 'Kopilotu Partidak',
                ca: 'Partides Copilot',
                gl: 'Partidas Copiloto',
              })}
            </span>
            <span className={`text-xl sm:text-2xl font-black font-mono tabular-nums ${isDarkStage ? 'text-teal-300' : 'text-teal-700'}`}>
              {copilotoSessionsCount}
            </span>
          </div>
        </div>

        {/* Brújula Inicial en Bitácora */}
        <div className="oculux-stage-subcard rounded-2xl p-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className={`text-xs font-black flex items-center gap-1.5 ${isDarkStage ? 'text-teal-300' : 'text-teal-700'}`}>
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>
                {pick({
                  es: 'Brújula Inicial',
                  eu: 'Hasierako Iparrorratza',
                  ca: 'Brúixola Inicial',
                  gl: 'Compás Inicial',
                })}
              </span>
            </div>
            {progress.diagnosticResult && (
              <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--stage-muted)' }}>
                {`${progress.diagnosticResult.aciertos}/${progress.diagnosticResult.total} (${progress.diagnosticResult.porcentaje}%)`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowBrujula(true)}
            title={
              progress.diagnosticResult
                ? pick({
                    es: 'Ver / Repetir Brújula',
                    eu: 'Ikusi / Errepikatu Iparrorratza',
                    ca: 'Veure / Repetir Brúixola',
                    gl: 'Ver / Repetir Compás',
                  })
                : pick({
                    es: 'Iniciar Brújula Inicial',
                    eu: 'Hasierako Iparrorratza Hasi',
                    ca: 'Iniciar Brúixola Inicial',
                    gl: 'Iniciar Compás Inicial',
                  })
            }
            aria-label={
              progress.diagnosticResult
                ? pick({
                    es: 'Ver / Repetir Brújula',
                    eu: 'Ikusi / Errepikatu Iparrorratza',
                    ca: 'Veure / Repetir Brúixola',
                    gl: 'Ver / Repetir Compás',
                  })
                : pick({
                    es: 'Iniciar Brújula Inicial',
                    eu: 'Hasierako Iparrorratza Hasi',
                    ca: 'Iniciar Brúixola Inicial',
                    gl: 'Iniciar Compás Inicial',
                  })
            }
            className="min-h-[36px] w-10 p-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            {progress.diagnosticResult ? (
              <RotateCcw className="w-4 h-4" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Sub-navegación */}
      <div className="flex items-center justify-between gap-2 flex-nowrap overflow-x-auto touch-pan-x no-scrollbar pb-0.5">
        <div className="inline-flex bg-slate-900 p-1 rounded-2xl border border-slate-800 gap-1 flex-nowrap shrink-0">
          {[
            {
              id: 'mapa',
              label: pick({
                es: 'Mapa 72 Misiones',
                eu: '72 Misioko Mapa',
                ca: 'Mapa 72 Missions',
                gl: 'Mapa 72 Misións',
              }),
              icon: Compass,
            },
            {
              id: 'partidas',
              label: pick({
                es: `Partidas (${progress.matchLogs.length})`,
                eu: `Partidak (${progress.matchLogs.length})`,
                ca: `Partides (${progress.matchLogs.length})`,
                gl: `Partidas (${progress.matchLogs.length})`,
              }),
              icon: TableIcon,
            },
            {
              id: 'insignias',
              label: pick({
                es: `Insignias (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
                eu: `Dominak (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
                ca: `Insígnies (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
                gl: `Insignias (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
              }),
              icon: Award,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-600 text-white shadow'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowManualCopilot((v) => !v)}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          <span>
            {pick({
              es: 'Registrar Copiloto',
              eu: 'Erregistratu Kopilotua',
              ca: 'Registrar Copilot',
              gl: 'Rexistrar Copiloto',
            })}
          </span>
        </button>
      </div>

      {/* Formulario rápido de partida en ficha de papel Copiloto */}
      {showManualCopilot && (
        <form
          onSubmit={handleSaveManualCopilotLog}
          className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-white"
        >
          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">
              {pick({ es: 'Módulo', eu: 'Modulua', ca: 'Mòdul', gl: 'Módulo' })}
            </label>
            <select
              value={manualMod}
              onChange={(e) => setManualMod(e.target.value as ModuloMatematicasId)}
              className="w-full min-h-[40px] rounded-xl bg-slate-950 border border-slate-700 px-3 text-xs font-bold text-white"
            >
              {modulesMeta.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">
              {t('common.mission')} (1-12)
            </label>
            <select
              value={manualMisionNum}
              onChange={(e) => setManualMisionNum(Number(e.target.value))}
              className="w-full min-h-[40px] rounded-xl bg-slate-950 border border-slate-700 px-3 text-xs font-bold text-white"
            >
              {Array.from({ length: 12 }).map((_, idx) => (
                <option key={idx + 1} value={idx + 1}>
                  {t('common.mission')} {idx + 1}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">
              {pick({
                es: 'Nota de estrategia / equipo',
                eu: 'Estrategia / talde oharra',
                ca: 'Nota d’estratègia / equip',
                gl: 'Nota de estratexia / equipo',
              })}
            </label>
            <input
              type="text"
              value={manualNotas}
              onChange={(e) => setManualNotas(e.target.value)}
              placeholder={pick({
                es: 'Ej. Recta numérica en cuarteto',
                eu: 'Adib. Zenbaki-zuzena laukotean',
                ca: 'Ex. Recta numèrica en quartet',
                gl: 'Ex. Recta numérica en cuarteto',
              })}
              className="w-full min-h-[40px] rounded-xl bg-slate-950 border border-slate-700 px-3 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            {pick({
              es: 'Guardar en Bitácora',
              eu: 'Gorde Bitakoran',
              ca: 'Desa a la Bitàcola',
              gl: 'Gardar na Bitácora',
            })}
          </button>
        </form>
      )}

      {/* SUBTAB 1: MAPA VISUAL DE 72 MISIONES */}
      {subTab === 'mapa' && (
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4 text-white">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span>
                {pick({
                  es: 'Mapa de 80 Misiones',
                  eu: '80 Misioko Mapa',
                  ca: 'Mapa de 80 Missions',
                  gl: 'Mapa de 80 Misións',
                })}
              </span>
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {Math.round((totalCompleted / 80) * 100)}% {t('common.completed').toLowerCase()}
            </span>
          </div>

          <div className="space-y-3 overflow-x-auto touch-pan-x no-scrollbar">
            {modulesMeta.map((mod) => {
              const isGim = mod.id === 'gimnasio';
              const maxCount = isGim ? 8 : 12;
              const prefix = isGim ? 'E' : 'M';
              const completedNums = progress.completedByModule[mod.id] || [];
              return (
                <div
                  key={mod.id}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 min-w-[640px] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-white">{mod.nombre}</span>
                    <span className="text-xs font-mono font-black text-teal-300 tabular-nums">
                      {completedNums.length} / {maxCount}
                    </span>
                  </div>
                  <div className={`grid gap-1.5 ${isGim ? 'grid-cols-8' : 'grid-cols-12'}`}>
                    {Array.from({ length: maxCount }).map((_, idx) => {
                      const num = idx + 1;
                      const mKey = `${mod.id}_${num}`;
                      const done = completedNums.includes(num);
                      const stars = progress.starsByMissionKey[mKey] || 0;
                      const best = progress.bestScoreByMissionKey[mKey];

                      return (
                        <div
                          key={num}
                          title={
                            done
                              ? `${mod.nombre} ${prefix}${num} · ${stars}★ (${best ?? 100}%)`
                              : `${mod.nombre} ${prefix}${num} · ${pick({
                                  es: 'Pendiente',
                                  eu: 'Egiteko',
                                  ca: 'Pendent',
                                  gl: 'Pendente',
                                })}`
                          }
                          className={`rounded-xl p-1.5 text-center border flex flex-col items-center justify-center gap-0.5 ${
                            done
                              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-100'
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}
                        >
                          <span className="text-[11px] font-mono font-black tabular-nums">
                            {prefix}{num}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-2.5 h-2.5 ${
                                  s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: TABLA DE REGISTRO DE PARTIDAS */}
      {subTab === 'partidas' && (
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 text-white space-y-4">
          <h3 className="text-base font-black">
            {pick({
              es: `Historial de Partidas Jugadas (${cursoDisplay})`,
              eu: `Jokatutako Partiden Historia (${cursoDisplay})`,
              ca: `Historial de Partides Jugades (${cursoDisplay})`,
              gl: `Historial de Partidas Xogadas (${cursoDisplay})`,
            })}
          </h3>

          {progress.matchLogs.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              {pick({
                es: `Aún no has registrado partidas en ${cursoDisplay}. ¡Completa cualquier misión o registra una partida Copiloto!`,
                eu: `Oraindik ez duzu partidarik erregistratu ${cursoDisplay} mailan. Osatu edozein misio edo erregistratu Kopilotu partida bat!`,
                ca: `Encara no has registrat partides a ${cursoDisplay}. Completa qualsevol missió o registra una partida Copilot!`,
                gl: `Aínda non rexistraches partidas en ${cursoDisplay}. Completa calquera misión ou rexistra unha partida Copiloto!`,
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-300 border-b border-slate-800 font-bold">
                  <tr>
                    <th className="p-3">{pick({ es: 'Fecha', eu: 'Data', ca: 'Data', gl: 'Data' })}</th>
                    <th className="p-3">{pick({ es: 'Módulo', eu: 'Modulua', ca: 'Mòdul', gl: 'Módulo' })}</th>
                    <th className="p-3">{t('common.mission')}</th>
                    <th className="p-3">{pick({ es: 'Modalidad', eu: 'Modalitatea', ca: 'Modalitat', gl: 'Modalidade' })}</th>
                    <th className="p-3">{pick({ es: 'Niveles Adaptativos', eu: 'Maila Egokitzaileak', ca: 'Nivells Adaptatius', gl: 'Niveis Adaptativos' })}</th>
                    <th className="p-3 text-right">{pick({ es: 'Aciertos', eu: 'Asmatzeak', ca: 'Encerts', gl: 'Acertos' })}</th>
                    <th className="p-3 text-right">{pick({ es: 'Duración', eu: 'Iraupena', ca: 'Durada', gl: 'Duración' })}</th>
                    <th className="p-3 text-right">{pick({ es: 'Estrellas', eu: 'Izarrak', ca: 'Estrelles', gl: 'Estrelas' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {progress.matchLogs.map((log) => {
                    const modMeta = modulesMeta.find((m) => m.id === log.modulo);
                    const dt = new Date(log.fechaIso);
                    const fechaStr = Number.isNaN(dt.getTime())
                      ? log.fechaIso
                      : dt.toLocaleString(bcp47, {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                    const br = log.adaptiveBreakdown;
                    return (
                      <tr key={log.id} className="hover:bg-slate-900/60">
                        <td className="p-3 font-mono tabular-nums text-slate-400">{fechaStr}</td>
                        <td className="p-3 font-bold text-slate-200">
                          {modMeta?.nombreCorto || log.modulo}
                        </td>
                        <td className="p-3 text-white font-semibold">
                          <span>M{log.misionNumero} · {log.tituloMision}</span>
                          {log.fastMasteryEarned && (
                            <span className="ml-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-500/20 border border-violet-400/50 text-violet-200 text-[10px] font-black">
                              <Zap className="w-2.5 h-2.5" />
                              {t('mastery.fastMasteryBadge')}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                              log.modo === 'copiloto'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {log.modo === 'copiloto' ? (
                              <Users className="w-3 h-3" />
                            ) : (
                              <User className="w-3 h-3" />
                            )}
                            <span>
                              {log.modo === 'copiloto'
                                ? pick({ es: 'Copiloto', eu: 'Kopilotua', ca: 'Copilot', gl: 'Copiloto' })
                                : pick({ es: 'Individual', eu: 'Banakakoa', ca: 'Individual', gl: 'Individual' })}
                            </span>
                          </span>
                        </td>
                        <td className="p-3 font-mono tabular-nums text-[11px] text-slate-300">
                          {br ? (
                            <span>
                              N1 {formatNumberLocale(br.nivel1Pct, locale, 0)}% · N2 {formatNumberLocale(br.nivel2Pct, locale, 0)}% · N3 {formatNumberLocale(br.nivel3Pct, locale, 0)}%
                            </span>
                          ) : (
                            <span className="text-slate-500">N2 100%</span>
                          )}
                        </td>
                        <td className="p-3 text-right font-mono tabular-nums font-black text-cyan-300">
                          {log.aciertos}/{log.total} ({log.porcentaje}%)
                        </td>
                        <td className="p-3 text-right font-mono tabular-nums text-slate-400">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {log.duracionSegundos}s
                        </td>
                        <td className="p-3 text-right">
                          <span className="inline-flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= log.estrellas
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: INSIGNIAS DE ESTRATEGIAS HEURÍSTICAS */}
      {subTab === 'insignias' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {heuristicBadges.map((badge) => {
            const unlocked = progress.earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-3xl p-4 border-2 flex flex-col justify-between gap-3 transition-all ${
                  unlocked
                    ? 'bg-gradient-to-br from-amber-950/60 via-slate-900 to-slate-950 border-amber-400/60 text-white shadow-lg'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
                        unlocked
                          ? 'bg-amber-400/20 border-amber-300/60 text-amber-300'
                          : 'bg-slate-900 border-slate-800 text-slate-600'
                      }`}
                    >
                      {unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg ${
                        unlocked
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-900 text-slate-500'
                      }`}
                    >
                      {unlocked ? t('common.unlocked') : badge.criterio}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-white">{badge.titulo}</h4>
                  <p className="text-xs leading-snug">{badge.descripcion}</p>
                </div>
                <div className="pt-2 border-t border-slate-800 text-[11px] font-bold text-indigo-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{badge.estrategia}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <BrujulaInicialModal
        isOpen={showBrujula}
        onClose={() => setShowBrujula(false)}
        curso={selectedCurso}
        alumnoId={currentUser.id}
        alumnoNombre={getPublicStudentAlias(currentUser)}
        existingResult={progress.diagnosticResult}
        onSaved={() => setTick((t) => t + 1)}
      />
    </div>
  );
};
