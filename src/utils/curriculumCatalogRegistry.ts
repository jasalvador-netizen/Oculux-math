import {
  ActividadEleva,
  ActividadJuego,
  CurriculumProposal,
  TipoHabilidadEleva,
} from '../types/assessment';
import { ETAPAS_PROGRESIVAS, getMisionesPorCurso } from '../data/misiones';
import {
  BANCO_PALABRAS_CATEGORIZADAS,
  PalabraEstimulo,
  generarDistractoresPalabra,
  getMisionesTaquitoscopioPorCurso,
} from '../data/taquitoscopioData';
import { getActividadesEstrategiasCurso, TipologiaTexto } from '../data/estrategias';
import { HABILIDADES_ELEVA_INFO, getActividadesEleva } from '../data/elevaData';
import { SUBO_DE_NIVEL_DATA, generarActividadesSubcontenido } from '../data/suboDeNivelData';
import {
  TaquitoWordEntry,
  applyProposalsToEleva,
  applyProposalsToEstrategias,
  applyProposalsToMisionesEvaluador,
  applyProposalsToSuboDeNivel,
  applyProposalsToTaquitoscopio,
  normalizeCursoKey,
} from './curriculumOverlayHelper';
import {
  obtenerExplicacionTeoricaBase,
  obtenerExplicacionTeoricaSubcontenido,
} from '../data/suboNivel/teoriaInfantil';
import {
  CURATED_LOGIC_CHALLENGES,
  type LogicDifficultyLevel,
  type VennVariant,
} from '../data/math/logicVisualData';
import { convertProposalsToLogicChallenges } from '../engine/logicVisualGenerator';

export type ModuloJuegoId =
  | 'estrategias'
  | 'taquitoscopio'
  | 'evaluador'
  | 'eleva'
  | 'subo_nivel'
  | 'logica_conjuntos';

export interface TipologiaSchemaMeta {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
  modulosCompatibles: ModuloJuegoId[];
}

export const TIPOLOGIAS_REGISTRO: TipologiaSchemaMeta[] = [
  {
    id: 'cuestionario_lectura',
    nombre: 'Cuestionario / Lectura',
    descripcion: 'Texto base de lectura con preguntas de opción múltiple y respuesta correcta.',
    icono: '📖',
    modulosCompatibles: ['evaluador', 'estrategias', 'eleva', 'subo_nivel'],
  },
  {
    id: 'taquitoscopio_palabras',
    nombre: 'Taquitoscopio Léxico (Palabras y Destello)',
    descripcion: 'Listado de palabras objetivo, distractores visuales, velocidad (ms) y categoría fonológica.',
    icono: '⚡',
    modulosCompatibles: ['taquitoscopio', 'subo_nivel'],
  },
  {
    id: 'cuadricula_palabras',
    nombre: 'Cuadrícula / Palabras Ocultas',
    descripcion: 'Sopa de letras, crucigrama o cazador de palabras invertidas / del revés.',
    icono: '🔍',
    modulosCompatibles: ['estrategias'],
  },
  {
    id: 'emparejamiento',
    nombre: 'Emparejamiento (Unir / Memory)',
    descripcion: 'Pares de elementos relacionados { A ⟷ B }: sinónimos, definiciones o parejas.',
    icono: '🔗',
    modulosCompatibles: ['estrategias', 'eleva', 'subo_nivel'],
  },
  {
    id: 'clasificacion_ordenacion',
    nombre: 'Clasificación / Ordenación',
    descripcion: 'Categorías gramaticales, listas de líneas articulatorias o secuencia de elementos.',
    icono: '🗂️',
    modulosCompatibles: ['estrategias', 'eleva', 'subo_nivel'],
  },
  {
    id: 'completar_huecos',
    nombre: 'Completar Huecos / Ortografía',
    descripcion: 'Frases o palabras con marcadores ___ y soluciones exactas.',
    icono: '✏️',
    modulosCompatibles: ['estrategias', 'eleva', 'subo_nivel'],
  },
  {
    id: 'minijuego_mision',
    nombre: 'Minijuego / Parámetros de Misión',
    descripcion: 'Retos de entonación, trabalenguas, parámetros específicos y condición de victoria.',
    icono: '🎮',
    modulosCompatibles: ['evaluador', 'estrategias', 'eleva', 'subo_nivel', 'taquitoscopio'],
  },
  {
    id: 'teoria_subcontenido',
    nombre: 'Teoría Infantil del Subcontenido',
    descripcion: 'Explicación adaptada a niños con concepto, ejemplo práctico y truco/consejo.',
    icono: '💡',
    modulosCompatibles: ['subo_nivel'],
  },
  {
    id: 'venn_logica',
    nombre: 'Diagrama de Venn Lógico',
    descripcion: 'Conjuntos (1, 2 o 3 círculos, intersección, inclusión o negación) y elementos clasificables.',
    icono: '⭕',
    modulosCompatibles: ['logica_conjuntos'],
  },
  {
    id: 'mindmap_logica',
    nombre: 'Mapa Mental / Conceptual',
    descripcion: 'Nodo central con ramas, conectores lógicos y huecos completables con fichas.',
    icono: '🧠',
    modulosCompatibles: ['logica_conjuntos'],
  },
  {
    id: 'carroll_logica',
    nombre: 'Diagrama de Carroll (2×2)',
    descripcion: 'Tabla lógica de doble entrada cruzando dos criterios horizontales y dos verticales.',
    icono: '▦',
    modulosCompatibles: ['logica_conjuntos'],
  },
];

export interface ModuloConsolaMeta {
  id: ModuloJuegoId;
  nombre: string;
  arcadeTitle: string;
  icono: string;
  gradiente: string;
  bordeActivo: string;
  descripcion: string;
  tipologiaPorDefecto: string;
}

export const MODULOS_CONSOLA: ModuloConsolaMeta[] = [
  {
    id: 'estrategias',
    nombre: 'Estrategias Lectoras',
    arcadeTitle: 'MAPA ESTRATEGIAS',
    icono: '🧩',
    gradiente: 'from-emerald-600 via-teal-600 to-cyan-800',
    bordeActivo: 'border-emerald-400 ring-emerald-400/70',
    descripcion: '15 misiones por curso: lectura cronometrada, 10 preguntas y minijuegos.',
    tipologiaPorDefecto: 'cuestionario_lectura',
  },
  {
    id: 'taquitoscopio',
    nombre: 'Taquitoscopio Léxico',
    arcadeTitle: 'ARCADE DESTELLOS',
    icono: '⚡',
    gradiente: 'from-violet-600 via-indigo-600 to-purple-800',
    bordeActivo: 'border-violet-400 ring-violet-400/70',
    descripcion: '20 misiones foveales + 5 categorías del banco léxico por curso.',
    tipologiaPorDefecto: 'taquitoscopio_palabras',
  },
  {
    id: 'evaluador',
    nombre: 'Misiones Lectoras',
    arcadeTitle: 'MISIONES ORALES',
    icono: '📖',
    gradiente: 'from-amber-600 via-orange-600 to-red-800',
    bordeActivo: 'border-amber-400 ring-amber-400/70',
    descripcion: '45 lecturas graduadas por curso repartidas en 5 etapas progresivas.',
    tipologiaPorDefecto: 'cuestionario_lectura',
  },
  {
    id: 'eleva',
    nombre: 'ELEVA (Voz y Prosodia)',
    arcadeTitle: 'ARCADE ELEVA',
    icono: '🎙️',
    gradiente: 'from-sky-600 via-blue-600 to-indigo-800',
    bordeActivo: 'border-sky-400 ring-sky-400/70',
    descripcion: '60 retos vocales por curso en 4 dimensiones de expresividad.',
    tipologiaPorDefecto: 'completar_huecos',
  },
  {
    id: 'subo_nivel',
    nombre: 'Subo de Nivel',
    arcadeTitle: 'SEMINARIOS 3D',
    icono: '🚀',
    gradiente: 'from-fuchsia-600 via-purple-600 to-indigo-900',
    bordeActivo: 'border-fuchsia-400 ring-fuchsia-400/70',
    descripcion: '8 seminarios curriculares con retos de Practicar y Mejorar.',
    tipologiaPorDefecto: 'cuestionario_lectura',
  },
  {
    id: 'logica_conjuntos',
    nombre: 'Lógica Visual y Conjuntos',
    arcadeTitle: 'VENN · MINDMAP · CARROLL',
    icono: '⭕',
    gradiente: 'from-cyan-600 via-sky-600 to-indigo-800',
    bordeActivo: 'border-cyan-400 ring-cyan-400/70',
    descripcion: 'Retos visuales de Venn, Mapas Mentales y Diagramas de Carroll por ciclo.',
    tipologiaPorDefecto: 'venn_logica',
  },
];

export interface GrupoCategoriaOption {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
  subgrupos?: { id: string; nombre: string }[];
}

export const CATEGORIAS_BANCO_TAQUITO: {
  id: PalabraEstimulo['categoria'];
  grupoId: string;
  nombre: string;
  icono: string;
  descripcion: string;
}[] = [
  {
    id: 'directas',
    grupoId: 'banco_directas',
    nombre: 'Banco Léxico · Sílabas Directas',
    icono: '🔤',
    descripcion: 'Palabras frecuentes con estructura CV directa.',
  },
  {
    id: 'inversas',
    grupoId: 'banco_inversas',
    nombre: 'Banco Léxico · Sílabas Inversas',
    icono: '🔄',
    descripcion: 'Palabras con sílabas VC / CVC (al-, ar-, es-, in-).',
  },
  {
    id: 'trabadas',
    grupoId: 'banco_trabadas',
    nombre: 'Banco Léxico · Grupos Trabados',
    icono: '🧱',
    descripcion: 'Sinfones pr, tr, br, bl, cr, cl, fr, fl, gl, dr.',
  },
  {
    id: 'mixtas_complejas',
    grupoId: 'banco_mixtas_complejas',
    nombre: 'Banco Léxico · Mixtas y Diptongos',
    icono: '🔬',
    descripcion: 'Diptongos, hiatos, dígrafos y grafías complejas.',
  },
  {
    id: 'paronimas_vecinos',
    grupoId: 'banco_paronimas_vecinos',
    nombre: 'Banco Léxico · Parónimos Críticos',
    icono: '🎯',
    descripcion: 'Pares vecinos ortográficos donde una letra cambia el sentido.',
  },
];

export const TIPOLOGIAS_TEXTO_ESTRATEGIAS: { id: TipologiaTexto; nombre: string; categoria: 'lineal' | 'no_lineal'; icono: string }[] = [
  { id: 'lineal_narrativo', nombre: 'Lineal · Narrativo / Cuento', categoria: 'lineal', icono: '📖' },
  { id: 'lineal_descriptivo', nombre: 'Lineal · Descriptivo', categoria: 'lineal', icono: '🎨' },
  { id: 'lineal_expositivo', nombre: 'Lineal · Expositivo / Divulgativo', categoria: 'lineal', icono: '🔬' },
  { id: 'lineal_poetico', nombre: 'Lineal · Poético / Rima', categoria: 'lineal', icono: '🎭' },
  { id: 'lineal_instructivo', nombre: 'Lineal · Instructivo / Receta', categoria: 'lineal', icono: '📋' },
  { id: 'lineal_teatral', nombre: 'Lineal · Teatral / Diálogo', categoria: 'lineal', icono: '🎪' },
  { id: 'lineal_biografico', nombre: 'Lineal · Biográfico', categoria: 'lineal', icono: '🏛️' },
  { id: 'lineal_periodistico', nombre: 'Lineal · Periodístico / Noticia', categoria: 'lineal', icono: '📰' },
  { id: 'no_lineal_infografia', nombre: 'No Lineal · Infografía', categoria: 'no_lineal', icono: '📊' },
  { id: 'no_lineal_tabla_horario', nombre: 'No Lineal · Tabla u Horario', categoria: 'no_lineal', icono: '🗓️' },
  { id: 'no_lineal_esquema_mapa', nombre: 'No Lineal · Esquema o Mapa', categoria: 'no_lineal', icono: '🗺️' },
  { id: 'no_lineal_cartel_folleto', nombre: 'No Lineal · Cartel / Folleto', categoria: 'no_lineal', icono: '📢' },
  { id: 'no_lineal_formulario_ficha', nombre: 'No Lineal · Formulario / Ficha', categoria: 'no_lineal', icono: '🪪' },
];

export function getGruposPorModulo(modulo: ModuloJuegoId, curso: string): GrupoCategoriaOption[] {
  const cursoNorm = normalizeCursoKey(curso);

  switch (modulo) {
    case 'evaluador':
      return ETAPAS_PROGRESIVAS.map((e) => ({
        id: `etapa_${e.numero}`,
        nombre: e.nombre,
        descripcion: `${e.rangoNiveles} · ${e.descripcion}`,
        icono: ['🌱', '🧭', '⛵', '🔍', '👑'][e.numero - 1] || '📖',
      }));

    case 'taquitoscopio':
      return [
        {
          id: 'misiones_taquito',
          nombre: 'Misiones Foveales (1–20)',
          descripcion: 'Misiones graduadas con 10+ palabras y velocidad en milisegundos.',
          icono: '⚡',
        },
        ...CATEGORIAS_BANCO_TAQUITO.map((c) => ({
          id: c.grupoId,
          nombre: c.nombre,
          descripcion: c.descripcion,
          icono: c.icono,
        })),
      ];

    case 'estrategias':
      return TIPOLOGIAS_TEXTO_ESTRATEGIAS.map((t) => ({
        id: t.id,
        nombre: t.nombre,
        descripcion: t.categoria === 'lineal' ? 'Texto continuo lineal + 10 preguntas y minijuegos' : 'Formato discontinuo visual + 10 preguntas y minijuegos',
        icono: t.icono,
      }));

    case 'eleva':
      return (Object.keys(HABILIDADES_ELEVA_INFO) as TipoHabilidadEleva[]).map((key) => {
        const info = HABILIDADES_ELEVA_INFO[key];
        return {
          id: info.id,
          nombre: info.nombre,
          descripcion: info.subtitulo,
          icono: info.icono,
        };
      });

    case 'subo_nivel': {
      const sems = SUBO_DE_NIVEL_DATA[cursoNorm] || SUBO_DE_NIVEL_DATA['2º Primaria'] || [];
      return sems.map((s) => ({
        id: s.id,
        nombre: s.titulo,
        descripcion: `${s.subcontenidos.length} subcontenidos curriculares`,
        icono: '🚀',
        subgrupos: s.subcontenidos.flatMap((sub) => [
          { id: `${sub.id}::teoria`, nombre: `${sub.numero}. ${sub.titulo} · 💡 Teoría Infantil` },
          { id: `${sub.id}::practicar`, nombre: `${sub.numero}. ${sub.titulo} · Practicar` },
          { id: `${sub.id}::mejorar`, nombre: `${sub.numero}. ${sub.titulo} · Mejorar` },
        ]),
      }));
    }

    case 'logica_conjuntos':
      return [
        {
          id: 'venn',
          nombre: 'Diagramas de Venn',
          descripcion: '1, 2 o 3 conjuntos, intersección, inclusión y regla oculta.',
          icono: '⭕',
        },
        {
          id: 'mindmap',
          nombre: 'Mapas Mentales y Conceptuales',
          descripcion: 'Organizadores radiales y jerárquicos con conectores.',
          icono: '🧠',
        },
        {
          id: 'carroll',
          nombre: 'Diagramas de Carroll (2×2)',
          descripcion: 'Tablas de doble entrada para cruzar dos criterios lógicos.',
          icono: '▦',
        },
      ];
  }
}

export interface PreloadedEditorPayload {
  tituloActividad: string;
  tipologia: string;
  grupoCategoria: string;
  subgrupoId?: string;
  cuestionarioTexto: string;
  preguntasList: { enunciado: string; opciones: [string, string, string, string]; correctaIndex: number }[];
  palabrasGrilla: { palabra: string; pista: string; invertida: boolean }[];
  paresList: { elementoA: string; elementoB: string }[];
  categoriasList: { categoria: string; itemsStr: string }[];
  textoHuecos: string;
  solucionesHuecos: string;
  parametrosMision: string;
  condicionVictoria: string;
  taquitoConfig: {
    targetType: 'mision' | 'banco';
    misionDestinoId?: string;
    categoriaFonologica: PalabraEstimulo['categoria'] | 'todas';
    velocidadSugeridaMs: number;
    icono: string;
    origenLectura: string;
    descripcion: string;
    palabrasDetalle: TaquitoWordEntry[];
  };
  teoriaConfig?: {
    subcontenidoId: string;
    concepto: string;
    ejemplo: string;
    consejo: string;
  };
  logicVisualConfig?: {
    level: LogicDifficultyLevel;
    prompt: string;
    hintLevel1: string;
    hintLevel2: string;
    vennVariant?: VennVariant;
    vennSetALabel?: string;
    vennSetBLabel?: string;
    vennSetCLabel?: string;
    vennOutsideLabel?: string;
    vennItems?: { label: string; targetRegion: string; hintText: string }[];
    mindmapCentralLabel?: string;
    mindmapBranches?: { connectorLabel: string; nodeLabel: string; slotAnswer: string; clue: string }[];
    carrollRow0?: string;
    carrollRow1?: string;
    carrollCol0?: string;
    carrollCol1?: string;
    carrollItems?: { label: string; targetCell: 'r0c0' | 'r0c1' | 'r1c0' | 'r1c1' }[];
  };
  datosOriginalesJson: string;
}

export interface ConsoleActivityItem {
  id: string;
  numero: number;
  titulo: string;
  subtitulo: string;
  icono: string;
  modulo: ModuloJuegoId;
  grupoId: string;
  grupoNombre: string;
  subgrupoId?: string;
  tipologiaDefault: string;
  tipologiasDisponibles: string[];
  badgeMeta: string;
  esPersonalizada?: boolean;
  preload: (overrideTipologia?: string) => PreloadedEditorPayload;
}

function createEmptyTaquitoConfig(): PreloadedEditorPayload['taquitoConfig'] {
  return {
    targetType: 'mision',
    categoriaFonologica: 'directas',
    velocidadSugeridaMs: 300,
    icono: '⚡',
    origenLectura: '',
    descripcion: '',
    palabrasDetalle: [],
  };
}

export function getCatalogoActividadesModulo(
  modulo: ModuloJuegoId,
  curso: string,
  approvedProposals: CurriculumProposal[] = []
): ConsoleActivityItem[] {
  const cursoNorm = normalizeCursoKey(curso);
  const cursoNum = parseInt(cursoNorm.charAt(0), 10) || 2;

  // 0. LÓGICA VISUAL Y CONJUNTOS (Venn, Mindmap, Carroll)
  if (modulo === 'logica_conjuntos') {
    const custom = convertProposalsToLogicChallenges(approvedProposals, cursoNorm);
    const baseFiltered = CURATED_LOGIC_CHALLENGES.filter((c) => {
      if (cursoNum <= 2) return c.grade <= 2;
      if (cursoNum <= 4) return c.grade >= 3 && c.grade <= 4;
      return c.grade >= 5;
    });
    const combined = [...custom, ...baseFiltered];
    return combined.map((ch, idx) => {
      const tip =
        ch.kind === 'venn'
          ? 'venn_logica'
          : ch.kind === 'mindmap'
          ? 'mindmap_logica'
          : 'carroll_logica';
      return {
        id: ch.id,
        numero: idx + 1,
        titulo: ch.title,
        subtitulo: `${ch.kind.toUpperCase()} · Nivel ${ch.level} · ${ch.lomloeCriterion}`,
        icono: ch.kind === 'venn' ? '⭕' : ch.kind === 'mindmap' ? '🧠' : '▦',
        modulo: 'logica_conjuntos',
        grupoId: ch.kind,
        grupoNombre:
          ch.kind === 'venn'
            ? 'Diagramas de Venn'
            : ch.kind === 'mindmap'
            ? 'Mapas Mentales'
            : 'Diagramas de Carroll',
        tipologiaDefault: tip,
        tipologiasDisponibles: [tip],
        badgeMeta: `${ch.level.toUpperCase()} · ${ch.lomloeCriterion}`,
        esPersonalizada: Boolean(ch.isCustomProposal),
        preload: () => ({
          tituloActividad: ch.title,
          tipologia: tip,
          grupoCategoria: ch.kind,
          cuestionarioTexto: '',
          preguntasList: [],
          palabrasGrilla: [],
          paresList: [],
          categoriasList: [],
          textoHuecos: '',
          solucionesHuecos: '',
          parametrosMision: '',
          condicionVictoria: '',
          taquitoConfig: createEmptyTaquitoConfig(),
          logicVisualConfig: {
            level: ch.level,
            prompt: ch.prompt,
            hintLevel1: ch.hintLevel1,
            hintLevel2: ch.hintLevel2,
            vennVariant: ch.kind === 'venn' ? ch.variant : 'intersect_2',
            vennSetALabel: ch.kind === 'venn' ? ch.sets[0]?.label || '' : '',
            vennSetBLabel: ch.kind === 'venn' ? ch.sets[1]?.label || '' : '',
            vennSetCLabel: ch.kind === 'venn' ? ch.sets[2]?.label || '' : '',
            vennOutsideLabel: ch.kind === 'venn' ? ch.outsideLabel || 'Fuera' : 'Fuera',
            vennItems:
              ch.kind === 'venn'
                ? ch.items.map((it) => ({
                    label: it.label,
                    targetRegion: it.targetRegion,
                    hintText: it.hintText || '',
                  }))
                : [],
            mindmapCentralLabel: ch.kind === 'mindmap' ? ch.centralNode.label : '',
            mindmapBranches:
              ch.kind === 'mindmap'
                ? ch.branches.map((b) => {
                    const slot = (b.children || []).find((c) => c.isSlot);
                    const tok = ch.tokens.find((t) => t.id === slot?.correctTokenId);
                    return {
                      connectorLabel: b.connectorLabel || '',
                      nodeLabel: b.nodeLabel,
                      slotAnswer: tok?.label || '',
                      clue: slot?.attributeClue || '',
                    };
                  })
                : [],
            carrollRow0: ch.kind === 'carroll' ? ch.rowHeaders[0].label : '',
            carrollRow1: ch.kind === 'carroll' ? ch.rowHeaders[1].label : '',
            carrollCol0: ch.kind === 'carroll' ? ch.colHeaders[0].label : '',
            carrollCol1: ch.kind === 'carroll' ? ch.colHeaders[1].label : '',
            carrollItems:
              ch.kind === 'carroll'
                ? ch.items.map((it) => ({
                    label: it.label,
                    targetCell: it.targetCell,
                  }))
                : [],
          },
          datosOriginalesJson: JSON.stringify(ch, null, 2),
        }),
      };
    });
  }

  // 1. EVALUADOR (Misiones Lectoras 1..45+)
  if (modulo === 'evaluador') {
    const base = getMisionesPorCurso(cursoNorm);
    const merged = applyProposalsToMisionesEvaluador(base, cursoNorm, approvedProposals);
    const baseIds = new Set(base.map((m) => m.id));

    return merged.map((m) => {
      const etapaNum = m.etapa || Math.min(5, Math.ceil(m.nivel / 9));
      const etapaObj = ETAPAS_PROGRESIVAS.find((e) => e.numero === etapaNum) || ETAPAS_PROGRESIVAS[0];
      const grupoId = `etapa_${etapaObj.numero}`;

      return {
        id: m.id,
        numero: m.nivel,
        titulo: m.titulo,
        subtitulo: `${etapaObj.nombre} · ${m.preguntas.length} preguntas`,
        icono: m.icono || '📖',
        modulo: 'evaluador',
        grupoId,
        grupoNombre: etapaObj.nombre,
        tipologiaDefault: 'cuestionario_lectura',
        tipologiasDisponibles: ['cuestionario_lectura', 'taquitoscopio_palabras'],
        badgeMeta: `${m.palabrasTotal || m.texto.split(/\s+/).length} pal · ${m.preguntas.length} preg`,
        esPersonalizada: !baseIds.has(m.id),
        preload: (overrideTipologia?: string) => {
          const tipo = overrideTipologia || 'cuestionario_lectura';
          if (tipo === 'taquitoscopio_palabras') {
            const entries: TaquitoWordEntry[] = (m.palabrasTaquitoscopio || []).map((w) => ({
              palabra: w,
              distractores: generarDistractoresPalabra(w) as [string, string, string],
            }));
            return {
              tituloActividad: m.titulo,
              tipologia: 'taquitoscopio_palabras',
              grupoCategoria: grupoId,
              cuestionarioTexto: m.texto,
              preguntasList: [],
              palabrasGrilla: [],
              paresList: [],
              categoriasList: [],
              textoHuecos: '',
              solucionesHuecos: '',
              parametrosMision: m.focoHabilidad,
              condicionVictoria: '',
              taquitoConfig: {
                targetType: 'mision',
                misionDestinoId: m.id,
                categoriaFonologica: 'todas',
                velocidadSugeridaMs: 280,
                icono: m.icono || '⚡',
                origenLectura: m.titulo,
                descripcion: m.subtitulo,
                palabrasDetalle: entries,
              },
              datosOriginalesJson: JSON.stringify(
                { id: m.id, titulo: m.titulo, palabrasTaquitoscopio: m.palabrasTaquitoscopio },
                null,
                2
              ),
            };
          }

          return {
            tituloActividad: m.titulo,
            tipologia: 'cuestionario_lectura',
            grupoCategoria: grupoId,
            cuestionarioTexto: m.texto,
            preguntasList: m.preguntas.map((q) => ({
              enunciado: q.enunciado,
              opciones: [
                q.opciones[0] || '',
                q.opciones[1] || '',
                q.opciones[2] || '',
                q.opciones[3] || '',
              ],
              correctaIndex: typeof q.opcion_correcta_index === 'number' ? q.opcion_correcta_index : 0,
            })),
            palabrasGrilla: [],
            paresList: [],
            categoriasList: [],
            textoHuecos: '',
            solucionesHuecos: '',
            parametrosMision: m.focoHabilidad,
            condicionVictoria: m.subtitulo,
            taquitoConfig: createEmptyTaquitoConfig(),
            datosOriginalesJson: JSON.stringify(
              {
                id: m.id,
                nivel: m.nivel,
                titulo: m.titulo,
                subtitulo: m.subtitulo,
                etapa: etapaNum,
                textoBase: m.texto,
                preguntas: m.preguntas.map((q) => ({
                  enunciado: q.enunciado,
                  opciones: q.opciones,
                  correctaIndex: q.opcion_correcta_index,
                })),
              },
              null,
              2
            ),
          };
        },
      };
    });
  }

  // 2. TAQUITOSCOPIO (20+ Misiones + 5 Categorías de Banco Léxico)
  if (modulo === 'taquitoscopio') {
    const baseMissions = getMisionesTaquitoscopioPorCurso(cursoNum);
    const { misiones, bancoPalabras, modifiedMissionIds, createdMissionIds } = applyProposalsToTaquitoscopio(
      baseMissions,
      BANCO_PALABRAS_CATEGORIZADAS,
      cursoNorm,
      approvedProposals
    );

    const missionItems: ConsoleActivityItem[] = misiones.map((m) => ({
      id: m.id,
      numero: m.nivel,
      titulo: m.titulo,
      subtitulo: m.origenLectura,
      icono: m.icono || '⚡',
      modulo: 'taquitoscopio',
      grupoId: 'misiones_taquito',
      grupoNombre: 'Misiones Foveales (1–20)',
      subgrupoId: m.id,
      tipologiaDefault: 'taquitoscopio_palabras',
      tipologiasDisponibles: ['taquitoscopio_palabras'],
      badgeMeta: `${m.palabras.length} pal · ${m.velocidadSugeridaMs} ms`,
      esPersonalizada: modifiedMissionIds.has(m.id) || createdMissionIds.has(m.id),
      preload: () => {
        const palabrasDetalle: TaquitoWordEntry[] = m.palabras.map((w) => {
          const dist = m.distractores[w] || generarDistractoresPalabra(w);
          return {
            palabra: w,
            distractores: [
              dist[0] || `${w}s`,
              dist[1] || `${w}a`,
              dist[2] || `${w}es`,
            ],
            explicacion: '',
          };
        });
        return {
          tituloActividad: m.titulo,
          tipologia: 'taquitoscopio_palabras',
          grupoCategoria: 'misiones_taquito',
          subgrupoId: m.id,
          cuestionarioTexto: '',
          preguntasList: [],
          palabrasGrilla: [],
          paresList: [],
          categoriasList: [],
          textoHuecos: '',
          solucionesHuecos: '',
          parametrosMision: `${m.velocidadSugeridaMs} ms`,
          condicionVictoria: m.descripcion,
          taquitoConfig: {
            targetType: 'mision',
            misionDestinoId: m.id,
            categoriaFonologica: 'todas',
            velocidadSugeridaMs: m.velocidadSugeridaMs,
            icono: m.icono || '⚡',
            origenLectura: m.origenLectura,
            descripcion: m.descripcion,
            palabrasDetalle,
          },
          datosOriginalesJson: JSON.stringify(
            {
              id: m.id,
              nivel: m.nivel,
              titulo: m.titulo,
              velocidadSugeridaMs: m.velocidadSugeridaMs,
              palabras: m.palabras,
              distractores: m.distractores,
            },
            null,
            2
          ),
        };
      },
    }));

    const bankItems: ConsoleActivityItem[] = CATEGORIAS_BANCO_TAQUITO.map((cat, idx) => {
      const palabrasCat = bancoPalabras.filter(
        (w) => w.categoria === cat.id && normalizeCursoKey(w.cursoRecomendado) === cursoNorm
      );
      const itemId = `${cat.grupoId}__c${cursoNum}`;
      return {
        id: itemId,
        numero: misiones.length + idx + 1,
        titulo: `${cat.nombre} (${cursoNorm})`,
        subtitulo: cat.descripcion,
        icono: cat.icono,
        modulo: 'taquitoscopio',
        grupoId: cat.grupoId,
        grupoNombre: cat.nombre,
        subgrupoId: cat.id,
        tipologiaDefault: 'taquitoscopio_palabras',
        tipologiasDisponibles: ['taquitoscopio_palabras'],
        badgeMeta: `${palabrasCat.length} palabras en banco`,
        preload: () => {
          const palabrasDetalle: TaquitoWordEntry[] = palabrasCat.map((w) => {
            const gen = generarDistractoresPalabra(w.palabra);
            return {
              palabra: w.palabra,
              distractores: [gen[0], gen[1], gen[2]],
              categoria: w.categoria,
              subgrupo: w.subgrupo || '',
              dificultad: w.dificultad,
              explicacion: w.explicacion || '',
            };
          });
          return {
            tituloActividad: `${cat.nombre} (${cursoNorm})`,
            tipologia: 'taquitoscopio_palabras',
            grupoCategoria: cat.grupoId,
            subgrupoId: cat.id,
            cuestionarioTexto: '',
            preguntasList: [],
            palabrasGrilla: [],
            paresList: [],
            categoriasList: [],
            textoHuecos: '',
            solucionesHuecos: '',
            parametrosMision: `Categoría: ${cat.id}`,
            condicionVictoria: cat.descripcion,
            taquitoConfig: {
              targetType: 'banco',
              categoriaFonologica: cat.id,
              velocidadSugeridaMs: cursoNum <= 2 ? 320 : 220,
              icono: cat.icono,
              origenLectura: `Banco Psicolingüístico ${cursoNorm}`,
              descripcion: cat.descripcion,
              palabrasDetalle,
            },
            datosOriginalesJson: JSON.stringify(
              {
                bancoCategoria: cat.id,
                curso: cursoNorm,
                palabras: palabrasCat.map((p) => ({ palabra: p.palabra, subgrupo: p.subgrupo, explicacion: p.explicacion })),
              },
              null,
              2
            ),
          };
        },
      };
    });

    return [...missionItems, ...bankItems];
  }

  // 3. ESTRATEGIAS LECTORAS (15+ Actividades por curso)
  if (modulo === 'estrategias') {
    const base = getActividadesEstrategiasCurso(cursoNum);
    const merged = applyProposalsToEstrategias(base, cursoNorm, approvedProposals);
    const baseIds = new Set(base.map((a) => a.id));

    return merged.map((act) => {
      const tipInfo = TIPOLOGIAS_TEXTO_ESTRATEGIAS.find((t) => t.id === act.tipologia);
      const grupoId = act.tipologia || 'lineal_narrativo';
      const tipologiasDisponibles = ['cuestionario_lectura', 'emparejamiento', 'cuadricula_palabras', 'completar_huecos'];

      return {
        id: act.id,
        numero: act.numero,
        titulo: act.titulo,
        subtitulo: `${tipInfo?.nombre || act.tipologia} · ${act.preguntasDiez.length} preguntas`,
        icono: tipInfo?.icono || (act.categoriaTipologia === 'no_lineal' ? '📊' : '🧩'),
        modulo: 'estrategias',
        grupoId,
        grupoNombre: tipInfo?.nombre || act.tipologia,
        tipologiaDefault: 'cuestionario_lectura',
        tipologiasDisponibles,
        badgeMeta: `${act.totalPalabras} pal · 3 minijuegos`,
        esPersonalizada: !baseIds.has(act.id),
        preload: (overrideTipologia?: string) => {
          const tipo = overrideTipologia || 'cuestionario_lectura';

          const basePayload: PreloadedEditorPayload = {
            tituloActividad: act.titulo,
            tipologia: tipo,
            grupoCategoria: grupoId,
            cuestionarioTexto: act.textoCompleto,
            preguntasList: act.preguntasDiez.map((q) => ({
              enunciado: q.enunciado,
              opciones: [q.opciones[0] || '', q.opciones[1] || '', q.opciones[2] || '', q.opciones[3] || ''],
              correctaIndex: typeof q.opcionCorrectaIndex === 'number' ? q.opcionCorrectaIndex : 0,
            })),
            palabrasGrilla: [],
            paresList: [],
            categoriasList: [],
            textoHuecos: '',
            solucionesHuecos: '',
            parametrosMision: act.obraReferencia || '',
            condicionVictoria: '',
            taquitoConfig: createEmptyTaquitoConfig(),
            datosOriginalesJson: '',
          };

          if (tipo === 'emparejamiento') {
            const parejas = act.minijuegos?.semantica?.parejas || [];
            basePayload.paresList =
              parejas.length > 0
                ? parejas.map((pr) => ({ elementoA: pr.palabra, elementoB: pr.definicion }))
                : [{ elementoA: '', elementoB: '' }];
            basePayload.datosOriginalesJson = JSON.stringify(
              { id: act.id, titulo: act.titulo, minijuego: 'semantica', parejas },
              null,
              2
            );
          } else if (tipo === 'cuadricula_palabras') {
            const invs = act.minijuegos?.agilidadOcular?.palabrasAlReves || [];
            const sopaWords = act.minijuegos?.agilidadOcular?.sopaLetras?.palabrasOcultas || [];
            const grilla =
              invs.length > 0
                ? invs.map((w) => ({ palabra: w.correcta, pista: w.pista, invertida: true }))
                : sopaWords.map((w) => ({ palabra: w, pista: 'Sopa de letras', invertida: false }));
            basePayload.palabrasGrilla = grilla.length > 0 ? grilla : [{ palabra: '', pista: '', invertida: false }];
            basePayload.datosOriginalesJson = JSON.stringify(
              { id: act.id, titulo: act.titulo, palabrasAlReves: invs, palabrasSopa: sopaWords },
              null,
              2
            );
          } else if (tipo === 'completar_huecos') {
            const huecos = act.minijuegos?.ortografiaVocabulario?.ejerciciosHuecos || [];
            basePayload.textoHuecos = huecos.map((h) => h.fraseConHueco).join('\n');
            basePayload.solucionesHuecos = huecos.map((h) => h.opcionCorrecta).join(', ');
            basePayload.datosOriginalesJson = JSON.stringify(
              { id: act.id, titulo: act.titulo, ejerciciosHuecos: huecos },
              null,
              2
            );
          } else {
            basePayload.datosOriginalesJson = JSON.stringify(
              {
                id: act.id,
                numero: act.numero,
                titulo: act.titulo,
                tipologia: act.tipologia,
                textoBase: act.textoCompleto,
                preguntas: act.preguntasDiez.map((q) => ({
                  enunciado: q.enunciado,
                  opciones: q.opciones,
                  correctaIndex: q.opcionCorrectaIndex,
                })),
              },
              null,
              2
            );
          }

          return basePayload;
        },
      };
    });
  }

  // 4. ELEVA (60 Retos en 4 Habilidades)
  if (modulo === 'eleva') {
    const habilidades = Object.keys(HABILIDADES_ELEVA_INFO) as TipoHabilidadEleva[];
    const items: ConsoleActivityItem[] = [];

    habilidades.forEach((habKey) => {
      const info = HABILIDADES_ELEVA_INFO[habKey];
      const baseHab = getActividadesEleva(cursoNorm, habKey);
      const mergedHab = applyProposalsToEleva(baseHab, cursoNorm, habKey, approvedProposals);
      const baseIds = new Set(baseHab.map((a) => a.id));

      mergedHab.forEach((act) => {
        const defaultTipologia =
          habKey === 'anticipacion_ocular'
            ? 'completar_huecos'
            : habKey === 'lexico_sustitucion'
            ? 'emparejamiento'
            : habKey === 'articulacion_diccion'
            ? 'clasificacion_ordenacion'
            : 'minijuego_mision';

        items.push({
          id: act.id,
          numero: act.numeroActividad,
          titulo: act.titulo,
          subtitulo: `${info.nombre} · ${act.nivelDificultad}`,
          icono: info.icono,
          modulo: 'eleva',
          grupoId: habKey,
          grupoNombre: info.nombre,
          tipologiaDefault: defaultTipologia,
          tipologiasDisponibles: [defaultTipologia, 'cuestionario_lectura'],
          badgeMeta: `Reto #${act.numeroActividad} · ${act.nivelDificultad}`,
          esPersonalizada: !baseIds.has(act.id),
          preload: () => {
            const payload: PreloadedEditorPayload = {
              tituloActividad: act.titulo,
              tipologia: defaultTipologia,
              grupoCategoria: habKey,
              cuestionarioTexto: act.textoParaSustitucion?.textoCompleto || act.ejercicioModulacion?.fragmento || '',
              preguntasList: [],
              palabrasGrilla: [],
              paresList: (act.textoParaSustitucion?.palabrasMarcadas || []).map((pm) => ({
                elementoA: pm.palabraOriginal,
                elementoB: pm.opcionCorrecta,
              })),
              categoriasList: act.ejercicioArticulacion
                ? [
                    {
                      categoria: `Líneas (${act.ejercicioArticulacion.tipo})`,
                      itemsStr: act.ejercicioArticulacion.lineas.join(' | '),
                    },
                    {
                      categoria: 'Fonemas foco',
                      itemsStr: act.ejercicioArticulacion.fonemasFoco.join(', '),
                    },
                  ]
                : [],
              textoHuecos: (act.textoConHuecos || [])
                .map((h) => `${h.segmentoInicial} ___ ${h.segmentoContinuacion}`.trim())
                .join('\n'),
              solucionesHuecos: (act.textoConHuecos || []).map((h) => h.palabraCorrecta).join(', '),
              parametrosMision:
                act.ejercicioModulacion?.fragmento ||
                act.ejercicioArticulacion?.consejoArticulacion ||
                act.obraReferencia ||
                '',
              condicionVictoria:
                act.ejercicioModulacion?.guiaPausas ||
                act.ejercicioArticulacion?.consejoArticulacion ||
                '',
              taquitoConfig: createEmptyTaquitoConfig(),
              datosOriginalesJson: JSON.stringify(act, null, 2),
            };
            return payload;
          },
        });
      });
    });

    return items;
  }

  // 5. SUBO DE NIVEL (Seminarios -> Subcontenidos -> Practicar & Mejorar)
  const sems = SUBO_DE_NIVEL_DATA[cursoNorm] || SUBO_DE_NIVEL_DATA['2º Primaria'] || [];
  const items: ConsoleActivityItem[] = [];
  let runningNum = 1;

  sems.forEach((sem) => {
    sem.subcontenidos.forEach((sub) => {
      const teoriaBase = obtenerExplicacionTeoricaBase(sub.titulo, sub.descripcion);
      const teoriaActual = obtenerExplicacionTeoricaSubcontenido(sub, cursoNorm, approvedProposals);
      const teoriaModificada =
        teoriaActual.concepto !== teoriaBase.concepto ||
        teoriaActual.ejemplo !== teoriaBase.ejemplo ||
        teoriaActual.consejo !== teoriaBase.consejo;

      items.push({
        id: `teoria__${sub.id}`,
        numero: runningNum++,
        titulo: `💡 Teoría: ${sub.titulo}`,
        subtitulo: `${sem.titulo.replace(/^Seminario \d+:\s*/, '')} · Explicación infantil (Concepto, Ejemplo y Truco)`,
        icono: '💡',
        modulo: 'subo_nivel',
        grupoId: sem.id,
        grupoNombre: sem.titulo,
        subgrupoId: `${sub.id}::teoria`,
        tipologiaDefault: 'teoria_subcontenido',
        tipologiasDisponibles: ['teoria_subcontenido'],
        badgeMeta: 'TEORÍA INFANTIL',
        esPersonalizada: teoriaModificada,
        preload: () => ({
          tituloActividad: `Teoría: ${sub.titulo}`,
          tipologia: 'teoria_subcontenido',
          grupoCategoria: sem.id,
          subgrupoId: `${sub.id}::teoria`,
          cuestionarioTexto: '',
          preguntasList: [],
          palabrasGrilla: [],
          paresList: [],
          categoriasList: [],
          textoHuecos: '',
          solucionesHuecos: '',
          parametrosMision: '',
          condicionVictoria: '',
          taquitoConfig: createEmptyTaquitoConfig(),
          teoriaConfig: {
            subcontenidoId: sub.id,
            concepto: teoriaActual.concepto,
            ejemplo: teoriaActual.ejemplo,
            consejo: teoriaActual.consejo,
          },
          datosOriginalesJson: JSON.stringify(
            {
              subcontenidoId: sub.id,
              concepto: teoriaBase.concepto,
              ejemplo: teoriaBase.ejemplo,
              consejo: teoriaBase.consejo,
            },
            null,
            2
          ),
        }),
      });

      const pack = generarActividadesSubcontenido(cursoNorm, sem.numero, sub.id, sub.titulo);
      const mergedPack = applyProposalsToSuboDeNivel(
        pack.practicar,
        pack.mejorar,
        cursoNorm,
        sub.id,
        approvedProposals
      );
      const baseIds = new Set([...pack.practicar, ...pack.mejorar].map((a) => a.id));

      const combined: ActividadJuego[] = [...mergedPack.practicar, ...mergedPack.mejorar];
      combined.forEach((act) => {
        const idxEnModo =
          (act.modo === 'practicar' ? mergedPack.practicar : mergedPack.mejorar).indexOf(act) + 1;
        const tipologiaDefault =
          act.mecanica === 'parejas_semanticas'
            ? 'emparejamiento'
            : act.mecanica === 'completar_hueco'
            ? 'completar_huecos'
            : act.mecanica === 'arrastrar_ordenar'
            ? 'clasificacion_ordenacion'
            : act.mecanica === 'taquitoscopio'
            ? 'taquitoscopio_palabras'
            : 'cuestionario_lectura';

        items.push({
          id: act.id,
          numero: runningNum++,
          titulo: act.pregunta,
          subtitulo: `${sem.titulo.replace(/^Seminario \d+:\s*/, '')} · ${sub.titulo} (${act.modo === 'practicar' ? 'Practicar' : 'Mejorar'} #${idxEnModo})`,
          icono: act.modo === 'practicar' ? '📘' : '⚡',
          modulo: 'subo_nivel',
          grupoId: sem.id,
          grupoNombre: sem.titulo,
          subgrupoId: `${sub.id}::${act.modo}`,
          tipologiaDefault,
          tipologiasDisponibles: [tipologiaDefault, 'cuestionario_lectura', 'minijuego_mision'],
          badgeMeta: `${act.modo.toUpperCase()} #${idxEnModo} · ${act.mecanica.replace('_', ' ')}`,
          esPersonalizada: !baseIds.has(act.id),
          preload: () => {
            const payload: PreloadedEditorPayload = {
              tituloActividad: act.pregunta,
              tipologia: tipologiaDefault,
              grupoCategoria: sem.id,
              subgrupoId: `${sub.id}::${act.modo}`,
              cuestionarioTexto: act.explicacion || sub.descripcion,
              preguntasList:
                tipologiaDefault === 'cuestionario_lectura'
                  ? [
                      {
                        enunciado: act.pregunta,
                        opciones: [
                          act.opciones?.[0] || '',
                          act.opciones?.[1] || '',
                          act.opciones?.[2] || '',
                          act.opciones?.[3] || '',
                        ],
                        correctaIndex: typeof act.respuestaCorrecta === 'number' ? act.respuestaCorrecta : 0,
                      },
                    ]
                  : [],
              palabrasGrilla: [],
              paresList:
                tipologiaDefault === 'emparejamiento'
                  ? (act.opciones || []).map((o) => {
                      const parts = o.split(/[-=:➔]/);
                      return {
                        elementoA: (parts[0] || o).trim(),
                        elementoB: (parts.slice(1).join('-') || '').trim(),
                      };
                    })
                  : [],
              categoriasList:
                tipologiaDefault === 'clasificacion_ordenacion'
                  ? [
                      {
                        categoria: 'Elementos ordenados',
                        itemsStr: (act.itemsParaOrdenar || []).join(', '),
                      },
                    ]
                  : [],
              textoHuecos: tipologiaDefault === 'completar_huecos' ? act.pregunta : '',
              solucionesHuecos:
                tipologiaDefault === 'completar_huecos' && typeof act.respuestaCorrecta === 'number'
                  ? act.opciones?.[act.respuestaCorrecta] || ''
                  : String(act.respuestaCorrecta || ''),
              parametrosMision: act.explicacion || '',
              condicionVictoria: `Acertar reto (${act.mecanica})`,
              taquitoConfig:
                tipologiaDefault === 'taquitoscopio_palabras' && act.palabraFlash
                  ? {
                      targetType: 'mision',
                      categoriaFonologica: 'todas',
                      velocidadSugeridaMs: act.palabraFlashMs || 260,
                      icono: '⚡',
                      origenLectura: sub.titulo,
                      descripcion: act.pregunta,
                      palabrasDetalle: [
                        {
                          palabra: act.palabraFlash,
                          distractores: generarDistractoresPalabra(act.palabraFlash) as [string, string, string],
                          explicacion: act.explicacion || '',
                        },
                      ],
                    }
                  : createEmptyTaquitoConfig(),
              datosOriginalesJson: JSON.stringify(act, null, 2),
            };
            return payload;
          },
        });
      });
    });
  });

  return items;
}
