import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { Usuario, TipoHabilidadEleva } from '../types/assessment';
import { getOculuxAuthHeaders } from './authHeaders';

export enum FirestoreOperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: FirestoreOperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: FirestoreOperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface ElevaSessionMetricsInput {
  alumnoId: string;
  alumnoAlias: string;
  colegioId?: string;
  aulaId?: string;
  curso: string;
  habilidadEleva: TipoHabilidadEleva;
  actividadId: string;
  tituloActividad: string;
  pcpm: number;
  precisionLectura: number;
  scoreFinal: number;
  tiempoSegundos: number;
  palabrasCapturadas: string[];
  totalFallos?: number;
  observaciones?: string;
}

export interface ClampedElevaMetrics {
  pcpm: number;
  precisionLectura: number;
  scoreFinal: number;
  calificacionCurricular: 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';
}

/**
 * Normaliza y acota las métricas de lectura dentro de los límites anti-cheat
 * exigidos por las reglas de seguridad de Firestore:
 * - pcpm: [10, 220]
 * - precisionLectura: [0, 100]
 * - scoreFinal: [0, 5000]
 */
export function clampElevaAntiCheatMetrics(
  rawPcpm: number,
  rawPrecision: number,
  rawScore: number
): ClampedElevaMetrics {
  const pcpm = Math.max(10, Math.min(220, Math.round(Number.isFinite(rawPcpm) ? rawPcpm : 65)));
  const precisionLectura = Math.max(
    0,
    Math.min(100, Math.round(Number.isFinite(rawPrecision) ? rawPrecision : 85))
  );
  const scoreFinal = Math.max(
    0,
    Math.min(5000, Math.round(Number.isFinite(rawScore) ? rawScore : 100))
  );

  const calificacionCurricular =
    precisionLectura >= 85 ? 'Verde' : precisionLectura >= 65 ? 'Amarillo' : precisionLectura >= 45 ? 'Naranja' : 'Rojo';

  return {
    pcpm,
    precisionLectura,
    scoreFinal,
    calificacionCurricular,
  };
}

/**
 * Devuelve únicamente el alias o nombre de pila del alumno para proteger su privacidad (RGPD-K / COPPA).
 */
export function getPublicStudentAlias(user?: Partial<Usuario> | null): string {
  if (!user) return 'Explorador';
  const nombrePila = (user.nombre || 'Explorador').trim().split(/\s+/)[0];
  return nombrePila || 'Explorador';
}

/**
 * Persiste el progreso de Radar Léxico / Alquimia Léxica en Firestore (si hay sesión Firebase Auth)
 * y de forma sincronizada en la API local del aula (`/api/progress`), sin almacenar audio crudo.
 */
export async function persistElevaOralSession(
  input: ElevaSessionMetricsInput
): Promise<{ savedToFirestore: boolean; savedToLocalApi: boolean; clamped: ClampedElevaMetrics }> {
  const clamped = clampElevaAntiCheatMetrics(
    input.pcpm,
    input.precisionLectura,
    input.scoreFinal
  );

  const safePalabras = input.palabrasCapturadas
    .slice(0, 25)
    .map((w) => String(w).trim().slice(0, 40))
    .filter(Boolean);

  const safeIdSuffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const progressDocId = `eleva_${safeIdSuffix}`.slice(0, 120);

  let savedToFirestore = false;
  let savedToLocalApi = false;

  // 1. Persistencia en Firestore si el usuario tiene sesión autenticada en Firebase Auth
  const fbUser = auth.currentUser;
  if (fbUser && fbUser.uid) {
    const path = `progress/${progressDocId}`;
    const courseNum = Math.max(1, Math.min(6, parseInt(String(input.curso || '3'), 10) || 3));
    const maxPcpmForCourse = 80 + courseNum * 25;
    try {
      const firestorePayload = {
        alumnoId: fbUser.uid,
        alumnoNombre: String(input.alumnoAlias || 'Explorador').trim().slice(0, 80) || 'Explorador',
        colegioId: String(input.colegioId || 'col_1').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'col_1',
        aulaId: String(input.aulaId || 'aula_1').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'aula_1',
        curso: String(input.curso || '3º Primaria').slice(0, 40),
        course: courseNum,
        tipoSesion: 'eleva',
        habilidadEleva: input.habilidadEleva,
        actividadId: String(input.actividadId || 'eleva_act').slice(0, 80) || 'eleva_act',
        tituloActividad: String(input.tituloActividad || 'Sesión ELEVA').slice(0, 160) || 'Sesión ELEVA',
        pcpm: Math.max(10, Math.min(maxPcpmForCourse, clamped.pcpm)),
        precisionLectura: clamped.precisionLectura,
        scoreFinal: clamped.scoreFinal,
        tiempoEntrenadoSegundos: Math.max(1, Math.min(3600, Math.round(input.tiempoSegundos || 5))),
        palabrasCapturadas: safePalabras,
        calificacionCurricular: clamped.calificacionCurricular,
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'progress', progressDocId), firestorePayload);
      savedToFirestore = true;
    } catch (err) {
      // Diagnóstico obligatorio según el estándar de reglas Firestore si ocurre error de permisos
      try {
        handleFirestoreError(err, FirestoreOperationType.CREATE, path);
      } catch (loggedErr) {
        console.warn('No se pudo persistir en Firestore (continuando con sincronización local):', loggedErr);
      }
    }
  }

  // 2. Sincronización con el backend local del aula (Express / JSON)
  try {
    const res = await fetch('/api/progress', {
      method: 'POST',
      headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        alumnoId: input.alumnoId,
        alumnoNombre: input.alumnoAlias,
        colegioId: input.colegioId || 'col_1',
        aulaId: input.aulaId || 'aula_1',
        curso: input.curso,
        tipoSesion: 'eleva',
        habilidadEleva: input.habilidadEleva,
        tituloActividad: input.tituloActividad,
        pcpm: clamped.pcpm,
        precisionLectura: clamped.precisionLectura,
        puntuacionComprension: clamped.precisionLectura,
        tiempoEntrenadoSegundos: Math.max(5, Math.min(3600, Math.round(input.tiempoSegundos))),
        tiempoLecturaActivaSegundos: Math.max(5, Math.min(3600, Math.round(input.tiempoSegundos))),
        totalFallos: input.totalFallos || 0,
        scoreFinal: clamped.scoreFinal,
        calificacionCurricular: clamped.calificacionCurricular,
        observaciones:
          input.observaciones ||
          `Lectura oral ELEVA (${input.habilidadEleva}). Palabras detectadas: ${safePalabras.join(', ')}.`,
      }),
    });
    if (res.ok) {
      savedToLocalApi = true;
    }
  } catch {
    // Silenciar errores de red si estamos offline
  }

  return { savedToFirestore, savedToLocalApi, clamped };
}
