import { GradoSemaforo, RolUsuario, Usuario } from '../types/assessment';

export interface AlumnoFilaSafe {
  id: string;
  nombre: string;
  calificaciones: Record<string, GradoSemaforo[]>;
}

const VALID_GRADES = new Set<GradoSemaforo>(['Rojo', 'Naranja', 'Amarillo', 'Verde', null]);

/**
 * Genera un alias y código de jugador completamente anónimo (cumplimiento RGPD-K / COPPA).
 * Nunca incluye nombre real, apellidos, correo ni edad exacta.
 */
export function getAnonymousPlayerAlias(user?: Partial<Usuario> | null): {
  alias: string;
  playerCode: string;
} {
  const rawSeed = user?.id || user?.curso || 'explorador';
  let hash = 0;
  for (let i = 0; i < rawSeed.length; i++) {
    hash = (hash * 31 + rawSeed.charCodeAt(i)) >>> 0;
  }
  const num = (hash % 900) + 100;
  const mascotas = ['Lince', 'Búho', 'Colibrí', 'Delfín', 'Zorro', 'Estrella', 'Cometa', 'Fénix'];
  const mascota = mascotas[hash % mascotas.length];
  return {
    alias: `${mascota} #${num}`,
    playerCode: `EXP-${num}`,
  };
}

/**
 * Valida y acota cualquier puntuación numérica dentro de un rango seguro.
 */
export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

/**
 * Convierte un grado semafórico en su puntuación numérica orientativa (1-10).
 */
export function gradoSemaforoToScore(grado: GradoSemaforo): number {
  switch (grado) {
    case 'Verde':
      return 9.5;
    case 'Amarillo':
      return 7.5;
    case 'Naranja':
      return 5.5;
    case 'Rojo':
      return 3.5;
    default:
      return 0;
  }
}

/**
 * Calcula un grado semafórico válido a partir de un porcentaje (0-100).
 */
export function porcentajeToGradoSemaforo(pct: number): Exclude<GradoSemaforo, null> {
  const safe = clampInt(pct, 0, 100, 0);
  if (safe >= 85) return 'Verde';
  if (safe >= 65) return 'Amarillo';
  if (safe >= 45) return 'Naranja';
  return 'Rojo';
}

/**
 * Lee y valida misiones completadas desde localStorage evitando arrays corruptos.
 */
export function safeReadCompletedMissions(targetPupilId: string, curso: string): number[] {
  try {
    const rawArr = localStorage.getItem(`oculux_completadas_arr_${targetPupilId}_${curso}`);
    if (rawArr) {
      const parsed = JSON.parse(rawArr);
      if (Array.isArray(parsed)) {
        const clean = Array.from(
          new Set(
            parsed
              .map((n) => Number(n))
              .filter((n) => Number.isInteger(n) && n >= 1 && n <= 100)
          )
        ).sort((a, b) => a - b);
        return clean;
      }
    }
    const legacy = localStorage.getItem(`oculux_superadas_${targetPupilId}_${curso}`);
    if (legacy) {
      const n = clampInt(legacy, 1, 46, 1);
      if (n > 1) return Array.from({ length: n - 1 }, (_, i) => i + 1);
    }
  } catch {
    // Recuperación silenciosa ante JSON corrupto
  }
  return [];
}

/**
 * Guarda misiones completadas de forma íntegra y validada.
 */
export function safeSaveCompletedMissions(
  targetPupilId: string,
  curso: string,
  niveles: number[]
): number[] {
  const clean = Array.from(
    new Set(
      niveles
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 100)
    )
  ).sort((a, b) => a - b);
  try {
    localStorage.setItem(`oculux_completadas_arr_${targetPupilId}_${curso}`, JSON.stringify(clean));
  } catch {
    // Ignorar error de cuota sin bloquear juego
  }
  return clean;
}

/**
 * Lee y valida el cuaderno de alumnos desde localStorage evitando estados corruptos al recargar.
 */
export function safeReadGradebookAlumnos(fallback: AlumnoFilaSafe[]): AlumnoFilaSafe[] {
  try {
    const raw = localStorage.getItem('oculux_alumnos') || localStorage.getItem('lectolomloe_alumnos');
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;

    const sanitized: AlumnoFilaSafe[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `alum_${sanitized.length + 1}`;
      const nombre = typeof item.nombre === 'string' && item.nombre.trim() ? item.nombre.trim() : '';
      if (!nombre) continue;

      const califs: Record<string, GradoSemaforo[]> = {};
      if (item.calificaciones && typeof item.calificaciones === 'object') {
        for (const [compId, tuple] of Object.entries(item.calificaciones)) {
          if (Array.isArray(tuple)) {
            const len = Math.max(3, tuple.length);
            const arr: GradoSemaforo[] = [];
            for (let i = 0; i < len; i++) {
              arr.push(VALID_GRADES.has(tuple[i] as GradoSemaforo) ? (tuple[i] as GradoSemaforo) : null);
            }
            califs[compId] = arr;
          }
        }
      }
      sanitized.push({ id, nombre, calificaciones: califs });
    }
    return sanitized.length > 0 ? sanitized : fallback;
  } catch {
    return fallback;
  }
}

export function isTeacherOrAdminRole(rol?: RolUsuario | string): boolean {
  if (!rol) return false;
  return ['profesor', 'coordinador_etapa', 'responsable_institucion', 'super_admin', 'superadmin'].includes(
    rol.toLowerCase()
  );
}

export function isTranslatorRole(rol?: RolUsuario | string): boolean {
  if (!rol) return false;
  return rol.toLowerCase() === 'translator';
}

/**
 * Código PIN docente por defecto para proteger el acceso a datos pedagógicos,
 * rúbricas y exportaciones cuando un dispositivo se comparte con alumnado.
 */
export const DEFAULT_TEACHER_GATE_PIN = '2026';

export function verifyTeacherPin(inputPin: string, user?: Usuario | null): boolean {
  const clean = (inputPin || '').trim();
  if (!clean) return false;
  if (user?.codigoPin && clean === user.codigoPin.trim()) return true;
  return clean === DEFAULT_TEACHER_GATE_PIN;
}
