import { useCallback, useEffect, useState } from 'react';
import type {
  MissionAccessModule,
  MissionAccessRule,
  MissionAvailabilityStatus,
} from '../data/math/types';
import { getOculuxAuthHeaders } from './authHeaders';

export const MISSION_ACCESS_UPDATED_EVENT = 'oculux_mission_access_updated';
const MISSION_ACCESS_CACHE_KEY = 'oculux_mission_access_rules_v1';

export function buildMissionAccessKey(
  scope: { classId?: string; grade?: number },
  module: MissionAccessModule,
  missionId: string
): string {
  const scopePart =
    scope.classId && scope.classId.trim()
      ? scope.classId.trim()
      : scope.grade && scope.grade >= 1 && scope.grade <= 6
      ? String(Math.round(scope.grade))
      : 'global';
  return `${scopePart}_${module}_${missionId}`;
}

export function getMissionAvailability(
  rule: Pick<MissionAccessRule, 'isOpen' | 'openFrom' | 'openUntil'> | null | undefined,
  now: Date = new Date()
): MissionAvailabilityStatus {
  if (!rule) return 'open';
  if (rule.isOpen === false) return 'closed_manual';

  const nowMs = now.getTime();
  if (rule.openFrom) {
    const fromMs = new Date(rule.openFrom).getTime();
    if (Number.isFinite(fromMs) && nowMs < fromMs) {
      return 'scheduled';
    }
  }
  if (rule.openUntil) {
    const untilMs = new Date(rule.openUntil).getTime();
    if (Number.isFinite(untilMs) && nowMs > untilMs) {
      return 'expired';
    }
  }
  return 'open';
}

export function formatShortDayMonth(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function getMissionLockMessage(
  status: MissionAvailabilityStatus,
  rule?: Pick<MissionAccessRule, 'openFrom' | 'openUntil'> | null
): string {
  switch (status) {
    case 'closed_manual':
      return 'Cerrada por tu profe';
    case 'scheduled': {
      const dm = formatShortDayMonth(rule?.openFrom);
      return dm ? `Abre el ${dm}` : 'Programada';
    }
    case 'expired':
      return 'Plazo finalizado';
    case 'open':
    default:
      return '';
  }
}

export function getWeekWindowIso(offsetWeeks: 0 | 1): { openFrom: string; openUntil: string } {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday, 1 = Monday, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() + diffToMonday + offsetWeeks * 7);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return {
    openFrom: monday.toISOString(),
    openUntil: sunday.toISOString(),
  };
}

export function isoToDatetimeLocal(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function datetimeLocalToIso(localValue: string): string | undefined {
  if (!localValue || !localValue.trim()) return undefined;
  const d = new Date(localValue);
  if (!Number.isFinite(d.getTime())) return undefined;
  return d.toISOString();
}

export function notifyMissionAccessUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MISSION_ACCESS_UPDATED_EVENT));
  }
}

function readCachedRules(): MissionAccessRule[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MISSION_ACCESS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCachedRules(rules: MissionAccessRule[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MISSION_ACCESS_CACHE_KEY, JSON.stringify(rules));
  } catch {
    // Ignore storage quota errors
  }
}

export function rulesArrayToMap(rules: MissionAccessRule[]): Record<string, MissionAccessRule> {
  const map: Record<string, MissionAccessRule> = {};
  for (const r of rules) {
    if (r && r.key) {
      map[r.key] = r;
    }
  }
  return map;
}

export function resolveEffectiveMissionRule(
  rulesMap: Record<string, MissionAccessRule>,
  scope: { classId?: string; grade?: number },
  module: MissionAccessModule,
  missionId: string
): MissionAccessRule | undefined {
  if (scope.classId && scope.classId.trim()) {
    const classKey = buildMissionAccessKey({ classId: scope.classId }, module, missionId);
    if (rulesMap[classKey]) return rulesMap[classKey];
  }
  if (scope.grade && scope.grade >= 1 && scope.grade <= 6) {
    const gradeKey = buildMissionAccessKey({ grade: scope.grade }, module, missionId);
    if (rulesMap[gradeKey]) return rulesMap[gradeKey];
  }
  return undefined;
}

export async function fetchMissionAccessRules(): Promise<MissionAccessRule[]> {
  try {
    const res = await fetch('/api/mission-access');
    if (res.ok) {
      const data = await res.json();
      if (data?.success && Array.isArray(data.rules)) {
        writeCachedRules(data.rules);
        return data.rules as MissionAccessRule[];
      }
    }
  } catch {
    // Offline fallback to localStorage cache
  }
  return readCachedRules();
}

export interface MissionAccessRuleInput {
  classId?: string;
  grade?: 1 | 2 | 3 | 4 | 5 | 6;
  module: MissionAccessModule;
  missionId: string;
  isOpen: boolean;
  openFrom?: string;
  openUntil?: string;
}

export async function saveMissionAccessRulesBatch(
  inputs: MissionAccessRuleInput[],
  updatedBy: string
): Promise<{ rules: MissionAccessRule[]; persistedRemote: boolean }> {
  const nowIso = new Date().toISOString();
  const localRecords: MissionAccessRule[] = inputs.map((inp) => ({
    key: buildMissionAccessKey({ classId: inp.classId, grade: inp.grade }, inp.module, inp.missionId),
    classId: inp.classId || undefined,
    grade: inp.grade,
    module: inp.module,
    missionId: inp.missionId,
    isOpen: inp.isOpen,
    openFrom: inp.openFrom || undefined,
    openUntil: inp.openUntil || undefined,
    updatedBy,
    updatedAt: nowIso,
  }));

  // Optimistic local cache merge
  const cachedMap = rulesArrayToMap(readCachedRules());
  for (const r of localRecords) {
    cachedMap[r.key] = r;
  }
  writeCachedRules(Object.values(cachedMap));

  try {
    const res = await fetch('/api/mission-access', {
      method: 'PUT',
      headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ rules: inputs }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.success && Array.isArray(data.rules)) {
        const mergedMap = rulesArrayToMap(readCachedRules());
        for (const r of data.rules as MissionAccessRule[]) {
          mergedMap[r.key] = r;
        }
        const merged = Object.values(mergedMap);
        writeCachedRules(merged);
        notifyMissionAccessUpdated();
        return { rules: data.rules as MissionAccessRule[], persistedRemote: true };
      }
    }
  } catch {
    // Fallback to cached local rules
  }

  notifyMissionAccessUpdated();
  return { rules: localRecords, persistedRemote: false };
}

export function useMissionAccess(scope?: { classId?: string; grade?: number }) {
  const [rulesMap, setRulesMap] = useState<Record<string, MissionAccessRule>>(() =>
    rulesArrayToMap(readCachedRules())
  );
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const rules = await fetchMissionAccessRules();
      setRulesMap(rulesArrayToMap(rules));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener(MISSION_ACCESS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(MISSION_ACCESS_UPDATED_EVENT, handler);
  }, [refresh]);

  const getRule = useCallback(
    (module: MissionAccessModule, missionId: string, overrideScope?: { classId?: string; grade?: number }) => {
      return resolveEffectiveMissionRule(
        rulesMap,
        overrideScope || scope || {},
        module,
        missionId
      );
    },
    [rulesMap, scope?.classId, scope?.grade]
  );

  const getAvailability = useCallback(
    (
      module: MissionAccessModule,
      missionId: string,
      overrideScope?: { classId?: string; grade?: number }
    ): {
      rule: MissionAccessRule | undefined;
      status: MissionAvailabilityStatus;
      lockLabel: string;
    } => {
      const rule = getRule(module, missionId, overrideScope);
      const status = getMissionAvailability(rule);
      const lockLabel = getMissionLockMessage(status, rule);
      return { rule, status, lockLabel };
    },
    [getRule]
  );

  return { rulesMap, loading, refresh, getRule, getAvailability };
}
