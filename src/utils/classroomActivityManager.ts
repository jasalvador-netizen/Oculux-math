// Gestor de Configuración de Aulas y Desbloqueo de Actividades
// Permite al profesor configurar de forma independiente qué actividades están abiertas
// para cada clase (ej. 2ºA vs 2ºB), conmutar entre Modo Adaptativo vs Manual, y registrar fallos.

export interface ClassroomActivityConfig {
  modo: 'adaptativo' | 'manual';
  modoDesbloqueo?: 'adaptativo' | 'manual';
  misionesDesbloqueadas: number[];
}

import { getOculuxAuthHeaders } from './authHeaders';

const DEFAULT_CONFIG: ClassroomActivityConfig = {
  modo: 'adaptativo',
  modoDesbloqueo: 'adaptativo',
  misionesDesbloqueadas: [1],
};

export function getLocalClassroomConfig(aulaId: string, modulo: string): ClassroomActivityConfig {
  if (!aulaId) return { ...DEFAULT_CONFIG };
  try {
    const raw = localStorage.getItem(`oculux_aula_cfg_${aulaId}_${modulo}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const m: 'adaptativo' | 'manual' =
          parsed.modo === 'manual' || parsed.modoDesbloqueo === 'manual' ? 'manual' : 'adaptativo';
        const misiones = Array.isArray(parsed.misionesDesbloqueadas) && parsed.misionesDesbloqueadas.length > 0
          ? parsed.misionesDesbloqueadas
          : [1];
        return {
          modo: m,
          modoDesbloqueo: m,
          misionesDesbloqueadas: misiones,
        };
      }
    }
  } catch {}
  return { ...DEFAULT_CONFIG };
}

export function saveLocalClassroomConfig(
  aulaId: string,
  modulo: string,
  config: ClassroomActivityConfig
): void {
  if (!aulaId) return;
  const modoNormalizado: 'adaptativo' | 'manual' =
    config.modo === 'manual' || config.modoDesbloqueo === 'manual' ? 'manual' : 'adaptativo';
  const misiones = Array.isArray(config.misionesDesbloqueadas) && config.misionesDesbloqueadas.length > 0
    ? config.misionesDesbloqueadas
    : [1];

  const payload: ClassroomActivityConfig = {
    modo: modoNormalizado,
    modoDesbloqueo: modoNormalizado,
    misionesDesbloqueadas: misiones,
  };

  try {
    localStorage.setItem(`oculux_aula_cfg_${aulaId}_${modulo}`, JSON.stringify(payload));
    // Emitir evento global en tiempo real para sincronizar todas las vistas montadas
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('oculux_classroom_config_changed', {
          detail: { aulaId, modulo, config: payload },
        })
      );
    }
  } catch {}

  // Sincronizar en segundo plano con el backend
  fetch(`/api/classrooms/${aulaId}/activity-settings`, {
    method: 'PUT',
    headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      modulo,
      modo: payload.modo,
      misionesDesbloqueadas: payload.misionesDesbloqueadas,
    }),
  }).catch(() => {});
}

export async function fetchClassroomConfig(
  aulaId: string,
  modulo: string
): Promise<ClassroomActivityConfig> {
  const local = getLocalClassroomConfig(aulaId, modulo);
  if (!aulaId) return local;
  try {
    const res = await fetch(`/api/classrooms/${aulaId}/activity-settings?modulo=${modulo}`, {
      headers: getOculuxAuthHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.settings) {
        const modo: 'adaptativo' | 'manual' =
          data.settings.modo === 'manual' || data.settings.modoDesbloqueo === 'manual' ? 'manual' : 'adaptativo';
        const normalized: ClassroomActivityConfig = {
          modo,
          modoDesbloqueo: modo,
          misionesDesbloqueadas: Array.isArray(data.settings.misionesDesbloqueadas) && data.settings.misionesDesbloqueadas.length > 0
            ? data.settings.misionesDesbloqueadas
            : [1],
        };
        try {
          localStorage.setItem(`oculux_aula_cfg_${aulaId}_${modulo}`, JSON.stringify(normalized));
        } catch {}
        return normalized;
      }
    }
  } catch {}
  return local;
}

export function subscribeToClassroomConfig(
  aulaId: string,
  modulo: string,
  callback: (config: ClassroomActivityConfig) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: any) => {
    if (e.detail?.aulaId === aulaId && (!modulo || e.detail?.modulo === modulo)) {
      callback(e.detail.config);
    }
  };
  window.addEventListener('oculux_classroom_config_changed', handler);
  return () => window.removeEventListener('oculux_classroom_config_changed', handler);
}

/**
 * Determina si una actividad concreta está desbloqueada para un alumno
 * según el aula y el modo (adaptativo vs manual).
 *
 * En Modo Manual: Solo están abiertas las misiones que el docente ha añadido a misionesDesbloqueadas.
 * En Modo Adaptativo: Están abiertas la misión 1, las que el alumno ya superó,
 * la siguiente en orden secuencial (fronteraSecuencial) Y las que el docente haya habilitado extra.
 */
export function isActivityUnlockedForStudent(params: {
  activityLevel: number;
  config: ClassroomActivityConfig;
  studentCompletedLevels: number[];
  fronteraSecuencial: number;
  isTeacher?: boolean;
  supervisionOverride?: boolean;
}): boolean {
  const {
    activityLevel,
    config,
    studentCompletedLevels = [],
    fronteraSecuencial = 1,
    supervisionOverride = false,
  } = params;

  // Si expresamente se activa la previsualización/supervisión total del docente
  if (supervisionOverride) return true;

  const modo: 'adaptativo' | 'manual' =
    config?.modo === 'manual' || config?.modoDesbloqueo === 'manual' ? 'manual' : 'adaptativo';
  const misionesHabilitadas =
    Array.isArray(config?.misionesDesbloqueadas) && config.misionesDesbloqueadas.length > 0
      ? config.misionesDesbloqueadas
      : [1];

  if (modo === 'manual') {
    // MODO MANUAL: El docente decide expresamente qué misiones están abiertas para la clase
    return misionesHabilitadas.includes(activityLevel);
  }

  // MODO ADAPTATIVO:
  // El alumno progresa por mérito: nivel 1 inicial, niveles superados o la frontera secuencial inmediata.
  // Además, se respetan las misiones adicionales que el profesor haya habilitado para su clase.
  const frontera = Math.max(1, fronteraSecuencial || 1);
  return (
    activityLevel === 1 ||
    activityLevel <= frontera ||
    studentCompletedLevels.includes(activityLevel) ||
    misionesHabilitadas.includes(activityLevel)
  );
}
