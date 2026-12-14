import React from 'react';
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
  /** Texto matemático opcional en esquina/cinta (ej. "+10", "-5", "+2,5", "Invertir") */
  actionBadge?: string;
  /** Sobreescribe el texto del índice de esquina si es carta decimal o firmada (ej. "+2,5") */
  customCornerLabel?: string;
  /** Nota breve al pie interno de la carta o en tooltip accesible */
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
 * Iconos vectoriales limpios para cada palo de Baraja Española y Baraja Francesa.
 */
export const SuitGlyph: React.FC<{
  suit: CardSuit;
  className?: string;
  color?: string;
}> = ({ suit, className = 'w-5 h-5', color }) => {
  const strokeOrFill = color || SUIT_META[suit].colorHex;

  switch (suit) {
    case 'oros':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="20" r="16.5" fill="#FDE68A" stroke={strokeOrFill} strokeWidth="2.8" />
          <circle cx="20" cy="20" r="11.5" fill="none" stroke={strokeOrFill} strokeWidth="1.6" strokeDasharray="3 2" />
          <path
            d="M20 9.5 L22.6 16.4 L29.8 16.8 L24.2 21.3 L26.1 28.4 L20 24.4 L13.9 28.4 L15.8 21.3 L10.2 16.8 L17.4 16.4 Z"
            fill={strokeOrFill}
          />
          <circle cx="20" cy="20" r="2.8" fill="#FFFBEB" />
        </svg>
      );

    case 'copas':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path
            d="M10 7.5 H30 C30 16.5 26 22 20 23.5 C14 22 10 16.5 10 7.5 Z"
            fill={strokeOrFill}
          />
          <path d="M12.5 10.5 H27.5" stroke="#FEE2E2" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="18" y="23" width="4" height="8" rx="1" fill={strokeOrFill} />
          <path d="M12 33.5 C14 30.5 26 30.5 28 33.5 Z" fill={strokeOrFill} />
          <rect x="11" y="33.5" width="18" height="2.4" rx="1.2" fill={strokeOrFill} />
        </svg>
      );

    case 'espadas':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M20 3.5 L24 11.5 L22.8 26.5 H17.2 L16 11.5 Z" fill={strokeOrFill} />
          <path d="M20 5.5 V26" stroke="#DBEAFE" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M10.5 26.5 H29.5 C29.5 28.6 27.5 29.8 25.5 29.8 H14.5 C12.5 29.8 10.5 28.6 10.5 26.5 Z"
            fill="#1E3A8A"
          />
          <rect x="18.2" y="29.5" width="3.6" height="5.5" rx="1" fill={strokeOrFill} />
          <circle cx="20" cy="36.2" r="2.6" fill="#1E3A8A" />
        </svg>
      );

    case 'bastos':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path
            d="M17.5 6.5 C17.5 4.6 22.5 4.6 22.5 6.5 L24.5 32.5 C24.6 35 15.4 35 15.5 32.5 Z"
            fill={strokeOrFill}
          />
          <path d="M16.5 14.5 L12.5 12" stroke={strokeOrFill} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M23.5 19.5 L28 17" stroke={strokeOrFill} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16.2 25 L12 22.5" stroke={strokeOrFill} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="11.5" cy="11.4" r="2.2" fill="#4ADE80" />
          <circle cx="28.8" cy="16.5" r="2.2" fill="#4ADE80" />
        </svg>
      );

    case 'corazones':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path
            d="M20 35 C20 35 6.5 26.2 6.5 15.2 C6.5 10.3 10.3 7 14.5 7 C17.4 7 19.2 8.7 20 10.6 C20.8 8.7 22.6 7 25.5 7 C29.7 7 33.5 10.3 33.5 15.2 C33.5 26.2 20 35 20 35 Z"
            fill={strokeOrFill}
          />
        </svg>
      );

    case 'diamantes':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path d="M20 4.5 L32.5 20 L20 35.5 L7.5 20 Z" fill={strokeOrFill} />
        </svg>
      );

    case 'picas':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <path
            d="M20 5 C20 5 7 16.2 7 23.8 C7 28 10.4 30.8 14.2 30.8 C16.6 30.8 18.2 29.6 19 28.4 L16.2 35.5 H23.8 L21 28.4 C21.8 29.6 23.4 30.8 25.8 30.8 C29.6 30.8 33 28 33 23.8 C33 16.2 20 5 20 5 Z"
            fill={strokeOrFill}
          />
        </svg>
      );

    case 'treboles':
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
          <circle cx="20" cy="12.5" r="6.8" fill={strokeOrFill} />
          <circle cx="12.8" cy="22.8" r="6.6" fill={strokeOrFill} />
          <circle cx="27.2" cy="22.8" r="6.6" fill={strokeOrFill} />
          <path d="M18.4 25 L15.8 35.5 H24.2 L21.6 25 Z" fill={strokeOrFill} />
        </svg>
      );
  }
};

/**
 * Coordenadas porcentuales [x%, y%, invertido] para distribuir de 1 a 10 palos
 * exactamente como en un naipe físico real.
 */
function getPipPositions(count: number): Array<[number, number, boolean]> {
  switch (count) {
    case 1:
      return [[50, 50, false]];
    case 2:
      return [
        [50, 23, false],
        [50, 77, true],
      ];
    case 3:
      return [
        [50, 20, false],
        [50, 50, false],
        [50, 80, true],
      ];
    case 4:
      return [
        [30, 22, false],
        [70, 22, false],
        [30, 78, true],
        [70, 78, true],
      ];
    case 5:
      return [
        [30, 22, false],
        [70, 22, false],
        [50, 50, false],
        [30, 78, true],
        [70, 78, true],
      ];
    case 6:
      return [
        [30, 20, false],
        [30, 50, false],
        [30, 80, true],
        [70, 20, false],
        [70, 50, false],
        [70, 80, true],
      ];
    case 7:
      return [
        [30, 20, false],
        [30, 50, false],
        [30, 80, true],
        [70, 20, false],
        [70, 50, false],
        [70, 80, true],
        [50, 35, false],
      ];
    case 8:
      return [
        [30, 20, false],
        [30, 50, false],
        [30, 80, true],
        [70, 20, false],
        [70, 50, false],
        [70, 80, true],
        [50, 32, false],
        [50, 68, true],
      ];
    case 9:
      return [
        [30, 18, false],
        [30, 38, false],
        [30, 62, true],
        [30, 82, true],
        [70, 18, false],
        [70, 38, false],
        [70, 62, true],
        [70, 82, true],
        [50, 50, false],
      ];
    case 10:
      return [
        [30, 18, false],
        [30, 38, false],
        [30, 62, true],
        [30, 82, true],
        [70, 18, false],
        [70, 38, false],
        [70, 62, true],
        [70, 82, true],
        [50, 30, false],
        [50, 70, true],
      ];
    default:
      return [[50, 50, false]];
  }
}

/**
 * Ilustración limpia estilizada para Sota / Caballo / Rey (Española) y J / Q / K (Francesa).
 */
const CourtFigureArtwork: React.FC<{
  deckStyle: DeckStyle;
  suit: CardSuit;
  rank: CardRank;
}> = ({ deckStyle, suit, rank }) => {
  const meta = SUIT_META[suit];
  const color = meta.colorHex;
  const spanishRole = getSpanishCourtName(rank);
  const frenchRole = getFrenchCourtName(rank);
  const label =
    deckStyle === 'espanola'
      ? spanishRole === 'sota'
        ? 'Sota'
        : spanishRole === 'caballo'
        ? 'Caballo'
        : 'Rey'
      : frenchRole === 'J'
      ? 'Valet'
      : frenchRole === 'Q'
      ? 'Reina'
      : 'Rey';

  const isHorse = deckStyle === 'espanola' && spanishRole === 'caballo';
  const isKing = (deckStyle === 'espanola' && spanishRole === 'rey') || (deckStyle === 'francesa' && frenchRole === 'K');
  const isQueen = deckStyle === 'francesa' && frenchRole === 'Q';

  return (
    <div
      className="w-[74%] h-[72%] rounded-lg border flex flex-col items-center justify-between py-1.5 px-1 relative overflow-hidden"
      style={{
        borderColor: `${color}55`,
        background: `linear-gradient(160deg, ${meta.accentBg} 0%, rgba(255,253,249,0.92) 55%, ${meta.accentBg} 100%)`,
      }}
    >
      {/* Pequeño emblema superior */}
      <div className="w-full flex items-center justify-between px-1 opacity-75">
        <SuitGlyph suit={suit} className="w-3 h-3" />
        <SuitGlyph suit={suit} className="w-3 h-3" />
      </div>

      {/* Silueta geométrica limpia de la figura */}
      <svg viewBox="0 0 80 72" className="w-[82%] h-[58%]" aria-hidden="true">
        {isHorse ? (
          /* Caballo estilizado */
          <g>
            <path
              d="M24 58 C24 44 27 33 34 25 L27 16 L36 18 L42 10 L46 18 C55 21 60 28 58 37 C56 42 50 42 46 39 C44 45 48 51 52 58 Z"
              fill={color}
              opacity="0.9"
            />
            <circle cx="47" cy="24" r="2.2" fill="#FFFDF9" />
            <path d="M25 58 H55" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : isKing ? (
          /* Rey: Corona real y manto */
          <g>
            <path d="M22 28 L25 14 L34 21 L40 11 L46 21 L55 14 L58 28 Z" fill="#F59E0B" stroke={color} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="40" cy="38" r="10" fill="#FDE68A" stroke={color} strokeWidth="2" />
            <path d="M22 60 C23 49 31 46 40 46 C49 46 57 49 58 60 Z" fill={color} />
            <path d="M32 60 L40 50 L48 60" fill="none" stroke="#FDE68A" strokeWidth="2" />
          </g>
        ) : isQueen ? (
          /* Reina: Diadema floral */
          <g>
            <path d="M26 28 C28 19 34 14 40 13 C46 14 52 19 54 28 Z" fill="#FBBF24" stroke={color} strokeWidth="2" />
            <circle cx="40" cy="13" r="3" fill={color} />
            <circle cx="40" cy="38" r="9.5" fill="#FEF3C7" stroke={color} strokeWidth="2" />
            <path d="M23 60 C25 49 32 46 40 46 C48 46 55 49 57 60 Z" fill={color} />
            <circle cx="40" cy="54" r="3" fill="#FFFDF9" />
          </g>
        ) : (
          /* Sota / Valet: Gorro emplumado y blasón */
          <g>
            <path d="M25 27 C27 17 38 14 52 17 L56 12 C51 22 46 26 25 27 Z" fill={color} />
            <circle cx="40" cy="37" r="9.5" fill="#FEF3C7" stroke={color} strokeWidth="2" />
            <path d="M24 60 C25 50 32 47 40 47 C48 47 55 50 56 60 Z" fill={color} opacity="0.92" />
            <path d="M35 47 L40 56 L45 47" fill="#FDE68A" />
          </g>
        )}
      </svg>

      <span
        className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider leading-none"
        style={{ color }}
      >
        {label}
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

        {/* Marco interior */}
        <div className="absolute inset-[6px] rounded-[6px] border border-amber-300/45 pointer-events-none" />

        {/* Emblema central Universo Oculux */}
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
  const cornerText = customCornerLabel || formatRankCorner(effectiveRank, deckStyle);

  const numericCount =
    typeof effectiveRank === 'number' && effectiveRank >= 1 && effectiveRank <= 10
      ? effectiveRank
      : effectiveRank === 'A'
      ? 1
      : null;

  const isCourt =
    (deckStyle === 'espanola' && getSpanishCourtName(effectiveRank) !== null) ||
    (deckStyle === 'francesa' && getFrenchCourtName(effectiveRank) !== null);

  const isInteractive = Boolean(onClick) && !disabled;
  const isCompactBack = size === 'xs';

  const outerStyle: React.CSSProperties = {
    animationDelay: dealDelayMs ? `${dealDelayMs}ms` : undefined,
    transform: fanAngleDeg ? `rotate(${fanAngleDeg}deg)` : undefined,
  };

  const innerContent = (
    <div className={`oculux-card-inner ${faceDown ? 'is-flipped' : ''}`}>
      {/* ANVERSO DEL NAIPE */}
      <div
        className={`oculux-card-face rounded-[10px] sm:rounded-[14px] bg-[#FFFDF9] border text-slate-900 overflow-hidden flex flex-col justify-between p-1 sm:p-2 transition-shadow ${
          selected
            ? 'border-amber-400 ring-2 sm:ring-4 ring-amber-400/80 shadow-[0_14px_28px_rgba(251,191,36,0.42)]'
            : 'border-slate-300/95 shadow-[0_6px_16px_rgba(0,0,0,0.32),0_1px_3px_rgba(0,0,0,0.2)]'
        }`}
      >
        {/* Marco fino interior */}
        <div
          className="absolute inset-[2.5px] sm:inset-[4px] rounded-[7px] sm:rounded-[9px] pointer-events-none border"
          style={{ borderColor: `${meta.colorHex}26` }}
        />

        {/* Esquina superior izquierda */}
        <div className="relative z-10 flex flex-col items-center self-start leading-none min-w-[14px] sm:min-w-[18px]">
          <span
            className={`font-black font-mono tabular-nums tracking-tight ${
              size === 'xs'
                ? 'text-[9px] sm:text-[10px]'
                : size === 'sm'
                ? 'text-[10px] sm:text-sm'
                : size === 'lg'
                ? 'text-xs sm:text-lg'
                : 'text-[11px] sm:text-base'
            }`}
            style={{ color: meta.colorHex }}
          >
            {cornerText}
          </span>
          <SuitGlyph
            suit={effectiveSuit}
            className={
              size === 'xs'
                ? 'w-2 h-2 sm:w-2.5 sm:h-2.5'
                : size === 'sm'
                ? 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5'
                : size === 'lg'
                ? 'w-3 h-3 sm:w-[18px] sm:h-[18px]'
                : 'w-2.5 h-2.5 sm:w-4 sm:h-4'
            }
          />
        </div>

        {/* Centro: Distribución real de palos o figura */}
        <div className="relative z-10 flex-1 w-full flex items-center justify-center my-0.5">
          {customCornerLabel && !numericCount && !isCourt ? (
            <div className="flex flex-col items-center justify-center gap-0.5 sm:gap-1 px-0.5">
              <SuitGlyph
                suit={effectiveSuit}
                className={size === 'lg' ? 'w-6 h-6 sm:w-11 sm:h-11' : 'w-5 h-5 sm:w-8 sm:h-8'}
              />
              <span
                className="font-black font-mono tabular-nums text-xs sm:text-xl leading-none"
                style={{ color: meta.colorHex }}
              >
                {customCornerLabel}
              </span>
            </div>
          ) : isCourt ? (
            <CourtFigureArtwork deckStyle={deckStyle} suit={effectiveSuit} rank={effectiveRank} />
          ) : numericCount === 1 ? (
            <SuitGlyph
              suit={effectiveSuit}
              className={
                size === 'lg'
                  ? 'w-8 h-8 sm:w-14 sm:h-14'
                  : size === 'sm'
                  ? 'w-5 h-5 sm:w-8 sm:h-8'
                  : 'w-6 h-6 sm:w-11 sm:h-11'
              }
            />
          ) : numericCount ? (
            <div className="relative w-[78%] h-[90%]">
              {getPipPositions(numericCount).map(([x, y, inverted], idx) => (
                <div
                  key={idx}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: `translate(-50%, -50%) ${inverted ? 'rotate(180deg)' : ''}`,
                  }}
                >
                  <SuitGlyph
                    suit={effectiveSuit}
                    className={
                      size === 'lg'
                        ? numericCount >= 7
                          ? 'w-2.5 h-2.5 sm:w-4 sm:h-4'
                          : 'w-3 h-3 sm:w-5 sm:h-5'
                        : size === 'sm'
                        ? 'w-2 h-2 sm:w-3 sm:h-3'
                        : numericCount >= 7
                        ? 'w-2 h-2 sm:w-3.5 sm:h-3.5'
                        : 'w-2.5 h-2.5 sm:w-4 sm:h-4'
                    }
                  />
                </div>
              ))}
            </div>
          ) : null}

          {/* Cinta limpia de acción matemática si aplica (+10, -10, -5, Invertir, Pasar) */}
          {actionBadge && (
            <div
              className="absolute inset-x-0.5 sm:inset-x-1 top-1/2 -translate-y-1/2 rounded py-0.5 px-0.5 sm:px-1 text-center shadow-sm border border-white/80"
              style={{ backgroundColor: meta.colorHex }}
            >
              <span className="text-[8px] sm:text-[11px] font-black font-mono tracking-tight text-white block leading-tight truncate">
                {actionBadge}
              </span>
            </div>
          )}
        </div>

        {/* Esquina inferior derecha rotada 180° */}
        <div className="relative z-10 flex flex-col items-center self-end leading-none rotate-180 min-w-[14px] sm:min-w-[18px]">
          <span
            className={`font-black font-mono tabular-nums tracking-tight ${
              size === 'xs'
                ? 'text-[9px] sm:text-[10px]'
                : size === 'sm'
                ? 'text-[10px] sm:text-sm'
                : size === 'lg'
                ? 'text-xs sm:text-lg'
                : 'text-[11px] sm:text-base'
            }`}
            style={{ color: meta.colorHex }}
          >
            {cornerText}
          </span>
          <SuitGlyph
            suit={effectiveSuit}
            className={
              size === 'xs'
                ? 'w-2 h-2 sm:w-2.5 sm:h-2.5'
                : size === 'sm'
                ? 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5'
                : size === 'lg'
                ? 'w-3 h-3 sm:w-[18px] sm:h-[18px]'
                : 'w-2.5 h-2.5 sm:w-4 sm:h-4'
            }
          />
        </div>

        {/* Etiqueta inferior sutil (ej. resultado en pozo) */}
        {subLabel && (
          <div className="relative z-10 mt-0.5 text-center border-t border-slate-200/80 pt-0.5">
            <span className="text-[8px] sm:text-[10px] font-extrabold font-mono tabular-nums text-slate-600 block truncate">
              {subLabel}
            </span>
          </div>
        )}

        {/* Aviso no solo por color si excede límite */}
        {warningLabel && (
          <div className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 z-20 rounded bg-rose-700 text-white px-1 py-0.5 text-[7px] sm:text-[9px] font-black leading-none shadow">
            {warningLabel}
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
