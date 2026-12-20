import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Lock,
  LockOpen,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { Usuario } from '../types/assessment';
import { getGimnasioSteps } from '../data/math/gimnasioCatalog';
import {
  getDetectiveMissions,
  getFlashMissions,
  getIdealMissions,
  getMaestroMissions,
  getOidoMissions,
  getSalonMissions,
  normalizeCursoPrimaria,
} from '../data/math';
import type {
  CursoPrimaria,
  MissionAccessModule,
  MissionAvailabilityStatus,
} from '../data/math/types';
import {
  CUSTOM_ACTIVITY_BADGE_LABEL,
  getGradeNumberFromCurso,
  mergeCustomActivitiesIntoDetectiveMissions,
  mergeCustomActivitiesIntoFlashMissions,
  mergeCustomActivitiesIntoGimnasioSteps,
  mergeCustomActivitiesIntoIdealMissions,
  mergeCustomActivitiesIntoMaestroMissions,
  mergeCustomActivitiesIntoOidoMissions,
  mergeCustomActivitiesIntoSalonMissions,
  useCustomActivities,
} from '../utils/curriculumOverlayHelper';
import {
  datetimeLocalToIso,
  getMissionAvailability,
  getWeekWindowIso,
  isoToDatetimeLocal,
  saveMissionAccessRulesBatch,
  useMissionAccess,
  type MissionAccessRuleInput,
} from '../utils/missionAccessHelper';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { useTranslation } from '../i18n/I18nContext';
import { formatCursoLabel } from '../i18n/mathGlossary';

interface MissionAccessControlPanelProps {
  currentUser: Usuario;
  initialCurso?: string;
}

interface ListedMission {
  missionId: string;
  badge: string;
  title: string;
  isCustom?: boolean;
}

const MODULE_OPTIONS: { id: MissionAccessModule; label: string }[] = [
  { id: 'gimnasio', label: 'Gimnasio (Misión 0)' },
  { id: 'maestro', label: 'Maestro y Problemas' },
  { id: 'flash', label: 'Flash Numérico' },
  { id: 'salon', label: 'Salón de Juegos' },
  { id: 'manipulativos', label: 'Detective / Manipulativos' },
  { id: 'oido_maestro', label: 'Oído Maestro' },
  { id: 'final_mission', label: 'Misión Final' },
];

const CURSOS = [
  '1º Primaria',
  '2º Primaria',
  '3º Primaria',
  '4º Primaria',
  '5º Primaria',
  '6º Primaria',
];

function StatusBadge({ status }: { status: MissionAvailabilityStatus }) {
  if (status === 'open') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Abierta ahora
      </span>
    );
  }
  if (status === 'scheduled') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 whitespace-nowrap">
        <CalendarClock className="w-3 h-3" />
        Programada
      </span>
    );
  }
  if (status === 'expired') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap">
        <CalendarClock className="w-3 h-3" />
        Finalizada
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-500/15 text-slate-600 dark:text-slate-300 border border-slate-500/30 whitespace-nowrap">
      <Lock className="w-3 h-3" />
      Cerrada
    </span>
  );
}

export const MissionAccessControlPanel: React.FC<MissionAccessControlPanelProps> = ({
  currentUser,
  initialCurso,
}) => {
  const { locale } = useTranslation();
  const [curso, setCurso] = useState<CursoPrimaria>(
    normalizeCursoPrimaria(initialCurso || currentUser.curso || '3º Primaria')
  );
  const [moduleKey, setModuleKey] = useState<MissionAccessModule>('gimnasio');
  const [scopeToClass, setScopeToClass] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const gradeNum = getGradeNumberFromCurso(curso) as 1 | 2 | 3 | 4 | 5 | 6;
  const activeClassId = scopeToClass && currentUser.aulaId ? currentUser.aulaId : undefined;

  const { customActivities } = useCustomActivities(undefined, gradeNum, false);
  const { getRule, refresh } = useMissionAccess({
    classId: activeClassId,
    grade: gradeNum,
  });

  const missions: ListedMission[] = useMemo(() => {
    const mergeOpts = { currentLang: locale, includeAllLanguages: true };
    switch (moduleKey) {
      case 'gimnasio': {
        const steps = mergeCustomActivitiesIntoGimnasioSteps(
          getGimnasioSteps(curso, locale),
          curso,
          customActivities,
          mergeOpts
        );
        return steps.map((st) => ({
          missionId: st.id,
          badge: `N${st.escalon}`,
          title: st.titulo,
          isCustom: Boolean(st.isCustomMission),
        }));
      }
      case 'maestro': {
        const maestro = mergeCustomActivitiesIntoMaestroMissions(
          getMaestroMissions(curso, locale),
          curso,
          customActivities,
          mergeOpts
        );
        const ideal = mergeCustomActivitiesIntoIdealMissions(
          getIdealMissions(curso, locale),
          curso,
          customActivities,
          mergeOpts
        );
        return [
          ...maestro.map((m) => ({
            missionId: m.id,
            badge: `M${m.numero}`,
            title: m.titulo,
            isCustom: Boolean(m.isCustomActivity),
          })),
          ...ideal.map((m) => ({
            missionId: m.id,
            badge: `P${m.numero}`,
            title: m.titulo,
            isCustom: Boolean(m.isCustomActivity),
          })),
        ];
      }
      case 'flash': {
        const list = mergeCustomActivitiesIntoFlashMissions(
          getFlashMissions(curso, locale),
          curso,
          customActivities,
          mergeOpts
        );
        return list.map((m) => ({
          missionId: m.id,
          badge: `F${m.numero}`,
          title: m.titulo,
          isCustom: Boolean(m.isCustomActivity),
        }));
      }
      case 'salon': {
        const list = mergeCustomActivitiesIntoSalonMissions(
          getSalonMissions(curso, locale),
          curso,
          customActivities,
          mergeOpts
        );
        return list.map((m) => ({
          missionId: m.id,
          badge: `S${m.numero}`,
          title: m.titulo,
          isCustom: Boolean(m.isCustomActivity),
        }));
      }
      case 'manipulativos': {
        const list = mergeCustomActivitiesIntoDetectiveMissions(
          getDetectiveMissions(curso, locale),
          curso,
          customActivities,
          mergeOpts
        );
        return list.map((m) => ({
          missionId: m.id,
          badge: `D${m.numero}`,
          title: m.titulo,
          isCustom: Boolean(m.isCustomActivity),
        }));
      }
      case 'oido_maestro': {
        const list = mergeCustomActivitiesIntoOidoMissions(
          getOidoMissions(curso, locale),
          curso,
          customActivities,
          mergeOpts
        );
        return list.map((m) => ({
          missionId: m.id,
          badge: `O${m.numero}`,
          title: m.titulo,
          isCustom: Boolean(m.isCustomActivity),
        }));
      }
      case 'final_mission':
      default:
        return [
          {
            missionId: `final_${gradeNum}`,
            badge: 'MF',
            title: `Misión Final de ${formatCursoLabel(curso, locale)}`,
          },
        ];
    }
  }, [moduleKey, curso, locale, gradeNum, customActivities]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 3500);
  };

  const applySave = async (inputs: MissionAccessRuleInput[], msg: string) => {
    setSaving(true);
    try {
      const { persistedRemote } = await saveMissionAccessRulesBatch(inputs, currentUser.id);
      await refresh();
      gameAudio.playSuccess();
      showNotice(persistedRemote ? msg : `${msg} (guardado en caché local).`);
    } finally {
      setSaving(false);
    }
  };

  const buildRuleInput = (
    missionId: string,
    override: Partial<Pick<MissionAccessRuleInput, 'isOpen' | 'openFrom' | 'openUntil'>>
  ): MissionAccessRuleInput => {
    const existing = getRule(moduleKey, missionId);
    return {
      classId: activeClassId,
      grade: gradeNum,
      module: moduleKey,
      missionId,
      isOpen: override.isOpen !== undefined ? override.isOpen : existing?.isOpen ?? true,
      openFrom: 'openFrom' in override ? override.openFrom : existing?.openFrom,
      openUntil: 'openUntil' in override ? override.openUntil : existing?.openUntil,
    };
  };

  const handleBulkToggle = async (openAll: boolean) => {
    const batch = missions.map((m) => buildRuleInput(m.missionId, { isOpen: openAll }));
    await applySave(
      batch,
      openAll
        ? `Todas las misiones (${missions.length}) abiertas.`
        : `Todas las misiones (${missions.length}) cerradas.`
    );
  };

  return (
    <div className="space-y-4">
      {/* Filtros y acciones masivas */}
      <div
        className="oculux-cycle-card p-4 sm:p-5 space-y-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-card)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <CalendarClock className="w-5 h-5" style={{ color: 'var(--primary)' }} />
              Control de Misiones
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Abre, cierra o programa las fechas de cada misión. En modo Profe siempre podrás probarlas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving || missions.length === 0}
              onClick={() => handleBulkToggle(true)}
              className="oculux-cycle-btn px-3.5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
                color: 'var(--text-main)',
                borderColor: 'color-mix(in srgb, var(--secondary) 40%, transparent)',
              }}
            >
              <LockOpen className="w-3.5 h-3.5" style={{ color: 'var(--secondary)' }} />
              Abrir todas
            </button>
            <button
              type="button"
              disabled={saving || missions.length === 0}
              onClick={() => handleBulkToggle(false)}
              className="oculux-cycle-btn px-3.5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-main)',
                borderColor: 'var(--border-card)',
              }}
            >
              <Lock className="w-3.5 h-3.5" />
              Cerrar todas
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Curso</label>
            <select
              value={curso}
              onChange={(e) => setCurso(normalizeCursoPrimaria(e.target.value))}
              className="w-full h-10 px-3 rounded-xl text-sm font-semibold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-card)',
              }}
            >
              {CURSOS.map((c) => (
                <option key={c} value={c}>
                  {formatCursoLabel(c, locale)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Módulo</label>
            <select
              value={moduleKey}
              onChange={(e) => setModuleKey(e.target.value as MissionAccessModule)}
              className="w-full h-10 px-3 rounded-xl text-sm font-semibold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-card)',
              }}
            >
              {MODULE_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Ámbito</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setScopeToClass(false)}
                className="h-10 rounded-xl text-xs font-bold cursor-pointer transition"
                style={
                  !scopeToClass
                    ? { backgroundColor: 'var(--primary)', color: '#FFFFFF' }
                    : {
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }
                }
              >
                Todo {gradeNum}.º
              </button>
              <button
                type="button"
                disabled={!currentUser.aulaId}
                onClick={() => setScopeToClass(true)}
                className="h-10 rounded-xl text-xs font-bold cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed"
                style={
                  scopeToClass
                    ? { backgroundColor: 'var(--primary)', color: '#FFFFFF' }
                    : {
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }
                }
                title={currentUser.aulaId ? `Clase ${currentUser.aulaId}` : 'Sin aula asignada'}
              >
                Mi clase
              </button>
            </div>
          </div>
        </div>

        {notice && (
          <div
            className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--secondary) 14%, transparent)',
              color: 'var(--text-main)',
              border: '1px solid color-mix(in srgb, var(--secondary) 38%, transparent)',
            }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--secondary)' }} />
            <span>{notice}</span>
          </div>
        )}
      </div>

      {/* Lista de misiones */}
      <div className="space-y-2.5">
        {missions.map((m) => {
          const rule = getRule(moduleKey, m.missionId);
          const status = getMissionAvailability(rule);
          const isOpen = rule?.isOpen ?? true;

          return (
            <div
              key={m.missionId}
              className="oculux-cycle-card p-3.5 sm:p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-card)',
                borderRadius: 'var(--radius-card)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    className="px-2 py-0.5 rounded-md text-xs font-mono font-black shrink-0"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--primary) 13%, transparent)',
                      color: 'var(--primary)',
                    }}
                  >
                    {m.badge}
                  </span>
                  <span className="text-sm font-extrabold truncate">{m.title}</span>
                  {m.isCustom && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                        color: 'var(--primary)',
                      }}
                    >
                      <Sparkles className="w-3 h-3" />
                      {CUSTOM_ACTIVITY_BADGE_LABEL}
                    </span>
                  )}
                  <StatusBadge status={status} />
                </div>

                {/* Interruptor manual Abierta / Cerrada */}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    applySave(
                      [buildRuleInput(m.missionId, { isOpen: !isOpen })],
                      !isOpen ? `«${m.title}» abierta.` : `«${m.title}» cerrada.`
                    )
                  }
                  className="oculux-cycle-btn px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                  style={
                    isOpen
                      ? {
                          backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
                          color: 'var(--text-main)',
                          borderColor: 'color-mix(in srgb, var(--secondary) 42%, transparent)',
                        }
                      : {
                          backgroundColor: 'rgba(100, 116, 139, 0.16)',
                          color: 'var(--text-main)',
                          borderColor: 'rgba(100, 116, 139, 0.4)',
                        }
                  }
                >
                  {isOpen ? (
                    <>
                      <LockOpen className="w-3.5 h-3.5" style={{ color: 'var(--secondary)' }} />
                      Abierta
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Cerrada
                    </>
                  )}
                </button>
              </div>

              {/* Fechas + atajos semanales */}
              <div className="flex flex-wrap items-end gap-2.5">
                <div className="min-w-[175px] flex-1">
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    Abrir desde
                  </label>
                  <input
                    type="datetime-local"
                    disabled={saving}
                    value={isoToDatetimeLocal(rule?.openFrom)}
                    onChange={(e) => {
                      const nextFrom = datetimeLocalToIso(e.target.value);
                      applySave(
                        [buildRuleInput(m.missionId, { openFrom: nextFrom })],
                        'Fecha de apertura actualizada.'
                      );
                    }}
                    className="w-full h-9 px-2.5 rounded-lg text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-card)',
                    }}
                  />
                </div>

                <div className="min-w-[175px] flex-1">
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    Cerrar el
                  </label>
                  <input
                    type="datetime-local"
                    disabled={saving}
                    value={isoToDatetimeLocal(rule?.openUntil)}
                    onChange={(e) => {
                      const nextUntil = datetimeLocalToIso(e.target.value);
                      applySave(
                        [buildRuleInput(m.missionId, { openUntil: nextUntil })],
                        'Fecha de cierre actualizada.'
                      );
                    }}
                    className="w-full h-9 px-2.5 rounded-lg text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-card)',
                    }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      const win = getWeekWindowIso(0);
                      applySave(
                        [buildRuleInput(m.missionId, { isOpen: true, ...win })],
                        `«${m.title}» programada para esta semana.`
                      );
                    }}
                    className="h-9 px-2.5 rounded-lg text-[11px] font-bold cursor-pointer transition"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                      color: 'var(--primary)',
                    }}
                  >
                    Esta semana
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      const win = getWeekWindowIso(1);
                      applySave(
                        [buildRuleInput(m.missionId, { isOpen: true, ...win })],
                        `«${m.title}» programada para la próxima semana.`
                      );
                    }}
                    className="h-9 px-2.5 rounded-lg text-[11px] font-bold cursor-pointer transition"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                      color: 'var(--primary)',
                    }}
                  >
                    Próxima semana
                  </button>
                  {(rule?.openFrom || rule?.openUntil) && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        applySave(
                          [buildRuleInput(m.missionId, { openFrom: undefined, openUntil: undefined })],
                          'Fechas eliminadas.'
                        )
                      }
                      className="h-9 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-muted)',
                        border: '1px solid var(--border-card)',
                      }}
                    >
                      <RotateCcw className="w-3 h-3" />
                      Limpiar fechas
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
