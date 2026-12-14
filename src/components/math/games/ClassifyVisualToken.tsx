import React from 'react';

export type ClassifyVisualShapeKey =
  | 'triangulo_equilatero'
  | 'triangulo_rectangulo'
  | 'triangulo_isosceles'
  | 'triangulo_escaleno'
  | 'cuadrado'
  | 'rectangulo'
  | 'rombo'
  | 'romboide'
  | 'trapecio'
  | 'trapecio_rectangulo'
  | 'trapezoide'
  | 'pentagono'
  | 'hexagono'
  | 'circulo'
  | 'ovalo'
  | 'semicirculo'
  | 'cubo'
  | 'esfera'
  | 'cilindro'
  | 'cono'
  | 'piramide'
  | 'prisma'
  | 'angulo_agudo'
  | 'angulo_recto'
  | 'angulo_obtuso'
  | 'angulo_llano';

export interface ResolvedClassifyVisual {
  isPureVisual: boolean;
  shapeKey?: ClassifyVisualShapeKey;
  clock?: { h: number; m: number };
  fraction?: { n: number; d: number };
  base10?: number;
  labelText: string;
}

const SHAPE_MATCHERS: Array<{ key: ClassifyVisualShapeKey; patterns: string[] }> = [
  { key: 'triangulo_rectangulo', patterns: ['triángulo rectángulo', 'triangulo rectangulo', 'triangle rectangle', 'hiruki zuzena', 'geoclas_tr_rect'] },
  { key: 'triangulo_equilatero', patterns: ['triángulo equilátero', 'triangulo equilatero', 'triangle equilàter', 'hiruki ekilateroa', 'triangelu aldekidea', 'geoclas_eq'] },
  { key: 'triangulo_isosceles', patterns: ['triángulo isósceles', 'triangulo isosceles', 'triángulo isóscele', 'triangle isòsceles', 'hiruki isoszelea', 'triangelu isoszelea', 'geoclas_iso'] },
  { key: 'triangulo_escaleno', patterns: ['triángulo escaleno', 'triangulo escaleno', 'triangle escalè', 'hiruki eskalenoa', 'triangelu eskalenoa', 'geoclas_esc'] },
  { key: 'triangulo_equilatero', patterns: ['triángulo (3 lados)', 'triangulo (3 lados)', 'triangle (3 costats)', 'hirukia (3 alde)', 'triángulo', 'triangulo', 'triangle', 'hirukia'] },
  { key: 'trapecio_rectangulo', patterns: ['trapecio rectángulo', 'trapecio rectangulo', 'trapezi rectangle', 'trapezio zuzena', 'geoclas_trr'] },
  { key: 'trapecio', patterns: ['trapecio isósceles', 'trapecio isosceles', 'trapecio isóscele', 'trapezi isòsceles', 'trapezio isoszelea', 'trapecio', 'trapezi', 'trapezioa', 'geoclas_tri'] },
  { key: 'trapezoide', patterns: ['trapezoide', 'trapezoid', 'trapezoidea', 'geoclas_trp'] },
  { key: 'romboide', patterns: ['romboide', 'erronboidea', 'geoclas_rmb'] },
  { key: 'rombo', patterns: ['rombo', 'rombe', 'erronboa', 'geoclas_rom'] },
  { key: 'rectangulo', patterns: ['rectángulo', 'rectangulo', 'rectangle', 'laukizuzena', 'geoclas_rec'] },
  { key: 'cuadrado', patterns: ['cuadrado', 'cadrado', 'quadrat', 'karratua', 'geoclas_cua'] },
  { key: 'pentagono', patterns: ['pentágono', 'pentagono', 'pentàgon', 'pentagonoa', 'bostaldekoa'] },
  { key: 'hexagono', patterns: ['hexágono', 'hexagono', 'hexàgon', 'hexagonoa'] },
  { key: 'semicirculo', patterns: ['semicírculo', 'semicirculo', 'semicercle', 'zirkuluerdia'] },
  { key: 'circulo', patterns: ['círculo', 'circulo', 'cercle', 'zirkulua'] },
  { key: 'ovalo', patterns: ['óvalo', 'ovalo', 'òval', 'obaloa'] },
  { key: 'cubo', patterns: ['cubo', 'cub', 'kuboa'] },
  { key: 'esfera', patterns: ['esfera'] },
  { key: 'cilindro', patterns: ['cilindro', 'cilindre', 'zilindroa'] },
  { key: 'cono', patterns: ['cono', 'con', 'konoa'] },
  { key: 'piramide', patterns: ['pirámide', 'piramide', 'piràmide', 'piramidea'] },
  { key: 'prisma', patterns: ['prisma'] },
  { key: 'angulo_recto', patterns: ['ángulo recto', 'angulo recto', 'angle recte', 'angelu zuzena'] },
  { key: 'angulo_agudo', patterns: ['ángulo agudo', 'angulo agudo', 'angle agut', 'angelu zorrotza'] },
  { key: 'angulo_obtuso', patterns: ['ángulo obtuso', 'angulo obtuso', 'angle obtús', 'angelu kamutsa'] },
  { key: 'angulo_llano', patterns: ['ángulo llano', 'angulo llano', 'angle pla', 'angelu laua'] },
];

export function resolveClassifyVisual(
  itemTexto: string,
  explicitKey?: string
): ResolvedClassifyVisual {
  const source = (explicitKey || itemTexto || '').trim();
  const lower = source.toLowerCase();

  if (lower.startsWith('clock:')) {
    const [hStr, mStr] = lower.replace('clock:', '').split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isFinite(h) && Number.isFinite(m)) {
      return { isPureVisual: true, clock: { h, m }, labelText: itemTexto };
    }
  }

  if (lower.startsWith('frac:')) {
    const [nStr, dStr] = lower.replace('frac:', '').split(':');
    const n = Number(nStr);
    const d = Number(dStr);
    if (Number.isFinite(n) && Number.isFinite(d) && d > 0) {
      return { isPureVisual: true, fraction: { n, d }, labelText: itemTexto };
    }
  }

  if (lower.startsWith('base10:')) {
    const val = Number(lower.replace('base10:', ''));
    if (Number.isFinite(val)) {
      return { isPureVisual: true, base10: val, labelText: itemTexto };
    }
  }

  for (const entry of SHAPE_MATCHERS) {
    if (lower === entry.key || entry.patterns.some((p) => lower.includes(p))) {
      return { isPureVisual: true, shapeKey: entry.key, labelText: itemTexto };
    }
  }

  return {
    isPureVisual: false,
    labelText: itemTexto,
  };
}

const ShapeSvg: React.FC<{
  shapeKey: ClassifyVisualShapeKey;
  sizePx: number;
}> = ({ shapeKey, sizePx }) => {
  const vertexDot = (cx: number, cy: number, key: string) => (
    <circle
      key={key}
      cx={cx}
      cy={cy}
      r="4.2"
      fill="#FFFBEB"
      stroke="#0F172A"
      strokeWidth="2"
    />
  );

  let body: React.ReactNode = null;
  let vertices: Array<[number, number]> = [];

  switch (shapeKey) {
    case 'triangulo_equilatero':
      vertices = [
        [50, 14],
        [86, 80],
        [14, 80],
      ];
      body = (
        <polygon
          points="50,14 86,80 14,80"
          fill="#F59E0B"
          stroke="#FEF3C7"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'triangulo_rectangulo':
      vertices = [
        [18, 16],
        [18, 82],
        [84, 82],
      ];
      body = (
        <g>
          <polygon
            points="18,16 18,82 84,82"
            fill="#F97316"
            stroke="#FFEDD5"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polyline
            points="18,68 32,68 32,82"
            fill="none"
            stroke="#FFFBEB"
            strokeWidth="2.8"
          />
        </g>
      );
      break;

    case 'triangulo_isosceles':
      vertices = [
        [50, 10],
        [78, 84],
        [22, 84],
      ];
      body = (
        <g>
          <polygon
            points="50,10 78,84 22,84"
            fill="#FBBF24"
            stroke="#FEF3C7"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="30" y1="44" x2="40" y2="49" stroke="#FFFBEB" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="70" y1="44" x2="60" y2="49" stroke="#FFFBEB" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
      break;

    case 'triangulo_escaleno':
      vertices = [
        [28, 16],
        [88, 76],
        [12, 82],
      ];
      body = (
        <polygon
          points="28,16 88,76 12,82"
          fill="#FB7185"
          stroke="#FFE4E6"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'cuadrado':
      vertices = [
        [20, 20],
        [80, 20],
        [80, 80],
        [20, 80],
      ];
      body = (
        <rect
          x="20"
          y="20"
          width="60"
          height="60"
          rx="3"
          fill="#3B82F6"
          stroke="#DBEAFE"
          strokeWidth="4"
        />
      );
      break;

    case 'rectangulo':
      vertices = [
        [10, 26],
        [90, 26],
        [90, 74],
        [10, 74],
      ];
      body = (
        <rect
          x="10"
          y="26"
          width="80"
          height="48"
          rx="3"
          fill="#06B6D4"
          stroke="#CFFAFE"
          strokeWidth="4"
        />
      );
      break;

    case 'rombo':
      vertices = [
        [50, 10],
        [86, 50],
        [50, 90],
        [14, 50],
      ];
      body = (
        <polygon
          points="50,10 86,50 50,90 14,50"
          fill="#A855F7"
          stroke="#F3E8FF"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'romboide':
      vertices = [
        [28, 26],
        [90, 26],
        [72, 74],
        [10, 74],
      ];
      body = (
        <polygon
          points="28,26 90,26 72,74 10,74"
          fill="#6366F1"
          stroke="#E0E7FF"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'trapecio':
      vertices = [
        [28, 22],
        [72, 22],
        [88, 78],
        [12, 78],
      ];
      body = (
        <polygon
          points="28,22 72,22 88,78 12,78"
          fill="#8B5CF6"
          stroke="#EDE9FE"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'trapecio_rectangulo':
      vertices = [
        [20, 22],
        [62, 22],
        [86, 78],
        [20, 78],
      ];
      body = (
        <g>
          <polygon
            points="20,22 62,22 86,78 20,78"
            fill="#EC4899"
            stroke="#FCE7F3"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polyline points="20,66 32,66 32,78" fill="none" stroke="#FFFBEB" strokeWidth="2.6" />
        </g>
      );
      break;

    case 'trapezoide':
      vertices = [
        [22, 18],
        [74, 28],
        [88, 78],
        [14, 72],
      ];
      body = (
        <polygon
          points="22,18 74,28 88,78 14,72"
          fill="#14B8A6"
          stroke="#CCFBF1"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'pentagono':
      vertices = [
        [50, 12],
        [87, 39],
        [73, 83],
        [27, 83],
        [13, 39],
      ];
      body = (
        <polygon
          points="50,12 87,39 73,83 27,83 13,39"
          fill="#10B981"
          stroke="#D1FAE5"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'hexagono':
      vertices = [
        [32, 14],
        [68, 14],
        [88, 50],
        [68, 86],
        [32, 86],
        [12, 50],
      ];
      body = (
        <polygon
          points="32,14 68,14 88,50 68,86 32,86 12,50"
          fill="#EC4899"
          stroke="#FCE7F3"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'circulo':
      body = (
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="#F43F5E"
          stroke="#FFE4E6"
          strokeWidth="4"
        />
      );
      break;

    case 'ovalo':
      body = (
        <ellipse
          cx="50"
          cy="50"
          rx="40"
          ry="25"
          fill="#FB7185"
          stroke="#FFE4E6"
          strokeWidth="4"
        />
      );
      break;

    case 'semicirculo':
      body = (
        <path
          d="M 12 68 A 38 38 0 0 1 88 68 Z"
          fill="#F97316"
          stroke="#FFEDD5"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
      break;

    case 'cubo':
      body = (
        <g>
          <polygon points="50,12 82,28 50,44 18,28" fill="#60A5FA" stroke="#EFF6FF" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="18,28 50,44 50,84 18,68" fill="#3B82F6" stroke="#EFF6FF" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="82,28 50,44 50,84 82,68" fill="#1D4ED8" stroke="#EFF6FF" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
      break;

    case 'esfera':
      body = (
        <g>
          <defs>
            <radialGradient id="oculuxSphereGrad" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="35" fill="url(#oculuxSphereGrad)" stroke="#FEF3C7" strokeWidth="3" />
          <ellipse cx="50" cy="50" rx="34" ry="12" fill="none" stroke="#FEF3C7" strokeWidth="1.8" strokeDasharray="4 3" opacity="0.7" />
        </g>
      );
      break;

    case 'cilindro':
      body = (
        <g>
          <path d="M 24 28 V 72 A 26 11 0 0 0 76 72 V 28 Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="3" />
          <ellipse cx="50" cy="28" rx="26" ry="11" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="3" />
        </g>
      );
      break;

    case 'cono':
      body = (
        <g>
          <path d="M 50 12 L 22 74 A 28 11 0 0 0 78 74 Z" fill="#F43F5E" stroke="#FFE4E6" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="50" cy="74" rx="28" ry="10" fill="#BE123C" stroke="#FFE4E6" strokeWidth="2.5" opacity="0.85" />
        </g>
      );
      break;

    case 'piramide':
      body = (
        <g>
          <polygon points="50,12 18,74 54,84" fill="#10B981" stroke="#ECFDF5" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="50,12 54,84 82,66" fill="#047857" stroke="#ECFDF5" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
      break;

    case 'prisma':
      body = (
        <g>
          <polygon points="34,14 66,14 78,28 22,28" fill="#C4B5FD" stroke="#F5F3FF" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="22" y="28" width="56" height="54" fill="#8B5CF6" stroke="#F5F3FF" strokeWidth="2.8" />
          <line x1="50" y1="28" x2="50" y2="82" stroke="#DDD6FE" strokeWidth="2" opacity="0.7" />
        </g>
      );
      break;

    case 'angulo_recto':
      body = (
        <g>
          <rect x="24" y="54" width="22" height="22" fill="#34D399" fillOpacity="0.35" stroke="#10B981" strokeWidth="2.5" />
          <polyline points="24,18 24,76 82,76" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="76" r="5" fill="#F59E0B" />
        </g>
      );
      break;

    case 'angulo_agudo':
      body = (
        <g>
          <path d="M 44 76 A 24 24 0 0 0 36 55" fill="none" stroke="#0EA5E9" strokeWidth="4" />
          <polyline points="56,22 20,76 84,76" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="76" r="5" fill="#F59E0B" />
        </g>
      );
      break;

    case 'angulo_obtuso':
      body = (
        <g>
          <path d="M 60 76 A 22 22 0 0 0 28 56" fill="none" stroke="#F43F5E" strokeWidth="4" />
          <polyline points="16,28 40,76 88,76" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="76" r="5" fill="#F59E0B" />
        </g>
      );
      break;

    case 'angulo_llano':
      body = (
        <g>
          <path d="M 28 66 A 22 22 0 0 1 72 66" fill="none" stroke="#8B5CF6" strokeWidth="4" />
          <line x1="12" y1="66" x2="88" y2="66" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="66" r="5" fill="#F59E0B" />
        </g>
      );
      break;
  }

  return (
    <svg
      viewBox="0 0 100 100"
      width={sizePx}
      height={sizePx}
      className="shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] select-none"
      aria-hidden="true"
    >
      {body}
      {vertices.map(([vx, vy], idx) => vertexDot(vx, vy, `v-${idx}`))}
    </svg>
  );
};

const ClockSvg: React.FC<{ h: number; m: number; sizePx: number }> = ({ h, m, sizePx }) => {
  const minAngle = (m / 60) * 360 - 90;
  const hourAngle = (((h % 12) + m / 60) / 12) * 360 - 90;
  const hx = 50 + 20 * Math.cos((hourAngle * Math.PI) / 180);
  const hy = 50 + 20 * Math.sin((hourAngle * Math.PI) / 180);
  const mx = 50 + 30 * Math.cos((minAngle * Math.PI) / 180);
  const my = 50 + 30 * Math.sin((minAngle * Math.PI) / 180);

  return (
    <svg viewBox="0 0 100 100" width={sizePx} height={sizePx} className="shrink-0 drop-shadow" aria-hidden="true">
      <circle cx="50" cy="50" r="42" fill="#FFFDF9" stroke="#38BDF8" strokeWidth="5" />
      {Array.from({ length: 12 }).map((_, idx) => {
        const a = (idx / 12) * 2 * Math.PI;
        const x1 = 50 + 34 * Math.sin(a);
        const y1 = 50 - 34 * Math.cos(a);
        const x2 = 50 + 38 * Math.sin(a);
        const y2 = 50 - 38 * Math.cos(a);
        return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth={idx % 3 === 0 ? 3 : 1.5} strokeLinecap="round" />;
      })}
      <line x1="50" y1="50" x2={hx} y2={hy} stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="50" y1="50" x2={mx} y2={my} stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="50" cy="50" r="4" fill="#EF4444" />
    </svg>
  );
};

const FractionPieSvg: React.FC<{ n: number; d: number; sizePx: number }> = ({ n, d, sizePx }) => {
  const safeD = Math.max(1, Math.min(12, d));
  const safeN = Math.max(0, Math.min(safeD, n));
  return (
    <svg viewBox="0 0 100 100" width={sizePx} height={sizePx} className="shrink-0 drop-shadow" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="#1E293B" stroke="#CBD5E1" strokeWidth="3" />
      {Array.from({ length: safeD }).map((_, idx) => {
        const start = (idx / safeD) * 2 * Math.PI - Math.PI / 2;
        const end = ((idx + 1) / safeD) * 2 * Math.PI - Math.PI / 2;
        const x1 = 50 + 39 * Math.cos(start);
        const y1 = 50 + 39 * Math.sin(start);
        const x2 = 50 + 39 * Math.cos(end);
        const y2 = 50 + 39 * Math.sin(end);
        const largeArc = 1 / safeD > 0.5 ? 1 : 0;
        const filled = idx < safeN;
        if (safeD === 1) {
          return <circle key={idx} cx="50" cy="50" r="39" fill={filled ? '#10B981' : '#334155'} stroke="#F8FAFC" strokeWidth="2" />;
        }
        return (
          <path
            key={idx}
            d={`M 50 50 L ${x1} ${y1} A 39 39 0 ${largeArc} 1 ${x2} ${y2} Z`}
            fill={filled ? '#10B981' : '#334155'}
            stroke="#F8FAFC"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
};

export const ClassifyVisualToken: React.FC<{
  itemTexto: string;
  visualKey?: string;
  size?: 'mini' | 'md' | 'lg';
}> = ({ itemTexto, visualKey, size = 'lg' }) => {
  const resolved = resolveClassifyVisual(itemTexto, visualKey);
  const sizePx = size === 'mini' ? 32 : size === 'md' ? 54 : 88;

  if (resolved.shapeKey) {
    return <ShapeSvg shapeKey={resolved.shapeKey} sizePx={sizePx} />;
  }

  if (resolved.clock) {
    return <ClockSvg h={resolved.clock.h} m={resolved.clock.m} sizePx={sizePx} />;
  }

  if (resolved.fraction) {
    return <FractionPieSvg n={resolved.fraction.n} d={resolved.fraction.d} sizePx={sizePx} />;
  }

  if (resolved.base10 !== undefined) {
    const num = Math.max(0, Math.min(99, resolved.base10));
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    return (
      <svg viewBox="0 0 100 100" width={sizePx} height={sizePx} className="shrink-0" aria-hidden="true">
        {Array.from({ length: Math.min(5, tens) }).map((_, i) => (
          <rect key={`t-${i}`} x={10 + i * 11} y={14} width={8} height={72} rx={2} fill="#06B6D4" stroke="#CFFAFE" strokeWidth="1.5" />
        ))}
        {Array.from({ length: Math.min(9, ones) }).map((_, i) => (
          <rect
            key={`o-${i}`}
            x={66 + (i % 2) * 14}
            y={18 + Math.floor(i / 2) * 14}
            width={11}
            height={11}
            rx={2}
            fill="#F59E0B"
            stroke="#FEF3C7"
            strokeWidth="1.4"
          />
        ))}
      </svg>
    );
  }

  return (
    <span
      style={{ color: 'var(--stage-text, #f8fafc)' }}
      className={`font-black font-mono tabular-nums leading-tight text-center select-none ${
        size === 'mini'
          ? 'text-[11px] px-1'
          : size === 'md'
          ? 'text-base sm:text-lg px-2'
          : 'text-2xl sm:text-3xl px-3'
      }`}
    >
      {resolved.labelText}
    </span>
  );
};

/**
 * Icono visual limpio para la cabecera de cada contenedor (sin ejemplos que resuelvan el reto).
 */
export const ContainerHeaderIcon: React.FC<{
  containerId: string;
  label: string;
  className?: string;
}> = ({ containerId, label, className = 'w-6 h-6' }) => {
  const idLower = containerId.toLowerCase();
  const labelLower = label.toLowerCase();

  // 3 puntos / 3 lados
  if (idLower === 'tri' || idLower === 'tri_l' || labelLower.includes('3 lados') || labelLower.includes('3 costats') || labelLower.includes('3 alde')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="18" cy="7" r="4" fill="#FBBF24" />
        <circle cx="8" cy="27" r="4" fill="#FBBF24" />
        <circle cx="28" cy="27" r="4" fill="#FBBF24" />
      </svg>
    );
  }

  // 4 puntos / 4 lados
  if (idLower === 'cua' || labelLower.includes('4 lados') || labelLower.includes('4 costats') || labelLower.includes('4 alde')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="9" cy="9" r="3.8" fill="#38BDF8" />
        <circle cx="27" cy="9" r="3.8" fill="#38BDF8" />
        <circle cx="9" cy="27" r="3.8" fill="#38BDF8" />
        <circle cx="27" cy="27" r="3.8" fill="#38BDF8" />
      </svg>
    );
  }

  // 5 o más puntos
  if (idLower === 'pen' || labelLower.includes('5 o más') || labelLower.includes('5 ou máis') || labelLower.includes('5 o més') || labelLower.includes('5 alde')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="18" cy="6" r="3.4" fill="#34D399" />
        <circle cx="30" cy="15" r="3.4" fill="#34D399" />
        <circle cx="25" cy="29" r="3.4" fill="#34D399" />
        <circle cx="11" cy="29" r="3.4" fill="#34D399" />
        <circle cx="6" cy="15" r="3.4" fill="#34D399" />
      </svg>
    );
  }

  // Lados rectos
  if (idLower === 'recto' || labelLower.includes('rectos') || labelLower.includes('rectes') || labelLower.includes('zuzenak')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <polyline points="6,26 18,8 30,26" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="8" y1="29" x2="28" y2="29" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Con curvas
  if (idLower === 'curvo' || labelLower.includes('curva') || labelLower.includes('corb') || labelLower.includes('kurb')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <path d="M 6 24 C 10 8, 26 8, 30 24" fill="none" stroke="#FB7185" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M 10 28 C 15 20, 21 20, 26 28" fill="none" stroke="#FDA4AF" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  // No paralelogramos (check BEFORE paralelogramos!)
  if (idLower === 'nopar' || labelLower.includes('no paralel') || labelLower.includes('non paralel') || labelLower.includes('ez-paralel')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <line x1="7" y1="10" x2="27" y2="14" stroke="#F472B6" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="6" y1="26" x2="30" y2="23" stroke="#F472B6" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="12" y1="7" x2="24" y2="29" stroke="#FBCFE8" strokeWidth="2" strokeDasharray="3 2" />
      </svg>
    );
  }

  // Paralelogramos
  if (idLower === 'par' || labelLower.includes('paralel')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <line x1="6" y1="12" x2="26" y2="12" stroke="#818CF8" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="10" y1="24" x2="30" y2="24" stroke="#818CF8" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="11" y1="8" x2="6" y2="28" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        <line x1="29" y1="8" x2="24" y2="28" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Pares / Impares
  if (idLower === 'par' || labelLower.includes('par') || labelLower.includes('bikoiti')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="4" fill="#34D399" />
        <circle cx="24" cy="12" r="4" fill="#34D399" />
        <circle cx="12" cy="24" r="4" fill="#34D399" />
        <circle cx="24" cy="24" r="4" fill="#34D399" />
      </svg>
    );
  }
  if (idLower === 'impar' || labelLower.includes('impar') || labelLower.includes('senar') || labelLower.includes('bakoiti')) {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <circle cx="12" cy="12" r="4" fill="#FBBF24" />
        <circle cx="24" cy="12" r="4" fill="#FBBF24" />
        <circle cx="18" cy="24" r="4" fill="#FB7185" />
      </svg>
    );
  }

  // Default tray icon
  return (
    <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
      <rect x="6" y="10" width="24" height="18" rx="4" fill="none" stroke="#2DD4BF" strokeWidth="3" />
      <path d="M 12 10 V 7 H 24 V 10" fill="none" stroke="#2DD4BF" strokeWidth="2.5" />
    </svg>
  );
};
