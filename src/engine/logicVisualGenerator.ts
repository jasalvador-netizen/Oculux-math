import type { CurriculumProposal } from '../types/assessment';
import {
  CURATED_LOGIC_CHALLENGES,
  SHAPE_COLOR_HEX,
  type CarrollChallengeSpec,
  type CarrollCellId,
  type LogicColorKind,
  type LogicDifficultyLevel,
  type LogicOrganizerKind,
  type LogicShapeKind,
  type LogicVisualChallenge,
  type MindmapChallengeSpec,
  type VennChallengeSpec,
  type VennItemSpec,
  type VennRegionId,
} from '../data/math/logicVisualData';
import type { CursoPrimaria } from '../data/math/types';
import { parseProposalJsonSafe, normalizeCursoKey } from '../utils/curriculumOverlayHelper';

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function gradeToCurso(grade: number): CursoPrimaria {
  const clamped = Math.max(1, Math.min(6, Math.round(grade)));
  return `${clamped}º Primaria` as CursoPrimaria;
}

export function cursoToGrade(curso?: string | null): number {
  const m = String(curso || '').match(/([1-6])/);
  return m ? Number(m[1]) : 2;
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

// ---------------------------------------------------------------------------
// FEEDBACK EXPLICATIVO SIN DAR LA SOLUCIÓN DIRECTA AL PRIMER INTENTO
// ---------------------------------------------------------------------------
export function explainVennPlacementError(
  challenge: VennChallengeSpec,
  item: VennItemSpec,
  chosenRegion: VennRegionId,
  attemptNumber: number
): string {
  const setA = challenge.sets.find((s) => s.id === 'A');
  const setB = challenge.sets.find((s) => s.id === 'B');
  const setC = challenge.sets.find((s) => s.id === 'C');

  const chosenSets: ('A' | 'B' | 'C')[] = [];
  if (chosenRegion.includes('A')) chosenSets.push('A');
  if (chosenRegion.includes('B')) chosenSets.push('B');
  if (chosenRegion.includes('C')) chosenSets.push('C');

  // If subset: choosing B implies A as well
  if (challenge.variant === 'subset' && chosenRegion === 'B') {
    chosenSets.push('A');
  }

  const fulfilledChosen = item.satisfies.filter((s) => chosenSets.includes(s));
  const missingInChosen = chosenSets.filter((s) => !item.satisfies.includes(s));
  const missedTargets = item.satisfies.filter((s) => !chosenSets.includes(s));

  const setName = (id: 'A' | 'B' | 'C') =>
    id === 'A' ? setA?.label || 'A' : id === 'B' ? setB?.label || 'B' : setC?.label || 'C';

  const parts: string[] = [];

  if (fulfilledChosen.length > 0) {
    const reasons = fulfilledChosen
      .map((s) => item.satisfiesReasons?.[s] || `Cumple «${setName(s)}»`)
      .join(' ');
    parts.push(`✓ Bien visto: ${reasons}`);
  }

  if (missingInChosen.length > 0) {
    const reasons = missingInChosen
      .map(
        (s) =>
          item.missingReasons?.[s] || `No cumple la condición de «${setName(s)}».`
      )
      .join(' ');
    parts.push(`✕ Ojo: ${reasons}`);
  } else if (missedTargets.length > 0) {
    const missLabel = missedTargets.map((s) => `«${setName(s)}»`).join(' y ');
    parts.push(
      attemptNumber <= 1
        ? `🔎 Pista: «${item.label}» también cumple otra condición que dejaste fuera. ¡Revisa los aros!`
        : `🔎 Pista: comprueba si «${item.label}» también cumple ${missLabel}.`
    );
  }

  if (parts.length === 0) {
    parts.push(
      item.hintText ||
        `Revisa una a una las reglas de cada conjunto para ubicar «${item.label}».`
    );
  }

  if (attemptNumber >= 2 && item.targetRegion === 'OUT' && chosenSets.length > 0) {
    parts.push('Si no cumple ninguna etiqueta, su sitio está fuera de los aros.');
  }

  return parts.join(' ');
}

export function explainCarrollPlacementError(
  challenge: CarrollChallengeSpec,
  item: CarrollChallengeSpec['items'][number],
  chosenCell: CarrollCellId
): string {
  const chosenRow = chosenCell.startsWith('r0') ? 0 : 1;
  const chosenCol = chosenCell.endsWith('c0') ? 0 : 1;
  const targetRow = item.targetCell.startsWith('r0') ? 0 : 1;
  const targetCol = item.targetCell.endsWith('c0') ? 0 : 1;

  const parts: string[] = [];
  if (chosenRow === targetRow) {
    parts.push(`✓ Fila correcta (${challenge.rowHeaders[targetRow].label}): ${item.rowExplain}`);
  } else {
    parts.push(`✕ Revisa la fila: ${item.rowExplain}`);
  }
  if (chosenCol === targetCol) {
    parts.push(`✓ Columna correcta (${challenge.colHeaders[targetCol].label}): ${item.colExplain}`);
  } else {
    parts.push(`✕ Revisa la columna: ${item.colExplain}`);
  }
  return parts.join(' ');
}

// ---------------------------------------------------------------------------
// PROCEDURAL GENERATORS POR CICLO Y NIVEL
// ---------------------------------------------------------------------------
const SHAPE_NAMES_ES: Record<LogicShapeKind, string> = {
  circle: 'Círculo',
  square: 'Cuadrado',
  triangle: 'Triángulo',
  rectangle: 'Rectángulo',
  pentagon: 'Pentágono',
  hexagon: 'Hexágono',
  diamond: 'Rombo',
};

function genCiclo1Procedural(
  grade: number,
  level: LogicDifficultyLevel,
  kind: LogicOrganizerKind
): LogicVisualChallenge {
  const curso = gradeToCurso(grade);
  const shapes: LogicShapeKind[] = ['circle', 'square', 'triangle', 'rectangle'];
  const colors: LogicColorKind[] = ['red', 'blue', 'yellow', 'green'];

  if (kind === 'mindmap') {
    const maxNum = grade === 1 ? 20 : 60;
    const mid = grade === 1 ? 10 : 30;
    const n1 = Math.floor(Math.random() * (mid - 2)) + 2;
    const n2 = Math.floor(Math.random() * (mid - 2)) + 3;
    const n3 = mid + Math.floor(Math.random() * (maxNum - mid - 2)) + 2;
    const n4 = mid + Math.floor(Math.random() * (maxNum - mid - 2)) + 3;
    return {
      kind: 'mindmap',
      id: uid('proc_c1_mm'),
      grade,
      curso,
      level,
      title: `Familias de números respecto al ${mid}`,
      prompt: `Arrastra o toca cada número para completar el mapa mental según sea menor o mayor que ${mid}.`,
      centralNode: { label: `Comparar con ${mid}`, icon: '🔢' },
      branches: [
        {
          id: 'b_menor',
          connectorLabel: 'más pequeño',
          nodeLabel: `Menor que ${mid}`,
          color: '#FF6B6B',
          children: [
            {
              id: 'slot_m1',
              nodeLabel: 'Número menor',
              isSlot: true,
              correctTokenId: 't_n1',
              attributeClue: `Debe valer menos de ${mid}.`,
            },
            ...(level === 'experto' || level === 'maestro'
              ? [
                  {
                    id: 'slot_m2',
                    nodeLabel: 'Otro menor',
                    isSlot: true,
                    correctTokenId: 't_n2',
                    attributeClue: `También es menor que ${mid}.`,
                  },
                ]
              : []),
          ],
        },
        {
          id: 'b_mayor',
          connectorLabel: 'más grande',
          nodeLabel: `Mayor que ${mid}`,
          color: '#4ECDC4',
          children: [
            {
              id: 'slot_M1',
              nodeLabel: 'Número mayor',
              isSlot: true,
              correctTokenId: 't_n3',
              attributeClue: `Supera al número ${mid}.`,
            },
            ...(level === 'explorador' || level === 'experto' || level === 'maestro'
              ? [
                  {
                    id: 'slot_M2',
                    nodeLabel: 'Otro mayor',
                    isSlot: true,
                    correctTokenId: 't_n4',
                    attributeClue: `También es mayor que ${mid}.`,
                  },
                ]
              : []),
          ],
        },
      ],
      tokens: shuffle([
        { id: 't_n1', label: String(n1), explanation: `${n1} < ${mid}` },
        { id: 't_n2', label: String(n2 === n1 ? n2 + 1 : n2), explanation: `Es menor que ${mid}` },
        { id: 't_n3', label: String(n3), explanation: `${n3} > ${mid}` },
        { id: 't_n4', label: String(n4 === n3 ? n4 + 1 : n4), explanation: `Es mayor que ${mid}` },
        ...(level === 'maestro'
          ? [{ id: 't_trap', label: String(mid), explanation: `${mid} es igual a ${mid}, ni menor ni mayor.` }]
          : []),
      ]),
      hintLevel1: `Compara las decenas de cada tarjeta con ${mid}.`,
      hintLevel2: `Los números de la izquierda van del 1 al ${mid - 1}; los de la derecha superan ${mid}.`,
      explanationSuccess: `¡Muy bien! Has ordenado familias numéricas alrededor del ${mid}.`,
      lomloeCriterion: 'CE.MAT.2.1',
    };
  }

  if (kind === 'carroll') {
    const targetColor1 = pickRandom(colors);
    const targetColor2 = pickRandom(colors.filter((c) => c !== targetColor1));
    const carrollShapes: LogicShapeKind[] = ['triangle', 'square', 'circle'];
    const shape1: LogicShapeKind = pickRandom(carrollShapes);
    const shape2: LogicShapeKind = pickRandom(carrollShapes.filter((s) => s !== shape1));
    const c1Es = SHAPE_COLOR_HEX[targetColor1].labelEs;
    const c2Es = SHAPE_COLOR_HEX[targetColor2].labelEs;
    const s1Es = SHAPE_NAMES_ES[shape1];
    const s2Es = SHAPE_NAMES_ES[shape2];

    return {
      kind: 'carroll',
      id: uid('proc_c1_car'),
      grade,
      curso,
      level,
      title: 'Tabla visual de bloques lógicos',
      prompt: 'Coloca cada bloque mirando su FORMA (fila) y su COLOR (columna).',
      rowHeaders: [
        { label: `Es ${s1Es}`, ruleDesc: `Figura de tipo ${s1Es.toLowerCase()}` },
        { label: `NO es ${s1Es}`, ruleDesc: `Cualquier otra forma (por ejemplo ${s2Es.toLowerCase()})` },
      ],
      colHeaders: [
        { label: `Color ${c1Es}`, ruleDesc: `Bloque de color ${c1Es}` },
        { label: `NO es ${c1Es}`, ruleDesc: `Otro color (como ${c2Es})` },
      ],
      items: shuffle([
        {
          id: 'cc1',
          label: `${s1Es} ${c1Es}`,
          visual: { kind: 'shape', shape: shape1, color: targetColor1, size: 'big' },
          targetCell: 'r0c0' as CarrollCellId,
          rowExplain: `Sí es ${s1Es.toLowerCase()}.`,
          colExplain: `Sí es de color ${c1Es}.`,
        },
        {
          id: 'cc2',
          label: `${s1Es} ${c2Es}`,
          visual: { kind: 'shape', shape: shape1, color: targetColor2, size: 'small' },
          targetCell: 'r0c1' as CarrollCellId,
          rowExplain: `Sí es ${s1Es.toLowerCase()}.`,
          colExplain: `Es ${c2Es}, así que NO es ${c1Es}.`,
        },
        {
          id: 'cc3',
          label: `${s2Es} ${c1Es}`,
          visual: { kind: 'shape', shape: shape2, color: targetColor1, size: 'big' },
          targetCell: 'r1c0' as CarrollCellId,
          rowExplain: `Es ${s2Es.toLowerCase()}, así que NO es ${s1Es.toLowerCase()}.`,
          colExplain: `Sí es de color ${c1Es}.`,
        },
        {
          id: 'cc4',
          label: `${s2Es} ${c2Es}`,
          visual: { kind: 'shape', shape: shape2, color: targetColor2, size: 'small' },
          targetCell: 'r1c1' as CarrollCellId,
          rowExplain: `Es ${s2Es.toLowerCase()}, NO es ${s1Es.toLowerCase()}.`,
          colExplain: `Es ${c2Es}, NO es ${c1Es}.`,
        },
      ]),
      hintLevel1: 'Mira primero la forma (fila de arriba o de abajo) y luego el color (izquierda o derecha).',
      hintLevel2: `Solo el ${s1Es.toLowerCase()} ${c1Es} va en la casilla superior izquierda.`,
      explanationSuccess: '¡Fantástico! Has cruzado forma y color en una tabla de doble entrada.',
      lomloeCriterion: 'CE.MAT.2.1',
    };
  }

  // Venn for Ciclo 1
  if (level === 'experto' && Math.random() < 0.45) {
    // Inverse discover_label challenge
    const pool = [
      {
        label: 'Vuela por el aire',
        inside: [
          { label: 'Pájaro', emoji: '🐦' },
          { label: 'Mariposa', emoji: '🦋' },
          { label: 'Avión', emoji: '✈️' },
        ],
        outside: [
          { label: 'Perro', emoji: '🐶' },
          { label: 'Barco', emoji: '⛵' },
        ],
        options: ['Vuela por el aire', 'Vive en el mar', 'Tiene 4 patas', 'Es una fruta'],
        explain: 'El pájaro, la mariposa y el avión vuelan; el perro y el barco no vuelan.',
      },
      {
        label: 'Es una fruta dulce',
        inside: [
          { label: 'Manzana', emoji: '🍎' },
          { label: 'Plátano', emoji: '🍌' },
          { label: 'Fresa', emoji: '🍓' },
        ],
        outside: [
          { label: 'Zanahoria', emoji: '🥕' },
          { label: 'Pan', emoji: '🍞' },
        ],
        options: ['Es una fruta', 'Es un juguete', 'Tiene ruedas', 'Es de color verde'],
        explain: 'Manzana, plátano y fresa son frutas; la zanahoria es verdura/raíz y el pan no es fruta.',
      },
      {
        label: 'Vive en el agua',
        inside: [
          { label: 'Pez', emoji: '🐟' },
          { label: 'Pulpo', emoji: '🐙' },
          { label: 'Ballena', emoji: '🐳' },
        ],
        outside: [
          { label: 'Gato', emoji: '🐱' },
          { label: 'Águila', emoji: '🦅' },
        ],
        options: ['Vive en el agua', 'Tiene plumas', 'Tiene 4 patas', 'Es rojo'],
        explain: 'Pez, pulpo y ballena viven en el agua.',
      },
    ];
    const picked = pickRandom(pool);
    return {
      kind: 'venn',
      id: uid('proc_c1_disc'),
      grade,
      curso,
      level,
      title: 'Descubre la etiqueta oculta',
      prompt: 'Observa qué hay dentro del círculo y qué quedó fuera. Elige la etiqueta secreta correcta.',
      variant: 'discover_label',
      sets: [{ id: 'A', label: '??? (Etiqueta secreta)', ruleDesc: picked.label, color: '#F59E0B' }],
      outsideLabel: 'Fuera del conjunto',
      items: [
        ...picked.inside.map((x, idx) => ({
          id: `in_${idx}`,
          label: x.label,
          visual: { kind: 'emoji' as const, emoji: x.emoji },
          targetRegion: 'A' as VennRegionId,
          satisfies: ['A' as const],
        })),
        ...picked.outside.map((x, idx) => ({
          id: `out_${idx}`,
          label: x.label,
          visual: { kind: 'emoji' as const, emoji: x.emoji },
          targetRegion: 'OUT' as VennRegionId,
          satisfies: [] as ('A' | 'B' | 'C')[],
        })),
      ],
      discoverOptions: picked.options,
      discoverCorrectIndex: 0,
      discoverExplain: picked.explain,
      hintLevel1: 'Busca qué tienen en común todos los elementos de dentro.',
      hintLevel2: 'Comprueba que ninguno de los elementos de fuera cumpla esa misma característica.',
      explanationSuccess: `¡Correcto! La regla oculta era "${picked.options[0]}".`,
      lomloeCriterion: 'CE.MAT.2.1',
    };
  }

  // Procedural 2-set or 1-set Venn with positive/negative attributes
  const focusShape = pickRandom(shapes);
  const focusColor = pickRandom(colors);
  const useTwoSets = level === 'explorador' || level === 'experto' || level === 'maestro';
  const useNegation = level !== 'aprendiz';
  const shapeLabel = SHAPE_NAMES_ES[focusShape];
  const colorLabel = SHAPE_COLOR_HEX[focusColor].labelEs;

  if (!useTwoSets) {
    const items: VennItemSpec[] = [];
    for (let i = 0; i < 5; i += 1) {
      const sh = i < 3 ? focusShape : pickRandom(shapes.filter((s) => s !== focusShape));
      const co = pickRandom(colors);
      const sz = i % 2 === 0 ? 'big' : 'small';
      const ok = sh === focusShape;
      items.push({
        id: `s_${i}`,
        label: `${SHAPE_NAMES_ES[sh]} ${SHAPE_COLOR_HEX[co].labelEs}`,
        visual: { kind: 'shape', shape: sh, color: co, size: sz },
        targetRegion: ok ? 'A' : 'OUT',
        satisfies: ok ? ['A'] : [],
        satisfiesReasons: ok ? { A: `Es ${shapeLabel.toLowerCase()}.` } : undefined,
        missingReasons: !ok ? { A: `Es ${SHAPE_NAMES_ES[sh].toLowerCase()}, no ${shapeLabel.toLowerCase()}.` } : undefined,
      });
    }
    return {
      kind: 'venn',
      id: uid('proc_c1_s1'),
      grade,
      curso,
      level,
      title: `Conjunto: ${shapeLabel}s`,
      prompt: `Coloca dentro del aro todas las piezas que son ${shapeLabel.toLowerCase()}. Deja fuera las demás.`,
      variant: 'single',
      sets: [{ id: 'A', label: `Es ${shapeLabel}`, ruleDesc: `Forma de ${shapeLabel.toLowerCase()}`, color: '#FF6B6B' }],
      outsideLabel: `NO es ${shapeLabel}`,
      items: shuffle(items),
      hintLevel1: `Fíjate solo en la forma (${shapeLabel.toLowerCase()}), aunque cambie el color.`,
      hintLevel2: 'Las piezas grandes y pequeñas de esa misma forma van dentro.',
      explanationSuccess: `¡Perfecto! Clasificaste todos los ${shapeLabel.toLowerCase()}s por su forma.`,
      lomloeCriterion: 'CE.MAT.2.1',
    };
  }

  // 2-set intersecting Venn with positive shape + negative/positive color
  const combos: { sh: LogicShapeKind; co: LogicColorKind }[] = [
    { sh: focusShape, co: focusColor },
    { sh: focusShape, co: pickRandom(colors.filter((c) => c !== focusColor)) },
    { sh: pickRandom(shapes.filter((s) => s !== focusShape)), co: focusColor },
    {
      sh: pickRandom(shapes.filter((s) => s !== focusShape)),
      co: pickRandom(colors.filter((c) => c !== focusColor)),
    },
    { sh: focusShape, co: focusColor },
  ];

  const bNeg = useNegation;
  const setBLabel = bNeg ? `NO es ${colorLabel}` : `Es ${colorLabel}`;

  const items: VennItemSpec[] = combos.map((cb, idx) => {
    const inA = cb.sh === focusShape;
    const inB = bNeg ? cb.co !== focusColor : cb.co === focusColor;
    const targetRegion: VennRegionId = inA && inB ? 'AB' : inA ? 'A' : inB ? 'B' : 'OUT';
    const satisfies: ('A' | 'B')[] = [];
    if (inA) satisfies.push('A');
    if (inB) satisfies.push('B');
    return {
      id: `v2_${idx}`,
      label: `${SHAPE_NAMES_ES[cb.sh]} ${SHAPE_COLOR_HEX[cb.co].labelEs}`,
      visual: { kind: 'shape', shape: cb.sh, color: cb.co, size: idx % 2 === 0 ? 'big' : 'small' },
      targetRegion,
      satisfies,
      satisfiesReasons: {
        ...(inA ? { A: `Es ${shapeLabel.toLowerCase()}.` } : {}),
        ...(inB ? { B: bNeg ? `No es ${colorLabel}.` : `Es ${colorLabel}.` } : {}),
      },
      missingReasons: {
        ...(!inA ? { A: `Es ${SHAPE_NAMES_ES[cb.sh].toLowerCase()}, no ${shapeLabel.toLowerCase()}.` } : {}),
        ...(!inB ? { B: bNeg ? `Sí es ${colorLabel}, así que no cumple "NO es ${colorLabel}".` : `Su color es ${SHAPE_COLOR_HEX[cb.co].labelEs}, no ${colorLabel}.` } : {}),
      },
    };
  });

  return {
    kind: 'venn',
    id: uid('proc_c1_v2'),
    grade,
    curso,
    level,
    title: 'Dos aros con intersección',
    prompt: `Clasifica cada bloque entre «Es ${shapeLabel}», «${setBLabel}», la zona central (ambas) o fuera.`,
    variant: 'intersect_2',
    sets: [
      { id: 'A', label: `Es ${shapeLabel}`, ruleDesc: `Tiene forma de ${shapeLabel.toLowerCase()}`, color: '#FF6B6B' },
      { id: 'B', label: setBLabel, ruleDesc: bNeg ? `Cualquier color menos ${colorLabel}` : `Color ${colorLabel}`, color: '#4ECDC4', negRule: bNeg },
    ],
    outsideLabel: 'No cumple ninguna',
    items: shuffle(items),
    hintLevel1: 'Comprueba los dos criterios: primero su forma y después su color.',
    hintLevel2: 'La zona central donde se cruzan los dos aros es solo para las piezas que cumplen las dos etiquetas a la vez.',
    explanationSuccess: '¡Gran razonamiento visual! Has separado y cruzado dos atributos con precisión.',
    lomloeCriterion: 'CE.MAT.2.1',
  };
}

function genCiclo2Procedural(
  grade: number,
  level: LogicDifficultyLevel,
  kind: LogicOrganizerKind
): LogicVisualChallenge {
  const curso = gradeToCurso(grade);

  if (kind === 'mindmap') {
    const topics = [
      {
        title: 'Mapa radial: Medidas y Unidades',
        central: { label: 'Magnitudes y Unidades', icon: '📏' },
        branches: [
          {
            id: 'len',
            connectorLabel: 'para medir distancia',
            nodeLabel: 'Longitud',
            color: '#2563EB',
            slotLabel: 'Unidad principal',
            correctId: 'u_m',
            clue: 'Sirve para medir un pasillo o una cuerda.',
          },
          {
            id: 'mass',
            connectorLabel: 'para pesar objetos',
            nodeLabel: 'Masa',
            color: '#10B981',
            slotLabel: 'Unidad de peso',
            correctId: 'u_kg',
            clue: 'Sirve para pesar fruta o una mochila.',
          },
          {
            id: 'cap',
            connectorLabel: 'para líquidos',
            nodeLabel: 'Capacidad',
            color: '#F59E0B',
            slotLabel: 'Unidad de líquido',
            correctId: 'u_l',
            clue: 'Sirve para medir agua o zumo en una botella.',
          },
        ],
        tokens: [
          { id: 'u_m', label: 'Metro (m) y cm', explanation: 'El metro y el centímetro miden longitudes.' },
          { id: 'u_kg', label: 'Kilogramo (kg) y g', explanation: 'El kilogramo y el gramo miden la masa.' },
          { id: 'u_l', label: 'Litro (l) y cl', explanation: 'El litro y el centilitro miden la capacidad.' },
          { id: 'u_min', label: 'Minuto (min)', explanation: 'El minuto mide el tiempo, no distancia, masa ni capacidad.' },
        ],
      },
      {
        title: 'Mapa radial: Polígonos por sus lados',
        central: { label: 'Polígonos planos', icon: '🔷' },
        branches: [
          {
            id: 'tri',
            connectorLabel: '3 lados rectos',
            nodeLabel: 'Triángulo',
            color: '#2563EB',
            slotLabel: 'Ejemplo visual',
            correctId: 'p_3',
            clue: 'Cuenta 3 lados y 3 vértices.',
          },
          {
            id: 'quad',
            connectorLabel: '4 lados rectos',
            nodeLabel: 'Cuadrilátero',
            color: '#10B981',
            slotLabel: 'Ejemplo visual',
            correctId: 'p_4',
            clue: 'Pertenece a la familia de cuadrados y rectángulos.',
          },
          {
            id: 'hex',
            connectorLabel: '6 lados rectos',
            nodeLabel: 'Hexágono',
            color: '#F59E0B',
            slotLabel: 'Ejemplo visual',
            correctId: 'p_6',
            clue: 'Tiene forma de celda de panal (6 lados).',
          },
        ],
        tokens: [
          { id: 'p_3', label: 'Figura de 3 lados', visual: { kind: 'shape' as const, shape: 'triangle' as const, color: 'blue' as const, size: 'big' as const }, explanation: 'El triángulo tiene 3 lados.' },
          { id: 'p_4', label: 'Cuadrado (4 lados)', visual: { kind: 'shape' as const, shape: 'square' as const, color: 'green' as const, size: 'big' as const }, explanation: 'El cuadrado es un cuadrilátero de 4 lados iguales.' },
          { id: 'p_6', label: 'Hexágono (6 lados)', visual: { kind: 'shape' as const, shape: 'hexagon' as const, color: 'orange' as const, size: 'big' as const }, explanation: 'El hexágono tiene 6 lados.' },
          { id: 'p_circ', label: 'Círculo (curvo)', visual: { kind: 'shape' as const, shape: 'circle' as const, color: 'red' as const, size: 'big' as const }, explanation: 'El círculo no es un polígono porque su borde es curvo.' },
        ],
      },
    ];
    const t = pickRandom(topics);
    return {
      kind: 'mindmap',
      id: uid('proc_c2_mm'),
      grade,
      curso,
      level,
      title: t.title,
      prompt: 'Arrastra o toca cada ficha en la rama correcta de este mapa mental.',
      centralNode: t.central,
      branches: t.branches.map((b) => ({
        id: b.id,
        connectorLabel: b.connectorLabel,
        nodeLabel: b.nodeLabel,
        color: b.color,
        children: [
          {
            id: `${b.id}_slot`,
            nodeLabel: b.slotLabel,
            isSlot: true,
            correctTokenId: b.correctId,
            attributeClue: b.clue,
          },
        ],
      })),
      tokens: shuffle(t.tokens),
      hintLevel1: 'Observa los conectores que salen del centro antes de elegir la ficha.',
      hintLevel2: 'Cuidado: hay una ficha intrusa que no pertenece a ninguna de las tres ramas.',
      explanationSuccess: '¡Excelente mapa conceptual de 2 niveles!',
      lomloeCriterion: 'CE.MAT.4.2',
    };
  }

  if (kind === 'carroll') {
    const multA = pickRandom([2, 3, 5]);
    const threshold = grade === 3 ? 20 : 30;
    const nums = shuffle([
      multA * 2,
      multA * 3,
      multA * (grade === 3 ? 8 : 11),
      multA * (grade === 3 ? 9 : 12),
      threshold - 3,
      threshold + 4,
    ])
      .filter((v, idx, self) => v > 1 && self.indexOf(v) === idx)
      .slice(0, 6);

    // Ensure coverage across cells by adding representative numbers
    const poolNums = Array.from(
      new Set([
        multA * 2, // < threshold, mult
        multA * 12, // >= threshold, mult
        multA + 1, // < threshold, not mult
        threshold + (multA === 2 ? 3 : 1), // >= threshold, not mult
        ...nums,
      ])
    ).slice(0, 6);

    return {
      kind: 'carroll',
      id: uid('proc_c2_car'),
      grade,
      curso,
      level,
      title: `Tabla de Carroll: Múltiplos de ${multA} y Tamaño`,
      prompt: `Ubica cada número según sea menor o mayor/igual que ${threshold} y si es múltiplo de ${multA}.`,
      rowHeaders: [
        { label: `Menor que ${threshold}`, ruleDesc: `< ${threshold}` },
        { label: `${threshold} o mayor`, ruleDesc: `≥ ${threshold}` },
      ],
      colHeaders: [
        { label: `Múltiplo de ${multA}`, ruleDesc: `En la tabla del ${multA}` },
        { label: `NO múltiplo de ${multA}`, ruleDesc: `No da resto 0 entre ${multA}` },
      ],
      items: shuffle(poolNums).map((n, idx) => {
        const isSmall = n < threshold;
        const isMult = n % multA === 0;
        const targetCell: CarrollCellId =
          isSmall && isMult
            ? 'r0c0'
            : isSmall && !isMult
            ? 'r0c1'
            : !isSmall && isMult
            ? 'r1c0'
            : 'r1c1';
        return {
          id: `kc_${idx}`,
          label: String(n),
          targetCell,
          rowExplain: `${n} es ${isSmall ? `menor que ${threshold}` : `mayor o igual que ${threshold}`}.`,
          colExplain: isMult
            ? `${n} = ${multA} × ${n / multA}, es múltiplo de ${multA}.`
            : `${n} no es divisible exactamente entre ${multA}.`,
        };
      }),
      hintLevel1: `Primero comprueba si el número es menor o mayor/igual que ${threshold}.`,
      hintLevel2: `Para saber si es múltiplo de ${multA}, recuerda la tabla del ${multA} o divide entre ${multA}.`,
      explanationSuccess: `¡Dominaste la tabla de doble entrada con múltiplos de ${multA}!`,
      lomloeCriterion: 'CE.MAT.4.2',
    };
  }

  // Venn for Ciclo 2: Intersección numérica
  const pairs: [number, number][] = [
    [2, 5],
    [2, 3],
    [3, 5],
    [2, 10],
  ];
  const [mA, mB] = pickRandom(pairs);
  const candidates = Array.from(
    new Set([
      mA * mB,
      mA * mB * 2,
      mA * 3 + (mA === 2 ? 0 : mA),
      mB * 2 + (mB === mA ? mB : 0),
      mA * 2,
      mB * 3,
      7,
      11,
      19,
    ])
  )
    .filter((n) => n > 1 && n <= 60)
    .slice(0, level === 'aprendiz' ? 5 : 6);

  // Guarantee at least one item in AB, A, B, OUT
  const guaranteed = Array.from(
    new Set([
      mA * mB,
      mA === 2 && mB === 10 ? 4 : mA * (mB === 2 ? 3 : 2),
      mB === 2 ? 4 : mB * (mA === 2 ? 1 : 2),
      7,
      ...candidates,
    ])
  )
    .filter((n) => n > 1 && n <= 60)
    .slice(0, 6);

  return {
    kind: 'venn',
    id: uid('proc_c2_v2'),
    grade,
    curso,
    level,
    title: `Intersección: Múltiplos de ${mA} y de ${mB}`,
    prompt: `Clasifica cada número: en A (múltiplos de ${mA}), en B (múltiplos de ${mB}), en el centro (de ambos) o fuera.`,
    variant: mA === 2 && mB === 10 ? 'subset' : 'intersect_2',
    sets: [
      { id: 'A', label: `Múltiplo de ${mA}`, ruleDesc: `Divisible por ${mA}`, color: '#2563EB' },
      { id: 'B', label: `Múltiplo de ${mB}`, ruleDesc: `Divisible por ${mB}`, color: '#10B981' },
    ],
    outsideLabel: 'De ninguno',
    items: shuffle(guaranteed).map((n, idx) => {
      const inA = n % mA === 0;
      const inB = n % mB === 0;
      const targetRegion: VennRegionId =
        mA === 2 && mB === 10
          ? inB
            ? 'B'
            : inA
            ? 'A'
            : 'OUT'
          : inA && inB
          ? 'AB'
          : inA
          ? 'A'
          : inB
          ? 'B'
          : 'OUT';
      const satisfies: ('A' | 'B')[] = [];
      if (inA) satisfies.push('A');
      if (inB) satisfies.push('B');
      return {
        id: `m2_${idx}`,
        label: String(n),
        targetRegion,
        satisfies,
        satisfiesReasons: {
          ...(inA ? { A: `${n} está en la tabla del ${mA}.` } : {}),
          ...(inB ? { B: `${n} es múltiplo de ${mB}.` } : {}),
        },
        missingReasons: {
          ...(!inA ? { A: `${n} no es divisible exactamente entre ${mA}.` } : {}),
          ...(!inB ? { B: `${n} no es divisible exactamente entre ${mB}.` } : {}),
        },
      };
    }),
    hintLevel1: `Piensa si el número aparece en la tabla del ${mA}, en la del ${mB}, en ambas o en ninguna.`,
    hintLevel2:
      mA === 2 && mB === 10
        ? 'Todo múltiplo de 10 termina en 0 y también es par (múltiplo de 2), por eso está incluido dentro.'
        : `Los múltiplos comunes de ${mA} y ${mB} van en la intersección central.`,
    explanationSuccess: `¡Genial! Has analizado múltiplos comunes y criterios de divisibilidad del ${mA} y ${mB}.`,
    lomloeCriterion: 'CE.MAT.4.2',
  };
}

function genCiclo3Procedural(
  grade: number,
  level: LogicDifficultyLevel,
  kind: LogicOrganizerKind
): LogicVisualChallenge {
  const curso = gradeToCurso(grade);

  if (kind === 'mindmap') {
    const isFractions = Math.random() < 0.5;
    if (isFractions) {
      return {
        kind: 'mindmap',
        id: uid('proc_c3_mm_f'),
        grade,
        curso,
        level,
        title: 'Mapa lógico: Clasificación de Fracciones',
        prompt: 'Completa el mapa jerárquico conectando cada regla con su ejemplo o propiedad.',
        centralNode: { label: 'Fracciones (a / b)', icon: '🍰' },
        branches: [
          {
            id: 'prop',
            connectorLabel: 'si numerador < denominador',
            nodeLabel: 'Fracción Propia',
            color: '#06B6D4',
            children: [
              {
                id: 's_prop',
                connectorLabel: 'entonces siempre',
                nodeLabel: 'Valor respecto a 1',
                isSlot: true,
                correctTokenId: 'tok_lt1',
                attributeClue: 'Como el numerador es menor, no completa una unidad entera.',
              },
            ],
          },
          {
            id: 'eq',
            connectorLabel: 'todo par equivalente',
            nodeLabel: 'Equivalentes',
            color: '#6366F1',
            children: [
              {
                id: 's_eq',
                connectorLabel: 'si multiplicas a y b por k',
                nodeLabel: 'Ejemplo para 2/3',
                isSlot: true,
                correctTokenId: 'tok_eq23',
                attributeClue: 'Busca la fracción que se obtiene multiplicando 2 y 3 por el mismo número.',
              },
            ],
          },
          {
            id: 'irr',
            connectorLabel: 'ningún divisor común > 1',
            nodeLabel: 'Irreducible',
            color: '#84CC16',
            children: [
              {
                id: 's_irr',
                connectorLabel: 'ejemplo exacto',
                nodeLabel: 'No simplificable',
                isSlot: true,
                correctTokenId: 'tok_irr',
                attributeClue: 'Numerador y denominador son primos entre sí.',
              },
            ],
          },
        ],
        tokens: shuffle([
          { id: 'tok_lt1', label: 'vale menos que 1', explanation: 'Toda fracción propia es menor que la unidad.' },
          { id: 'tok_eq23', label: '6/9', explanation: '2×3 = 6 y 3×3 = 9, luego 6/9 es equivalente a 2/3.' },
          { id: 'tok_irr', label: '5/7', explanation: '5 y 7 solo comparten el divisor 1.' },
          { id: 'tok_trap', label: '4/8', explanation: '4/8 se puede simplificar entre 4 hasta 1/2.' },
        ]),
        hintLevel1: 'Lee el conector lógico de cada rama ("si...", "todo...", "ningún...") para deducir la respuesta.',
        hintLevel2: 'Para 2/3, prueba multiplicar arriba y abajo por 3.',
        explanationSuccess: '¡Excelente mapa conceptual con conectores lógicos sobre fracciones!',
        lomloeCriterion: 'CE.MAT.4.2',
      };
    }
    return CURATED_LOGIC_CHALLENGES.find((c) => c.id === 'c3_mindmap_conectores_maestro') as MindmapChallengeSpec;
  }

  if (kind === 'carroll') {
    const isPrimeGrid = Math.random() < 0.55;
    if (isPrimeGrid) {
      const bound = 15;
      const itemsPool = [
        { n: 7, prime: true },
        { n: 11, prime: true },
        { n: 9, prime: false },
        { n: 12, prime: false },
        { n: 17, prime: true },
        { n: 23, prime: true },
        { n: 18, prime: false },
        { n: 21, prime: false },
      ];
      const chosen = shuffle(itemsPool).slice(0, 6);
      return {
        kind: 'carroll',
        id: uid('proc_c3_car_p'),
        grade,
        curso,
        level,
        title: `Tabla de Carroll: Primos vs Compuestos (< ${bound} / ≥ ${bound})`,
        prompt: 'Clasifica cada número natural comprobando si es Primo o Compuesto y su tamaño.',
        rowHeaders: [
          { label: `Menor que ${bound}`, ruleDesc: `< ${bound}` },
          { label: `${bound} o mayor`, ruleDesc: `≥ ${bound}` },
        ],
        colHeaders: [
          { label: 'Número Primo', ruleDesc: 'Exactamente 2 divisores (1 y él mismo)' },
          { label: 'Número Compuesto', ruleDesc: 'Tiene más de 2 divisores' },
        ],
        items: chosen.map((x, idx) => ({
          id: `cp_${idx}`,
          label: String(x.n),
          targetCell: (x.n < bound
            ? x.prime
              ? 'r0c0'
              : 'r0c1'
            : x.prime
            ? 'r1c0'
            : 'r1c1') as CarrollCellId,
          rowExplain: `${x.n} es ${x.n < bound ? `menor que ${bound}` : `mayor o igual que ${bound}`}.`,
          colExplain: x.prime
            ? `${x.n} solo se divide entre 1 y ${x.n}.`
            : `${x.n} tiene otros divisores (como 2 o 3).`,
        })),
        hintLevel1: 'Cuidado con números impares como el 9 o el 21: son impares pero compuestos (múltiplos de 3).',
        hintLevel2: 'Comprueba si el número se divide por 2, 3 o 5 antes de decidir si es primo.',
        explanationSuccess: '¡Gran análisis de primalidad en tabla de doble entrada!',
        lomloeCriterion: 'CE.MAT.4.2',
      };
    }
    return CURATED_LOGIC_CHALLENGES.find((c) => c.id === 'c3_carroll_fracciones_experto') as CarrollChallengeSpec;
  }

  // Venn Ciclo 3: alternate between Cardinality deduction and 3-set Venn
  if (level === 'experto' || (level === 'maestro' && Math.random() < 0.45)) {
    const both = Math.floor(Math.random() * 5) + 3; // 3..7
    const onlyA = Math.floor(Math.random() * 7) + 5; // 5..11
    const onlyB = Math.floor(Math.random() * 7) + 4; // 4..10
    const out = Math.floor(Math.random() * 4) + 1; // 1..4
    const totalA = onlyA + both;
    const totalB = onlyB + both;
    const totalClass = onlyA + both + onlyB + out;

    const themes = [
      { a: 'Ajedrez', b: 'Robótica', verb: 'participan en' },
      { a: 'Música', b: 'Teatro', verb: 'van a' },
      { a: 'Baloncesto', b: 'Atletismo', verb: 'entrenan en' },
    ];
    const th = pickRandom(themes);
    const distractors = Array.from(
      new Set([onlyA, onlyB, both, out, totalA, totalB, onlyA + onlyB])
    ).sort((x, y) => x - y);

    return {
      kind: 'venn',
      id: uid('proc_c3_card'),
      grade,
      curso,
      level,
      title: `Deducción de cardinalidad: ${th.a} y ${th.b}`,
      prompt: `En un grupo de ${totalClass} estudiantes: ${totalA} ${th.verb} ${th.a}, ${totalB} ${th.verb} ${th.b} y ${both} hacen AMBOS. Coloca el número exacto en cada zona.`,
      variant: 'cardinality',
      sets: [
        { id: 'A', label: `${th.a} (${totalA} total)`, ruleDesc: `Solo ${th.a} + Ambos = ${totalA}`, color: '#06B6D4' },
        { id: 'B', label: `${th.b} (${totalB} total)`, ruleDesc: `Solo ${th.b} + Ambos = ${totalB}`, color: '#6366F1' },
      ],
      outsideLabel: 'Ninguno de los dos',
      items: [],
      cardinalityTotal: totalClass,
      cardinalityZones: [
        {
          region: 'AB',
          label: 'Ambos',
          expectedValue: both,
          hint: `El enunciado indica que ${both} hacen ambos.`,
        },
        {
          region: 'A',
          label: `Solo ${th.a}`,
          expectedValue: onlyA,
          hint: `${totalA} en ${th.a} menos ${both} de ambos = ${onlyA}.`,
        },
        {
          region: 'B',
          label: `Solo ${th.b}`,
          expectedValue: onlyB,
          hint: `${totalB} en ${th.b} menos ${both} de ambos = ${onlyB}.`,
        },
        {
          region: 'OUT',
          label: 'Ninguno',
          expectedValue: out,
          hint: `${totalClass} en total menos (${onlyA} + ${both} + ${onlyB}) = ${out}.`,
        },
      ],
      cardinalityOptions: distractors,
      hintLevel1: 'Coloca primero la intersección central y réstala al total de cada actividad.',
      hintLevel2: `Dentro de los dos círculos habrá ${onlyA + both + onlyB} estudiantes en total.`,
      explanationSuccess: `¡Deducción perfecta! ${onlyA} + ${both} + ${onlyB} + ${out} = ${totalClass} estudiantes.`,
      lomloeCriterion: 'CE.MAT.4.2',
    };
  }

  // 3-set Venn procedural: Múltiplos de 2, 3 y 5
  const pool3 = shuffle([30, 15, 10, 6, 4, 9, 25, 7, 12, 20, 11]).slice(0, 6);
  const ensured = Array.from(new Set([30, 6, 10, 15, 4, 7, ...pool3])).slice(0, 6);

  return {
    kind: 'venn',
    id: uid('proc_c3_v3'),
    grade,
    curso,
    level,
    title: 'Diagrama triple: Múltiplos de 2, 3 y 5',
    prompt: 'Ubica cada número en una de las 8 regiones según sea divisible entre 2, entre 3 y/o entre 5.',
    variant: 'intersect_3',
    sets: [
      { id: 'A', label: 'Múltiplo de 2', ruleDesc: 'Número par', color: '#06B6D4' },
      { id: 'B', label: 'Múltiplo de 3', ruleDesc: 'Suma de cifras múltiplo de 3', color: '#6366F1' },
      { id: 'C', label: 'Múltiplo de 5', ruleDesc: 'Acaba en 0 o en 5', color: '#84CC16' },
    ],
    outsideLabel: 'Ninguno de los 3',
    items: shuffle(ensured).map((n, idx) => {
      const inA = n % 2 === 0;
      const inB = n % 3 === 0;
      const inC = n % 5 === 0;
      const targetRegion: VennRegionId =
        inA && inB && inC
          ? 'ABC'
          : inA && inB
          ? 'AB'
          : inA && inC
          ? 'AC'
          : inB && inC
          ? 'BC'
          : inA
          ? 'A'
          : inB
          ? 'B'
          : inC
          ? 'C'
          : 'OUT';
      const satisfies: ('A' | 'B' | 'C')[] = [];
      if (inA) satisfies.push('A');
      if (inB) satisfies.push('B');
      if (inC) satisfies.push('C');
      return {
        id: `v3_${idx}`,
        label: String(n),
        targetRegion,
        satisfies,
        satisfiesReasons: {
          ...(inA ? { A: `${n} es par (múltiplo de 2).` } : {}),
          ...(inB ? { B: `${n} es divisible entre 3.` } : {}),
          ...(inC ? { C: `${n} termina en ${n % 10}, múltiplo de 5.` } : {}),
        },
        missingReasons: {
          ...(!inA ? { A: `${n} es impar, no es múltiplo de 2.` } : {}),
          ...(!inB ? { B: `${n} no es divisible exactamente entre 3.` } : {}),
          ...(!inC ? { C: `${n} no termina en 0 ni en 5.` } : {}),
        },
      };
    }),
    hintLevel1: 'Un número que termina en 0 ya cumple ser múltiplo de 2 y de 5; comprueba solo si también se divide entre 3.',
    hintLevel2: 'El 30 es divisible por 2, por 3 y por 5, así que va en el centro donde coinciden los tres círculos.',
    explanationSuccess: '¡Brillante dominio de criterios de divisibilidad simultáneos en 3 conjuntos!',
    lomloeCriterion: 'CE.MAT.4.2',
  };
}

// ---------------------------------------------------------------------------
// CONVERSIÓN DE PROPUESTAS DOCENTES / EDITORES / ADMINS A RETOS JUGABLES
// ---------------------------------------------------------------------------
export function convertProposalsToLogicChallenges(
  proposals: CurriculumProposal[],
  cursoFilter?: string
): LogicVisualChallenge[] {
  const out: LogicVisualChallenge[] = [];
  const normFilter = cursoFilter ? normalizeCursoKey(cursoFilter) : null;

  for (const prop of proposals) {
    if (prop.modulo !== 'logica_conjuntos') continue;
    if (prop.estado !== 'aprobada_ia' && prop.estado !== 'aprobada') continue;
    const propCurso = normalizeCursoKey(prop.curso);
    if (normFilter && propCurso !== normFilter) continue;

    const payload = parseProposalJsonSafe(prop.datosActividadJson);
    const grade = cursoToGrade(propCurso);
    const level: LogicDifficultyLevel =
      (['aprendiz', 'explorador', 'experto', 'maestro'].includes(payload.level)
        ? payload.level
        : 'explorador') as LogicDifficultyLevel;

    if (prop.tipologia === 'venn_logica') {
      const setsRaw = Array.isArray(payload.sets) ? payload.sets : [];
      const itemsRaw = Array.isArray(payload.items) ? payload.items : [];
      if (setsRaw.length === 0) continue;
      out.push({
        kind: 'venn',
        id: `custom_${prop.id}`,
        grade,
        curso: propCurso as CursoPrimaria,
        level,
        title: prop.tituloActividad || payload.title || 'Reto Venn personalizado',
        prompt: payload.prompt || prop.descripcionDetallada || 'Clasifica los elementos en el diagrama de Venn.',
        variant: payload.variant || (setsRaw.length === 3 ? 'intersect_3' : setsRaw.length === 2 ? 'intersect_2' : 'single'),
        sets: setsRaw.map((s: any, idx: number) => ({
          id: (['A', 'B', 'C'][idx] || 'A') as 'A' | 'B' | 'C',
          label: String(s.label || `Conjunto ${idx + 1}`),
          ruleDesc: String(s.ruleDesc || s.label || ''),
          color: String(s.color || ['#2563EB', '#10B981', '#F59E0B'][idx] || '#2563EB'),
          negRule: Boolean(s.negRule),
        })),
        outsideLabel: String(payload.outsideLabel || 'Fuera de los conjuntos'),
        items: itemsRaw.map((it: any, idx: number) => ({
          id: String(it.id || `ci_${idx}`),
          label: String(it.label || ''),
          targetRegion: (it.targetRegion || 'A') as VennRegionId,
          satisfies: Array.isArray(it.satisfies)
            ? it.satisfies
            : String(it.targetRegion || '')
                .split('')
                .filter((ch) => ch === 'A' || ch === 'B' || ch === 'C') as ('A' | 'B' | 'C')[],
          hintText: it.hintText ? String(it.hintText) : undefined,
        })),
        discoverOptions: Array.isArray(payload.discoverOptions) ? payload.discoverOptions : undefined,
        discoverCorrectIndex:
          typeof payload.discoverCorrectIndex === 'number' ? payload.discoverCorrectIndex : undefined,
        cardinalityTotal:
          typeof payload.cardinalityTotal === 'number' ? payload.cardinalityTotal : undefined,
        cardinalityZones: Array.isArray(payload.cardinalityZones) ? payload.cardinalityZones : undefined,
        cardinalityOptions: Array.isArray(payload.cardinalityOptions) ? payload.cardinalityOptions : undefined,
        hintLevel1: String(payload.hintLevel1 || 'Comprueba cada etiqueta antes de colocar la ficha.'),
        hintLevel2: String(payload.hintLevel2 || 'Si cumple dos reglas a la vez, colócalo en la intersección.'),
        explanationSuccess: String(
          payload.explanationSuccess || '¡Excelente clasificación creada por tu equipo docente!'
        ),
        lomloeCriterion: grade <= 2 ? 'CE.MAT.2.1' : 'CE.MAT.4.2',
        isCustomProposal: true,
      });
    } else if (prop.tipologia === 'mindmap_logica') {
      const branchesRaw = Array.isArray(payload.branches) ? payload.branches : [];
      const tokensRaw = Array.isArray(payload.tokens) ? payload.tokens : [];
      if (branchesRaw.length === 0) continue;
      out.push({
        kind: 'mindmap',
        id: `custom_${prop.id}`,
        grade,
        curso: propCurso as CursoPrimaria,
        level,
        title: prop.tituloActividad || 'Mapa mental personalizado',
        prompt: payload.prompt || prop.descripcionDetallada || 'Completa las ramas del mapa conceptual.',
        centralNode: {
          label: String(payload.centralLabel || prop.tituloActividad || 'Tema central'),
          icon: String(payload.centralIcon || '🧠'),
        },
        branches: branchesRaw.map((b: any, idx: number) => ({
          id: String(b.id || `cb_${idx}`),
          connectorLabel: String(b.connectorLabel || ''),
          nodeLabel: String(b.nodeLabel || `Rama ${idx + 1}`),
          color: String(b.color || ['#2563EB', '#10B981', '#F59E0B', '#A855F7'][idx % 4]),
          children: [
            {
              id: `slot_${idx}`,
              connectorLabel: String(b.childConnector || 'ejemplo'),
              nodeLabel: String(b.slotLabel || 'Completa aquí'),
              isSlot: true,
              correctTokenId: String(b.correctTokenId || `tok_${idx}`),
              attributeClue: b.clue ? String(b.clue) : undefined,
            },
          ],
        })),
        tokens: tokensRaw.map((t: any, idx: number) => ({
          id: String(t.id || `tok_${idx}`),
          label: String(t.label || ''),
          explanation: String(t.explanation || 'Encaja en la relación indicada por el conector.'),
        })),
        hintLevel1: String(payload.hintLevel1 || 'Lee cada conector desde el nodo central.'),
        hintLevel2: String(payload.hintLevel2 || 'Relaciona el concepto de la rama con la ficha más precisa.'),
        explanationSuccess: String(payload.explanationSuccess || '¡Mapa conceptual completado!'),
        lomloeCriterion: grade <= 2 ? 'CE.MAT.2.1' : 'CE.MAT.4.2',
        isCustomProposal: true,
      });
    } else if (prop.tipologia === 'carroll_logica') {
      const itemsRaw = Array.isArray(payload.items) ? payload.items : [];
      if (!payload.row0 || !payload.row1 || !payload.col0 || !payload.col1 || itemsRaw.length === 0) {
        continue;
      }
      out.push({
        kind: 'carroll',
        id: `custom_${prop.id}`,
        grade,
        curso: propCurso as CursoPrimaria,
        level,
        title: prop.tituloActividad || 'Diagrama de Carroll personalizado',
        prompt: payload.prompt || prop.descripcionDetallada || 'Clasifica cada elemento en la tabla de doble entrada.',
        rowHeaders: [
          { label: String(payload.row0), ruleDesc: String(payload.row0Desc || payload.row0) },
          { label: String(payload.row1), ruleDesc: String(payload.row1Desc || payload.row1) },
        ],
        colHeaders: [
          { label: String(payload.col0), ruleDesc: String(payload.col0Desc || payload.col0) },
          { label: String(payload.col1), ruleDesc: String(payload.col1Desc || payload.col1) },
        ],
        items: itemsRaw.map((it: any, idx: number) => ({
          id: String(it.id || `ci_${idx}`),
          label: String(it.label || ''),
          targetCell: (['r0c0', 'r0c1', 'r1c0', 'r1c1'].includes(it.targetCell)
            ? it.targetCell
            : 'r0c0') as CarrollCellId,
          rowExplain: String(it.rowExplain || 'Revisa el criterio de la fila.'),
          colExplain: String(it.colExplain || 'Revisa el criterio de la columna.'),
        })),
        hintLevel1: String(payload.hintLevel1 || 'Comprueba primero la fila y luego la columna.'),
        hintLevel2: String(payload.hintLevel2 || 'Cada celda combina exactamente un criterio horizontal y uno vertical.'),
        explanationSuccess: String(payload.explanationSuccess || '¡Tabla de doble entrada completada!'),
        lomloeCriterion: grade <= 2 ? 'CE.MAT.2.1' : 'CE.MAT.4.2',
        isCustomProposal: true,
      });
    }
  }

  return out;
}

// ---------------------------------------------------------------------------
// CONSTRUCTOR DE SESIÓN ADAPTADA POR CURSO, NIVEL Y ORGANIZADOR
// ---------------------------------------------------------------------------
export function buildLogicVisualSession(options: {
  grade: number;
  level: LogicDifficultyLevel;
  organizerFilter: 'all' | LogicOrganizerKind;
  count?: number;
  customProposals?: CurriculumProposal[];
}): LogicVisualChallenge[] {
  const { grade, level, organizerFilter, count = 5, customProposals = [] } = options;
  const cycle = grade <= 2 ? 1 : grade <= 4 ? 2 : 3;
  const minG = cycle === 1 ? 1 : cycle === 2 ? 3 : 5;
  const maxG = cycle === 1 ? 2 : cycle === 2 ? 4 : 6;

  const customChallenges = convertProposalsToLogicChallenges(customProposals, gradeToCurso(grade)).filter(
    (c) => organizerFilter === 'all' || c.kind === organizerFilter
  );

  const curatedMatches = CURATED_LOGIC_CHALLENGES.filter((c) => {
    if (c.grade < minG || c.grade > maxG) return false;
    if (organizerFilter !== 'all' && c.kind !== organizerFilter) return false;
    return true;
  });

  // Prioritize same-level curated + custom, then adjacent levels
  const exactCurated = curatedMatches.filter((c) => c.level === level);
  const otherCurated = curatedMatches.filter((c) => c.level !== level);

  const result: LogicVisualChallenge[] = [];
  const usedIds = new Set<string>();

  for (const c of [...customChallenges, ...shuffle(exactCurated), ...shuffle(otherCurated)]) {
    if (result.length >= Math.min(count, 2) && result.length >= customChallenges.length) break;
    if (!usedIds.has(c.id)) {
      usedIds.add(c.id);
      result.push(c);
    }
  }

  const kindsRotation: LogicOrganizerKind[] =
    organizerFilter !== 'all'
      ? [organizerFilter]
      : cycle === 1
      ? ['venn', 'mindmap', 'venn', 'carroll', 'venn']
      : ['venn', 'mindmap', 'carroll', 'venn', 'mindmap'];

  let safety = 0;
  while (result.length < count && safety < 30) {
    safety += 1;
    const nextKind = kindsRotation[result.length % kindsRotation.length];
    const generated =
      cycle === 1
        ? genCiclo1Procedural(grade, level, nextKind)
        : cycle === 2
        ? genCiclo2Procedural(grade, level, nextKind)
        : genCiclo3Procedural(grade, level, nextKind);
    if (!usedIds.has(generated.id)) {
      usedIds.add(generated.id);
      result.push(generated);
    }
  }

  return result.slice(0, count);
}
