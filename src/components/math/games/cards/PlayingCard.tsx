import React from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpDown,
  Ban,
  Crown,
  Equal,
  Feather,
  Shield,
} from 'lucide-react';
import {
  type CardRank,
  type CardSuit,
  type DeckStyle,
  SUIT_META,
  formatRankCorner,
  getFrenchCourtName,
  getSpanishCourtName,
  resolveRankForDeck,
  resolveSuitForDeck,
} from './cardTypes';

export interface PlayingCardProps {
  deckStyle?: DeckStyle;
  suit: CardSuit;
  rank: CardRank;
  /** Si se muestra boca abajo con el reverso geométrico Universo Oculux */
  faceDown?: boolean;
  /** Texto matemático opcional de acción (ej. "+10", "-10", "Invertir", "Pasar", "= 99") */
  actionBadge?: string;
  /** Sobreescribe el texto del índice de esquina si es carta decimal o firmada (ej. "+2,5") */
  customCornerLabel?: string;
  /** Nota breve en el pie inferior fijo de la carta (ej. "→ 42", "+8") */
  subLabel?: string;
  /** Tamaño responsivo adaptado al ciclo o zona de la mesa */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Estado interactivo */
  selected?: boolean;
  disabled?: boolean;
  dimmed?: boolean;
  /** Muestra un indicador de alerta no solo por color (ej. "Se pasa") */
  warningLabel?: string;
  /** Animación de reparto desde mazo */
  dealDelayMs?: number;
  /** Rotación sutil para efecto abanico */
  fanAngleDeg?: number;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Iconos SVG minimalistas y geométricos para los 4 palos (fáciles de contar y sin detalles finos).
 */
export const SuitGlyph: React.FC<{
  suit: CardSuit;
  className?: string;
  color?: string;
}> = ({ suit, className = 'w-5 h-5', color }) => {
  const fill = color || SUIT_META[suit].colorHex;

  switch (suit) {
    case 'oros':
      // Moneda / sol circular geométrico
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#FDE68A" stroke={fill} strokeWidth="2.8" />
          <circle cx="16" cy="16" r="5.5" fill={fill} />
        </svg>
      );

    case 'copas':
      // Copa minimalista geométrica
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M8 6 H24 V14 C24 19 20.5 22 16 22 C11.5 22 8 19 8 14 Z" fill={fill} />
          <rect x="14.2" y="21.5" width="3.6" height="5" fill={fill} />
          <rect x="9.5" y="25.5" width="13" height="2.8" rx="1.4" fill={fill} />
        </svg>
      );

    case 'espadas':
      // Espada vertical geométrica simple
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 3 L20.5 9.5 L19 21 H13 L11.5 9.5 Z" fill={fill} />
          <rect x="8.5" y="20.5" width="15" height="3.2" rx="1.6" fill={fill} />
          <rect x="14.2" y="23.2" width="3.6" height="5.3" rx="1.4" fill={fill} />
        </svg>
      );

    case 'bastos':
      // Hoja estilizada limpia en verde esmeralda
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M16 4 C23 8 25.5 14.5 23.5 20.5 C21.8 25 18 27 16 27 C14 27 10.2 25 8.5 20.5 C6.5 14.5 9 8 16 4 Z"
            fill={fill}
          />
          <rect x="14.8" y="13" width="2.4" height="15.5" rx="1.2" fill="#ECFDF5" />
        </svg>
      );

    case 'corazones':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M16 27 C16 27 5 20 5 12 C5 8.2 8 5.5 11.4 5.5 C13.5 5.5 15.2 6.7 16 8.3 C16.8 6.7 18.5 5.5 20.6 5.5 C24 5.5 27 8.2 27 12 C27 20 16 27 16 27 Z"
            fill={fill}
          />
        </svg>
      );

    case 'diamantes':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 3.5 L26.5 16 L16 28.5 L5.5 16 Z" fill={fill} />
        </svg>
      );

    case 'picas':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M16 4 C16 4 5.5 13 5.5 19.2 C5.5 22.6 8.2 25 11.3 25 C13 25 14.3 24.2 15 23.2 L13 28.5 H19 L17 23.2 C17.7 24.2 19 25 20.7 25 C23.8 25 26.5 22.6 26.5 19.2 C26.5 13 16 4 16 4 Z"
            fill={fill}
          />
        </svg>
      );

    case 'treboles':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="10" r="5.5" fill={fill} />
          <circle cx="10.2" cy="18.2" r="5.2" fill={fill} />
          <circle cx="21.8" cy="18.2" r="5.2" fill={fill} />
          <path d="M14.7 20 L12.7 28.5 H19.3 L17.3 20 Z" fill={fill} />
        </svg>
      );
  }
};

/**
 * Cuadrícula simétrica flex/grid para cartas del 1 al 9 (cero position: absolute).
 */
const PipGrid: React.FC<{
  suit: CardSuit;
  count: number;
  size: NonNullable<PlayingCardProps['size']>;
}> = ({ suit, count, size }) => {
  const iconCls =
    size === 'lg'
      ? count >= 8
        ? 'w-3 h-3 sm:w-5 sm:h-5 md:w-6 md:h-6'
        : count >= 5
        ? 'w-3.5 h-3.5 sm:w-5.5 sm:h-5.5 md:w-6.5 md:h-6.5'
        : 'w-4.5 h-4.5 sm:w-7 sm:h-7 md:w-8 md:h-8'
      : size === 'sm'
      ? count >= 8
        ? 'w-2 h-2 sm:w-3.5 sm:h-3.5'
        : 'w-2.5 h-2.5 sm:w-4 sm:h-4'
      : size === 'xs'
      ? 'w-1.5 h-1.5 sm:w-2.5 sm:h-2.5'
      : count >= 8
      ? 'w-2.5 h-2.5 sm:w-4 sm:h-4 md:w-5 md:h-5'
      : count >= 5
      ? 'w-3 h-3 sm:w-4.5 sm:h-4.5 md:w-5.5 md:h-5.5'
      : 'w-3.5 h-3.5 sm:w-6 sm:h-6 md:w-7 md:h-7';

  if (count === 1) {
    const singleCls =
      size === 'lg'
        ? 'w-9 h-9 sm:w-14 sm:h-14 md:w-16 md:h-16'
        : size === 'sm'
        ? 'w-5 h-5 sm:w-9 sm:h-9'
        : size === 'xs'
        ? 'w-4 h-4 sm:w-6 sm:h-6'
        : 'w-7 h-7 sm:w-12 sm:h-12';
    return (
      <div className="flex items-center justify-center w-full h-full">
        <SuitGlyph suit={suit} className={singleCls} />
      </div>
    );
  }

  if (count === 2 || count === 3) {
    return (
      <div className="grid grid-cols-1 gap-1 sm:gap-2 place-items-center justify-items-center">
        {Array.from({ length: count }).map((_, i) => (
          <SuitGlyph key={i} suit={suit} className={iconCls} />
        ))}
      </div>
    );
  }

  if (count === 5) {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 sm:gap-1.5">
        <div className="grid grid-cols-2 gap-1 sm:gap-2 place-items-center">
          <SuitGlyph suit={suit} className={iconCls} />
          <SuitGlyph suit={suit} className={iconCls} />
        </div>
        <div className="flex justify-center">
          <SuitGlyph suit={suit} className={iconCls} />
        </div>
        <div className="grid grid-cols-2 gap-1 sm:gap-2 place-items-center">
          <SuitGlyph suit={suit} className={iconCls} />
          <SuitGlyph suit={suit} className={iconCls} />
        </div>
      </div>
    );
  }

  if (count === 7) {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 sm:gap-1.5">
        <div className="grid grid-cols-2 gap-1 sm:gap-2 place-items-center">
          <SuitGlyph suit={suit} className={iconCls} />
          <SuitGlyph suit={suit} className={iconCls} />
        </div>
        <div className="grid grid-cols-3 gap-0.5 sm:gap-1.5 place-items-center">
          <SuitGlyph suit={suit} className={iconCls} />
          <SuitGlyph suit={suit} className={iconCls} />
          <SuitGlyph suit={suit} className={iconCls} />
        </div>
        <div className="grid grid-cols-2 gap-1 sm:gap-2 place-items-center">
          <SuitGlyph suit={suit} className={iconCls} />
          <SuitGlyph suit={suit} className={iconCls} />
        </div>
      </div>
    );
  }

  // 4, 6, 8 -> grid-cols-2 simétrico | 9, 10 -> grid-cols-3 simétrico
  const colsCls = count >= 9 ? 'grid-cols-3 gap-0.5 sm:gap-1.5' : 'grid-cols-2 gap-1 sm:gap-2';

  return (
    <div className={`grid ${colsCls} place-items-center justify-items-center`}>
      {Array.from({ length: count }).map((_, i) => (
        <SuitGlyph key={i} suit={suit} className={iconCls} />
      ))}
    </div>
  );
};

interface ActionTheme {
  bg: string;
  border: string;
  text: string;
  icon: 'up' | 'down' | 'updown' | 'leftright' | 'ban' | 'equal' | 'crown' | 'shield' | 'feather';
}

function getActionTheme(
  label: string,
  suit: CardSuit,
  courtRole: 'sota' | 'caballo' | 'rey' | 'J' | 'Q' | 'K' | null
): ActionTheme {
  const normalized = label.toLowerCase();
  if (normalized.includes('invert') || normalized.includes('alderantz')) {
    return {
      bg: '#EEF2FF',
      border: '#818CF8',
      text: '#3730A3',
      icon: 'leftright',
    };
  }
  if (normalized.includes('pasar') || normalized.includes('passar') || normalized.includes('pasatu')) {
    return {
      bg: '#F8FAFC',
      border: '#94A3B8',
      text: '#334155',
      icon: 'ban',
    };
  }
  if (label.includes('±')) {
    return {
      bg: '#FEF3C7',
      border: '#F59E0B',
      text: '#92400E',
      icon: 'updown',
    };
  }
  if (label.includes('=')) {
    return {
      bg: '#FEF3C7',
      border: '#F59E0B',
      text: '#B45309',
      icon: 'equal',
    };
  }
  if (label.startsWith('+') && label.trim().length > 0) {
    return {
      bg: '#ECFDF5',
      border: '#34D399',
      text: '#047857',
      icon: 'up',
    };
  }
  if (label.startsWith('-') || label.startsWith('−')) {
    return {
      bg: '#FFF1F2',
      border: '#FB7185',
      text: '#BE123C',
      icon: 'down',
    };
  }

  const meta = SUIT_META[suit];
  if (courtRole === 'rey' || courtRole === 'K') {
    return { bg: meta.softBg, border: meta.softBorder, text: meta.colorHex, icon: 'crown' };
  }
  if (courtRole === 'caballo' || courtRole === 'Q') {
    return { bg: meta.softBg, border: meta.softBorder, text: meta.colorHex, icon: 'shield' };
  }
  return { bg: meta.softBg, border: meta.softBorder, text: meta.colorHex, icon: 'feather' };
}

/**
 * Emblema central limpio para figuras (R / C / S o K / Q / J) y cartas de acción (+10, -10, Invertir, Pasar).
 */
const SpecialCenterCard: React.FC<{
  suit: CardSuit;
  deckStyle: DeckStyle;
  rank: CardRank;
  displayLabel: string;
  size: NonNullable<PlayingCardProps['size']>;
}> = ({ suit, deckStyle, rank, displayLabel, size }) => {
  const spanishRole = deckStyle === 'espanola' ? getSpanishCourtName(rank) : null;
  const frenchRole = deckStyle === 'francesa' ? getFrenchCourtName(rank) : null;
  const courtRole = spanishRole || frenchRole;
  const theme = getActionTheme(displayLabel, suit, courtRole);

  const iconCls =
    size === 'lg'
      ? 'w-5 h-5 sm:w-8 sm:h-8'
      : size === 'sm'
      ? 'w-3.5 h-3.5 sm:w-5 sm:h-5'
      : size === 'xs'
      ? 'w-3 h-3 sm:w-4 sm:h-4'
      : 'w-4 h-4 sm:w-7 sm:h-7';

  const labelCls =
    size === 'lg'
      ? 'text-[10px] sm:text-base'
      : size === 'sm'
      ? 'text-[8px] sm:text-xs'
      : size === 'xs'
      ? 'text-[7px] sm:text-[9px]'
      : 'text-[9px] sm:text-sm';

  const renderIcon = () => {
    switch (theme.icon) {
      case 'crown':
        return <Crown className={iconCls} strokeWidth={2.2} />;
      case 'shield':
        return <Shield className={iconCls} strokeWidth={2.2} />;
      case 'feather':
        return <Feather className={iconCls} strokeWidth={2.2} />;
      case 'leftright':
        return <ArrowLeftRight className={iconCls} strokeWidth={2.4} />;
      case 'updown':
        return <ArrowUpDown className={iconCls} strokeWidth={2.4} />;
      case 'up':
        return <ArrowUp className={iconCls} strokeWidth={2.6} />;
      case 'down':
        return <ArrowDown className={iconCls} strokeWidth={2.6} />;
      case 'ban':
        return <Ban className={iconCls} strokeWidth={2.4} />;
      case 'equal':
        return <Equal className={iconCls} strokeWidth={2.8} />;
    }
  };

  return (
    <div
      className="w-full max-w-[92%] rounded-lg sm:rounded-xl border-2 px-1 py-1.5 sm:px-1.5 sm:py-2.5 flex flex-col items-center justify-center gap-0.5 sm:gap-1.5 text-center"
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
        color: theme.text,
      }}
    >
      <div className="flex items-center justify-center">{renderIcon()}</div>
      <span
        className={`font-black font-mono tabular-nums leading-none tracking-tight max-w-full truncate ${labelCls}`}
      >
        {displayLabel}
      </span>
    </div>
  );
};

/**
 * Reverso clásico con entramado geométrico y emblema Universo Oculux.
 */
const CardBackArtwork: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const uid = React.useId().replace(/:/g, '');
  const patternId = `oculux_lattice_${uid}`;
  return (
    <div className="w-full h-full rounded-[inherit] bg-[#FFFDF9] p-[5%] select-none">
      <div className="w-full h-full rounded-[9px] bg-gradient-to-br from-[#0F274A] via-[#173566] to-[#0B1D39] border-2 border-amber-400/75 relative overflow-hidden flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full opacity-35" aria-hidden="true">
          <defs>
            <pattern id={patternId} width="14" height="14" patternUnits="userSpaceOnUse">
              <path d="M7 0 L14 7 L7 14 L0 7 Z" fill="none" stroke="#60A5FA" strokeWidth="0.9" />
              <circle cx="7" cy="7" r="1.1" fill="#FBBF24" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>

        <div className="absolute inset-[6px] rounded-[6px] border border-amber-300/45 pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center justify-center gap-0.5 text-center px-1">
          <div
            className={`rounded-full bg-[#0A1933]/90 border border-amber-300/80 flex items-center justify-center shadow-md ${
              compact ? 'w-7 h-7' : 'w-10 h-10 sm:w-11 sm:h-11'
            }`}
          >
            <svg viewBox="0 0 36 36" className="w-[78%] h-[78%]" aria-hidden="true">
              <path
                d="M18 3 L21.2 13.8 L32 18 L21.2 22.2 L18 33 L14.8 22.2 L4 18 L14.8 13.8 Z"
                fill="#FBBF24"
              />
              <circle cx="18" cy="18" r="5" fill="#0F274A" stroke="#38BDF8" strokeWidth="1.6" />
              <circle cx="18" cy="18" r="2" fill="#38BDF8" />
            </svg>
          </div>
          {!compact && (
            <span className="text-[7px] sm:text-[8px] font-black tracking-[0.18em] text-amber-200 uppercase leading-none mt-0.5">
              OCULUX
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const SIZE_CLASSES: Record<NonNullable<PlayingCardProps['size']>, string> = {
  xs: 'w-9 sm:w-14',
  sm: 'w-[52px] sm:w-20 md:w-24',
  md: 'w-[58px] sm:w-[96px] md:w-[112px]',
  lg: 'w-[70px] sm:w-[116px] md:w-[136px]',
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  deckStyle = 'espanola',
  suit,
  rank,
  faceDown = false,
  actionBadge,
  customCornerLabel,
  subLabel,
  size = 'md',
  selected = false,
  disabled = false,
  dimmed = false,
  warningLabel,
  dealDelayMs = 0,
  fanAngleDeg = 0,
  onClick,
  ariaLabel,
  className = '',
}) => {
  const effectiveSuit = resolveSuitForDeck(suit, deckStyle);
  const effectiveRank = resolveRankForDeck(rank, deckStyle);
  const meta = SUIT_META[effectiveSuit];

  const spanishCourt = deckStyle === 'espanola' ? getSpanishCourtName(effectiveRank) : null;
  const frenchCourt = deckStyle === 'francesa' ? getFrenchCourtName(effectiveRank) : null;
  const isCourt = spanishCourt !== null || frenchCourt !== null;

  const cornerText = customCornerLabel || formatRankCorner(effectiveRank, deckStyle);

  const numericCount =
    typeof effectiveRank === 'number' && effectiveRank >= 1 && effectiveRank <= 9
      ? effectiveRank
      : effectiveRank === 'A'
      ? 1
      : null;

  const courtBadgeLabel =
    spanishCourt === 'rey'
      ? 'R'
      : spanishCourt === 'caballo'
      ? 'C'
      : spanishCourt === 'sota'
      ? 'S'
      : frenchCourt || String(effectiveRank);

  const isSpecial = Boolean(actionBadge) || isCourt || Boolean(customCornerLabel && !numericCount);
  const specialDisplayLabel = actionBadge || (customCornerLabel && !numericCount ? customCornerLabel : courtBadgeLabel);

  const footerText = subLabel || actionBadge;
  const isInteractive = Boolean(onClick) && !disabled;
  const isCompactBack = size === 'xs';

  const outerStyle: React.CSSProperties = {
    animationDelay: dealDelayMs ? `${dealDelayMs}ms` : undefined,
    transform: fanAngleDeg ? `rotate(${fanAngleDeg}deg)` : undefined,
  };

  const cornerTextCls =
    size === 'xs'
      ? 'text-[8px] sm:text-[10px]'
      : size === 'sm'
      ? 'text-[9px] sm:text-xs'
      : size === 'lg'
      ? 'text-[11px] sm:text-base'
      : 'text-[10px] sm:text-sm';

  const cornerIconCls =
    size === 'xs'
      ? 'w-2 h-2 sm:w-2.5 sm:h-2.5'
      : size === 'sm'
      ? 'w-2 h-2 sm:w-3 sm:h-3'
      : size === 'lg'
      ? 'w-2.5 h-2.5 sm:w-4 sm:h-4'
      : 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5';

  const innerContent = (
    <div className={`oculux-card-inner ${faceDown ? 'is-flipped' : ''}`}>
      {/* ANVERSO MODERNO */}
      <div
        className={`oculux-card-face rounded-[10px] sm:rounded-[14px] bg-white border-2 text-slate-900 overflow-hidden flex flex-col transition-shadow ${
          selected
            ? 'border-amber-400 ring-2 sm:ring-4 ring-amber-400/75 shadow-[0_12px_24px_rgba(251,191,36,0.38)]'
            : 'shadow-[0_6px_14px_rgba(0,0,0,0.26),0_1px_2px_rgba(0,0,0,0.16)]'
        }`}
        style={{
          borderColor: selected ? undefined : isSpecial ? meta.softBorder : '#CBD5E1',
        }}
      >
        {/* Cuerpo principal con esquinas despejadas */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center px-1.5 sm:px-2.5 pt-4 sm:pt-7 pb-4 sm:pb-7">
          {/* Esquina superior izquierda */}
          <div className="absolute top-1 left-1.5 sm:top-2 sm:left-2.5 flex flex-col items-center leading-none gap-0.5 pointer-events-none">
            <span
              className={`font-black font-mono tabular-nums tracking-tight ${cornerTextCls}`}
              style={{ color: meta.colorHex }}
            >
              {cornerText}
            </span>
            <SuitGlyph suit={effectiveSuit} className={cornerIconCls} />
          </div>

          {/* Aviso de seguridad si excede el límite */}
          {warningLabel && (
            <div className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 z-20 rounded bg-rose-700 text-white px-1 py-0.5 text-[7px] sm:text-[9px] font-black leading-none shadow">
              {warningLabel}
            </div>
          )}

          {/* Centro: Emblema de acción / figura o cuadrícula simétrica de palos */}
          {isSpecial ? (
            <SpecialCenterCard
              suit={effectiveSuit}
              deckStyle={deckStyle}
              rank={effectiveRank}
              displayLabel={specialDisplayLabel}
              size={size}
            />
          ) : numericCount ? (
            <PipGrid suit={effectiveSuit} count={numericCount} size={size} />
          ) : null}

          {/* Esquina inferior derecha rotada 180° */}
          <div className="absolute bottom-1 right-1.5 sm:bottom-2 sm:right-2.5 flex flex-col items-center leading-none gap-0.5 rotate-180 pointer-events-none">
            <span
              className={`font-black font-mono tabular-nums tracking-tight ${cornerTextCls}`}
              style={{ color: meta.colorHex }}
            >
              {cornerText}
            </span>
            <SuitGlyph suit={effectiveSuit} className={cornerIconCls} />
          </div>
        </div>

        {/* Pie inferior fijo con el valor operativo */}
        {footerText && (
          <div className="shrink-0 border-t border-slate-200 bg-slate-50/95 px-1 py-0.5 sm:py-1 text-center">
            <span
              className="text-[8px] sm:text-[10px] font-extrabold font-mono tabular-nums block truncate leading-tight"
              style={{ color: subLabel ? '#334155' : meta.colorHex }}
            >
              {footerText}
            </span>
          </div>
        )}
      </div>

      {/* REVERSO DEL NAIPE (Universo Oculux) */}
      <div className="oculux-card-back rounded-[10px] sm:rounded-[14px] border border-slate-300 shadow-[0_6px_16px_rgba(0,0,0,0.34)] overflow-hidden">
        <CardBackArtwork compact={isCompactBack} />
      </div>
    </div>
  );

  const sharedClasses = `oculux-card-perspective aspect-[5/7] shrink-0 select-none oculux-card-deal ${
    SIZE_CLASSES[size]
  } ${dimmed ? 'opacity-65' : ''} ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label={ariaLabel || `${cornerText} de ${meta.labelEs}`}
        style={outerStyle}
        className={`${sharedClasses} text-left transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 rounded-[14px] ${
          isInteractive
            ? 'cursor-pointer hover:-translate-y-2.5 active:translate-y-0'
            : 'cursor-not-allowed opacity-55'
        } ${selected ? '-translate-y-3' : ''}`}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <div
      style={outerStyle}
      aria-label={ariaLabel || (faceDown ? 'Carta boca abajo' : `${cornerText} de ${meta.labelEs}`)}
      className={sharedClasses}
    >
      {innerContent}
    </div>
  );
};
