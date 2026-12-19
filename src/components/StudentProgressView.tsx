import React, { useMemo, useState } from 'react';
import {
  Trophy,
  Award,
  Compass,
  Star,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Zap,
  RotateCcw,
} from 'lucide-react';
import {
  getConceptualErrorLabels,
  getMathHeuristicBadges,
  getMathModulesMeta,
  ModuloMatematicasId,
  normalizeCursoPrimaria,
  ErrorConceptualTipo,
} from '../data/math';
import { useTranslation } from '../i18n/I18nContext';
import { formatCursoLabel } from '../i18n/mathGlossary';
import { getStudentMathProgress, normalizeStudentKey } from '../utils/mathProgressStore';
import { ALL_STUDENT_MODULES } from '../utils/moduleAccess';
import { BrujulaInicialModal } from './math/BrujulaInicialModal';
import { useStageTheme } from './math/ChallengeArenaShell';
import { ModuleHeader } from './math/MissionCardChrome';
import type { Usuario, ModuloAlumnoId } from '../types/assessment';

interface StudentProgressViewProps {
  currentUser: Usuario;
  cursoActual: string;
  onIrAMision?: (tipo: any) => void;
  allowedStudentModules?: ModuloAlumnoId[];
}

const MATH_MODULE_TO_TAB: Record<ModuloMatematicasId, ModuloAlumnoId> = {
  gimnasio: 'gimnasio',
  salon_juegos: 'eleva',
  flash_numerico: 'taquitoscopio',
  laboratorio_ideal: 'estrategias',
  oido_matematico: 'oido_maestro',
  maestro_numero: 'subo_nivel',
  detective_imposibles: 'detective',
};

export const StudentProgressView: React.FC<StudentProgressViewProps> = ({
  currentUser,
  cursoActual,
  onIrAMision,
  allowedStudentModules = ALL_STUDENT_MODULES,
}) => {
  const { locale, pick, t } = useTranslation();
  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser.curso);
  const cursoDisplay = formatCursoLabel(cursoNorm, locale);
  const studentKey = normalizeStudentKey(currentUser.id, currentUser.nombre);
  const [tick, setTick] = useState(0);
  const [showBrujula, setShowBrujula] = useState(false);

  const modulesMeta = useMemo(() => getMathModulesMeta(locale), [locale]);
  const heuristicBadges = useMemo(() => getMathHeuristicBadges(locale), [locale]);
  const conceptualErrorLabels = useMemo(() => getConceptualErrorLabels(locale), [locale]);

  const progress = useMemo(
    () => getStudentMathProgress(studentKey, cursoNorm),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [studentKey, cursoNorm, tick]
  );

  const totalCompleted = modulesMeta.reduce(
    (acc, m) => acc + (progress.completedByModule[m.id]?.length || 0),
    0
  );
  const totalStars = Object.values(progress.starsByMissionKey).reduce((acc, s) => acc + s, 0);

  const adaptiveTotals = useMemo(() => {
    let n1 = 0;
    let n2 = 0;
    let n3 = 0;
    progress.matchLogs.forEach((l) => {
      if (l.adaptiveBreakdown) {
        n1 += l.adaptiveBreakdown.nivel1Count;
        n2 += l.adaptiveBreakdown.nivel2Count;
        n3 += l.adaptiveBreakdown.nivel3Count;
      } else {
        n2 += Math.max(1, l.total);
      }
    });
    const sum = n1 + n2 + n3;
    const pct1 = sum > 0 ? Math.round((n1 / sum) * 100) : 0;
    const pct2 = sum > 0 ? Math.round((n2 / sum) * 100) : progress.matchLogs.length > 0 ? 100 : 0;
    const pct3 = sum > 0 ? Math.max(0, 100 - pct1 - pct2) : 0;
    return { pct1, pct2, pct3, fastCount: (progress.fastMasteryMissions || []).length };
  }, [progress.matchLogs, progress.fastMasteryMissions]);

  const errorEntries = (Object.entries(progress.errorCounts) as [ErrorConceptualTipo, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  const { isDarkStage } = useStageTheme(cursoNorm);

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <ModuleHeader
        title={pick({
          es: 'Mis Avances',
          eu: 'Nire Aurrerapenak',
          ca: 'Els Meus Avenços',
          gl: 'Os Meus Avances',
        })}
        icon={<Trophy className="w-5 h-5" />}
        accent="blue"
        completedCount={totalCompleted}
        totalCount={80}
        isDarkStage={isDarkStage}
      />

      {/* Perfil Adaptativo + Brújula Inicial */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div className="lg:col-span-7 oculux-stage-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`text-xs font-black uppercase tracking-wider ${isDarkStage ? 'text-blue-300' : 'text-blue-700'}`}>
              {pick({
                es: 'Ritmo de Trabajo',
                eu: 'Lan Erritmoa',
                ca: 'Ritme de Treball',
                gl: 'Ritmo de Traballo',
              })}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black font-mono tabular-nums text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {totalStars}
            </span>
            {adaptiveTotals.fastCount > 0 && (
              <span className={`inline-flex items-center gap-1 text-xs font-black font-mono tabular-nums ${isDarkStage ? 'text-blue-300' : 'text-blue-700'}`}>
                <Zap className="w-3.5 h-3.5" />
                {adaptiveTotals.fastCount} · {t('mastery.fastMasteryBadge')}
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
            <div className="oculux-stage-subcard rounded-xl p-2.5">
              <span className="text-[10px] font-bold block" style={{ color: 'var(--stage-muted)' }}>{t('mastery.modes.n1Short')}</span>
              <strong className="text-base">{adaptiveTotals.pct1}%</strong>
            </div>
            <div className="oculux-stage-subcard rounded-xl p-2.5">
              <span className="text-[10px] font-bold block" style={{ color: 'var(--stage-muted)' }}>{t('mastery.modes.n2Short')}</span>
              <strong className="text-base">{adaptiveTotals.pct2}%</strong>
            </div>
            <div className="oculux-stage-subcard rounded-xl p-2.5">
              <span className="text-[10px] font-bold block" style={{ color: 'var(--stage-muted)' }}>{t('mastery.modes.n3Short')}</span>
              <strong className="text-base">{adaptiveTotals.pct3}%</strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 oculux-stage-card p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className={`text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${isDarkStage ? 'text-blue-300' : 'text-blue-700'}`}>
              <Compass className="w-3.5 h-3.5" />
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
              <p className="text-xs" style={{ color: 'var(--stage-muted)' }}>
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
            className="min-h-[38px] w-10 p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white inline-flex items-center justify-center self-start cursor-pointer"
          >
            {progress.diagnosticResult ? (
              <RotateCcw className="w-4 h-4" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Progreso por módulo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {modulesMeta.map((mod) => {
          const maxCount = mod.id === 'gimnasio' ? 8 : 12;
          const doneCount = progress.completedByModule[mod.id]?.length || 0;
          const pct = Math.round((doneCount / maxCount) * 100);
          const tabId = MATH_MODULE_TO_TAB[mod.id];
          const canLaunch =
            currentUser.rol !== 'alumno' || allowedStudentModules.includes(tabId);

          return (
            <div
              key={mod.id}
              className="oculux-stage-card p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black">{mod.nombre}</span>
                  <span className={`text-xs font-mono font-black tabular-nums ${isDarkStage ? 'text-blue-300' : 'text-blue-700'}`}>
                    {doneCount} / {maxCount}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200/60 dark:bg-slate-900 overflow-hidden border border-slate-300/60 dark:border-slate-800">
                  <div
                    className="h-full rounded-full transition-all bg-blue-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {onIrAMision && canLaunch && (
                <button
                  type="button"
                  onClick={() => onIrAMision(tabId)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 border border-blue-800 border-b-2 text-xs font-black text-white inline-flex items-center justify-between cursor-pointer"
                >
                  <span>{mod.nombreCorto}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Medallero + Recomendaciones heurísticas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-3xl p-5 text-white space-y-4">
          <h3 className="text-base font-black flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-300" />
            <span>
              {pick({
                es: `Medallero Heurístico (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
                eu: `Domina Heuristikoen Bilduma (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
                ca: `Medaller Heurístic (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
                gl: `Medalleiro Heurístico (${progress.earnedBadgeIds.length}/${heuristicBadges.length})`,
              })}
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {heuristicBadges.map((b) => {
              const unlocked = progress.earnedBadgeIds.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                    unlocked
                      ? 'bg-amber-500/10 border-amber-400/50 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {unlocked ? (
                      <CheckCircle2 className="w-5 h-5 text-amber-300" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-600" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-black text-white">{b.titulo}</div>
                    <div className="text-[11px] mt-0.5">{b.descripcion}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bg-slate-950 border border-slate-800 rounded-3xl p-5 text-white space-y-4">
          <h3 className="text-base font-black flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-300" />
            <span>
              {pick({
                es: 'Foco de Mejora',
                eu: 'Hobekuntza Fokua',
                ca: 'Focus de Millora',
                gl: 'Foco de Mellora',
              })}
            </span>
          </h3>
          {errorEntries.length === 0 ? (
            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-200">
              {pick({
                es: `¡Excelente navegación! No tienes errores conceptuales acumulados en ${cursoDisplay}.`,
                eu: `Nabigazio bikaina! Ez duzu kontzeptu-errore pilaturik ${cursoDisplay} mailan.`,
                ca: `Excel·lent navegació! No tens errors conceptuals acumulats a ${cursoDisplay}.`,
                gl: `Excelente navegación! Non tes erros conceptuais acumulados en ${cursoDisplay}.`,
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {errorEntries.slice(0, 4).map(([errTipo, count]) => {
                const info = conceptualErrorLabels[errTipo];
                return (
                  <div
                    key={errTipo}
                    className="p-3 rounded-2xl bg-slate-900 border border-amber-500/30 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-black text-amber-300">
                      <span className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {info.nombre}
                      </span>
                      <span className="font-mono">{count}×</span>
                    </div>
                    <p className="text-[11px] text-slate-300">{info.recomendacionDocente}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <BrujulaInicialModal
        isOpen={showBrujula}
        onClose={() => setShowBrujula(false)}
        curso={cursoNorm}
        alumnoId={currentUser.id}
        alumnoNombre={currentUser.nombre}
        existingResult={progress.diagnosticResult}
        onSaved={() => setTick((t) => t + 1)}
        onLaunchModule={(modulo) => {
          if (onIrAMision) {
            onIrAMision(MATH_MODULE_TO_TAB[modulo]);
          }
        }}
      />
    </div>
  );
};
