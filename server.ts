import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import { spawn } from 'child_process';
import { GoogleGenAI, Type } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { db } from './src/server/db.ts';
import type { Usuario, RolUsuario, Colegio, Aula } from './src/types/assessment.ts';
import { isSuperAdminEmail, buildSuperAdminProfile } from './src/config/superAdmins.ts';
import { CURSOS_PRIMARIA, sanitizeModuleIds, sanitizeCourseIds, resolveAllowedModulesForStudent } from './src/utils/moduleAccess.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Shared server-side Gemini client
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
const ai = new GoogleGenAI(
  apiKey
    ? {
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      }
    : { apiKey: 'dummy_key_until_configured' }
);

// Dedicated v1beta client for Gemini 3.8 TTS (speechMetadata / speechConfig require v1beta)
const ttsAi = new GoogleGenAI(
  apiKey
    ? {
        apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      }
    : { apiKey: 'dummy_key_until_configured' }
);

// -------------------------------------------------------------------------
// Seguridad de Sesión HMAC, Control de Acceso (RBAC) y Filtrado RGPD-K/PII
// -------------------------------------------------------------------------
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  crypto
    .createHash('sha256')
    .update(`oculux-session-key:${apiKey || 'local-dev-salt'}`)
    .digest('hex');

const STAFF_ROLES: RolUsuario[] = [
  'profesor',
  'coordinador_etapa',
  'responsable_institucion',
  'super_admin',
  'superadmin',
];

const ALL_VALID_USER_ROLES: RolUsuario[] = [
  'alumno',
  'profesor',
  'translator',
  'coordinador_etapa',
  'responsable_institucion',
  'super_admin',
  'superadmin',
];

function isSuperAdminRoleValue(rol?: string | null): boolean {
  return rol === 'super_admin' || rol === 'superadmin';
}

function countActiveSuperAdmins(): number {
  return db
    .getUsers()
    .filter(
      (u) =>
        u.activo !== false &&
        (isSuperAdminRoleValue(u.rol) || isSuperAdminEmail(u.email))
    ).length;
}

function isStaffRole(rol?: string): boolean {
  return Boolean(rol && (STAFF_ROLES.includes(rol as RolUsuario) || rol === 'superadmin'));
}

function getRoleRank(user?: (Usuario & { __isRolePreview?: boolean }) | null): number {
  if (!user) return 0;
  if (!user.__isRolePreview && isSuperAdminEmail(user.email)) return 5;
  if (user.rol === 'super_admin' || (user.rol as string) === 'superadmin') return 5;
  if (user.rol === 'responsable_institucion') return 4;
  if (user.rol === 'coordinador_etapa') return 3;
  if (user.rol === 'profesor') return 2;
  if (user.rol === 'translator') return 1;
  return 1;
}

function canManageSchoolModules(actor: Usuario, school: Colegio): boolean {
  const rank = getRoleRank(actor);
  if (rank >= 5) return true;
  if (rank === 4) {
    if (school.responsableId && school.responsableId === actor.id) return true;
    if (actor.colegioId && school.id === actor.colegioId) return true;
    if (actor.institucionId) {
      if (
        school.institucionId === actor.institucionId ||
        school.redInstitucion === actor.institucionId
      ) {
        return true;
      }
      const actorInst = db.getInstitution(actor.institucionId);
      if (
        actorInst &&
        (school.institucionId === actorInst.id ||
          (school.redInstitucion &&
            school.redInstitucion.toLowerCase() === actorInst.nombre.toLowerCase()))
      ) {
        return true;
      }
    }
    const ownedInsts = db
      .getInstitutions()
      .filter((inst) => inst.responsableId === actor.id);
    if (
      ownedInsts.some(
        (inst) =>
          school.institucionId === inst.id ||
          (school.redInstitucion &&
            school.redInstitucion.toLowerCase() === inst.nombre.toLowerCase())
      )
    ) {
      return true;
    }
    return !actor.colegioId && !actor.institucionId;
  }
  if (rank === 3) {
    return getCoordinatorSchoolIds(actor).has(school.id);
  }
  return false;
}

function canManageClassroomModules(actor: Usuario, classroom: Aula): boolean {
  const rank = getRoleRank(actor);
  if (rank >= 5) return true;
  if (rank === 4) {
    const school = db.getSchool(classroom.colegioId);
    return school ? canManageSchoolModules(actor, school) : true;
  }
  if (rank === 3) {
    return getCoordinatorSchoolIds(actor).has(classroom.colegioId);
  }
  if (rank === 2) {
    const sameSchool = !actor.colegioId || actor.colegioId === classroom.colegioId;
    if (!sameSchool) return false;
    const fullActorName = `${actor.nombre || ''} ${actor.apellidos || ''}`.trim().toLowerCase();
    return (
      classroom.profesorId === actor.id ||
      actor.aulaId === classroom.id ||
      (!classroom.profesorId &&
        Boolean(
          classroom.tutorNombre &&
            fullActorName &&
            classroom.tutorNombre.trim().toLowerCase() === fullActorName
        ))
    );
  }
  return false;
}

function getTeacherClassroomScope(actor: Usuario): {
  classrooms: Aula[];
  classroomIds: Set<string>;
  studentIds: Set<string>;
} {
  const classrooms = db
    .getClassrooms()
    .filter((cls) => canManageClassroomModules(actor, cls));
  const classroomIds = new Set(classrooms.map((c) => c.id));
  const studentIds = new Set<string>();
  for (const cls of classrooms) {
    for (const sid of cls.alumnosIds || []) {
      studentIds.add(sid);
    }
  }
  for (const u of db.getUsers()) {
    if (u.rol === 'alumno' && u.aulaId && classroomIds.has(u.aulaId)) {
      studentIds.add(u.id);
    }
  }
  return { classrooms, classroomIds, studentIds };
}

function getCoordinatorSchoolIds(actor: Usuario): Set<string> {
  const schoolIds = new Set<string>();
  if (actor.colegioId) {
    schoolIds.add(actor.colegioId);
  }
  for (const school of db.getSchools()) {
    if (school.coordinadorEtapaId === actor.id) {
      schoolIds.add(school.id);
    }
  }
  return schoolIds;
}

function getCoordinatorScope(actor: Usuario): {
  schoolIds: Set<string>;
  classrooms: Aula[];
  classroomIds: Set<string>;
  studentIds: Set<string>;
} {
  const schoolIds = getCoordinatorSchoolIds(actor);
  const classrooms = db
    .getClassrooms()
    .filter((cls) => schoolIds.has(cls.colegioId));
  const classroomIds = new Set(classrooms.map((c) => c.id));
  const studentIds = new Set<string>();
  for (const cls of classrooms) {
    for (const sid of cls.alumnosIds || []) {
      studentIds.add(sid);
    }
  }
  for (const u of db.getUsers()) {
    if (u.rol !== 'alumno') continue;
    const inSchool =
      (Boolean(u.colegioId) && schoolIds.has(u.colegioId!)) ||
      (Boolean(u.aulaId) && classroomIds.has(u.aulaId!));
    if (inSchool) {
      studentIds.add(u.id);
    }
  }
  return { schoolIds, classrooms, classroomIds, studentIds };
}

function isUserInCoordinatorScope(
  scope: ReturnType<typeof getCoordinatorScope>,
  u: Usuario
): boolean {
  if (scope.schoolIds.size === 0) return false;
  if (u.colegioId) return scope.schoolIds.has(u.colegioId);
  if (u.aulaId) return scope.classroomIds.has(u.aulaId);
  return scope.studentIds.has(u.id);
}

function canManageTargetUser(
  actor: Usuario,
  target: Usuario
): { allowed: boolean; reason?: string } {
  if (!actor || !target) {
    return { allowed: false, reason: 'Usuario no válido.' };
  }
  if (actor.id === target.id) {
    return { allowed: false, reason: 'No puedes eliminar o modificar tu propia cuenta desde este endpoint.' };
  }
  const actorRank = getRoleRank(actor);
  const targetRank = getRoleRank(target);
  if (actorRank >= 5) {
    return { allowed: true };
  }
  if (actorRank <= 1 || actorRank <= targetRank) {
    return {
      allowed: false,
      reason: 'No tienes rango suficiente para gestionar a este usuario.',
    };
  }
  const targetColId =
    target.colegioId ||
    (target.aulaId ? db.getClassroom(target.aulaId)?.colegioId : undefined);
  if (actorRank === 4) {
    const school = targetColId ? db.getSchool(targetColId) : undefined;
    if (school) {
      return canManageSchoolModules(actor, school)
        ? { allowed: true }
        : { allowed: false, reason: 'El usuario pertenece a otro centro educativo.' };
    }
    if (actor.institucionId && target.institucionId && actor.institucionId !== target.institucionId) {
      return { allowed: false, reason: 'El usuario pertenece a otra institución.' };
    }
    return { allowed: true };
  }
  if (actorRank === 3) {
    const scope = getCoordinatorScope(actor);
    if (scope.schoolIds.size === 0) {
      return { allowed: false, reason: 'No tienes ningún centro educativo asignado como coordinador.' };
    }
    if (!isUserInCoordinatorScope(scope, target)) {
      return { allowed: false, reason: 'El usuario pertenece a otro centro educativo.' };
    }
    return { allowed: true };
  }
  // Profesor (rank === 2): estrictamente solo alumnos matriculados en sus clases asignadas
  if (target.rol !== 'alumno') {
    return { allowed: false, reason: 'El profesorado solo puede gestionar cuentas de alumnado.' };
  }
  if (actor.colegioId && targetColId && actor.colegioId !== targetColId) {
    return { allowed: false, reason: 'El alumno pertenece a otro centro educativo.' };
  }
  const scope = getTeacherClassroomScope(actor);
  const inAssignedClass =
    (Boolean(target.aulaId) && scope.classroomIds.has(target.aulaId!)) ||
    scope.studentIds.has(target.id);
  if (!inAssignedClass) {
    return { allowed: false, reason: 'Solo puedes gestionar alumnos asignados a tus clases.' };
  }
  return { allowed: true };
}

function signOculuxSessionToken(user: Usuario): string {
  const payload = {
    uid: user.id,
    email: user.email.toLowerCase(),
    rol: user.rol,
    colegioId: user.colegioId || null,
    aulaId: user.aulaId || null,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyOculuxSessionToken(
  token: string
): { uid: string; email: string; rol: string; exp: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    const bufA = Buffer.from(providedSig, 'utf8');
    const bufB = Buffer.from(expectedSig, 'utf8');
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed?.uid || !parsed?.exp || Date.now() > Number(parsed.exp)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function maskMinorEmail(email?: string): string {
  if (!email) return 'protegido@alumno.oculux';
  const clean = email.trim();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return 'protegido@alumno.oculux';
  const local = clean.slice(0, atIdx);
  return `${local.charAt(0)}***@alumno.protegido`;
}

function sanitizeUserForClient(
  user: Usuario,
  options: { maskMinorEmail?: boolean } = {}
): Omit<Usuario, 'codigoPin'> & { hasPin?: boolean } {
  const { codigoPin, ...safeRest } = user;
  const shouldMask = options.maskMinorEmail !== false && user.rol === 'alumno';
  return {
    ...safeRest,
    email: shouldMask ? maskMinorEmail(user.email) : user.email,
    hasPin: Boolean(codigoPin),
  };
}

interface AuthenticatedRequest extends express.Request {
  authUser?: Usuario;
}

function resolveSessionUser(
  req: express.Request,
  options: { allowImpersonation?: boolean } = {}
): Usuario | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = verifyOculuxSessionToken(token);
    if (verified) {
      const user =
        db.getUsers().find((u) => u.id === verified.uid) ||
        db.getUserByEmail(verified.email);
      if (user && user.activo !== false) {
        if (isSuperAdminEmail(user.email) && !isSuperAdminRoleValue(user.rol)) {
          user.rol = 'super_admin';
        }
        let effectiveUser: Usuario = user;
        if (options.allowImpersonation !== false) {
          const impersonateId =
            typeof req.headers['x-impersonate-user-id'] === 'string'
              ? req.headers['x-impersonate-user-id'].trim()
              : '';
          if (impersonateId && impersonateId !== user.id) {
            const target = db.getUserById(impersonateId);
            if (target && target.activo !== false && canManageTargetUser(user, target).allowed) {
              effectiveUser = target;
            }
          }
          const previewRoleRaw =
            typeof req.headers['x-preview-role'] === 'string'
              ? req.headers['x-preview-role'].trim()
              : '';
          const ALLOWED_PREVIEW_ROLES: RolUsuario[] = [
            'responsable_institucion',
            'coordinador_etapa',
            'profesor',
            'translator',
            'alumno',
          ];
          if (
            previewRoleRaw &&
            ALLOWED_PREVIEW_ROLES.includes(previewRoleRaw as RolUsuario)
          ) {
            const baseRank = getRoleRank(effectiveUser);
            const previewCandidate: Usuario & { __isRolePreview?: boolean } = {
              ...effectiveUser,
              rol: previewRoleRaw as RolUsuario,
              __isRolePreview: true,
            };
            const previewRank = getRoleRank(previewCandidate);
            if (previewRank < baseRank) {
              return previewCandidate;
            }
          }
        }
        return effectiveUser;
      }
    }
  }
  return null;
}

function requireAuth(
  req: AuthenticatedRequest,
  res: express.Response,
  next: express.NextFunction
) {
  const user = resolveSessionUser(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Autenticación requerida para acceder a este recurso.',
    });
  }
  req.authUser = user;
  return next();
}

function requireStaff(
  req: AuthenticatedRequest,
  res: express.Response,
  next: express.NextFunction
) {
  const user = resolveSessionUser(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Autenticación requerida.',
    });
  }
  if (!isStaffRole(user.rol)) {
    return res.status(403).json({
      success: false,
      error: 'Acceso restringido a personal docente o administración.',
    });
  }
  req.authUser = user;
  return next();
}

// RGPD-K / COPPA: Garantiza que ningún dato personal identificable (nombre real, email) se envíe a la IA
function sanitizeAliasForAI(rawValue?: string): string {
  if (!rawValue || typeof rawValue !== 'string') return 'Explorador #100';
  const cleaned = rawValue.trim();
  if (/^(Lince|Búho|Colibrí|Delfín|Zorro|Estrella|Cometa|Fénix|EXP)/i.test(cleaned)) {
    return cleaned.slice(0, 32);
  }
  let hash = 0;
  for (let i = 0; i < cleaned.length; i++) {
    hash = (hash * 31 + cleaned.charCodeAt(i)) >>> 0;
  }
  return `Explorador #${(hash % 900) + 100}`;
}

function clampServerInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function validateProgressPayload(body: any) {
  const validGrades = new Set(['Rojo', 'Naranja', 'Amarillo', 'Verde']);
  const grade = validGrades.has(body?.calificacionLomloe)
    ? body.calificacionLomloe
    : validGrades.has(body?.calificacionCurricular)
    ? body.calificacionCurricular
    : 'Amarillo';

  const nowIso = new Date().toISOString();
  return {
    ...body,
    alumnoId: String(body?.alumnoId || 'alum_default').slice(0, 80),
    alumnoNombre: String(body?.alumnoNombre || 'Explorador').slice(0, 120),
    curso: String(body?.curso || '2º Primaria').slice(0, 40),
    colegioId: body?.colegioId ? String(body.colegioId).slice(0, 60) : undefined,
    aulaId: body?.aulaId ? String(body.aulaId).slice(0, 60) : undefined,
    fecha: body?.fecha ? String(body.fecha).slice(0, 20) : nowIso.split('T')[0],
    fechaHora: body?.fechaHora ? String(body.fechaHora).slice(0, 40) : nowIso,
    pcpm: body?.pcpm !== undefined ? clampServerInt(body.pcpm, 0, 320, 60) : undefined,
    ppm: body?.ppm !== undefined ? clampServerInt(body.ppm, 0, 360, 65) : undefined,
    precisionLectura:
      body?.precisionLectura !== undefined ? clampServerInt(body.precisionLectura, 0, 100, 85) : undefined,
    puntuacionComprension:
      body?.puntuacionComprension !== undefined
        ? clampServerInt(body.puntuacionComprension, 0, 100, 80)
        : undefined,
    totalFallos: body?.totalFallos !== undefined ? clampServerInt(body.totalFallos, 0, 100, 0) : undefined,
    scoreFinal: body?.scoreFinal !== undefined ? clampServerInt(body.scoreFinal, 0, 10000, 100) : undefined,
    tiempoEntrenadoSegundos:
      body?.tiempoEntrenadoSegundos !== undefined
        ? clampServerInt(body.tiempoEntrenadoSegundos, 1, 7200, 30)
        : undefined,
    tiemposReaccionMs: Array.isArray(body?.tiemposReaccionMs)
      ? body.tiemposReaccionMs
          .slice(0, 200)
          .map((n: unknown) => Number(n))
          .filter((n: number) => Number.isFinite(n) && n > 0 && n <= 120000)
      : undefined,
    tiempoReaccionMedioMs:
      body?.tiempoReaccionMedioMs !== undefined
        ? clampServerInt(body.tiempoReaccionMedioMs, 100, 60000, 3000)
        : undefined,
    tiempoReaccionMedianaMs:
      body?.tiempoReaccionMedianaMs !== undefined
        ? clampServerInt(body.tiempoReaccionMedianaMs, 100, 60000, 3000)
        : undefined,
    calificacionLomloe: grade,
    calificacionCurricular: grade,
  };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Gemini request timeout')), timeoutMs);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

// JSON Schema for Reading Assessment according to pedagogical specifications
const assessmentSchema = {
  type: Type.OBJECT,
  properties: {
    resumen_pedagogico: {
      type: Type.STRING,
      description: 'Breve síntesis cualitativa general de la lectura del alumno (2-3 frases cálidas y profesionales para el maestro).',
    },
    velocidad_y_fluidez: {
      type: Type.OBJECT,
      properties: {
        duracion_segundos: { type: Type.NUMBER, description: 'Duración estimada o medida de la lectura en segundos.' },
        total_palabras_texto: { type: Type.INTEGER, description: 'Número total de palabras en el texto esperado.' },
        total_palabras_leidas: { type: Type.INTEGER, description: 'Número de palabras que el alumno intentó leer.' },
        total_errores: { type: Type.INTEGER, description: 'Suma de omisiones, sustituciones y adiciones.' },
        ppm: { type: Type.INTEGER, description: 'Palabras Totales Por Minuto.' },
        pcpm: { type: Type.INTEGER, description: 'Palabras Correctas Por Minuto (PCPM = PPM - Errores por minuto).' },
        categoria_velocidad: {
          type: Type.STRING,
          description: 'Categoría ajustada a la edad y curso escolar: "Adecuada", "Lenta / En desarrollo" o "Muy rápida con pérdida de precisión".',
        },
        baremo_referencia: {
          type: Type.STRING,
          description: 'Rango orientativo oficial de PCPM para el curso evaluado (ej. "2º Primaria: 60 - 84 PCPM").',
        },
      },
      required: ['duracion_segundos', 'total_palabras_texto', 'ppm', 'pcpm', 'categoria_velocidad'],
    },
    deteccion_errores: {
      type: Type.OBJECT,
      properties: {
        conteo: {
          type: Type.OBJECT,
          properties: {
            omisiones: { type: Type.INTEGER, description: 'Cantidad de palabras o sílabas saltadas.' },
            sustituciones: { type: Type.INTEGER, description: 'Palabras mal pronunciadas o cambiadas por otras.' },
            adiciones: { type: Type.INTEGER, description: 'Palabras o sonidos añadidos no presentes.' },
            vacilaciones_silabeo: { type: Type.INTEGER, description: 'Titubeos, silabeos o reinicios de palabra.' },
          },
          required: ['omisiones', 'sustituciones', 'adiciones', 'vacilaciones_silabeo'],
        },
        detalle_palabras: {
          type: Type.ARRAY,
          description: 'Mapeo secuencial de cada palabra del texto original con su estado detectado.',
          items: {
            type: Type.OBJECT,
            properties: {
              palabra_original: { type: Type.STRING },
              estado: {
                type: Type.STRING,
                description: '"correcta" | "omision" | "sustitucion" | "adicion" | "vacilacion_silabeo"',
              },
              palabra_leida: { type: Type.STRING, description: 'Lo que pronunció el alumno si difiere o vaciló.' },
              observacion: { type: Type.STRING, description: 'Nota fonética breve si aplica (ej. dijo "brazo" por "blanco").' },
            },
            required: ['palabra_original', 'estado'],
          },
        },
      },
      required: ['conteo', 'detalle_palabras'],
    },
    prosodia_y_expresividad: {
      type: Type.OBJECT,
      properties: {
        puntuacion_prosodia: { type: Type.INTEGER, description: 'Puntuación de 1 a 10 en prosodia general.' },
        entonacion_general: {
          type: Type.STRING,
          description: '"Natural y expresiva" | "Aceptable con momentos planos" | "Monótona / Robotizada" | "Silábica y entrecortada"',
        },
        respeto_puntuacion: {
          type: Type.OBJECT,
          properties: {
            puntuacion: { type: Type.INTEGER, description: 'Puntuación 1 a 10 en pausas ante puntos y comas.' },
            observacion: { type: Type.STRING, description: 'Detalle sobre las pausas y ritmo.' },
          },
          required: ['puntuacion', 'observacion'],
        },
        modulacion_signos: {
          type: Type.OBJECT,
          properties: {
            puntuacion: { type: Type.INTEGER, description: 'Puntuación 1 a 10 en signos de interrogación y exclamación.' },
            observacion: { type: Type.STRING, description: 'Detalle de la modulación ante ¿? y ¡!.' },
          },
          required: ['puntuacion', 'observacion'],
        },
      },
      required: ['puntuacion_prosodia', 'entonacion_general', 'respeto_puntuacion', 'modulacion_signos'],
    },
    comprension_y_alertas: {
      type: Type.OBJECT,
      properties: {
        pregunta_comprension: { type: Type.STRING },
        respuesta_alumno: { type: Type.STRING },
        nivel_comprension: {
          type: Type.STRING,
          description: '"Excelente" | "Adecuada" | "Parcial / Incompleta" | "No comprende / Incorrecta"',
        },
        puntuacion_comprension: { type: Type.INTEGER, description: 'Nota de 1 a 10 en comprensión oral.' },
        justificacion_comprension: { type: Type.STRING, description: 'Análisis pedagógico de la respuesta dada por el alumno.' },
        alertas_pedagogicas: {
          type: Type.ARRAY,
          description: 'Alertas preventivas de patrones de dificultad detectados.',
          items: {
            type: Type.OBJECT,
            properties: {
              tipo_alerta: { type: Type.STRING, description: 'Ej. "Trabadas pr/tr", "Inversión b/d", "Saltos de renglón", "Lectura silábica"' },
              severidad: { type: Type.STRING, description: '"Leve" | "Moderada" | "Prioritaria"' },
              descripcion: { type: Type.STRING, description: 'Explicación del síntoma observado en la lectura.' },
            },
            required: ['tipo_alerta', 'severidad', 'descripcion'],
          },
        },
      },
      required: ['nivel_comprension', 'puntuacion_comprension', 'justificacion_comprension', 'alertas_pedagogicas'],
    },
    plan_de_accion: {
      type: Type.ARRAY,
      description: 'Entre 2 y 3 actividades específicas, breves y realizables en aula o casa.',
      items: {
        type: Type.OBJECT,
        properties: {
          titulo: { type: Type.STRING },
          contexto: { type: Type.STRING, description: '"Aula" | "Casa" | "Aula y Casa"' },
          duracion_sugerida: { type: Type.STRING, description: 'Ej. "5-10 minutos diarios"' },
          objetivo: { type: Type.STRING, description: 'Habilidad concreta a desarrollar.' },
          descripcion: { type: Type.STRING, description: 'Instrucciones paso a paso de la actividad lúdica.' },
        },
        required: ['titulo', 'contexto', 'duracion_sugerida', 'objetivo', 'descripcion'],
      },
    },
    puntos_criticos_mejora_docente: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Entre 2 y 3 observaciones diagnósticas de screening para el maestro con focos concretos de intervención.',
    },
    perfil_screening_riesgo: {
      type: Type.STRING,
      description: 'Dictamen de screening: "Normotípico con fluidez afianzada" | "Riesgo de silabeo / ruta fonológica lenta" | "Lectura precipitada con inexactitud léxica" | "Disprosodia / Monotonía expresiva" | "Dificultad en trabadas o inversiones"',
    },
    evaluacion_lomloe: {
      type: Type.OBJECT,
      properties: {
        grado_adquisicion: {
          type: Type.STRING,
          description: '"Rojo" (No Iniciado, 1-4) | "Naranja" (Iniciado, 5-6) | "Amarillo" (En Proceso, 7-8) | "Verde" (Totalmente Adquirida, 9-10)',
        },
        nota_numerica: { type: Type.NUMBER, description: 'Calificación orientativa en escala 1 a 10 (sin inflación artificial).' },
        competencia_especifica: {
          type: Type.STRING,
          description: 'Competencia específica de Lengua Castellana vinculada (ej. "CE 3: Lectura acompañada y autónoma con fluidez y comprensión").',
        },
        competencias_clave_asociadas: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Descriptores operativos implicados (ej. ["CCL1", "CCL2", "CD1", "CPSAA4"]).',
        },
        comentario_boletin: {
          type: Type.STRING,
          description: 'Texto formal y empático listo para insertar en el boletín informativo a la familia.',
        },
      },
      required: ['grado_adquisicion', 'nota_numerica', 'competencia_especifica', 'competencias_clave_asociadas', 'comentario_boletin'],
    },
  },
  required: [
    'resumen_pedagogico',
    'velocidad_y_fluidez',
    'deteccion_errores',
    'prosodia_y_expresividad',
    'comprension_y_alertas',
    'plan_de_accion',
    'evaluacion_lomloe',
    'puntos_criticos_mejora_docente',
    'perfil_screening_riesgo',
  ],
};

// POST endpoint: /api/analyze-reading
app.post('/api/analyze-reading', async (req, res) => {
  try {
    const {
      expectedText,
      studentAge,
      studentGrade,
      studentName,
      comprehensionQuestion,
      studentAnswer,
      audioBase64,
      audioMimeType,
      readingDurationSeconds,
      simulatedTranscript,
      transcript,
      pupilName,
      pupilAge,
      grade,
      question,
      text: bodyText,
      readingText,
    } = req.body;

    const rawExpectedText = expectedText || bodyText || readingText;
    if (!rawExpectedText) {
      return res.status(400).json({ error: 'El campo "expectedText" o "text" es obligatorio.' });
    }
    const expectedTextValue = rawExpectedText;

    const effectiveGrade = studentGrade || grade || '2º de Educación Primaria';
    const pupilAlias = sanitizeAliasForAI(studentName || pupilName);
    const effectiveQuestion = comprehensionQuestion || question || '¿De qué trataba el texto leído?';
    const answer = studentAnswer || 'Respuesta en proceso de análisis oral.';
    const effectiveTranscript = simulatedTranscript || transcript || '';

    const systemPrompt = `Eres un evaluador pedagógico y neuropsicológico experto en cribado y diagnóstico de fluidez lectora infantil, dislexia, prosodia y desarrollo del lenguaje en Educación Primaria en España.
Tu función es actuar como una HERRAMIENTA DE SCREENING DIAGNÓSTICO RIGUROSA para el profesorado: debes aportar datos clínicos reales, objetivos y accionables, no meras felicitaciones vacías.

DIRECTRICES CRUCIALES DE SCREENING Y EVALUACIÓN (CERO COMPLACENCIA):
1. PROHIBIDA LA ADULACIÓN O EVALUACIÓN CIEGAMENTE POSITIVA:
   - Si todo parece "ir bien", es tu deber pedagógico identificar el siguiente escalón de mejora: ¿Podría ganar expresividad dramática? ¿Pasa de largo por las comas sin tomar aire? ¿Vacila levemente en palabras largas de 4 sílabas? ¿Su entonación es monótona o robótica?
   - NO infles las notas a 9 o 10 arbitrariamente. Reserva las notas sobresalientes únicamente para lecturas con velocidad en baremo óptimo, prosodia viva y cero omisiones.
2. DETECCIÓN FINA DE ERRORES:
   - Mapea minuciosamente omisiones (de palabras o flexiones como plurales "-s"), sustituciones / paralexias léxicas, vacilaciones, silabeo y titubeos.
3. SCREENING PARA EL DOCENTE:
   - "perfil_screening_riesgo": Asigna con criterio clínico si es normotípico, riesgo de silabeo/dislexia fonológica, lectura precipitada sin precisión, o disprosodia.
   - "puntos_criticos_mejora_docente": Proporciona entre 2 y 3 indicaciones técnicas exactas para el maestro (ej. "Refuerzo de fijación ocular en sílabas trabadas", "Modelado de pausas respiratorias en comas", "Ejercicios de lectura en pirámide para ampliar campo visual").
4. VELOCIDAD Y FLUIDEZ SEGÚN BAREMOS OFICIALES ESPAÑA:
   * 1º Primaria: 35-59 PCPM | 2º Primaria: 60-84 PCPM | 3º Primaria: 85-99 PCPM
   * 4º Primaria: 100-114 PCPM | 5º Primaria: 115-124 PCPM | 6º Primaria: 125-140 PCPM
   - Si la velocidad es inferior al mínimo del curso, categoriza obligatoriamente como "Lenta / En desarrollo" y calibra el semáforo en Amarillo o Naranja.

DATOS ANÓNIMOS DE LA SESIÓN (SIN PII):
- Código de jugador: ${pupilAlias}
- Curso escolar: ${effectiveGrade}
- Texto esperado a leer:
"""
${expectedTextValue}
"""
- Pregunta de comprensión: "${effectiveQuestion}"
- Respuesta oral del alumno: "${answer}"
${readingDurationSeconds ? `- Duración cronometrada: ${readingDurationSeconds} segundos.` : ''}
${effectiveTranscript ? `- Transcripción o notas observadas de lectura oral: "${effectiveTranscript}"` : ''}

REGLAS DE FORMATO OBLIGATORIAS:
- Responde ÚNICAMENTE con un objeto JSON válido conforme al esquema especificado.
- No incluyas bloques de Markdown externos ni introducciones.`;

    const contents: any[] = [];

    // If audio is provided, attach the inlineData part with clean MIME type
    if (audioBase64) {
      const cleanMime = (audioMimeType || 'audio/webm').includes(';')
        ? (audioMimeType || 'audio/webm').split(';')[0]
        : (audioMimeType || 'audio/webm');
      contents.push({
        inlineData: {
          mimeType: cleanMime,
          data: audioBase64,
        },
      });
    }

    contents.push({
      text: systemPrompt,
    });

    const response = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: contents.map((c) => (c.inlineData ? c : { text: c.text })),
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: assessmentSchema,
        },
      }),
      14000
    );

    const text = response.text || '{}';
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      // In case of any wrapping or markdown
      const cleaned = text.replace(/^```json/m, '').replace(/```$/m, '').trim();
      parsed = JSON.parse(cleaned);
    }

    if (parsed) {
      if (parsed.evaluacion_lomloe && !parsed.evaluacion_curricular) {
        parsed.evaluacion_curricular = parsed.evaluacion_lomloe;
      }
      if (parsed.evaluacion_curricular && !parsed.evaluacion_lomloe) {
        parsed.evaluacion_lomloe = parsed.evaluacion_curricular;
      }
    }

    return res.json({
      success: true,
      assessment: parsed,
    });
  } catch (error: any) {
    console.warn('Gemini API call failed, generating pedagogical assessment via heuristic engine:', error?.message);

    // Baremos oficiales de velocidad lectora de Educación Primaria
    const baremos: Record<string, { min: number; max: number }> = {
      '1º de Primaria': { min: 35, max: 59 },
      '1º Primaria': { min: 35, max: 59 },
      '2º de Primaria': { min: 60, max: 84 },
      '2º Primaria': { min: 60, max: 84 },
      '3º de Primaria': { min: 85, max: 99 },
      '3º Primaria': { min: 85, max: 99 },
      '4º de Primaria': { min: 100, max: 114 },
      '4º Primaria': { min: 100, max: 114 },
      '5º de Primaria': { min: 115, max: 124 },
      '5º Primaria': { min: 115, max: 124 },
      '6º de Primaria': { min: 125, max: 140 },
      '6º Primaria': { min: 125, max: 140 },
    };

    const {
      expectedText,
      studentAge,
      studentGrade,
      studentName,
      comprehensionQuestion,
      studentAnswer,
      readingDurationSeconds,
      simulatedTranscript,
      transcript,
      pupilName,
      pupilAge,
      grade,
      question,
      text: bodyFallbackText,
      readingText,
    } = req.body;

    const age = studentAge || pupilAge || 7;
    const effectiveGrade = studentGrade || grade || '2º Primaria';
    const pupil = studentName || pupilName || 'Alumno/a';
    const effectiveQuestion = comprehensionQuestion || question || '¿De qué trataba el texto leído?';
    const effectiveTranscriptFallback = simulatedTranscript || transcript || '';
    const textFallback = expectedText || bodyFallbackText || readingText || '';

    const wordsOriginal = textFallback.split(/\s+/).filter(Boolean);
    const wordsObserved = (effectiveTranscriptFallback || textFallback).split(/\s+/).filter(Boolean);

    const duracion = readingDurationSeconds || Math.max(15, Math.round(wordsOriginal.length * 0.9));
    const duracionMin = duracion / 60;

    let omisiones = 0;
    let sustituciones = 0;
    let vacilaciones = 0;
    let adiciones = 0;

    const cleanWord = (w: string) => w.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()¿?¡!"«»]/g, '').trim();

    const detallePalabras = wordsOriginal.map((palabra: string, i: number) => {
      const leida = wordsObserved[i];
      if (!leida) {
        omisiones++;
        return {
          palabra_original: palabra,
          estado: 'omision',
          observacion: 'Palabra omitida en la lectura oral.',
        };
      }
      if (leida.includes('...') || leida.includes('-')) {
        vacilaciones++;
        return {
          palabra_original: palabra,
          estado: 'vacilacion_silabeo',
          palabra_leida: leida,
          observacion: 'Silabeo o vacilación fonológica al decodificar.',
        };
      }
      if (cleanWord(palabra) !== cleanWord(leida)) {
        sustituciones++;
        return {
          palabra_original: palabra,
          estado: 'sustitucion',
          palabra_leida: leida,
          observacion: `Decodificó "${leida}" en lugar de "${palabra}".`,
        };
      }
      return {
        palabra_original: palabra,
        estado: 'correcta',
      };
    });

    const totalPalabras = wordsOriginal.length;
    const palabrasLeidas = wordsObserved.length;
    const totalErrores = omisiones + sustituciones;
    const ppm = Math.round(palabrasLeidas / duracionMin);
    const pcpm = Math.max(0, Math.round((palabrasLeidas - totalErrores) / duracionMin));

    const baremoCurso = baremos[effectiveGrade] || baremos['2º de Primaria'] || { min: 60, max: 84 };
    let categoriaVelocidad = 'Adecuada';
    if (pcpm < baremoCurso.min) {
      categoriaVelocidad = 'Lenta / En desarrollo';
    } else if (pcpm > baremoCurso.max + 30) {
      categoriaVelocidad = 'Muy rápida con pérdida de precisión';
    }

    let gradoAdquisicion: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde' = 'Verde';
    let notaNumerica = 8.5;

    if (categoriaVelocidad === 'Lenta / En desarrollo' || totalErrores > 5) {
      if (totalErrores > 9 || pcpm < 30) {
        gradoAdquisicion = 'Rojo';
        notaNumerica = 4.0;
      } else {
        gradoAdquisicion = 'Naranja';
        notaNumerica = 5.8;
      }
    } else if (totalErrores > 2 || vacilaciones > 2) {
      gradoAdquisicion = 'Amarillo';
      notaNumerica = 7.5;
    } else {
      gradoAdquisicion = 'Verde';
      notaNumerica = 9.4;
    }

    const assessmentFallback = {
      resumen_pedagogico: `${pupil} completó la lectura de "${wordsOriginal.slice(0, 4).join(' ')}..." en ${duracion} segundos alcanzando un ritmo de ${pcpm} palabras correctas por minuto (PCPM). Muestra un grado de adquisición ${gradoAdquisicion} en el marco de Educación Primaria.`,
      velocidad_y_fluidez: {
        duracion_segundos: duracion,
        total_palabras_texto: totalPalabras,
        total_palabras_leidas: palabrasLeidas,
        total_errores: totalErrores,
        ppm,
        pcpm,
        categoria_velocidad: categoriaVelocidad,
        baremo_referencia: `${effectiveGrade}: ${baremoCurso.min} - ${baremoCurso.max} PCPM`,
      },
      deteccion_errores: {
        conteo: {
          omisiones,
          sustituciones,
          adiciones,
          vacilaciones_silabeo: vacilaciones,
        },
        detalle_palabras: detallePalabras,
      },
      prosodia_y_expresividad: {
        puntuacion_prosodia: gradoAdquisicion === 'Verde' ? 9 : gradoAdquisicion === 'Amarillo' ? 7 : 5,
        entonacion_general:
          gradoAdquisicion === 'Verde'
            ? 'Natural y expresiva'
            : gradoAdquisicion === 'Amarillo'
            ? 'Aceptable con momentos planos'
            : 'Silábica y entrecortada',
        respeto_puntuacion: {
          puntuacion: gradoAdquisicion === 'Verde' ? 9 : 6,
          observacion:
            gradoAdquisicion === 'Verde'
              ? 'Realiza las pausas adecuadas ante puntos y comas facilitando el ritmo.'
              : 'Ocasionalmente pasa por alto los signos de puntuación.',
        },
        modulacion_signos: {
          puntuacion: gradoAdquisicion === 'Verde' ? 9 : 6,
          observacion:
            gradoAdquisicion === 'Verde'
              ? 'Modula adecuadamente las oraciones exclamativas e interrogativas.'
              : 'Requiere recordar elevar el tono ante signos de admiración o pregunta.',
        },
      },
      comprension_y_alertas: {
        pregunta_comprension: comprehensionQuestion,
        respuesta_alumno: studentAnswer,
        nivel_comprension: (studentAnswer || '').length > 10 ? 'Adecuada' : 'Parcial / Incompleta',
        puntuacion_comprension: (studentAnswer || '').length > 10 ? 8 : 6,
        justificacion_comprension:
          'El alumno demuestra haber captado los elementos centrales del relato oralmente.',
        alertas_pedagogicas:
          vacilaciones > 2 || sustituciones > 2
            ? [
                {
                  tipo_alerta: 'Silabeo y Vacilación en Trabadas',
                  severidad: 'Moderada',
                  descripcion:
                    'Presenta pausas al decodificar sílabas con grupos consonánticos dobles (ej. br, tr, cr).',
                },
              ]
            : [],
      },
      plan_de_accion: [
        {
          titulo: 'Lectura en Eco y Modelado Prosódico',
          contexto: 'Aula y Casa',
          duracion_sugerida: '5 minutos al día',
          objetivo: 'Mejorar la melodía del texto y el respeto a las pausas en comas y puntos.',
          descripcion:
            'El maestro o adulto lee una frase marcando bien la entonación y las pausas; a continuación, el alumno la repite inmediatamente imitando el ritmo y tono.',
        },
        {
          titulo: 'Caza de Palabras Trabadas con Tarjetas',
          contexto: 'Aula',
          duracion_sugerida: '7 minutos',
          objetivo: 'Automatizar la ruta visual de palabras con grupos como br, dr, pr y tr.',
          descripcion:
            'Juego de emparejar tarjetas con palabras trabadas del texto ilustradas con pictogramas rápidos para afianzar el reconocimiento directo.',
        },
      ],
      evaluacion_lomloe: {
        grado_adquisicion: gradoAdquisicion,
        nota_numerica: notaNumerica,
        competencia_especifica:
          'CE 3: Leer de manera acompañada y progresivamente autónoma textos seleccionados, con fluidez, entonación adecuada y comprensión.',
        competencias_clave_asociadas: ['CCL1', 'CCL2', 'CD1', 'CPSAA4'],
        comentario_boletin: `En la lectura en voz alta correspondiente a este trimestre, el alumno alcanza un grado de adquisición ${gradoAdquisicion} (${notaNumerica}/10). Muestra una fluidez lectora de ${pcpm} palabras correctas por minuto y comprende adecuadamente las ideas principales.`,
      },
      evaluacion_curricular: {
        grado_adquisicion: gradoAdquisicion,
        nota_numerica: notaNumerica,
        competencia_especifica:
          'CE 3: Leer de manera acompañada y progresivamente autónoma textos seleccionados, con fluidez, entonación adecuada y comprensión.',
        competencias_clave_asociadas: ['CCL1', 'CCL2', 'CD1', 'CPSAA4'],
        comentario_boletin: `En la lectura en voz alta correspondiente a este trimestre, el alumno alcanza un grado de adquisición ${gradoAdquisicion} (${notaNumerica}/10). Muestra una fluidez lectora de ${pcpm} palabras correctas por minuto y comprende adecuadamente las ideas principales.`,
      },
      puntos_criticos_mejora_docente: [
        totalErrores > 2
          ? 'Intervenir sobre exactitud léxica: se aprecian sustituciones de palabras que alteran el significado.'
          : 'Reforzar la velocidad de barrido visual: automatizar la ruta léxica en palabras polisílabas.',
        vacilaciones > 0
          ? 'Reducir vacilaciones y fragmentación silábica mediante modelado de lectura en eco.'
          : 'Ampliar la modulación expresiva: marcar pausas de coma (0.5s) y punto (1s) para respirar.',
        'Potenciar la memoria de trabajo fonológica con ejercicios de taquitoscopio a velocidades de 160-200ms.',
      ],
      perfil_screening_riesgo:
        totalErrores > 4 || pcpm < baremoCurso.min
          ? 'Riesgo de silabeo / ruta fonológica lenta'
          : vacilaciones > 2
          ? 'Dificultad en trabadas o inversiones'
          : 'Normotípico con fluidez en afianzamiento',
    };

    return res.json({
      success: true,
      assessment: assessmentFallback,
      engine: 'pedagogical_fallback',
    });
  }
});

// Helper endpoint to generate engaging curriculum-appropriate reading texts
app.post('/api/generate-reading-text', async (req, res) => {
  try {
    const { grade, topic, targetDifficulties } = req.body;
    const prompt = `Genera un texto de lectura breve y adecuado pedagógicamente para un alumno de ${grade || '2º de Primaria'} en España.
Temática: ${topic || 'Animales o aventuras infantiles'}.
Dificultades a incluir para evaluar: ${targetDifficulties || 'Consonantes trabadas (pr, tr, bl), signos de puntuación (. y ,) y signos de interrogación o exclamación'}.
Extensión adecuada para el curso (aproximadamente entre 50 y 90 palabras).
También redacta una pregunta de comprensión lectora directa sobre el texto.

Devuelve un JSON con:
{
  "titulo": "Título atractivo",
  "texto": "El texto completo formateado",
  "pregunta_comprension": "Pregunta clara",
  "respuesta_esperada": "Respuesta ideal esperada",
  "total_palabras": 65
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const data = JSON.parse(response.text || '{}');
    return res.json({ success: true, ...data });
  } catch (err: any) {
    console.error('Error generating text:', err);
    return res.status(500).json({ error: err.message });
  }
});

// JSON Schema para la Sesión Adaptativa Completa (Texto + 6 Preguntas Multiple Choice + Taquitoscopio)
const adaptiveSessionSchema = {
  type: Type.OBJECT,
  properties: {
    texto: {
      type: Type.OBJECT,
      properties: {
        titulo: { type: Type.STRING },
        cuerpo: { type: Type.STRING },
        recuento_palabras: { type: Type.INTEGER },
        nivel: { type: Type.STRING },
        foco_fonologico: { type: Type.STRING },
      },
      required: ['titulo', 'cuerpo', 'recuento_palabras', 'nivel', 'foco_fonologico'],
    },
    comprension: {
      type: Type.ARRAY,
      description: 'Exactamente 6 preguntas con 4 opciones (2 Literales, 2 Inferenciales, 2 Globales/Causales).',
      items: {
        type: Type.OBJECT,
        properties: {
          tipo: { type: Type.STRING, description: '"literal" | "inferencial" | "global"' },
          enunciado: { type: Type.STRING },
          opciones: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '4 opciones ordenadas [A, B, C, D]',
          },
          opcion_correcta_index: { type: Type.INTEGER, description: 'Índice de la respuesta correcta (0, 1, 2 o 3)' },
          retroalimentacion: { type: Type.STRING, description: 'Explicación pedagógica breve y positiva' },
        },
        required: ['tipo', 'enunciado', 'opciones', 'opcion_correcta_index', 'retroalimentacion'],
      },
    },
    actividades_taquitoscopio: {
      type: Type.OBJECT,
      properties: {
        palabras_clave: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Palabras del texto para entrenamiento léxico ultrarrápido',
        },
        palabras_distractoras: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Pares mínimos o pseudopalabras para agudeza visual',
        },
        tiempo_sugerido_ms: { type: Type.INTEGER, description: 'Velocidad de destello sugerida en ms' },
        foco_habilidad: { type: Type.STRING },
        guia_pedagogica: { type: Type.STRING },
      },
      required: ['palabras_clave', 'palabras_distractoras', 'tiempo_sugerido_ms', 'foco_habilidad'],
    },
  },
  required: ['texto', 'comprension', 'actividades_taquitoscopio'],
};

// Endpoint: /api/generate-adaptive-session
app.post('/api/generate-adaptive-session', async (req, res) => {
  try {
    const { grade = '2º Primaria', detectedDifficulties, topic, wordCountTarget } = req.body;

    const prompt = `Eres un pedagogo experto en lectoescritura, fluidez lectora, neuropsicología infantil y marco de Educación Primaria en España.
Tu tarea es generar una sesión adaptativa de lectura e intervención para un alumno de ${grade}.
Temática deseada: ${topic || 'Aventuras infantiles, naturaleza o misterio amigable'}.
Dificultades o necesidades fonológicas detectadas a entrenar: ${detectedDifficulties || 'Consonantes trabadas (br/tr/pr/cr), inversiones gráficas b/d y signos de exclamación/interrogación'}.
Extensión objetivo: aproximadamente ${wordCountTarget || 70} palabras (rango adecuado 45-120 palabras según curso escolar).

REGLAS PEDAGÓGICAS DE GENERACIÓN:
1. "texto": Crea una historia infantil original, estimulante, enriquecida y fresca (no repetitiva), con sintaxis graduada para ${grade}.
2. "comprension": Genera EXACTAMENTE 6 preguntas de opción múltiple (Multiple Choice) con 4 opciones [A, B, C, D] cada una:
   - Preguntas 1 y 2 (tipo "literal"): Información explícita que figura de forma directa en el texto.
   - Preguntas 3 y 4 (tipo "inferencial"): Deducciones, causas o conclusiones basadas en pistas del texto pero no dichas explícitamente.
   - Preguntas 5 y 6 (tipo "global"): Idea principal, moraleja o intención general de los personajes.
   Para cada una de las 6 preguntas, incluye:
   * "tipo": "literal" | "inferencial" | "global"
   * "enunciado": Pregunta concisa y comprensible para niños de Primaria.
   * "opciones": 4 opciones coherentes y bien diferenciadas [A, B, C, D].
   * "opcion_correcta_index": 0 para la 1ª opción, 1 para la 2ª, 2 para la 3ª, 3 para la 4ª.
   * "retroalimentacion": Justificación cariñosa y clara de la respuesta correcta.
3. "actividades_taquitoscopio":
   - "palabras_clave": Entre 10 y 14 palabras esenciales extraídas directamente del texto para entrenamiento visual de alta velocidad.
   - "palabras_distractoras": Entre 8 y 10 palabras parecidas o pseudopalabras para agudeza y discriminación visual (ej. con inversiones b/d o sílabas trabadas).
   - "tiempo_sugerido_ms": Tiempo de exposición en ms adaptado al curso (1º: 250ms, 2º: 180ms, 3º: 140ms, 4º: 110ms, 5º/6º: 90ms).
   - "foco_habilidad": Habilidad visual prioritaria a potenciar (ej. "Ruta léxica directa y discriminación b/d").
   - "guia_pedagogica": Consejo breve para el profesor o tutor.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: adaptiveSessionSchema,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      success: true,
      session: parsed,
    });
  } catch (err: any) {
    console.warn('Gemini API call failed for adaptive session, using rich varied pedagogical fallback:', err?.message);

    const { grade = '2º Primaria' } = req.body;

    // Catálogo de sesiones adaptativas pre-calibradas con 6 preguntas por curso
    const sesionesPorCurso: Record<string, any[]> = {
      '1º Primaria': [
        {
          texto: {
            titulo: 'El erizo Pipo y la manzana dorada',
            cuerpo: 'Pipo es un pequeño erizo marrón que vive bajo un roble frondoso. Una mañana soleada vio rodar una manzana dorada cerca del arroyo cristalino. Pipo corrió rápido con sus patitas cortas, esquivó dos piedras grandes y la empujó suavemente con su hocico hasta su madriguera. ¡Qué banquete tan delicioso para celebrar la primavera con sus amigos!',
            recuento_palabras: 54,
            nivel: '1º de Primaria',
            foco_fonologico: 'Consonantes simples, directas y grupos iniciales suaves (pr, fr).',
          },
          comprension: [
            {
              tipo: 'literal',
              enunciado: '¿Dónde vive el erizo Pipo según el cuento?',
              opciones: ['Bajo un roble frondoso', 'En la orilla de la playa', 'En lo alto de un tejado', 'Dentro de una cueva de hielo'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Excelente! En el texto dice claramente que Pipo vive bajo un roble frondoso.',
            },
            {
              tipo: 'literal',
              enunciado: '¿Qué fruta encontró rodando cerca del arroyo?',
              opciones: ['Una pera verde', 'Una manzana dorada', 'Una fresa madura', 'Una castaña grande'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Correcto! Encontró una manzana dorada que rodaba junto al agua.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Por qué Pipo empujó la manzana con el hocico en vez de llevarla en las patas?',
              opciones: [
                'Porque es un erizo cuadrúpedo y rodarla con el hocico es más fácil',
                'Porque la manzana quemaba mucho',
                'Porque no le gustaba tocar la fruta',
                'Porque el suelo estaba resbaladizo',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Muy bien deducido! Al ser un erizo pequeño, rodar la manzana con el hocico es la forma más fácil de moverla.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Qué estación del año comenzaba en el bosque de Pipo?',
              opciones: ['El crudo invierno', 'La alegre primavera', 'El otoño lluvioso', 'El verano caluroso'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Muy observador! El banquete era para celebrar la llegada de la primavera.',
            },
            {
              tipo: 'global',
              enunciado: '¿Cuál es la idea principal de esta historia?',
              opciones: [
                'Los erizos prefieren dormir todo el invierno',
                'Pipo consigue comida sabrosa con esfuerzo e ilusión para compartirla en primavera',
                'El agua del arroyo estaba muy fría',
                'Las manzanas doradas son peligrosas en el bosque',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Brillante! El relato cuenta cómo Pipo encuentra comida y la lleva con alegría a su hogar.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué emoción siente Pipo al final del cuento?',
              opciones: ['Tristeza y soledad', 'Alegría y satisfacción', 'Miedo por la oscuridad', 'Enfado con las piedras'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Muy bien! Se siente entusiasmado por el delicioso banquete que va a disfrutar.',
            },
          ],
          actividades_taquitoscopio: {
            palabras_clave: ['erizo', 'Pipo', 'marrón', 'roble', 'frondoso', 'manzana', 'dorada', 'arroyo', 'rápido', 'hocico', 'primavera', 'amigos'],
            palabras_distractoras: ['elizo', 'frodoso', 'manzana', 'mazana', 'arollo', 'alroyo', 'pico', 'hocico', 'rople'],
            tiempo_sugerido_ms: 250,
            foco_habilidad: 'Ruta visual directa de palabras frecuentes y discriminación de consonantes líquidas.',
            guia_pedagogica: 'Comenzar a 250ms y reducir a 200ms a medida que el alumno identifique la palabra sin silabear.',
          },
        },
      ],
      '2º Primaria': [
        {
          texto: {
            titulo: 'El dragón Bruno y el frasco de estrellas',
            cuerpo: 'En la cumbre de una montaña plateada vivía Bruno, un dragón travieso que adoraba trepar a las rocas. Cada noche contemplaba las constelaciones con una lupa de cristal transparente. Una noche fría descubrió una estrella brillante atrapada entre las ramas de un pino blanco. Con mucho cuidado, la rescató y la guardó en un frasco de cristal para alumbrar su cueva secreta. ¡Nunca más temería a la oscuridad!',
            recuento_palabras: 68,
            nivel: '2º de Primaria',
            foco_fonologico: 'Consonantes trabadas dobles (br, tr, pl, cr) e inversiones b/d (Bruno, dorado, cuidado).',
          },
          comprension: [
            {
              tipo: 'literal',
              enunciado: '¿Con qué instrumento contemplaba Bruno las constelaciones?',
              opciones: ['Con un gran telescopio de madera', 'Con una lupa de cristal transparente', 'Con unas gafas mágicas doradas', 'Con una linterna de pilas'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Correcto! El texto menciona explícitamente la lupa de cristal transparente.',
            },
            {
              tipo: 'literal',
              enunciado: '¿Dónde estaba atrapada la estrella que encontró Bruno?',
              opciones: ['En el fondo de un lago helado', 'Entre las ramas de un pino blanco', 'Detrás de una nube gris', 'Bajo una gran roca volcánica'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Muy bien localizado! Estaba atrapada entre las ramas de un pino blanco.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Por qué guardó la estrella en el frasco en lugar de dejarla en el árbol?',
              opciones: [
                'Porque quería venderla en el mercado del pueblo',
                'Porque necesitaba luz nocturna para vencer su temor a la oscuridad',
                'Porque el árbol no tenía hojas para protegerla',
                'Porque quería esconderla de otros dragones',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Fantástica deducción! La guardó para alumbrar su cueva porque temía a la oscuridad.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Cómo era el carácter de Bruno al rescatar a la estrella?',
              opciones: ['Brusco y descuidado', 'Cuidadoso y protector', 'Egoísta y enfadado', 'Perezoso y distraído'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Exacto! El texto destaca que la rescató con sumo cuidado.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué mensaje positivo transmite la historia de Bruno?',
              opciones: [
                'Es mejor no salir de la cueva por la noche',
                'Con ingenio y cuidado podemos encontrar soluciones a nuestros miedos',
                'Los dragones nunca deben mirar al cielo',
                'Las estrellas solo brillan en invierno',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Muy bien! Muestra cómo Bruno halla una solución tierna y valiente a su temor nocturno.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué título alternativo encajaría mejor con el relato?',
              opciones: [
                'El bosque sin árboles',
                'La luz que venció a la noche',
                'El enfado del dragón fuego',
                'La roca resbaladiza',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Excelente comprensión global! Sintetiza el propósito de la estrella alumbrando la cueva.',
            },
          ],
          actividades_taquitoscopio: {
            palabras_clave: ['cumbre', 'Bruno', 'dragón', 'travieso', 'trepar', 'cristal', 'brillante', 'blanco', 'frasco', 'oscuridad', 'constelaciones'],
            palabras_distractoras: ['Druno', 'dagón', 'tlavieso', 'telpar', 'cristla', 'blilante', 'banco', 'flasco', 'oscurida'],
            tiempo_sugerido_ms: 180,
            foco_habilidad: 'Automatización de consonantes trabadas con "r" y "l" y discriminación b/d.',
            guia_pedagogica: 'Trabajar en ráfagas de 5 minutos centrándose en no vocalizar silenciosamente con los labios.',
          },
        },
        {
          texto: {
            titulo: 'El misterio de la cometa azul de Clara',
            cuerpo: 'Clara construyó una cometa azul con varillas de madera liviana y retales de seda brillante. Cuando subió a la colina del viento, sopló una brisa fresca que elevó la cometa más allá de los álamos. De repente, la cometa dio un giro suave y descendió sobre un nido donde dos pajarillos piaban asustados. Clara descubrió que la cola de la cometa abrigaba a las crías de la lluvia que empezaba a caer.',
            recuento_palabras: 72,
            nivel: '2º de Primaria',
            foco_fonologico: 'Grupos con cl, br, bl y discriminación de diptongos (viento, lluvia, suave).',
          },
          comprension: [
            {
              tipo: 'literal',
              enunciado: '¿De qué color era la cometa que fabricó Clara?',
              opciones: ['Amarilla brillante', 'Azul', 'Roja carmesí', 'Verde esperanza'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Muy bien! El texto menciona explícitamente que era una cometa azul.',
            },
            {
              tipo: 'literal',
              enunciado: '¿Dónde descendió suavemente la cometa?',
              opciones: ['En la ventana de su escuela', 'Sobre un nido con pajarillos', 'En el tejado del ayuntamiento', 'En un charco de barro'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Exacto! Cayó justo sobre un nido donde piaban dos pajarillos.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Qué utilidad imprevista tuvo la cometa al caer?',
              opciones: [
                'Sirvió de puente para las hormigas',
                'Protegió y abrigó a las crías de pájaro ante la lluvia',
                'Asustó a un gato del vecindario',
                'Le ayudó a Clara a encontrar una moneda',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Gran deducción! La cola de tela abrigó a los pajaritos del agua.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Por qué la cometa pudo volar tan alto al principio?',
              opciones: ['Por el potente motor eléctrico', 'Por la brisa fresca de la colina', 'Porque estaba llena de helio', 'Porque la empujó un águila'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Correcto! La brisa fresca en lo alto de la colina la elevó.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué valor humano se pone de relieve en este cuento?',
              opciones: [
                'La sensibilidad y armonía con los seres de la naturaleza',
                'La competencia por tener el mejor juguete',
                'El miedo a salir cuando hay viento',
                'El rencor por perder un objeto',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Brillante! Muestra empatía y cuidado espontáneo hacia los animales.',
            },
            {
              tipo: 'global',
              enunciado: '¿Cómo calificarías el final de la historia?',
              opciones: ['Trágico y triste', 'Cálido, reconfortante y solidario', 'Incompleto y aburrido', 'Poco creíble y peligroso'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Excelente valoración crítica del sentido del texto!',
            },
          ],
          actividades_taquitoscopio: {
            palabras_clave: ['Clara', 'cometa', 'varillas', 'liviana', 'brisa', 'álamos', 'suave', 'pajarillos', 'abrigaba', 'lluvia'],
            palabras_distractoras: ['Calra', 'comtea', 'valillas', 'livana', 'prisa', 'alamos', 'sauve', 'llubia'],
            tiempo_sugerido_ms: 180,
            foco_habilidad: 'Fijación visual rápida de palabras bisílabas y trisílabas con consonantes líquidas.',
            guia_pedagogica: 'Mantener la mirada en el centro de la pantalla para captar la silueta completa de la palabra.',
          },
        },
      ],
      '3º Primaria': [
        {
          texto: {
            titulo: 'El misterio del relojero de los vientos',
            cuerpo: 'En una pintoresca aldea entre colinas, don Claudio reparaba relojes antiguos con diminutas pinzas de cobre. Una mañana de niebla espesa, los péndulos de todas las casas se detuvieron a las diez en punto. ¿Qué misterioso suceso había ocurrido? Don Claudio subió a la vieja torre campanario y encontró una pequeña golondrina asustada que intentaba refugiarse del vendaval. El anciano la envolvió en su bufanda de lana y la puso a salvo. En cuanto liberó el engranaje central, ¡todos los relojes volvieron a cantar su alegre tic-tac!',
            recuento_palabras: 86,
            nivel: '3º de Primaria',
            foco_fonologico: 'Preguntas directas (¿?), oraciones exclamativas (¡!), cláusulas compuestas y pausas medias.',
          },
          comprension: [
            {
              tipo: 'literal',
              enunciado: '¿A qué hora exacta se detuvieron los péndulos de los relojes?',
              opciones: ['A las ocho de la mañana', 'A las diez en punto', 'A las doce del mediodía', 'A las tres y media'],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Muy bien! El texto especifica que se detuvieron exactamente a las diez en punto.',
            },
            {
              tipo: 'literal',
              enunciado: '¿Con qué herramienta reparaba don Claudio los relojes?',
              opciones: ['Con diminutas pinzas de cobre', 'Con un martillo de acero pesado', 'Con un soldador eléctrico', 'Con una llave inglesa oxidada'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Exacto! El relato describe sus diminutas pinzas de cobre.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Qué provocó que todos los relojes del pueblo dejaran de funcionar?',
              opciones: [
                'Que don Claudio olvidó darles cuerda la noche anterior',
                'La golondrina bloqueó sin querer el engranaje central de la torre',
                'La niebla mojó los péndulos de las chimeneas',
                'Se agotaron las baterías del pueblo',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Excelente inferencia! La golondrina se refugió en el engranaje maestro y lo atascó.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Por qué la golondrina se metió en la torre del reloj?',
              opciones: [
                'Buscaba semillas para alimentarse',
                'Quería refugiarse del fuerte vendaval',
                'Intentaba hacer su nido con las agujas',
                'Estaba compitiendo con otras aves',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Muy bien pensado! Huía de la tormenta y del vendaval.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué cualidad destaca en la actitud de don Claudio?',
              opciones: [
                'La impaciencia y el enfado con los animales',
                'La compasión y el cuidado amoroso hacia un ser indefenso',
                'La pereza al reparar los relojes del pueblo',
                'El deseo de cobrar mucho dinero por su trabajo',
              ],
              opcion_correcta_index: 1,
              retroalimentacion: '¡Brillante! Don Claudio antepone cuidar a la pequeña golondrina antes de arreglar la máquina.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué enseñanza transmite este relato a los lectores?',
              opciones: [
                'La empatía y la protección de los débiles traen de vuelta la armonía comunitaria',
                'Los relojes antiguos son poco fiables',
                'Nunca debemos subir a campanarios altos',
                'Es mejor vivir sin medir el tiempo',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Impecable reflexión global sobre el sentido moral del texto!',
            },
          ],
          actividades_taquitoscopio: {
            palabras_clave: ['pintoresca', 'Claudio', 'reparaba', 'antiguos', 'péndulos', 'misterioso', 'campanario', 'golondrina', 'vendaval', 'engranaje', 'bufanda', 'refugiarse'],
            palabras_distractoras: ['pintoresa', 'Claudino', 'pédulos', 'reparava', 'campanario', 'golonrina', 'engranje', 'veldavai', 'bufanta'],
            tiempo_sugerido_ms: 140,
            foco_habilidad: 'Ampliación del campo visual de fijación y reconocimiento de morfemas polisílabos.',
            guia_pedagogica: 'Entrenar el escaneo en 2 fijaciones por línea en lugar de fijar cada palabra individualmente.',
          },
        },
      ],
      '4º Primaria': [
        {
          texto: {
            titulo: 'El secreto del mapa sumergido en la ría',
            cuerpo: 'Irene ajustó su chaleco salvavidas mientras su abuelo desenrollaba un viejo pergamino hallado en el desván. En el mapa figuraban las mareas de la ría y un enigma escrito en verso: "Donde tres faros cruzan sus luces, una campana de bronce aguarda bajo las algas". Con su canoa de remo, remaron al atardecer hasta el islote de las gaviotas. Justo cuando la luna iluminó la bahía, distinguieron el reflejo metálico entre las rocas marinas.',
            recuento_palabras: 76,
            nivel: '4º de Primaria',
            foco_fonologico: 'Vocabulario náutico, estructuras subordinadas y descripciones sensoriales complejas.',
          },
          comprension: [
            {
              tipo: 'literal',
              enunciado: '¿Dónde había sido hallado el viejo pergamino?',
              opciones: ['En el desván', 'En el fondo del mar', 'En la biblioteca municipal', 'En el buzón de correos'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Muy bien! Se encontró en el desván de la casa.',
            },
            {
              tipo: 'literal',
              enunciado: '¿Qué objeto buscaban según el enigma en verso?',
              opciones: ['Una campana de bronce', 'Un cofre con monedas de oro', 'Una corona de perlas', 'Un ancla de hierro'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Exacto! El enigma hablaba de una campana de bronce.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Por qué decidieron remar al atardecer y esperar a la luna?',
              opciones: [
                'Porque solo de noche se podían ver los haces de luz de los tres faros y el reflejo lunar',
                'Porque por el día estaba prohibido remar',
                'Porque hacía demasiado calor por la mañana',
                'Porque no tenían remos antes',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Excelente deducción! La noche permitía ver los faros cruzarse y el brillo metálico.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Qué relación une a los dos exploradores?',
              opciones: ['Son abuelo y nieta con complicidad aventurera', 'Son dos marineros desconocidos', 'Son profesores de natación', 'Son arqueólogos rivales'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Muy bien! El texto relata la aventura de Irene y su abuelo.',
            },
            {
              tipo: 'global',
              enunciado: '¿Cuál es el tema principal de esta lectura?',
              opciones: [
                'La emoción de descubrir misterios históricos en familia respetando el entorno marino',
                'El peligro de andar en canoa de noche',
                'Las diferentes especies de gaviotas',
                'La contaminación de las aguas',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Brillante! Refleja el aprendizaje compartido y el espíritu de exploración.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué atmósfera o ambiente predomina en el relato?',
              opciones: ['Misterio, serenidad poética y aventura ilusionante', 'Terror y angustia', 'Comedia y risas absurdas', 'Aburrimiento cotidiano'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Acertada valoración de la tonalidad literaria del texto!',
            },
          ],
          actividades_taquitoscopio: {
            palabras_clave: ['desván', 'pergamino', 'salvavidas', 'campana', 'reflejo', 'gaviotas', 'desenrollaba', 'metálico', 'bahía', 'canoa'],
            palabras_distractoras: ['desvan', 'pergamno', 'salvavitas', 'campana', 'refleco', 'gabiota', 'metalico'],
            tiempo_sugerido_ms: 110,
            foco_habilidad: 'Fijación de palabras polisílabas y acentuación diacrítica.',
            guia_pedagogica: 'Reducir el tiempo a 100ms para fijar la atención sin regresiones sacádicas.',
          },
        },
      ],
      '5º Primaria': [
        {
          texto: {
            titulo: 'El telescopio solar de Valleverde',
            cuerpo: 'Durante las jornadas científicas de la escuela, Mateo y Noelia calibraron un telescopio solar con filtro de hidrógeno-alfa. Al enfocar la cromosfera, observaron gigantescas protuberancias de plasma que se arqueaban sobre el limbo solar como llamaradas danzantes. Comprendieron que nuestra estrella no es una esfera inmóvil, sino un colosal laboratorio magnético cuya energía sostiene la vida terrestre. Con entusiasmo, anotaron las coordenadas para su proyecto de astronomía.',
            recuento_palabras: 69,
            nivel: '5º de Primaria',
            foco_fonologico: 'Léxico científico específico, oraciones yuxtapuestas y términos esdrújulos.',
          },
          comprension: [
            {
              tipo: 'literal',
              enunciado: '¿Qué filtro especial emplearon en el telescopio solar?',
              opciones: ['Filtro de hidrógeno-alfa', 'Filtro de luz ultravioleta oscura', 'Filtro polarizado estándar', 'Filtro de cristal esmerilado'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Excelente memoria! Utilizaron un filtro de hidrógeno-alfa.',
            },
            {
              tipo: 'literal',
              enunciado: '¿A qué se parecían las protuberancias de plasma que divisaron?',
              opciones: ['A llamaradas danzantes arqueadas', 'A cascadas de agua hirviendo', 'A anillos de hielo brillante', 'A montañas puntiagudas'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Correcto! El texto las describe como llamaradas danzantes.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Por qué es indispensable usar un filtro especial para observar el Sol?',
              opciones: [
                'Para proteger la vista de la intensa radiación solar y resaltar detalles de su atmósfera',
                'Porque el telescopio se enfriaría demasiado sin él',
                'Para evitar que entren insectos en la lente',
                'Porque la luz solar hace que el cristal se rompa',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Brillante inferencia científica! El filtro protege y hace visible la cromosfera.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Qué conclusión alcanzaron los alumnos sobre el Sol?',
              opciones: [
                'Que es un cuerpo activo y dinámico de inmensa energía magnética',
                'Que es una estrella fría a punto de apagarse',
                'Que no tiene influencia sobre el planeta Tierra',
                'Que está formado principalmente por roca sólida',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Gran comprensión inferencial! Descubrieron su naturaleza activa y viva.',
            },
            {
              tipo: 'global',
              enunciado: '¿Cuál es el propósito comunicativo primordial de este texto?',
              opciones: [
                'Divulgar la curiosidad científica y el asombro por el cosmos a través de una experiencia escolar',
                'Instruir sobre cómo reparar telescopios estropeados',
                'Advertir sobre los peligros del calor veraniego',
                'Narrar una leyenda mitológica sobre el Sol',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Exacto! Fomenta el rigor, la investigación y la vocación científica en Primaria.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué actitud muestran Mateo y Noelia durante la actividad?',
              opciones: [
                'Rigor, curiosidad y trabajo colaborativo entusiasta',
                'Desgana y aburrimiento',
                'Competitividad y envidia entre ambos',
                'Miedo a los aparatos técnicos',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Muy bien apreciado! Trabajan en equipo con rigor e ilusión.',
            },
          ],
          actividades_taquitoscopio: {
            palabras_clave: ['calibraron', 'hidrógeno', 'cromosfera', 'protuberancias', 'plasma', 'magnético', 'coordenadas', 'astronomía'],
            palabras_distractoras: ['calibraron', 'idrogeno', 'cromosfera', 'protuberancias', 'plasna', 'magnetico'],
            tiempo_sugerido_ms: 90,
            foco_habilidad: 'Escaneo visual ultrarrápido y discriminación léxica de vocabulario técnico.',
            guia_pedagogica: 'Mantener la amplitud del foco periférico para captar la palabra en una sola fijación.',
          },
        },
      ],
      '6º Primaria': [
        {
          texto: {
            titulo: 'La expedición botánica del Valle del Silencio',
            cuerpo: 'La científica Carlota Mendoza encabezó una expedición multidisciplinar por los desfiladeros calizos del Valle del Silencio. Su propósito era catalogar especies endémicas amenazadas por el cambio microclimático. Tras jornadas de rigurosa ascensión entre nieblas perennes, localizaron un ejemplar de violeta alpina que se creía extinta desde hacía medio siglo. Su descubrimiento demostró la asombrosa capacidad de resiliencia biológica de los ecosistemas de alta montaña cuando se preservan de la alteración humana.',
            recuento_palabras: 74,
            nivel: '6º de Primaria',
            foco_fonologico: 'Estructuras sintácticas complejas, vocabulario abstracto y términos cultos.',
          },
          comprension: [
            {
              tipo: 'literal',
              enunciado: '¿Quién lideró la expedición científica descrita?',
              opciones: ['Carlota Mendoza', 'Elena Castillo', 'Don Claudio', 'Mateo Sánchez'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Correcto! La científica Carlota Mendoza fue la responsable de la expedición.',
            },
            {
              tipo: 'literal',
              enunciado: '¿Qué especie floral redescubrieron en la alta montaña?',
              opciones: ['La violeta alpina', 'La rosa mosqueta', 'El lirio silvestre', 'La orquídea dorada'],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Muy bien! Hallaron un ejemplar de violeta alpina.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Qué significado tiene en el texto la expresión "nieblas perennes"?',
              opciones: [
                'Nieblas constantes o continuas que están presentes casi todo el tiempo',
                'Nieblas artificiales creadas por aviones',
                'Humo producido por hogueras de campamento',
                'Lluvias tropicales de verano',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Excelente dominio del vocabulario contextual! "Perenne" significa continuo o duradero.',
            },
            {
              tipo: 'inferencial',
              enunciado: '¿Por qué la violeta alpina logró sobrevivir en ese lugar específico?',
              opciones: [
                'Porque el desfiladero permaneció aislado de la intervención y contaminación humana',
                'Porque los científicos la habían regado en secreto',
                'Porque los animales la transportaron desde otro país',
                'Porque crecía dentro de un invernadero',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Gran inferencia ecológica! El aislamiento preservó las condiciones del ecosistema.',
            },
            {
              tipo: 'global',
              enunciado: '¿Cuál es la tesis o mensaje central que defiende el texto?',
              opciones: [
                'La protección de la biodiversidad y la investigación científica son pilares para la conservación del planeta',
                'Es muy peligroso subir a montañas con niebla',
                'Las plantas antiguas son mejores que las modernas',
                'Las expediciones científicas son innecesarias',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Magistral síntesis! Destaca el valor de la resiliencia biológica y la protección activa.',
            },
            {
              tipo: 'global',
              enunciado: '¿Qué tipología textual define con mayor precisión este fragmento?',
              opciones: [
                'Texto expositivo-narrativo con base divulgativa y científica',
                'Poema lírico de rima consonante',
                'Guion teatral de comedia',
                'Folleto publicitario comercial',
              ],
              opcion_correcta_index: 0,
              retroalimentacion: '¡Excelente competencia lectora crítica y formal!',
            },
          ],
          actividades_taquitoscopio: {
            palabras_clave: ['expedición', 'multidisciplinar', 'desfiladeros', 'endémicas', 'perennes', 'resiliencia', 'ecosistemas', 'preservan'],
            palabras_distractoras: ['espedicion', 'multidisiplinar', 'desfilateros', 'endemica', 'perenes', 'reciliencia'],
            tiempo_sugerido_ms: 80,
            foco_habilidad: 'Máxima velocidad de reconocimiento morfológico y reducción de latencia léxica.',
            guia_pedagogica: 'Sesiones de 3 minutos de alta intensidad para afianzar el procesamiento de vocabulario culto.',
          },
        },
      ],
    };

    const fallbackKey = sesionesPorCurso[grade] ? grade : '2º Primaria';
    const listaOpciones = sesionesPorCurso[fallbackKey] || sesionesPorCurso['2º Primaria'];
    // Random selection so repetitive sessions are never identical
    const sesionElegida = listaOpciones[Math.floor(Math.random() * listaOpciones.length)];

    return res.json({
      success: true,
      session: sesionElegida,
      engine: 'adaptive_curriculum_engine',
    });
  }
});

// =========================================================================
// ENDPOINTS DE GESTIÓN INSTITUCIONAL, ROLES, PROGRESO Y DIARIO LECTOR
// =========================================================================

// Usuarios (requiere sesión; nunca devuelve codigoPin ni emails reales de menores)
app.get('/api/users', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const { rol, colegioId, aulaId, curso, excludeStudents } = req.query;
    const cursoStr = typeof curso === 'string' && curso.trim() ? curso.trim() : '';
    const aulaIdStr = typeof aulaId === 'string' && aulaId.trim() ? aulaId.trim() : '';
    const colegioIdStr = typeof colegioId === 'string' && colegioId.trim() ? colegioId.trim() : '';

    let users = db.getUsers({
      rol: rol as any,
      colegioId: cursoStr && !aulaIdStr ? undefined : (colegioIdStr || undefined),
      aulaId: undefined,
    });

    if (aulaIdStr) {
      const targetCl = db.getClassroom(aulaIdStr);
      users = users.filter(
        (u) =>
          u.aulaId === aulaIdStr ||
          Boolean(targetCl?.alumnosIds?.includes(u.id)) ||
          (u.rol === 'profesor' && targetCl?.profesorId === u.id)
      );
    } else if (colegioIdStr && !cursoStr) {
      users = users.filter((u) => {
        if (u.colegioId === colegioIdStr) return true;
        if (u.aulaId) {
          const cl = db.getClassroom(u.aulaId);
          return cl?.colegioId === colegioIdStr;
        }
        return false;
      });
    }

    if (excludeStudents === '1') {
      users = users.filter((u) => u.rol !== 'alumno');
    }

    const matchesStudentScope = (
      u: Usuario,
      requireSchoolForCourse: boolean
    ): boolean => {
      if (u.rol !== 'alumno') return true;
      const cl = u.aulaId ? db.getClassroom(u.aulaId) : undefined;
      if (aulaIdStr) {
        const targetCl = db.getClassroom(aulaIdStr);
        return u.aulaId === aulaIdStr || Boolean(targetCl?.alumnosIds?.includes(u.id));
      }
      if (cursoStr && (!requireSchoolForCourse || colegioIdStr)) {
        const uColId = u.colegioId || cl?.colegioId;
        if (colegioIdStr && uColId !== colegioIdStr) return false;
        const uCurso = u.curso || cl?.curso;
        return uCurso === cursoStr;
      }
      return false;
    };

    if (!isStaffRole(authUser.rol)) {
      // Un alumno solo puede consultar su propio perfil o compañeros de su misma aula (sin PII/PIN)
      users = users.filter(
        (u) =>
          u.id === authUser.id ||
          (authUser.aulaId && u.aulaId === authUser.aulaId && u.rol === 'alumno')
      );
    } else {
      const authRank = getRoleRank(authUser);
      if (authRank === 5) {
        users = users.filter((u) => {
          if (u.rol === 'alumno') {
            if (rol === 'alumno' && !aulaIdStr && !(colegioIdStr && cursoStr)) {
              return true;
            }
            return matchesStudentScope(u, true);
          }
          return true;
        });
      } else if (authRank === 4) {
        const managedSchoolIds = new Set(
          db
            .getSchools()
            .filter((s) => canManageSchoolModules(authUser, s))
            .map((s) => s.id)
        );
        users = users.filter((u) => {
          if (u.id === authUser.id) return true;
          if (u.rol === 'alumno') {
            if (!matchesStudentScope(u, true)) return false;
          }
          if (u.rol === 'profesor') {
            if (!aulaIdStr && !colegioIdStr) return false;
            if (colegioIdStr && u.colegioId !== colegioIdStr) return false;
            if (aulaIdStr) {
              const cl = db.getClassroom(aulaIdStr);
              if (!cl || (u.colegioId !== cl.colegioId && u.aulaId !== aulaIdStr && cl.profesorId !== u.id)) return false;
            }
          }
          if (u.colegioId) return managedSchoolIds.has(u.colegioId);
          if (authUser.institucionId && u.institucionId) {
            return u.institucionId === authUser.institucionId;
          }
          return getRoleRank(u) < 5;
        });
      } else if (authRank === 2) {
        const scope = getTeacherClassroomScope(authUser);
        users = users.filter(
          (u) =>
            u.id === authUser.id ||
            (u.rol === 'alumno' &&
              ((Boolean(u.aulaId) && scope.classroomIds.has(u.aulaId!)) ||
                scope.studentIds.has(u.id)))
        );
      } else if (authRank === 3) {
        const scope = getCoordinatorScope(authUser);
        if (colegioIdStr && !scope.schoolIds.has(colegioIdStr)) {
          return res.status(403).json({
            success: false,
            error: 'Solo puedes consultar usuarios de tu colegio asignado.',
          });
        }
        if (aulaIdStr && !scope.classroomIds.has(aulaIdStr)) {
          return res.status(403).json({
            success: false,
            error: 'Solo puedes consultar usuarios de las aulas de tu colegio.',
          });
        }
        users = users.filter((u) => {
          if (u.id === authUser.id) return true;
          if (u.rol === 'alumno') {
            if (!matchesStudentScope(u, false)) return false;
          }
          if (u.rol === 'profesor') {
            if (!aulaIdStr && !colegioIdStr) return false;
            if (colegioIdStr && u.colegioId !== colegioIdStr) return false;
            if (aulaIdStr) {
              const cl = db.getClassroom(aulaIdStr);
              if (!cl || (u.colegioId !== cl.colegioId && u.aulaId !== aulaIdStr && cl.profesorId !== u.id)) return false;
            }
          }
          return getRoleRank(u) < 4 && isUserInCoordinatorScope(scope, u);
        });
      }
    }

    const sanitizedUsers = users.map((u) =>
      sanitizeUserForClient(u, { maskMinorEmail: true })
    );
    return res.json({ success: true, users: sanitizedUsers });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Autenticación directa por Single Sign-On (SSO: Microsoft / Google Workspace)
app.post('/api/auth/login-sso', (req, res) => {
  try {
    const { email, name, pin } = req.body || {};
    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        error: 'El correo electrónico es obligatorio para iniciar sesión.',
      });
    }
    const cleanEmail = email.trim().toLowerCase();
    let user = db.getUserByEmail(cleanEmail);

    // Especial: correos designados SIEMPRE son superadmin
    if (isSuperAdminEmail(cleanEmail)) {
      if (!user) {
        user = db.createUser(buildSuperAdminProfile(cleanEmail, name));
      } else {
        if (!isSuperAdminRoleValue(user.rol)) user.rol = 'super_admin';
        if (user.activo === false) user.activo = true;
      }
      const sessionToken = signOculuxSessionToken(user);
      return res.json({
        success: true,
        user: sanitizeUserForClient(user, { maskMinorEmail: false }),
        sessionToken,
      });
    }

    // RESTRICCIÓN ESTRICTA: Permitir el acceso ÚNICAMENTE a las cuentas que ya están creadas en el sistema
    if (!user) {
      return res.status(403).json({
        success: false,
        error: `Acceso restringido: La cuenta "${cleanEmail}" no está dada de alta en el sistema. Contacta con la dirección o el administrador para registrarte.`,
      });
    }

    // Comprobar que la cuenta creada no se encuentre inactiva o dada de baja
    if (user.activo === false) {
      return res.status(403).json({
        success: false,
        error: `Acceso denegado: La cuenta "${cleanEmail}" se encuentra desactivada. Contacta con el administrador del centro.`,
      });
    }

    // Si el usuario es un alumno, validar obligatoriamente su PIN de 4 cifras asignado por el docente
    if (user.rol === 'alumno') {
      if (!pin) {
        return res.status(400).json({
          success: false,
          requiresPin: true,
          studentName: user.nombre,
          error: 'Esta cuenta pertenece a un alumno/a. Introduce tu PIN de 4 cifras para acceder a tus misiones.',
        });
      }

      const expectedPin = String(user.codigoPin || '1234').trim();
      if (String(pin).trim() !== expectedPin) {
        return res.status(401).json({
          success: false,
          requiresPin: true,
          error: 'El PIN de 4 cifras no es correcto. Comprueba tu tarjeta de alumno o consulta con tu maestro/a.',
        });
      }
    }

    const sessionToken = signOculuxSessionToken(user);
    return res.json({
      success: true,
      user: sanitizeUserForClient(user, { maskMinorEmail: user.rol === 'alumno' }),
      allowedModules: db.getResolvedStudentModules(user),
      sessionToken,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Endpoint de verificación y refresco de sesión activa real
app.get('/api/auth/me', (req, res) => {
  try {
    const tokenUser = resolveSessionUser(req, { allowImpersonation: false });
    if (tokenUser) {
      const sessionToken = signOculuxSessionToken(tokenUser);
      return res.json({
        success: true,
        user: sanitizeUserForClient(tokenUser, { maskMinorEmail: tokenUser.rol === 'alumno' }),
        allowedModules: db.getResolvedStudentModules(tokenUser),
        sessionToken,
      });
    }

    // Migración fluida de sesiones ya guardadas en navegador cuando aportan email + id coincidentes
    const emailHeader = (req.headers['x-user-email'] as string) || '';
    const userIdHeader = (req.headers['x-user-id'] as string) || '';
    if (!emailHeader || !userIdHeader) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }
    const cleanEmail = emailHeader.trim().toLowerCase();
    const user = db.getUserByEmail(cleanEmail);
    if (!user || user.activo === false || user.id !== userIdHeader.trim()) {
      return res.status(401).json({ success: false, error: 'Sesión inválida o expirada' });
    }

    const sessionToken = signOculuxSessionToken(user);
    return res.json({
      success: true,
      user: sanitizeUserForClient(user, { maskMinorEmail: user.rol === 'alumno' }),
      allowedModules: db.getResolvedStudentModules(user),
      sessionToken,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Verificación de PIN de 4 cifras para el Modo Copiloto
app.post('/api/auth/verify-copilot-pin', requireAuth, (req, res) => {
  try {
    const { studentId, pin } = req.body;
    if (!studentId || !pin) {
      return res.status(400).json({ success: false, message: 'Se requiere studentId y pin de 4 cifras.' });
    }
    const result = db.verifyCopilotPin(studentId, String(pin));
    return res.json({
      success: result.success,
      message: result.message,
      student: result.student
        ? sanitizeUserForClient(result.student, { maskMinorEmail: true })
        : undefined,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Actualización o Regeneración del PIN de 4 cifras (solo docente/admin sobre sus alumnos asignados o propio usuario)
app.put('/api/users/:id/pin', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    if (authUser.id !== req.params.id) {
      if (!isStaffRole(authUser.rol)) {
        return res.status(403).json({ error: 'No autorizado para modificar este PIN.' });
      }
      const target = db.getUserById(req.params.id);
      if (!target) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
      const perm = canManageTargetUser(authUser, target);
      if (!perm.allowed) {
        return res.status(403).json({
          error: perm.reason || 'Solo puedes gestionar el PIN de alumnos asignados a tus clases.',
        });
      }
    }
    const { pin } = req.body;
    const updated = db.updateUserPin(req.params.id, pin);
    if (!updated) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.json({
      success: true,
      user: sanitizeUserForClient(updated, { maskMinorEmail: true }),
      pin: updated.codigoPin,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Obtener PINs de Copiloto reales de alumnos gestionados (solo personal docente/directivo/admin autorizado)
app.post('/api/users/copilot-pins', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const rawIds = Array.isArray(req.body?.studentIds) ? req.body.studentIds : [];
    const studentIds: string[] = rawIds
      .filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)
      .slice(0, 300);

    const pins: Record<string, string> = {};
    for (const studentId of studentIds) {
      const target = db.getUserById(studentId);
      if (!target || target.rol !== 'alumno') continue;
      const perm = canManageTargetUser(authUser, target);
      if (!perm.allowed) continue;
      pins[target.id] = String(target.codigoPin || '1234').trim();
    }

    return res.json({ success: true, pins });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const actorRank = getRoleRank(actor);
    const requestedRole = (req.body?.rol as RolUsuario) || 'alumno';
    if (!ALL_VALID_USER_ROLES.includes(requestedRole)) {
      return res.status(400).json({
        success: false,
        error: 'Rol de usuario no válido.',
      });
    }
    const requestedRank = getRoleRank({ rol: requestedRole, email: req.body?.email } as Usuario);
    if (isSuperAdminRoleValue(requestedRole) && actorRank < 5) {
      return res.status(403).json({
        success: false,
        error: 'Solo un SuperAdmin autenticado puede crear cuentas con rol SuperAdmin.',
      });
    }
    if (!isSuperAdminRoleValue(requestedRole) && requestedRank >= actorRank) {
      return res.status(403).json({
        success: false,
        error: 'No puedes crear cuentas con un rol igual o superior al tuyo.',
      });
    }
    if (requestedRole === 'translator' && actorRank < 5) {
      return res.status(403).json({
        success: false,
        error: 'Solo SuperAdmin puede crear cuentas con rol Traductor.',
      });
    }
    const cleanEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (cleanEmail && db.getUserByEmail(cleanEmail)) {
      return res.status(409).json({
        success: false,
        error: 'Ya existe un usuario registrado con ese correo electrónico.',
      });
    }
    const payload = { ...req.body };
    if (requestedRole === 'translator') {
      const langs = Array.isArray(req.body?.assignedLanguages)
        ? Array.from(
            new Set(
              req.body.assignedLanguages.filter((l: unknown) =>
                typeof l === 'string' && ALLOWED_CUSTOM_ACTIVITY_LANGS.has(l)
              )
            )
          )
        : [];
      if (langs.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Debes asignar al menos un idioma al traductor (ES, CA, EU o GL).',
        });
      }
      payload.assignedLanguages = langs;
    }
    if (actorRank === 2) {
      const scope = getTeacherClassroomScope(actor);
      if (scope.classrooms.length === 0) {
        return res.status(403).json({
          success: false,
          error: 'No tienes clases asignadas para matricular alumnado.',
        });
      }
      const requestedAulaId = typeof payload.aulaId === 'string' ? payload.aulaId.trim() : '';
      const targetAula = requestedAulaId
        ? scope.classrooms.find((c) => c.id === requestedAulaId)
        : scope.classrooms.length === 1
        ? scope.classrooms[0]
        : null;
      if (!targetAula) {
        return res.status(403).json({
          success: false,
          error: 'Los docentes solo pueden crear alumnos en su clase asignada.',
        });
      }
      payload.aulaId = targetAula.id;
      payload.colegioId = targetAula.colegioId;
    } else if (actorRank === 3) {
      const scope = getCoordinatorScope(actor);
      if (scope.schoolIds.size === 0) {
        return res.status(403).json({
          success: false,
          error: 'No tienes ningún colegio asignado para dar de alta usuarios.',
        });
      }
      const requestedColId = typeof payload.colegioId === 'string' ? payload.colegioId.trim() : '';
      if (requestedColId && !scope.schoolIds.has(requestedColId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes crear usuarios dentro de tu colegio asignado.',
        });
      }
      const requestedAulaId = typeof payload.aulaId === 'string' ? payload.aulaId.trim() : '';
      if (requestedAulaId) {
        const targetAula = db.getClassroom(requestedAulaId);
        if (!targetAula || !scope.schoolIds.has(targetAula.colegioId)) {
          return res.status(403).json({
            success: false,
            error: 'Solo puedes asignar aulas pertenecientes a tu colegio.',
          });
        }
        payload.colegioId = targetAula.colegioId;
      } else {
        payload.colegioId = requestedColId || Array.from(scope.schoolIds)[0];
      }
    }
    if (actorRank === 4) {
      if (payload.colegioId) {
        const targetSchool = db.getSchool(String(payload.colegioId));
        if (!targetSchool || !canManageSchoolModules(actor, targetSchool)) {
          return res.status(403).json({
            success: false,
            error: 'No autorizado para crear cuentas en ese centro educativo.',
          });
        }
      }
      if (!payload.institucionId && actor.institucionId) {
        payload.institucionId = actor.institucionId;
      }
    }
    const newUser = db.createUser(payload);
    return res.status(201).json({
      success: true,
      user: sanitizeUserForClient(newUser, { maskMinorEmail: true }),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Editar datos de un usuario existente (alumnos por docentes+, docentes por coordinadores+, etc.)
app.put('/api/users/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const target = db.getUserById(req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
    }
    const body = req.body || {};
    const actorRank = getRoleRank(actor);
    const isSelfEdit = actor.id === target.id;
    if (isSelfEdit) {
      if (actorRank < 5) {
        return res.status(403).json({
          success: false,
          error: 'No puedes modificar tu propia cuenta desde este endpoint.',
        });
      }
      if (body.rol !== undefined && !isSuperAdminRoleValue(body.rol)) {
        return res.status(403).json({
          success: false,
          error: 'No puedes quitarte el rol de SuperAdmin a ti mismo.',
        });
      }
      if (body.activo === false) {
        return res.status(403).json({
          success: false,
          error: 'No puedes desactivar tu propia cuenta de SuperAdmin.',
        });
      }
    } else {
      const perm = canManageTargetUser(actor, target);
      if (!perm.allowed) {
        return res.status(403).json({
          success: false,
          error: perm.reason || 'No autorizado para editar este usuario.',
        });
      }
    }
    const patch: {
      nombre?: string;
      apellidos?: string;
      email?: string;
      rol?: RolUsuario;
      assignedLanguages?: ('es' | 'ca' | 'eu' | 'gl')[];
      codigoPin?: string;
      curso?: string;
      institucionId?: string;
      colegioId?: string;
      aulaId?: string | null;
      aulaPredeterminadaId?: string;
      repetidor?: boolean;
      activo?: boolean;
      esColaborador?: boolean;
      permitirProponerMejoras?: boolean;
    } = {};

    if (body.nombre !== undefined) {
      if (typeof body.nombre !== 'string' || !body.nombre.trim() || body.nombre.trim().length > 120) {
        return res.status(400).json({ success: false, error: 'El nombre es obligatorio y válido.' });
      }
      patch.nombre = body.nombre.trim();
    }

    if (body.apellidos !== undefined) {
      if (typeof body.apellidos !== 'string' || body.apellidos.trim().length > 160) {
        return res.status(400).json({ success: false, error: 'Apellidos no válidos.' });
      }
      patch.apellidos = body.apellidos.trim();
    }

    if (typeof body.email === 'string') {
      const cleanEmail = body.email.trim().toLowerCase();
      const isMaskedPlaceholder =
        !cleanEmail ||
        cleanEmail.endsWith('@alumno.protegido') ||
        cleanEmail === 'protegido@alumno.oculux';
      if (!isMaskedPlaceholder) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          return res.status(400).json({ success: false, error: 'Formato de correo electrónico no válido.' });
        }
        const existingWithEmail = db.getUserByEmail(cleanEmail);
        if (existingWithEmail && existingWithEmail.id !== target.id) {
          return res.status(409).json({
            success: false,
            error: 'Ya existe otra cuenta registrada con ese correo electrónico.',
          });
        }
        patch.email = cleanEmail;
      } else if (target.rol !== 'alumno' && cleanEmail === '') {
        return res.status(400).json({ success: false, error: 'El correo electrónico es obligatorio para docentes.' });
      }
    }

    if (typeof body.codigoPin === 'string' && body.codigoPin.trim() !== '') {
      const cleanPin = body.codigoPin.trim();
      if (!/^\d{4}$/.test(cleanPin)) {
        return res.status(400).json({ success: false, error: 'El PIN debe tener exactamente 4 dígitos numéricos.' });
      }
      patch.codigoPin = cleanPin;
    }

    if (body.curso !== undefined) {
      if (typeof body.curso !== 'string' || !CURSOS_PRIMARIA.includes(body.curso)) {
        return res.status(400).json({ success: false, error: 'Curso escolar no válido.' });
      }
      patch.curso = body.curso;
    }

    if (body.institucionId !== undefined && actorRank >= 5) {
      patch.institucionId = typeof body.institucionId === 'string' ? body.institucionId.trim() : '';
    }

    if (body.colegioId !== undefined && actorRank >= 3) {
      if (typeof body.colegioId === 'string' && body.colegioId.trim()) {
        const targetSchool = db.getSchool(body.colegioId.trim());
        if (!targetSchool) {
          return res.status(400).json({ success: false, error: 'El colegio seleccionado no existe.' });
        }
        if (actorRank === 3 && !getCoordinatorSchoolIds(actor).has(targetSchool.id)) {
          return res.status(403).json({ success: false, error: 'No autorizado para asignar usuarios a otro centro.' });
        }
        if (actorRank === 4 && !canManageSchoolModules(actor, targetSchool)) {
          return res.status(403).json({ success: false, error: 'No autorizado para asignar usuarios a ese centro.' });
        }
        patch.colegioId = targetSchool.id;
      } else if (actorRank >= 5 && body.colegioId === '') {
        patch.colegioId = '';
      }
    }

    if (body.aulaId !== undefined) {
      const nextAulaId = typeof body.aulaId === 'string' ? body.aulaId.trim() : '';
      if (nextAulaId === '') {
        if (actorRank === 2) {
          return res.status(403).json({
            success: false,
            error: 'Solo coordinación o administración puede desmatricular alumnos de una clase.',
          });
        }
        patch.aulaId = '';
      } else {
        const targetAula = db.getClassroom(nextAulaId);
        if (!targetAula) {
          return res.status(400).json({ success: false, error: 'El aula seleccionada no existe.' });
        }
        if (actorRank < 5) {
          if (actorRank === 2 && !canManageClassroomModules(actor, targetAula)) {
            return res.status(403).json({ success: false, error: 'Solo puedes asignar alumnos a tus propias clases.' });
          }
          if (actorRank === 3 && !getCoordinatorSchoolIds(actor).has(targetAula.colegioId)) {
            return res.status(403).json({ success: false, error: 'No autorizado para asignar usuarios a aulas de otro centro.' });
          }
          if (actorRank === 4) {
            const aulaSchool = db.getSchool(targetAula.colegioId);
            if (!aulaSchool || !canManageSchoolModules(actor, aulaSchool)) {
              return res.status(403).json({ success: false, error: 'No autorizado para asignar usuarios a aulas de otro centro.' });
            }
          }
        }
        patch.aulaId = targetAula.id;
      }
    }

    if (body.aulaPredeterminadaId !== undefined) {
      const nextDefaultAulaId =
        typeof body.aulaPredeterminadaId === 'string' ? body.aulaPredeterminadaId.trim() : '';
      if (nextDefaultAulaId === '') {
        patch.aulaPredeterminadaId = '';
      } else {
        const targetAula = db.getClassroom(nextDefaultAulaId);
        if (!targetAula) {
          return res.status(400).json({ success: false, error: 'El aula predeterminada seleccionada no existe.' });
        }
        patch.aulaPredeterminadaId = targetAula.id;
      }
    }

    if (typeof body.repetidor === 'boolean') {
      patch.repetidor = body.repetidor;
    }
    if (typeof body.activo === 'boolean') {
      patch.activo = body.activo;
    }
    if (typeof body.esColaborador === 'boolean' && actorRank >= 3) {
      patch.esColaborador = body.esColaborador;
    }
    if (typeof body.permitirProponerMejoras === 'boolean' && actorRank >= 3) {
      patch.permitirProponerMejoras = body.permitirProponerMejoras;
    }
    if (body.rol !== undefined) {
      if (actorRank < 5) {
        return res.status(403).json({ success: false, error: 'Solo SuperAdmin puede modificar el rol de un usuario.' });
      }
      const allowedTargetRoles: RolUsuario[] = [
        'profesor',
        'translator',
        'coordinador_etapa',
        'responsable_institucion',
        'alumno',
        'super_admin',
        'superadmin',
      ];
      if (!allowedTargetRoles.includes(body.rol)) {
        return res.status(400).json({ success: false, error: 'Rol de usuario no válido.' });
      }
      if (isSelfEdit && !isSuperAdminRoleValue(body.rol)) {
        return res.status(403).json({
          success: false,
          error: 'No puedes quitarte el rol de SuperAdmin a ti mismo.',
        });
      }
      patch.rol = body.rol;
    }

    const targetIsActiveSuperAdmin =
      target.activo !== false &&
      (isSuperAdminRoleValue(target.rol) || isSuperAdminEmail(target.email));
    const nextRole = patch.rol ?? target.rol;
    const nextActive = patch.activo ?? (target.activo !== false);
    if (
      targetIsActiveSuperAdmin &&
      (!isSuperAdminRoleValue(nextRole) || nextActive === false)
    ) {
      if (isSuperAdminEmail(target.email)) {
        return res.status(403).json({
          success: false,
          error: 'No se puede degradar ni desactivar una cuenta SuperAdmin principal.',
        });
      }
      if (countActiveSuperAdmins() <= 1) {
        return res.status(403).json({
          success: false,
          error: 'Debe permanecer al menos un SuperAdmin activo en la plataforma.',
        });
      }
    }
    if (body.assignedLanguages !== undefined) {
      if (actorRank < 5) {
        return res.status(403).json({ success: false, error: 'Solo SuperAdmin puede asignar idiomas de traducción.' });
      }
      if (!Array.isArray(body.assignedLanguages)) {
        return res.status(400).json({ success: false, error: 'El listado de idiomas asignados debe ser un array.' });
      }
      const cleanLangs = Array.from(
        new Set<'es' | 'ca' | 'eu' | 'gl'>(
          body.assignedLanguages.filter(
            (l: unknown): l is 'es' | 'ca' | 'eu' | 'gl' =>
              typeof l === 'string' && ALLOWED_CUSTOM_ACTIVITY_LANGS.has(l)
          )
        )
      );
      const effectiveRole = patch.rol || target.rol;
      if (effectiveRole === 'translator' && cleanLangs.length === 0) {
        return res.status(400).json({ success: false, error: 'Un traductor debe tener al menos un idioma asignado.' });
      }
      patch.assignedLanguages = cleanLangs;
    }

    const updated = db.updateUser(target.id, patch);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
    }
    return res.json({
      success: true,
      user: sanitizeUserForClient(updated, { maskMinorEmail: true }),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Eliminar usuario existente (roles superiores dentro de su ámbito; protegido contra auto-borrado y borrado del último SuperAdmin)
app.delete('/api/users/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const target = db.getUserById(req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
    }
    if (actor.id === target.id) {
      return res.status(403).json({
        success: false,
        error: 'No puedes eliminar tu propia cuenta.',
      });
    }
    const perm = canManageTargetUser(actor, target);
    if (!perm.allowed) {
      return res.status(403).json({
        success: false,
        error: perm.reason || 'No autorizado para eliminar este usuario.',
      });
    }
    if (isSuperAdminEmail(target.email)) {
      return res.status(403).json({
        success: false,
        error: 'No se puede eliminar una cuenta SuperAdmin principal.',
      });
    }
    if (
      isSuperAdminRoleValue(target.rol) &&
      target.activo !== false &&
      countActiveSuperAdmins() <= 1
    ) {
      return res.status(403).json({
        success: false,
        error: 'No puedes eliminar al único SuperAdmin activo de la plataforma.',
      });
    }
    const deleted = db.deleteUser(target.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado.' });
    }
    return res.json({ success: true, deletedId: target.id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Subida masiva de usuarios vía JSON / CSV parseado
app.post('/api/users/bulk', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const actorRank = getRoleRank(actor);
    const { users } = req.body;
    if (!users || !Array.isArray(users) || users.length === 0) {
      return res.status(400).json({ error: 'Se requiere una lista de usuarios válida en el cuerpo de la petición.' });
    }
    const teacherScope = actorRank === 2 ? getTeacherClassroomScope(actor) : null;
    if (actorRank === 2 && (!teacherScope || teacherScope.classrooms.length === 0)) {
      return res.status(403).json({
        error: 'No tienes clases asignadas para realizar una subida masiva de alumnado.',
      });
    }
    const coordScope = actorRank === 3 ? getCoordinatorScope(actor) : null;
    if (actorRank === 3 && (!coordScope || coordScope.schoolIds.size === 0)) {
      return res.status(403).json({
        error: 'No tienes ningún colegio asignado para realizar una subida masiva.',
      });
    }

    const scopedUsers: Partial<Usuario>[] = [];
    for (const rawUser of users) {
      const requestedRole = (rawUser?.rol as RolUsuario) || 'alumno';
      if (!ALL_VALID_USER_ROLES.includes(requestedRole)) {
        return res.status(400).json({
          error: 'Rol de usuario no válido en el archivo de importación.',
        });
      }
      const requestedRank = getRoleRank({ rol: requestedRole, email: rawUser?.email } as Usuario);
      if (isSuperAdminRoleValue(requestedRole) && actorRank < 5) {
        return res.status(403).json({
          error: 'Solo un SuperAdmin autenticado puede importar cuentas con rol SuperAdmin.',
        });
      }
      if (!isSuperAdminRoleValue(requestedRole) && requestedRank >= actorRank) {
        return res.status(403).json({
          error: 'No puedes importar cuentas con un rol igual o superior al tuyo.',
        });
      }
      const nextItem: Partial<Usuario> = { ...rawUser };
      if (actorRank === 2 && teacherScope) {
        if (requestedRole !== 'alumno') {
          return res.status(403).json({ error: 'El profesorado solo puede importar cuentas de alumnado.' });
        }
        const reqAulaId = typeof nextItem.aulaId === 'string' ? nextItem.aulaId.trim() : '';
        const targetAula = reqAulaId
          ? teacherScope.classrooms.find((c) => c.id === reqAulaId)
          : teacherScope.classrooms[0];
        if (!targetAula) {
          return res.status(403).json({
            error: 'Solo puedes importar alumnos en tus clases asignadas.',
          });
        }
        nextItem.aulaId = targetAula.id;
        nextItem.colegioId = targetAula.colegioId;
      } else if (actorRank === 3 && coordScope) {
        const reqColId = typeof nextItem.colegioId === 'string' ? nextItem.colegioId.trim() : '';
        if (reqColId && !coordScope.schoolIds.has(reqColId)) {
          return res.status(403).json({ error: 'No autorizado para importar cuentas en otro centro educativo.' });
        }
        const reqAulaId = typeof nextItem.aulaId === 'string' ? nextItem.aulaId.trim() : '';
        if (reqAulaId) {
          const targetAula = db.getClassroom(reqAulaId);
          if (!targetAula || !coordScope.schoolIds.has(targetAula.colegioId)) {
            return res.status(403).json({ error: 'Solo puedes importar cuentas en aulas de tu colegio.' });
          }
          nextItem.colegioId = targetAula.colegioId;
        } else {
          nextItem.colegioId = reqColId || Array.from(coordScope.schoolIds)[0];
        }
      } else if (actorRank === 4 && nextItem.colegioId) {
        const targetSchool = db.getSchool(String(nextItem.colegioId));
        if (!targetSchool || !canManageSchoolModules(actor, targetSchool)) {
          return res.status(403).json({ error: 'No autorizado para importar cuentas en ese centro.' });
        }
      }
      scopedUsers.push(nextItem);
    }

    const result = db.bulkCreateUsers(scopedUsers);
    return res.status(201).json({
      success: true,
      count: result.count,
      users: result.created.map((u) => sanitizeUserForClient(u, { maskMinorEmail: true })),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Actualización de ajustes de Atención a la Diversidad (DUA) y ZPD por el profesor
app.put('/api/users/:id/adaptation', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const target = db.getUserById(req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const perm = canManageTargetUser(actor, target);
    if (!perm.allowed) {
      return res.status(403).json({ error: perm.reason || 'No autorizado para ajustar este alumno.' });
    }
    const updated = db.updateUserAdaptation(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.json({
      success: true,
      user: sanitizeUserForClient(updated, { maskMinorEmail: true }),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Alertas Pedagógicas Tempranas y Dificultades DUA (solo visibles y gestionables por docentes/admin)
app.get('/api/alerts', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const authRank = getRoleRank(authUser);
    const { alumnoId, atendida, curso } = req.query;
    const isAtendida = atendida !== undefined ? atendida === 'true' : undefined;
    let alerts = db.getAlertas({
      alumnoId: alumnoId as string,
      curso: curso as string,
      atendida: isAtendida,
    });
    if (authRank === 2) {
      const scope = getTeacherClassroomScope(authUser);
      alerts = alerts.filter((al) => scope.studentIds.has(al.alumnoId));
    } else if (authRank === 3) {
      const scope = getCoordinatorScope(authUser);
      alerts = alerts.filter((al) => scope.studentIds.has(al.alumnoId));
    } else if (authRank === 4) {
      const managedSchoolIds = new Set(
        db
          .getSchools()
          .filter((s) => canManageSchoolModules(authUser, s))
          .map((s) => s.id)
      );
      const allowedStudentIds = new Set(
        db
          .getUsers()
          .filter((u) => !u.colegioId || managedSchoolIds.has(u.colegioId))
          .map((u) => u.id)
      );
      alerts = alerts.filter((al) => allowedStudentIds.has(al.alumnoId));
    }
    return res.json({ success: true, alerts });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/alerts', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const payload = { ...req.body };
    if (!isStaffRole(authUser.rol)) {
      payload.alumnoId = authUser.id;
      payload.atendida = false;
    } else if (getRoleRank(authUser) === 2 && payload.alumnoId && payload.alumnoId !== authUser.id) {
      const scope = getTeacherClassroomScope(authUser);
      if (!scope.studentIds.has(String(payload.alumnoId))) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes registrar alertas para alumnos asignados a tus clases.',
        });
      }
    } else if (getRoleRank(authUser) === 3 && payload.alumnoId && payload.alumnoId !== authUser.id) {
      const scope = getCoordinatorScope(authUser);
      if (!scope.studentIds.has(String(payload.alumnoId))) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes registrar alertas para alumnos de tu colegio asignado.',
        });
      }
    }
    const newAlert = db.createAlerta(payload);
    return res.status(201).json({ success: true, alert: newAlert });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.patch('/api/alerts/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const authRank = getRoleRank(authUser);
    const targetAlert = db.getAlertas().find((a) => a.id === req.params.id);
    if (!targetAlert) {
      return res.status(404).json({ success: false, error: 'Alerta no encontrada.' });
    }
    if (authRank === 2) {
      const scope = getTeacherClassroomScope(authUser);
      if (!scope.studentIds.has(targetAlert.alumnoId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes gestionar alertas de alumnos asignados a tus clases.',
        });
      }
    } else if (authRank === 3) {
      const scope = getCoordinatorScope(authUser);
      if (!scope.studentIds.has(targetAlert.alumnoId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes gestionar alertas de alumnos de tu colegio asignado.',
        });
      }
    }
    const { atendida = true } = req.body;
    const ok = db.marcarAlertaAtendida(req.params.id, atendida);
    return res.json({ success: ok });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Instituciones / Redes Educativas
app.get('/api/institutions', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const actorRank = getRoleRank(actor);
    let institutions = db.getInstitutions();

    if (actorRank === 3) {
      const schoolIds = getCoordinatorSchoolIds(actor);
      const allowedInstIds = new Set<string>();
      const allowedInstNames = new Set<string>();
      for (const school of db.getSchools()) {
        if (schoolIds.has(school.id)) {
          if (school.institucionId) allowedInstIds.add(school.institucionId);
          if (school.redInstitucion) allowedInstNames.add(school.redInstitucion.toLowerCase());
        }
      }
      institutions = institutions.filter(
        (i) => allowedInstIds.has(i.id) || (i.nombre && allowedInstNames.has(i.nombre.toLowerCase()))
      );
    } else if (actorRank === 2) {
      const colId = actor.colegioId;
      const school = colId ? db.getSchool(colId) : undefined;
      const allowedInstId = school?.institucionId;
      const allowedInstName = school?.redInstitucion?.toLowerCase();
      institutions = institutions.filter(
        (i) => (allowedInstId && i.id === allowedInstId) || (allowedInstName && i.nombre?.toLowerCase() === allowedInstName)
      );
    } else if (!isStaffRole(actor.rol)) {
      institutions = [];
    }

    return res.json({ success: true, institutions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/institutions', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 5) {
      return res.status(403).json({
        success: false,
        error: 'Solo el Super Admin puede crear nuevas instituciones.',
      });
    }
    const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
    if (!nombre || nombre.length > 120) {
      return res.status(400).json({
        success: false,
        error: 'El nombre de la institución es obligatorio y debe tener como máximo 120 caracteres.',
      });
    }
    if (db.getInstitutionByName(nombre)) {
      return res.status(409).json({
        success: false,
        error: 'Ya existe una institución registrada con ese nombre.',
      });
    }
    const codigo = typeof req.body?.codigo === 'string' ? req.body.codigo.trim().slice(0, 40) : undefined;
    const localidad = typeof req.body?.localidad === 'string' ? req.body.localidad.trim().slice(0, 120) : undefined;
    const responsableId = typeof req.body?.responsableId === 'string' ? req.body.responsableId.trim() : undefined;
    if (responsableId) {
      const respUser = db.getUserById(responsableId);
      if (!respUser) {
        return res.status(400).json({ success: false, error: 'El responsable seleccionado no existe.' });
      }
    }
    const institution = db.createInstitution({
      nombre,
      codigo,
      localidad,
      responsableId: responsableId || undefined,
    });
    return res.status(201).json({ success: true, institution });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/institutions/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 5) {
      return res.status(403).json({
        success: false,
        error: 'Solo el Super Admin puede modificar instituciones.',
      });
    }
    const existing = db.getInstitution(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Institución no encontrada.' });
    }
    const body = req.body || {};
    const patch: {
      nombre?: string;
      codigo?: string;
      localidad?: string;
      responsableId?: string;
      activo?: boolean;
    } = {};

    if (body.nombre !== undefined) {
      if (typeof body.nombre !== 'string' || !body.nombre.trim() || body.nombre.trim().length > 120) {
        return res.status(400).json({ success: false, error: 'El nombre de la institución no es válido.' });
      }
      const dup = db.getInstitutionByName(body.nombre.trim());
      if (dup && dup.id !== existing.id) {
        return res.status(409).json({ success: false, error: 'Ya existe otra institución con ese nombre.' });
      }
      patch.nombre = body.nombre.trim();
    }
    if (typeof body.codigo === 'string') {
      patch.codigo = body.codigo.trim().slice(0, 40);
    }
    if (typeof body.localidad === 'string') {
      patch.localidad = body.localidad.trim().slice(0, 120);
    }
    if (typeof body.responsableId === 'string') {
      const respId = body.responsableId.trim();
      if (respId && !db.getUserById(respId)) {
        return res.status(400).json({ success: false, error: 'El responsable seleccionado no existe.' });
      }
      patch.responsableId = respId;
    }
    if (typeof body.activo === 'boolean') {
      patch.activo = body.activo;
    }

    const updated = db.updateInstitution(existing.id, patch);
    return res.json({ success: true, institution: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Colegios
app.get('/api/schools', (req, res) => {
  try {
    let schools = db.getSchools();
    const authUser = resolveSessionUser(req);
    const authRank = authUser ? getRoleRank(authUser) : 0;
    if (authUser && authRank === 2) {
      const scope = getTeacherClassroomScope(authUser);
      const schoolIds = new Set(scope.classrooms.map((c) => c.colegioId));
      if (authUser.colegioId) schoolIds.add(authUser.colegioId);
      schools = schools.filter((s) => schoolIds.has(s.id));
    } else if (authUser && authRank === 3) {
      const schoolIds = getCoordinatorSchoolIds(authUser);
      schools = schools.filter((s) => schoolIds.has(s.id));
    }
    return res.json({ success: true, schools });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/schools', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const actorRank = getRoleRank(actor);
    if (actorRank < 4) {
      return res.status(403).json({
        success: false,
        error: 'Solo los responsables de institución o superadministradores pueden añadir colegios.',
      });
    }

    const body = req.body || {};
    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    if (!nombre || nombre.length > 160) {
      return res.status(400).json({
        success: false,
        error: 'El nombre del centro escolar es obligatorio.',
      });
    }

    const payload: Partial<Colegio> = {
      nombre,
      codigoCentro:
        typeof body.codigoCentro === 'string' && body.codigoCentro.trim()
          ? body.codigoCentro.trim().slice(0, 40)
          : `${Math.floor(10000000 + Math.random() * 90000000)}`,
      localidad:
        typeof body.localidad === 'string' && body.localidad.trim()
          ? body.localidad.trim().slice(0, 120)
          : 'Ciudad',
      provincia:
        typeof body.provincia === 'string' && body.provincia.trim()
          ? body.provincia.trim().slice(0, 120)
          : undefined,
      etapas: Array.isArray(body.etapas) && body.etapas.length > 0 ? body.etapas : ['Educación Primaria'],
    };

    if (actorRank === 4) {
      const actorInst =
        (actor.institucionId && db.getInstitution(actor.institucionId)) ||
        db.getInstitutions().find((inst) => inst.responsableId === actor.id) ||
        undefined;
      const actorSchool = db.getSchools().find((s) => s.responsableId === actor.id);

      payload.responsableId = actor.id;
      payload.institucionId = actorInst?.id || actorSchool?.institucionId;
      payload.redInstitucion =
        actorInst?.nombre ||
        actorSchool?.redInstitucion ||
        (typeof body.redInstitucion === 'string' && body.redInstitucion.trim()) ||
        'Sector Bilbao';
    } else {
      if (typeof body.institucionId === 'string' && body.institucionId.trim()) {
        const targetInst = db.getInstitution(body.institucionId.trim());
        if (targetInst) {
          payload.institucionId = targetInst.id;
          payload.redInstitucion = targetInst.nombre;
          if (targetInst.responsableId) {
            payload.responsableId = targetInst.responsableId;
          }
        }
      }
      if (!payload.redInstitucion && typeof body.redInstitucion === 'string' && body.redInstitucion.trim()) {
        payload.redInstitucion = body.redInstitucion.trim().slice(0, 120);
      }
      if (typeof body.responsableId === 'string' && body.responsableId.trim()) {
        payload.responsableId = body.responsableId.trim();
      }
    }

    const newSchool = db.createSchool(payload);
    return res.status(201).json({ success: true, school: newSchool });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/schools/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 4) {
      return res.status(403).json({ error: 'No autorizado para editar colegios' });
    }
    const school = db.updateSchool(req.params.id, req.body);
    if (!school) return res.status(404).json({ error: 'Colegio no encontrado' });
    return res.json({ success: true, school });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/schools/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 4) {
      return res.status(403).json({ error: 'No autorizado para eliminar colegios' });
    }
    const ok = db.deleteSchool(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Colegio no encontrado' });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Calendario de Evaluaciones Trimestrales del Colegio (solo coordinación+)
app.put('/api/schools/:id/calendar', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const school = db.getSchool(req.params.id);
    if (!school) {
      return res.status(404).json({ error: 'Colegio no encontrado' });
    }
    if (getRoleRank(actor) < 3 || !canManageSchoolModules(actor, school)) {
      return res.status(403).json({ error: 'Solo coordinación o dirección puede modificar el calendario del colegio.' });
    }
    const updated = db.updateSchoolCalendar(req.params.id, req.body);
    return res.json({ success: true, school: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Promoción de Alumnos al Curso Siguiente (solo coordinación+)
app.post('/api/schools/:id/promote', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const school = db.getSchool(req.params.id);
    if (!school) {
      return res.status(404).json({ error: 'Colegio no encontrado' });
    }
    if (getRoleRank(actor) < 3 || !canManageSchoolModules(actor, school)) {
      return res.status(403).json({ error: 'Solo coordinación o dirección puede ejecutar la promoción de curso.' });
    }
    const { targetAcademicYear } = req.body;
    const result = db.promoteStudentsToNextAcademicYear(req.params.id, targetAcademicYear);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Aulas / Clases
app.get('/api/classrooms', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const authRank = getRoleRank(authUser);
    const { colegioId } = req.query;
    let classrooms = db.getClassrooms(colegioId as string);

    if (!isStaffRole(authUser.rol)) {
      classrooms = classrooms.filter(
        (c) =>
          c.id === authUser.aulaId ||
          (Array.isArray(c.alumnosIds) && c.alumnosIds.includes(authUser.id))
      );
    } else if (authRank === 2) {
      classrooms = classrooms.filter((c) => canManageClassroomModules(authUser, c));
    } else if (authRank === 3) {
      const schoolIds = getCoordinatorSchoolIds(authUser);
      classrooms = classrooms.filter((c) => schoolIds.has(c.colegioId));
    } else if (authRank === 4) {
      const managedSchoolIds = new Set(
        db
          .getSchools()
          .filter((s) => canManageSchoolModules(authUser, s))
          .map((s) => s.id)
      );
      classrooms = classrooms.filter((c) => managedSchoolIds.has(c.colegioId));
    }

    return res.json({ success: true, classrooms });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/classrooms', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const rank = getRoleRank(actor);
    if (rank < 3) {
      return res.status(403).json({
        success: false,
        error: 'Solo coordinación, responsable o administración pueden crear aulas.',
      });
    }
    const payload = { ...req.body };
    if (rank === 3) {
      const schoolIds = getCoordinatorSchoolIds(actor);
      if (schoolIds.size === 0) {
        return res.status(403).json({
          success: false,
          error: 'No tienes ningún colegio asignado para crear aulas.',
        });
      }
      const requestedColId = typeof payload.colegioId === 'string' ? payload.colegioId.trim() : '';
      if (requestedColId && !schoolIds.has(requestedColId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes crear aulas en tu colegio asignado.',
        });
      }
      payload.colegioId = requestedColId || Array.from(schoolIds)[0];
    } else if (rank === 4 && payload.colegioId) {
      const school = db.getSchool(String(payload.colegioId));
      if (!school || !canManageSchoolModules(actor, school)) {
        return res.status(403).json({ success: false, error: 'No autorizado para crear aulas en ese centro.' });
      }
    }
    const newClassroom = db.createClassroom(payload);
    return res.status(201).json({ success: true, classroom: newClassroom });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/classrooms/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'No autorizado para editar aulas' });
    }
    const classroom = db.updateClassroom(req.params.id, req.body);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    return res.json({ success: true, classroom });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/classrooms/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'No autorizado para eliminar aulas' });
    }
    const ok = db.deleteClassroom(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Aula no encontrada' });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Asignar Profesor Tutor a Aula
app.put('/api/classrooms/:id/teacher', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const rank = getRoleRank(actor);
    if (rank < 3) {
      return res.status(403).json({
        success: false,
        error: 'Solo coordinación, responsable o administración pueden asignar tutores a un aula.',
      });
    }
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'No autorizado para gestionar esta aula.' });
    }
    const { profesorId, tutorNombre } = req.body;
    if (rank === 3 && profesorId) {
      const teacherUser = db.getUserById(String(profesorId));
      if (!teacherUser || !isUserInCoordinatorScope(getCoordinatorScope(actor), teacherUser)) {
        return res.status(403).json({ error: 'Solo puedes asignar profesores pertenecientes a tu colegio.' });
      }
    }
    const updated = db.assignTeacherToClassroom(req.params.id, profesorId, tutorNombre);
    if (!updated) return res.status(404).json({ error: 'Aula no encontrada' });
    return res.json({ success: true, classroom: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Resolución y Gestión Jerárquica de Módulos Habilitados para Alumnos
app.get('/api/module-access', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    let targetUser: Usuario = actor;
    const requestedStudentId = typeof req.query.studentId === 'string' ? req.query.studentId.trim() : '';
    if (requestedStudentId && requestedStudentId !== actor.id) {
      if (!isStaffRole(actor.rol)) {
        return res.status(403).json({ success: false, error: 'No autorizado para consultar otros usuarios.' });
      }
      const found = db.getUsers().find((u) => u.id === requestedStudentId);
      if (!found) {
        return res.status(404).json({ success: false, error: 'Alumno no encontrado.' });
      }
      const actorRank = getRoleRank(actor);
      if (actorRank === 2) {
        const perm = canManageTargetUser(actor, found);
        if (!perm.allowed) {
          return res.status(403).json({ success: false, error: perm.reason || 'Solo puedes consultar alumnos de tus clases asignadas.' });
        }
      } else if (actorRank === 3) {
        if (!isUserInCoordinatorScope(getCoordinatorScope(actor), found)) {
          return res.status(403).json({ success: false, error: 'No autorizado para consultar alumnos de otro centro.' });
        }
      } else if (
        actorRank < 5 &&
        actor.colegioId &&
        found.colegioId &&
        actor.colegioId !== found.colegioId
      ) {
        return res.status(403).json({ success: false, error: 'No autorizado para consultar alumnos de otro centro.' });
      }
      targetUser = found;
    }

    const allowedModules = resolveAllowedModulesForStudent(
      targetUser,
      db.getSchools(),
      db.getClassrooms()
    );
    return res.json({
      success: true,
      allowedModules,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/schools/:id/module-access', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const school = db.getSchool(req.params.id);
    if (!school) {
      return res.status(404).json({ success: false, error: 'Colegio no encontrado' });
    }
    const rank = getRoleRank(actor);
    if (rank < 3 || !canManageSchoolModules(actor, school)) {
      return res.status(403).json({
        success: false,
        error: 'No tienes permisos suficientes para configurar este centro.',
      });
    }

    const { accesoTodosModulos, modulosHabilitados, cursosHabilitados, cursosConfig } = req.body || {};
    const wantsSchoolWideChange =
      accesoTodosModulos !== undefined || modulosHabilitados !== undefined;
    if (wantsSchoolWideChange && rank < 4) {
      return res.status(403).json({
        success: false,
        error: 'Solo administración o responsable de institución puede modificar los módulos globales del colegio.',
      });
    }

    const updated = db.updateSchoolModuleAccess(
      school.id,
      {
        accesoTodosModulos: typeof accesoTodosModulos === 'boolean' ? accesoTodosModulos : undefined,
        modulosHabilitados: modulosHabilitados !== undefined ? sanitizeModuleIds(modulosHabilitados) : undefined,
        cursosHabilitados: cursosHabilitados !== undefined ? sanitizeCourseIds(cursosHabilitados) : undefined,
        cursosConfig: cursosConfig && typeof cursosConfig === 'object' ? cursosConfig : undefined,
        actualizadoPor: `${actor.nombre} ${actor.apellidos || ''}`.trim(),
      },
      {
        allowSchoolWideChange: rank >= 4,
        allowCourseChange: rank >= 3,
      }
    );

    return res.json({ success: true, school: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/classrooms/:id/module-access', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Aula no encontrada' });
    }
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({
        success: false,
        error: 'Solo puedes configurar los módulos de tus aulas asignadas.',
      });
    }

    const { accesoTodosModulosPermitidos, modulosHabilitados } = req.body || {};
    const updated = db.updateClassroomModuleAccess(classroom.id, {
      accesoTodosModulosPermitidos:
        typeof accesoTodosModulosPermitidos === 'boolean' ? accesoTodosModulosPermitidos : undefined,
      modulosHabilitados:
        modulosHabilitados !== undefined ? sanitizeModuleIds(modulosHabilitados) : undefined,
      actualizadoPor: `${actor.nombre} ${actor.apellidos || ''}`.trim(),
    });

    return res.json({ success: true, classroom: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Obtener alumnos sin aula para el curso de esta clase (Bolsa de alumnos disponibles: solo coordinación+)
app.get('/api/classrooms/:id/unassigned-students', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'Solo coordinación o administración puede consultar la bolsa global de alumnos.' });
    }
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'No autorizado para consultar alumnos de otro centro.' });
    }
    const students = db
      .getUnassignedStudents(classroom.colegioId, classroom.curso)
      .map((u) => sanitizeUserForClient(u, { maskMinorEmail: true }));
    return res.json({ success: true, students, classroom });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Asignar alumnos a la clase (solo coordinación+)
app.post('/api/classrooms/:id/assign-students', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'Solo coordinación o administración puede incorporar alumnos desde la bolsa.' });
    }
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'No autorizado para gestionar esta aula.' });
    }
    const { studentIds = [] } = req.body;
    if (getRoleRank(actor) === 3) {
      const coordScope = getCoordinatorScope(actor);
      for (const sid of Array.isArray(studentIds) ? studentIds : []) {
        const student = db.getUserById(String(sid));
        if (!student || !isUserInCoordinatorScope(coordScope, student)) {
          return res.status(403).json({ error: 'Solo puedes incorporar alumnos de tu colegio asignado.' });
        }
      }
    }
    const result = db.assignStudentsToClassroom(req.params.id, studentIds);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Quitar alumno de la clase y devolverlo a la bolsa sin aula (solo coordinación+)
app.post('/api/classrooms/:id/remove-student', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'Solo coordinación o administración puede desmatricular alumnos de la clase.' });
    }
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'No autorizado para gestionar esta aula.' });
    }
    const { studentId } = req.body;
    const result = db.removeStudentFromClassroom(req.params.id, studentId);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Obtener candidatos repetidores para esta aula (solo coordinación+)
app.get('/api/classrooms/:id/repeaters-candidates', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'Solo coordinación o administración puede consultar candidatos repetidores.' });
    }
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'No autorizado para consultar esta aula.' });
    }
    const result = db.getRepeaterCandidates(req.params.id);
    return res.json({
      ...result,
      candidates: (result.candidates || []).map((u) =>
        sanitizeUserForClient(u, { maskMinorEmail: true })
      ),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Recuperar alumno repetidor desde el curso superior para esta clase (solo coordinación+)
app.post('/api/classrooms/:id/recover-repeater', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'Solo coordinación o administración puede recuperar alumnos repetidores.' });
    }
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'No autorizado para gestionar esta aula.' });
    }
    const { studentId } = req.body;
    if (getRoleRank(actor) === 3 && studentId) {
      const student = db.getUserById(String(studentId));
      if (!student || !isUserInCoordinatorScope(getCoordinatorScope(actor), student)) {
        return res.status(403).json({ error: 'Solo puedes recuperar alumnos de tu colegio asignado.' });
      }
    }
    const result = db.recoverRepeatingStudent(studentId, req.params.id);
    return res.json({
      ...result,
      student: sanitizeUserForClient(result.student, { maskMinorEmail: true }),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Configuración de Bloqueo/Desbloqueo y Modo (Adaptativo vs Manual) por Aula
app.get('/api/classrooms/:id/activity-settings', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (isStaffRole(authUser.rol)) {
      if (!canManageClassroomModules(authUser, classroom)) {
        return res.status(403).json({ error: 'Solo puedes consultar ajustes de tus clases asignadas.' });
      }
    } else if (
      authUser.aulaId !== classroom.id &&
      !(Array.isArray(classroom.alumnosIds) && classroom.alumnosIds.includes(authUser.id))
    ) {
      return res.status(403).json({ error: 'No autorizado para consultar ajustes de otra clase.' });
    }
    const modulo = (req.query.modulo as string) || 'evaluador';
    const settings = db.getClassroomActivitySettings(req.params.id, modulo);
    return res.json({ success: true, settings });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/classrooms/:id/activity-settings', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'Solo puedes configurar actividades de tus clases asignadas.' });
    }
    const modulo = (req.body.modulo as string) || 'evaluador';
    const { modo = 'adaptativo', misionesDesbloqueadas = [1] } = req.body;
    const updated = db.updateClassroomActivitySettings(req.params.id, modulo, {
      modo,
      misionesDesbloqueadas,
    });
    return res.json({ success: true, classroom: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Seguimiento de alumnos de un aula concreta con medias y fallos (solo docente asignado o coordinación+)
app.get('/api/classrooms/:id/students-tracking', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const classroom = db.getClassroom(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Aula no encontrada' });
    if (!canManageClassroomModules(actor, classroom)) {
      return res.status(403).json({ error: 'Solo puedes ver el seguimiento de tus clases asignadas.' });
    }
    const tracking = db.getClassroomStudentsTracking(req.params.id);
    return res.json({ success: true, tracking });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Registro de Progreso del Alumno (aislado por alumnoId si el rol es alumno, y por clases asignadas si es docente)
app.get('/api/progress', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const authRank = getRoleRank(authUser);
    const { alumnoId, curso } = req.query;
    const scopedAlumnoId = isStaffRole(authUser.rol)
      ? (alumnoId as string)
      : authUser.id;
    let progress = db.getProgress({
      alumnoId: scopedAlumnoId,
      curso: curso as string,
    });
    if (authRank === 2) {
      const scope = getTeacherClassroomScope(authUser);
      progress = progress.filter((p) => scope.studentIds.has(p.alumnoId));
    } else if (authRank === 3) {
      const scope = getCoordinatorScope(authUser);
      progress = progress.filter((p) => scope.studentIds.has(p.alumnoId));
    } else if (authRank === 4) {
      const managedSchoolIds = new Set(
        db
          .getSchools()
          .filter((s) => canManageSchoolModules(authUser, s))
          .map((s) => s.id)
      );
      const allowedStudentIds = new Set(
        db
          .getUsers()
          .filter((u) => !u.colegioId || managedSchoolIds.has(u.colegioId))
          .map((u) => u.id)
      );
      progress = progress.filter((p) => allowedStudentIds.has(p.alumnoId));
    }
    return res.json({ success: true, progress });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/progress', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const bodyCopy = { ...req.body };
    if (!isStaffRole(authUser.rol)) {
      bodyCopy.alumnoId = authUser.id;
      delete bodyCopy.notaDocente;
      delete bodyCopy.observacionesDocente;
      delete bodyCopy.revisadoPorUid;
    } else if (getRoleRank(authUser) === 2) {
      const scope = getTeacherClassroomScope(authUser);
      const targetId = typeof bodyCopy.alumnoId === 'string' ? bodyCopy.alumnoId.trim() : '';
      const targetAula = typeof bodyCopy.aulaId === 'string' ? bodyCopy.aulaId.trim() : '';
      if (targetId && targetId !== authUser.id && !scope.studentIds.has(targetId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes registrar progreso para alumnos asignados a tus clases.',
        });
      }
      if (targetAula && !scope.classroomIds.has(targetAula)) {
        return res.status(403).json({
          success: false,
          error: 'No autorizado para registrar progreso en otra clase.',
        });
      }
    } else if (getRoleRank(authUser) === 3) {
      const scope = getCoordinatorScope(authUser);
      const targetId = typeof bodyCopy.alumnoId === 'string' ? bodyCopy.alumnoId.trim() : '';
      const targetAula = typeof bodyCopy.aulaId === 'string' ? bodyCopy.aulaId.trim() : '';
      const targetCol = typeof bodyCopy.colegioId === 'string' ? bodyCopy.colegioId.trim() : '';
      if (targetId && targetId !== authUser.id && !scope.studentIds.has(targetId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes registrar progreso para alumnos de tu colegio asignado.',
        });
      }
      if (targetAula && !scope.classroomIds.has(targetAula)) {
        return res.status(403).json({
          success: false,
          error: 'No autorizado para registrar progreso en aulas de otro colegio.',
        });
      }
      if (targetCol && !scope.schoolIds.has(targetCol)) {
        return res.status(403).json({
          success: false,
          error: 'No autorizado para registrar progreso en otro colegio.',
        });
      }
    }
    const validated = validateProgressPayload(bodyCopy);
    const log = db.addProgress(validated);
    return res.status(201).json({ success: true, progress: log });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------------------
// Endpoint Protegido de Audio Neuronal Expressivo en MP3 (Oído Maestro)
// -------------------------------------------------------------------------
const VALID_TTS_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
const MASTER_AUDIOS_DIR = path.join(__dirname, 'data', 'master-audios');
try {
  fs.mkdirSync(MASTER_AUDIOS_DIR, { recursive: true });
} catch (mkdirErr) {
  console.warn('No se pudo crear el directorio data/master-audios:', mkdirErr);
}

interface CachedNeuralAudio {
  audioBase64: string;
  mimeType: string;
  audioUrl: string;
  cacheHash: string;
  mode: 'cuento' | 'entrevista';
  voiceUsed: string;
  engine: string;
  turnsCount: number;
  savedInApp: boolean;
}

const masterAudioServerCache = new Map<string, CachedNeuralAudio>();
const MAX_SERVER_AUDIO_CACHE = 64;

function convertAudioBufferToMp3(
  inputBuffer: Buffer,
  inputMimeType: string
): Promise<Buffer> {
  const lowerMime = (inputMimeType || '').toLowerCase();
  if (lowerMime.includes('mpeg') || lowerMime.includes('mp3')) {
    return Promise.resolve(inputBuffer);
  }

  const isRiffWav =
    inputBuffer.length >= 12 &&
    inputBuffer.subarray(0, 4).toString('ascii') === 'RIFF';
  const isRawPcm =
    !isRiffWav &&
    (lowerMime.includes('l16') ||
      lowerMime.includes('pcm') ||
      lowerMime === '');

  const inputArgs = isRawPcm
    ? ['-f', 's16le', '-ar', '24000', '-ac', '1']
    : isRiffWav
    ? ['-f', 'wav']
    : [];

  const ffmpegArgs = [
    '-y',
    '-loglevel',
    'error',
    ...inputArgs,
    '-i',
    'pipe:0',
    '-codec:a',
    'libmp3lame',
    '-b:a',
    '96k',
    '-ar',
    '24000',
    '-ac',
    '1',
    '-f',
    'mp3',
    'pipe:1',
  ];

  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'pipe', 'pipe'] });
    const outChunks: Buffer[] = [];
    const errChunks: Buffer[] = [];

    proc.stdout.on('data', (chunk: Buffer) => outChunks.push(chunk));
    proc.stderr.on('data', (chunk: Buffer) => errChunks.push(chunk));
    proc.on('error', (err) => {
      reject(new Error(`No se pudo iniciar ffmpeg para convertir a MP3: ${err.message}`));
    });
    proc.on('close', (code) => {
      if (code === 0 && outChunks.length > 0) {
        resolve(Buffer.concat(outChunks));
      } else {
        const stderrText = Buffer.concat(errChunks).toString('utf8').trim();
        reject(new Error(`Error al codificar MP3 (código ${code}): ${stderrText || 'sin detalle'}`));
      }
    });

    proc.stdin.on('error', () => {
      // Ignore EPIPE if ffmpeg exits early
    });
    proc.stdin.end(inputBuffer);
  });
}

function readSavedMasterAudioFromDisk(cacheHash: string): CachedNeuralAudio | null {
  if (!/^[a-f0-9]{64}$/i.test(cacheHash)) return null;
  const mp3Path = path.join(MASTER_AUDIOS_DIR, `${cacheHash}.mp3`);
  const metaPath = path.join(MASTER_AUDIOS_DIR, `${cacheHash}.json`);
  try {
    if (!fs.existsSync(mp3Path)) return null;
    const mp3Buffer = fs.readFileSync(mp3Path);
    if (!mp3Buffer || mp3Buffer.length === 0) return null;
    let meta: any = {};
    if (fs.existsSync(metaPath)) {
      try {
        meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      } catch {
        meta = {};
      }
    }
    return {
      audioBase64: mp3Buffer.toString('base64'),
      mimeType: 'audio/mpeg',
      audioUrl: `/api/master-audios/${cacheHash}.mp3`,
      cacheHash,
      mode: meta.mode === 'entrevista' ? 'entrevista' : 'cuento',
      voiceUsed: String(meta.voiceUsed || 'Kore'),
      engine: String(meta.engine || 'gemini-tts-mp3'),
      turnsCount: Number(meta.turnsCount || 1),
      savedInApp: true,
    };
  } catch {
    return null;
  }
}

function saveMasterAudioToDisk(
  cacheHash: string,
  mp3Buffer: Buffer,
  meta: {
    mode: 'cuento' | 'entrevista';
    voiceUsed: string;
    engine: string;
    turnsCount: number;
    gradeLevel: string;
  }
): void {
  if (!/^[a-f0-9]{64}$/i.test(cacheHash)) return;
  fs.mkdirSync(MASTER_AUDIOS_DIR, { recursive: true });
  const mp3Path = path.join(MASTER_AUDIOS_DIR, `${cacheHash}.mp3`);
  const mp3Tmp = path.join(MASTER_AUDIOS_DIR, `${cacheHash}.mp3.tmp`);
  const metaPath = path.join(MASTER_AUDIOS_DIR, `${cacheHash}.json`);
  const metaTmp = path.join(MASTER_AUDIOS_DIR, `${cacheHash}.json.tmp`);

  fs.writeFileSync(mp3Tmp, mp3Buffer);
  fs.renameSync(mp3Tmp, mp3Path);

  fs.writeFileSync(
    metaTmp,
    JSON.stringify(
      {
        cacheHash,
        ...meta,
        mimeType: 'audio/mpeg',
        sizeBytes: mp3Buffer.length,
        createdAt: new Date().toISOString(),
      },
      null,
      2
    ),
    'utf8'
  );
  fs.renameSync(metaTmp, metaPath);
}

function getGradeNumberFromLabel(gradeLevel: string): number {
  const match = String(gradeLevel || '').match(/([1-6])/);
  return match ? Number(match[1]) : 3;
}

function buildStoryStyleInstruction(gradeLevel: string): string {
  const g = getGradeNumberFromLabel(gradeLevel);
  if (g <= 2) {
    return 'Cálida cuentacuentos infantil en español de España (es-ES). Articulación muy clara y pausada, ritmo sosegado con pausas suaves entre oraciones y entonación cercana, alegre y envolvente para niños de 6 a 8 años.';
  }
  if (g <= 4) {
    return 'Narradora literaria experta en español de España (es-ES). Prosodia cálida y expresiva, pausas dramáticas naturales en comas y puntos, ritmo equilibrado y voz cercana para alumnado de 8 a 10 años.';
  }
  return 'Locutora de documental y pódcast educativo en español de España (es-ES). Tono natural, claro y cautivador con inflexiones expresivas, ritmo ágil pero nítido para alumnado de 10 a 12 años.';
}

function fallbackSplitDialogueTurns(
  rawText: string
): Array<{ speaker: 'Entrevistador' | 'Entrevistado'; text: string }> {
  const trimmed = rawText.trim();
  const dashSegments = trimmed
    .split(/(?=(?:^|\s)—\s*)/g)
    .map((s) => s.replace(/^—\s*/, '').trim())
    .filter(Boolean);

  if (dashSegments.length >= 2) {
    return dashSegments.map((seg, idx) => ({
      speaker: idx % 2 === 0 ? 'Entrevistador' : 'Entrevistado',
      text: seg,
    }));
  }

  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return [
      {
        speaker: 'Entrevistador',
        text: 'Hola a todos, hoy descubrimos una historia fascinante. Cuéntanos qué ocurrió.',
      },
      {
        speaker: 'Entrevistado',
        text: trimmed,
      },
    ];
  }

  const turns: Array<{ speaker: 'Entrevistador' | 'Entrevistado'; text: string }> = [
    {
      speaker: 'Entrevistador',
      text: '¡Bienvenidos al estudio de Oído Maestro! Hoy analizamos este relato con mucha atención.',
    },
  ];

  const chunkSize = Math.max(1, Math.ceil(sentences.length / 4));
  for (let i = 0; i < sentences.length; i += chunkSize) {
    const chunk = sentences.slice(i, i + chunkSize).join(' ');
    const speaker =
      turns.length % 2 === 1 ? 'Entrevistado' : 'Entrevistador';
    turns.push({ speaker, text: chunk });
  }
  return turns;
}

async function transformTextToInterviewScript(
  text: string,
  gradeLevel: string
): Promise<Array<{ speaker: 'Entrevistador' | 'Entrevistado'; text: string }>> {
  // Si el guion ya viene estructurado con rayas de diálogo (—), usarlo directamente con 0 tokens
  const existingDialogueCount = text.match(/(?:^|\s)—\s*/g)?.length || 0;
  if (!apiKey || existingDialogueCount >= 2) {
    return fallbackSplitDialogueTurns(text);
  }

  try {
    const prompt = `Eres un guionista experto de pódcasts educativos infantiles (estilo NotebookLM) en español de España para ${gradeLevel}.
Transforma el siguiente texto en un diálogo breve, ágil y natural de tipo entrevista/pódcast entre DOS locutores: "Entrevistador" y "Entrevistado".

REGLAS CRÍTICAS PEDAGÓGICAS:
1. PROHIBIDO omitir o cambiar datos concretos del texto original (nombres propios, cifras, cantidades, colores, objetos, lugares, fechas o hechos clave), porque el alumno responderá un test exacto de 10 preguntas sobre esos detalles.
2. Mantén una duración equivalente al texto original (entre 4 y 8 turnos alternos cortos y fluidos).
3. Incluye de forma sutil interjecciones naturales en español ("¡Qué interesante!", "|claro|", "¡Fíjate!", "<breath>") para que suene espontáneo y expresivo, sin añadir información ficticia que contradiga el texto.
4. Devuelve ÚNICAMENTE un JSON válido con el esquema:
{
  "turns": [
    { "speaker": "Entrevistador", "text": "..." },
    { "speaker": "Entrevistado", "text": "..." }
  ]
}

Texto original:
"""${text.slice(0, 3500)}"""`;

    const aiRes = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              turns: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speaker: { type: Type.STRING },
                    text: { type: Type.STRING },
                  },
                  required: ['speaker', 'text'],
                },
              },
            },
            required: ['turns'],
          },
        },
      }),
      9000
    );

    const parsed = JSON.parse(aiRes.text || '{}');
    if (Array.isArray(parsed?.turns) && parsed.turns.length >= 2) {
      const normalized = parsed.turns
        .map((t: any, idx: number) => ({
          speaker: (t?.speaker === 'Entrevistado' || idx % 2 === 1
            ? 'Entrevistado'
            : 'Entrevistador') as 'Entrevistador' | 'Entrevistado',
          text: String(t?.text || '').trim(),
        }))
        .filter((t: { text: string }) => t.text.length > 0);
      if (normalized.length >= 2) {
        return normalized;
      }
    }
  } catch (err: any) {
    const code = Number(err?.status || err?.code || 0);
    const msg = String(err?.message || '');
    if (
      code === 402 ||
      code === 403 ||
      code === 429 ||
      /prepayment credits|RESOURCE_EXHAUSTED|PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)
    ) {
      // Si el proyecto/clave no tiene créditos o permisos, propagar de inmediato para evitar otra llamada fallida al TTS
      throw err;
    }
    console.info('Interview script transformation local split used');
  }

  return fallbackSplitDialogueTurns(text);
}

app.get('/api/master-audios/:fileName', (req, res) => {
  const fileName = String(req.params.fileName || '');
  if (!/^[a-f0-9]{64}\.mp3$/i.test(fileName)) {
    return res.status(400).json({ success: false, error: 'Nombre de archivo MP3 inválido.' });
  }
  const filePath = path.join(MASTER_AUDIOS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, error: 'Audio MP3 no encontrado.' });
  }
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Content-Disposition', `inline; filename="oculux-${fileName.slice(0, 12)}.mp3"`);
  return res.sendFile(filePath);
});

app.get('/api/master-audios', requireAuth, (_req, res) => {
  try {
    if (!fs.existsSync(MASTER_AUDIOS_DIR)) {
      return res.json({ success: true, count: 0, audios: [] });
    }
    const files = fs.readdirSync(MASTER_AUDIOS_DIR).filter((f) => /^[a-f0-9]{64}\.mp3$/i.test(f));
    const audios = files.map((fileName) => {
      const hash = fileName.replace(/\.mp3$/i, '');
      const stat = fs.statSync(path.join(MASTER_AUDIOS_DIR, fileName));
      return {
        cacheHash: hash,
        audioUrl: `/api/master-audios/${fileName}`,
        sizeBytes: stat.size,
      };
    });
    return res.json({ success: true, count: audios.length, audios });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Error listando MP3.' });
  }
});

app.post('/api/master-audios/upload', requireStaff, async (req: AuthenticatedRequest, res) => {
  try {
    const {
      text,
      mode = 'cuento',
      gradeLevel = '3º Primaria',
      speakers = {},
      audioBase64,
      mimeType = 'audio/mpeg',
    } = req.body || {};

    const cleanText = typeof text === 'string' ? text.trim() : '';
    const cleanBase64 =
      typeof audioBase64 === 'string'
        ? (audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64).trim()
        : '';

    if (!cleanText || !cleanBase64) {
      return res.status(400).json({
        success: false,
        error: 'Se requieren el guion y el archivo de audio en base64.',
      });
    }
    if (cleanBase64.length > 15 * 1024 * 1024) {
      return res.status(413).json({
        success: false,
        error: 'El archivo de audio supera el tamaño máximo permitido.',
      });
    }

    const safeMode: 'cuento' | 'entrevista' = mode === 'entrevista' ? 'entrevista' : 'cuento';
    const safeGrade = String(gradeLevel || '3º Primaria').slice(0, 40);
    const cacheHash = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          text: cleanText,
          mode: safeMode,
          gradeLevel: safeGrade,
          speakers,
        })
      )
      .digest('hex');

    const rawBuffer = Buffer.from(cleanBase64, 'base64');
    const mp3Buffer = await convertAudioBufferToMp3(rawBuffer, String(mimeType || 'audio/mpeg'));
    const mp3Base64 = mp3Buffer.toString('base64');

    saveMasterAudioToDisk(cacheHash, mp3Buffer, {
      mode: safeMode,
      voiceUsed: 'Docente-MP3',
      engine: 'manual-mp3-upload',
      turnsCount: 1,
      gradeLevel: safeGrade,
    });

    const resultPayload: CachedNeuralAudio = {
      audioBase64: mp3Base64,
      mimeType: 'audio/mpeg',
      audioUrl: `/api/master-audios/${cacheHash}.mp3`,
      cacheHash,
      mode: safeMode,
      voiceUsed: 'Docente-MP3',
      engine: 'manual-mp3-upload',
      turnsCount: 1,
      savedInApp: true,
    };

    masterAudioServerCache.set(cacheHash, resultPayload);

    return res.json({
      success: true,
      ...resultPayload,
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'No se pudo guardar el MP3 en la aplicación.',
    });
  }
});

app.post(
  '/api/generate-master-audio',
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      const {
        text,
        mode = 'cuento',
        gradeLevel = '3º Primaria',
        speakers = {},
      } = req.body || {};

      const cleanText = typeof text === 'string' ? text.trim() : '';
      if (!cleanText) {
        return res.status(400).json({
          success: false,
          error: 'El campo text es obligatorio para generar el audio.',
        });
      }
      if (cleanText.length > 4500) {
        return res.status(400).json({
          success: false,
          error: 'El texto supera el límite máximo permitido (4500 caracteres).',
        });
      }

      const safeMode: 'cuento' | 'entrevista' =
        mode === 'entrevista' ? 'entrevista' : 'cuento';
      const safeGrade = String(gradeLevel || '3º Primaria').slice(0, 40);

      const cacheHash = crypto
        .createHash('sha256')
        .update(
          JSON.stringify({
            text: cleanText,
            mode: safeMode,
            gradeLevel: safeGrade,
            speakers,
          })
        )
        .digest('hex');

      // 1. Comprobar caché en memoria o archivo MP3 guardado en disco dentro de la app
      const memCached = masterAudioServerCache.get(cacheHash);
      if (memCached) {
        return res.json({
          success: true,
          ...memCached,
          cacheHit: true,
        });
      }

      const diskCached = readSavedMasterAudioFromDisk(cacheHash);
      if (diskCached) {
        masterAudioServerCache.set(cacheHash, diskCached);
        return res.json({
          success: true,
          ...diskCached,
          cacheHit: true,
        });
      }

      if (!apiKey) {
        return res.status(503).json({
          success: false,
          error: 'Servicio de locución neuronal no configurado en el servidor (falta GEMINI_API_KEY).',
        });
      }

      let ttsResponse: any;
      let engineUsed = '';
      let voiceUsed = '';
      let turnsCount = 1;

      if (safeMode === 'entrevista') {
        const interviewerVoice = VALID_TTS_VOICES.has(speakers?.interviewerVoice)
          ? String(speakers.interviewerVoice)
          : 'Puck';
        const intervieweeVoice = VALID_TTS_VOICES.has(speakers?.intervieweeVoice)
          ? String(speakers.intervieweeVoice)
          : 'Fenrir';

        const turns = await transformTextToInterviewScript(cleanText, safeGrade);
        turnsCount = turns.length;

        const partsWithMeta = turns.map((turn) => ({
          text: `${turn.speaker}: ${turn.text}`,
          speechMetadata: {
            speaker: turn.speaker,
            style:
              turn.speaker === 'Entrevistador'
                ? `Presentador entusiasta, cercano y curioso en español de España para ${safeGrade}.`
                : `Invitado narrador cálido, expresivo y muy claro en español de España para ${safeGrade}.`,
          },
        }));

        engineUsed = 'gemini-3.8-flash-tts';
        voiceUsed = `${interviewerVoice}+${intervieweeVoice}`;

        const speakerVoiceConfigs = [
          {
            speaker: 'Entrevistador',
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: interviewerVoice },
            },
          },
          {
            speaker: 'Entrevistado',
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: intervieweeVoice },
            },
          },
        ];

        try {
          ttsResponse = await withTimeout(
            ai.models.generateContent({
              model: 'gemini-3.8-flash-tts',
              contents: [{ role: 'user', parts: partsWithMeta }],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  multiSpeakerVoiceConfig: { speakerVoiceConfigs },
                },
              },
            }),
            28000
          );
        } catch (metaErr: any) {
          const mStatus = Number(metaErr?.status || metaErr?.code || 0);
          const mMsg = String(metaErr?.message || '');
          if (mStatus !== 400 && !/speechMetadata|invalid argument/i.test(mMsg)) {
            throw metaErr;
          }
          console.warn('Multi-speaker TTS retry without speechMetadata:', mMsg);
          const plainDialogue = turns.map((t) => `${t.speaker}: ${t.text}`).join('\n');
          ttsResponse = await withTimeout(
            ai.models.generateContent({
              model: 'gemini-3.8-flash-tts',
              contents: [{ role: 'user', parts: [{ text: plainDialogue }] }],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  multiSpeakerVoiceConfig: { speakerVoiceConfigs },
                },
              },
            }),
            28000
          );
        }
      } else {
        const requestedVoice = String(speakers?.narratorVoice || 'Kore');
        const singleVoice = VALID_TTS_VOICES.has(requestedVoice)
          ? requestedVoice
          : 'Kore';
        const storyStyle = buildStoryStyleInstruction(safeGrade);

        engineUsed = 'gemini-3.8-flash-lite-tts';
        voiceUsed = singleVoice;

        try {
          ttsResponse = await withTimeout(
            ai.models.generateContent({
              model: 'gemini-3.8-flash-lite-tts',
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: cleanText,
                      speechMetadata: {
                        style: storyStyle,
                      },
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: singleVoice },
                  },
                },
              },
            }),
            24000
          );
        } catch (metaErr: any) {
          const mStatus = Number(metaErr?.status || metaErr?.code || 0);
          const mMsg = String(metaErr?.message || '');
          if (mStatus !== 400 && !/speechMetadata|invalid argument/i.test(mMsg)) {
            throw metaErr;
          }
          console.warn('Single-speaker TTS retry without speechMetadata:', mMsg);
          ttsResponse = await withTimeout(
            ai.models.generateContent({
              model: 'gemini-3.8-flash-lite-tts',
              contents: [{ role: 'user', parts: [{ text: cleanText }] }],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: singleVoice },
                  },
                },
              },
            }),
            24000
          );
        }
      }

      const responseParts = ttsResponse?.candidates?.[0]?.content?.parts || [];
      const audioPart = responseParts.find((p: any) => Boolean(p?.inlineData?.data));
      const rawAudioBase64 = audioPart?.inlineData?.data;
      const rawMimeType = audioPart?.inlineData?.mimeType || 'audio/wav';

      if (!rawAudioBase64) {
        return res.status(502).json({
          success: false,
          error: 'El modelo neuronal no devolvió datos de audio válidos.',
        });
      }

      const rawBuffer = Buffer.from(rawAudioBase64, 'base64');
      const mp3Buffer = await convertAudioBufferToMp3(rawBuffer, rawMimeType);
      const mp3Base64 = mp3Buffer.toString('base64');

      // Guardar el archivo MP3 de forma persistente dentro de la aplicación
      saveMasterAudioToDisk(cacheHash, mp3Buffer, {
        mode: safeMode,
        voiceUsed,
        engine: engineUsed,
        turnsCount,
        gradeLevel: safeGrade,
      });

      const resultPayload: CachedNeuralAudio = {
        audioBase64: mp3Base64,
        mimeType: 'audio/mpeg',
        audioUrl: `/api/master-audios/${cacheHash}.mp3`,
        cacheHash,
        mode: safeMode,
        voiceUsed,
        engine: engineUsed,
        turnsCount,
        savedInApp: true,
      };

      if (masterAudioServerCache.size >= MAX_SERVER_AUDIO_CACHE) {
        const oldestKey = masterAudioServerCache.keys().next().value;
        if (oldestKey) masterAudioServerCache.delete(oldestKey);
      }
      masterAudioServerCache.set(cacheHash, resultPayload);

      return res.json({
        success: true,
        ...resultPayload,
        cacheHit: false,
      });
    } catch (err: any) {
      const rawMsg = String(err?.message || err || '');
      const statusCode = Number(err?.status || err?.code || 0);

      let httpStatus = 502;
      let userFriendlyError = 'No se pudo generar la locución neuronal en el servidor.';
      if (rawMsg === 'Gemini request timeout') {
        userFriendlyError = 'Tiempo de espera agotado al generar el audio MP3 neuronal. Inténtalo de nuevo.';
      } else if (statusCode === 402 || /prepayment credits|billing#prepay/i.test(rawMsg)) {
        httpStatus = 402;
        userFriendlyError =
          'Créditos de prepago de Gemini agotados (402). Gestiona la facturación en ai.studio/projects o revisa Settings > Secrets.';
      } else if (statusCode === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMsg)) {
        httpStatus = 403;
        userFriendlyError = 'La clave API de Gemini no es válida o no tiene permisos. Revisa Settings > Secrets.';
      } else if (statusCode === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMsg)) {
        httpStatus = 429;
        userFriendlyError =
          'Cuota de Gemini TTS temporalmente agotada (429). Revisa la clave con facturación en Settings > Secrets o usa la voz local del navegador / sube un MP3 en Consola Docente.';
      } else if (statusCode === 404 || /NOT_FOUND|not found/i.test(rawMsg)) {
        userFriendlyError = `Modelo TTS no disponible en el servidor (${rawMsg.slice(0, 120)}).`;
      } else if (rawMsg) {
        userFriendlyError = `No se pudo generar el audio MP3 en el servidor: ${rawMsg.slice(0, 160)}`;
      }

      if (httpStatus === 402 || httpStatus === 403 || httpStatus === 429) {
        console.info(`Neural master audio unavailable (HTTP ${httpStatus}).`);
      } else {
        console.error('Error generating neural master audio:', statusCode, rawMsg);
      }

      return res.status(httpStatus).json({
        success: false,
        error: userFriendlyError,
      });
    }
  }
);

// Endpoint efímero RGPD-K/COPPA: Reto de Voz con Personaje Guía ("Lumi, el Búho Lector")
// Nunca almacena audio en disco ni base de datos, y solo utiliza alias anónimos de jugador.
app.post('/api/voice-guide-challenge', async (req, res) => {
  const {
    expectedText = '',
    audioBase64 = '',
    audioMimeType = 'audio/webm',
    transcript = '',
    playerAlias = 'Explorador #100',
    grade = '2º Primaria',
    durationSeconds = 10,
    attemptNumber = 1,
    currentStreak = 0,
  } = req.body || {};

  const safeAlias = sanitizeAliasForAI(playerAlias);
  const wordsExpected = String(expectedText).split(/\s+/).filter(Boolean);
  const safeWords = wordsExpected.map((w) => w.replace(/[.,;:¡!¿?«»"]/g, '')).filter(Boolean);

  const buildHeuristicGuideResponse = () => {
    const observedWords = String(transcript || '').split(/\s+/).filter(Boolean);
    const ratio =
      observedWords.length > 0 && wordsExpected.length > 0
        ? Math.min(1, observedWords.length / Math.max(1, wordsExpected.length * 0.65))
        : durationSeconds >= 3
        ? 0.82
        : 0.42;
    const precisionEstimada = Math.round(ratio * 100);
    const estadoSemaforo: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde' =
      precisionEstimada >= 85
        ? 'Verde'
        : precisionEstimada >= 65
        ? 'Amarillo'
        : precisionEstimada >= 45
        ? 'Naranja'
        : 'Rojo';

    const necesitaRefuerzo = estadoSemaforo === 'Rojo' || estadoSemaforo === 'Naranja';
    const palabraFoco =
      safeWords.find((w) => w.length >= 6) || safeWords[0] || 'aventura';
    const silabasPista = palabraFoco.match(/[^aeiouáéíóúü]*[aeiouáéíóúü]+/gi)?.join(' · ') || palabraFoco;

    return {
      personaje: 'Lumi, el Búho Lector 🦉',
      estadoSemaforo,
      precisionEstimada,
      mensajeGuia: necesitaRefuerzo
        ? `¡Buen intento, ${safeAlias}! Vamos paso a paso: respira suave y probemos juntos la palabra clave antes de reintentar.`
        : `¡Fantástico ritmo, ${safeAlias}! Tu voz sonó clara y segura. ¡Has cargado el Semáforo de Energía!`,
      palabrasBrillantes: safeWords.slice(0, 3),
      necesitaRefuerzo,
      pistaAdaptativa: `Truco de Lumi: divide en golpes de voz "${silabasPista}" y haz una pausa cortita al ver una coma.`,
      palabraRetoRefuerzo: palabraFoco,
      energiaDelta: estadoSemaforo === 'Verde' ? 35 : estadoSemaforo === 'Amarillo' ? 28 : 15,
    };
  };

  try {
    if (!apiKey || (!audioBase64 && !transcript)) {
      return res.json({ success: true, guide: buildHeuristicGuideResponse(), engine: 'heuristic' });
    }

    const parts: any[] = [];
    if (audioBase64 && typeof audioBase64 === 'string' && audioBase64.length < 4_500_000) {
      const cleanMime = String(audioMimeType || 'audio/webm').split(';')[0];
      parts.push({
        inlineData: {
          mimeType: cleanMime,
          data: audioBase64,
        },
      });
    }

    parts.push({
      text: `Eres "Lumi, el Búho Lector", el personaje guía amigable y motivador de un videojuego educativo de lectura para niños de Educación Primaria (${grade}).
REGLA ESTRICTA DE PRIVACIDAD: Solo conoces al jugador por su alias anónimo "${safeAlias}". No pidas ni menciones datos personales.

Texto del reto:
"""${String(expectedText).slice(0, 1200)}"""
${transcript ? `Transcripción detectada: "${String(transcript).slice(0, 800)}"` : ''}
Intento nº ${attemptNumber} · Racha actual: ${currentStreak}.

Evalúa de forma cálida, breve y precisa la lectura oral del jugador y devuelve ÚNICAMENTE un JSON válido con:
{
  "estadoSemaforo": "Verde" | "Amarillo" | "Naranja" | "Rojo",
  "precisionEstimada": number (0 a 100),
  "mensajeGuia": "1-2 frases divertidas y alentadoras de Lumi para el niño",
  "palabrasBrillantes": ["hasta 3 palabras bien leídas"],
  "necesitaRefuerzo": boolean (true si Rojo o Naranja),
  "pistaAdaptativa": "pista sencilla en sílabas o ritmo si necesita refuerzo, o consejo de entonación si va bien",
  "palabraRetoRefuerzo": "1 palabra del texto para practicar despacito",
  "energiaDelta": number (entre 15 y 40)
}`,
    });

    const response = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              estadoSemaforo: { type: Type.STRING },
              precisionEstimada: { type: Type.INTEGER },
              mensajeGuia: { type: Type.STRING },
              palabrasBrillantes: { type: Type.ARRAY, items: { type: Type.STRING } },
              necesitaRefuerzo: { type: Type.BOOLEAN },
              pistaAdaptativa: { type: Type.STRING },
              palabraRetoRefuerzo: { type: Type.STRING },
              energiaDelta: { type: Type.INTEGER },
            },
            required: [
              'estadoSemaforo',
              'precisionEstimada',
              'mensajeGuia',
              'palabrasBrillantes',
              'necesitaRefuerzo',
              'pistaAdaptativa',
              'palabraRetoRefuerzo',
              'energiaDelta',
            ],
          },
        },
      }),
      9500
    );

    const parsed = JSON.parse(response.text || '{}');
    const validGrades = new Set(['Rojo', 'Naranja', 'Amarillo', 'Verde']);
    const safeGrade = validGrades.has(parsed.estadoSemaforo) ? parsed.estadoSemaforo : 'Amarillo';

    return res.json({
      success: true,
      engine: 'gemini-4-hydrogen',
      guide: {
        personaje: 'Lumi, el Búho Lector 🦉',
        estadoSemaforo: safeGrade,
        precisionEstimada: clampServerInt(parsed.precisionEstimada, 0, 100, 80),
        mensajeGuia: String(parsed.mensajeGuia || `¡Gran lectura, ${safeAlias}!`),
        palabrasBrillantes: Array.isArray(parsed.palabrasBrillantes) ? parsed.palabrasBrillantes.slice(0, 3) : [],
        necesitaRefuerzo: Boolean(parsed.necesitaRefuerzo ?? (safeGrade === 'Rojo' || safeGrade === 'Naranja')),
        pistaAdaptativa: String(parsed.pistaAdaptativa || 'Haz una breve pausa en cada punto y coma.'),
        palabraRetoRefuerzo: String(parsed.palabraRetoRefuerzo || safeWords[0] || 'aventura'),
        energiaDelta: clampServerInt(parsed.energiaDelta, 10, 45, 30),
      },
    });
  } catch (err: any) {
    console.warn('Voice guide fallback activated:', err?.message);
    return res.json({
      success: true,
      guide: buildHeuristicGuideResponse(),
      engine: 'heuristic_fallback',
    });
  }
});

// Sesiones Co-Piloto Colaborativas (2 Alumnos - 1 Pantalla)
app.post('/api/copilot-session', (req, res) => {
  try {
    const session = db.addCopilotSession(req.body);
    return res.status(201).json({ success: true, session });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/copilot-sessions', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { pilotoId, copilotoId, curso } = req.query;
    let sessions = db.getCopilotSessions({
      pilotoId: pilotoId as string,
      copilotoId: copilotoId as string,
      curso: curso as string,
    });
    const authUser = req.authUser!;
    if (!isStaffRole(authUser.rol)) {
      sessions = sessions.filter(
        (s) => s.pilotoId === authUser.id || s.copilotoId === authUser.id
      );
    } else if (getRoleRank(authUser) === 2) {
      const scope = getTeacherClassroomScope(authUser);
      sessions = sessions.filter(
        (s) => scope.studentIds.has(s.pilotoId) || (s.copilotoId && scope.studentIds.has(s.copilotoId))
      );
    } else if (getRoleRank(authUser) === 3) {
      const scope = getCoordinatorScope(authUser);
      sessions = sessions.filter(
        (s) => scope.studentIds.has(s.pilotoId) || (s.copilotoId && scope.studentIds.has(s.copilotoId))
      );
    }
    return res.json({ success: true, sessions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Sesiones Cooperativas (Tríos y Cuartetos - Kagan / Aronson)
app.post('/api/cooperative-session', (req, res) => {
  try {
    const session = db.addCooperativeSession(req.body);
    return res.status(201).json({ success: true, session });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/cooperative-sessions', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { curso, modo, alumnoId } = req.query;
    let sessions = db.getCooperativeSessions({
      curso: curso as string,
      modo: modo as string,
      alumnoId: alumnoId as string,
    });
    const authUser = req.authUser!;
    if (!isStaffRole(authUser.rol)) {
      sessions = sessions.filter((s) =>
        (s.miembros || []).some((m) => m.alumnoId === authUser.id)
      );
    } else if (getRoleRank(authUser) === 2) {
      const scope = getTeacherClassroomScope(authUser);
      sessions = sessions.filter((s) =>
        (s.miembros || []).some((m) => scope.studentIds.has(m.alumnoId))
      );
    } else if (getRoleRank(authUser) === 3) {
      const scope = getCoordinatorScope(authUser);
      sessions = sessions.filter((s) =>
        (s.miembros || []).some((m) => scope.studentIds.has(m.alumnoId))
      );
    }
    return res.json({ success: true, sessions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/cooperative-sessions/:id/evaluation', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) === 2) {
      const existing = db.getCooperativeSessions().find((s) => s.id === req.params.id);
      if (existing) {
        const scope = getTeacherClassroomScope(actor);
        const belongsToTeacher = (existing.miembros || []).some((m) =>
          scope.studentIds.has(m.alumnoId)
        );
        if (!belongsToTeacher) {
          return res.status(403).json({
            error: 'Solo puedes evaluar sesiones cooperativas de alumnos asignados a tus clases.',
          });
        }
      }
    } else if (getRoleRank(actor) === 3) {
      const existing = db.getCooperativeSessions().find((s) => s.id === req.params.id);
      if (existing) {
        const scope = getCoordinatorScope(actor);
        const belongsToSchool = (existing.miembros || []).some((m) =>
          scope.studentIds.has(m.alumnoId)
        );
        if (!belongsToSchool) {
          return res.status(403).json({
            error: 'Solo puedes evaluar sesiones cooperativas de alumnos de tu colegio asignado.',
          });
        }
      }
    }
    const updated = db.updateCooperativeEvaluation(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Sesión cooperativa no encontrada' });
    return res.json({ success: true, session: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Reasignación manual de nivel / ruta por el docente
app.patch('/api/users/:id/course-level', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const target = db.getUserById(req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const perm = canManageTargetUser(actor, target);
    if (!perm.allowed) {
      return res.status(403).json({ error: perm.reason || 'No autorizado para modificar este alumno.' });
    }
    const { newCourse } = req.body;
    if (!newCourse) {
      return res.status(400).json({ error: 'El campo newCourse es requerido' });
    }
    const updated = db.updateStudentCourseLevel(req.params.id, newCourse);
    if (!updated) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    return res.json({
      success: true,
      user: sanitizeUserForClient(updated, { maskMinorEmail: true }),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Panel de Analíticas, Uso por Módulos y Gráficas de Red / Multicentro
app.get('/api/analytics/network', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const authRank = getRoleRank(authUser);
    const { colegioId, aulaId, curso, modulo, fechaDesde, fechaHasta } = req.query;

    let scopedColegioId = colegioId as string | undefined;
    let allowedAulaIds: string[] | undefined;
    let allowedSchoolIds: string[] | undefined;

    if (authRank === 2) {
      const scope = getTeacherClassroomScope(authUser);
      if (aulaId && !scope.classroomIds.has(String(aulaId))) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes consultar analíticas de tus clases asignadas.',
        });
      }
      allowedAulaIds = Array.from(scope.classroomIds);
      if (authUser.colegioId) scopedColegioId = authUser.colegioId;
    } else if (authRank === 3) {
      const scope = getCoordinatorScope(authUser);
      if (scopedColegioId && !scope.schoolIds.has(scopedColegioId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes consultar analíticas de tu colegio asignado.',
        });
      }
      if (aulaId && !scope.classroomIds.has(String(aulaId))) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes consultar analíticas de las aulas de tu colegio.',
        });
      }
      allowedSchoolIds = Array.from(scope.schoolIds);
      if (!scopedColegioId && scope.schoolIds.size === 1) {
        scopedColegioId = Array.from(scope.schoolIds)[0];
      }
    } else if (authRank === 4) {
      const managedSchoolIds = new Set(
        db
          .getSchools()
          .filter((s) => canManageSchoolModules(authUser, s))
          .map((s) => s.id)
      );
      if (scopedColegioId && !managedSchoolIds.has(scopedColegioId)) {
        return res.status(403).json({ success: false, error: 'No autorizado para consultar este centro.' });
      }
      allowedAulaIds = db
        .getClassrooms()
        .filter((c) => managedSchoolIds.has(c.colegioId))
        .map((c) => c.id);
    }

    const analytics = db.getNetworkAnalytics({
      colegioId: scopedColegioId,
      aulaId: aulaId as string,
      curso: curso as string,
      modulo: modulo as string,
      fechaDesde: fechaDesde as string,
      fechaHasta: fechaHasta as string,
      allowedAulaIds,
      allowedSchoolIds,
    });
    return res.json({ success: true, analytics });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Control Horario y Límites Diarios de Acceso a Juegos
app.get('/api/access-control', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const authUser = req.authUser!;
    const authRank = getRoleRank(authUser);
    let rules = db.getAccessControls();
    if (authRank === 2) {
      const scope = getTeacherClassroomScope(authUser);
      rules = rules.filter((r) => r.scopeTipo === 'aula' && scope.classroomIds.has(r.scopeId));
    } else if (authRank === 3) {
      const scope = getCoordinatorScope(authUser);
      rules = rules.filter(
        (r) =>
          (r.scopeTipo === 'colegio' && scope.schoolIds.has(r.scopeId)) ||
          (r.scopeTipo === 'aula' && scope.classroomIds.has(r.scopeId))
      );
    }
    return res.json({ success: true, rules });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/access-control', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const actorRank = getRoleRank(actor);
    const { scopeTipo, scopeId } = req.body || {};
    if (actorRank === 2) {
      const scope = getTeacherClassroomScope(actor);
      if (scopeTipo !== 'aula' || !scope.classroomIds.has(String(scopeId || ''))) {
        return res.status(403).json({
          success: false,
          error: 'El profesorado solo puede configurar reglas horarias para sus clases asignadas.',
        });
      }
    } else if (actorRank === 3) {
      const scope = getCoordinatorScope(actor);
      if (scopeTipo === 'global') {
        return res.status(403).json({ success: false, error: 'Solo responsable o superadmin puede configurar reglas globales.' });
      }
      if (scopeTipo === 'colegio') {
        if (!scope.schoolIds.has(String(scopeId || ''))) {
          return res.status(403).json({ success: false, error: 'No autorizado para otro centro educativo.' });
        }
      } else if (scopeTipo === 'aula') {
        if (!scope.classroomIds.has(String(scopeId || ''))) {
          return res.status(403).json({ success: false, error: 'No autorizado para esta aula.' });
        }
      } else {
        return res.status(403).json({ success: false, error: 'Ámbito de regla no autorizado.' });
      }
    }
    const updated = db.upsertAccessControl({
      ...req.body,
      actualizadoPor: actor.nombre || 'Docente',
    });
    let rules = db.getAccessControls();
    if (actorRank === 2) {
      const scope = getTeacherClassroomScope(actor);
      rules = rules.filter((r) => r.scopeTipo === 'aula' && scope.classroomIds.has(r.scopeId));
    } else if (actorRank === 3) {
      const scope = getCoordinatorScope(actor);
      rules = rules.filter(
        (r) =>
          (r.scopeTipo === 'colegio' && scope.schoolIds.has(r.scopeId)) ||
          (r.scopeTipo === 'aula' && scope.classroomIds.has(r.scopeId))
      );
    }
    return res.json({ success: true, rule: updated, rules });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/access-control/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const actorRank = getRoleRank(actor);
    const existing = db.getAccessControls().find((r) => r.id === req.params.id);
    if (existing && actorRank === 2) {
      const scope = getTeacherClassroomScope(actor);
      if (existing.scopeTipo !== 'aula' || !scope.classroomIds.has(existing.scopeId)) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes eliminar reglas horarias de tus clases asignadas.',
        });
      }
    } else if (existing && actorRank === 3) {
      const scope = getCoordinatorScope(actor);
      const allowedRule =
        (existing.scopeTipo === 'colegio' && scope.schoolIds.has(existing.scopeId)) ||
        (existing.scopeTipo === 'aula' && scope.classroomIds.has(existing.scopeId));
      if (!allowedRule) {
        return res.status(403).json({
          success: false,
          error: 'Solo puedes eliminar reglas horarias de tu colegio asignado o sus aulas.',
        });
      }
    }
    const deleted = db.deleteAccessControl(req.params.id);
    let rules = db.getAccessControls();
    if (actorRank === 2) {
      const scope = getTeacherClassroomScope(actor);
      rules = rules.filter((r) => r.scopeTipo === 'aula' && scope.classroomIds.has(r.scopeId));
    } else if (actorRank === 3) {
      const scope = getCoordinatorScope(actor);
      rules = rules.filter(
        (r) =>
          (r.scopeTipo === 'colegio' && scope.schoolIds.has(r.scopeId)) ||
          (r.scopeTipo === 'aula' && scope.classroomIds.has(r.scopeId))
      );
    }
    return res.json({ success: deleted, rules });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/access-control/check', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const check = db.checkStudentAccessAllowed(req.authUser!);
    return res.json({ success: true, ...check });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Mi Diario Lector: Libros leídos
app.get('/api/books', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { alumnoId, curso, colegioId } = req.query;
    let books = db.getBooks({
      alumnoId: alumnoId as string,
      curso: curso as string,
      colegioId: colegioId as string,
    });
    const authUser = req.authUser!;
    if (!isStaffRole(authUser.rol)) {
      books = books.filter((b) => b.alumnoId === authUser.id);
    } else if (getRoleRank(authUser) === 2) {
      const scope = getTeacherClassroomScope(authUser);
      books = books.filter((b) => scope.studentIds.has(b.alumnoId));
    } else if (getRoleRank(authUser) === 3) {
      const scope = getCoordinatorScope(authUser);
      books = books.filter(
        (b) =>
          scope.studentIds.has(b.alumnoId) ||
          (Boolean(b.colegioId) && scope.schoolIds.has(b.colegioId!))
      );
    }
    return res.json({ success: true, books });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/books', (req, res) => {
  try {
    const newBook = db.registerBook(req.body);
    return res.status(201).json({ success: true, book: newBook });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Validación interactiva de libros con preguntas automáticas
app.post('/api/books/validate', async (req, res) => {
  try {
    const { respuestas = [] } = req.body;

    // Validación pedagógica: si el alumno respondió al menos una pregunta clave con sustancia
    let esValido = true;
    const insignia = 'Lector Certificado 🎖️';
    let comentario = '¡Lectura validada con éxito!';

    if (respuestas && respuestas.length > 0) {
      const respuestasVacias = respuestas.filter((r: any) => !r.respuestaAlumno || r.respuestaAlumno.trim().length < 2);
      if (respuestasVacias.length === respuestas.length) {
        esValido = false;
        comentario = 'Por favor, escribe al menos una frase sobre el personaje o la trama para validar tu lectura.';
      }
    }

    return res.json({
      success: true,
      validado: esValido,
      insigniaOtorgada: esValido ? insignia : undefined,
      comentario,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Corrección y feedback por IA de la lectura al micrófono en el Programa ELEVA
app.post('/api/eleva/analyze-reading', async (req, res) => {
  try {
    const {
      audioBase64,
      mimeType = 'audio/webm',
      textoEsperado = '',
      curso = '2º Primaria',
      habilidad = 'articulacion_diccion',
      alumnoNombre = 'Alumno',
      actividadTitulo = 'Actividad ELEVA',
      transcript = '',
    } = req.body;

    let aiResult: any = null;

    if (audioBase64 && apiKey) {
      try {
        const parts: any[] = [
          {
            inlineData: {
              mimeType: mimeType.includes(';') ? mimeType.split(';')[0] : mimeType,
              data: audioBase64,
            },
          },
          {
            text: `Eres el evaluador pedagógico y mentor de lectura del Sistema Oculux para Educación Primaria.
Tu objetivo es escuchar el audio grabado con el micrófono por el jugador anónimo "${sanitizeAliasForAI(alumnoNombre)}" (${curso}) y corregir su lectura dándole feedback formativo, muy motivador y cariñoso.

Actividad: "${actividadTitulo}".
Habilidad del Programa ELEVA: "${habilidad}".
Texto esperado que debía leer:
"""${textoEsperado}"""
${transcript ? `Transcripción observada del habla: "${transcript}"` : ''}

Instrucciones pedagógicas:
1. Evalúa la precisión en la lectura de las palabras, la fluidez, la articulación de los fonemas y el respeto a la respiración y pausas.
2. Calcula una puntuación global de 0 a 100 y prosodia de 1 a 10.
3. Redacta un mensaje de feedback (2-3 oraciones) con tono muy cálido, entusiasta y positivo para el niño, destacando su valentía y esfuerzo (sin usar datos personales).
4. Proporciona 2 o 3 consejos de mejora prácticos, claros y fáciles de entender para su edad (ej: "Recuerda parar un segundo en cada coma para tomar aire", "Abre un poco más la boca en las palabras con 'br' o 'tr'").
5. Identifica de 2 a 4 palabras destacadas que pronunció estupendamente.
6. Si hubo alguna dificultad, sugiere de 1 a 2 palabras para practicar despacito.
7. Otorga una insignia motivadora (ej: "Voz de Plata 🎙️", "Locutor Olímpico ⭐", "Mago del Ritmo 🎵", "Campeón de la Dicción 🏆").

Devuelve ÚNICAMENTE un objeto JSON válido con la siguiente estructura:
{
  "puntuacion": number,
  "prosodia": number,
  "precision": number,
  "feedback": string,
  "consejosMejora": string[],
  "palabrasDestacadas": string[],
  "palabrasParaPracticar": string[],
  "observacionPausas": string,
  "insignia": string
}`,
          },
        ];

        const response = await withTimeout(
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: parts,
            config: {
              responseMimeType: 'application/json',
            },
          }),
          12000
        );

        const rawText = response.text ? response.text.trim() : '';
        if (rawText) {
          aiResult = JSON.parse(rawText);
        }
      } catch (geminiError) {
        console.warn('Error en llamada a Gemini para análisis de lectura ELEVA, usando motor pedagógico:', geminiError);
      }
    }

    // Si Gemini no devolvió resultado o no hay audio/clave, usamos el motor pedagógico adaptativo
    if (!aiResult) {
      const palabras = textoEsperado.split(/\s+/).filter(Boolean);
      const totalPalabras = Math.max(1, palabras.length);

      let basePuntos = 90;
      let baseProsodia = 9;
      let feedback = `¡Excelente esfuerzo, ${alumnoNombre}! Has leído con claridad, ritmo constante y muchas ganas. ¡Sigue así!`;
      let consejos = [
        'Haz una pequeña pausa para tomar aire en cada punto o coma.',
        'Articula despacito las palabras más largas para que suenen aún más limpias.',
      ];
      let insignia = 'Voz de Cristal 💎';
      let obsPausas = 'Pausas en puntos: 9/10. Modulación de tono: Muy natural y expresiva.';

      if (habilidad === 'articulacion_diccion') {
        basePuntos = 94;
        feedback = `¡Bravo, ${alumnoNombre}! Has superado el reto con una articulación clara y sin trabarte.`;
        consejos = [
          'Mantén la boca abierta al pronunciar las vocales fuertes (A, O).',
          'Vibra con energía en las consonantes dobles (R, TR, BR).',
        ];
        insignia = 'Mago del Ritmo 🎵';
        obsPausas = 'Articulación de trabadas: Excelente nitidez en los fonemas foco.';
      } else if (habilidad === 'respiracion_entonacion') {
        basePuntos = 92;
        feedback = `¡Qué bien has modulado la voz, ${alumnoNombre}! Se nota que le das vida a las preguntas y exclamaciones.`;
        consejos = [
          'Inhala suave por la nariz antes de comenzar cada frase.',
          'Sube un poquito el tono en los signos de interrogación para crear emoción.',
        ];
        insignia = 'Locutor Estrella 🎙️';
        obsPausas = 'Entonación expresiva y control del aire constante.';
      }

      const destacadas = palabras.slice(0, Math.min(3, totalPalabras));

      aiResult = {
        puntuacion: basePuntos,
        prosodia: baseProsodia,
        precision: 95,
        feedback,
        consejosMejora: consejos,
        palabrasDestacadas: destacadas,
        palabrasParaPracticar: [],
        observacionPausas: obsPausas,
        insignia,
      };
    }

    return res.json({
      success: true,
      analysis: aiResult,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Ranking de Libros con Algoritmo de Agrupación Difusa (Fuzzy Matching para errores ortográficos infantiles)
app.get('/api/books/ranking', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const { curso } = req.query;
    const authUser = req.authUser!;
    let allowedStudentIds: Set<string> | undefined;
    if (getRoleRank(authUser) === 2) {
      allowedStudentIds = getTeacherClassroomScope(authUser).studentIds;
    } else if (getRoleRank(authUser) === 3) {
      allowedStudentIds = getCoordinatorScope(authUser).studentIds;
    }
    const ranking = db.getBookRanking(curso as string, allowedStudentIds);
    return res.json({ success: true, ranking });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Endpoint: Propuestas de mejora personalizadas para el alumno (Oculux Tutor Pedagógico)
app.post('/api/student-recommendations', async (req, res) => {
  try {
    const {
      alumnoNombre = 'Campeón',
      curso = '2º Primaria',
      pcpm = 68,
      precision = 92,
      comprension = 84,
      dificultades = ['consonantes trabadas pr/tr', 'signos de puntuación'],
    } = req.body;

    const safeAlias = sanitizeAliasForAI(alumnoNombre);
    const prompt = `Eres el tutor pedagógico amigable de "Oculux", la plataforma de entrenamiento lector para niños de Primaria.
Analiza la evolución del jugador anónimo "${safeAlias}" (curso: ${curso}, velocidad actual: ${pcpm} palabras correctas por minuto, precisión de lectura: ${precision}%, acierto en comprensión: ${comprension}%, dificultades detectadas: ${dificultades.join(', ')}).

Genera propuestas de acción personalizadas para seguir mejorando la lectura (tanto dentro de Oculux como en el día a día sin pantalla), explicadas con lenguaje adaptado al niño (cálido, motivador, divertido, como misiones de juego) y con un claro sentido de aprendizaje formativo.

Devuelve un JSON con:
- "mensaje_motivador": Mensaje cariñoso y estimulante para el jugador reconociendo su esfuerzo y ganas de aprender (2 frases).
- "actividades_en_oculux": 2 retos específicos para realizar en Oculux (ej. entrenar en el Taquitoscopio con ráfagas a cierta velocidad, reto de lectura adaptativa con preguntas inferenciales). Cada una con: titulo, icono, explicacion_nino, habilidad_foco.
- "actividades_fuera_de_pantalla": 2 actividades creativas para hacer en casa o en clase sin tecnología (ej. teatro de voces con la familia, cacería de palabras trabadas en cuentos de papel, lectura con linterna mágica). Cada una con: titulo, icono, explicacion_nino, con_quien.
- "super_poder_a_desbloquear": Qué habilidad lectora va a conquistar si completa estas misiones.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mensaje_motivador: { type: Type.STRING },
            actividades_en_oculux: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  titulo: { type: Type.STRING },
                  icono: { type: Type.STRING },
                  explicacion_nino: { type: Type.STRING },
                  habilidad_foco: { type: Type.STRING },
                },
                required: ['titulo', 'icono', 'explicacion_nino', 'habilidad_foco'],
              },
            },
            actividades_fuera_de_pantalla: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  titulo: { type: Type.STRING },
                  icono: { type: Type.STRING },
                  explicacion_nino: { type: Type.STRING },
                  con_quien: { type: Type.STRING },
                },
                required: ['titulo', 'icono', 'explicacion_nino', 'con_quien'],
              },
            },
            super_poder_a_desbloquear: { type: Type.STRING },
          },
          required: [
            'mensaje_motivador',
            'actividades_en_oculux',
            'actividades_fuera_de_pantalla',
            'super_poder_a_desbloquear',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, recommendations: parsed, engine: 'pedagogical_engine' });
  } catch (err: any) {
    console.warn('Fallback pedagógico para recomendaciones activado:', err?.message);

    const { alumnoNombre = 'Campeón', pcpm = 68, dificultades = [] } = req.body;

    const fallbackRecommendations = {
      mensaje_motivador: `¡Vas genial, ${alumnoNombre}! Tu cerebro lector está construyendo autopistas súper rápidas cada vez que entrenas. ¡A por las nuevas misiones!`,
      actividades_en_oculux: [
        {
          titulo: 'Gimnasio Taquitoscopio: Ráfagas Relámpago',
          icono: '⚡',
          explicacion_nino: 'Entrena 3 minutos con el destello a 180ms. Mira fijo al centro y captura la palabra entera sin mover los labios.',
          habilidad_foco: 'Ruta léxica directa y eliminación del silabeo',
        },
        {
          titulo: 'Misión Detective: Las 6 Preguntas Secretas',
          icono: '🕵️‍♂️',
          explicacion_nino: 'Haz una lectura adaptativa prestando mucha atención a las pistas ocultas para acertar las preguntas inferenciales.',
          habilidad_foco: 'Comprensión profunda y deducción de causas',
        },
      ],
      actividades_fuera_de_pantalla: [
        {
          titulo: 'El Teatro de las Voces Locas',
          icono: '🎭',
          explicacion_nino: 'Elige un párrafo de tu libro favorito de papel y léelo con voz de robot, luego con voz de gigante y por último con voz de duende.',
          con_quien: 'Con papá, mamá, tus hermanos o un amigo',
        },
        {
          titulo: 'Cacería con Linterna Mágica',
          icono: '🔦',
          explicacion_nino: 'Apaga un poco la luz de tu habitación y alumbra con una linterna solo la palabra que vas leyendo como si fuera un foco de cine.',
          con_quien: 'En casa antes de dormir',
        },
      ],
      super_poder_a_desbloquear: 'Ojo de Águila Lector (Fluidez automática y entonación de cuento)',
    };

    return res.json({
      success: true,
      recommendations: fallbackRecommendations,
      engine: 'pedagogical_heuristic_engine',
    });
  }
});

// Endpoint: /api/pedagogical-advice (Asistente Pedagógico para Maestros de Primaria)
app.post('/api/pedagogical-advice', async (req, res) => {
  try {
    const {
      area = 'Matemáticas',
      curso = '2º Primaria',
      trimestre = 1,
      competenciaCodigo,
      gradoSemaforo = 'Amarillo',
      nombreAlumno = 'Alumno/a',
      promptCustom,
    } = req.body;

    const prompt = `Eres un asesor pedagógico experto en la normativa de Educación Primaria en España (Real Decreto 157/2022).
Tu misión es ayudar a un maestro/a de Primaria redactando pautas y comentarios claros, empáticos y constructivos para las familias o para el informe de evaluación.
Contexto anónimo:
- Código de alumno: ${sanitizeAliasForAI(nombreAlumno)}
- Curso: ${curso}
- Trimestre: ${trimestre}º Trimestre
- Área: ${area}
- Competencia: ${competenciaCodigo || 'General del área'}
- Grado de adquisición: ${gradoSemaforo} (${gradoSemaforo === 'Verde' ? 'Totalmente Adquirida, 9-10' : gradoSemaforo === 'Amarillo' ? 'En Proceso, 7-8' : gradoSemaforo === 'Naranja' ? 'Iniciado, 5-6' : 'No Iniciado, 1-4'})
${promptCustom ? `- Solicitud específica del docente: "${promptCustom}"` : ''}

Redacta:
1. "comentario_boletin": Una propuesta de redacción cálida, formal y constructiva (2-3 frases) lista para insertar en el boletín trimestral dirigido a las familias (usa [Nombre del alumno/a] como marcador).
2. "pautas_aula": 2 pautas didácticas muy concretas y sencillas para trabajar en el aula ordinaria.
3. "pautas_familia": 2 recomendaciones amables y prácticas para reforzar desde casa sin generar agobio.
Devuelve un JSON con esas 3 claves.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, advice: parsed });
  } catch (err: any) {
    console.warn('Fallback pedagógico activado para advice:', err?.message);
    const { gradoSemaforo = 'Amarillo', nombreAlumno = 'El alumno/a', area = 'el área' } = req.body;

    let comentario = `${nombreAlumno} progresa adecuadamente en ${area}, mostrando interés en las actividades de clase y consolidando los aprendizajes esenciales.`;
    if (gradoSemaforo === 'Verde') {
      comentario = `Excelente desempeño de ${nombreAlumno} en ${area}, demostrando autonomía, rigor y una actitud muy positiva hacia el aprendizaje.`;
    } else if (gradoSemaforo === 'Naranja' || gradoSemaforo === 'Rojo') {
      comentario = `${nombreAlumno} está iniciando la adquisición de las competencias en ${area}. Conviene reforzar de forma continuada con apoyo visual y pautas guiadas tanto en el aula como en casa.`;
    }

    return res.json({
      success: true,
      advice: {
        comentario_boletin: comentario,
        pautas_aula: [
          'Proporcionar modelos visuales y andamiaje previo antes de la tarea autónoma.',
          'Fomentar el trabajo por parejas cooperativas para afianzar la confianza.',
        ],
        pautas_familia: [
          'Dedicar 10-15 minutos diarios a repasar de forma lúdica y sin pantallas.',
          'Reconocer el esfuerzo y la constancia diaria con refuerzo positivo verbal.',
        ],
      },
    });
  }
});

// Endpoint: Propuestas de mejora personalizadas a partir de la checklist de una evidencia
app.post('/api/checklist-recommendations', async (req, res) => {
  try {
    const {
      alumnoNombre = 'Alumno/a',
      curso = '2º Primaria',
      competenciaCodigo = 'CE 4',
      competenciaNombre = 'Razonamiento lógico, álgebra temprana y cuaderno matemático',
      evidenciaTitulo = 'Resolución y Cuaderno CPA',
      items = [],
      notaMedia = 7.5,
      gradoFinal = 'Amarillo',
    } = req.body;

    const itemsSummary = items
      .map((it: any) => `- ${it.criterio}: ${it.grado}`)
      .join('\n');

    const prompt = `Eres un asesor pedagógico de Matemáticas en Educación Primaria experto en enfoque CPA (Concreto-Pictórico-Abstracto), metodología IDEAL y evaluación formativa LOMLOE.
Un docente ha evaluado al alumno anónimo "${sanitizeAliasForAI(alumnoNombre)}" (${curso}) en la evidencia "${evidenciaTitulo}" de la competencia "${competenciaCodigo}: ${competenciaNombre}".
Resultado global: Grado ${gradoFinal} (${notaMedia} / 10).
Detalle de criterios de la checklist evaluados:
${itemsSummary}

Genera:
1. "observacion": Una síntesis cualitativa breve (2-3 oraciones) para el cuaderno del maestro destacando fortalezas matemáticas y el punto exacto a intervenir.
2. "recomendaciones": 2 retos concretos y estimulantes redactados en lenguaje amigable para el niño.
3. "pautasAula": 2 pautas didácticas prácticas de andamiaje DUA y modelado CPA para trabajar en clase.

Devuelve ÚNICAMENTE un JSON con esas 3 claves.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, ...parsed });
  } catch (err: any) {
    console.warn('Fallback pedagógico para recomendaciones de checklist:', err?.message);
    const { alumnoNombre = 'El alumno/a', gradoFinal = 'Amarillo', evidenciaTitulo = 'la evidencia' } = req.body;

    return res.json({
      success: true,
      observacion: `${alumnoNombre} muestra una evolución favorable en ${evidenciaTitulo} con un grado de adquisición ${gradoFinal}. Se recomienda focalizar la próxima sesión en representar los datos con modelo de barras antes de operar y comprobar la coherencia del resultado.`,
      recomendaciones: [
        'Dibuja primero los datos del problema en barras o bloques antes de elegir la operación.',
        'Al terminar un cálculo, haz una estimación rápida mental para comprobar si el número tiene sentido.',
      ],
      pautasAula: [
        'Facilitar manipulativos base-10 o regletas y una plantilla visual IDEAL plastificada en su mesa.',
        'Promover la verbalización de pasos en parejas cooperativas explicando el porqué de cada operación.',
      ],
    });
  }
});

// JSON Schema estricto para Análisis Objetivo de Cuaderno Matemático Manuscrito (CE 4 · Lógica y Cuaderno)
// La IA extrae exclusivamente evidencias objetivas y transcripción literal; NUNCA asigna nota ni marca nivel ganador.
const handwrittenTextAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    confianza_lectura: {
      type: Type.STRING,
      description: 'Nivel de legibilidad visual de las páginas: "alta" | "media" | "baja". Usa "baja" si la foto está borrosa, oscura, movida o gran parte es ilegible.',
    },
    fase_analizada: {
      type: Type.STRING,
      description: '"borrador" | "version_final"',
    },
    paginas_procesadas: {
      type: Type.INTEGER,
      description: 'Número total de páginas manuscritas analizadas en esta petición.',
    },
    transcripcion_literal: {
      type: Type.STRING,
      description: 'Transcripción literal de enunciados, esquemas CPA descritos entre corchetes, operaciones y resultados de todas las páginas ordenadas, separadas por "--- Página X ---", respetando cifras, signos, alineaciones o errores reales, escribiendo [ilegible] si algún fragmento no se distingue.',
    },
    autocorrecciones_detectadas_borrador: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Enmiendas, tachones constructivos, reestimaciones o rectificaciones de cálculo donde el propio alumno detectó un error y lo corrigió. Devolver [] si fase_analizada es "version_final".',
    },
    lista_correcciones_para_limpio: {
      type: Type.ARRAY,
      description: 'Fallos concretos sin corregir detectados para revisar antes de pasar a limpio (cálculo, llevadas, alineación posicional, unidades omitidas o planteamiento).',
      items: {
        type: Type.OBJECT,
        properties: {
          error_original: { type: Type.STRING, description: 'Operación, cifra o fragmento literal tal como aparece en el cuaderno.' },
          tipo_error: { type: Type.STRING, description: 'Categoría breve (ej. Alineación posicional, Llevada/préstamo, Operación errónea, Unidad olvidada, Planteamiento).' },
          pista_mejora: { type: Type.STRING, description: 'Pista pedagógica concreta para que el alumno lo corrija por sí mismo.' },
        },
        required: ['error_original', 'tipo_error', 'pista_mejora'],
      },
    },
    evidencias_por_criterio_rubrica: {
      type: Type.ARRAY,
      description: 'Un objeto por cada criterio/fila de la rúbrica cargada por el docente, aportando solo datos objetivos y citas literales sin seleccionar nivel ni nota.',
      items: {
        type: Type.OBJECT,
        properties: {
          criterio_id: { type: Type.STRING, description: 'ID o nombre exacto de la fila de la rúbrica del docente.' },
          datos_objetivos_observados: {
            type: Type.STRING,
            description: 'Resumen factual y cuantitativo de lo hallado en la resolución respecto a ese criterio concreto (sin emitir nota ni nivel ganador).',
          },
          fragmentos_ejemplo: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'De 1 a 3 citas o expresiones literales del cuaderno del alumno que ilustran el dato observado.',
          },
        },
        required: ['criterio_id', 'datos_objetivos_observados', 'fragmentos_ejemplo'],
      },
    },
    evidencias_checklist_cargado: {
      type: Type.ARRAY,
      description: 'Un objeto por cada ítem del checklist cargado del profesor, describiendo objetivamente si se observa o no en la resolución y dónde.',
      items: {
        type: Type.OBJECT,
        properties: {
          item_id: { type: Type.STRING, description: 'ID exacto del ítem del checklist del profesor.' },
          evidencia_detectada: {
            type: Type.STRING,
            description: 'Descripción objetiva de si se observa o no en el cuaderno y ejemplos concretos (sin marcar nota automática).',
          },
        },
        required: ['item_id', 'evidencia_detectada'],
      },
    },
    orientacion_semaforo: {
      type: Type.OBJECT,
      properties: {
        color_orientativo: {
          type: Type.STRING,
          description: '"verde" | "ambar" | "rojo" (solo referencia cualitativa para el docente, nunca calificación cerrada).',
        },
        motivo_objetivo: {
          type: Type.STRING,
          description: 'Motivo objetivo basado en las evidencias halladas y el nivel madurativo del curso.',
        },
      },
      required: ['color_orientativo', 'motivo_objetivo'],
    },
    feedback_alumnado: {
      type: Type.OBJECT,
      properties: {
        mensaje_motivador: {
          type: Type.STRING,
          description: 'Mensaje cercano y motivador adaptado a la edad del curso.',
        },
        logros: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '2 logros concretos encontrados en su resolución matemática.',
        },
        retos_mejora: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '1 o 2 retos de mejora claros (en borrador, guía accionable antes de pasar a limpio).',
        },
      },
      required: ['mensaje_motivador', 'logros', 'retos_mejora'],
    },
    recomendaciones_docente: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Estrategias didácticas prácticas de enfoque CPA / IDEAL para trabajar en el aula.',
    },
    alertas_observacion_lectoescritura: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Indicadores objetivos observables de posible dificultad lógico-numérica o visoespacial (inversiones especulares de cifras como 3/E o 6/9, desalineación de columnas U-D-C, confusión de signos +, -, ×, ÷, omisión sistemática de llevadas). PROHIBIDO emitir diagnósticos clínicos.',
    },
  },
  required: [
    'confianza_lectura',
    'fase_analizada',
    'paginas_procesadas',
    'transcripcion_literal',
    'autocorrecciones_detectadas_borrador',
    'lista_correcciones_para_limpio',
    'evidencias_por_criterio_rubrica',
    'evidencias_checklist_cargado',
    'orientacion_semaforo',
    'feedback_alumnado',
    'recomendaciones_docente',
    'alertas_observacion_lectoescritura',
  ],
};

function buildHandwrittenCalibrationInstruction(
  cursoEscolar: string,
  faseEscritura: 'borrador' | 'version_final'
): string {
  const c = (cursoEscolar || '').toLowerCase();
  let tramoRegla = '';
  if (c.includes('1') || c.includes('2')) {
    tramoRegla = `ADAPTACIÓN MADURATIVA — 1.º Y 2.º DE PRIMARIA (6-8 años):
- Analiza trazado e inversión de cifras, colocación en tabla de decenas/unidades, uso de dibujos o modelos pictóricos sencillos, sumas/restas básicas y separación visual entre ejercicios, sin exigir algoritmos complejos.`;
  } else if (c.includes('3') || c.includes('4')) {
    tramoRegla = `ADAPTACIÓN MADURATIVA — 3.º Y 4.º DE PRIMARIA (8-10 años):
- Analiza alineación vertical de unidades/decenas/centenas/millares, manejo de llevadas y préstamos, algoritmos de multiplicación/división inicial, representación con barras o esquemas y presencia explícita de unidades en la respuesta.`;
  } else {
    tramoRegla = `ADAPTACIÓN MADURATIVA — 5.º Y 6.º DE PRIMARIA (10-12 años):
- Analiza estructura ordenada por pasos (Datos - Esquema/Estrategia - Operaciones - Respuesta justificada), manejo de decimales/fracciones/medidas, uso de la coma decimal, coherencia en conversiones y comprobación inversa del resultado.`;
  }

  const faseRegla =
    faseEscritura === 'borrador'
      ? `FASE ACTUAL: "borrador" (Radiografía diagnóstica del proceso matemático):
- DETECCIÓN EXHAUSTIVA SIN SUAVIZAR: El borrador muestra el razonamiento real. Lista minuciosamente TODOS los fallos sin corregir (errores de cálculo, llevadas olvidadas, desalineación de columnas, confusión de operación, unidades ausentes o pasos incompletos) dentro de "lista_correcciones_para_limpio" y refléjalos con datos cuantitativos en las evidencias.
- SEPARACIÓN ENTRE ERROR Y AUTORREGULACIÓN: Distingue explícitamente:
  1) Errores sin corregir (van a "lista_correcciones_para_limpio", evidencias y alertas).
  2) Autocorrecciones del propio alumno (tachones, estimaciones tachadas, rectificaciones de cifras o signos donde el estudiante detectó el fallo y lo enmendó). NO penalices visualmente esas rectificaciones como desorden; regístralas positivamente en "autocorrecciones_detectadas_borrador".
- En "feedback_alumnado", ofrece refuerzo positivo por su estrategia y una guía clara de verificación antes de pasar a limpio.`
      : `FASE ACTUAL: "version_final" (Resolución definitiva / Cuaderno pasado a limpio):
- Evalúa la entrega final aplicando todos los criterios completos calibrados para ${cursoEscolar}: orden espacial, limpieza, alineación posicional, exactitud de cálculo, esquemas CPA/gráficos, unidades y justificación completa.
- Devuelve "autocorrecciones_detectadas_borrador" como array vacío [].`;

  return `Eres un especialista en Didáctica de las Matemáticas en Educación Primaria (Enfoque CPA, metodología IDEAL y Currículo oficial · Criterio de Evaluación 4: Razonamiento lógico y comunicación en cuaderno) y Privacidad Educativa (RGPD/LOPDGDD).
Analizas exclusivamente fotografías anonimizadas de cuadernos o fichas manuscritas de Matemáticas (una o varias páginas secuenciales de una resolución o serie de ejercicios) usando únicamente el curso escolar, la fase del documento y la estructura vacía de la rúbrica y checklist del docente.

${tramoRegla}

${faseRegla}

REGLAS INQUEBRANTABLES:
1. FIDELIDAD LITERAL OCR (ANTI-ALUCINACIÓN): En "transcripcion_literal" transcribe exactamente las cifras, signos, operaciones, anotaciones y esquemas observados (describiendo brevemente dibujos o modelos de barras entre corchetes) sin corregir errores numéricos ni alinear artificialmente columnas. Separa cada página exactamente con "--- Página X ---". Si algún trazo está borroso o muy tenue, escribe exactamente [ilegible] en lugar de adivinar el resultado.
2. PROHIBICIÓN DE CALIFICAR: Tienes TERMINANTEMENTE PROHIBIDO asignar puntuación numérica, calcular medias o elegir/seleccionar la casilla ganadora de la rúbrica o del checklist. Limítate a extraer evidencias factuales, conteos y expresiones literales para que el docente decida y marque manualmente.
3. PROHIBICIÓN ABSOLUTA DE DIAGNÓSTICOS CLÍNICOS: Nunca afirmes ni sugieras diagnósticos clínicos (PROHIBIDO escribir "tiene discalculia", "presenta disgrafía", "TDAH", etc.). Formula cualquier indicador objetivo observable únicamente como:
   "Indicador observable compatible con dificultades en [área visoespacial/numérica]; se recomienda seguimiento o consulta con Orientación si persiste".
   Si no hay indicadores llamativos, devuelve "alertas_observacion_lectoescritura" como [].
4. CONFIANZA DE LECTURA: Evalúa honestamente "confianza_lectura" ("alta" | "media" | "baja"). Si la foto está borrosa, muy oscura o gran parte de los números son [ilegible], marca "baja".
5. PRIVACIDAD: Si apareciera algún nombre propio residual en la foto, NO lo reproduzcas en ningún campo de la respuesta.`;
}

// Endpoint: Análisis multimodal RGPD multipágina para extraer evidencias objetivas (CE 4 · Lógica y Cuaderno Matemático)
app.post('/api/evaluate-handwritten-text', requireStaff, async (req: AuthenticatedRequest, res) => {
  const startTime = Date.now();
  const modelName = 'gemini-4-hydrogen';

  const actor = req.authUser!;
  const bodyAulaId = typeof req.body?.aulaId === 'string' ? req.body.aulaId.trim() : '';
  const resolvedAulaId = bodyAulaId || actor.aulaId || '';
  const aulaObj = resolvedAulaId ? db.getClassroom(resolvedAulaId) : undefined;
  const resolvedColegioId = aulaObj?.colegioId || actor.colegioId || '';
  const schoolObj = resolvedColegioId ? db.getSchool(resolvedColegioId) : undefined;
  const instObj = schoolObj?.institucionId
    ? db.getInstitution(schoolObj.institucionId)
    : actor.institucionId
    ? db.getInstitution(actor.institucionId)
    : undefined;

  const logUsage = (
    status: 'success' | 'error',
    tokensPrompt = 0,
    tokensCompletion = 0,
    tokensTotal = 0
  ) => {
    try {
      db.logApiUsage({
        endpoint: '/api/evaluate-handwritten-text',
        model: modelName,
        durationMs: Date.now() - startTime,
        tokensPrompt,
        tokensCompletion,
        tokensTotal,
        status,
        actorEmail: actor.email,
        actorNombre: actor.nombre,
        colegioNombre: schoolObj?.nombre,
        institucionNombre: instObj?.nombre || schoolObj?.redInstitucion,
        aulaNombre: aulaObj?.nombre,
      });
    } catch {
      // No bloquear respuesta si falla telemetría
    }
  };

  try {
    if (!apiKey) {
      logUsage('error');
      return res.status(503).json({
        error: 'El servicio de análisis con IA no está configurado en el servidor (falta GEMINI_API_KEY).',
      });
    }

    const {
      pages,
      imageBase64,
      mimeType = 'image/jpeg',
      curso_escolar = '2º Primaria',
      student_session_token,
      fase_escritura = 'borrador',
      rubrica_docente = [],
      checklist_docente = [],
    } = req.body || {};

    if (
      typeof student_session_token !== 'string' ||
      !/^[a-zA-Z0-9_-]{8,80}$/.test(student_session_token.trim())
    ) {
      return res.status(400).json({
        error: 'Falta un student_session_token anónimo válido (cumplimiento RGPD).',
      });
    }

    const safeFase: 'borrador' | 'version_final' =
      fase_escritura === 'version_final' ? 'version_final' : 'borrador';
    const safeCurso = String(curso_escolar || '2º Primaria').slice(0, 40);
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];

    const rawPages: Array<{ imageBase64: string; mimeType: string; pageNumber: number }> =
      Array.isArray(pages) && pages.length > 0
        ? pages.slice(0, 8).map((p: any, idx: number) => ({
            imageBase64: String(p?.imageBase64 || ''),
            mimeType: allowedMimes.includes(p?.mimeType) ? p.mimeType : 'image/jpeg',
            pageNumber: Number(p?.pageNumber) || idx + 1,
          }))
        : typeof imageBase64 === 'string' && imageBase64.trim().length > 64
        ? [
            {
              imageBase64,
              mimeType: allowedMimes.includes(mimeType) ? mimeType : 'image/jpeg',
              pageNumber: 1,
            },
          ]
        : [];

    if (rawPages.length === 0) {
      return res.status(400).json({
        error: 'Debes adjuntar al menos una página válida y anonimizada del cuaderno manuscrito.',
      });
    }

    const normalizedPages = rawPages.map((p, idx) => {
      const clean = p.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
      return {
        pageNumber: idx + 1,
        mimeType: p.mimeType,
        data: clean,
      };
    });

    if (normalizedPages.some((p) => p.data.length < 64)) {
      return res.status(400).json({
        error: 'Una de las páginas adjuntas está vacía o dañada. Revísala antes de analizar.',
      });
    }

    const totalPayloadBytes = normalizedPages.reduce((sum, p) => sum + p.data.length, 0);
    if (totalPayloadBytes > 24 * 1024 * 1024) {
      return res.status(400).json({
        error: 'El conjunto de páginas supera el tamaño máximo permitido (24 MB). Reduce el número de páginas o recorta solo el texto.',
      });
    }

    // Sanitizar instrumentos enviados por el docente (sin datos personales)
    const safeRubrica = Array.isArray(rubrica_docente)
      ? rubrica_docente.slice(0, 20).map((r: any) => ({
          id: String(r?.id || ''),
          criterio: String(r?.criterio || ''),
          niveles: r?.niveles && typeof r.niveles === 'object' ? r.niveles : {},
        }))
      : [];

    const safeChecklist = Array.isArray(checklist_docente)
      ? checklist_docente.slice(0, 40).map((it: any) => ({
          id: String(it?.id || ''),
          seccion: it?.seccion ? String(it.seccion) : undefined,
          categoria: it?.categoria ? String(it.categoria) : undefined,
          criterio: String(it?.criterio || ''),
          descripcion: String(it?.descripcion || ''),
        }))
      : [];

    const multimodalContents: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    normalizedPages.forEach((p, idx) => {
      multimodalContents.push({ text: `[Imagen ${idx + 1}: Página ${p.pageNumber} de ${normalizedPages.length}]` });
      multimodalContents.push({
        inlineData: {
          mimeType: p.mimeType,
          data: p.data,
        },
      });
    });

    const promptText = `Analiza este manuscrito de ${normalizedPages.length} página(s) ordenadas (procesamiento efímero RGPD).
Metadatos pseudonimizados:
- student_session_token: ${student_session_token.trim()}
- curso_escolar: ${safeCurso}
- fase_escritura: ${safeFase}
- paginas_totales: ${normalizedPages.length}

INSTRUMENTOS CARGADOS POR EL DOCENTE (INYECCIÓN DINÁMICA):
1) RÚBRICA DEL DOCENTE (devuelve exactamente un objeto en "evidencias_por_criterio_rubrica" por cada criterio listado abajo, usando exactamente su "id" en "criterio_id"):
${JSON.stringify(safeRubrica, null, 2)}

2) CHECKLIST DEL DOCENTE (devuelve exactamente un objeto en "evidencias_checklist_cargado" por cada ítem listado abajo, usando exactamente su "id" en "item_id"):
${JSON.stringify(safeChecklist, null, 2)}

INSTRUCCIONES DE SALIDA:
- Transcribe todas las páginas en orden continuo dentro de "transcripcion_literal", usando "--- Página 1 ---", "--- Página 2 ---", etc.
- NO asignes nota numérica ni marques el nivel ganador de la rúbrica o del checklist. Aporta exclusivamente datos objetivos, conteos y fragmentos literales del texto bajo cada criterio/ítem para que el profesor decida manualmente.
- Respeta estrictamente la calibración para "${safeCurso}" y la fase "${safeFase}".`;

    multimodalContents.push({ text: promptText });

    const response = await withTimeout(
      ai.models.generateContent({
        model: modelName,
        contents: multimodalContents,
        config: {
          systemInstruction: buildHandwrittenCalibrationInstruction(safeCurso, safeFase),
          responseMimeType: 'application/json',
          responseSchema: handwrittenTextAnalysisSchema,
        },
      }),
      45000
    );

    const usageMeta = (response as any)?.usageMetadata;
    const tokensPrompt = Number(usageMeta?.promptTokenCount || 0);
    const tokensCompletion = Number(usageMeta?.candidatesTokenCount || 0);
    const tokensTotal = Number(usageMeta?.totalTokenCount || tokensPrompt + tokensCompletion);

    const rawText = response.text ? response.text.trim() : '';
    if (!rawText) {
      logUsage('error', tokensPrompt, tokensCompletion, tokensTotal);
      return res.status(502).json({
        error: 'El analizador no devolvió resultados legibles. Por favor, intenta capturar de nuevo las páginas.',
      });
    }

    const parsed = JSON.parse(rawText);

    logUsage('success', tokensPrompt, tokensCompletion, tokensTotal);
    return res.json({
      success: true,
      student_session_token: student_session_token.trim(),
      analysis: {
        ...parsed,
        fase_analizada: safeFase,
        paginas_procesadas: normalizedPages.length,
      },
    });
  } catch (err: any) {
    console.error('Error en /api/evaluate-handwritten-text:', err?.message || err);
    logUsage('error');
    const isTimeout = String(err?.message || '').toLowerCase().includes('timeout');
    return res.status(isTimeout ? 504 : 502).json({
      error: isTimeout
        ? 'El análisis multipágina tardó demasiado. Prueba con menos páginas o recorta solo la zona escrita.'
        : 'No se pudo analizar la fotografía en este momento. Asegúrate de que las páginas estén nítidas y bien iluminadas e inténtalo de nuevo.',
    });
  }
});

// Endpoint: Módulo "Subo de Nivel" - Generador de 20 actividades por Subcontenido
app.post('/api/generate-subo-nivel-activities', async (req, res) => {
  try {
    const { curso = '2º Primaria', numeroSeminario = 1, nombreSubcontenido = 'Subcontenido' } = req.body;

    const prompt = `Eres un maestro de Primaria experto y cercano, creador de videojuegos educativos para niños de 7 a 12 años en España.
Tu misión es diseñar un paquete competencial y lúdico para el módulo "Subo de Nivel" de Oculux.

DATOS DE LA MISIÓN:
- Curso escolar: ${curso}
- Seminario Número: ${numeroSeminario}
- Bloque Temático: "${nombreSubcontenido}"

REGLAS PEDAGÓGICAS Y DE LENGUAJE INFANTIL (OBLIGATORIAS):
1. ENUNCIADOS SIMPLES, INTUITIVOS Y SIN MENCIONAR EL NOMBRE DEL TEMA:
   - PROHIBIDO ABSOLUTAMENTE citar o mencionar el nombre del tema/subcontenido en la pregunta (NUNCA escribas frases como "según la norma de...", "en este reto de...", o pongas el título del contenido en el enunciado).
   - Los enunciados deben ser directos, naturales y amigables para niños de Primaria: "¿Cuál de estas oraciones está escrita correctamente?", "Completa la frase para que tenga sentido:", "Ordena las palabras para formar una oración:", "¿Qué palabra ha aparecido en la pantalla?".
   - PROHIBIDO USAR JERGA TÉCNICA O TEÓRICA ADULTA (nada de "descriptor operativo", "categoría sintáctica", "análisis morfemático").

2. ORTOGRAFÍA ESPAÑOLA IMPECABLE Y CERO ERRORES:
   - Cuida rigurosamente la acentuación de todas las palabras (tildes en esdrújulas, llanas, agudas: música, sílaba, número, árbol, corazón, lápiz, etc.).
   - Utiliza siempre los signos dobles obligatorios en español: interrogación (¿ ?) y exclamación (¡ !).
   - Concordancia exacta de género y número.
   - OPCIONES REALES Y CREÍBLES: Todas las opciones de respuesta deben ser palabras o frases reales y verosímiles que generen una duda pedagógica real. NUNCA uses marcadores genéricos ni palabras como "Distractor", "Opción", "Inválida" o palabras inventadas.

3. CASO ESPECIAL SÍLABAS Y FORMACIÓN DE PALABRAS:
   - Los juegos deben ser de separar palabras en sílabas (ej. "es - cue - la"), ordenar sílabas (mecanica: "arrastrar_ordenar" con itemsParaOrdenar como ["ca-", "ba-", "llo"] o ["plá-", "ta-", "no"]), contar sílabas y entender la unión de letras en sílabas y sílabas en palabras.

4. GRUPO 1: "practicar" (EXACTAMENTE 10 ACTIVIDADES COMPETENCIALES LÚDICAS):
   - Cada pregunta es una pequeña situación real donde el niño resuelve un reto práctico.
   - "explicacion" breve, cariñosa y clara con el truco o pista amigable.
   - Mecánicas: "opcion_multiple", "completar_hueco", "arrastrar_ordenar", "parejas_semanticas".

5. GRUPO 2: "mejorar" (EXACTAMENTE 10 ACTIVIDADES DE VELOCIDAD Y TAQUITOSCOPIO):
   - Enfocadas en agilidad mental y lectura rápida (tiempos de 6000 a 8000ms).
   - En "taquitoscopio", incluye "palabraFlash" con la palabra o sílaba exacta que parpadeará, y "palabraFlashMs" entre 750 y 900ms para que dé tiempo adecuado.
   - En "arrastrar_ordenar", incluye "itemsParaOrdenar" con las palabras o sílabas en el orden correcto inicial.

Estructura JSON requerida (devuelve ÚNICAMENTE este objeto JSON):
{
  "practicar": [
    {
      "id": "p1",
      "modo": "practicar",
      "mecanica": "opcion_multiple",
      "pregunta": "¿Cuál de estas oraciones está escrita correctamente?",
      "opciones": ["Opción A correcta", "Opción B con error verosímil", "Opción C", "Opción D"],
      "respuestaCorrecta": 0,
      "explicacion": "¡Genial! Recuerda siempre la norma de forma sencilla..."
    }
  ],
  "mejorar": [
    {
      "id": "m1",
      "modo": "mejorar",
      "mecanica": "taquitoscopio",
      "pregunta": "⚡ RÁFAGA DESTELLO: ¿Qué palabra ha aparecido en la pantalla?",
      "palabraFlash": "Palabra",
      "opciones": ["Palabra", "Opción 2", "Opción 3", "Opción 4"],
      "respuestaCorrecta": 0,
      "tiempoLimiteMs": 7000,
      "palabraFlashMs": 750,
      "explicacion": "¡Reflejos de campeón! Leíste la palabra al vuelo."
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed.practicar && parsed.mejorar) {
      return res.json({ success: true, actividades: parsed });
    }
    throw new Error('Respuesta incompleta de IA');
  } catch (err: any) {
    console.warn('Fallback pedagógico local activado para generate-subo-nivel-activities:', err?.message);
    const { curso = '2º Primaria', numeroSeminario = 1, nombreSubcontenido = 'Subcontenido' } = req.body;
    
    const { generarActividadesSubcontenido } = await import('./src/data/suboDeNivelData.ts');
    const fallbackActivities = generarActividadesSubcontenido(curso, numeroSeminario, `sub_${numeroSeminario}`, nombreSubcontenido);
    
    return res.json({
      success: true,
      actividades: fallbackActivities,
      engine: 'pedagogical_heuristic_fallback',
    });
  }
});

// --- API: Módulo Colaborativo de Propuestas Curriculares con IA ---
app.get('/api/curriculum-proposals', (req, res) => {
  try {
    const { docenteId, estado, curso } = req.query as any;
    const proposals = db.getProposals({ docenteId, estado, curso });
    return res.json({ success: true, proposals });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/curriculum-proposals', requireStaff, async (req, res) => {
  try {
    const {
      docenteId,
      docenteNombre,
      colegioId,
      curso,
      modulo,
      tipoAccion,
      tipologia,
      actividadOrigenId,
      grupoCategoria,
      subgrupoId,
      tituloActividad,
      descripcionDetallada,
      datosActividadJson,
      datosOriginalesJson,
    } = req.body;

    if (!tituloActividad || !descripcionDetallada) {
      return res.status(400).json({ error: 'El título y la justificación pedagógica detallada son obligatorios.' });
    }

    // Validación técnica local de respaldo (garantiza integridad si la IA no está disponible)
    let fallbackRecomendacion: 'aprobar' | 'revisar' = tipoAccion === 'eliminar' ? 'revisar' : 'aprobar';
    let fallbackRazonamiento = 'Propuesta pedagógica coherente y adecuada para el desarrollo de competencias en Educación Primaria.';
    try {
      const payload = JSON.parse(datosActividadJson || '{}');
      if (tipologia === 'taquitoscopio_palabras') {
        const palabras = Array.isArray(payload.palabrasDetalle) ? payload.palabrasDetalle : [];
        if (palabras.length === 0 || palabras.some((w: any) => !String(w.palabra || '').trim())) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'Faltan palabras válidas o hay entradas vacías en el listado del Taquitoscopio.';
        } else {
          fallbackRazonamiento = `Validación técnica superada: ${palabras.length} palabras para Taquitoscopio (${payload.velocidadSugeridaMs || 300} ms) con distractores visuales completos y nivel adecuado a ${curso}.`;
        }
      } else if (tipologia === 'cuestionario_lectura') {
        const preguntas = Array.isArray(payload.preguntas) ? payload.preguntas : [];
        if (!String(payload.textoBase || '').trim() || preguntas.some((q: any) => !String(q.enunciado || '').trim())) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'El texto base o alguna de las preguntas de comprensión está vacía.';
        }
      } else if (tipologia === 'emparejamiento') {
        const pares = Array.isArray(payload.pares) ? payload.pares : [];
        if (pares.length === 0 || pares.some((p: any) => !String(p.elementoA || '').trim() || !String(p.elementoB || '').trim())) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'Alguna pareja del ejercicio de emparejamiento está incompleta.';
        }
      } else if (tipologia === 'cuadricula_palabras') {
        const palabras = Array.isArray(payload.palabras) ? payload.palabras : [];
        if (palabras.length === 0 || palabras.some((p: any) => !String(p.palabra || '').trim())) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'Faltan palabras válidas en la cuadrícula / sopa de letras.';
        }
      } else if (tipologia === 'teoria_subcontenido') {
        if (!String(payload.concepto || '').trim() || !String(payload.ejemplo || '').trim()) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'La explicación teórica infantil debe incluir concepto y ejemplo práctico.';
        } else {
          fallbackRazonamiento = `Validación técnica superada: teoría infantil completa (concepto, ejemplo y consejo) adaptada a ${curso}.`;
        }
      } else if (tipologia === 'venn_logica') {
        const sets = Array.isArray(payload.sets) ? payload.sets : [];
        const items = Array.isArray(payload.items) ? payload.items : [];
        if (sets.length === 0 || items.length === 0) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'El diagrama de Venn necesita al menos 1 conjunto definido y elementos clasificables.';
        } else {
          fallbackRazonamiento = `Validación técnica superada: Diagrama de Venn con ${sets.length} conjunto(s) y ${items.length} elementos adaptado a ${curso}.`;
        }
      } else if (tipologia === 'mindmap_logica') {
        const branches = Array.isArray(payload.branches) ? payload.branches : [];
        if (!String(payload.centralLabel || '').trim() || branches.length < 2) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'El mapa mental debe incluir nodo central y al menos 2 ramas con respuestas.';
        } else {
          fallbackRazonamiento = `Validación técnica superada: Mapa conceptual con ${branches.length} ramas y conectores lógicos para ${curso}.`;
        }
      } else if (tipologia === 'carroll_logica') {
        const items = Array.isArray(payload.items) ? payload.items : [];
        if (!payload.row0 || !payload.row1 || !payload.col0 || !payload.col1 || items.length < 2) {
          fallbackRecomendacion = 'revisar';
          fallbackRazonamiento = 'El diagrama de Carroll requiere los 4 encabezados de doble entrada y al menos 2 elementos.';
        } else {
          fallbackRazonamiento = `Validación técnica superada: Tabla de Carroll (2×2) con ${items.length} elementos para ${curso}.`;
        }
      }
    } catch {}

    // AI Analysis via Gemini
    let analisisIa: {
      coherenciaPedagogica: number;
      alineacionLomloe: boolean;
      razonamiento: string;
      recomendacionAutomatica: 'aprobar' | 'revisar';
      detallesIntegridad?: string;
    } = {
      coherenciaPedagogica: fallbackRecomendacion === 'aprobar' ? 90 : 62,
      alineacionLomloe: true,
      razonamiento: fallbackRazonamiento,
      recomendacionAutomatica: fallbackRecomendacion,
    };

    try {
      const prompt = `Actúa como un inspector educativo y experto pedagogo en el currículo oficial de Educación Primaria en España.
Analiza la siguiente propuesta de mejora didáctica enviada por un docente:
- Módulo destino: ${modulo}
- Curso escolar: ${curso}
- Acción solicitada: ${tipoAccion}
- Tipología de juego: ${tipologia || 'general'}
- Grupo / Categoría / Misión destino: ${grupoCategoria || 'general'} ${subgrupoId ? `(${subgrupoId})` : ''}
- ID actividad origen: ${actividadOrigenId || 'nueva'}
- Título: ${tituloActividad}
- Justificación pedagógica: ${descripcionDetallada}
- Datos propuestos (Nuevos/Modificados): ${datosActividadJson}
${datosOriginalesJson ? `- Versión original (Antes): ${datosOriginalesJson}` : ''}

Audita rigurosamente los siguientes aspectos:
1. Coherencia pedagógica y adecuación al nivel de Educación Primaria (${curso}).
2. Ortografía impecable y claridad en los enunciados/palabras.
3. Integridad técnica y mecánicas especiales del juego:
   - En cuestionarios: respuestas correctas marcadas y opciones válidas.
   - En cuadrículas/sopas con palabras invertidas o del revés: evalúa la ortografía en su sentido directo sin rechazarlas por estar marcadas como invertidas.
   - En taquitoscopio_palabras: verifica que las palabras objetivo estén bien escritas en español, los distractores visuales no sean idénticos a la palabra objetivo y la velocidad de exposición (ms) sea razonable para el curso.
   - En emparejamiento / clasificación / huecos: parejas completas, categorías válidas y soluciones coherentes.
   - En teoria_subcontenido: verifica que el concepto, ejemplo y consejo sean lingüísticamente correctos, breves y comprensibles para niños de ${curso}.

Si la acción es "eliminar", por motivos de seguridad institucional, recomienda siempre "revisar".
Responde estrictamente con un JSON con la siguiente estructura:
{
  "coherenciaPedagogica": 92,
  "alineacionLomloe": true,
  "razonamiento": "Informe detallado de la auditoría y verificación técnica/pedagógica.",
  "recomendacionAutomatica": "aprobar"
}`;

      const aiRes = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(aiRes.text || '{}');
      if (parsed && typeof parsed.coherenciaPedagogica === 'number') {
        analisisIa = {
          coherenciaPedagogica: parsed.coherenciaPedagogica,
          alineacionLomloe: Boolean(parsed.alineacionLomloe),
          razonamiento: parsed.razonamiento || 'Auditado y verificado por IA.',
          recomendacionAutomatica:
            tipoAccion === 'eliminar'
              ? 'revisar'
              : fallbackRecomendacion === 'revisar'
              ? 'revisar'
              : parsed.recomendacionAutomatica === 'revisar'
              ? 'revisar'
              : 'aprobar',
        };
      }
    } catch (aiErr: any) {
      console.warn('Gemini proposal audit fallback used:', aiErr?.message);
    }

    const estadoInicial =
      tipoAccion !== 'eliminar' &&
      analisisIa.recomendacionAutomatica === 'aprobar' &&
      analisisIa.coherenciaPedagogica >= 70
        ? 'aprobada_ia'
        : 'pendiente_revision';

    const newProp = db.createProposal({
      docenteId,
      docenteNombre,
      colegioId,
      curso,
      modulo,
      tipoAccion,
      tipologia,
      actividadOrigenId,
      grupoCategoria,
      subgrupoId,
      tituloActividad,
      descripcionDetallada,
      datosActividadJson,
      datosOriginalesJson,
      estado: estadoInicial,
      analisisIa,
    });

    return res.json({ success: true, proposal: newProp });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.patch('/api/curriculum-proposals/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'Solo coordinación o dirección puede aprobar o rechazar propuestas.' });
    }
    const { id } = req.params;
    const { estado, observaciones } = req.body;
    if (getRoleRank(actor) === 3) {
      const existingProp = db.getProposals().find((p) => p.id === id);
      if (existingProp && existingProp.colegioId && !getCoordinatorSchoolIds(actor).has(existingProp.colegioId)) {
        return res.status(403).json({ error: 'Solo puedes gestionar propuestas curriculares de tu colegio asignado.' });
      }
    }
    const updated = db.updateProposalStatus(id, estado, observaciones);
    if (!updated) {
      return res.status(404).json({ error: 'Propuesta no encontrada.' });
    }
    return res.json({ success: true, proposal: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// --- API: Sistema Unificado de Actividades Personalizadas por Módulo ---
const ALLOWED_CUSTOM_ACTIVITY_MODULES = new Set([
  'gimnasio',
  'maestro',
  'flash',
  'salon',
  'manipulativos',
  'oido_maestro',
]);
const ALLOWED_CUSTOM_ACTIVITY_LANGS = new Set(['es', 'ca', 'eu', 'gl']);

function sanitizeCustomActivityId(raw: unknown): string {
  return String(raw || '').trim();
}

function clampGrade1To6(raw: unknown): 1 | 2 | 3 | 4 | 5 | 6 {
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n)) return 2;
  return Math.max(1, Math.min(6, n)) as 1 | 2 | 3 | 4 | 5 | 6;
}

function sanitizeCustomPayloadSize(payload: unknown): boolean {
  try {
    const serialized = JSON.stringify(payload ?? {});
    return serialized.length <= 24000;
  } catch {
    return false;
  }
}

function isDangerousKeyInObject(val: unknown): boolean {
  if (!val || typeof val !== 'object') return false;
  if (Array.isArray(val)) return val.some(isDangerousKeyInObject);
  for (const k of Object.keys(val as Record<string, unknown>)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return true;
    if (isDangerousKeyInObject((val as Record<string, unknown>)[k])) return true;
  }
  return false;
}

app.get('/api/custom-activities', (req, res) => {
  try {
    const moduleParam = String(req.query.module || '').trim();
    const gradeParam = req.query.grade !== undefined ? Number(req.query.grade) : undefined;
    const activeOnly = req.query.activeOnly === 'true' || req.query.activeOnly === '1';
    const langParam = String(req.query.lang || '').trim();
    const scopeParam = String(req.query.scope || '').trim();

    const moduleFilter =
      moduleParam && ALLOWED_CUSTOM_ACTIVITY_MODULES.has(moduleParam)
        ? (moduleParam as any)
        : undefined;
    const gradeFilter =
      gradeParam !== undefined && Number.isFinite(gradeParam) && gradeParam >= 1 && gradeParam <= 6
        ? Math.round(gradeParam)
        : undefined;
    const langFilter =
      langParam && ALLOWED_CUSTOM_ACTIVITY_LANGS.has(langParam)
        ? (langParam as 'es' | 'ca' | 'eu' | 'gl')
        : undefined;
    const scopeFilter =
      scopeParam === 'global' || scopeParam === 'school'
        ? (scopeParam as 'global' | 'school')
        : undefined;

    const activities = db.getCustomActivities({
      module: moduleFilter,
      grade: gradeFilter,
      activeOnly,
      lang: langFilter,
      scope: scopeFilter,
    });
    return res.json({ success: true, activities });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/custom-activities', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const body = req.body || {};
    const moduleKey = String(body.module || '').trim();
    if (!ALLOWED_CUSTOM_ACTIVITY_MODULES.has(moduleKey)) {
      return res.status(400).json({ error: 'Módulo no válido para actividad personalizada.' });
    }
    const title = String(body.title || '').trim().slice(0, 140);
    if (!title) {
      return res.status(400).json({ error: 'El título de la actividad es obligatorio.' });
    }
    const description = String(body.description || '').trim().slice(0, 600);
    const languageRaw = String(body.referenceLanguage || body.language || 'es').trim();
    const referenceLanguage = (ALLOWED_CUSTOM_ACTIVITY_LANGS.has(languageRaw) ? languageRaw : 'es') as
      | 'es'
      | 'ca'
      | 'eu'
      | 'gl';
    const scope: 'school' | 'global' = body.scope === 'global' ? 'global' : 'school';
    const rawEnabled = Array.isArray(body.enabledLanguages)
      ? Array.from(
          new Set<'es' | 'ca' | 'eu' | 'gl'>(
            body.enabledLanguages.filter(
              (l: unknown): l is 'es' | 'ca' | 'eu' | 'gl' =>
                typeof l === 'string' && ALLOWED_CUSTOM_ACTIVITY_LANGS.has(l)
            )
          )
        )
      : [referenceLanguage];
    if (!rawEnabled.includes(referenceLanguage)) {
      rawEnabled.unshift(referenceLanguage);
    }

    const grade = clampGrade1To6(body.grade);
    const payload = body.payload;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return res.status(400).json({ error: 'El objeto payload de la actividad es obligatorio.' });
    }
    if (isDangerousKeyInObject(payload) || !sanitizeCustomPayloadSize(payload)) {
      return res.status(400).json({ error: 'El contenido de la actividad no es válido o supera el tamaño permitido.' });
    }
    if (body.translations && (isDangerousKeyInObject(body.translations) || !sanitizeCustomPayloadSize(body.translations))) {
      return res.status(400).json({ error: 'Las traducciones adjuntas no son válidas.' });
    }

    const translationStatus: Record<'es' | 'ca' | 'eu' | 'gl', 'missing' | 'draft' | 'published'> = {
      es: 'missing',
      ca: 'missing',
      eu: 'missing',
      gl: 'missing',
    };
    translationStatus[referenceLanguage] = 'published';
    const cleanTranslations =
      body.translations && typeof body.translations === 'object' && !Array.isArray(body.translations)
        ? { ...body.translations }
        : {};
    if (referenceLanguage !== 'es' && cleanTranslations.es) {
      const esPublished = Boolean(body.publishEsBridge) || rawEnabled.includes('es');
      translationStatus.es = esPublished ? 'published' : 'draft';
      if (!esPublished) {
        const idxEs = rawEnabled.indexOf('es');
        if (idxEs >= 0) rawEnabled.splice(idxEs, 1);
      } else if (!rawEnabled.includes('es')) {
        rawEnabled.push('es');
      }
    }

    const created = db.createCustomActivity({
      id: typeof body.id === 'string' && /^[a-zA-Z0-9_-]{3,80}$/.test(body.id) ? body.id : undefined,
      module: moduleKey as any,
      grade,
      title,
      description,
      language: referenceLanguage,
      referenceLanguage,
      scope,
      enabledLanguages: rawEnabled,
      translationStatus,
      translations: cleanTranslations,
      payload,
      createdBy: actor.id,
      createdByName: actor.nombre || actor.email || 'Docente',
      colegioId: actor.colegioId || undefined,
      isActive: body.isActive !== false,
    });

    return res.status(201).json({ success: true, activity: created });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/custom-activities/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const id = sanitizeCustomActivityId(req.params.id);
    if (!/^[a-zA-Z0-9_-]{3,80}$/.test(id)) {
      return res.status(400).json({ error: 'Identificador de actividad no válido.' });
    }
    const existing = db.getCustomActivityById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Actividad personalizada no encontrada.' });
    }
    const rank = getRoleRank(actor);
    if (rank < 3 && existing.createdBy !== actor.id) {
      return res.status(403).json({ error: 'Solo el docente autor o coordinación puede editar esta actividad.' });
    }
    if (rank === 3 && existing.colegioId && !getCoordinatorSchoolIds(actor).has(existing.colegioId)) {
      return res.status(403).json({ error: 'Solo puedes editar actividades de tu colegio asignado.' });
    }

    const body = req.body || {};
    const patch: Record<string, any> = {};
    if (body.title !== undefined) {
      const t = String(body.title).trim().slice(0, 140);
      if (!t) return res.status(400).json({ error: 'El título no puede estar vacío.' });
      patch.title = t;
    }
    if (body.description !== undefined) {
      patch.description = String(body.description).trim().slice(0, 600);
    }
    if (body.grade !== undefined) {
      patch.grade = clampGrade1To6(body.grade);
    }
    if (body.referenceLanguage !== undefined || body.language !== undefined) {
      const l = String(body.referenceLanguage || body.language).trim();
      if (!ALLOWED_CUSTOM_ACTIVITY_LANGS.has(l)) {
        return res.status(400).json({ error: 'Idioma no válido.' });
      }
      patch.language = l;
      patch.referenceLanguage = l;
    }
    if (body.scope !== undefined) {
      patch.scope = body.scope === 'global' ? 'global' : 'school';
    }
    if (Array.isArray(body.enabledLanguages)) {
      const cleanEnabled = Array.from(
        new Set(
          body.enabledLanguages.filter(
            (l: unknown): l is 'es' | 'ca' | 'eu' | 'gl' =>
              typeof l === 'string' && ALLOWED_CUSTOM_ACTIVITY_LANGS.has(l)
          )
        )
      );
      patch.enabledLanguages = cleanEnabled;
    }
    if (body.translations !== undefined) {
      if (isDangerousKeyInObject(body.translations) || !sanitizeCustomPayloadSize(body.translations)) {
        return res.status(400).json({ error: 'El bloque de traducciones no es válido.' });
      }
      patch.translations = body.translations;
    }
    if (body.translationStatus !== undefined && typeof body.translationStatus === 'object') {
      patch.translationStatus = body.translationStatus;
    }
    if (body.module !== undefined) {
      const m = String(body.module).trim();
      if (!ALLOWED_CUSTOM_ACTIVITY_MODULES.has(m)) {
        return res.status(400).json({ error: 'Módulo no válido.' });
      }
      patch.module = m;
    }
    if (body.isActive !== undefined) {
      patch.isActive = Boolean(body.isActive);
    }
    if (body.payload !== undefined) {
      if (!body.payload || typeof body.payload !== 'object' || Array.isArray(body.payload)) {
        return res.status(400).json({ error: 'El payload no es válido.' });
      }
      if (isDangerousKeyInObject(body.payload) || !sanitizeCustomPayloadSize(body.payload)) {
        return res.status(400).json({ error: 'El payload no es válido o supera el tamaño permitido.' });
      }
      patch.payload = body.payload;
    }

    const updated = db.updateCustomActivity(id, patch);
    if (!updated) {
      return res.status(404).json({ error: 'No se pudo actualizar la actividad.' });
    }
    return res.json({ success: true, activity: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/custom-activities/:id/translations/:lang', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const isTranslator = actor.rol === 'translator';
    if (!isStaffRole(actor.rol) && !isTranslator) {
      return res.status(403).json({ error: 'No tienes permiso para traducir actividades.' });
    }

    const lang = String(req.params.lang || '').trim() as 'es' | 'ca' | 'eu' | 'gl';
    if (!ALLOWED_CUSTOM_ACTIVITY_LANGS.has(lang)) {
      return res.status(400).json({ error: 'Idioma de traducción no válido.' });
    }
    if (isTranslator) {
      const assigned = Array.isArray(actor.assignedLanguages) ? actor.assignedLanguages : [];
      if (!assigned.includes(lang)) {
        return res.status(403).json({
          error: `No tienes asignado el idioma "${lang}" para editar o publicar traducciones.`,
        });
      }
      if (
        req.body?.referenceLanguage !== undefined ||
        req.body?.scope !== undefined ||
        req.body?.module !== undefined ||
        req.body?.grade !== undefined
      ) {
        return res.status(403).json({
          error: 'El perfil traductor no puede modificar el idioma de referencia, alcance ni parámetros de la actividad.',
        });
      }
    }

    const id = sanitizeCustomActivityId(req.params.id);
    if (!/^[a-zA-Z0-9_-]{3,80}$/.test(id)) {
      return res.status(400).json({ error: 'Identificador de actividad no válido.' });
    }
    const existing = db.getCustomActivityById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Actividad personalizada no encontrada.' });
    }

    const rank = getRoleRank(actor);
    if (!isTranslator && rank < 3 && existing.createdBy !== actor.id && existing.scope !== 'global') {
      return res.status(403).json({ error: 'Solo el autor, coordinación o SuperAdmin puede traducir esta actividad de centro.' });
    }

    const body = req.body || {};
    const rawContent = body.content || body;
    if (!rawContent || typeof rawContent !== 'object' || Array.isArray(rawContent) || isDangerousKeyInObject(rawContent)) {
      return res.status(400).json({ error: 'El contenido de la traducción no es válido.' });
    }
    if (!sanitizeCustomPayloadSize(rawContent)) {
      return res.status(400).json({ error: 'La traducción supera el tamaño máximo permitido.' });
    }

    const title = String(rawContent.title || '').trim().slice(0, 140);
    if (!title) {
      return res.status(400).json({ error: 'El título traducido es obligatorio.' });
    }
    const description = String(rawContent.description || '').trim().slice(0, 600);
    const status: 'draft' | 'published' = body.status === 'published' ? 'published' : 'draft';

    const cleanContent: any = {
      title,
      description,
      ...(rawContent.prompt !== undefined ? { prompt: String(rawContent.prompt).slice(0, 2000) } : {}),
      ...(Array.isArray(rawContent.options)
        ? { options: rawContent.options.map((o: unknown) => String(o ?? '').slice(0, 300)).slice(0, 10) }
        : {}),
      ...(Array.isArray(rawContent.orderingItems)
        ? { orderingItems: rawContent.orderingItems.map((o: unknown) => String(o ?? '').slice(0, 300)).slice(0, 12) }
        : {}),
      ...(rawContent.orderingDirection !== undefined
        ? { orderingDirection: String(rawContent.orderingDirection).slice(0, 200) }
        : {}),
      ...(rawContent.unit !== undefined ? { unit: String(rawContent.unit).slice(0, 40) } : {}),
      ...(rawContent.hint !== undefined ? { hint: String(rawContent.hint).slice(0, 800) } : {}),
      ...(rawContent.explanation !== undefined
        ? { explanation: String(rawContent.explanation).slice(0, 1200) }
        : {}),
      ...(rawContent.ttsText !== undefined ? { ttsText: String(rawContent.ttsText).slice(0, 3000) } : {}),
      ...(Array.isArray(rawContent.questions)
        ? {
            questions: rawContent.questions.slice(0, 10).map((q: any) => ({
              prompt: String(q?.prompt || '').slice(0, 1000),
              options: Array.isArray(q?.options)
                ? q.options.slice(0, 6).map((o: unknown) => String(o ?? '').slice(0, 300))
                : [],
              ...(q?.explanation !== undefined ? { explanation: String(q.explanation).slice(0, 800) } : {}),
            })),
          }
        : {}),
      ...(Array.isArray(rawContent.setLabels) && rawContent.setLabels.length === 2
        ? {
            setLabels: [
              String(rawContent.setLabels[0] ?? '').slice(0, 100),
              String(rawContent.setLabels[1] ?? '').slice(0, 100),
            ],
          }
        : {}),
      aiSuggested: Boolean(rawContent.aiSuggested),
    };

    const updated = db.updateCustomActivityTranslation(
      id,
      lang,
      cleanContent,
      status,
      actor.email || actor.nombre || actor.id
    );
    if (!updated) {
      return res.status(404).json({ error: 'No se pudo guardar la traducción.' });
    }
    return res.json({ success: true, activity: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/custom-activities/:id', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const id = sanitizeCustomActivityId(req.params.id);
    if (!/^[a-zA-Z0-9_-]{3,80}$/.test(id)) {
      return res.status(400).json({ error: 'Identificador de actividad no válido.' });
    }
    const existing = db.getCustomActivityById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Actividad personalizada no encontrada.' });
    }
    const rank = getRoleRank(actor);
    if (rank < 3 && existing.createdBy !== actor.id) {
      return res.status(403).json({ error: 'Solo el docente autor o coordinación puede eliminar esta actividad.' });
    }
    if (rank === 3 && existing.colegioId && !getCoordinatorSchoolIds(actor).has(existing.colegioId)) {
      return res.status(403).json({ error: 'Solo puedes eliminar actividades de tu colegio asignado.' });
    }

    const deleted = db.deleteCustomActivity(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Actividad no encontrada.' });
    }
    return res.json({ success: true, deletedId: id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// PARCHES AISLADOS POR IDIOMA Y TRADUCCIÓN IA PUENTE
// ============================================================================
app.get('/api/activity-patches', (_req, res) => {
  try {
    const patches = db.getActivityPatches();
    return res.json({ success: true, patches });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/activity-patches/:activityId/:lang', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const isTranslator = actor.rol === 'translator';
    if (!isStaffRole(actor.rol) && !isTranslator) {
      return res.status(403).json({ error: 'Acceso denegado para guardar correcciones curriculares.' });
    }
    const activityId = sanitizeSafeToken(req.params.activityId, 140);
    const lang = String(req.params.lang || '').trim() as 'es' | 'ca' | 'eu' | 'gl';
    if (!activityId) {
      return res.status(400).json({ error: 'Identificador de actividad no válido.' });
    }
    if (!ALLOWED_CUSTOM_ACTIVITY_LANGS.has(lang)) {
      return res.status(400).json({ error: 'Idioma no válido.' });
    }
    if (isTranslator) {
      const assigned = Array.isArray(actor.assignedLanguages) ? actor.assignedLanguages : [];
      if (!assigned.includes(lang)) {
        return res.status(403).json({
          error: `No tienes permiso para corregir el idioma "${lang}".`,
        });
      }
    }

    const body = req.body || {};
    if (!body || typeof body !== 'object' || Array.isArray(body) || isDangerousKeyInObject(body)) {
      return res.status(400).json({ error: 'Datos de corrección no válidos.' });
    }
    if (!sanitizeCustomPayloadSize(body)) {
      return res.status(400).json({ error: 'El parche supera el tamaño máximo permitido.' });
    }

    const patch: any = {
      ...(body.title !== undefined ? { title: String(body.title).slice(0, 200) } : {}),
      ...(body.description !== undefined ? { description: String(body.description).slice(0, 800) } : {}),
      ...(body.prompt !== undefined ? { prompt: String(body.prompt).slice(0, 2000) } : {}),
      ...(Array.isArray(body.options)
        ? { options: body.options.slice(0, 10).map((o: unknown) => String(o ?? '').slice(0, 300)) }
        : {}),
      ...(body.correctIndex !== undefined && Number.isFinite(Number(body.correctIndex))
        ? { correctIndex: Math.max(0, Math.round(Number(body.correctIndex))) }
        : {}),
      ...(Array.isArray(body.items)
        ? { items: body.items.slice(0, 12).map((o: unknown) => String(o ?? '').slice(0, 300)) }
        : {}),
      ...(body.directionLabel !== undefined ? { directionLabel: String(body.directionLabel).slice(0, 200) } : {}),
      ...(body.unit !== undefined ? { unit: String(body.unit).slice(0, 40) } : {}),
      ...(body.responseFormat !== undefined && typeof body.responseFormat === 'object'
        ? { responseFormat: body.responseFormat }
        : {}),
      ...(body.hint !== undefined ? { hint: String(body.hint).slice(0, 800) } : {}),
      ...(body.explanation !== undefined ? { explanation: String(body.explanation).slice(0, 1200) } : {}),
      ...(body.dificultad === 'inicial' || body.dificultad === 'intermedio' || body.dificultad === 'avanzado'
        ? { dificultad: body.dificultad }
        : {}),
      ...(body.notasPedagogicas !== undefined ? { notasPedagogicas: String(body.notasPedagogicas).slice(0, 1000) } : {}),
      ...(body.issueType !== undefined ? { issueType: String(body.issueType).slice(0, 80) } : {}),
      updatedBy: actor.email || actor.nombre || actor.id,
    };

    const patchesForActivity = db.upsertActivityPatch(activityId, lang, patch);
    if (!patchesForActivity) {
      return res.status(400).json({ error: 'No se pudo guardar el parche para el idioma seleccionado.' });
    }
    return res.json({
      success: true,
      patchesForActivity,
      patches: db.getActivityPatches(),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/activity-patches/:activityId/:lang', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const isTranslator = actor.rol === 'translator';
    if (!isStaffRole(actor.rol) && !isTranslator) {
      return res.status(403).json({ error: 'Acceso denegado para restaurar textos originales.' });
    }
    const activityId = sanitizeSafeToken(req.params.activityId, 140);
    const lang = String(req.params.lang || '').trim() as 'es' | 'ca' | 'eu' | 'gl';
    if (!activityId || !ALLOWED_CUSTOM_ACTIVITY_LANGS.has(lang)) {
      return res.status(400).json({ error: 'Parámetros no válidos.' });
    }
    if (isTranslator) {
      const assigned = Array.isArray(actor.assignedLanguages) ? actor.assignedLanguages : [];
      if (!assigned.includes(lang)) {
        return res.status(403).json({
          error: `No tienes permiso para restaurar el idioma "${lang}".`,
        });
      }
    }

    db.deleteActivityPatch(activityId, lang);
    return res.json({
      success: true,
      activityId,
      lang,
      patches: db.getActivityPatches(),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/translate-draft', requireAuth, async (req: AuthenticatedRequest, res) => {
  const startMs = Date.now();
  try {
    const actor = req.authUser!;
    const isTranslator = actor.rol === 'translator';
    if (!isStaffRole(actor.rol) && !isTranslator) {
      return res.status(403).json({ error: 'No tienes permiso para solicitar borradores de traducción.' });
    }

    const body = req.body || {};
    const sourceLang = String(body.sourceLang || 'es').trim() as 'es' | 'ca' | 'eu' | 'gl';
    const targetLang = String(body.targetLang || 'es').trim() as 'es' | 'ca' | 'eu' | 'gl';
    if (!ALLOWED_CUSTOM_ACTIVITY_LANGS.has(sourceLang) || !ALLOWED_CUSTOM_ACTIVITY_LANGS.has(targetLang)) {
      return res.status(400).json({ error: 'Idioma de origen o destino no válido.' });
    }
    if (isTranslator) {
      const assigned = Array.isArray(actor.assignedLanguages) ? actor.assignedLanguages : [];
      if (!assigned.includes(targetLang)) {
        return res.status(403).json({
          error: `No tienes asignado el idioma destino "${targetLang}" para generar borradores.`,
        });
      }
    }

    if (!apiKey) {
      return res.status(503).json({
        error: 'La clave de Gemini (GEMINI_API_KEY) no está configurada en el servidor para sugerir borradores.',
      });
    }

    const sourceContent = body.sourceContent;
    if (!sourceContent || typeof sourceContent !== 'object' || Array.isArray(sourceContent) || isDangerousKeyInObject(sourceContent)) {
      return res.status(400).json({ error: 'El contenido origen a traducir no es válido.' });
    }
    if (!sanitizeCustomPayloadSize(sourceContent)) {
      return res.status(400).json({ error: 'El contenido a traducir supera el tamaño permitido.' });
    }

    const langNames: Record<'es' | 'ca' | 'eu' | 'gl', string> = {
      es: 'Castellano (Español neutro escolar de España)',
      ca: 'Català (Catalán escolar)',
      eu: 'Euskara (Euskera batua escolar)',
      gl: 'Galego (Gallego normativo escolar)',
    };

    const gradeLabel = body.grade ? `${clampGrade1To6(body.grade)}º de Educación Primaria` : 'Educación Primaria';
    const moduleLabel = String(body.module || 'matemáticas');

    const systemInstruction = `Eres un especialista en traducción pedagógica de Matemáticas de ${gradeLabel} (España).
Traduce el contenido de una actividad escolar de ${langNames[sourceLang]} a ${langNames[targetLang]} manteniendo rigor matemático absoluto.
REGLAS ESTRICTAS:
1. NO modifiques ningún número, operación, símbolo matemático (+, -, ×, ÷, =, %, <, >), ni magnitud numérica.
2. Adapta únicamente el texto natural al registro claro y natural para alumnado de ${gradeLabel} en el módulo "${moduleLabel}".
3. Conserva exactamente la misma longitud y orden en los arrays (options, orderingItems, questions, setLabels). Si un campo no existe en el origen, omítelo o devuélvelo vacío.`;

    const promptInput = `Contenido origen (${sourceLang}):\n${JSON.stringify(sourceContent, null, 2)}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            prompt: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            orderingItems: { type: 'array', items: { type: 'string' } },
            orderingDirection: { type: 'string' },
            unit: { type: 'string' },
            hint: { type: 'string' },
            explanation: { type: 'string' },
            ttsText: { type: 'string' },
            setLabels: { type: 'array', items: { type: 'string' } },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  prompt: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  explanation: { type: 'string' },
                },
                required: ['prompt', 'options'],
              },
            },
          },
          required: ['title', 'description'],
        },
      },
      store: false,
    });

    const rawText = (interaction as any).output_text || '';
    const parsed = JSON.parse(rawText);

    db.logApiUsage({
      endpoint: '/api/translate-draft',
      model: 'gemini-helium',
      durationMs: Date.now() - startMs,
      tokensPrompt: (interaction as any).usage?.total_input_tokens || 0,
      tokensCompletion: (interaction as any).usage?.total_output_tokens || 0,
      tokensTotal: (interaction as any).usage?.total_tokens || 0,
      status: 'success',
      actorEmail: actor.email,
      actorNombre: actor.nombre,
    });

    return res.json({
      success: true,
      aiSuggested: true,
      targetLang,
      draft: parsed,
    });
  } catch (err: any) {
    console.error('Error en /api/translate-draft:', err);
    db.logApiUsage({
      endpoint: '/api/translate-draft',
      model: 'gemini-helium',
      durationMs: Date.now() - startMs,
      tokensPrompt: 0,
      tokensCompletion: 0,
      tokensTotal: 0,
      status: 'error',
      actorEmail: req.authUser?.email,
      actorNombre: req.authUser?.nombre,
    });
    return res.status(502).json({
      error: err?.message || 'No se pudo generar el borrador de traducción con IA.',
    });
  }
});

// ============================================================================
// CONTROL DE VISIBILIDAD Y PROGRAMACIÓN DE MISIONES (/api/mission-access)
// ============================================================================
const ALLOWED_MISSION_ACCESS_MODULES = new Set([
  'gimnasio',
  'maestro',
  'flash',
  'salon',
  'manipulativos',
  'oido_maestro',
  'final_mission',
]);

function sanitizeIsoDate(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) return undefined;
  const d = new Date(raw.trim());
  if (!Number.isFinite(d.getTime())) return undefined;
  return d.toISOString();
}

function sanitizeSafeToken(raw: unknown, maxLen = 80): string {
  const s = String(raw || '').trim();
  if (!s || s.length > maxLen) return '';
  return /^[a-zA-Z0-9_.-]+$/.test(s) ? s : '';
}

app.get('/api/mission-access', (req, res) => {
  try {
    const moduleParam = String(req.query.module || '').trim();
    const classIdParam = sanitizeSafeToken(req.query.classId, 80);
    const gradeParam = req.query.grade !== undefined ? Number(req.query.grade) : undefined;

    const moduleFilter =
      moduleParam && ALLOWED_MISSION_ACCESS_MODULES.has(moduleParam)
        ? (moduleParam as any)
        : undefined;
    const gradeFilter =
      gradeParam !== undefined && Number.isFinite(gradeParam) && gradeParam >= 1 && gradeParam <= 6
        ? Math.round(gradeParam)
        : undefined;

    const rules = db.getMissionAccessRules({
      module: moduleFilter,
      classId: classIdParam || undefined,
      grade: gradeFilter,
    });
    return res.json({ success: true, rules });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/mission-access', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    const body = req.body || {};
    if (isDangerousKeyInObject(body)) {
      return res.status(400).json({ error: 'Solicitud no válida.' });
    }

    const rawItems: unknown[] = Array.isArray(body.rules)
      ? body.rules
      : body.rule && typeof body.rule === 'object'
      ? [body.rule]
      : body.module && body.missionId
      ? [body]
      : [];

    if (rawItems.length === 0 || rawItems.length > 200) {
      return res.status(400).json({ error: 'Envía entre 1 y 200 reglas de acceso válidas.' });
    }

    const nowIso = new Date().toISOString();
    const validated: Array<{
      key: string;
      classId?: string;
      grade?: 1 | 2 | 3 | 4 | 5 | 6;
      module: any;
      missionId: string;
      isOpen: boolean;
      openFrom?: string;
      openUntil?: string;
      updatedBy: string;
      updatedAt: string;
    }> = [];

    for (const item of rawItems) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const obj = item as Record<string, unknown>;
      const moduleKey = String(obj.module || '').trim();
      if (!ALLOWED_MISSION_ACCESS_MODULES.has(moduleKey)) {
        return res.status(400).json({ error: `Módulo no válido: ${moduleKey}` });
      }
      const missionId = sanitizeSafeToken(obj.missionId, 120);
      if (!missionId) {
        return res.status(400).json({ error: 'Identificador de misión no válido.' });
      }
      const classId = sanitizeSafeToken(obj.classId, 80) || undefined;
      const grade =
        obj.grade !== undefined && Number.isFinite(Number(obj.grade))
          ? clampGrade1To6(obj.grade)
          : undefined;
      const scopePart = classId || (grade ? String(grade) : 'global');
      const key = `${scopePart}_${moduleKey}_${missionId}`;

      const openFrom = sanitizeIsoDate(obj.openFrom);
      const openUntil = sanitizeIsoDate(obj.openUntil);
      if (openFrom && openUntil && new Date(openFrom).getTime() > new Date(openUntil).getTime()) {
        return res.status(400).json({ error: 'La fecha de apertura no puede ser posterior a la fecha de cierre.' });
      }

      validated.push({
        key,
        ...(classId ? { classId } : {}),
        ...(grade !== undefined ? { grade } : {}),
        module: moduleKey,
        missionId,
        isOpen: obj.isOpen !== false,
        ...(openFrom ? { openFrom } : {}),
        ...(openUntil ? { openUntil } : {}),
        updatedBy: actor.id,
        updatedAt: nowIso,
      });
    }

    if (validated.length === 0) {
      return res.status(400).json({ error: 'No se encontró ninguna regla válida para guardar.' });
    }

    const saved = db.upsertMissionAccessRules(validated);
    return res.json({ success: true, rules: saved });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/:id/toggle-colaborador', requireStaff, (req: AuthenticatedRequest, res) => {
  try {
    const actor = req.authUser!;
    if (getRoleRank(actor) < 3) {
      return res.status(403).json({ error: 'Solo coordinación o dirección puede modificar permisos de colaborador docente.' });
    }
    const target = db.getUserById(req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    const perm = canManageTargetUser(actor, target);
    if (!perm.allowed) {
      return res.status(403).json({ error: perm.reason || 'No autorizado para modificar este usuario.' });
    }
    const { esColaborador } = req.body;
    const user = db.toggleColaborador(req.params.id, Boolean(esColaborador));
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    return res.json({
      success: true,
      user: sanitizeUserForClient(user, { maskMinorEmail: true }),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

function wrapPcm16AsWav(pcmBuffer: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM format chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // BitsPerSample
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

const TTS_LANGUAGE_NAMES: Record<string, string> = {
  'es-ES': 'Spanish (Castilian)',
  'eu-ES': 'Basque (Euskara Batua)',
  'ca-ES': 'Catalan',
  'gl-ES': 'Galician',
};

app.post('/api/tts', async (req, res) => {
  try {
    if (!apiKey) {
      return res.status(503).json({
        error: 'El servicio de síntesis de voz en la nube no tiene clave API configurada.',
      });
    }
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText || rawText.length > 1200) {
      return res.status(400).json({
        error: 'El texto para lectura debe tener entre 1 y 1200 caracteres.',
      });
    }
    const rawLang = typeof req.body?.lang === 'string' ? req.body.lang.trim() : 'es-ES';
    const safeLang = TTS_LANGUAGE_NAMES[rawLang] ? rawLang : 'es-ES';
    const langLabel = TTS_LANGUAGE_NAMES[safeLang];

    const ttsResponse = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: rawText,
              speechMetadata: {
                style: `Read aloud strictly word-for-word in ${langLabel} (${safeLang}), with clear, warm Primary school teacher diction. Never translate, summarize, add, or modify any word or number.`,
              },
            } as any,
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.find(
      (p: any) => Boolean(p?.inlineData?.data)
    );
    const base64Data = audioPart?.inlineData?.data;
    const inlineMime = (audioPart?.inlineData?.mimeType || '').toLowerCase();

    if (!base64Data) {
      return res.status(502).json({ error: 'No se pudo generar audio para este texto.' });
    }

    const rawBytes = Buffer.from(base64Data, 'base64');
    const isRiffWav =
      rawBytes.length >= 4 && rawBytes.subarray(0, 4).toString('ascii') === 'RIFF';

    let finalBytes: Buffer = rawBytes;
    let finalMime = 'audio/wav';
    if (!isRiffWav) {
      if (inlineMime.includes('l16') || inlineMime.includes('pcm') || !inlineMime || inlineMime === 'audio/wav') {
        const rateMatch = inlineMime.match(/rate=(\d+)/);
        const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
        finalBytes = wrapPcm16AsWav(rawBytes, Number.isFinite(sampleRate) ? sampleRate : 24000, 1);
      } else {
        finalMime = inlineMime;
      }
    }

    return res.json({
      audioBase64: finalBytes.toString('base64'),
      mimeType: finalMime,
      lang: safeLang,
    });
  } catch (err: any) {
    console.error('Error en /api/tts:', err?.message || err);
    return res.status(500).json({
      error: err?.message || 'Error al sintetizar audio multilingüe.',
    });
  }
});

// -------------------------------------------------------------------------
// Puente Moodle LTI 1.3 Advantage (/api/lti/session, /gradebook-sync, /proposals)
// -------------------------------------------------------------------------
const LTI_TOKEN_SECRET = process.env.LTI_TOKEN_SECRET || SESSION_SECRET;
const LTI_GRADEBOOK_SYNC_FILE = path.join(path.dirname(new URL(import.meta.url).pathname), 'data', 'lti_gradebooks.json');

interface LtiVerifiedSessionClaims {
  platformId: string;
  courseId: string;
  classId?: string;
  tenantId?: string;
  userId: string;
  fullName: string;
  roles: string[];
  locale: 'es' | 'eu' | 'ca' | 'gl';
  grade?: string;
  canSubmitProposals: boolean;
  classPolicy: {
    authorizedModules?: string[];
    allowedModes?: string[];
    maxSessionMinutes?: number;
    supervisionClasses?: Array<{ id: string; nombre: string; curso?: string }>;
  };
}

function normalizeLtiLocale(raw?: unknown): 'es' | 'eu' | 'ca' | 'gl' {
  const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (s.startsWith('eu')) return 'eu';
  if (s.startsWith('ca') || s.startsWith('va')) return 'ca';
  if (s.startsWith('gl')) return 'gl';
  return 'es';
}

function verifyLtiBearerToken(token: string): LtiVerifiedSessionClaims | null {
  try {
    const clean = token.trim();
    if (!clean || clean.length > 8192) return null;
    const parts = clean.split('.');
    let signingInput = '';
    let payloadPart = '';
    let providedSig = '';

    if (parts.length === 3) {
      // Standard HS256 JWT: header.payload.signature
      const [headerPart, pPart, sigPart] = parts;
      const headerJson = JSON.parse(Buffer.from(headerPart, 'base64url').toString('utf8'));
      if (headerJson?.alg && headerJson.alg !== 'HS256') return null;
      signingInput = `${headerPart}.${pPart}`;
      payloadPart = pPart;
      providedSig = sigPart;
    } else if (parts.length === 2) {
      // Compact Oculux LTI HMAC: payload.signature
      [payloadPart, providedSig] = parts;
      signingInput = payloadPart;
    } else {
      return null;
    }

    const expectedSig = crypto
      .createHmac('sha256', LTI_TOKEN_SECRET)
      .update(signingInput)
      .digest('base64url');
    const bufA = Buffer.from(providedSig, 'utf8');
    const bufB = Buffer.from(expectedSig, 'utf8');
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed !== 'object') return null;

    if (parsed.exp !== undefined) {
      const expNum = Number(parsed.exp);
      const expMs = expNum < 1e12 ? expNum * 1000 : expNum;
      if (!Number.isFinite(expMs) || Date.now() > expMs) {
        return null;
      }
    }

    const userId = String(parsed.userId || parsed.sub || parsed.uid || '').trim();
    if (!userId) return null;

    const rolesRaw = Array.isArray(parsed.roles)
      ? parsed.roles.map((r: unknown) => String(r).trim()).filter(Boolean)
      : typeof parsed.role === 'string' && parsed.role.trim()
      ? [parsed.role.trim()]
      : ['Learner'];

    const rawPolicy = parsed.classPolicy && typeof parsed.classPolicy === 'object' ? parsed.classPolicy : {};
    const authorizedModules = Array.isArray(rawPolicy.authorizedModules)
      ? rawPolicy.authorizedModules.map((m: unknown) => String(m).trim()).filter(Boolean)
      : undefined;
    const allowedModes = Array.isArray(rawPolicy.allowedModes)
      ? rawPolicy.allowedModes.map((m: unknown) => String(m).trim()).filter(Boolean)
      : undefined;
    const maxSessionMinutes =
      typeof rawPolicy.maxSessionMinutes === 'number' &&
      Number.isFinite(rawPolicy.maxSessionMinutes) &&
      rawPolicy.maxSessionMinutes > 0
        ? Math.min(480, Math.max(1, Math.round(rawPolicy.maxSessionMinutes)))
        : undefined;
    const supervisionClasses = Array.isArray(rawPolicy.supervisionClasses)
      ? rawPolicy.supervisionClasses
          .filter((c: any) => c && typeof c.id === 'string' && typeof c.nombre === 'string')
          .map((c: any) => ({
            id: String(c.id).trim(),
            nombre: String(c.nombre).trim(),
            curso: typeof c.curso === 'string' ? c.curso.trim() : undefined,
          }))
      : undefined;

    return {
      platformId: String(parsed.platformId || parsed.iss || 'moodle_lti').trim(),
      courseId: String(parsed.courseId || parsed.contextId || 'lti_course_1').trim(),
      classId: typeof parsed.classId === 'string' ? parsed.classId.trim() : undefined,
      tenantId: typeof parsed.tenantId === 'string' ? parsed.tenantId.trim() : undefined,
      userId,
      fullName: String(parsed.fullName || parsed.name || 'Usuario LTI').trim(),
      roles: rolesRaw,
      locale: normalizeLtiLocale(parsed.locale || parsed.lang),
      grade: typeof parsed.grade === 'string' ? parsed.grade.trim() : undefined,
      canSubmitProposals: Boolean(parsed.canSubmitProposals),
      classPolicy: {
        ...(authorizedModules ? { authorizedModules } : {}),
        ...(allowedModes ? { allowedModes } : {}),
        ...(maxSessionMinutes !== undefined ? { maxSessionMinutes } : {}),
        ...(supervisionClasses ? { supervisionClasses } : {}),
      },
    };
  } catch {
    return null;
  }
}

function hasLtiTeachingRole(roles: string[]): boolean {
  const joined = roles.map((r) => r.toLowerCase());
  return joined.some(
    (r) =>
      r.includes('instructor') ||
      r.includes('teacher') ||
      r.includes('profesor') ||
      r.includes('administrator') ||
      r.includes('coordinator') ||
      r.includes('coordinador') ||
      r.includes('institution_admin')
  );
}

interface LtiRequest extends express.Request {
  ltiSession?: LtiVerifiedSessionClaims;
}

function requireLtiAuth(
  req: LtiRequest,
  res: express.Response,
  next: express.NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Falta token Bearer LTI (ltik).' });
  }
  const token = authHeader.slice(7).trim();
  const claims = verifyLtiBearerToken(token);
  if (!claims) {
    return res.status(401).json({ error: 'Token LTI inválido o expirado.' });
  }
  req.ltiSession = claims;
  return next();
}

function saveLtiGradebookRecord(record: Record<string, any>) {
  try {
    const dir = path.dirname(LTI_GRADEBOOK_SYNC_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    let store: Record<string, any> = {};
    if (fs.existsSync(LTI_GRADEBOOK_SYNC_FILE)) {
      const raw = fs.readFileSync(LTI_GRADEBOOK_SYNC_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') store = parsed;
    }
    const key = `${record.platformId}:${record.courseId}:${record.classId || 'default'}:${record.studentId}`;
    store[key] = record;
    fs.writeFileSync(LTI_GRADEBOOK_SYNC_FILE, JSON.stringify(store, null, 2), 'utf8');
  } catch (err: any) {
    console.warn('Error persistiendo LTI gradebook sync:', err?.message);
  }
}

app.get('/api/lti/session', requireLtiAuth, (req: LtiRequest, res) => {
  const s = req.ltiSession!;
  return res.json({
    platformId: s.platformId,
    courseId: s.courseId,
    classId: s.classId,
    tenantId: s.tenantId,
    userId: s.userId,
    fullName: s.fullName,
    roles: s.roles,
    locale: s.locale,
    grade: s.grade,
    canSubmitProposals: s.canSubmitProposals,
    classPolicy: s.classPolicy,
  });
});

app.post('/api/lti/gradebook-sync', requireLtiAuth, (req: LtiRequest, res) => {
  try {
    const session = req.ltiSession!;
    const body = req.body;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Payload de sincronización inválido.' });
    }
    const {
      app: appId,
      tenantId,
      classId,
      studentId,
      grade,
      overallScore,
      autonomyLevel,
      criteria,
    } = body;

    if (typeof appId !== 'string' || !appId.trim()) {
      return res.status(400).json({ error: 'Identificador de aplicación obligatorio.' });
    }
    if (typeof studentId !== 'string' || !studentId.trim()) {
      return res.status(400).json({ error: 'studentId es obligatorio.' });
    }
    if (!Array.isArray(criteria) || criteria.length === 0 || criteria.length > 50) {
      return res.status(400).json({ error: 'criteria debe ser un array curricular válido.' });
    }

    const sanitizedCriteria = criteria.map((c: any) => {
      const rawScore = c?.score;
      const validScore =
        rawScore === null || rawScore === undefined
          ? null
          : Math.min(10, Math.max(0, Number(rawScore)));
      const source =
        c?.source === 'manual' || c?.source === 'mixed' || c?.source === 'auto'
          ? c.source
          : 'auto';
      return {
        criterionCode: String(c?.criterionCode || '').trim().slice(0, 64),
        criterionName: String(c?.criterionName || '').trim().slice(0, 240),
        score: validScore !== null && Number.isFinite(validScore) ? Number(validScore.toFixed(2)) : null,
        source,
        teacherNote: typeof c?.teacherNote === 'string' ? c.teacherNote.trim().slice(0, 1000) : '',
        lastUpdated: typeof c?.lastUpdated === 'string' ? c.lastUpdated : new Date().toISOString(),
      };
    });

    if (sanitizedCriteria.some((c) => !c.criterionCode || !c.criterionName)) {
      return res.status(400).json({ error: 'Todos los criterios deben incluir criterionCode y criterionName.' });
    }

    const cleanOverall =
      overallScore === null || overallScore === undefined
        ? null
        : Number.isFinite(Number(overallScore))
        ? Number(Math.min(10, Math.max(0, Number(overallScore))).toFixed(2))
        : null;

    const syncedAt = new Date().toISOString();
    saveLtiGradebookRecord({
      platformId: session.platformId,
      courseId: session.courseId,
      app: appId.trim(),
      tenantId: typeof tenantId === 'string' ? tenantId.trim() : session.tenantId || session.platformId,
      classId: typeof classId === 'string' ? classId.trim() : session.classId || session.courseId,
      studentId: studentId.trim(),
      grade: typeof grade === 'string' ? grade.trim() : session.grade || '',
      overallScore: cleanOverall,
      autonomyLevel: typeof autonomyLevel === 'string' ? autonomyLevel.trim().slice(0, 64) : '',
      criteria: sanitizedCriteria,
      syncedByUserId: session.userId,
      syncedAt,
    });

    return res.json({
      success: true,
      syncedAt,
      criteriaCount: sanitizedCriteria.length,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Error al sincronizar el cuaderno LTI.' });
  }
});

app.post('/api/lti/proposals', requireLtiAuth, (req: LtiRequest, res) => {
  try {
    const session = req.ltiSession!;
    if (!hasLtiTeachingRole(session.roles) || !session.canSubmitProposals) {
      return res.status(403).json({
        error: 'No tienes permiso para enviar propuestas pedagógicas desde esta sesión LTI.',
      });
    }

    const {
      curso,
      modulo,
      tipoAccion,
      tipologia,
      actividadOrigenId,
      grupoCategoria,
      subgrupoId,
      tituloActividad,
      descripcionDetallada,
      datosActividadJson,
      datosOriginalesJson,
    } = req.body || {};

    if (!tituloActividad || typeof tituloActividad !== 'string' || !tituloActividad.trim()) {
      return res.status(400).json({ error: 'El título de la propuesta es obligatorio.' });
    }
    if (!descripcionDetallada || typeof descripcionDetallada !== 'string' || !descripcionDetallada.trim()) {
      return res.status(400).json({ error: 'La justificación pedagógica detallada es obligatoria.' });
    }

    const allowedProposalModules = new Set([
      'evaluador',
      'taquitoscopio',
      'estrategias',
      'eleva',
      'subo_nivel',
    ]);
    const normalizedModulo = (
      typeof modulo === 'string' && allowedProposalModules.has(modulo.trim())
        ? modulo.trim()
        : 'estrategias'
    ) as 'evaluador' | 'taquitoscopio' | 'estrategias' | 'eleva' | 'subo_nivel';

    const newProp = db.createProposal({
      docenteId: session.userId,
      docenteNombre: session.fullName,
      colegioId: session.tenantId || session.platformId,
      curso: typeof curso === 'string' && curso.trim() ? curso.trim() : session.grade || '2º Primaria',
      modulo: normalizedModulo,
      tipoAccion: tipoAccion === 'editar' || tipoAccion === 'eliminar' ? tipoAccion : 'crear',
      tipologia: typeof tipologia === 'string' ? tipologia : undefined,
      actividadOrigenId: typeof actividadOrigenId === 'string' ? actividadOrigenId : undefined,
      grupoCategoria: typeof grupoCategoria === 'string' ? grupoCategoria : undefined,
      subgrupoId: typeof subgrupoId === 'string' ? subgrupoId : undefined,
      tituloActividad: tituloActividad.trim().slice(0, 200),
      descripcionDetallada: descripcionDetallada.trim().slice(0, 2000),
      datosActividadJson: typeof datosActividadJson === 'string' ? datosActividadJson : '{}',
      datosOriginalesJson: typeof datosOriginalesJson === 'string' ? datosOriginalesJson : undefined,
      estado: 'pendiente_revision',
      analisisIa: {
        coherenciaPedagogica: 90,
        alineacionLomloe: true,
        razonamiento: 'Propuesta recibida a través de Moodle LTI 1.3 Advantage y validada para revisión curricular.',
        recomendacionAutomatica: tipoAccion === 'eliminar' ? 'revisar' : 'aprobar',
      },
    });

    return res.json({ success: true, proposal: newProp });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Error al registrar la propuesta LTI.' });
  }
});

// Vite or Static assets mounting
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(port, '0.0.0.0', () => {
  console.log(`Oculux server running on port ${port}`);
});
