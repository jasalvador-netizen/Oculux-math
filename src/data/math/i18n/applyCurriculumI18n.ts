import type { SupportedLocale } from '../../../i18n/types';
import type {
  GradeMathCurriculum,
  SalonMision,
  FlashMision,
  LaboratorioIdealMision,
  OidoMatematicoMision,
  MaestroNumeroMision,
  DetectiveImposiblesMision,
  SudokuMagicoConfig,
  TangramPieza,
} from '../types';
import { TANGRAM_SILUETAS, SUDOKUS_VERIFICADOS } from '../templates';

export type NonDefaultLocale = Exclude<SupportedLocale, 'es'>;

export interface SalonTextPatch {
  titulo?: string;
  subtitulo?: string;
  objetivoCurricular?: string;
  reglaCopiloto?: string;
  sudokuPistaVisual?: string;
  tangramSiluetaNombre?: string;
  contenedores?: { etiqueta: string; descripcion: string }[];
  elementos?: string[];
  etiquetaMin?: string;
  etiquetaMax?: string;
  elementosOrdenar?: string[];
}

export interface FlashItemTextPatch {
  consigna?: string;
  expresionFlash?: string;
  subtextoFlash?: string;
  opciones?: string[];
  explicacion?: string;
}

export interface FlashTextPatch {
  titulo?: string;
  objetivoCurricular?: string;
  items?: FlashItemTextPatch[];
}

export interface IdealTextPatch {
  titulo?: string;
  contexto?: string;
  teaser?: string;
  enunciado?: string;
  datosReales?: string[];
  datosIntrusos?: string[];
  datoFaltanteDescripcion?: string;
  datoFaltanteOpciones?: string[];
  incognitaCorrecta?: string;
  incognitaOpciones?: string[];
  alertaPalabraClave?: string;
  estructuraOpciones?: string[];
  esquemaEtiquetas?: { total?: string; parteA?: string; parteB?: string; salto?: string; gruposCount?: number };
  operacionOpciones?: string[];
  unidadResultado?: string;
  preguntaVerificacion?: string;
  verificacionOpciones?: string[];
}

export interface OidoPreguntaTextPatch {
  enunciado?: string;
  opciones?: string[];
  explicacion?: string;
}

export interface OidoTextPatch {
  titulo?: string;
  tematica?: string;
  guionAudio?: string;
  pistasBlocNotas?: string[];
  preguntas?: OidoPreguntaTextPatch[];
}

export interface MaestroRetoTextPatch {
  enunciado?: string;
  opciones?: string[];
  explicacion?: string;
}

export interface MaestroTextPatch {
  titulo?: string;
  capsulaTitulo?: string;
  capsulaIdeaClave?: string;
  capsulaConsigna?: string;
  capsulaEtiquetaInicio?: string;
  capsulaEtiquetaSalto?: string;
  capsulaEtiquetaControl?: string;
  retos?: MaestroRetoTextPatch[];
}

export interface DetectiveTextPatch {
  titulo?: string;
  textoCaso?: string;
  ladoIzqLabel?: string;
  ladoDerLabel?: string;
  referenciaReal?: string;
  justificacionOpciones?: string[];
  explicacionExperta?: string;
}

export interface GradeLocalePatch {
  salon: Record<string, SalonTextPatch>;
  flash: Record<string, FlashTextPatch>;
  ideal: Record<string, IdealTextPatch>;
  oido: Record<string, OidoTextPatch>;
  maestro: Record<string, MaestroTextPatch>;
  detective: Record<string, DetectiveTextPatch>;
}

export type GradeMultiLocalePatch = Record<NonDefaultLocale, GradeLocalePatch>;

const BLOQUE_CURRICULAR_LABELS: Record<
  SupportedLocale,
  Record<MaestroNumeroMision['bloqueCurricular'], string>
> = {
  es: {
    Numeración: 'Numeración',
    'Valor Posicional': 'Valor Posicional',
    'Cálculo Flexible': 'Cálculo Flexible',
    Medida: 'Medida',
    'Fracciones y Decimales': 'Fracciones y Decimales',
    Geometría: 'Geometría',
  },
  eu: {
    Numeración: 'Zenbakikuntza',
    'Valor Posicional': 'Leku-balioa',
    'Cálculo Flexible': 'Kalkulu Malgua',
    Medida: 'Neurria',
    'Fracciones y Decimales': 'Zatikiak eta Hamartarrak',
    Geometría: 'Geometria',
  },
  ca: {
    Numeración: 'Numeració',
    'Valor Posicional': 'Valor Posicional',
    'Cálculo Flexible': 'Càlcul Flexible',
    Medida: 'Mesura',
    'Fracciones y Decimales': 'Fraccions i Decimals',
    Geometría: 'Geometria',
  },
  gl: {
    Numeración: 'Numeración',
    'Valor Posicional': 'Valor Posicional',
    'Cálculo Flexible': 'Cálculo Flexible',
    Medida: 'Medida',
    'Fracciones y Decimales': 'Fraccións e Decimais',
    Geometría: 'Xeometría',
  },
};

export function translateBloqueCurricular(
  bloque: MaestroNumeroMision['bloqueCurricular'],
  locale: SupportedLocale
): string {
  return BLOQUE_CURRICULAR_LABELS[locale]?.[bloque] || bloque;
}

export function patchSalonMission(m: SalonMision, p?: SalonTextPatch): SalonMision {
  if (!p) return m;
  return {
    ...m,
    titulo: p.titulo ?? m.titulo,
    subtitulo: p.subtitulo ?? m.subtitulo,
    objetivoCurricular: p.objetivoCurricular ?? m.objetivoCurricular,
    reglaCopiloto: p.reglaCopiloto ?? m.reglaCopiloto,
    sudokuMagico: m.sudokuMagico
      ? {
          ...m.sudokuMagico,
          pistaVisual: p.sudokuPistaVisual ?? m.sudokuMagico.pistaVisual,
        }
      : undefined,
    tangram: m.tangram
      ? {
          ...m.tangram,
          siluetaNombre: p.tangramSiluetaNombre ?? m.tangram.siluetaNombre,
        }
      : undefined,
    clasificacionOrden: m.clasificacionOrden
      ? {
          ...m.clasificacionOrden,
          contenedores: m.clasificacionOrden.contenedores?.map((c, idx) => ({
            ...c,
            etiqueta: p.contenedores?.[idx]?.etiqueta ?? c.etiqueta,
            descripcion: p.contenedores?.[idx]?.descripcion ?? c.descripcion,
          })),
          elementos: m.clasificacionOrden.elementos?.map((el, idx) => ({
            ...el,
            texto: p.elementos?.[idx] ?? el.texto,
          })),
          etiquetaMin: p.etiquetaMin ?? m.clasificacionOrden.etiquetaMin,
          etiquetaMax: p.etiquetaMax ?? m.clasificacionOrden.etiquetaMax,
          elementosOrdenar: m.clasificacionOrden.elementosOrdenar?.map((el, idx) => ({
            ...el,
            etiqueta: p.elementosOrdenar?.[idx] ?? el.etiqueta,
          })),
        }
      : undefined,
  };
}

export function patchFlashMission(m: FlashMision, p?: FlashTextPatch): FlashMision {
  if (!p) return m;
  return {
    ...m,
    titulo: p.titulo ?? m.titulo,
    objetivoCurricular: p.objetivoCurricular ?? m.objetivoCurricular,
    items: m.items.map((item, idx) => {
      const ip = p.items?.[idx];
      if (!ip) return item;
      return {
        ...item,
        consigna: ip.consigna ?? item.consigna,
        expresionFlash: ip.expresionFlash ?? item.expresionFlash,
        subtextoFlash: ip.subtextoFlash ?? item.subtextoFlash,
        opciones: ip.opciones ?? item.opciones,
        explicacion: ip.explicacion ?? item.explicacion,
      };
    }),
  };
}

export function patchIdealMission(
  m: LaboratorioIdealMision,
  p?: IdealTextPatch
): LaboratorioIdealMision {
  if (!p) return m;
  return {
    ...m,
    titulo: p.titulo ?? m.titulo,
    contexto: p.contexto ?? m.contexto,
    teaser: p.teaser ?? m.teaser,
    enunciado: p.enunciado ?? m.enunciado,
    datosReales: p.datosReales ?? m.datosReales,
    datosIntrusos: p.datosIntrusos ?? m.datosIntrusos,
    datoFaltanteDescripcion: p.datoFaltanteDescripcion ?? m.datoFaltanteDescripcion,
    datoFaltanteOpciones: p.datoFaltanteOpciones ?? m.datoFaltanteOpciones,
    incognitaCorrecta: p.incognitaCorrecta ?? m.incognitaCorrecta,
    incognitaOpciones: p.incognitaOpciones ?? m.incognitaOpciones,
    alertaPalabraClave: p.alertaPalabraClave ?? m.alertaPalabraClave,
    estructuraOpciones: p.estructuraOpciones ?? m.estructuraOpciones,
    esquemaEtiquetas: p.esquemaEtiquetas
      ? { ...m.esquemaEtiquetas, ...p.esquemaEtiquetas }
      : m.esquemaEtiquetas,
    operacionOpciones: p.operacionOpciones ?? m.operacionOpciones,
    unidadResultado: p.unidadResultado ?? m.unidadResultado,
    preguntaVerificacion: p.preguntaVerificacion ?? m.preguntaVerificacion,
    verificacionOpciones: p.verificacionOpciones ?? m.verificacionOpciones,
  };
}

export function idealMissionsToPatchMap(
  missions: LaboratorioIdealMision[]
): Record<string, IdealTextPatch> {
  const out: Record<string, IdealTextPatch> = {};
  for (const m of missions) {
    out[m.id] = {
      titulo: m.titulo,
      contexto: m.contexto,
      teaser: m.teaser,
      enunciado: m.enunciado,
      datosReales: m.datosReales,
      datosIntrusos: m.datosIntrusos,
      datoFaltanteDescripcion: m.datoFaltanteDescripcion,
      datoFaltanteOpciones: m.datoFaltanteOpciones,
      incognitaCorrecta: m.incognitaCorrecta,
      incognitaOpciones: m.incognitaOpciones,
      alertaPalabraClave: m.alertaPalabraClave,
      estructuraOpciones: m.estructuraOpciones,
      esquemaEtiquetas: m.esquemaEtiquetas,
      operacionOpciones: m.operacionOpciones,
      unidadResultado: m.unidadResultado,
      preguntaVerificacion: m.preguntaVerificacion,
      verificacionOpciones: m.verificacionOpciones,
    };
  }
  return out;
}

export function patchOidoMission(
  m: OidoMatematicoMision,
  p?: OidoTextPatch
): OidoMatematicoMision {
  if (!p) return m;
  return {
    ...m,
    titulo: p.titulo ?? m.titulo,
    tematica: p.tematica ?? m.tematica,
    guionAudio: p.guionAudio ?? m.guionAudio,
    pistasBlocNotas: p.pistasBlocNotas ?? m.pistasBlocNotas,
    preguntas: m.preguntas.map((q, idx) => {
      const qp = p.preguntas?.[idx];
      if (!qp) return q;
      return {
        ...q,
        enunciado: qp.enunciado ?? q.enunciado,
        opciones: qp.opciones ?? q.opciones,
        explicacion: qp.explicacion ?? q.explicacion,
      };
    }),
  };
}

export function patchMaestroMission(
  m: MaestroNumeroMision,
  p?: MaestroTextPatch
): MaestroNumeroMision {
  if (!p) return m;
  const cap = { ...m.capsulaCpa };
  if (p.capsulaTitulo) cap.titulo = p.capsulaTitulo;
  if (p.capsulaIdeaClave) cap.ideaClave = p.capsulaIdeaClave;
  if (p.capsulaConsigna) cap.consignaExploracion = p.capsulaConsigna;
  if (cap.topic === 'calculo') {
    if (p.capsulaEtiquetaInicio) cap.etiquetaInicio = p.capsulaEtiquetaInicio;
    if (p.capsulaEtiquetaSalto) cap.etiquetaSalto = p.capsulaEtiquetaSalto;
  }
  if (cap.topic === 'longitud_masa_capacidad' && p.capsulaEtiquetaControl) {
    cap.etiquetaControl = p.capsulaEtiquetaControl;
  }
  return {
    ...m,
    titulo: p.titulo ?? m.titulo,
    capsulaCpa: cap,
    retos: m.retos.map((r, idx) => {
      const rp = p.retos?.[idx];
      if (!rp) return r;
      return {
        ...r,
        enunciado: rp.enunciado ?? r.enunciado,
        opciones: rp.opciones ?? r.opciones,
        explicacion: rp.explicacion ?? r.explicacion,
      };
    }),
  };
}

export function patchDetectiveMission(
  m: DetectiveImposiblesMision,
  p?: DetectiveTextPatch
): DetectiveImposiblesMision {
  if (!p) return m;
  return {
    ...m,
    titulo: p.titulo ?? m.titulo,
    textoCaso: p.textoCaso ?? m.textoCaso,
    datosParaHerramienta: {
      ...m.datosParaHerramienta,
      ladoIzqLabel: p.ladoIzqLabel ?? m.datosParaHerramienta.ladoIzqLabel,
      ladoDerLabel: p.ladoDerLabel ?? m.datosParaHerramienta.ladoDerLabel,
      referenciaReal: p.referenciaReal ?? m.datosParaHerramienta.referenciaReal,
    },
    justificacionOpciones: p.justificacionOpciones ?? m.justificacionOpciones,
    explicacionExperta: p.explicacionExperta ?? m.explicacionExperta,
  };
}

export function applyGradeLocalePatch(
  base: GradeMathCurriculum,
  patchMap: GradeMultiLocalePatch | undefined,
  locale: SupportedLocale
): GradeMathCurriculum {
  if (locale === 'es' || !patchMap) return base;
  const patch = patchMap[locale];
  if (!patch) return base;

  return {
    curso: base.curso,
    salonJuegos: base.salonJuegos.map((m) => patchSalonMission(m, patch.salon[m.id])),
    flashNumerico: base.flashNumerico.map((m) => patchFlashMission(m, patch.flash[m.id])),
    laboratorioIdeal: base.laboratorioIdeal.map((m) => patchIdealMission(m, patch.ideal[m.id])),
    oidoMatematico: base.oidoMatematico.map((m) => patchOidoMission(m, patch.oido[m.id])),
    maestroNumero: base.maestroNumero.map((m) => patchMaestroMission(m, patch.maestro[m.id])),
    detectiveImposibles: base.detectiveImposibles.map((m) =>
      patchDetectiveMission(m, patch.detective[m.id])
    ),
  };
}

export const TANGRAM_NAMES_I18N: Record<NonDefaultLocale, Record<string, string>> = {
  eu: {
    casa: 'Itsasargiko Etxea',
    barco: 'Oculux Belaontzia',
    cohete: 'Suziri Esploratzailea',
    pez: 'Iparrorratz Arraina',
  },
  ca: {
    casa: 'Casa del Far',
    barco: 'Veler de Navegació',
    cohete: 'Coet Explorador',
    pez: 'Peix Brúixola',
  },
  gl: {
    casa: 'Casa do Faro',
    barco: 'Veleiro de Navegación',
    cohete: 'Foguete Explorador',
    pez: 'Peixe Compás',
  },
};

export const SUDOKU_PISTAS_I18N: Record<NonDefaultLocale, Record<string, string>> = {
  eu: {
    s4_a: 'Errenkada, zutabe eta 2×2 kutxa bakoitzak 1, 2, 3 eta 4 zenbakiak izan behar ditu errepikatu gabe.',
    s4_b: 'Bilatu zein zenbaki falta den goiko ezkerreko lehen 2×2 kutxan.',
    cm3_15: 'Errenkada, zutabe eta diagonal guztien batura 15 da. Erdigunea beti 5 da.',
    cm3_18: 'Errenkada, zutabe eta diagonal bakoitzak 18 batu behar du zehazki.',
    s6_a: 'Erabili 1etik 6rako zenbakiak errenkada, zutabe edo 2×3 bloke berean errepikatu gabe.',
    cm4_34: 'Dürer-en karratu magikoa: errenkada, zutabe eta diagonal bakoitzak 34 batzen du.',
    s9_a: 'Bete hutsuneak errenkada, zutabea eta 3×3 koadrantea (1etik 9rako zenbakiak) egiaztatuz.',
  },
  ca: {
    s4_a: 'Cada fila, columna i caixa 2×2 ha de contenir els nombres 1, 2, 3 i 4 sense repetir.',
    s4_b: 'Cerca quin nombre falta a la primera caixa 2×2 de dalt a l’esquerra.',
    cm3_15: 'Totes les files, columnes i diagonals sumen 15. El centre sempre és 5.',
    cm3_18: 'Cada fila, columna i diagonal ha de sumar exactament 18.',
    s6_a: 'Fes servir els nombres de l’1 al 6 sense repetir-ne cap en fila, columna ni bloc 2×3.',
    cm4_34: 'Quadrat màgic de Dürer: cada fila, columna i diagonal suma 34.',
    s9_a: 'Completa les caselles buides comprovant la fila, la columna i el quadrant 3×3 (nombres de l’1 al 9).',
  },
  gl: {
    s4_a: 'Cada fila, columna e caixa 2×2 debe conter os números 1, 2, 3 e 4 sen repetir.',
    s4_b: 'Busca que número falta na primeira caixa 2×2 arriba á esquerda.',
    cm3_15: 'Todas as filas, columnas e diagonais suman 15. O centro sempre é 5.',
    cm3_18: 'Cada fila, columna e diagonal debe sumar exactamente 18.',
    s6_a: 'Usa os números do 1 ao 6 sen repetir en ningunha fila, columna nin bloque 2×3.',
    cm4_34: 'Cadrado máxico de Durero: cada fila, columna e diagonal suma 34.',
    s9_a: 'Completa as casas baleiras comprobando a fila, a columna e o cuadrante 3×3 (números do 1 ao 9).',
  },
};

export function getLocalizedTangramSiluetas(
  locale: SupportedLocale
): Record<string, { nombre: string; piezas: TangramPieza[] }> {
  if (locale === 'es') return TANGRAM_SILUETAS;
  const names = TANGRAM_NAMES_I18N[locale];
  const out: Record<string, { nombre: string; piezas: TangramPieza[] }> = {};
  for (const [k, v] of Object.entries(TANGRAM_SILUETAS)) {
    out[k] = { ...v, nombre: names[k] ?? v.nombre };
  }
  return out;
}

export function getLocalizedSudokusVerificados(
  locale: SupportedLocale
): Record<string, SudokuMagicoConfig> {
  if (locale === 'es') return SUDOKUS_VERIFICADOS;
  const pistas = SUDOKU_PISTAS_I18N[locale];
  const out: Record<string, SudokuMagicoConfig> = {};
  for (const [k, v] of Object.entries(SUDOKUS_VERIFICADOS)) {
    out[k] = { ...v, pistaVisual: pistas[k] ?? v.pistaVisual };
  }
  return out;
}
