import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  Compass,
  Award,
  Layers,
  SlidersHorizontal,
  RotateCcw,
  Zap,
  ShieldAlert,
  Download,
  Copy,
  Check,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import {
  CURSOS_PRIMARIA,
  CursoPrimaria,
  getConceptualErrorLabels,
  getMathModulesMeta,
  ModuloMatematicasId,
  normalizeCursoPrimaria,
} from '../../data/math';
import {
  ChallengesPerMissionOption,
  DEFAULT_MASTERY_SETTINGS,
  getCourseOverrideSettings,
  getCourseTeacherAnalytics,
  getMasterySettings,
  MasterySettings,
  MinMasteryPctOption,
  MissionGradeSummaryCell,
  StudentAnalyticsSummary,
  subscribeToMasterySettings,
  updateMasterySettings,
} from '../../utils/mathProgressStore';
import {
  formatNotaCriterial,
  getPredominantLevelMeta,
} from '../../engine/AdaptiveGradingEngine';
import { useTranslation } from '../../i18n/I18nContext';
import { formatCursoLabel, formatNumberLocale } from '../../i18n/mathGlossary';
import type { Usuario } from '../../types/assessment';

const CHALLENGE_OPTIONS: ChallengesPerMissionOption[] = [10, 12, 15, 20];
const MASTERY_PCT_OPTIONS: MinMasteryPctOption[] = [70, 80, 90];

interface MathTeacherPanelProps {
  cursoInicial?: string;
  onCursoChange?: (curso: string) => void;
  availableStudents?: Usuario[];
}

export const MathTeacherPanel: React.FC<MathTeacherPanelProps> = ({
  cursoInicial = '3º Primaria',
  onCursoChange,
  availableStudents = [],
}) => {
  const { locale, t, pick } = useTranslation();
  const modulesMeta = useMemo(() => getMathModulesMeta(locale), [locale]);
  const conceptualErrorLabels = useMemo(() => getConceptualErrorLabels(locale), [locale]);
  const predominantMeta = useMemo(() => getPredominantLevelMeta(locale), [locale]);

  const [cursoSeleccionado, setCursoSeleccionado] = useState<CursoPrimaria>(() =>
    normalizeCursoPrimaria(cursoInicial)
  );
  const [configScope, setConfigScope] = useState<'global' | 'curso'>('global');
  const [settingsVersion, setSettingsVersion] = useState(0);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [matrixModuleFilter, setMatrixModuleFilter] = useState<'todos' | ModuloMatematicasId>('todos');
  const [selectedGradeDetail, setSelectedGradeDetail] = useState<{
    student: StudentAnalyticsSummary;
    cell: MissionGradeSummaryCell;
  } | null>(null);
  const [copiedObservation, setCopiedObservation] = useState(false);

  useEffect(() => {
    setCursoSeleccionado(normalizeCursoPrimaria(cursoInicial));
  }, [cursoInicial]);

  useEffect(() => {
    return subscribeToMasterySettings(() => {
      setSettingsVersion((v) => v + 1);
    });
  }, []);

  const globalSettings: MasterySettings = useMemo(
    () => getMasterySettings(undefined),
    [settingsVersion]
  );

  const courseOverride: MasterySettings | null = useMemo(
    () => getCourseOverrideSettings(cursoSeleccionado),
    [cursoSeleccionado, settingsVersion]
  );

  const effectiveSettings: MasterySettings = useMemo(
    () => (configScope === 'global' ? globalSettings : courseOverride || globalSettings),
    [configScope, globalSettings, courseOverride]
  );

  const handleUpdateMastery = (patch: Partial<MasterySettings>) => {
    const nextSettings: MasterySettings = {
      ...effectiveSettings,
      ...patch,
    };
    updateMasterySettings({
      scope: configScope === 'global' ? 'global' : cursoSeleccionado,
      settings: nextSettings,
    });
    setSettingsVersion((v) => v + 1);
    const cursoDisplay = formatCursoLabel(cursoSeleccionado, locale);
    setSavedFeedback(
      configScope === 'global'
        ? pick({
            es: 'Configuración global actualizada',
            eu: 'Ezarpen globala eguneratuta',
            ca: 'Configuració global actualitzada',
            gl: 'Configuración global actualizada',
          })
        : pick({
            es: `Regla personalizada guardada para ${cursoDisplay}`,
            eu: `${cursoDisplay} mailarako arau pertsonalizatua gordeta`,
            ca: `Regla personalitzada desada per a ${cursoDisplay}`,
            gl: `Regra personalizada gardada para ${cursoDisplay}`,
          })
    );
    window.setTimeout(() => setSavedFeedback(null), 2600);
  };

  const handleClearCourseOverride = () => {
    updateMasterySettings({
      scope: cursoSeleccionado,
      settings: DEFAULT_MASTERY_SETTINGS,
      clearCourseOverride: true,
    });
    setSettingsVersion((v) => v + 1);
    const cursoDisplay = formatCursoLabel(cursoSeleccionado, locale);
    setSavedFeedback(
      pick({
        es: `Regla de ${cursoDisplay} restaurada a Global`,
        eu: `${cursoDisplay} mailako araua globalera leheneratuta`,
        ca: `Regla de ${cursoDisplay} restaurada a Global`,
        gl: `Regra de ${cursoDisplay} restaurada a Global`,
      })
    );
    window.setTimeout(() => setSavedFeedback(null), 2600);
  };

  const analytics = useMemo(
    () =>
      getCourseTeacherAnalytics(
        cursoSeleccionado,
        availableStudents.map((s) => ({
          id: s.id,
          nombre: `${s.nombre} ${s.apellidos || ''}`.trim(),
          curso: s.curso,
          cursoMisionesAsignado: s.cursoMisionesAsignado,
        })),
        locale
      ),
    [cursoSeleccionado, availableStudents, locale]
  );

  const handleExportGradesCsv = () => {
    const headers = [
      t('teacher.tableStudent'),
      t('common.course'),
      pick({ es: 'Módulo', eu: 'Modulua', ca: 'Mòdul', gl: 'Módulo' }),
      t('teacher.tableMission'),
      t('teacher.tableGrade'),
      t('teacher.tableLevel'),
      pick({ es: '% Aciertos brutos', eu: '% Asmatze gordina', ca: '% Encert brut', gl: '% Acerto bruto' }),
      t('teacher.tableErrors'),
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val ?? '');
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows: string[] = [headers.join(',')];

    analytics.alumnosResumen.forEach((al) => {
      const cells = Object.values(al.calificacionesPorMision).sort((a, b) =>
        a.modulo === b.modulo
          ? a.misionNumero - b.misionNumero
          : a.modulo.localeCompare(b.modulo)
      );

      if (cells.length === 0) {
        rows.push(
          [
            escapeCsv(al.alumnoNombre),
            escapeCsv(formatCursoLabel(al.cursoAsignado, locale)),
            escapeCsv(t('common.noData')),
            escapeCsv('-'),
            escapeCsv('-'),
            escapeCsv('-'),
            escapeCsv('0%'),
            escapeCsv('-'),
          ].join(',')
        );
        return;
      }

      cells.forEach((cell) => {
        const modName = modulesMeta.find((m) => m.id === cell.modulo)?.nombre || cell.modulo;
        const levelInfo = predominantMeta[cell.predominantLevel];
        const errNames =
          cell.erroresDetectados.length > 0
            ? cell.erroresDetectados
                .map((e) => conceptualErrorLabels[e]?.nombre || e)
                .join(' | ')
            : t('common.none');
        rows.push(
          [
            escapeCsv(al.alumnoNombre),
            escapeCsv(formatCursoLabel(al.cursoAsignado, locale)),
            escapeCsv(modName),
            escapeCsv(`M${cell.misionNumero} · ${cell.tituloMision}`),
            escapeCsv(formatNotaCriterial(cell.notaCriterial)),
            escapeCsv(levelInfo.fullLabel),
            escapeCsv(`${cell.aciertosBrutosPct}%`),
            escapeCsv(errNames),
          ].join(',')
        );
      });
    });

    const csvContent = `\uFEFF${rows.join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calificaciones_oculux_math_${cursoSeleccionado.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyObservation = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedObservation(true);
      window.setTimeout(() => setCopiedObservation(false), 2000);
    } catch {
      setCopiedObservation(false);
    }
  };

  return (
    <div className="bg-slate-900/95 border border-indigo-500/40 rounded-3xl p-5 sm:p-6 text-white space-y-6 shadow-xl">
      {/* Cabecera y selector de curso */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center">
            <Compass className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-black font-['Fredoka'] text-white">
              {t('teacher.panelTitle')} ({formatCursoLabel(cursoSeleccionado, locale)})
            </h3>
            <p className="text-xs text-slate-300">
              {pick({
                es: 'Progreso por misión (72 misiones), detección de errores conceptuales y agrupamientos sugeridos',
                eu: 'Misio bakoitzeko aurrerapena (72 misio), errore kontzeptualen detekzioa eta taldekatze iradokizunak',
                ca: 'Progrés per missió (72 missions), detecció d’errors conceptuals i agrupaments suggerits',
                gl: 'Progreso por misión (72 misións), detección de erros conceptuais e agrupamentos suxeridos',
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CURSOS_PRIMARIA.map((c) => {
            const active = cursoSeleccionado === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCursoSeleccionado(c);
                  onCursoChange?.(c);
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-all ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {formatCursoLabel(c, locale)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Configuración de Dominio y Sesiones */}
      <div className="bg-slate-950/85 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <h4 className="text-sm font-black text-white">
                {t('teacher.sessionConfig')}
              </h4>
              <p className="text-[11px] text-slate-400">
                {pick({
                  es: 'Longitud de cada misión (10–20 retos), cola de refuerzo CPA (+3 turnos) y umbral de desbloqueo',
                  eu: 'Misio bakoitzaren luzera (10–20 erronka), CPA indartze-ilara (+3 txanda) eta desblokeo-atalasea',
                  ca: 'Longitud de cada missió (10–20 reptes), cua de reforç CPA (+3 torns) i llindar de desbloqueig',
                  gl: 'Lonxitude de cada misión (10–20 retos), cola de reforzo CPA (+3 quendas) e limiar de desbloqueo',
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-900 border border-slate-700 p-1">
              <button
                type="button"
                onClick={() => setConfigScope('global')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  configScope === 'global'
                    ? 'bg-cyan-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {pick({
                  es: 'Global (Todos los cursos)',
                  eu: 'Globala (Maila guztiak)',
                  ca: 'Global (Tots els cursos)',
                  gl: 'Global (Todos os cursos)',
                })}
              </button>
              <button
                type="button"
                onClick={() => setConfigScope('curso')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  configScope === 'curso'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {formatCursoLabel(cursoSeleccionado, locale)}
              </button>
            </div>

            {configScope === 'curso' && courseOverride && (
              <button
                type="button"
                onClick={handleClearCourseOverride}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer"
                title={pick({
                  es: 'Volver a usar la configuración global para este curso',
                  eu: 'Maila honetarako ezarpen globala berreskuratu',
                  ca: 'Tornar a utilitzar la configuració global per a aquest curs',
                  gl: 'Volver usar a configuración global para este curso',
                })}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  {pick({
                    es: 'Usar Global',
                    eu: 'Globala erabili',
                    ca: 'Usa Global',
                    gl: 'Usar Global',
                  })}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Retos por misión */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-200">
                {t('teacher.retosPerMission')}
              </span>
              <span className="text-xs font-mono tabular-nums font-black text-cyan-300">
                {effectiveSettings.retosPorMision} {t('common.challenges')}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {CHALLENGE_OPTIONS.map((opt) => {
                const active = effectiveSettings.retosPorMision === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleUpdateMastery({ retosPorMision: opt })}
                    className={`py-2 px-2 rounded-xl border text-xs font-mono tabular-nums font-black cursor-pointer transition-all ${
                      active
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-sm'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {opt}
                    {opt === DEFAULT_MASTERY_SETTINGS.retosPorMision && (
                      <span className="block text-[9px] font-sans font-bold opacity-80">
                        {pick({ es: 'Por defecto', eu: 'Lehenetsia', ca: 'Per defecte', gl: 'Por defecto' })}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Precisión mínima para desbloqueo */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-200">
                {t('teacher.minAccuracy')}
              </span>
              <span className="text-xs font-mono tabular-nums font-black text-emerald-300">
                ≥ {effectiveSettings.porcentajeMinimoDesbloqueo}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {MASTERY_PCT_OPTIONS.map((pct) => {
                const active = effectiveSettings.porcentajeMinimoDesbloqueo === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handleUpdateMastery({ porcentajeMinimoDesbloqueo: pct })}
                    className={`py-2 px-2 rounded-xl border text-xs font-mono tabular-nums font-black cursor-pointer transition-all ${
                      active
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 shadow-sm'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {pct}%
                    {pct === DEFAULT_MASTERY_SETTINGS.porcentajeMinimoDesbloqueo && (
                      <span className="block text-[9px] font-sans font-bold opacity-80">
                        {pick({ es: 'Por defecto', eu: 'Lehenetsia', ca: 'Per defecte', gl: 'Por defecto' })}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
          <span>
            {configScope === 'curso' && !courseOverride
              ? pick({
                  es: `Mostrando valores globales heredados para ${formatCursoLabel(cursoSeleccionado, locale)}.`,
                  eu: `${formatCursoLabel(cursoSeleccionado, locale)} mailarako balio globalak erakusten.`,
                  ca: `Mostrant valors globals heretats per a ${formatCursoLabel(cursoSeleccionado, locale)}.`,
                  gl: `Mostrando valores globais herdados para ${formatCursoLabel(cursoSeleccionado, locale)}.`,
                })
              : pick({
                  es: `Regla activa: ${effectiveSettings.retosPorMision} retos · ${effectiveSettings.porcentajeMinimoDesbloqueo}% + 0 errores sin corregir.`,
                  eu: `Arau aktiboa: ${effectiveSettings.retosPorMision} erronka · %${effectiveSettings.porcentajeMinimoDesbloqueo} + zuzendu gabeko 0 errore.`,
                  ca: `Regla activa: ${effectiveSettings.retosPorMision} reptes · ${effectiveSettings.porcentajeMinimoDesbloqueo}% + 0 errors sense corregir.`,
                  gl: `Regra activa: ${effectiveSettings.retosPorMision} retos · ${effectiveSettings.porcentajeMinimoDesbloqueo}% + 0 erros sen corrixir.`,
                })}
          </span>
          {savedFeedback && (
            <span className="text-emerald-300 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {savedFeedback}
            </span>
          )}
        </div>
      </div>

      {/* KPIs de curso */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-[11px] font-bold text-slate-400 block">
            {pick({
              es: 'Misiones del Curso',
              eu: 'Mailako misioak',
              ca: 'Missions del Curs',
              gl: 'Misións do Curso',
            })}
          </span>
          <span className="text-2xl font-black font-mono tabular-nums text-white mt-1 block">
            80 <span className="text-xs font-bold text-slate-400">(8 + 6 × 12)</span>
          </span>
        </div>
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
          <span className="text-[11px] font-bold text-slate-400 block">
            {pick({
              es: 'Partidas Registradas',
              eu: 'Erregistratutako saioak',
              ca: 'Partides Registrades',
              gl: 'Partidas Rexistadas',
            })}
          </span>
          <span className="text-2xl font-black font-mono tabular-nums text-cyan-300 mt-1 block">
            {analytics.totalPartidasRegistradas}
          </span>
        </div>
        <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-4">
          <span className="text-[11px] font-bold text-emerald-300 block">
            {pick({
              es: 'Grupos Autónomos',
              eu: 'Talde autonomoak',
              ca: 'Grups Autònoms',
              gl: 'Grupos Autónomos',
            })}
          </span>
          <span className="text-2xl font-black font-mono tabular-nums text-emerald-200 mt-1 block">
            {analytics.gruposAutonomos.length}
          </span>
        </div>
        <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4">
          <span className="text-[11px] font-bold text-amber-300 block">
            {pick({
              es: 'Grupo Preferente (Apoyo)',
              eu: 'Lehentasunezko taldea (Laguntza)',
              ca: 'Grup Preferent (Suport)',
              gl: 'Grupo Preferente (Apoio)',
            })}
          </span>
          <span className="text-2xl font-black font-mono tabular-nums text-amber-200 mt-1 block">
            {analytics.grupoPreferente.length}
          </span>
        </div>
      </div>

      {/* Alerta automática de bloqueo en Nivel 1 (Andamiaje Alto) */}
      {analytics.alertasBloqueoNivel1.length > 0 && (
        <div className="bg-rose-950/45 border border-rose-400/50 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-black text-rose-200">
              <ShieldAlert className="w-5 h-5 text-rose-300 shrink-0" />
              <span>
                {pick({
                  es: 'Alerta de Bloqueo en Nivel 1 · Intervención Docente Recomendada',
                  eu: '1. mailako blokeo-alerta · Irakaslearen esku-hartzea gomendatua',
                  ca: 'Alerta de Bloqueig al Nivell 1 · Intervenció Docent Recomanada',
                  gl: 'Alerta de Bloqueo no Nivel 1 · Intervención Docente Recomendada',
                })}
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums font-black text-rose-300">
              {analytics.alertasBloqueoNivel1.length}
            </span>
          </div>
          <p className="text-xs text-rose-100/90">
            {pick({
              es: 'Estos alumnos permanecieron en andamiaje alto (Nivel 1) sin alcanzar la consolidación de la misión. Se recomienda integrarlos en el Grupo Preferente con material manipulativo y ficha CPA.',
              eu: 'Ikasle hauek laguntza handian (1. maila) geratu dira misioa finkatu gabe. Material manipulatiboarekin eta CPA fitxarekin Lehentasunezko Taldean sartzea gomendatzen da.',
              ca: 'Aquests alumnes van romandre en bastida alta (Nivell 1) sense assolir la consolidació de la missió. Es recomana integrar-los al Grup Preferent amb material manipulatiu i fitxa CPA.',
              gl: 'Estes alumnos permaneceron en estada alta (Nivel 1) sen acadar a consolidación da misión. Recoméndase integralos no Grupo Preferente con material manipulativo e ficha CPA.',
            })}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {analytics.alertasBloqueoNivel1.map((al) => (
              <div
                key={al.alumnoNombre}
                className="p-3 rounded-xl bg-slate-950/90 border border-rose-500/40 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-black text-white block">{al.alumnoNombre}</span>
                  <span className="text-[11px] text-rose-200">
                    {al.misiones.join(', ')}
                  </span>
                </div>
                <span className="font-mono tabular-nums font-black text-rose-300 shrink-0">
                  N1: {al.porcentajeNivel1}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Matriz de Calificaciones Criteriales Ponderadas por Nivel */}
      <div className="bg-slate-950/85 border border-indigo-500/35 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-black text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
              <span>
                {pick({
                  es: 'Matriz de Calificaciones Criteriales (0–10)',
                  eu: 'Kalifikazio Irizpidedunen Matrizea (0–10)',
                  ca: 'Matriu de Qualificacions Criterials (0–10)',
                  gl: 'Matriz de Cualificacións Criterias (0–10)',
                })}
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">
              {pick({
                es: 'Ponderación automática: N1 (0,65) · N2 pista (0,80) · N2 solo (0,90) · N3 (1,00) · Corrección (50%). Haz clic en cualquier nota para ver el desglose.',
                eu: 'Haztapen automatikoa: N1 (0,65) · N2 pista (0,80) · N2 bakarrik (0,90) · N3 (1,00) · Zuzenketa (%50). Sakatu nota batean banakapena ikusteko.',
                ca: 'Ponderació automàtica: N1 (0,65) · N2 pista (0,80) · N2 sol (0,90) · N3 (1,00) · Correcció (50%). Fes clic a qualsevol nota per veure el desglossament.',
                gl: 'Ponderación automática: N1 (0,65) · N2 pista (0,80) · N2 só (0,90) · N3 (1,00) · Corrección (50%). Fai clic en calquera nota para ver o desglose.',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportGradesCsv}
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t('teacher.exportCsv')}</span>
          </button>
        </div>

        {/* Filtro de módulo */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setMatrixModuleFilter('todos')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer whitespace-nowrap ${
              matrixModuleFilter === 'todos'
                ? 'bg-indigo-600 border-indigo-400 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {t('common.all')}
          </button>
          {modulesMeta.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setMatrixModuleFilter(mod.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer whitespace-nowrap ${
                matrixModuleFilter === mod.id
                  ? 'bg-indigo-600 border-indigo-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {mod.nombreCorto}
            </button>
          ))}
        </div>

        {analytics.alumnosResumen.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            {t('common.noData')}
          </p>
        ) : matrixModuleFilter === 'todos' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-300 border-b border-slate-800 font-bold">
                <tr>
                  <th className="p-2.5">{t('teacher.tableStudent')}</th>
                  <th className="p-2.5 text-right">{t('teacher.tableGrade')}</th>
                  <th className="p-2.5">{t('teacher.tableMission')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {analytics.alumnosResumen.map((al) => {
                  const cells = Object.values(al.calificacionesPorMision).sort(
                    (a, b) => new Date(b.fechaIso).getTime() - new Date(a.fechaIso).getTime()
                  );
                  return (
                    <tr key={al.alumnoKey} className="hover:bg-slate-900/40 align-top">
                      <td className="p-2.5 font-black text-white whitespace-nowrap">
                        <div>{al.alumnoNombre}</div>
                        {al.esAdaptacionCurricular && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-violet-950/70 border border-violet-400/50 text-[10px] font-bold text-violet-200">
                            [{formatCursoLabel(al.cursoAsignado, locale)}]
                          </span>
                        )}
                        {al.activeBoosterLabel && (
                          <span className="inline-block mt-1 ml-1 px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-400/50 text-[10px] font-bold text-amber-200">
                            {pick({
                              es: `Refuerzo activo: ${al.activeBoosterLabel}`,
                              eu: `Indartze aktiboa: ${al.activeBoosterLabel}`,
                              ca: `Reforç actiu: ${al.activeBoosterLabel}`,
                              gl: `Reforzo activo: ${al.activeBoosterLabel}`,
                            })}
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 text-right font-mono tabular-nums font-black whitespace-nowrap">
                        {al.mediaNotaCriterial !== null ? (
                          <span className="text-sm text-cyan-300">
                            {formatNumberLocale(al.mediaNotaCriterial, locale, 1)} / 10
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="p-2.5">
                        {cells.length === 0 ? (
                          <span className="text-slate-500">{t('common.noData')}</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {cells.map((cell) => {
                              const modShort =
                                modulesMeta.find((m) => m.id === cell.modulo)?.nombreCorto ||
                                cell.modulo;
                              const meta = predominantMeta[cell.predominantLevel];
                              const cls =
                                meta.tone === 'emerald'
                                  ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-200 hover:bg-emerald-900/70'
                                  : meta.tone === 'blue'
                                  ? 'bg-sky-950/60 border-sky-400/60 text-sky-200 hover:bg-sky-900/70'
                                  : 'bg-amber-950/60 border-amber-400/60 text-amber-200 hover:bg-amber-900/70';
                              return (
                                <button
                                  key={cell.missionKey}
                                  type="button"
                                  onClick={() => {
                                    setCopiedObservation(false);
                                    setSelectedGradeDetail({ student: al, cell });
                                  }}
                                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono tabular-nums font-black cursor-pointer transition-colors ${cls}`}
                                  title={`${modShort} · ${cell.tituloMision}`}
                                >
                                  <span className="font-sans font-bold opacity-85 mr-1">
                                    {modShort} M{cell.misionNumero}:
                                  </span>
                                  {formatNotaCriterial(cell.notaCriterial)} [{meta.fullLabel}]
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-300 border-b border-slate-800 font-bold">
                <tr>
                  <th className="p-2 min-w-[150px]">{t('teacher.tableStudent')}</th>
                  {Array.from({ length: matrixModuleFilter === 'gimnasio' ? 8 : 12 }).map((_, i) => (
                    <th key={i} className="p-2 text-center font-mono">
                      {matrixModuleFilter === 'gimnasio' ? `E${i + 1}` : `M${i + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {analytics.alumnosResumen.map((al) => (
                  <tr key={al.alumnoKey} className="hover:bg-slate-900/40">
                    <td className="p-2 font-black text-white">
                      <div>{al.alumnoNombre}</div>
                      {al.esAdaptacionCurricular && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-violet-950/70 border border-violet-400/50 text-[10px] font-bold text-violet-200">
                          [{formatCursoLabel(al.cursoAsignado, locale)}]
                        </span>
                      )}
                    </td>
                    {Array.from({ length: matrixModuleFilter === 'gimnasio' ? 8 : 12 }).map((_, idx) => {
                      const mNum = idx + 1;
                      const cell = al.calificacionesPorMision[`${matrixModuleFilter}_${mNum}`];
                      if (!cell) {
                        return (
                          <td key={mNum} className="p-1.5 text-center font-mono text-slate-600">
                            —
                          </td>
                        );
                      }
                      const meta = predominantMeta[cell.predominantLevel];
                      const cls =
                        meta.tone === 'emerald'
                          ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-200'
                          : meta.tone === 'blue'
                          ? 'bg-sky-950/60 border-sky-400/60 text-sky-200'
                          : 'bg-amber-950/60 border-amber-400/60 text-amber-200';
                      return (
                        <td key={mNum} className="p-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setCopiedObservation(false);
                              setSelectedGradeDetail({ student: al, cell });
                            }}
                            className={`w-full px-1.5 py-1 rounded-lg border text-[10px] font-mono tabular-nums font-black cursor-pointer whitespace-nowrap ${cls}`}
                            title={`${formatNotaCriterial(cell.notaCriterial)} [${meta.fullLabel}]`}
                          >
                            {formatNotaCriterial(cell.notaCriterial)} [{meta.fullLabel}]
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tarjeta de desglose rápido al pulsar sobre cualquier nota */}
        {selectedGradeDetail && (() => {
          const { student, cell } = selectedGradeDetail;
          const g = cell.adaptiveGrading;
          const meta = predominantMeta[cell.predominantLevel];
          const modName =
            modulesMeta.find((m) => m.id === cell.modulo)?.nombre || cell.modulo;
          return (
            <div className="bg-slate-900 border border-cyan-400/50 rounded-2xl p-4 space-y-3.5 shadow-lg">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-black text-white">{student.alumnoNombre}</span>
                    {student.esAdaptacionCurricular && (
                      <span className="px-2 py-0.5 rounded bg-violet-950/70 border border-violet-400/50 text-[10px] font-bold text-violet-200">
                        [{formatCursoLabel(student.cursoAsignado, locale)}]
                      </span>
                    )}
                    <span className="text-xs font-mono tabular-nums font-black text-cyan-300">
                      {formatNotaCriterial(cell.notaCriterial)} / 10 [{meta.fullLabel}]
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {modName} · M{cell.misionNumero}: {cell.tituloMision} · {cell.aciertosBrutosPct}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGradeDetail(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  aria-label={t('common.close')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs font-mono tabular-nums">
                <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-2.5">
                  <span className="text-[10px] text-amber-300 font-sans block">
                    {predominantMeta.N1.fullLabel} (0,65)
                  </span>
                  <strong className="text-base text-white">{g.counts.n1Count}</strong>
                </div>
                <div className="bg-slate-950 border border-sky-500/30 rounded-xl p-2.5">
                  <span className="text-[10px] text-sky-300 font-sans block">N2 + CPA (0,80)</span>
                  <strong className="text-base text-white">{g.counts.n2HintCount}</strong>
                </div>
                <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-2.5">
                  <span className="text-[10px] text-cyan-300 font-sans block">
                    {predominantMeta.N2.fullLabel} (0,90)
                  </span>
                  <strong className="text-base text-white">{g.counts.n2SoloCount}</strong>
                </div>
                <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-2.5">
                  <span className="text-[10px] text-emerald-300 font-sans block">
                    {predominantMeta.N3.fullLabel} (1,00)
                  </span>
                  <strong className="text-base text-white">{g.counts.n3Count}</strong>
                </div>
                <div className="bg-slate-950 border border-slate-700 rounded-xl p-2.5">
                  <span className="text-[10px] text-slate-300 font-sans block">
                    {pick({ es: 'Corregidos (50%)', eu: 'Zuzenduak (%50)', ca: 'Corregits (50%)', gl: 'Corrixidos (50%)' })}
                  </span>
                  <strong className="text-base text-amber-300">{g.counts.correctedCount}</strong>
                </div>
                <div className="bg-slate-950 border border-rose-500/30 rounded-xl p-2.5">
                  <span className="text-[10px] text-rose-300 font-sans block">
                    {pick({ es: 'Sin corregir (0)', eu: 'Zuzendu gabe (0)', ca: 'Sense corregir (0)', gl: 'Sen corrixir (0)' })}
                  </span>
                  <strong className="text-base text-rose-300">{g.counts.uncorrectedCount}</strong>
                </div>
              </div>

              {cell.erroresDetectados.length > 0 && (
                <div className="text-xs text-rose-200 bg-rose-950/35 border border-rose-400/30 rounded-xl px-3 py-2">
                  <strong className="text-rose-300">{t('teacher.tableErrors')}:</strong>{' '}
                  {cell.erroresDetectados
                    .map((e) => conceptualErrorLabels[e]?.nombre || e)
                    .join(' · ')}
                </div>
              )}

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-emerald-300">
                    {t('teacher.tableObservation')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyObservation(g.observacionBoletin)}
                    className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedObservation ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t('common.success')}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>
                          {pick({
                            es: 'Copiar al boletín',
                            eu: 'Buletinera kopiatu',
                            ca: 'Copiar al butlletí',
                            gl: 'Copiar ao boletín',
                          })}
                        </span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{g.observacionBoletin}</p>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Desglose Adaptativo (Nivel 1/2/3) y Brújula Inicial por alumno */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-black text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-violet-300" />
            <span>
              {pick({
                es: 'Motor Adaptativo (Nivel 1 / 2 / 3) y Brújula Inicial',
                eu: 'Motor Moldagarria (1 / 2 / 3 mailak) eta Hasierako Iparrorratza',
                ca: 'Motor Adaptatiu (Nivell 1 / 2 / 3) i Brúixola Inicial',
                gl: 'Motor Adaptativo (Nivel 1 / 2 / 3) e Compás Inicial',
              })}
            </span>
          </h4>
          <span className="text-[11px] text-slate-400">
            {formatCursoLabel(cursoSeleccionado, locale)}
          </span>
        </div>

        {analytics.alumnosResumen.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            {t('common.noData')}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-300 border-b border-slate-800 font-bold">
                <tr>
                  <th className="p-2.5">{t('teacher.tableStudent')}</th>
                  <th className="p-2.5">
                    {pick({
                      es: 'Brújula Inicial',
                      eu: 'Hasierako Iparrorratza',
                      ca: 'Brúixola Inicial',
                      gl: 'Compás Inicial',
                    })}
                  </th>
                  <th className="p-2.5 min-w-[210px]">{t('teacher.tableLevel')}</th>
                  <th className="p-2.5 text-right">{t('mastery.fastMasteryBadge')}</th>
                  <th className="p-2.5 text-right">
                    {pick({
                      es: 'Grupo Sugerido',
                      eu: 'Iradokitako taldea',
                      ca: 'Grup Suggerit',
                      gl: 'Grupo Suxerido',
                    })}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {analytics.alumnosResumen.map((al) => {
                  const diag = al.diagnosticResult;
                  const diagMod = diag
                    ? modulesMeta.find((m) => m.id === diag.moduloRecomendado)
                    : undefined;
                  return (
                    <tr key={al.alumnoKey} className="hover:bg-slate-900/50">
                      <td className="p-2.5 font-black text-white">
                        <div>{al.alumnoNombre}</div>
                        {al.esAdaptacionCurricular && (
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-violet-950/70 border border-violet-400/50 text-[10px] font-bold text-violet-200">
                            [{formatCursoLabel(al.cursoAsignado, locale)}]
                          </span>
                        )}
                        {al.activeBoosterLabel && (
                          <span className="block mt-0.5 px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-400/50 text-[10px] font-bold text-amber-200 w-fit">
                            {pick({
                              es: `Refuerzo activo: ${al.activeBoosterLabel}`,
                              eu: `Indartze aktiboa: ${al.activeBoosterLabel}`,
                              ca: `Reforç actiu: ${al.activeBoosterLabel}`,
                              gl: `Reforzo activo: ${al.activeBoosterLabel}`,
                            })}
                          </span>
                        )}
                        {al.alertaBloqueoNivel1 && (
                          <span className="block text-[10px] font-bold text-rose-300">
                            N1: {al.misionesBloqueadasNivel1.join(', ')}
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 font-mono tabular-nums text-slate-300">
                        {diag ? (
                          <div>
                            <span className="font-black text-amber-300">{diag.porcentaje}%</span>
                            <span className="block text-[10px] text-slate-400 font-sans">
                              {diagMod?.nombreCorto || diag.moduloRecomendado} M{diag.misionRecomendada}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-500 font-sans">—</span>
                        )}
                      </td>
                      <td className="p-2.5 space-y-1">
                        <div className="h-2 w-full rounded bg-slate-900 overflow-hidden flex border border-slate-800">
                          <div
                            className="h-full bg-amber-400"
                            style={{ width: `${al.porcentajeNivel1}%` }}
                            title={`N1: ${al.porcentajeNivel1}%`}
                          />
                          <div
                            className="h-full bg-cyan-400"
                            style={{ width: `${al.porcentajeNivel2}%` }}
                            title={`N2: ${al.porcentajeNivel2}%`}
                          />
                          <div
                            className="h-full bg-violet-400"
                            style={{ width: `${al.porcentajeNivel3}%` }}
                            title={`N3: ${al.porcentajeNivel3}%`}
                          />
                        </div>
                        <div className="font-mono tabular-nums text-[10px] text-slate-300 flex items-center gap-2">
                          <span className="text-amber-300">N1 {al.porcentajeNivel1}%</span>
                          <span className="text-cyan-300">N2 {al.porcentajeNivel2}%</span>
                          <span className="text-violet-300">N3 {al.porcentajeNivel3}%</span>
                        </div>
                      </td>
                      <td className="p-2.5 text-right font-mono tabular-nums font-black text-violet-300">
                        {al.fastMasteryCount}
                      </td>
                      <td className="p-2.5 text-right">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-black ${
                            al.grupoSugerido === 'Preferente'
                              ? 'bg-amber-950/60 border-amber-400/50 text-amber-200'
                              : 'bg-emerald-950/60 border-emerald-400/50 text-emerald-200'
                          }`}
                        >
                          {al.grupoSugerido === 'Preferente'
                            ? pick({ es: 'Preferente', eu: 'Lehentasunezkoa', ca: 'Preferent', gl: 'Preferente' })
                            : pick({ es: 'Autónomo', eu: 'Autonomoa', ca: 'Autònom', gl: 'Autónomo' })}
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

      {/* Matriz de progreso por misión (6 módulos x 12 misiones) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>
              {pick({
                es: 'Analítica de Progreso por Misión (M1 a M12)',
                eu: 'Misio bakoitzeko aurrerapenaren analitika (M1–M12)',
                ca: 'Analítica de Progrés per Missió (M1 a M12)',
                gl: 'Analítica de Progreso por Misión (M1 a M12)',
              })}
            </span>
          </h4>
          <span className="text-[11px] text-slate-400">
            {formatCursoLabel(cursoSeleccionado, locale)}
          </span>
        </div>

        <div className="space-y-2.5 overflow-x-auto">
          {modulesMeta.map((mod) => {
            const isGim = mod.id === 'gimnasio';
            const counts = analytics.misionesCompletadasPorModulo[mod.id] || Array(isGim ? 8 : 12).fill(0);
            const prefix = isGim ? 'E' : 'M';
            return (
              <div key={mod.id} className="flex items-center gap-3 min-w-[600px]">
                <div className="w-40 shrink-0 text-xs font-bold text-slate-200 truncate">
                  {mod.nombre}
                </div>
                <div className={`grid gap-1.5 flex-1 ${isGim ? 'grid-cols-8' : 'grid-cols-12'}`}>
                  {counts.map((cnt, idx) => (
                    <div
                      key={idx}
                      title={`${mod.nombre} · ${prefix}${idx + 1}: ${cnt}`}
                      className={`h-8 rounded-lg flex flex-col items-center justify-center text-[10px] font-mono tabular-nums font-black border ${
                        cnt > 0
                          ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                    >
                      <span className="leading-none">{prefix}{idx + 1}</span>
                      <span className="text-[9px] opacity-80">{cnt}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Errores conceptuales frecuentes + Agrupamientos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Errores conceptuales */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
          <h4 className="text-sm font-black text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>{t('teacher.tableErrors')}</span>
          </h4>
          <div className="space-y-2">
            {analytics.erroresFrecuentes.map((err) => {
              const meta = conceptualErrorLabels[err.tipo];
              return (
                <div
                  key={err.tipo}
                  className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-black text-white">{meta.nombre}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{meta.recomendacionDocente}</div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono tabular-nums font-black shrink-0 ${
                      err.cantidad > 0
                        ? 'bg-rose-500/20 border border-rose-400/50 text-rose-200'
                        : 'bg-slate-800 border border-slate-700 text-slate-400'
                    }`}
                  >
                    {err.cantidad}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sugerencia automática de agrupamientos */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-4">
          <h4 className="text-sm font-black text-amber-300 flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>
              {pick({
                es: 'Sugerencia Automática de Agrupamientos',
                eu: 'Taldekatzeen iradokizun automatikoa',
                ca: 'Suggeriment Automàtic d’Agrupaments',
                gl: 'Suxestión Automática de Agrupamentos',
              })}
            </span>
          </h4>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-200 uppercase tracking-wider">
                  {pick({
                    es: 'Grupo Preferente (Mesa Guiada CPA con Docente)',
                    eu: 'Lehentasunezko taldea (CPA mahai gidatua irakaslearekin)',
                    ca: 'Grup Preferent (Taula Guiada CPA amb Docent)',
                    gl: 'Grupo Preferente (Mesa Guiada CPA con Docente)',
                  })}
                </span>
                <span className="text-xs font-mono font-black text-amber-300">
                  {analytics.grupoPreferente.length}
                </span>
              </div>
              {analytics.grupoPreferente.length === 0 ? (
                <p className="text-xs text-slate-300">
                  {t('common.noData')}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {analytics.grupoPreferente.map((al) => (
                    <div
                      key={al.alumnoKey}
                      className="p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/30 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-black text-white block">{al.alumnoNombre}</span>
                        <span className="text-[11px] text-amber-200/90">{al.motivoAgrupamiento}</span>
                      </div>
                      <span className="font-mono font-black text-amber-300 tabular-nums">
                        {al.mediaAciertos}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-200 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {pick({
                      es: 'Grupos Autónomos (Parejas / Cuartetos Copiloto)',
                      eu: 'Talde autonomoak (Bikoteak / Laukote kopilotuak)',
                      ca: 'Grups Autònoms (Parelles / Quartets Copilot)',
                      gl: 'Grupos Autónomos (Parellas / Cuartetos Copiloto)',
                    })}
                  </span>
                </span>
                <span className="text-xs font-mono font-black text-emerald-300">
                  {analytics.gruposAutonomos.length}
                </span>
              </div>
              {analytics.gruposAutonomos.length === 0 ? (
                <p className="text-xs text-slate-300">
                  {t('common.noData')}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {analytics.gruposAutonomos.map((al) => (
                    <div
                      key={al.alumnoKey}
                      className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-black text-white block truncate">{al.alumnoNombre}</span>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {al.misionesCompletadas}/80
                        </span>
                      </div>
                      <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
