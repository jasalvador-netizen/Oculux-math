import { AcquisitionLevel, CicloType, TrendType } from '../config/evidenceRubricInterpreter';

export type OidoModality = 'INDIVIDUAL' | 'COPILOTO';

export interface OidoQuestion {
  id: string;
  pregunta: string;
  opciones: string[];
  correcta: number;
  tipo: 'literal' | 'inferencial' | 'instrucciones';
}

export interface OidoVerdaderoFalso {
  enunciado: string;
  correcta: boolean;
}

export interface OidoOfflineTasks {
  secuencia: string[];
  secuenciaDesordenada: string[];
  verdaderoFalso: OidoVerdaderoFalso[];
  instruccionGrafica: string;
  mapaTipo: 'panel_nave' | 'ruta_orbital' | 'radar_estelar' | 'plano_estacion';
  mapaEtiquetas: string[];
}

export interface OidoCicloUnit {
  id: string;
  genre: 'micro_relato' | 'radio_espacial' | 'noticia_breve' | 'instrucciones_secuenciales';
  genreLabel: string;
  title: string;
  audioScript: string;
  questions: OidoQuestion[];
  offlineTasks: OidoOfflineTasks;
}

export interface OidoCiclosBank {
  ciclo1: OidoCicloUnit[];
  ciclo2: OidoCicloUnit[];
  ciclo3: OidoCicloUnit[];
}

export interface CE2EvidenceRecord {
  id: string;
  studentId: string;
  studentName?: string;
  trimestre?: 1 | 2 | 3;
  criterionId: 'CE2';
  modality: OidoModality;
  ciclo: CicloType;
  unitId: string;
  correctCount: number;
  totalCount: number;
  scorePct: number;
  timestamp: string;
}

export interface CE2StudentSummary {
  totalSessions: number;
  individualCount: number;
  copilotoCount: number;
  individualPct: number;
  copilotoPct: number;
  individualAvgScore: number | null;
  copilotoAvgScore: number | null;
  baselineScore: number;
  currentScore: number;
  acquisitionLevel: AcquisitionLevel;
  trend: TrendType;
  lastDate: string;
  hasRealData: boolean;
}

export interface CE2QuarterlyEvolution {
  trimestre: 1 | 2 | 3;
  sessionCount: number;
  baselineScore: number;
  latestAvgScore: number;
  evolutionDelta: number;
  evolutionScorePct: number;
  grado: 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';
  summaryLabel: string;
}

const CE2_STORAGE_KEY = 'oculux_ce2_formative_evidences_v1';

function sanitizeId(raw: string): string {
  return (raw || 'anonimo')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .slice(0, 80) || 'anonimo';
}

function getTrimestreFromDate(isoDate?: string): 1 | 2 | 3 {
  const d = isoDate ? new Date(isoDate) : new Date();
  const month = d.getMonth() + 1; // 1-12
  if (month >= 9 || month === 12 && d.getDate() <= 9) return 1;
  if (month === 12 || month <= 3 && (month < 3 || d.getDate() <= 19)) return 2;
  if (month >= 3 && month <= 8) return 3;
  return 1;
}

export function loadCE2Evidences(): CE2EvidenceRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CE2_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CE2EvidenceRecord =>
        Boolean(item) &&
        typeof item.studentId === 'string' &&
        item.criterionId === 'CE2' &&
        (item.modality === 'INDIVIDUAL' || item.modality === 'COPILOTO') &&
        typeof item.scorePct === 'number'
    );
  } catch {
    return [];
  }
}

export function recordCE2Evidence(input: {
  studentId: string;
  studentName?: string;
  trimestre?: 1 | 2 | 3;
  modality: OidoModality;
  ciclo: CicloType;
  unitId: string;
  correctCount: number;
  totalCount: number;
}): CE2EvidenceRecord {
  const safeTotal = Math.max(1, Math.round(input.totalCount));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(input.correctCount)));
  const scorePct = Math.round((safeCorrect / safeTotal) * 100);
  const nowIso = new Date().toISOString();

  const entry: CE2EvidenceRecord = {
    id: `ce2_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    studentId: sanitizeId(input.studentId),
    studentName: input.studentName ? input.studentName.trim() : undefined,
    trimestre: input.trimestre || getTrimestreFromDate(nowIso),
    criterionId: 'CE2',
    modality: input.modality,
    ciclo: input.ciclo,
    unitId: sanitizeId(input.unitId),
    correctCount: safeCorrect,
    totalCount: safeTotal,
    scorePct,
    timestamp: nowIso,
  };

  if (typeof window !== 'undefined') {
    const current = loadCE2Evidences();
    const updated = [...current, entry].slice(-400);
    try {
      window.localStorage.setItem(CE2_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('oculux-ce2-updated', { detail: entry }));
    } catch {
      // Ignore quota issues silently
    }
  }

  return entry;
}

export function getCE2QuarterlyEvolution(
  studentIdOrName: string,
  trimestre: 1 | 2 | 3 = 1,
  studentNameAlt?: string
): CE2QuarterlyEvolution | null {
  const all = loadCE2Evidences();
  const targetA = sanitizeId(studentIdOrName);
  const targetB = studentNameAlt ? sanitizeId(studentNameAlt) : null;
  const cleanNameLower = (studentNameAlt || studentIdOrName || '').trim().toLowerCase();

  const rows = all.filter((r) => {
    const rTrimestre = r.trimestre || getTrimestreFromDate(r.timestamp);
    if (rTrimestre !== trimestre) return false;
    const matchId = r.studentId === targetA || (targetB !== null && r.studentId === targetB);
    const matchName =
      Boolean(r.studentName) &&
      cleanNameLower.length > 0 &&
      r.studentName!.trim().toLowerCase() === cleanNameLower;
    return matchId || matchName;
  });

  if (rows.length === 0) return null;

  const baselineScore = rows[0].scorePct;
  const avgAll = Math.round(rows.reduce((acc, r) => acc + r.scorePct, 0) / rows.length);
  const recentSlice = rows.slice(-3);
  const latestAvgScore = Math.round(
    recentSlice.reduce((acc, r) => acc + r.scorePct, 0) / recentSlice.length
  );
  const evolutionDelta = rows.length >= 2 ? latestAvgScore - baselineScore : 0;

  const evolutionScorePct =
    rows.length === 1
      ? baselineScore
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(
              latestAvgScore * 0.75 +
                avgAll * 0.25 +
                (evolutionDelta > 0 ? Math.min(8, Math.round(evolutionDelta * 0.25)) : 0)
            )
          )
        );

  const grado: 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo' =
    evolutionScorePct >= 85
      ? 'Verde'
      : evolutionScorePct >= 65
      ? 'Amarillo'
      : evolutionScorePct >= 45
      ? 'Naranja'
      : 'Rojo';

  const deltaTxt =
    rows.length >= 2
      ? ` (${evolutionDelta >= 0 ? '+' : ''}${evolutionDelta}%)`
      : '';
  const summaryLabel =
    rows.length === 1
      ? `Oído Maestro T${trimestre}: 1 sesión (${baselineScore}%)`
      : `Evolución T${trimestre}: ${rows.length} sesiones · ${baselineScore}% → ${latestAvgScore}%${deltaTxt}`;

  return {
    trimestre,
    sessionCount: rows.length,
    baselineScore,
    latestAvgScore,
    evolutionDelta,
    evolutionScorePct,
    grado,
    summaryLabel,
  };
}

function scoreToLevel(score: number): AcquisitionLevel {
  if (score >= 85) return 'ADQUIRIDO';
  if (score >= 60) return 'EN_PROCESO';
  return 'INICIADO';
}

export function getCE2StudentSummary(studentId?: string): CE2StudentSummary {
  const all = loadCE2Evidences();
  const targetId = studentId ? sanitizeId(studentId) : null;
  const studentRows = targetId
    ? all.filter((r) => r.studentId === targetId)
    : [];

  // Fallback to classroom-wide real CE2 records if student-specific anonymous ID hasn't logged sessions yet
  const effectiveRows = studentRows.length > 0 ? studentRows : all;

  if (effectiveRows.length === 0) {
    return {
      totalSessions: 0,
      individualCount: 0,
      copilotoCount: 0,
      individualPct: 0,
      copilotoPct: 0,
      individualAvgScore: null,
      copilotoAvgScore: null,
      baselineScore: 0,
      currentScore: 0,
      acquisitionLevel: 'INICIADO',
      trend: 'ESTABLE',
      lastDate: 'Sin sesiones',
      hasRealData: false,
    };
  }

  const indRows = effectiveRows.filter((r) => r.modality === 'INDIVIDUAL');
  const copRows = effectiveRows.filter((r) => r.modality === 'COPILOTO');
  const total = effectiveRows.length;

  const individualPct = Math.round((indRows.length / total) * 100);
  const copilotoPct = 100 - individualPct;

  const avg = (rows: CE2EvidenceRecord[]) =>
    rows.length === 0
      ? null
      : Math.round(rows.reduce((acc, r) => acc + r.scorePct, 0) / rows.length);

  const baselineScore = effectiveRows[0].scorePct;
  const recentSlice = effectiveRows.slice(-3);
  const currentScore = Math.round(
    recentSlice.reduce((acc, r) => acc + r.scorePct, 0) / recentSlice.length
  );

  let trend: TrendType = 'ESTABLE';
  if (effectiveRows.length >= 2) {
    const diff = currentScore - baselineScore;
    if (diff >= 8) trend = 'ASCENDENTE';
    else if (diff <= -8) trend = 'DESCENDENTE';
  }

  const lastTs = effectiveRows[effectiveRows.length - 1].timestamp;
  const lastDate = lastTs ? lastTs.slice(0, 10) : new Date().toISOString().slice(0, 10);

  return {
    totalSessions: total,
    individualCount: indRows.length,
    copilotoCount: copRows.length,
    individualPct,
    copilotoPct,
    individualAvgScore: avg(indRows),
    copilotoAvgScore: avg(copRows),
    baselineScore,
    currentScore,
    acquisitionLevel: scoreToLevel(currentScore),
    trend,
    lastDate,
    hasRealData: true,
  };
}
