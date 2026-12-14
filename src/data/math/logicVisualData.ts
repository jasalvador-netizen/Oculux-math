import type { CursoPrimaria } from './types';

export type LogicDifficultyLevel = 'aprendiz' | 'explorador' | 'experto' | 'maestro';
export type LogicOrganizerKind = 'venn' | 'mindmap' | 'carroll';

export type VennVariant =
  | 'single'
  | 'disjoint'
  | 'intersect_2'
  | 'subset'
  | 'intersect_3'
  | 'discover_label'
  | 'cardinality';

export type VennRegionId = 'A' | 'B' | 'C' | 'AB' | 'AC' | 'BC' | 'ABC' | 'OUT';
export type CarrollCellId = 'r0c0' | 'r0c1' | 'r1c0' | 'r1c1';

export type LogicShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'rectangle'
  | 'pentagon'
  | 'hexagon'
  | 'diamond';

export type LogicColorKind = 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange';

export interface LogicShapeVisual {
  kind: 'shape';
  shape: LogicShapeKind;
  color: LogicColorKind;
  size: 'big' | 'small';
}

export interface LogicEmojiVisual {
  kind: 'emoji';
  emoji: string;
}

export type LogicTokenVisual = LogicShapeVisual | LogicEmojiVisual;

export interface VennSetDef {
  id: 'A' | 'B' | 'C';
  label: string;
  ruleDesc: string;
  color: string;
  negRule?: boolean;
}

export interface VennItemSpec {
  id: string;
  label: string;
  visual?: LogicTokenVisual;
  targetRegion: VennRegionId;
  satisfies: ('A' | 'B' | 'C')[];
  missingReasons?: Partial<Record<'A' | 'B' | 'C', string>>;
  satisfiesReasons?: Partial<Record<'A' | 'B' | 'C', string>>;
  hintText?: string;
}

export interface VennCardinalityZone {
  region: VennRegionId;
  label: string;
  expectedValue: number;
  hint: string;
}

export interface VennChallengeSpec {
  kind: 'venn';
  id: string;
  grade: number;
  curso: CursoPrimaria;
  level: LogicDifficultyLevel;
  title: string;
  prompt: string;
  variant: VennVariant;
  sets: VennSetDef[];
  outsideLabel?: string;
  items: VennItemSpec[];
  // For variant === 'discover_label'
  discoverOptions?: string[];
  discoverCorrectIndex?: number;
  discoverExplain?: string;
  // For variant === 'cardinality'
  cardinalityTotal?: number;
  cardinalityZones?: VennCardinalityZone[];
  cardinalityOptions?: number[];
  hintLevel1: string;
  hintLevel2: string;
  explanationSuccess: string;
  lomloeCriterion: string;
  isCustomProposal?: boolean;
}

export interface MindmapSubNodeSpec {
  id: string;
  connectorLabel?: string;
  nodeLabel: string;
  isSlot?: boolean;
  correctTokenId?: string;
  attributeClue?: string;
}

export interface MindmapBranchSpec {
  id: string;
  connectorLabel?: string;
  nodeLabel: string;
  color: string;
  isSlot?: boolean;
  correctTokenId?: string;
  attributeClue?: string;
  children?: MindmapSubNodeSpec[];
}

export interface MindmapTokenSpec {
  id: string;
  label: string;
  visual?: LogicTokenVisual;
  explanation: string;
}

export interface MindmapChallengeSpec {
  kind: 'mindmap';
  id: string;
  grade: number;
  curso: CursoPrimaria;
  level: LogicDifficultyLevel;
  title: string;
  prompt: string;
  centralNode: { label: string; icon: string };
  branches: MindmapBranchSpec[];
  tokens: MindmapTokenSpec[];
  hintLevel1: string;
  hintLevel2: string;
  explanationSuccess: string;
  lomloeCriterion: string;
  isCustomProposal?: boolean;
}

export interface CarrollHeaderSpec {
  label: string;
  ruleDesc: string;
}

export interface CarrollItemSpec {
  id: string;
  label: string;
  visual?: LogicTokenVisual;
  targetCell: CarrollCellId;
  rowExplain: string;
  colExplain: string;
}

export interface CarrollChallengeSpec {
  kind: 'carroll';
  id: string;
  grade: number;
  curso: CursoPrimaria;
  level: LogicDifficultyLevel;
  title: string;
  prompt: string;
  rowHeaders: [CarrollHeaderSpec, CarrollHeaderSpec];
  colHeaders: [CarrollHeaderSpec, CarrollHeaderSpec];
  items: CarrollItemSpec[];
  hintLevel1: string;
  hintLevel2: string;
  explanationSuccess: string;
  lomloeCriterion: string;
  isCustomProposal?: boolean;
}

export type LogicVisualChallenge =
  | VennChallengeSpec
  | MindmapChallengeSpec
  | CarrollChallengeSpec;

export const LOGIC_DIFFICULTY_META: Record<
  LogicDifficultyLevel,
  { id: LogicDifficultyLevel; label: string; badge: string; desc: string }
> = {
  aprendiz: {
    id: 'aprendiz',
    label: 'Aprendiz',
    badge: 'Nivel 1',
    desc: 'Atributos directos y conjuntos iniciales con pistas guiadas.',
  },
  explorador: {
    id: 'explorador',
    label: 'Explorador',
    badge: 'Nivel 2',
    desc: 'Intersecciones, inclusiones y mapas conceptuales radiales.',
  },
  experto: {
    id: 'experto',
    label: 'Experto',
    badge: 'Nivel 3',
    desc: 'Elementos fuera de conjunto, tablas de Carroll y regla oculta.',
  },
  maestro: {
    id: 'maestro',
    label: 'Maestro',
    badge: 'Nivel 4',
    desc: '3 conjuntos secantes, deducción de cardinalidad y conectores lógicos.',
  },
};

export const SHAPE_COLOR_HEX: Record<LogicColorKind, { fill: string; stroke: string; labelEs: string }> = {
  red: { fill: '#EF4444', stroke: '#991B1B', labelEs: 'rojo' },
  blue: { fill: '#3B82F6', stroke: '#1E40AF', labelEs: 'azul' },
  yellow: { fill: '#FACC15', stroke: '#A16207', labelEs: 'amarillo' },
  green: { fill: '#22C55E', stroke: '#166534', labelEs: 'verde' },
  purple: { fill: '#A855F7', stroke: '#6B21A8', labelEs: 'morado' },
  orange: { fill: '#F97316', stroke: '#9A3412', labelEs: 'naranja' },
};

export const CURATED_LOGIC_CHALLENGES: LogicVisualChallenge[] = [
  // =========================================================================
  // CICLO 1 (1º y 2º Primaria): Bloques lógicos, atributos + / -, descubrir etiqueta, mini-mapas
  // =========================================================================
  {
    kind: 'venn',
    id: 'c1_venn_triangulos_aprendiz',
    grade: 1,
    curso: '1º Primaria',
    level: 'aprendiz',
    title: 'La isla de los triángulos',
    prompt: 'Coloca dentro del aro solo los bloques que SÍ son triángulos. Deja fuera los demás.',
    variant: 'single',
    sets: [
      {
        id: 'A',
        label: 'Es triángulo (3 lados)',
        ruleDesc: 'Tiene 3 lados rectos y 3 esquinas',
        color: '#FF6B6B',
      },
    ],
    outsideLabel: 'NO es triángulo',
    items: [
      {
        id: 'i1',
        label: 'Triángulo rojo',
        visual: { kind: 'shape', shape: 'triangle', color: 'red', size: 'big' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Tiene 3 lados rectos, así que es triángulo.' },
      },
      {
        id: 'i2',
        label: 'Círculo azul',
        visual: { kind: 'shape', shape: 'circle', color: 'blue', size: 'big' },
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: 'Es redondo y no tiene 3 lados rectos.' },
      },
      {
        id: 'i3',
        label: 'Triángulo amarillo',
        visual: { kind: 'shape', shape: 'triangle', color: 'yellow', size: 'small' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Aunque sea pequeño y amarillo, tiene 3 lados.' },
      },
      {
        id: 'i4',
        label: 'Cuadrado verde',
        visual: { kind: 'shape', shape: 'square', color: 'green', size: 'big' },
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: 'Tiene 4 lados iguales, no 3.' },
      },
      {
        id: 'i5',
        label: 'Triángulo azul',
        visual: { kind: 'shape', shape: 'triangle', color: 'blue', size: 'big' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Tiene 3 lados rectos y 3 esquinas.' },
      },
    ],
    hintLevel1: 'Cuenta cuántos lados rectos tiene cada figura antes de moverla.',
    hintLevel2: 'Dentro del aro solo entran las figuras de 3 lados; círculos y cuadrados van fuera.',
    explanationSuccess: '¡Genial! Todos los triángulos tienen 3 lados, sin importar su color o tamaño.',
    lomloeCriterion: 'CE.MAT.2.1',
  },
  {
    kind: 'venn',
    id: 'c1_venn_negacion_explorador',
    grade: 1,
    curso: '1º Primaria',
    level: 'explorador',
    title: 'Atributo negativo: NO es azul',
    prompt: 'Atención a la regla negativa: mete en el aro solo las piezas que NO son azules.',
    variant: 'single',
    sets: [
      {
        id: 'A',
        label: 'NO es azul',
        ruleDesc: 'Cualquier pieza que no tenga color azul',
        color: '#4ECDC4',
        negRule: true,
      },
    ],
    outsideLabel: 'Sí es azul',
    items: [
      {
        id: 'n1',
        label: 'Círculo rojo',
        visual: { kind: 'shape', shape: 'circle', color: 'red', size: 'big' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Es de color rojo, por eso cumple "NO es azul".' },
      },
      {
        id: 'n2',
        label: 'Triángulo azul',
        visual: { kind: 'shape', shape: 'triangle', color: 'blue', size: 'big' },
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: 'Su color es azul, así que no cumple "NO es azul".' },
      },
      {
        id: 'n3',
        label: 'Cuadrado amarillo',
        visual: { kind: 'shape', shape: 'square', color: 'yellow', size: 'small' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Es amarillo, por lo tanto NO es azul.' },
      },
      {
        id: 'n4',
        label: 'Rectángulo azul',
        visual: { kind: 'shape', shape: 'rectangle', color: 'blue', size: 'big' },
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: 'Aunque es rectángulo, es azul y queda fuera.' },
      },
      {
        id: 'n5',
        label: 'Círculo verde',
        visual: { kind: 'shape', shape: 'circle', color: 'green', size: 'small' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Es verde: cumple perfectamente "NO es azul".' },
      },
    ],
    hintLevel1: 'Fíjate solo en el color de la ficha, no en su forma ni tamaño.',
    hintLevel2: 'Las fichas rojas, amarillas o verdes entran en el aro; las azules quedan fuera.',
    explanationSuccess: '¡Excelente! En lógica, "NO azul" incluye todos los demás colores.',
    lomloeCriterion: 'CE.MAT.2.1',
  },
  {
    kind: 'venn',
    id: 'c1_venn_discover_experto',
    grade: 2,
    curso: '2º Primaria',
    level: 'experto',
    title: 'Descubre la etiqueta oculta',
    prompt: 'Observa qué hay dentro del aro y qué quedó fuera. ¿Qué etiqueta secreta define al conjunto?',
    variant: 'discover_label',
    sets: [
      {
        id: 'A',
        label: '??? (Etiqueta oculta)',
        ruleDesc: 'Observa los objetos de dentro y fuera',
        color: '#F59E0B',
      },
    ],
    outsideLabel: 'Fuera del conjunto',
    items: [
      {
        id: 'd1',
        label: 'Coche',
        visual: { kind: 'emoji', emoji: '🚗' },
        targetRegion: 'A',
        satisfies: ['A'],
      },
      {
        id: 'd2',
        label: 'Autobús',
        visual: { kind: 'emoji', emoji: '🚌' },
        targetRegion: 'A',
        satisfies: ['A'],
      },
      {
        id: 'd3',
        label: 'Camión',
        visual: { kind: 'emoji', emoji: '🚚' },
        targetRegion: 'A',
        satisfies: ['A'],
      },
      {
        id: 'd4',
        label: 'Bicicleta',
        visual: { kind: 'emoji', emoji: '🚲' },
        targetRegion: 'OUT',
        satisfies: [],
      },
      {
        id: 'd5',
        label: 'Avión',
        visual: { kind: 'emoji', emoji: '✈️' },
        targetRegion: 'OUT',
        satisfies: [],
      },
    ],
    discoverOptions: [
      'Tiene 4 ruedas',
      'Vuela por el cielo',
      'Tiene 2 ruedas',
      'Es un animal',
    ],
    discoverCorrectIndex: 0,
    discoverExplain: 'El coche, el autobús y el camión tienen 4 o más ruedas; la bicicleta tiene 2 y el avión vuela.',
    hintLevel1: 'Compara los vehículos de dentro (coche, autobús, camión) con la bicicleta de fuera.',
    hintLevel2: 'Cuenta las ruedas: ¿por qué la bicicleta quedó fuera si también es un vehículo?',
    explanationSuccess: '¡Adivinaste la regla oculta! Todos los vehículos de dentro tienen 4 ruedas (o más) y circulan por carretera.',
    lomloeCriterion: 'CE.MAT.2.1',
  },
  {
    kind: 'mindmap',
    id: 'c1_mindmap_formas_aprendiz',
    grade: 1,
    curso: '1º Primaria',
    level: 'aprendiz',
    title: 'Mapa visual de formas',
    prompt: 'Completa las ramas del mapa mental colocando cada ficha en su familia geométrica.',
    centralNode: { label: 'Bloques lógicos', icon: '🧩' },
    branches: [
      {
        id: 'b1',
        connectorLabel: 'sin esquinas',
        nodeLabel: 'Línea curva',
        color: '#FF6B6B',
        children: [
          {
            id: 's1',
            nodeLabel: 'Ejemplo redondo',
            isSlot: true,
            correctTokenId: 'tok_circle',
            attributeClue: 'No tiene lados rectos ni esquinas.',
          },
        ],
      },
      {
        id: 'b2',
        connectorLabel: '3 lados',
        nodeLabel: 'Triángulos',
        color: '#4ECDC4',
        children: [
          {
            id: 's2',
            nodeLabel: 'Ejemplo de 3 lados',
            isSlot: true,
            correctTokenId: 'tok_triangle',
            attributeClue: 'Tiene 3 lados rectos y 3 picos.',
          },
        ],
      },
      {
        id: 'b3',
        connectorLabel: '4 lados iguales',
        nodeLabel: 'Cuadrados',
        color: '#F59E0B',
        children: [
          {
            id: 's3',
            nodeLabel: 'Ejemplo de 4 lados',
            isSlot: true,
            correctTokenId: 'tok_square',
            attributeClue: 'Tiene 4 lados iguales y 4 esquinas iguales.',
          },
        ],
      },
    ],
    tokens: [
      {
        id: 'tok_circle',
        label: 'Círculo rojo',
        visual: { kind: 'shape', shape: 'circle', color: 'red', size: 'big' },
        explanation: 'El círculo está formado por una línea curva cerrada sin esquinas.',
      },
      {
        id: 'tok_triangle',
        label: 'Triángulo azul',
        visual: { kind: 'shape', shape: 'triangle', color: 'blue', size: 'big' },
        explanation: 'El triángulo tiene 3 lados rectos.',
      },
      {
        id: 'tok_square',
        label: 'Cuadrado amarillo',
        visual: { kind: 'shape', shape: 'square', color: 'yellow', size: 'big' },
        explanation: 'El cuadrado tiene 4 lados exactamente iguales.',
      },
    ],
    hintLevel1: 'Lee el conector de cada rama ("sin esquinas", "3 lados", "4 lados iguales").',
    hintLevel2: 'El círculo va en "Línea curva", el triángulo en "3 lados" y el cuadrado en "4 lados iguales".',
    explanationSuccess: '¡Mapa mental completo! Has organizado las formas observando sus lados y esquinas.',
    lomloeCriterion: 'CE.MAT.2.1',
  },
  {
    kind: 'venn',
    id: 'c1_venn_interseccion_maestro',
    grade: 2,
    curso: '2º Primaria',
    level: 'maestro',
    title: 'Doble condición: rojo y no es círculo',
    prompt: 'Coloca cada ficha en su zona: A (Es rojo), B (NO es círculo), el centro (cumple las dos) o fuera.',
    variant: 'intersect_2',
    sets: [
      { id: 'A', label: 'Es rojo', ruleDesc: 'Color rojo', color: '#EF4444' },
      { id: 'B', label: 'NO es círculo', ruleDesc: 'Tiene lados rectos', color: '#3B82F6', negRule: true },
    ],
    outsideLabel: 'Ni rojo ni lados rectos',
    items: [
      {
        id: 'm1',
        label: 'Triángulo rojo',
        visual: { kind: 'shape', shape: 'triangle', color: 'red', size: 'big' },
        targetRegion: 'AB',
        satisfies: ['A', 'B'],
        satisfiesReasons: { A: 'Es rojo.', B: 'No es círculo (es triángulo).' },
      },
      {
        id: 'm2',
        label: 'Círculo rojo',
        visual: { kind: 'shape', shape: 'circle', color: 'red', size: 'big' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Es rojo.' },
        missingReasons: { B: 'Sí es un círculo, por eso no cumple "NO es círculo".' },
      },
      {
        id: 'm3',
        label: 'Cuadrado verde',
        visual: { kind: 'shape', shape: 'square', color: 'green', size: 'big' },
        targetRegion: 'B',
        satisfies: ['B'],
        satisfiesReasons: { B: 'No es círculo (es cuadrado).' },
        missingReasons: { A: 'Es verde, no rojo.' },
      },
      {
        id: 'm4',
        label: 'Círculo azul',
        visual: { kind: 'shape', shape: 'circle', color: 'blue', size: 'small' },
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: 'Es azul, no rojo.', B: 'Sí es círculo, así que tampoco cumple "NO es círculo".' },
      },
    ],
    hintLevel1: 'Pregúntate dos cosas por ficha: ¿es roja? ¿NO es círculo? Si ambas son SÍ, va al centro.',
    hintLevel2: 'El círculo rojo solo cumple A; el cuadrado verde solo cumple B; el círculo azul va fuera.',
    explanationSuccess: '¡Dominas la intersección con negación! Has combinado dos atributos a la vez.',
    lomloeCriterion: 'CE.MAT.2.1',
  },

  // =========================================================================
  // CICLO 2 (3º y 4º Primaria): Intersecciones numéricas/geométricas, subconjuntos, mindmaps 2 niveles
  // =========================================================================
  {
    kind: 'venn',
    id: 'c2_venn_subconjunto_explorador',
    grade: 3,
    curso: '3º Primaria',
    level: 'explorador',
    title: 'Inclusión: Cuadrados dentro de Rectángulos',
    prompt: 'Todo cuadrado también tiene 4 esquinas cuadradas (es un rectángulo especial). Coloca cada figura en el conjunto grande, dentro del subconjunto o fuera.',
    variant: 'subset',
    sets: [
      {
        id: 'A',
        label: 'Rectángulos (4 esquinas iguales)',
        ruleDesc: '4 lados rectos con esquinas cuadradas y lados opuestos paralelos',
        color: '#2563EB',
      },
      {
        id: 'B',
        label: 'Cuadrados (los 4 lados iguales)',
        ruleDesc: '4 esquinas iguales Y además los 4 lados miden lo mismo',
        color: '#10B981',
      },
    ],
    outsideLabel: 'Otras figuras',
    items: [
      {
        id: 's1',
        label: 'Cuadrado azul',
        visual: { kind: 'shape', shape: 'square', color: 'blue', size: 'big' },
        targetRegion: 'B',
        satisfies: ['A', 'B'],
        satisfiesReasons: { A: 'Tiene 4 esquinas iguales.', B: 'Tiene sus 4 lados iguales.' },
      },
      {
        id: 's2',
        label: 'Rectángulo alargado',
        visual: { kind: 'shape', shape: 'rectangle', color: 'orange', size: 'big' },
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: 'Tiene 4 esquinas iguales y lados paralelos.' },
        missingReasons: { B: 'Tiene 2 lados largos y 2 cortos: no tiene los 4 lados iguales.' },
      },
      {
        id: 's3',
        label: 'Rombo (sin esquinas cuadradas)',
        visual: { kind: 'shape', shape: 'diamond', color: 'purple', size: 'big' },
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: 'Sus esquinas no son cuadradas (tiene puntas estrechas y abiertas).' },
      },
      {
        id: 's4',
        label: 'Cuadrado verde',
        visual: { kind: 'shape', shape: 'square', color: 'green', size: 'small' },
        targetRegion: 'B',
        satisfies: ['A', 'B'],
        satisfiesReasons: { A: 'Cumple ser rectángulo.', B: 'Sus 4 lados miden lo mismo.' },
      },
      {
        id: 's5',
        label: 'Triángulo amarillo',
        visual: { kind: 'shape', shape: 'triangle', color: 'yellow', size: 'big' },
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: 'Solo tiene 3 lados, no 4.' },
      },
    ],
    hintLevel1: 'Un subconjunto significa que todo lo que está en el círculo interior también pertenece al exterior.',
    hintLevel2: 'Los cuadrados van en el círculo interior; el rectángulo alargado queda en el anillo exterior.',
    explanationSuccess: '¡Excelente deducción geométrica! Todos los cuadrados forman parte de la familia de los rectángulos.',
    lomloeCriterion: 'CE.MAT.4.2',
  },
  {
    kind: 'mindmap',
    id: 'c2_mindmap_triangulos_explorador',
    grade: 4,
    curso: '4º Primaria',
    level: 'explorador',
    title: 'Mapa radial: Triángulos según sus lados',
    prompt: 'Conecta cada nombre y propiedad visual de los triángulos en este mapa conceptual de 2 niveles.',
    centralNode: { label: 'Triángulos (por sus lados)', icon: '🔺' },
    branches: [
      {
        id: 'br_eq',
        connectorLabel: '3 lados iguales',
        nodeLabel: 'Equilátero',
        color: '#2563EB',
        children: [
          {
            id: 'slot_eq',
            connectorLabel: 'ejemplo',
            nodeLabel: 'Medidas de sus lados',
            isSlot: true,
            correctTokenId: 'tok_eq',
            attributeClue: 'Los tres números de sus lados son exactamente iguales.',
          },
        ],
      },
      {
        id: 'br_iso',
        connectorLabel: '2 lados iguales',
        nodeLabel: 'Isósceles',
        color: '#10B981',
        children: [
          {
            id: 'slot_iso',
            connectorLabel: 'ejemplo',
            nodeLabel: 'Medidas de sus lados',
            isSlot: true,
            correctTokenId: 'tok_iso',
            attributeClue: 'Dos lados miden igual y el tercero es distinto.',
          },
        ],
      },
      {
        id: 'br_esc',
        connectorLabel: '0 lados iguales',
        nodeLabel: 'Escaleno',
        color: '#F59E0B',
        children: [
          {
            id: 'slot_esc',
            connectorLabel: 'ejemplo',
            nodeLabel: 'Medidas de sus lados',
            isSlot: true,
            correctTokenId: 'tok_esc',
            attributeClue: 'Los tres lados tienen longitudes diferentes.',
          },
        ],
      },
    ],
    tokens: [
      {
        id: 'tok_eq',
        label: '6 cm · 6 cm · 6 cm',
        explanation: 'Tiene 3 lados de 6 cm: todos iguales -> Equilátero.',
      },
      {
        id: 'tok_iso',
        label: '7 cm · 7 cm · 4 cm',
        explanation: 'Dos lados miden 7 cm y uno 4 cm -> Isósceles.',
      },
      {
        id: 'tok_esc',
        label: '5 cm · 8 cm · 10 cm',
        explanation: 'Todos sus lados miden distinto -> Escaleno.',
      },
      {
        id: 'tok_trap',
        label: '4 cm · 4 cm · 4 cm · 4 cm',
        explanation: '¡Ojo! Tiene 4 medidas, eso sería un cuadrilátero, no un triángulo.',
      },
    ],
    hintLevel1: 'Cuenta cuántos números se repiten en cada ficha de medidas.',
    hintLevel2: 'Descarta la ficha que tiene 4 medidas (los triángulos solo tienen 3 lados).',
    explanationSuccess: '¡Perfecto! Has clasificado equiláteros, isósceles y escalenos visualmente por la longitud de sus lados.',
    lomloeCriterion: 'CE.MAT.4.2',
  },
  {
    kind: 'carroll',
    id: 'c2_carroll_par_multiplo3_experto',
    grade: 4,
    curso: '4º Primaria',
    level: 'experto',
    title: 'Tabla de Carroll: Pares y Múltiplos de 3',
    prompt: 'Clasifica cada número mirando a la vez su FILA (Par o Impar) y su COLUMNA (Múltiplo de 3 o No).',
    rowHeaders: [
      { label: 'Número Par', ruleDesc: 'Acaba en 0, 2, 4, 6 u 8' },
      { label: 'Número Impar', ruleDesc: 'Acaba en 1, 3, 5, 7 o 9' },
    ],
    colHeaders: [
      { label: 'Múltiplo de 3', ruleDesc: 'Está en la tabla del 3 (o suma de cifras ÷ 3)' },
      { label: 'NO múltiplo de 3', ruleDesc: 'Al dividir entre 3 sobra resto' },
    ],
    items: [
      {
        id: 'k1',
        label: '12',
        targetCell: 'r0c0',
        rowExplain: '12 es par (termina en 2).',
        colExplain: '12 = 3 × 4, así que es múltiplo de 3.',
      },
      {
        id: 'k2',
        label: '14',
        targetCell: 'r0c1',
        rowExplain: '14 es par (termina en 4).',
        colExplain: '14 no está en la tabla del 3 (3×4=12, 3×5=15).',
      },
      {
        id: 'k3',
        label: '15',
        targetCell: 'r1c0',
        rowExplain: '15 es impar (termina en 5).',
        colExplain: '15 = 3 × 5, es múltiplo de 3.',
      },
      {
        id: 'k4',
        label: '17',
        targetCell: 'r1c1',
        rowExplain: '17 es impar (termina en 7).',
        colExplain: '17 no es múltiplo de 3.',
      },
      {
        id: 'k5',
        label: '18',
        targetCell: 'r0c0',
        rowExplain: '18 es par.',
        colExplain: '18 = 3 × 6, múltiplo de 3.',
      },
      {
        id: 'k6',
        label: '9',
        targetCell: 'r1c0',
        rowExplain: '9 es impar.',
        colExplain: '9 = 3 × 3, múltiplo de 3.',
      },
    ],
    hintLevel1: 'Primero decide si el número es Par (fila arriba) o Impar (fila abajo). Luego comprueba la tabla del 3.',
    hintLevel2: 'Los números pares y múltiplos de 3 (como 12 y 18) son en realidad múltiplos de 6 y van arriba a la izquierda.',
    explanationSuccess: '¡Impecable! La tabla de Carroll permite cruzar dos propiedades numéricas al instante.',
    lomloeCriterion: 'CE.MAT.4.2',
  },

  // =========================================================================
  // CICLO 3 (5º y 6º Primaria): Venn 3 conjuntos, cardinalidad, Carroll fracciones, conectores lógicos
  // =========================================================================
  {
    kind: 'venn',
    id: 'c3_venn_3sets_primos_maestro',
    grade: 6,
    curso: '6º Primaria',
    level: 'maestro',
    title: 'Diagrama triple: Primos, Pares y Divisores de 24',
    prompt: 'Ubica cada número en su región exacta de los 3 conjuntos secantes o déjalo fuera si no cumple ninguno.',
    variant: 'intersect_3',
    sets: [
      { id: 'A', label: 'Número Primo', ruleDesc: 'Solo divisible por 1 y sí mismo', color: '#06B6D4' },
      { id: 'B', label: 'Número Par', ruleDesc: 'Múltiplo de 2', color: '#6366F1' },
      { id: 'C', label: 'Divisor de 24', ruleDesc: '24 ÷ n da resto 0', color: '#84CC16' },
    ],
    outsideLabel: 'Ninguno de los 3',
    items: [
      {
        id: 't1',
        label: '2',
        targetRegion: 'ABC',
        satisfies: ['A', 'B', 'C'],
        satisfiesReasons: {
          A: '2 es primo (el único primo par).',
          B: '2 es par.',
          C: '2 divide a 24 (24÷2=12).',
        },
      },
      {
        id: 't2',
        label: '3',
        targetRegion: 'AC',
        satisfies: ['A', 'C'],
        satisfiesReasons: { A: '3 es primo.', C: '24 ÷ 3 = 8.' },
        missingReasons: { B: '3 es impar, no es par.' },
      },
      {
        id: 't3',
        label: '6',
        targetRegion: 'BC',
        satisfies: ['B', 'C'],
        satisfiesReasons: { B: '6 es par.', C: '24 ÷ 6 = 4.' },
        missingReasons: { A: '6 es compuesto (2 × 3), no primo.' },
      },
      {
        id: 't4',
        label: '5',
        targetRegion: 'A',
        satisfies: ['A'],
        satisfiesReasons: { A: '5 es primo.' },
        missingReasons: { B: '5 no es par.', C: '24 no es divisible entre 5.' },
      },
      {
        id: 't5',
        label: '10',
        targetRegion: 'B',
        satisfies: ['B'],
        satisfiesReasons: { B: '10 es par.' },
        missingReasons: { A: '10 es compuesto.', C: '24 no se divide exacto entre 10.' },
      },
      {
        id: 't6',
        label: '9',
        targetRegion: 'OUT',
        satisfies: [],
        missingReasons: { A: '9 = 3×3 (compuesto).', B: '9 es impar.', C: '24 ÷ 9 no es exacto.' },
      },
    ],
    hintLevel1: 'Piensa en los divisores de 24: {1, 2, 3, 4, 6, 8, 12, 24}. Comprueba si cada número es primo o par.',
    hintLevel2: 'El único número primo, par y divisor de 24 a la vez va en el corazón triple: el 2.',
    explanationSuccess: '¡Magistral! Has analizado simultáneamente tres propiedades numéricas en 8 regiones lógicas.',
    lomloeCriterion: 'CE.MAT.4.2',
  },
  {
    kind: 'venn',
    id: 'c3_venn_cardinalidad_experto',
    grade: 5,
    curso: '5º Primaria',
    level: 'experto',
    title: 'Deducción de cardinalidad: Natación y Judo',
    prompt: 'En clase hay 24 alumnos: 15 practican Natación, 12 practican Judo y 5 practican AMBOS. Coloca el número exacto de alumnos en cada zona del diagrama.',
    variant: 'cardinality',
    sets: [
      { id: 'A', label: 'Natación (15 en total)', ruleDesc: 'Solo Natación + Ambos = 15', color: '#06B6D4' },
      { id: 'B', label: 'Judo (12 en total)', ruleDesc: 'Solo Judo + Ambos = 12', color: '#6366F1' },
    ],
    outsideLabel: 'Ninguno de los dos',
    items: [],
    cardinalityTotal: 24,
    cardinalityZones: [
      {
        region: 'AB',
        label: 'Ambos deportes',
        expectedValue: 5,
        hint: 'El enunciado dice directamente cuántos hacen ambos: 5.',
      },
      {
        region: 'A',
        label: 'Solo Natación',
        expectedValue: 10,
        hint: 'Si 15 hacen natación y 5 hacen también judo: 15 − 5 = 10.',
      },
      {
        region: 'B',
        label: 'Solo Judo',
        expectedValue: 7,
        hint: 'Si 12 hacen judo y 5 hacen también natación: 12 − 5 = 7.',
      },
      {
        region: 'OUT',
        label: 'Ninguno',
        expectedValue: 2,
        hint: 'En total hay 24 alumnos: 24 − (10 + 5 + 7) = 2.',
      },
    ],
    cardinalityOptions: [2, 5, 7, 10, 12, 15],
    hintLevel1: 'Empieza siempre colocando la intersección (los que hacen AMBOS) y réstala al total de cada deporte.',
    hintLevel2: '10 + 5 + 7 suman 22 alumnos dentro de los círculos. ¿Cuántos faltan para llegar a 24?',
    explanationSuccess: '¡Deducción lógica exacta! 10 + 5 + 7 + 2 = 24 alumnos sin contar dos veces a nadie.',
    lomloeCriterion: 'CE.MAT.4.2',
  },
  {
    kind: 'mindmap',
    id: 'c3_mindmap_conectores_maestro',
    grade: 6,
    curso: '6º Primaria',
    level: 'maestro',
    title: 'Mapa jerárquico con conectores lógicos',
    prompt: 'Completa el mapa conceptual de divisibilidad respetando los conectores lógicos ("todo", "ningún", "si... entonces").',
    centralNode: { label: 'Números Naturales (> 1)', icon: '🔢' },
    branches: [
      {
        id: 'b_primos',
        connectorLabel: 'si tiene exactamente 2 divisores',
        nodeLabel: 'Número Primo',
        color: '#06B6D4',
        children: [
          {
            id: 'c_p1',
            connectorLabel: 'ningún primo (>2)',
            nodeLabel: 'Regla de paridad',
            isSlot: true,
            correctTokenId: 'tok_no_par',
            attributeClue: '¿Puede existir un primo mayor que 2 que se divida entre 2?',
          },
        ],
      },
      {
        id: 'b_comp',
        connectorLabel: 'si tiene más de 2 divisores',
        nodeLabel: 'Número Compuesto',
        color: '#6366F1',
        children: [
          {
            id: 'c_p2',
            connectorLabel: 'todo número compuesto',
            nodeLabel: 'Descomposición',
            isSlot: true,
            correctTokenId: 'tok_fact',
            attributeClue: 'Teorema fundamental de la aritmética: se expresa multiplicando primos.',
          },
        ],
      },
      {
        id: 'b_mult6',
        connectorLabel: 'si es divisible por 2 y por 3',
        nodeLabel: 'Regla del 6',
        color: '#84CC16',
        children: [
          {
            id: 'c_p3',
            connectorLabel: 'entonces siempre',
            nodeLabel: 'Conclusión',
            isSlot: true,
            correctTokenId: 'tok_mult6',
            attributeClue: '2 × 3 = 6, por tanto siempre es múltiplo de 6.',
          },
        ],
      },
    ],
    tokens: [
      {
        id: 'tok_no_par',
        label: 'es número par',
        explanation: 'Ningún primo mayor que 2 es par, porque tendría a 2 como tercer divisor.',
      },
      {
        id: 'tok_fact',
        label: 'se factoriza en primos',
        explanation: 'Todo número compuesto puede escribirse como producto de factores primos.',
      },
      {
        id: 'tok_mult6',
        label: 'es múltiplo de 6',
        explanation: 'Si un número es divisible por 2 y por 3 a la vez, entonces es múltiplo de 6.',
      },
      {
        id: 'tok_siempre_impar',
        label: 'es múltiplo de 5',
        explanation: 'Un número divisible por 2 y 3 no tiene por qué terminar en 0 ni 5 (ej. 12).',
      },
    ],
    hintLevel1: 'Lee cada frase completa uniendo el nodo padre, el conector y la ficha elegida.',
    hintLevel2: 'Fíjate en la negación "ningún primo (>2) ...": ahí encaja "es número par".',
    explanationSuccess: '¡Razonamiento deductivo brillante! Dominas los cuantificadores lógicos en matemáticas.',
    lomloeCriterion: 'CE.MAT.4.2',
  },
  {
    kind: 'carroll',
    id: 'c3_carroll_fracciones_experto',
    grade: 5,
    curso: '5º Primaria',
    level: 'experto',
    title: 'Tabla de Carroll: Fracciones y Equivalencia',
    prompt: 'Clasifica cada fracción según si es Propia (< 1) o Impropia (>= 1) y si es Irreducible o Reducible.',
    rowHeaders: [
      { label: 'Fracción Propia (< 1)', ruleDesc: 'Numerador menor que el denominador' },
      { label: 'Fracción Impropia (≥ 1)', ruleDesc: 'Numerador mayor o igual que el denominador' },
    ],
    colHeaders: [
      { label: 'Irreducible', ruleDesc: 'No se puede simplificar más' },
      { label: 'Reducible (simplificable)', ruleDesc: 'Numerador y denominador comparten divisor > 1' },
    ],
    items: [
      {
        id: 'f1',
        label: '3/4',
        targetCell: 'r0c0',
        rowExplain: '3 < 4, es menor que la unidad (propia).',
        colExplain: '3 y 4 no tienen divisores comunes > 1 (irreducible).',
      },
      {
        id: 'f2',
        label: '4/8',
        targetCell: 'r0c1',
        rowExplain: '4 < 8, es propia.',
        colExplain: 'Se puede simplificar dividiendo entre 4 hasta 1/2.',
      },
      {
        id: 'f3',
        label: '7/5',
        targetCell: 'r1c0',
        rowExplain: '7 > 5, supera la unidad (impropia).',
        colExplain: '7 y 5 son primos entre sí (irreducible).',
      },
      {
        id: 'f4',
        label: '6/4',
        targetCell: 'r1c1',
        rowExplain: '6 > 4, es impropia.',
        colExplain: 'Se simplifica entre 2 hasta 3/2.',
      },
    ],
    hintLevel1: 'Primero compara numerador y denominador (< 1 es propia, >= 1 impropia). Luego busca si ambos se dividen entre 2, 3 o 5.',
    hintLevel2: '4/8 equivale a 1/2 y 6/4 equivale a 3/2, así que ambas van en la columna de Reducible.',
    explanationSuccess: '¡Excelente criterio fraccionario! Distinguir valor respecto a la unidad y simplificación es clave en Ciclo 3.',
    lomloeCriterion: 'CE.MAT.4.2',
  },
];
