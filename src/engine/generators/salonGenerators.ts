import {
  SHUT_THE_BOX_TILES,
  formatShutBoxMoveText,
  getShutTheBoxValidMoves,
  type ShutBoxArithmeticOp,
  type ShutBoxOp,
} from '../shutTheBoxRules';
import type { MecanicaSalonJuegos, SalonMision, ScaffoldingLevel } from '../../data/math/types';
import type {
  ChallengeGenerator,
  ChallengeGeneratorOptions,
  CpaScaffoldSpec,
  GeneratedChallenge,
} from '../MissionEngine';
import {
  buildUniqueNumericOptions,
  buildUniqueStringOptions,
  formatEsDecimal,
  getActiveLocale,
  getMathGlossary,
  nextInstanceId,
  pickL,
  pickOne,
  randInt,
  shuffleArray,
} from './sharedRandom';

export type SalonChallengeKind =
  | 'shut_the_box_round'
  | 'el_99_turn'
  | 'sudoku_cell'
  | 'tangram_match'
  | 'classify_set';

export interface SalonChallengePayload {
  mecanica: MecanicaSalonJuegos;
  kind: SalonChallengeKind;
  tituloReto: string;
  enunciado: string;
  shutBox?: {
    dados: number[];
    fichasDisponibles: number[];
    operacionesPermitidas: ShutBoxArithmeticOp[];
    solucionEjemplo: string;
  };
  el99?: {
    pozoActual: number;
    metaLimite: number;
    manoCartas: { id: string; etiqueta: string; delta: number; esSeguro: boolean; explicacion: string }[];
  };
  sudokuCell?: {
    varianteLabel: string;
    tableroPreview: (number | null)[][];
    targetRow: number;
    targetCol: number;
    sumaObjetivo?: number;
    opciones: string[];
    correctaIndex: number;
  };
  tangram?: {
    siluetaNombre: string;
    formaNombre: string;
    formaTipo: 'triangulo_grande' | 'triangulo_mediano' | 'triangulo_pequeno' | 'cuadrado' | 'romboide';
    formaColor?: string;
    rotacionObjetivo: number;
    rotacionInicial?: number;
    visualOnly?: boolean;
    opcionesRotacion?: number[];
    opciones: string[];
    correctaIndex: number;
  };
  classify?: {
    subtipo: 'clasificar_contenedores' | 'ordenar_recta';
    itemTexto: string;
    visualKey?: string;
    isVisualOnly?: boolean;
    opciones: string[];
    containerMetas?: { id: string; etiqueta: string; descripcion: string }[];
    correctaIndex: number;
    correctaIndices?: number[];
    correctaContainerIds?: string[];
    multiSelect?: boolean;
  };
}

function buildSalonChallenge(
  templateId: string,
  signature: string,
  payload: SalonChallengePayload,
  errorSiFalla: 'canjes' | 'unidades' | 'estimacion' | 'valor_posicional',
  explicacionCpa: string,
  cpaScaffold: CpaScaffoldSpec,
  scaffoldingLevel: ScaffoldingLevel = 2
): GeneratedChallenge<SalonChallengePayload> {
  return {
    instanceId: nextInstanceId('salon'),
    signature,
    templateId,
    errorSiFalla,
    explicacionCpa,
    cpaScaffold,
    scaffoldingLevel,
    payload,
  };
}

function genShutTheBox(mision: SalonMision, salt: number, level: ScaffoldingLevel = 2): GeneratedChallenge<SalonChallengePayload> {
  const loc = getActiveLocale();
  const maxFicha = 9;
  const rawOps: ShutBoxArithmeticOp[] =
    mision.curso === '2º Primaria' && mision.numero < 10
      ? ['+', '-']
      : mision.shutTheBox?.permitirOperaciones && mision.shutTheBox.permitirOperaciones.length > 0
      ? mision.shutTheBox.permitirOperaciones
      : ['+', '-', '×', '÷'];
  const ops: ShutBoxArithmeticOp[] = rawOps;
  const allowedMovesOps: ShutBoxOp[] = ['nada', ...ops];
  const allTiles = [...SHUT_THE_BOX_TILES];

  let d1 = level === 1 ? randInt(1, 5) : randInt(1, 6);
  let d2 = level === 1 ? randInt(1, 4) : randInt(1, 6);
  for (let tries = 0; tries < 20; tries += 1) {
    if (getShutTheBoxValidMoves([d1, d2], allTiles, allowedMovesOps).length > 0) break;
    d1 = level === 1 ? randInt(1, 5) : randInt(1, 6);
    d2 = level === 1 ? randInt(1, 4) : randInt(1, 6);
  }

  const dropCount = level === 1 ? 0 : level === 3 ? (salt % 2) + 3 : salt % 3;
  const dropped = new Set<number>();

  for (let i = 0; i < dropCount; i += 1) {
    const candidate = randInt(1, maxFicha);
    const nextDropped = new Set(dropped);
    nextDropped.add(candidate);
    const nextOpen = allTiles.filter((t) => !nextDropped.has(t));
    if (getShutTheBoxValidMoves([d1, d2], nextOpen, allowedMovesOps).length > 0) {
      dropped.add(candidate);
    }
  }
  const fichas = allTiles.filter((t) => !dropped.has(t));
  const validMoves = getShutTheBoxValidMoves([d1, d2], fichas, allowedMovesOps);
  const basePreferredOrder: ('÷' | '×' | '-' | '+' | 'nada')[] =
    level === 1 ? ['+', 'nada', '-', '×', '÷'] : ['÷', '×', '-', '+', 'nada'];
  const preferredOrder = basePreferredOrder.filter((op) => allowedMovesOps.includes(op));
  const sortedMoves = [...validMoves].sort(
    (a, b) => preferredOrder.indexOf(a.op) - preferredOrder.indexOf(b.op)
  );
  const ejemplo = sortedMoves.length > 0 ? formatShutBoxMoveText(sortedMoves[0], loc) : `${d1} + ${d2}`;
  const hasMultDiv = ops.includes('×') || ops.includes('÷');
  const opsCompact = ops.map((op) => (op === '-' ? '−' : op)).join(', ');

  const tituloReto =
    level === 1
      ? pickL(
          { es: 'Tirada Guiada de Dados', eu: 'Dado-jaurtiketa Gidatua', ca: 'Tirada Guiada de Daus', gl: 'Tirada Guiada de Dados' },
          loc
        )
      : level === 3 && hasMultDiv
      ? pickL(
          { es: 'Tirada Táctica Multioperación', eu: 'Eragiketa Anitzeko Jaurtiketa Taktikoa', ca: 'Tirada Tàctica Multioperació', gl: 'Tirada Táctica Multioperación' },
          loc
        )
      : pickL(
          { es: 'Tirada Estratégica de Dados', eu: 'Dado-jaurtiketa Estrategikoa', ca: 'Tirada Estratègica de Daus', gl: 'Tirada Estratéxica de Dados' },
          loc
        );

  const opsDescEs = hasMultDiv ? 'suma (+), resta (−), multiplicación (×), división (÷)' : 'suma (+), resta (−)';
  const opsDescEu = hasMultDiv ? 'batuketa (+), kenketa (−), biderketa (×), zatiketa (÷)' : 'batuketa (+), kenketa (−)';
  const opsDescCa = hasMultDiv ? 'suma (+), resta (−), multiplicació (×), divisió (÷)' : 'suma (+), resta (−)';
  const opsDescGl = hasMultDiv ? 'suma (+), resta (−), multiplicación (×), división (÷)' : 'suma (+), resta (−)';

  const enunciado = pickL(
    {
      es: `Dados: [${d1}] y [${d2}]. Manipula los dados con ${opsDescEs} o sin operar (los 2 dados) para cerrar ficha(s) del 1 al 9.`,
      eu: `Dadoak: [${d1}] eta [${d2}]. Manipulatu dadoak ${opsDescEu} edo eragiketarik gabe (2 dadoak) erabiliz 1etik 9ra fitxak ixteko.`,
      ca: `Daus: [${d1}] i [${d2}]. Manipula els daus amb ${opsDescCa} o sense operar (tots 2 daus) per tancar fitxes de l’1 al 9.`,
      gl: `Dados: [${d1}] e [${d2}]. Manipula os dados con ${opsDescGl} ou sen operar (os 2 dados) para pechar fichas do 1 ao 9.`,
    },
    loc
  );

  const explicacion = pickL(
    {
      es: `Con los dados ${d1} y ${d2}, una jugada válida es ${ejemplo} (también valen las demás operaciones ${opsCompact} exactas o cerrar los dos dados si están abiertos).`,
      eu: `${d1} eta ${d2} dadoekin, jokaldi baliozko bat ${ejemplo} da (${opsCompact} zehatzak edo bi dadoak irekita badaude biak ixtea ere balio dute).`,
      ca: `Amb els daus ${d1} i ${d2}, una jugada vàlida és ${ejemplo} (també serveixen les altres operacions ${opsCompact} exactes o tancar els dos daus si són oberts).`,
      gl: `Cos dados ${d1} e ${d2}, unha xogada válida é ${ejemplo} (tamén valen as outras operacións ${opsCompact} exactas ou pechar os dous dados se están abertos).`,
    },
    loc
  );

  const diceWord = pickL({ es: 'Dados', eu: 'Dadoak', ca: 'Daus', gl: 'Dados' }, loc);

  return buildSalonChallenge(
    `salon_stb_l${level}`,
    `stb_l${level}_9_${d1}_${d2}_${Array.from(dropped).join('_')}`,
    {
      mecanica: 'shut_the_box',
      kind: 'shut_the_box_round',
      tituloReto,
      enunciado,
      shutBox: {
        dados: [d1, d2],
        fichasDisponibles: fichas,
        operacionesPermitidas: ops,
        solucionEjemplo: ejemplo,
      },
    },
    'canjes',
    explicacion,
    {
      kind: 'flash_patron',
      resumen: `${diceWord} [${d1}, ${d2}] → ${ejemplo}`,
      pista: pickL(
        {
          es: `Combina [${d1}] y [${d2}] (${opsCompact}) o úsalos por separado en las fichas (1–9).`,
          eu: `Konbinatu [${d1}] eta [${d2}] (${opsCompact}) edo erabili aparte fitxetan (1–9).`,
          ca: `Combina [${d1}] i [${d2}] (${opsCompact}) o usa’ls per separat a les fitxes (1–9).`,
          gl: `Combina [${d1}] e [${d2}] (${opsCompact}) ou úsaos por separado nas fichas (1–9).`,
        },
        loc
      ),
    },
    level
  );
}

function genEl99(mision: SalonMision, salt: number, level: ScaffoldingLevel = 2): GeneratedChallenge<SalonChallengePayload> {
  const loc = getActiveLocale();
  const meta = mision.el99?.metaLimite || 99;
  const isDec = mision.el99?.modoAvanzado === 'decimales';
  const pozo =
    level === 1
      ? Math.max(8, meta - randInt(16, 26))
      : level === 3
      ? isDec
        ? Number((meta - pickOne([1.5, 2.2, 3.4])).toFixed(1))
        : Math.max(10, meta - randInt(1, 5))
      : isDec
      ? Number((randInt(80, 96) + pickOne([0.2, 0.5, 0.8])).toFixed(1))
      : randInt(Math.max(12, meta - 15), meta - 2);
  const margen = Number((meta - pozo).toFixed(2));

  const safeVal = level === 3 ? Math.max(1, Math.floor(margen)) : Math.max(1, Math.min(8, Math.floor(margen)));
  const unsafeHigh = level === 3 ? Math.floor(margen) + randInt(1, 3) : Math.floor(margen) + randInt(3, 12);
  const cartas = shuffleArray([
    {
      id: 'c_safe',
      etiqueta: `+${safeVal}`,
      delta: safeVal,
      esSeguro: true,
      explicacion: `${pozo} + ${safeVal} = ${Number((pozo + safeVal).toFixed(1))} ≤ ${meta}.`,
    },
    {
      id: 'c_rev',
      etiqueta: '-10',
      delta: -10,
      esSeguro: true,
      explicacion: pickL(
        {
          es: `Baja el pozo a ${Number((pozo - 10).toFixed(1))} para alejarte de ${meta}.`,
          eu: `Potea ${Number((pozo - 10).toFixed(1))}ra jaisten du, ${meta}tik urruntzeko.`,
          ca: `Baixa el pot a ${Number((pozo - 10).toFixed(1))} per allunyar-te de ${meta}.`,
          gl: `Baixa o pote a ${Number((pozo - 10).toFixed(1))} para afastarte de ${meta}.`,
        },
        loc
      ),
    },
    {
      id: 'c_bust1',
      etiqueta: `+${unsafeHigh}`,
      delta: unsafeHigh,
      esSeguro: false,
      explicacion: pickL(
        {
          es: `${pozo} + ${unsafeHigh} = ${Number((pozo + unsafeHigh).toFixed(1))} > ${meta} (te pasas).`,
          eu: `${pozo} + ${unsafeHigh} = ${Number((pozo + unsafeHigh).toFixed(1))} > ${meta} (gainditzen duzu).`,
          ca: `${pozo} + ${unsafeHigh} = ${Number((pozo + unsafeHigh).toFixed(1))} > ${meta} (et passes).`,
          gl: `${pozo} + ${unsafeHigh} = ${Number((pozo + unsafeHigh).toFixed(1))} > ${meta} (pásaste).`,
        },
        loc
      ),
    },
    {
      id: 'c_bust2',
      etiqueta: `+${unsafeHigh + 4}`,
      delta: unsafeHigh + 4,
      esSeguro: false,
      explicacion: pickL(
        {
          es: `${pozo} + ${unsafeHigh + 4} superaría el límite de ${meta}.`,
          eu: `${pozo} + ${unsafeHigh + 4} batuketak ${meta}ko muga gaindituko luke.`,
          ca: `${pozo} + ${unsafeHigh + 4} superaria el límit de ${meta}.`,
          gl: `${pozo} + ${unsafeHigh + 4} superaría o límite de ${meta}.`,
        },
        loc
      ),
    },
  ]);

  const tituloReto =
    level === 3
      ? pickL(
          {
            es: `Zona Crítica del Pozo (${pozo} / ${meta})`,
            eu: `Potearen Eremu Kritikoa (${pozo} / ${meta})`,
            ca: `Zona Crítica del Pot (${pozo} / ${meta})`,
            gl: `Zona Crítica do Pote (${pozo} / ${meta})`,
          },
          loc
        )
      : pickL(
          {
            es: `Control del Pozo (${pozo} / ${meta})`,
            eu: `Potearen Kontrola (${pozo} / ${meta})`,
            ca: `Control del Pot (${pozo} / ${meta})`,
            gl: `Control do Pote (${pozo} / ${meta})`,
          },
          loc
        );

  const enunciado = pickL(
    {
      es: `El pozo acumulado está en ${pozo} y el límite máximo es ${meta}. Juega una carta que NO se pase de ${meta}:`,
      eu: `Pote metatua ${pozo}an dago eta gehieneko muga ${meta} da. Jokatu ${meta}tik pasatzen EZ den karta bat:`,
      ca: `El pot acumulat està en ${pozo} i el límit màxim és ${meta}. Juga una carta que NO passi de ${meta}:`,
      gl: `O pote acumulado está en ${pozo} e o límite máximo é ${meta}. Xoga unha carta que NON pase de ${meta}:`,
    },
    loc
  );

  const explicacion = pickL(
    {
      es: `Debes elegir una carta cuyo resultado final sea ≤ ${meta}.`,
      eu: `Azken emaitza ≤ ${meta} duen karta bat aukeratu behar duzu.`,
      ca: `Has de triar una carta el resultat final de la qual sigui ≤ ${meta}.`,
      gl: `Debes escoller unha carta cuxo resultado final sexa ≤ ${meta}.`,
    },
    loc
  );

  return buildSalonChallenge(
    `salon_99_l${level}`,
    `el99_l${level}_${meta}_${pozo}_${safeVal}_${salt % 3}`,
    {
      mecanica: 'el_99',
      kind: 'el_99_turn',
      tituloReto,
      enunciado,
      el99: {
        pozoActual: pozo,
        metaLimite: meta,
        manoCartas: cartas,
      },
    },
    'canjes',
    explicacion,
    {
      kind: 'recta_salto',
      inicio: Number(pozo.toFixed(1)),
      salto: Math.max(0, Number(margen.toFixed(1))),
      op: 'suma',
      ocultar: 'salto',
      etiquetaInicio: Number.isInteger(pozo) ? `${pozo}` : formatEsDecimal(pozo, 1),
      etiquetaSalto: `+ ? ≤ ${Number.isInteger(margen) ? margen : formatEsDecimal(margen, 1)}`,
      etiquetaFin: Number.isInteger(meta) ? `${meta}` : formatEsDecimal(meta, 1),
    },
    level
  );
}

function genSudokuOrMagicCell(mision: SalonMision, salt: number): GeneratedChallenge<SalonChallengePayload> {
  const loc = getActiveLocale();
  const cfg = mision.sudokuMagico;
  if (cfg?.variante.startsWith('cuadrado_magico')) {
    const is4x4 = cfg.variante === 'cuadrado_magico_4x4';
    const baseGrid = is4x4
      ? [
          [16, 3, 2, 13],
          [5, 10, 11, 8],
          [9, 6, 7, 12],
          [4, 15, 14, 1],
        ]
      : [
          [8, 1, 6],
          [3, 5, 7],
          [4, 9, 2],
        ];
    const shift = (salt % 5) * (is4x4 ? 1 : 2);
    const sol = baseGrid.map((row) => row.map((v) => v + shift));
    const sumaObjetivo = sol[0].reduce((a, b) => a + b, 0);
    const tr = randInt(0, sol.length - 1);
    const tc = randInt(0, sol[0].length - 1);
    const ans = sol[tr][tc];
    const preview = sol.map((row, r) => row.map((v, c) => (r === tr && c === tc ? null : v)));
    const { opciones, correctaIndex } = buildUniqueNumericOptions(ans, [ans + 1, ans - 1, ans + 2, ans - 2]);
    const exp = pickL(
      {
        es: `En este cuadrado mágico cada fila y columna suma ${sumaObjetivo}. En la fila ${tr + 1}, falta ${ans}.`,
        eu: `Karratu magiko honetan errenkada eta zutabe bakoitzak ${sumaObjetivo} batzen du. ${tr + 1}. errenkadan ${ans} falta da.`,
        ca: `En aquest quadrat màgic cada fila i columna suma ${sumaObjetivo}. A la fila ${tr + 1}, falta ${ans}.`,
        gl: `Neste cadrado máxico cada fila e columna suma ${sumaObjetivo}. Na fila ${tr + 1}, falta ${ans}.`,
      },
      loc
    );
    const varianteLabel = pickL(
      {
        es: is4x4 ? 'Cuadrado Mágico 4×4' : 'Cuadrado Mágico 3×3',
        eu: is4x4 ? '4×4 Karratu Magikoa' : '3×3 Karratu Magikoa',
        ca: is4x4 ? 'Quadrat Màgic 4×4' : 'Quadrat Màgic 3×3',
        gl: is4x4 ? 'Cadrado Máxico 4×4' : 'Cadrado Máxico 3×3',
      },
      loc
    );
    return buildSalonChallenge(
      'salon_cm',
      `cm_${is4x4 ? 4 : 3}_${shift}_${tr}_${tc}`,
      {
        mecanica: 'sudoku_magico',
        kind: 'sudoku_cell',
        tituloReto: pickL(
          {
            es: `Cuadrado Mágico (Suma ${sumaObjetivo})`,
            eu: `Karratu Magikoa (Batura ${sumaObjetivo})`,
            ca: `Quadrat Màgic (Suma ${sumaObjetivo})`,
            gl: `Cadrado Máxico (Suma ${sumaObjetivo})`,
          },
          loc
        ),
        enunciado: pickL(
          {
            es: `Todas las filas, columnas y diagonales suman ${sumaObjetivo}. ¿Qué número falta en la casilla marcada «?»?`,
            eu: `Errenkada, zutabe eta diagonal guztiek ${sumaObjetivo} batzen dute. Zer zenbaki falta da «?» laukitxoan?`,
            ca: `Totes les files, columnes i diagonals sumen ${sumaObjetivo}. Quin nombre falta a la casella marcada «?»?`,
            gl: `Todas as filas, columnas e diagonais suman ${sumaObjetivo}. Que número falta na casa marcada «?»?`,
          },
          loc
        ),
        sudokuCell: {
          varianteLabel,
          tableroPreview: preview,
          targetRow: tr,
          targetCol: tc,
          sumaObjetivo,
          opciones,
          correctaIndex,
        },
      },
      'canjes',
      exp,
      {
        kind: 'flash_patron',
        resumen: pickL(
          {
            es: `Fila completa suma ${sumaObjetivo} → casilla = ${ans}`,
            eu: `Errenkada osoak ${sumaObjetivo} batzen du → laukitxoa = ${ans}`,
            ca: `Fila completa suma ${sumaObjetivo} → casella = ${ans}`,
            gl: `Fila completa suma ${sumaObjetivo} → casa = ${ans}`,
          },
          loc
        ),
        pista: pickL(
          {
            es: `La línea completa suma ${sumaObjetivo}: resta a ${sumaObjetivo} los números ya visibles.`,
            eu: `Lerro osoak ${sumaObjetivo} batzen du: kendu ${sumaObjetivo}ri ageri diren zenbakiak.`,
            ca: `La línia completa suma ${sumaObjetivo}: resta a ${sumaObjetivo} els nombres visibles.`,
            gl: `A liña completa suma ${sumaObjetivo}: réstalle a ${sumaObjetivo} os números visibles.`,
          },
          loc
        ),
      }
    );
  }

  // Sudoku (4x4, 6x6 o 9x9)
  const sol = cfg?.solucion || [
    [1, 2, 3, 4],
    [3, 4, 1, 2],
    [2, 1, 4, 3],
    [4, 3, 2, 1],
  ];
  const n = sol.length;
  const tr = (salt + randInt(0, n - 1)) % n;
  const tc = (salt * 2 + randInt(0, n - 1)) % n;
  const ans = sol[tr][tc];
  const preview = sol.map((row, r) =>
    row.map((v, c) => {
      if (r === tr && c === tc) return null;
      if ((r + c + salt) % 5 === 0 && r !== tr && c !== tc) return null;
      return v;
    })
  );
  const { opciones, correctaIndex } = buildUniqueNumericOptions(
    ans,
    Array.from({ length: n }, (_, i) => i + 1).filter((v) => v !== ans)
  );
  const exp = pickL(
    {
      es: `En la fila ${tr + 1} y columna ${tc + 1} están todos los números del 1 al ${n} excepto el ${ans}.`,
      eu: `${tr + 1}. errenkadan eta ${tc + 1}. zutabean 1etik ${n}rako zenbaki guztiak daude ${ans} izan ezik.`,
      ca: `A la fila ${tr + 1} i columna ${tc + 1} hi ha tots els nombres de l’1 al ${n} excepte el ${ans}.`,
      gl: `Na fila ${tr + 1} e columna ${tc + 1} están todos os números do 1 ao ${n} agás o ${ans}.`,
    },
    loc
  );
  return buildSalonChallenge(
    'salon_sudoku',
    `sud_${n}_${tr}_${tc}_${salt % 4}`,
    {
      mecanica: 'sudoku_magico',
      kind: 'sudoku_cell',
      tituloReto: pickL(
        {
          es: `Deducción en Sudoku ${n}×${n}`,
          eu: `Dedukzioa ${n}×${n} Sudokuan`,
          ca: `Deducció en Sudoku ${n}×${n}`,
          gl: `Dedución en Sudoku ${n}×${n}`,
        },
        loc
      ),
      enunciado: pickL(
        {
          es: `Observa la fila, la columna y la caja de la casilla «?». ¿Qué número del 1 al ${n} completa el hueco sin repetir?`,
          eu: `Behatu «?» laukitxoaren errenkada, zutabea eta kutxa. 1etik ${n}rako zer zenbakik osatzen du hutsunea errepikatu gabe?`,
          ca: `Observa la fila, la columna i la caixa de la casella «?». Quin nombre de l’1 al ${n} completa el buit sense repetir?`,
          gl: `Observa a fila, a columna e a caixa da casa «?». Que número do 1 ao ${n} completa o oco sen repetir?`,
        },
        loc
      ),
      sudokuCell: {
        varianteLabel: `Sudoku ${n}×${n}`,
        tableroPreview: preview,
        targetRow: tr,
        targetCol: tc,
        opciones,
        correctaIndex,
      },
    },
    'valor_posicional',
    exp,
    {
      kind: 'flash_patron',
      resumen: pickL(
        {
          es: `Por exclusión en fila ${tr + 1} y col ${tc + 1} → ${ans}`,
          eu: `${tr + 1}. errenkadan eta ${tc + 1}. zutabean baztertuz → ${ans}`,
          ca: `Per exclusió a fila ${tr + 1} i col ${tc + 1} → ${ans}`,
          gl: `Por exclusión en fila ${tr + 1} e col ${tc + 1} → ${ans}`,
        },
        loc
      ),
      pista: pickL(
        {
          es: `Tacha del 1 al ${n} los números que ya aparecen en la fila ${tr + 1} y columna ${tc + 1}.`,
          eu: `Baztertu 1etik ${n}ra ${tr + 1}. errenkadan eta ${tc + 1}. zutabean dauden zenbakiak.`,
          ca: `Ratlla de l’1 al ${n} els nombres que ja surten a la fila ${tr + 1} i columna ${tc + 1}.`,
          gl: `Risca do 1 ao ${n} os números que xa aparecen na fila ${tr + 1} e columna ${tc + 1}.`,
        },
        loc
      ),
    }
  );
}

function genTangramChallenge(mision: SalonMision, salt: number): GeneratedChallenge<SalonChallengePayload> {
  const loc = getActiveLocale();
  const isVisualOnlyCycle =
    mision.curso === '1º Primaria' ||
    mision.curso === '2º Primaria' ||
    mision.curso === '3º Primaria' ||
    mision.curso === '4º Primaria';
  const allPiezas = mision.tangram?.piezas || [];
  const visualPiezas = allPiezas.filter((piece) => piece.forma !== 'cuadrado');
  const poolPiezas = visualPiezas.length > 0 ? visualPiezas : allPiezas;
  const p = poolPiezas[(salt + randInt(0, Math.max(0, poolPiezas.length - 1))) % Math.max(1, poolPiezas.length)] || {
    id: 'p1',
    forma: 'triangulo_grande' as const,
    color: '#3b82f6',
    targetX: 150,
    targetY: 150,
    targetRot: 90,
  };
  const formaLabelMap: Record<typeof loc, Record<typeof p.forma, string>> = {
    es: {
      triangulo_grande: 'Triángulo grande',
      triangulo_mediano: 'Triángulo mediano',
      triangulo_pequeno: 'Triángulo pequeño',
      cuadrado: 'Cuadrado',
      romboide: 'Romboide',
    },
    eu: {
      triangulo_grande: 'Triangelu handia',
      triangulo_mediano: 'Triangelu ertaina',
      triangulo_pequeno: 'Triangelu txikia',
      cuadrado: 'Karratua',
      romboide: 'Erronboidea',
    },
    ca: {
      triangulo_grande: 'Triangle gran',
      triangulo_mediano: 'Triangle mitjà',
      triangulo_pequeno: 'Triangle petit',
      cuadrado: 'Quadrat',
      romboide: 'Romboide',
    },
    gl: {
      triangulo_grande: 'Triángulo grande',
      triangulo_mediano: 'Triángulo mediano',
      triangulo_pequeno: 'Triángulo pequeno',
      cuadrado: 'Cadrado',
      romboide: 'Romboide',
    },
  };
  const formaNombre = (formaLabelMap[loc] || formaLabelMap.es)[p.forma];
  const siluetaNombre = mision.tangram?.siluetaNombre || 'Tangram';

  if (isVisualOnlyCycle) {
    const validRots = p.forma === 'romboide' ? [0, 45, 90, 135] : [0, 45, 90, 135, 180, 225, 270, 315];
    const baseRot = validRots[(salt + Math.round((p.targetRot || 0) / 45)) % validRots.length];
    const distractorsPool = validRots.filter((r) => r !== baseRot);
    const pickedDistractors = shuffleArray(distractorsPool).slice(0, 3);
    const opcionesRotacion = shuffleArray([baseRot, ...pickedDistractors]);
    const correctaIndex = opcionesRotacion.indexOf(baseRot);
    const startRot = (baseRot + pickOne([45, 90, 135, 270])) % 360;
    const posWord = pickL({ es: 'Posición', eu: 'Posizioa', ca: 'Posició', gl: 'Posición' }, loc);
    const opciones = opcionesRotacion.map((_, i) => `${posWord} ${i + 1}`);
    const exp = pickL(
      {
        es: `La posición correcta coloca «${formaNombre}» exactamente con la misma orientación que el hueco de «${siluetaNombre}».`,
        eu: `Posizio zuzenak «${formaNombre}» pieza «${siluetaNombre}» siluetako hutsunearen orientazio berarekin jartzen du.`,
        ca: `La posició correcta col·loca «${formaNombre}» exactament amb la mateixa orientació que el buit de «${siluetaNombre}».`,
        gl: `A posición correcta coloca «${formaNombre}» exactamente coa mesma orientación que o oco de «${siluetaNombre}».`,
      },
      loc
    );

    return buildSalonChallenge(
      'salon_tangram',
      `tang_vis_${mision.id}_${p.forma}_${baseRot}_${correctaIndex}`,
      {
        mecanica: 'tangram',
        kind: 'tangram_match',
        tituloReto: pickL(
          {
            es: `Encaja la pieza en «${siluetaNombre}»`,
            eu: `Ahokatu pieza hemen: «${siluetaNombre}»`,
            ca: `Encaixa la peça a «${siluetaNombre}»`,
            gl: `Encaixa a peza en «${siluetaNombre}»`,
          },
          loc
        ),
        enunciado: pickL(
          {
            es: `Observa el hueco de «${formaNombre}» en la silueta. Gira tu pieza de prueba si lo necesitas y toca la posición exacta que encaja.`,
            eu: `Behatu «${formaNombre}» piezaren hutsunea siluetan. Biratu zure proba-pieza behar baduzu eta ukitu ahokatzen den posizio zehatza.`,
            ca: `Observa el buit de «${formaNombre}» a la silueta. Gira la teva peça de prova si cal i toca la posició exacta que hi encaixa.`,
            gl: `Observa o oco de «${formaNombre}» na silueta. Xira a túa peza de proba se o precisas e toca a posición exacta que encaixa.`,
          },
          loc
        ),
        tangram: {
          siluetaNombre,
          formaNombre,
          formaTipo: p.forma,
          formaColor: p.color,
          rotacionObjetivo: baseRot,
          rotacionInicial: startRot,
          visualOnly: true,
          opcionesRotacion,
          opciones,
          correctaIndex,
        },
      },
      'estimacion',
      exp,
      {
        kind: 'tangram',
        formaTipo: p.forma,
        formaNombre,
        formaColor: p.color,
        rotacionInicial: startRot,
        rotacionObjetivo: baseRot,
        hideDegrees: true,
      }
    );
  }

  const baseRot = (
    p.forma === 'romboide' ? [0, 45, 90, 135] : [0, 45, 90, 135, 180, 225, 270, 315]
  )[(salt + Math.round((p.targetRot || 0) / 45)) % (p.forma === 'romboide' ? 4 : 8)];
  const stepCandidates = p.forma === 'romboide' ? [45, 90, 135] : [45, 90, 135, 180, 225, 270];
  const step = pickOne(stepCandidates);
  const startRot = (baseRot - step + 360) % 360;
  const wrongSteps = shuffleArray(
    [45, 90, 135, 180, 225, 270, 315].filter((d) =>
      p.forma === 'romboide' ? d % 180 !== step % 180 : d !== step
    )
  );
  const d1 = wrongSteps[0] ?? 90;
  const d2 = wrongSteps[1] ?? 135;

  const correctRot = pickL(
    {
      es: `Girar +${step}°`,
      eu: `+${step}° biratu`,
      ca: `Girar +${step}°`,
      gl: `Xirar +${step}°`,
    },
    loc
  );
  const distRot1 = pickL(
    {
      es: `Girar +${d1}°`,
      eu: `+${d1}° biratu`,
      ca: `Girar +${d1}°`,
      gl: `Xirar +${d1}°`,
    },
    loc
  );
  const distRot2 = pickL(
    {
      es: `Girar +${d2}°`,
      eu: `+${d2}° biratu`,
      ca: `Girar +${d2}°`,
      gl: `Xirar +${d2}°`,
    },
    loc
  );
  const distNoRot = pickL(
    {
      es: `No girar (dejar en ${startRot}°)`,
      eu: `Ez biratu (${startRot}°-an utzi)`,
      ca: `No girar (deixar en ${startRot}°)`,
      gl: `Non xirar (deixar en ${startRot}°)`,
    },
    loc
  );

  const { opciones, correctaIndex } = buildUniqueStringOptions(correctRot, [distRot1, distRot2, distNoRot], 4);
  const exp = pickL(
    {
      es: `Desde ${startRot}°, un giro de +${step}° coloca la pieza a ${baseRot}° para encajar en la silueta.`,
      eu: `${startRot}°-tik, +${step}° biratuz pieza ${baseRot}°-an jartzen da siluetan ahokatzeko.`,
      ca: `Des de ${startRot}°, un gir de +${step}° col·loca la peça a ${baseRot}° per encaixar a la silueta.`,
      gl: `Desde ${startRot}°, un xiro de +${step}° coloca a peza a ${baseRot}° para encaixar na silueta.`,
    },
    loc
  );

  return buildSalonChallenge(
    'salon_tangram',
    `tang_${mision.id}_${p.forma}_${startRot}_${step}`,
    {
      mecanica: 'tangram',
      kind: 'tangram_match',
      tituloReto: pickL(
        {
          es: `Acoplamiento en ${siluetaNombre}`,
          eu: `Ahokatzea: ${siluetaNombre}`,
          ca: `Acoblament en ${siluetaNombre}`,
          gl: `Acoplamento en ${siluetaNombre}`,
        },
        loc
      ),
      enunciado: pickL(
        {
          es: `Tu pieza «${formaNombre}» está inclinada a ${startRot}°, pero el hueco de la silueta exige ${baseRot}°. ¿Qué rotación necesitas aplicar?`,
          eu: `Zure «${formaNombre}» pieza ${startRot}° inklinatuta dago, baina siluetaren hutsuneak ${baseRot}° eskatzen du. Zer biraketa aplikatu behar duzu?`,
          ca: `La teva peça «${formaNombre}» està inclinada a ${startRot}°, però el buit de la silueta exigeix ${baseRot}°. Quina rotació necessites aplicar?`,
          gl: `A túa peza «${formaNombre}» está inclinada a ${startRot}°, pero o oco da silueta esixe ${baseRot}°. Que rotación necesitas aplicar?`,
        },
        loc
      ),
      tangram: {
        siluetaNombre,
        formaNombre,
        formaTipo: p.forma,
        formaColor: p.color,
        rotacionObjetivo: baseRot,
        rotacionInicial: startRot,
        opciones,
        correctaIndex,
      },
    },
    'estimacion',
    exp,
    {
      kind: 'tangram',
      formaTipo: p.forma,
      formaNombre,
      formaColor: p.color,
      rotacionInicial: startRot,
      rotacionObjetivo: baseRot,
      hideDegrees: false,
    }
  );
}

function genClassifyChallenge(mision: SalonMision, salt: number): GeneratedChallenge<SalonChallengePayload> {
  const loc = getActiveLocale();
  const cfg = mision.clasificacionOrden;
  if (cfg?.subtipo === 'ordenar_recta' || mision.numero === 6) {
    const isGrade4Plus = mision.curso === '4º Primaria' || mision.curso === '5º Primaria' || mision.curso === '6º Primaria';
    const baseVals = isGrade4Plus
      ? [
          Number((randInt(10, 45) / 100).toFixed(2)),
          Number((randInt(48, 85) / 100).toFixed(2)),
          Number((randInt(90, 135) / 100).toFixed(2)),
          Number((randInt(142, 195) / 100).toFixed(2)),
        ]
      : [randInt(5, 20), randInt(25, 45), randInt(50, 75), randInt(80, 99)];
    const formatted = baseVals.map((v) => (isGrade4Plus ? formatEsDecimal(v, 2) : `${v}`));
    const askMode = salt % 2 === 0 ? 'menor' : 'mayor';
    const correctIdxOrig = askMode === 'menor' ? 0 : 3;
    const correctLabel = formatted[correctIdxOrig];
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      correctLabel,
      formatted.filter((_, i) => i !== correctIdxOrig),
      4
    );
    const exp =
      askMode === 'menor'
        ? pickL(
            {
              es: `Ordenados de menor a mayor: ${formatted.join(' < ')}. El menor va primero: ${correctLabel}.`,
              eu: `Txikienetik handienera ordenatuta: ${formatted.join(' < ')}. Txikiena doa lehena: ${correctLabel}.`,
              ca: `Ordenats de menor a major: ${formatted.join(' < ')}. El menor va primer: ${correctLabel}.`,
              gl: `Ordenados de menor a maior: ${formatted.join(' < ')}. O menor vai primeiro: ${correctLabel}.`,
            },
            loc
          )
        : pickL(
            {
              es: `Ordenados de menor a mayor: ${formatted.join(' < ')}. El mayor queda más a la derecha: ${correctLabel}.`,
              eu: `Txikienetik handienera ordenatuta: ${formatted.join(' < ')}. Handiena eskuineko aldean geratzen da: ${correctLabel}.`,
              ca: `Ordenats de menor a major: ${formatted.join(' < ')}. El major queda més a la dreta: ${correctLabel}.`,
              gl: `Ordenados de menor a maior: ${formatted.join(' < ')}. O maior queda máis á dereita: ${correctLabel}.`,
            },
            loc
          );
    const shuffledDisplay = shuffleArray(formatted).join(' · ');
    return buildSalonChallenge(
      'salon_orden_recta',
      `ord_${formatted.join('_')}_${askMode}`,
      {
        mecanica: 'clasificacion_orden',
        kind: 'classify_set',
        tituloReto: pickL(
          {
            es: 'Ubicación en la Recta Numérica',
            eu: 'Kokapena Zenbaki-zuzenean',
            ca: 'Ubicació a la Recta Numèrica',
            gl: 'Situación na Recta Numérica',
          },
          loc
        ),
        enunciado:
          askMode === 'menor'
            ? pickL(
                {
                  es: `Observa estos valores: [${shuffledDisplay}]. ¿Cuál va situado MÁS A LA IZQUIERDA (menor)?`,
                  eu: `Behatu balio hauek: [${shuffledDisplay}]. Zein dago EZKERREALDEAN (txikiena)?`,
                  ca: `Observa aquests valors: [${shuffledDisplay}]. Quin va situat MÉS A L’ESQUERRA (menor)?`,
                  gl: `Observa estes valores: [${shuffledDisplay}]. Cal vai situado MÁIS Á ESQUERDA (menor)?`,
                },
                loc
              )
            : pickL(
                {
                  es: `Observa estos valores: [${shuffledDisplay}]. ¿Cuál va situado MÁS A LA DERECHA (mayor)?`,
                  eu: `Behatu balio hauek: [${shuffledDisplay}]. Zein dago ESKUINALDEAN (handiena)?`,
                  ca: `Observa aquests valors: [${shuffledDisplay}]. Quin va situat MÉS A LA DRETA (major)?`,
                  gl: `Observa estes valores: [${shuffledDisplay}]. Cal vai situado MÁIS Á DEREITA (maior)?`,
                },
                loc
              ),
        classify: {
          subtipo: 'ordenar_recta',
          itemTexto: formatted.join(' · '),
          opciones,
          correctaIndex,
        },
      },
      'valor_posicional',
      exp,
      {
        kind: 'flash_patron',
        resumen: `${formatted.join(' < ')}`,
        pista:
          askMode === 'menor'
            ? pickL(
                {
                  es: 'Compara de izquierda a derecha: el valor menor va primero en la recta.',
                  eu: 'Konparatu ezkerretik eskuinera: balio txikiena doa lehena zuzenean.',
                  ca: 'Compara d’esquerra a dreta: el valor menor va primer a la recta.',
                  gl: 'Compara de esquerda a dereita: o valor menor vai primeiro na recta.',
                },
                loc
              )
            : pickL(
                {
                  es: 'Compara los órdenes mayores primero: el mayor queda más a la derecha.',
                  eu: 'Konparatu maila handienak lehenik: handiena eskuinean geratzen da.',
                  ca: 'Compara els ordres majors primer: el major queda més a la dreta.',
                  gl: 'Compara as ordes maiores primeiro: o maior queda máis á dereita.',
                },
                loc
              ),
      }
    );
  }

  // Clasificación en contenedores (ej. divisores de 24 y 36, o geometría)
  if (mision.curso === '4º Primaria' && mision.numero === 5) {
    type DivCatKey = 'only24' | 'only36' | 'both' | 'none';
    const catLabels: Record<typeof loc, Record<DivCatKey, string>> = {
      es: {
        only24: 'Solo Divisor de 24',
        only36: 'Solo Divisor de 36',
        both: 'Divisor Común (24 y 36)',
        none: 'Ninguno de los dos (resto ≠ 0)',
      },
      eu: {
        only24: '24ren zatitzailea soilik',
        only36: '36ren zatitzailea soilik',
        both: 'Zatitzaile komuna (24 eta 36)',
        none: 'Bat ere ez (hondarra ≠ 0)',
      },
      ca: {
        only24: 'Només Divisor de 24',
        only36: 'Només Divisor de 36',
        both: 'Divisor Comú (24 i 36)',
        none: 'Cap dels dos (residu ≠ 0)',
      },
      gl: {
        only24: 'Só Divisor de 24',
        only36: 'Só Divisor de 36',
        both: 'Divisor Común (24 e 36)',
        none: 'Ningún dos dous (resto ≠ 0)',
      },
    };
    const labels = catLabels[loc] || catLabels.es;
    const candidates: { n: number; catKey: DivCatKey }[] = [
      { n: 2, catKey: 'both' },
      { n: 3, catKey: 'both' },
      { n: 4, catKey: 'both' },
      { n: 6, catKey: 'both' },
      { n: 8, catKey: 'only24' },
      { n: 9, catKey: 'only36' },
      { n: 12, catKey: 'both' },
      { n: 18, catKey: 'only36' },
      { n: 24, catKey: 'only24' },
      { n: 36, catKey: 'only36' },
      { n: 5, catKey: 'none' },
      { n: 7, catKey: 'none' },
      { n: 10, catKey: 'none' },
      { n: 15, catKey: 'none' },
    ];
    const item = candidates[(salt + randInt(0, candidates.length - 1)) % candidates.length];
    const correctCat = labels[item.catKey];
    const allCatsMeta = [
      { id: 'only24', etiqueta: labels.only24, descripcion: '24 ÷ n = exacto' },
      { id: 'only36', etiqueta: labels.only36, descripcion: '36 ÷ n = exacto' },
      { id: 'both', etiqueta: labels.both, descripcion: '24 ÷ n y 36 ÷ n exactos' },
      { id: 'none', etiqueta: labels.none, descripcion: 'Resto ≠ 0' },
    ];
    const orderedMetas = shuffleArray(allCatsMeta);
    const opciones = orderedMetas.map((c) => c.etiqueta);
    const correctaIndex = Math.max(0, opciones.indexOf(correctCat));
    const exp = pickL(
      {
        es: `${item.n}: 24 ÷ ${item.n} ${24 % item.n === 0 ? 'es exacto' : `da resto ${24 % item.n}`}; 36 ÷ ${item.n} ${36 % item.n === 0 ? 'es exacto' : `da resto ${36 % item.n}`}.`,
        eu: `${item.n}: 24 ÷ ${item.n} ${24 % item.n === 0 ? 'zehatza da' : `hondarra ${24 % item.n} du`}; 36 ÷ ${item.n} ${36 % item.n === 0 ? 'zehatza da' : `hondarra ${36 % item.n} du`}.`,
        ca: `${item.n}: 24 ÷ ${item.n} ${24 % item.n === 0 ? 'és exacte' : `dona residu ${24 % item.n}`}; 36 ÷ ${item.n} ${36 % item.n === 0 ? 'és exacte' : `dona residu ${36 % item.n}`}.`,
        gl: `${item.n}: 24 ÷ ${item.n} ${24 % item.n === 0 ? 'é exacto' : `dá resto ${24 % item.n}`}; 36 ÷ ${item.n} ${36 % item.n === 0 ? 'é exacto' : `dá resto ${36 % item.n}`}.`,
      },
      loc
    );
    return buildSalonChallenge(
      'salon_divisores',
      `div24_36_${item.n}`,
      {
        mecanica: 'clasificacion_orden',
        kind: 'classify_set',
        tituloReto: pickL(
          {
            es: 'Clasificador de Divisores',
            eu: 'Zatitzaileen Sailkatzailea',
            ca: 'Classificador de Divisors',
            gl: 'Clasificador de Divisores',
          },
          loc
        ),
        enunciado: pickL(
          {
            es: 'Arrastra cada ficha a su contenedor',
            eu: 'Arrastatu fitxa bakoitza bere edukiontzira',
            ca: 'Arrossega cada fitxa al seu contenidor',
            gl: 'Arrastra cada ficha ao seu contedor',
          },
          loc
        ),
        classify: {
          subtipo: 'clasificar_contenedores',
          itemTexto: `${item.n}`,
          isVisualOnly: false,
          opciones,
          containerMetas: orderedMetas,
          correctaIndex,
          correctaContainerIds: [item.catKey],
        },
      },
      'canjes',
      exp,
      {
        kind: 'flash_patron',
        resumen: pickL(
          {
            es: `Comprueba si ${item.n} divide exactamente a 24, a 36 o a ambos.`,
            eu: `Egiaztatu ${item.n}(e)k 24, 36 edo biak zehazki zatitzen dituen.`,
            ca: `Comprova si ${item.n} divideix exactament 24, 36 o tots dos.`,
            gl: `Comproba se ${item.n} divide exactamente a 24, a 36 ou a ambos.`,
          },
          loc
        ),
        pista: pickL(
          {
            es: `Comprueba si 24 ÷ ${item.n} y 36 ÷ ${item.n} dan resto 0.`,
            eu: `Egiaztatu 24 ÷ ${item.n} eta 36 ÷ ${item.n} zatiketek 0 hondarra duten.`,
            ca: `Comprova si 24 ÷ ${item.n} i 36 ÷ ${item.n} donen residu 0.`,
            gl: `Comproba se 24 ÷ ${item.n} e 36 ÷ ${item.n} dan resto 0.`,
          },
          loc
        ),
      }
    );
  }

  const useGeoBank = mision.curso === '4º Primaria' && mision.numero === 8;
  if (useGeoBank) {
    type GeoCatKey = 'tri' | 'par' | 'nopar';
    const catNames: Record<typeof loc, Record<GeoCatKey, { label: string; desc: string }>> = {
      es: {
        tri: { label: '3 lados', desc: 'Tres vértices y tres lados' },
        par: { label: 'Paralelogramos', desc: 'Lados opuestos paralelos 2 a 2' },
        nopar: { label: 'No paralelogramos', desc: 'Sin dos pares de lados paralelos' },
      },
      eu: {
        tri: { label: '3 alde', desc: 'Hiru erpin eta hiru alde' },
        par: { label: 'Paralelogramoak', desc: 'Aurkako aldeak binaka paraleloak' },
        nopar: { label: 'Ez-paralelogramoak', desc: 'Bi alde-bikote paralelorik gabe' },
      },
      ca: {
        tri: { label: '3 costats', desc: 'Tres vèrtexs i tres costats' },
        par: { label: 'Paral·lelograms', desc: 'Costats oposats paral·lels 2 a 2' },
        nopar: { label: 'No paral·lelograms', desc: 'Sense dos parells de costats paral·lels' },
      },
      gl: {
        tri: { label: '3 lados', desc: 'Tres vértices e tres lados' },
        par: { label: 'Paralelogramos', desc: 'Lados opostos paralelos 2 a 2' },
        nopar: { label: 'Non paralelogramos', desc: 'Sen dous pares de lados paralelos' },
      },
    };
    const figBank: { key: string; visualKey: string; cat: GeoCatKey }[] = [
      { key: 'eq', visualKey: 'triangulo_equilatero', cat: 'tri' },
      { key: 'iso', visualKey: 'triangulo_isosceles', cat: 'tri' },
      { key: 'esc', visualKey: 'triangulo_escaleno', cat: 'tri' },
      { key: 'cua', visualKey: 'cuadrado', cat: 'par' },
      { key: 'rec', visualKey: 'rectangulo', cat: 'par' },
      { key: 'rom', visualKey: 'rombo', cat: 'par' },
      { key: 'rmb', visualKey: 'romboide', cat: 'par' },
      { key: 'trr', visualKey: 'trapecio_rectangulo', cat: 'nopar' },
      { key: 'tri', visualKey: 'trapecio', cat: 'nopar' },
      { key: 'trp', visualKey: 'trapezoide', cat: 'nopar' },
    ];
    const picked = figBank[(salt + randInt(0, figBank.length - 1)) % figBank.length];
    const catsMap = catNames[loc] || catNames.es;
    const containerMetas = [
      { id: 'tri_l', etiqueta: catsMap.tri.label, descripcion: catsMap.tri.desc },
      { id: 'par', etiqueta: catsMap.par.label, descripcion: catsMap.par.desc },
      { id: 'nopar', etiqueta: catsMap.nopar.label, descripcion: catsMap.nopar.desc },
    ];
    const correctId = picked.cat === 'tri' ? 'tri_l' : picked.cat;
    const correctCat = catsMap[picked.cat].label;
    const opciones = containerMetas.map((c) => c.etiqueta);
    const correctaIndex = containerMetas.findIndex((c) => c.id === correctId);

    return buildSalonChallenge(
      'salon_geo_class',
      `geoclas_${picked.key}`,
      {
        mecanica: 'clasificacion_orden',
        kind: 'classify_set',
        tituloReto: pickL(
          {
            es: 'Clasificación Geométrica',
            eu: 'Sailkapen Geometrikoa',
            ca: 'Classificació Geomètrica',
            gl: 'Clasificación Xeométrica',
          },
          loc
        ),
        enunciado: pickL(
          {
            es: 'Arrastra cada figura a su contenedor',
            eu: 'Arrastatu irudi bakoitza bere edukiontzira',
            ca: 'Arrossega cada figura al seu contenidor',
            gl: 'Arrastra cada figura ao seu contedor',
          },
          loc
        ),
        classify: {
          subtipo: 'clasificar_contenedores',
          itemTexto: picked.visualKey,
          visualKey: picked.visualKey,
          isVisualOnly: true,
          opciones,
          containerMetas,
          correctaIndex,
          correctaContainerIds: [correctId],
        },
      },
      'estimacion',
      pickL(
        {
          es: `Esta figura encaja en: ${correctCat}.`,
          eu: `Irudi hau hemen doa: ${correctCat}.`,
          ca: `Aquesta figura encaixa a: ${correctCat}.`,
          gl: `Esta figura encaixa en: ${correctCat}.`,
        },
        loc
      ),
      {
        kind: 'flash_patron',
        resumen: pickL(
          {
            es: 'Cuenta los vértices marcados y observa si sus lados opuestos son paralelos.',
            eu: 'Zenbatu markatutako erpinak eta behatu aurkako aldeak paraleloak diren.',
            ca: 'Compta els vèrtexs marcats i observa si els costats oposats són paral·lels.',
            gl: 'Conta os vértices marcados e observa se os lados opostos son paralelos.',
          },
          loc
        ),
        pista: pickL(
          {
            es: 'Cuenta los vértices marcados y observa si sus lados opuestos son paralelos.',
            eu: 'Zenbatu markatutako erpinak eta behatu aurkako aldeak paraleloak diren.',
            ca: 'Compta els vèrtexs marcats i observa si els costats oposats són paral·lels.',
            gl: 'Conta os vértices marcados e observa se os lados opostos son paralelos.',
          },
          loc
        ),
      }
    );
  }

  // Contenedores y elementos definidos en mision.clasificacionOrden
  const contenedores = cfg?.contenedores || [
    { id: 'tri_l', etiqueta: pickL({ es: '3 lados', eu: '3 alde', ca: '3 costats', gl: '3 lados' }, loc), descripcion: '' },
    { id: 'par', etiqueta: pickL({ es: 'Paralelogramos', eu: 'Paralelogramoak', ca: 'Paral·lelograms', gl: 'Paralelogramos' }, loc), descripcion: '' },
    { id: 'nopar', etiqueta: pickL({ es: 'No paralelogramos', eu: 'Ez-paralelogramoak', ca: 'No paral·lelograms', gl: 'Non paralelogramos' }, loc), descripcion: '' },
  ];
  const elems = cfg?.elementos || [];
  const item = elems[salt % Math.max(1, elems.length)] || {
    id: 'e1',
    texto: 'Elemento',
    contenedorCorrectoId: contenedores[0].id,
  };
  const supportsMulti = elems.some((e) => (e.contenedoresCorrectosIds?.length ?? 0) > 1);
  const correctIds =
    item.contenedoresCorrectosIds && item.contenedoresCorrectosIds.length > 0
      ? item.contenedoresCorrectosIds
      : [item.contenedorCorrectoId];
  const correctLabels = correctIds
    .map((cid) => contenedores.find((c) => c.id === cid)?.etiqueta)
    .filter((v): v is string => Boolean(v));
  const primaryCorrectLabel = correctLabels[0] || contenedores[0].etiqueta;

  const isGeometryMission =
    mision.id === 'g1_salon_10' || mision.id === 'g2_salon_11' || mision.id === 'g4_salon_8';

  if (supportsMulti) {
    const opciones = contenedores.map((c) => c.etiqueta);
    const correctaIndices = opciones
      .map((opt, idx) => (correctLabels.includes(opt) ? idx : -1))
      .filter((idx) => idx >= 0);
    const correctaIndex = correctaIndices[0] ?? 0;
    const joinedLabels = correctLabels.join(' + ');
    return buildSalonChallenge(
      'salon_class_gen',
      `cls_${mision.id}_${item.id}_${salt}`,
      {
        mecanica: 'clasificacion_orden',
        kind: 'classify_set',
        tituloReto: mision.titulo,
        enunciado: pickL(
          {
            es: 'Arrastra o toca todos los contenedores donde encaja esta ficha',
            eu: 'Arrastatu edo ukitu fitxa hau sartzen den edukiontzi guztiak',
            ca: 'Arrossega o toca tots els contenidors on encaixa aquesta fitxa',
            gl: 'Arrastra ou toca todos os contedores onde encaixa esta ficha',
          },
          loc
        ),
        classify: {
          subtipo: 'clasificar_contenedores',
          itemTexto: item.texto,
          isVisualOnly: false,
          opciones,
          containerMetas: contenedores,
          correctaIndex,
          correctaIndices,
          correctaContainerIds: correctIds,
          multiSelect: true,
        },
      },
      'valor_posicional',
      correctLabels.length > 1
        ? pickL(
            {
              es: `${item.texto} encaja en varios contenedores: ${joinedLabels}.`,
              eu: `${item.texto} hainbat edukiontzitan sartzen da: ${joinedLabels}.`,
              ca: `${item.texto} encaixa en diversos contenidors: ${joinedLabels}.`,
              gl: `${item.texto} encaixa en varios contedores: ${joinedLabels}.`,
            },
            loc
          )
        : pickL(
            {
              es: `${item.texto} encaja en ${primaryCorrectLabel}.`,
              eu: `${item.texto} hemen doa: ${primaryCorrectLabel}.`,
              ca: `${item.texto} encaixa a ${primaryCorrectLabel}.`,
              gl: `${item.texto} encaixa en ${primaryCorrectLabel}.`,
            },
            loc
          ),
      {
        kind: 'flash_patron',
        resumen: pickL(
          {
            es: 'Comprueba la última cifra y si el número es par para saber todas las tablas donde encaja.',
            eu: 'Begiratu azken zifra eta ea bikoitia den sartzen den taula guztiak jakiteko.',
            ca: 'Comprova l’última xifra i si el nombre és parell per saber totes les taules on encaixa.',
            gl: 'Comproba a última cifra e se o número é par para saber todas as táboas onde encaixa.',
          },
          loc
        ),
        pista: pickL(
          {
            es: 'Comprueba la última cifra y si el número es par para saber todas las tablas donde encaja.',
            eu: 'Begiratu azken zifra eta ea bikoitia den sartzen den taula guztiak jakiteko.',
            ca: 'Comprova l’última xifra i si el nombre és parell per saber totes les taules on encaixa.',
            gl: 'Comproba a última cifra e se o número é par para saber todas as táboas onde encaixa.',
          },
          loc
        ),
      }
    );
  }

  const opciones = contenedores.map((c) => c.etiqueta);
  const correctaIndex = Math.max(0, opciones.indexOf(primaryCorrectLabel));

  return buildSalonChallenge(
    'salon_class_gen',
    `cls_${mision.id}_${item.id}_${salt}`,
    {
      mecanica: 'clasificacion_orden',
      kind: 'classify_set',
      tituloReto: mision.titulo,
      enunciado: isGeometryMission
        ? pickL(
            {
              es: 'Arrastra cada figura a su contenedor',
              eu: 'Arrastatu irudi bakoitza bere edukiontzira',
              ca: 'Arrossega cada figura al seu contenidor',
              gl: 'Arrastra cada figura ao seu contedor',
            },
            loc
          )
        : pickL(
            {
              es: 'Arrastra cada ficha a su contenedor',
              eu: 'Arrastatu fitxa bakoitza bere edukiontzira',
              ca: 'Arrossega cada fitxa al seu contenidor',
              gl: 'Arrastra cada ficha ao seu contedor',
            },
            loc
          ),
      classify: {
        subtipo: 'clasificar_contenedores',
        itemTexto: item.texto,
        isVisualOnly: isGeometryMission,
        opciones,
        containerMetas: contenedores,
        correctaIndex,
        correctaContainerIds: correctIds,
      },
    },
    'valor_posicional',
    isGeometryMission
      ? pickL(
          {
            es: `Esta figura encaja en: ${primaryCorrectLabel}.`,
            eu: `Irudi hau hemen doa: ${primaryCorrectLabel}.`,
            ca: `Aquesta figura encaixa a: ${primaryCorrectLabel}.`,
            gl: `Esta figura encaixa en: ${primaryCorrectLabel}.`,
          },
          loc
        )
      : pickL(
          {
            es: `${item.texto} va en ${primaryCorrectLabel}.`,
            eu: `${item.texto} hemen doa: ${primaryCorrectLabel}.`,
            ca: `${item.texto} va a ${primaryCorrectLabel}.`,
            gl: `${item.texto} vai en ${primaryCorrectLabel}.`,
          },
          loc
        ),
    {
      kind: 'flash_patron',
      resumen: isGeometryMission
        ? pickL(
            {
              es: 'Observa bien los bordes y cuenta los puntos marcados en cada vértice.',
              eu: 'Behatu ondo ertzak eta zenbatu erpin bakoitzeko puntuak.',
              ca: 'Observa bé les vores i compta els punts marcats a cada vèrtex.',
              gl: 'Observa ben os bordos e conta os puntos marcados en cada vértice.',
            },
            loc
          )
        : pickL(
            {
              es: 'Fíjate en la propiedad que describe cada caja antes de soltar la ficha.',
              eu: 'Begiratu kutxa bakoitzak deskribatzen duen propietateari fitxa askatu aurretik.',
              ca: 'Fixa’t en la propietat que descriu cada caixa abans de deixar anar la fitxa.',
              gl: 'Fíxate na propiedade que describe cada caixa antes de soltar a ficha.',
            },
            loc
          ),
      pista: isGeometryMission
        ? pickL(
            {
              es: 'Observa bien los bordes y cuenta los puntos marcados en cada vértice.',
              eu: 'Behatu ondo ertzak eta zenbatu erpin bakoitzeko puntuak.',
              ca: 'Observa bé les vores i compta els punts marcats a cada vèrtex.',
              gl: 'Observa ben os bordos e conta os puntos marcados en cada vértice.',
            },
            loc
          )
        : pickL(
            {
              es: 'Fíjate en la propiedad que describe cada caja antes de soltar la ficha.',
              eu: 'Begiratu kutxa bakoitzak deskribatzen duen propietateari fitxa askatu aurretik.',
              ca: 'Fixa’t en la propietat que descriu cada caixa abans de deixar anar la fitxa.',
              gl: 'Fíxate na propiedade que describe cada caixa antes de soltar a ficha.',
            },
            loc
          ),
    }
  );
}

function generateSalonOne(
  mision: SalonMision,
  salt: number,
  level: ScaffoldingLevel = 2
): GeneratedChallenge<SalonChallengePayload> {
  switch (mision.mecanica) {
    case 'shut_the_box':
      return genShutTheBox(mision, salt, level);
    case 'el_99':
      return genEl99(mision, salt, level);
    case 'sudoku_magico':
      return { ...genSudokuOrMagicCell(mision, salt), scaffoldingLevel: level };
    case 'tangram':
      return { ...genTangramChallenge(mision, salt), scaffoldingLevel: level };
    case 'clasificacion_orden':
      return { ...genClassifyChallenge(mision, salt), scaffoldingLevel: level };
  }
}

export function createSalonChallengeGenerator(
  mision: SalonMision
): ChallengeGenerator<SalonChallengePayload> {
  const makeUnique = (
    salt: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2
  ): GeneratedChallenge<SalonChallengePayload> => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const ch = generateSalonOne(mision, salt + attempt, level);
      if (!used.has(ch.signature)) return { ...ch, scaffoldingLevel: level };
    }
    const fallback = generateSalonOne(mision, randInt(100, 999), level);
    return { ...fallback, signature: `${fallback.signature}_${nextInstanceId('u')}`, scaffoldingLevel: level };
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<SalonChallengePayload>[] = [];
      for (let i = 0; i < options.count; i += 1) {
        const ch = makeUnique(i + (options.seedOffset || 0), used, level);
        used.add(ch.signature);
        out.push(ch);
      }
      return out;
    },
    generateVariant(failed, usedSignatures, scaffoldingLevel) {
      const level = scaffoldingLevel ?? failed.scaffoldingLevel ?? 2;
      return makeUnique(randInt(1, 90), new Set(usedSignatures), level);
    },
    generateForLevel({ scaffoldingLevel, slotIndex, usedSignatures }) {
      return makeUnique(slotIndex, new Set(usedSignatures), scaffoldingLevel);
    },
  };
}
