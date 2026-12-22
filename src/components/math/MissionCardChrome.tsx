import React from 'react';
import { Flame, Lock, Play, Star, Trophy } from 'lucide-react';
import { useTranslation } from '../../i18n';
import type {
  DetectiveImposiblesMision,
  FlashMision,
  MaestroNumeroMision,
  MecanicaSalonJuegos,
  MissionAvailabilityStatus,
  OidoMatematicoMision,
} from '../../data/math';
import type { MissionMasteryStatus } from '../../utils/mathProgressStore';

export type MissionTopicKind =
  | 'blocks'
  | 'number_line'
  | 'fraction'
  | 'clock'
  | 'ruler'
  | 'balance'
  | 'geometry'
  | 'dice'
  | 'cards'
  | 'grid_100'
  | 'friends_10'
  | 'lightning'
  | 'headphones'
  | 'receipt'
  | 'magnifier'
  | 'sort';

export function resolveMaestroTopicIcon(m: MaestroNumeroMision): MissionTopicKind {
  switch (m.topic) {
    case 'numeracion':
      return 'blocks';
    case 'calculo':
      return 'number_line';
    case 'fracciones':
      return 'fraction';
    case 'tiempo':
      return 'clock';
    case 'longitud_masa_capacidad':
      return 'ruler';
    case 'geometria':
      return 'geometry';
    default:
      return 'blocks';
  }
}

export function resolveFlashTopicIcon(m: FlashMision): MissionTopicKind {
  switch (m.tipoPredominante) {
    case 'marco_10':
    case 'amigos_10_100':
      return 'friends_10';
    case 'dados':
      return 'dice';
    case 'base_10':
      return 'blocks';
    case 'cuadricula_100':
      return 'grid_100';
    case 'dobles_mitades':
      return 'lightning';
    case 'redondeo_estimacion':
      return 'number_line';
    default:
      return 'lightning';
  }
}

export function resolveSalonTopicIcon(mecanica: MecanicaSalonJuegos): MissionTopicKind {
  switch (mecanica) {
    case 'shut_the_box':
      return 'dice';
    case 'el_99':
      return 'cards';
    case 'sudoku_magico':
      return 'grid_100';
    case 'tangram':
      return 'geometry';
    case 'clasificacion_orden':
      return 'sort';
    default:
      return 'dice';
  }
}

export function resolveDetectiveTopicIcon(m: DetectiveImposiblesMision): MissionTopicKind {
  if (m.herramientaRecomendada === 'balanza_logica') return 'balance';
  if (m.herramientaRecomendada === 'conversor_unidades') return 'ruler';
  if (m.tipoCaso === 'factura_ticket') return 'receipt';
  return 'magnifier';
}

export function resolveOidoTopicIcon(m: OidoMatematicoMision): MissionTopicKind {
  const txt = `${m.tematica} ${m.titulo}`.toLowerCase();
  if (txt.includes('reloj') || txt.includes('hora') || txt.includes('tiempo')) return 'clock';
  if (txt.includes('compra') || txt.includes('euro') || txt.includes('tienda') || txt.includes('ticket')) return 'receipt';
  if (txt.includes('fracci') || txt.includes('reparto') || txt.includes('mitad')) return 'fraction';
  if (txt.includes('metro') || txt.includes('litro') || txt.includes('peso') || txt.includes('medida')) return 'ruler';
  if (txt.includes('geometr') || txt.includes('plano') || txt.includes('figura')) return 'geometry';
  return 'headphones';
}

export const MissionTopicIcon: React.FC<{
  topic: MissionTopicKind;
  isDarkStage?: boolean;
  size?: 'sm' | 'md';
}> = ({ topic, isDarkStage = false, size = 'md' }) => {
  const boxCls = size === 'sm' ? 'w-9 h-9 rounded-xl' : 'w-11 h-11 rounded-xl';
  const bgCls = isDarkStage
    ? 'bg-slate-900 border border-slate-700'
    : 'bg-slate-50 border border-slate-200/80';

  const renderSvg = () => {
    switch (topic) {
      case 'blocks':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <rect x="4" y="10" width="13" height="13" rx="2" fill="#10B981" stroke="#065F46" strokeWidth="1.4" />
            <line x1="8.5" y1="10" x2="8.5" y2="23" stroke="#A7F3D0" strokeWidth="0.9" />
            <line x1="12.5" y1="10" x2="12.5" y2="23" stroke="#A7F3D0" strokeWidth="0.9" />
            <line x1="4" y1="14.5" x2="17" y2="14.5" stroke="#A7F3D0" strokeWidth="0.9" />
            <line x1="4" y1="18.5" x2="17" y2="18.5" stroke="#A7F3D0" strokeWidth="0.9" />
            <rect x="20" y="7" width="4.5" height="20" rx="1.2" fill="#06B6D4" stroke="#155E75" strokeWidth="1.2" />
            <rect x="27" y="15" width="5" height="5" rx="1" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
            <rect x="27" y="22" width="5" height="5" rx="1" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
          </svg>
        );
      case 'number_line':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <line x1="4" y1="25" x2="32" y2="25" stroke={isDarkStage ? '#94A3B8' : '#475569'} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M8 23 Q14 9 20 23" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M20 23 Q24 13 28 23" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="8" cy="25" r="2.6" fill="#38BDF8" />
            <circle cx="20" cy="25" r="2.6" fill="#F59E0B" />
            <circle cx="28" cy="25" r="2.6" fill="#10B981" />
          </svg>
        );
      case 'fraction':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <circle cx="18" cy="18" r="12" fill={isDarkStage ? '#1E293B' : '#FEF3C7'} stroke="#D97706" strokeWidth="1.8" />
            <path d="M18 18 L18 6 A12 12 0 0 1 30 18 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
            <path d="M18 18 L30 18 A12 12 0 0 1 18 30 Z" fill="#10B981" stroke="#065F46" strokeWidth="1.2" />
            <line x1="6" y1="18" x2="30" y2="18" stroke="#92400E" strokeWidth="1.2" />
            <line x1="18" y1="6" x2="18" y2="30" stroke="#92400E" strokeWidth="1.2" />
          </svg>
        );
      case 'clock':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <circle cx="18" cy="18" r="12" fill={isDarkStage ? '#0F172A' : '#FFFFFF'} stroke="#0EA5E9" strokeWidth="2.2" />
            <line x1="18" y1="18" x2="18" y2="10" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="18" y1="18" x2="24" y2="21" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="18" cy="18" r="2" fill="#0EA5E9" />
          </svg>
        );
      case 'ruler':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <rect x="4" y="12" width="28" height="12" rx="2.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.6" />
            <line x1="9" y1="12" x2="9" y2="18" stroke="#78350F" strokeWidth="1.5" />
            <line x1="14" y1="12" x2="14" y2="16.5" stroke="#78350F" strokeWidth="1.3" />
            <line x1="18" y1="12" x2="18" y2="19" stroke="#78350F" strokeWidth="1.6" />
            <line x1="22" y1="12" x2="22" y2="16.5" stroke="#78350F" strokeWidth="1.3" />
            <line x1="27" y1="12" x2="27" y2="18" stroke="#78350F" strokeWidth="1.5" />
          </svg>
        );
      case 'balance':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <polygon points="18,28 13,32 23,32" fill="#64748B" />
            <line x1="18" y1="10" x2="18" y2="28" stroke="#64748B" strokeWidth="2.2" />
            <line x1="7" y1="13" x2="29" y2="10" stroke="#F43F5E" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="8.5" cy="19" r="3.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.2" />
            <circle cx="27.5" cy="16" r="3.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
          </svg>
        );
      case 'geometry':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <polygon points="16,6 6,27 26,27" fill="#6366F1" fillOpacity="0.85" stroke="#312E81" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="20" y="16" width="11" height="11" rx="2" fill="#10B981" fillOpacity="0.88" stroke="#065F46" strokeWidth="1.5" />
          </svg>
        );
      case 'dice':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <rect x="6" y="6" width="24" height="24" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <circle cx="12.5" cy="12.5" r="2" fill="#0F172A" />
            <circle cx="23.5" cy="12.5" r="2" fill="#0F172A" />
            <circle cx="18" cy="18" r="2" fill="#0EA5E9" />
            <circle cx="12.5" cy="23.5" r="2" fill="#0F172A" />
            <circle cx="23.5" cy="23.5" r="2" fill="#0F172A" />
          </svg>
        );
      case 'cards':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <rect x="7" y="7" width="15" height="21" rx="2.5" fill="#FFFFFF" stroke="#059669" strokeWidth="1.6" transform="rotate(-8 14 17)" />
            <rect x="14" y="8" width="15" height="21" rx="2.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" transform="rotate(6 21 18)" />
            <text x="21" y="22" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#B45309">99</text>
          </svg>
        );
      case 'grid_100':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <rect x="6" y="6" width="24" height="24" rx="3" fill={isDarkStage ? '#0F172A' : '#FFFFFF'} stroke="#6366F1" strokeWidth="1.8" />
            <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1" fill="#818CF8" />
            <rect x="15.25" y="8.5" width="5.5" height="5.5" rx="1" fill="#818CF8" />
            <rect x="22" y="8.5" width="5.5" height="5.5" rx="1" fill="#E2E8F0" />
            <rect x="8.5" y="15.25" width="5.5" height="5.5" rx="1" fill="#38BDF8" />
            <rect x="15.25" y="15.25" width="5.5" height="5.5" rx="1" fill="#FBBF24" />
            <rect x="22" y="15.25" width="5.5" height="5.5" rx="1" fill="#38BDF8" />
            <rect x="8.5" y="22" width="5.5" height="5.5" rx="1" fill="#E2E8F0" />
            <rect x="15.25" y="22" width="5.5" height="5.5" rx="1" fill="#34D399" />
            <rect x="22" y="22" width="5.5" height="5.5" rx="1" fill="#34D399" />
          </svg>
        );
      case 'friends_10':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <rect x="4" y="10" width="28" height="16" rx="3" fill={isDarkStage ? '#0F172A' : '#FFFFFF'} stroke="#0EA5E9" strokeWidth="1.7" />
            <circle cx="9.5" cy="15" r="2.1" fill="#0EA5E9" />
            <circle cx="15" cy="15" r="2.1" fill="#0EA5E9" />
            <circle cx="20.5" cy="15" r="2.1" fill="#0EA5E9" />
            <circle cx="26" cy="15" r="2.1" fill="#F59E0B" />
            <circle cx="9.5" cy="21" r="2.1" fill="#0EA5E9" />
            <circle cx="15" cy="21" r="2.1" fill="#F59E0B" />
            <circle cx="20.5" cy="21" r="2.1" fill="#F59E0B" />
            <circle cx="26" cy="21" r="2.1" fill="#F59E0B" />
          </svg>
        );
      case 'lightning':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <polygon points="20,4 9,20 17,20 15,32 27,15 19,15" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        );
      case 'headphones':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <path d="M8 20 V17 A10 10 0 0 1 28 17 V20" fill="none" stroke="#8B5CF6" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="6" y="18" width="5.5" height="9.5" rx="2.5" fill="#7C3AED" />
            <rect x="24.5" y="18" width="5.5" height="9.5" rx="2.5" fill="#7C3AED" />
          </svg>
        );
      case 'receipt':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <path d="M9 6 H27 V29 L24 27 L21 29 L18 27 L15 29 L12 27 L9 29 Z" fill="#FFFFFF" stroke="#F43F5E" strokeWidth="1.7" strokeLinejoin="round" />
            <line x1="13" y1="12" x2="23" y2="12" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="13" y1="17" x2="23" y2="17" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="13" y1="22" x2="19" y2="22" stroke="#F43F5E" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        );
      case 'magnifier':
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <circle cx="15.5" cy="15.5" r="8.5" fill="#FFE4E6" stroke="#E11D48" strokeWidth="2.2" />
            <line x1="21.5" y1="21.5" x2="29.5" y2="29.5" stroke="#9F1239" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        );
      case 'sort':
      default:
        return (
          <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
            <rect x="7" y="19" width="5.5" height="10" rx="1.5" fill="#38BDF8" />
            <rect x="15.25" y="12" width="5.5" height="17" rx="1.5" fill="#10B981" />
            <rect x="23.5" y="7" width="5.5" height="22" rx="1.5" fill="#F59E0B" />
          </svg>
        );
    }
  };

  return (
    <div className={`${boxCls} ${bgCls} flex items-center justify-center shrink-0`} aria-hidden="true">
      {renderSvg()}
    </div>
  );
};

export type ModuleAccentTheme =
  | 'yellow'
  | 'green'
  | 'blue'
  | 'purple'
  | 'red'
  | 'teal'
  | 'indigo';

interface AccentThemeTokens {
  iconBox: string;
  trophyTextLight: string;
  trophyTextDark: string;
  badgeLight: string;
  badgeDark: string;
  completedBorder: string;
  inProgressBorder: string;
  titleHoverLight: string;
  titleHoverDark: string;
  ctaBtn: string;
}

const ACCENT_THEME_TOKENS: Record<ModuleAccentTheme, AccentThemeTokens> = {
  yellow: {
    iconBox: 'bg-amber-400 text-slate-950',
    trophyTextLight: 'text-amber-700',
    trophyTextDark: 'text-amber-300',
    badgeLight: 'bg-amber-100 text-amber-900',
    badgeDark: 'bg-amber-400/20 text-amber-300',
    completedBorder: '!border-amber-400',
    inProgressBorder: '!border-amber-300/80',
    titleHoverLight: 'group-hover:text-amber-700',
    titleHoverDark: 'group-hover:text-amber-300',
    ctaBtn: 'bg-amber-400 group-hover:bg-amber-300 border-amber-600 text-slate-950',
  },
  green: {
    iconBox: 'bg-emerald-600 text-white',
    trophyTextLight: 'text-emerald-700',
    trophyTextDark: 'text-emerald-300',
    badgeLight: 'bg-emerald-100 text-emerald-800',
    badgeDark: 'bg-emerald-500/20 text-emerald-300',
    completedBorder: '!border-emerald-500',
    inProgressBorder: '!border-emerald-400/75',
    titleHoverLight: 'group-hover:text-emerald-700',
    titleHoverDark: 'group-hover:text-emerald-300',
    ctaBtn: 'bg-emerald-600 group-hover:bg-emerald-500 border-emerald-800 text-white',
  },
  blue: {
    iconBox: 'bg-blue-600 text-white',
    trophyTextLight: 'text-blue-700',
    trophyTextDark: 'text-blue-300',
    badgeLight: 'bg-blue-100 text-blue-800',
    badgeDark: 'bg-blue-500/20 text-blue-300',
    completedBorder: '!border-blue-500',
    inProgressBorder: '!border-blue-400/75',
    titleHoverLight: 'group-hover:text-blue-700',
    titleHoverDark: 'group-hover:text-blue-300',
    ctaBtn: 'bg-blue-600 group-hover:bg-blue-500 border-blue-800 text-white',
  },
  purple: {
    iconBox: 'bg-purple-600 text-white',
    trophyTextLight: 'text-purple-700',
    trophyTextDark: 'text-purple-300',
    badgeLight: 'bg-purple-100 text-purple-800',
    badgeDark: 'bg-purple-500/20 text-purple-300',
    completedBorder: '!border-purple-500',
    inProgressBorder: '!border-purple-400/75',
    titleHoverLight: 'group-hover:text-purple-700',
    titleHoverDark: 'group-hover:text-purple-300',
    ctaBtn: 'bg-purple-600 group-hover:bg-purple-500 border-purple-800 text-white',
  },
  red: {
    iconBox: 'bg-rose-600 text-white',
    trophyTextLight: 'text-rose-700',
    trophyTextDark: 'text-rose-300',
    badgeLight: 'bg-rose-100 text-rose-800',
    badgeDark: 'bg-rose-500/20 text-rose-300',
    completedBorder: '!border-rose-500',
    inProgressBorder: '!border-rose-400/75',
    titleHoverLight: 'group-hover:text-rose-700',
    titleHoverDark: 'group-hover:text-rose-300',
    ctaBtn: 'bg-rose-600 group-hover:bg-rose-500 border-rose-800 text-white',
  },
  teal: {
    iconBox: 'bg-teal-600 text-white',
    trophyTextLight: 'text-teal-700',
    trophyTextDark: 'text-teal-300',
    badgeLight: 'bg-teal-100 text-teal-800',
    badgeDark: 'bg-teal-500/20 text-teal-300',
    completedBorder: '!border-teal-500',
    inProgressBorder: '!border-teal-400/75',
    titleHoverLight: 'group-hover:text-teal-700',
    titleHoverDark: 'group-hover:text-teal-300',
    ctaBtn: 'bg-teal-600 group-hover:bg-teal-500 border-teal-800 text-white',
  },
  indigo: {
    iconBox: 'bg-indigo-600 text-white',
    trophyTextLight: 'text-indigo-700',
    trophyTextDark: 'text-indigo-300',
    badgeLight: 'bg-indigo-100 text-indigo-800',
    badgeDark: 'bg-indigo-500/20 text-indigo-300',
    completedBorder: '!border-indigo-500',
    inProgressBorder: '!border-indigo-400/75',
    titleHoverLight: 'group-hover:text-indigo-700',
    titleHoverDark: 'group-hover:text-indigo-300',
    ctaBtn: 'bg-indigo-600 group-hover:bg-indigo-500 border-indigo-800 text-white',
  },
};

export interface ActionButtonProps {
  activeCycle: 1 | 2 | 3;
  accent?: ModuleAccentTheme;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  asSpan?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  className?: string;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  activeCycle,
  accent = 'blue',
  label,
  disabled = false,
  size = 'sm',
  asSpan = false,
  onClick,
  className = '',
}) => {
  const { pick } = useTranslation();
  const tokens = ACCENT_THEME_TOKENS[accent];
  const resolvedLabel =
    label ||
    (activeCycle === 3
      ? pick({ es: 'Empezar', eu: 'Hasi', ca: 'Començar', gl: 'Comezar' })
      : pick({ es: '¡Jugar!', eu: 'Jolastu!', ca: 'Jugar!', gl: 'Xogar!' }));

  const sizeCls =
    size === 'lg'
      ? 'min-h-[48px] px-5 py-2.5 text-sm sm:text-base rounded-2xl'
      : size === 'md'
      ? 'min-h-[44px] px-4 py-2 text-xs sm:text-sm rounded-xl'
      : 'min-h-[36px] px-3 py-1.5 text-xs rounded-xl';

  const baseCls = `inline-flex items-center justify-center gap-1.5 border border-b-2 font-black transition-colors whitespace-nowrap shrink-0 ${sizeCls} ${
    disabled ? 'opacity-50 cursor-not-allowed bg-slate-300 text-slate-500 border-slate-400' : `${tokens.ctaBtn} cursor-pointer`
  } ${className}`;

  if (asSpan) {
    return (
      <span className={baseCls}>
        <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
        <span>{resolvedLabel}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={baseCls}
    >
      <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
      <span>{resolvedLabel}</span>
    </button>
  );
};

export interface ModuleHeaderProps {
  title: string;
  icon: React.ReactNode;
  accent: ModuleAccentTheme;
  completedCount: number;
  totalCount?: number;
  isDarkStage?: boolean;
  rightSlot?: React.ReactNode;
}

export const ModuleHeader: React.FC<ModuleHeaderProps> = ({
  title,
  icon,
  accent,
  completedCount,
  totalCount = 12,
  isDarkStage = false,
  rightSlot,
}) => {
  const tokens = ACCENT_THEME_TOKENS[accent];

  return (
    <div className="oculux-stage-card px-3 py-2.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${tokens.iconBox}`}
        >
          {icon}
        </div>
        <h2 className="text-[14px] min-[375px]:text-[15px] sm:text-xl font-black truncate leading-tight">
          {title}
        </h2>
      </div>

      {rightSlot ? (
        rightSlot
      ) : (
        <div className="oculux-stage-subcard rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
          <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
          <span
            className={`text-xs sm:text-base font-black font-mono tabular-nums ${
              isDarkStage ? tokens.trophyTextDark : tokens.trophyTextLight
            }`}
          >
            {completedCount} / {totalCount}
          </span>
        </div>
      )}
    </div>
  );
};

export interface MissionCardProps {
  badge: string;
  title: string;
  subtitle?: string;
  topicIcon: React.ReactNode;
  stars: number;
  status?: MissionMasteryStatus | 'pendiente';
  unlocked?: boolean;
  lockLabel?: string;
  availabilityStatus?: MissionAvailabilityStatus;
  accessLockLabel?: string;
  teacherPreview?: boolean;
  activeCycle: 1 | 2 | 3;
  isDarkStage: boolean;
  accent: ModuleAccentTheme;
  progressBar?: {
    value: number;
    max: number;
    label: string;
  };
  streakDays?: number;
  customBadge?: string;
  spiralBadge?: 'repaso' | 'nuevo';
  actionLabel?: string;
  onClick: () => void;
}

export const MissionCard: React.FC<MissionCardProps> = ({
  badge,
  title,
  subtitle,
  topicIcon,
  stars,
  status = 'sin_empezar',
  unlocked = true,
  lockLabel,
  availabilityStatus,
  accessLockLabel,
  teacherPreview = false,
  activeCycle,
  isDarkStage,
  accent,
  progressBar,
  streakDays,
  customBadge,
  spiralBadge,
  actionLabel,
  onClick,
}) => {
  const { pick } = useTranslation();
  const tokens = ACCENT_THEME_TOKENS[accent];

  const accessBlocked = Boolean(availabilityStatus && availabilityStatus !== 'open');
  const isStudentAccessLocked = accessBlocked && !teacherPreview;
  const effectiveUnlocked = unlocked && !isStudentAccessLocked;

  const teacherStatusPill =
    teacherPreview && accessBlocked
      ? availabilityStatus === 'closed_manual'
        ? {
            label: pick({ es: 'Cerrada', eu: 'Itxita', ca: 'Tancada', gl: 'Pechada' }),
            cls: isDarkStage
              ? 'bg-slate-800 text-slate-300 border border-slate-600'
              : 'bg-slate-200 text-slate-700 border border-slate-300',
          }
        : availabilityStatus === 'scheduled'
        ? {
            label: pick({ es: 'Programada', eu: 'Programatua', ca: 'Programada', gl: 'Programada' }),
            cls: isDarkStage
              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
              : 'bg-sky-100 text-sky-800 border border-sky-300',
          }
        : {
            label: pick({ es: 'Finalizada', eu: 'Amaitua', ca: 'Finalitzada', gl: 'Finalizada' }),
            cls: isDarkStage
              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
              : 'bg-amber-100 text-amber-800 border border-amber-300',
          }
      : null;

  const pct = progressBar
    ? Math.max(0, Math.min(100, Math.round((progressBar.value / Math.max(1, progressBar.max)) * 100)))
    : 0;

  return (
    <button
      type="button"
      disabled={!effectiveUnlocked}
      aria-disabled={!effectiveUnlocked}
      onClick={() => effectiveUnlocked && onClick()}
      style={{ borderRadius: 'var(--stage-radius)' }}
      className={`group w-full text-left p-3.5 sm:p-4 flex flex-col justify-between gap-3 ${
        isStudentAccessLocked
          ? 'oculux-stage-subcard opacity-60 pointer-events-none cursor-not-allowed'
          : !effectiveUnlocked
          ? 'oculux-stage-subcard opacity-60 cursor-not-allowed'
          : status === 'dominada'
          ? `oculux-stage-option ${tokens.completedBorder} cursor-pointer`
          : status === 'en_progreso'
          ? `oculux-stage-option ${tokens.inProgressBorder} cursor-pointer`
          : 'oculux-stage-option cursor-pointer'
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-black tracking-wide uppercase tabular-nums shrink-0 ${
                isDarkStage ? tokens.badgeDark : tokens.badgeLight
              }`}
            >
              {badge}
            </span>
            {customBadge && (
              <span
                className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-tight whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                  color: 'var(--primary)',
                  border: '1px solid color-mix(in srgb, var(--primary) 26%, transparent)',
                }}
              >
                {customBadge}
              </span>
            )}
            {spiralBadge && (
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wide whitespace-nowrap shrink-0 border ${
                  spiralBadge === 'repaso'
                    ? isDarkStage
                      ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                      : 'bg-sky-100 text-sky-800 border-sky-300'
                    : isDarkStage
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                }`}
              >
                {spiralBadge === 'repaso'
                  ? pick({ es: 'Repaso', eu: 'Errepasoa', ca: 'Repàs', gl: 'Repaso' })
                  : pick({ es: 'Nuevo', eu: 'Berria', ca: 'Nou', gl: 'Novo' })}
              </span>
            )}
            {teacherStatusPill && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap shrink-0 ${teacherStatusPill.cls}`}
              >
                <Lock className="w-2.5 h-2.5 shrink-0" />
                <span>{teacherStatusPill.label}</span>
              </span>
            )}
            {typeof streakDays === 'number' && (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold font-mono tabular-nums text-orange-600 dark:text-orange-400 whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-500 shrink-0" />
                <span>
                  {streakDays}{' '}
                  {pick({
                    es: streakDays === 1 ? 'día' : 'días',
                    eu: 'egun',
                    ca: streakDays === 1 ? 'dia' : 'dies',
                    gl: streakDays === 1 ? 'día' : 'días',
                  })}
                </span>
              </span>
            )}
          </div>
          {topicIcon}
        </div>

        <h3
          className={`text-sm sm:text-base font-black leading-snug line-clamp-2 transition-colors ${
            isDarkStage ? tokens.titleHoverDark : tokens.titleHoverLight
          }`}
        >
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs leading-snug line-clamp-2" style={{ color: 'var(--stage-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>

      <div
        className="flex items-center justify-between gap-3 pt-2.5 border-t"
        style={{ borderColor: 'var(--stage-border-subtle)' }}
      >
        {progressBar ? (
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs font-black tabular-nums">
              <span>{progressBar.label}</span>
              <span className="font-mono text-[11px]" style={{ color: 'var(--stage-muted)' }}>
                {pct}%
              </span>
            </div>
            <div
              className={`w-full h-2.5 rounded-full overflow-hidden ${
                isDarkStage ? 'bg-slate-800' : 'bg-slate-200'
              }`}
            >
              <div
                className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-amber-400 to-emerald-500"
                style={{ width: `${Math.max(pct, 8)}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  s <= stars
                    ? 'text-amber-400 fill-amber-400'
                    : isDarkStage
                    ? 'text-slate-700'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
        )}

        {!effectiveUnlocked ? (
          <span
            className="inline-flex items-center gap-1 min-h-[36px] text-xs font-bold whitespace-nowrap"
            style={{ color: 'var(--stage-muted)' }}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            {(isStudentAccessLocked ? accessLockLabel || lockLabel : lockLabel) && (
              <span>{isStudentAccessLocked ? accessLockLabel || lockLabel : lockLabel}</span>
            )}
          </span>
        ) : (
          <ActionButton
            activeCycle={activeCycle}
            accent={accent}
            label={actionLabel}
            asSpan
          />
        )}
      </div>
    </button>
  );
};

export const InGameHelpBubble: React.FC<{
  tip?: string | null;
  cycle: 1 | 2 | 3;
  isDarkStage?: boolean;
  label?: string;
  compact?: boolean;
}> = ({ tip, cycle, isDarkStage = false, label, compact = false }) => {
  const { pick } = useTranslation();
  if (!tip || !tip.trim()) return null;

  const badgeTitle =
    label ||
    pick({
      es: 'Truco de ayuda',
      eu: 'Laguntza-trikimailua',
      ca: 'Truc d’ajuda',
      gl: 'Truco de axuda',
    });

  return (
    <div className={`flex ${compact ? 'items-center gap-2' : 'items-start gap-2.5'} shrink-0`}>
      {/* Mascota búho explorador (ciclos 1-2) o guía geométrica (ciclo 3) */}
      <div
        className={`${
          compact ? 'w-8 h-8 rounded-xl' : 'w-10 h-10 rounded-2xl'
        } flex items-center justify-center shrink-0 border ${
          isDarkStage
            ? 'bg-amber-400/15 border-amber-400/40'
            : 'bg-amber-100 border-amber-300'
        }`}
        aria-hidden="true"
      >
        {cycle <= 2 ? (
          <svg viewBox="0 0 36 36" className={compact ? 'w-5 h-5' : 'w-7 h-7'}>
            <circle cx="18" cy="19" r="11" fill="#F59E0B" />
            <polygon points="10,12 13,6 16,11" fill="#D97706" />
            <polygon points="26,12 23,6 20,11" fill="#D97706" />
            <circle cx="14" cy="18" r="3.6" fill="#FFFFFF" />
            <circle cx="22" cy="18" r="3.6" fill="#FFFFFF" />
            <circle cx="14.4" cy="18" r="1.7" fill="#0F172A" />
            <circle cx="21.6" cy="18" r="1.7" fill="#0F172A" />
            <polygon points="16.2,21 19.8,21 18,24" fill="#EA580C" />
          </svg>
        ) : (
          <svg viewBox="0 0 36 36" className={compact ? 'w-5 h-5' : 'w-6 h-6'}>
            <path
              d="M18 6 A8 8 0 0 0 13 20.5 V24 H23 V20.5 A8 8 0 0 0 18 6 Z"
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="1.5"
            />
            <rect x="14.5" y="25.5" width="7" height="3" rx="1" fill="#94A3B8" />
          </svg>
        )}
      </div>

      {/* Bocadillo de diálogo */}
      <div
        className={`relative flex-1 min-w-0 border ${
          compact
            ? 'rounded-xl px-2.5 py-1.5 text-[11px] sm:text-xs leading-tight'
            : 'rounded-2xl px-3 py-2 text-xs leading-snug'
        } ${
          isDarkStage
            ? 'bg-slate-900/90 border-amber-400/35 text-slate-200'
            : 'bg-amber-50/90 border-amber-300/80 text-slate-800'
        }`}
      >
        <span
          className={`font-black mr-1.5 ${
            isDarkStage ? 'text-amber-300' : 'text-amber-800'
          }`}
        >
          {badgeTitle}:
        </span>
        <span className="font-medium">{tip}</span>
      </div>
    </div>
  );
};
