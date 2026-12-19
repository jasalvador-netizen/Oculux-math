export type DeckStyle = 'espanola' | 'francesa';

export type SpanishSuit = 'oros' | 'copas' | 'espadas' | 'bastos';
export type FrenchSuit = 'corazones' | 'diamantes' | 'picas' | 'treboles';
export type CardSuit = SpanishSuit | FrenchSuit;

export type CardRank =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 'A'
  | 'J'
  | 'Q'
  | 'K';

export const SPANISH_SUITS: SpanishSuit[] = ['oros', 'copas', 'espadas', 'bastos'];
export const FRENCH_SUITS: FrenchSuit[] = ['corazones', 'diamantes', 'picas', 'treboles'];

export interface SuitMeta {
  id: CardSuit;
  labelEs: string;
  colorHex: string;
  accentBg: string;
  softBg: string;
  softBorder: string;
  isRed: boolean;
}

export const SUIT_META: Record<CardSuit, SuitMeta> = {
  oros: {
    id: 'oros',
    labelEs: 'Oros',
    colorHex: '#D97706',
    accentBg: 'rgba(217, 119, 6, 0.10)',
    softBg: '#FFFBEB',
    softBorder: '#FCD34D',
    isRed: true,
  },
  copas: {
    id: 'copas',
    labelEs: 'Copas',
    colorHex: '#E11D48',
    accentBg: 'rgba(225, 29, 72, 0.09)',
    softBg: '#FFF1F2',
    softBorder: '#FDA4AF',
    isRed: true,
  },
  espadas: {
    id: 'espadas',
    labelEs: 'Espadas',
    colorHex: '#1D4ED8',
    accentBg: 'rgba(29, 78, 216, 0.09)',
    softBg: '#EFF6FF',
    softBorder: '#93C5FD',
    isRed: false,
  },
  bastos: {
    id: 'bastos',
    labelEs: 'Bastos',
    colorHex: '#059669',
    accentBg: 'rgba(5, 150, 105, 0.09)',
    softBg: '#ECFDF5',
    softBorder: '#6EE7B7',
    isRed: false,
  },
  corazones: {
    id: 'corazones',
    labelEs: 'Corazones',
    colorHex: '#E11D48',
    accentBg: 'rgba(225, 29, 72, 0.09)',
    softBg: '#FFF1F2',
    softBorder: '#FDA4AF',
    isRed: true,
  },
  diamantes: {
    id: 'diamantes',
    labelEs: 'Diamantes',
    colorHex: '#E11D48',
    accentBg: 'rgba(225, 29, 72, 0.09)',
    softBg: '#FFF1F2',
    softBorder: '#FDA4AF',
    isRed: true,
  },
  picas: {
    id: 'picas',
    labelEs: 'Picas',
    colorHex: '#1E293B',
    accentBg: 'rgba(30, 41, 59, 0.08)',
    softBg: '#F1F5F9',
    softBorder: '#94A3B8',
    isRed: false,
  },
  treboles: {
    id: 'treboles',
    labelEs: 'Tréboles',
    colorHex: '#1E293B',
    accentBg: 'rgba(30, 41, 59, 0.08)',
    softBg: '#F1F5F9',
    softBorder: '#94A3B8',
    isRed: false,
  },
};

/**
 * Mapea un palo entre baraja española y francesa de forma coherente
 * (Oros/Copas <-> Corazones/Diamantes; Espadas/Bastos <-> Picas/Tréboles).
 */
export function resolveSuitForDeck(suit: CardSuit, deckStyle: DeckStyle): CardSuit {
  if (deckStyle === 'espanola') {
    if (suit === 'oros' || suit === 'copas' || suit === 'espadas' || suit === 'bastos') return suit;
    if (suit === 'corazones') return 'copas';
    if (suit === 'diamantes') return 'oros';
    if (suit === 'picas') return 'espadas';
    return 'bastos';
  }
  if (suit === 'corazones' || suit === 'diamantes' || suit === 'picas' || suit === 'treboles') {
    return suit;
  }
  if (suit === 'copas') return 'corazones';
  if (suit === 'oros') return 'diamantes';
  if (suit === 'espadas') return 'picas';
  return 'treboles';
}

export function resolveRankForDeck(rank: CardRank, deckStyle: DeckStyle): CardRank {
  if (deckStyle === 'espanola') {
    if (rank === 'A') return 1;
    if (rank === 'J') return 10;
    if (rank === 'Q') return 11;
    if (rank === 'K') return 12;
    return rank;
  }
  if (rank === 1) return 'A';
  if (rank === 11) return 'Q';
  if (rank === 12) return 'K';
  return rank;
}

export function formatRankCorner(rank: CardRank, deckStyle: DeckStyle): string {
  const normalized = resolveRankForDeck(rank, deckStyle);
  return String(normalized);
}

export function getSpanishCourtName(rank: CardRank): 'sota' | 'caballo' | 'rey' | null {
  if (rank === 10 || rank === 'J') return 'sota';
  if (rank === 11 || rank === 'Q') return 'caballo';
  if (rank === 12 || rank === 'K') return 'rey';
  return null;
}

export function getFrenchCourtName(rank: CardRank): 'J' | 'Q' | 'K' | null {
  if (rank === 'J' || rank === 10) return 'J';
  if (rank === 'Q' || rank === 11) return 'Q';
  if (rank === 'K' || rank === 12) return 'K';
  return null;
}
