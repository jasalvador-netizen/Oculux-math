import type { Usuario } from '../types/assessment';

export const SUPER_ADMIN_EMAILS = [
  'jasalvador@lasalle.es',
  'jasalvador@lasallemontemolin.es',
] as const;

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email || typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  return (SUPER_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export function buildSuperAdminProfile(email: string, name?: string): Usuario {
  const cleanEmail = email.trim().toLowerCase();
  const isMontemolin = cleanEmail === 'jasalvador@lasallemontemolin.es';
  return {
    id: isMontemolin ? 'usr_jasalvador_montemolin' : 'usr_jasalvador',
    nombre: name?.trim() || 'J. A.',
    apellidos: isMontemolin ? 'Salvador (Montemolín)' : 'Salvador',
    email: cleanEmail,
    rol: 'super_admin',
    colegioId: 'col_2',
    activo: true,
    fechaCreacion: '2026-01-01',
  };
}
