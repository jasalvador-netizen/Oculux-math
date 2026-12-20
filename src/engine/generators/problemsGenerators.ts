import type {
  DetectiveImposiblesMision,
  ErrorConceptualTipo,
  LaboratorioIdealMision,
  OidoMatematicoMision,
  OidoPregunta,
  ScaffoldingLevel,
} from '../../data/math/types';
import type {
  ChallengeGenerator,
  ChallengeGeneratorOptions,
  CpaScaffoldSpec,
  GeneratedChallenge,
} from '../MissionEngine';
import {
  buildUniqueNumericOptions,
  buildUniqueStringOptions,
  formatBasqueNoun,
  formatCatalanDe,
  formatEsDecimal,
  formatEsNumber,
  formatTimeHHMM,
  getActiveLocale,
  nextInstanceId,
  pickL,
  pickOne,
  randInt,
  type SupportedLocale,
} from './sharedRandom';
import {
  makeGrade1IdealCase,
  makeGrade2IdealCase,
  makeGrade3IdealCase,
  makeGrade4IdealCase,
  makeGrade5IdealCase,
  makeGrade6IdealCase,
  makeThematicAdaptiveLevel1,
  makeThematicAdaptiveLevel3,
  type IdealChallengePayload,
} from './idealGradeGenerators';
import { euErg } from './idealThemeUtils';

export type { IdealChallengePayload };

// ============================================================================
// 12 CONTEXTOS NARRATIVOS DISTINTOS PARA PROBLEMAS
// ============================================================================
export const PROBLEM_CONTEXTS = [
  'compras_papeleria',
  'excursion_escolar',
  'deportes_atletismo',
  'cocina_recetas',
  'horarios_cine_tren',
  'huerto_jardin',
  'biblioteca_libros',
  'mercado_fruta',
  'laboratorio_experimentos',
  'parque_acampada',
  'transporte_ciclismo',
  'arquitectura_maquetas',
] as const;

const NOMBRES_BY_LOCALE: Record<SupportedLocale, readonly string[]> = {
  es: ['Lucía', 'Mateo', 'Sofía', 'Hugo', 'Valeria', 'Daniel', 'Martina', 'Lucas', 'Carmen', 'Leo', 'Alba', 'Pablo'],
  eu: ['Ane', 'Unai', 'Irati', 'Mikel', 'Nora', 'Jon', 'June', 'Oihan', 'Maialen', 'Aitor', 'Uxue', 'Iker'],
  ca: ['Laia', 'Marc', 'Clàudia', 'Pau', 'Júlia', 'Pol', 'Martina', 'Biel', 'Aina', 'Arnau', 'Ona', 'Jan'],
  gl: ['UXía', 'Mateo', 'Sofía', 'Brais', 'Noa', 'Xabier', 'Iria', 'Antón', 'Carmen', 'Anxo', 'Alba', 'Sabela'].map((n) =>
    n === 'UXía' ? 'Uxía' : n
  ),
};

// ============================================================================
// 1. LABORATORIO IDEAL (MÉTODO IDEAL — 100% COHERENTE POR TEMA Y CURSO)
// ============================================================================
function makeGradeIdealCaseDispatcher(
  mision: LaboratorioIdealMision,
  slot: number
): GeneratedChallenge<IdealChallengePayload> {
  const curso = mision.curso;
  if (curso === '1º Primaria') return makeGrade1IdealCase(mision, slot);
  if (curso === '2º Primaria') return makeGrade2IdealCase(mision, slot);
  if (curso === '3º Primaria') return makeGrade3IdealCase(mision, slot);
  if (curso === '4º Primaria') return makeGrade4IdealCase(mision, slot);
  if (curso === '5º Primaria') return makeGrade5IdealCase(mision, slot);
  if (curso === '6º Primaria') return makeGrade6IdealCase(mision, slot);
  return makeGrade4IdealCase(mision, slot);
}

function makeGenericIdealVariant(
  mision: LaboratorioIdealMision,
  salt: number,
  level: ScaffoldingLevel = 2
): GeneratedChallenge<IdealChallengePayload> {
  if (level === 1) return makeThematicAdaptiveLevel1(mision, salt);
  if (level === 3) return makeThematicAdaptiveLevel3(mision, salt);
  return { ...makeGradeIdealCaseDispatcher(mision, salt), scaffoldingLevel: 2 };
}

export function createIdealChallengeGenerator(
  mision: LaboratorioIdealMision
): ChallengeGenerator<IdealChallengePayload> {
  const makeUnique = (
    salt: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2
  ): GeneratedChallenge<IdealChallengePayload> => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const ch =
        level !== 2
          ? makeGenericIdealVariant(mision, salt + attempt, level)
          : { ...makeGradeIdealCaseDispatcher(mision, salt + attempt), scaffoldingLevel: 2 as ScaffoldingLevel };
      if (!used.has(ch.signature)) return { ...ch, scaffoldingLevel: level };
    }
    const fallback = makeGenericIdealVariant(mision, randInt(100, 999), level);
    return { ...fallback, signature: `${fallback.signature}_${nextInstanceId('u')}`, scaffoldingLevel: level };
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<IdealChallengePayload>[] = [];
      for (let i = 0; i < options.count; i += 1) {
        const ch = makeUnique(i, used, level);
        if (i === 0 && mision.overlayPatch) {
          const patch = mision.overlayPatch;
          const patched: GeneratedChallenge<IdealChallengePayload> = {
            ...ch,
            explicacionCpa: patch.explanation || ch.explicacionCpa,
            payload: {
              ...ch.payload,
              problema: {
                ...ch.payload.problema,
                titulo: patch.title || ch.payload.problema.titulo,
                enunciado: patch.prompt || ch.payload.problema.enunciado,
                operacionOpciones:
                  patch.options && patch.options.length >= 2
                    ? [...patch.options]
                    : ch.payload.problema.operacionOpciones,
                operacionCorrectaIndex:
                  patch.options &&
                  patch.options.length >= 2 &&
                  typeof patch.correctIndex === 'number'
                    ? patch.correctIndex
                    : ch.payload.problema.operacionCorrectaIndex,
                alertaPalabraClave: patch.hint || ch.payload.problema.alertaPalabraClave,
              },
            },
          };
          used.add(patched.signature);
          out.push(patched);
          continue;
        }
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

// ============================================================================
// 2. OÍDO MATEMÁTICO (COMPRENSIÓN AUDITIVA CON BLOC DIGITAL)
// ============================================================================
export interface OidoChallengePayload {
  tematica: string;
  tituloCaso: string;
  guionAudio: string;
  pistasBlocNotas: string[];
  pregunta: OidoPregunta;
}

function buildOidoChallenge(
  templateId: string,
  signature: string,
  payload: OidoChallengePayload,
  cpaScaffold: CpaScaffoldSpec,
  scaffoldingLevel: ScaffoldingLevel = 2
): GeneratedChallenge<OidoChallengePayload> {
  return {
    instanceId: nextInstanceId('oido'),
    signature,
    templateId,
    errorSiFalla: payload.pregunta.errorSiFalla,
    explicacionCpa: payload.pregunta.explicacion,
    cpaScaffold,
    scaffoldingLevel,
    payload,
  };
}

function makeGrade4OidoCase(mision: OidoMatematicoMision, salt: number): GeneratedChallenge<OidoChallengePayload> {
  const locale = getActiveLocale();
  const mode = (mision.numero + salt) % 10;
  const nombre = pickOne(NOMBRES_BY_LOCALE[locale] || NOMBRES_BY_LOCALE.es);

  switch (mode) {
    case 0: {
      // Decimales y cambio en tienda náutica / papelería
      const p1 = randInt(11, 24) + pickOne([0.25, 0.5, 0.75]);
      const p2 = randInt(4, 12) + pickOne([0.25, 0.5]);
      const suma = Number((p1 + p2).toFixed(2));
      const billete = 50;
      const vuelta = Number((billete - suma).toFixed(2));
      const askVuelta = salt % 2 === 1;
      const { opciones, correctaIndex } = askVuelta
        ? buildUniqueStringOptions(
            `${formatEsDecimal(vuelta, 2)} €`,
            [`${formatEsDecimal(vuelta + 1, 2)} €`, `${formatEsDecimal(Math.max(1, vuelta - 0.5), 2)} €`, `${formatEsDecimal(suma, 2)} €`],
            4
          )
        : buildUniqueStringOptions(
            `${formatEsDecimal(suma, 2)} €`,
            [`${formatEsDecimal(suma + 1, 2)} €`, `${formatEsDecimal(suma - 0.5, 2)} €`, `${formatEsDecimal(p1 - p2, 2)} €`],
            4
          );
      return buildOidoChallenge(
        'oido_compras',
        `oido_comp_${p1}_${p2}_${askVuelta ? 'v' : 's'}`,
        {
          tematica: pickL({ es: 'Decimales y Dinero', eu: 'Hamartarrak eta Dirua', ca: 'Decimals i Diners', gl: 'Decimais e Diñeiro' }, locale),
          tituloCaso: pickL(
            { es: `Compra de ${nombre}`, eu: `${nombre}: erosketa`, ca: `Compra ${formatCatalanDe(nombre)}`, gl: `Compra de ${nombre}` },
            locale
          ),
          guionAudio: pickL(
            {
              es: `En la tienda, ${nombre} compra una mochila de ${formatEsDecimal(p1, 2)} euros y una linterna de ${formatEsDecimal(p2, 2)} euros. Paga con un billete de ${billete} euros.`,
              eu: `Dendan, ${euErg(nombre)} ${formatEsDecimal(p1, 2)} euroko motxila bat eta ${formatEsDecimal(p2, 2)} euroko linterna bat erosi ditu. ${billete} euroko billete batekin ordaindu du.`,
              ca: `A la botiga, ${nombre} compra una motxilla de ${formatEsDecimal(p1, 2)} euros i una llanterna de ${formatEsDecimal(p2, 2)} euros. Paga amb un bitllet de ${billete} euros.`,
              gl: `Na tenda, ${nombre} compra unha mochila de ${formatEsDecimal(p1, 2)} euros e unha lanterna de ${formatEsDecimal(p2, 2)} euros. Paga cun billete de ${billete} euros.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Mochila: ${formatEsDecimal(p1, 2)} €`, `Linterna: ${formatEsDecimal(p2, 2)} €`, `Billete: ${billete} €`],
              eu: [`Motxila: ${formatEsDecimal(p1, 2)} €`, `Linterna: ${formatEsDecimal(p2, 2)} €`, `Billetea: ${billete} €`],
              ca: [`Motxilla: ${formatEsDecimal(p1, 2)} €`, `Llanterna: ${formatEsDecimal(p2, 2)} €`, `Bitllet: ${billete} €`],
              gl: [`Mochila: ${formatEsDecimal(p1, 2)} €`, `Lanterna: ${formatEsDecimal(p2, 2)} €`, `Billete: ${billete} €`],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: askVuelta
              ? pickL(
                  {
                    es: `¿Cuánto dinero le devuelven al pagar con ${billete} €?`,
                    eu: `Zenbat diru itzuli diote ${billete} €-rekin ordaintzean?`,
                    ca: `Quants diners li tornen en pagar amb ${billete} €?`,
                    gl: `Cantos cartos lle devolven ao pagar con ${billete} €?`,
                  },
                  locale
                )
              : pickL(
                  {
                    es: '¿Cuánto cuestan juntos la mochila y la linterna?',
                    eu: 'Zenbat balio dute elkarrekin motxilak eta linternak?',
                    ca: 'Quant costen juntes la motxilla i la llanterna?',
                    gl: 'Canto custan xuntas a mochila e a lanterna?',
                  },
                  locale
                ),
            opciones,
            correctaIndex,
            explicacion: askVuelta
              ? pickL(
                  {
                    es: `Gasto = ${formatEsDecimal(suma, 2)} €. Vuelta: 50,00 − ${formatEsDecimal(suma, 2)} = ${formatEsDecimal(vuelta, 2)} €.`,
                    eu: `Gastua = ${formatEsDecimal(suma, 2)} €. Itzulia: 50,00 − ${formatEsDecimal(suma, 2)} = ${formatEsDecimal(vuelta, 2)} €.`,
                    ca: `Despesa = ${formatEsDecimal(suma, 2)} €. Canvi: 50,00 − ${formatEsDecimal(suma, 2)} = ${formatEsDecimal(vuelta, 2)} €.`,
                    gl: `Gasto = ${formatEsDecimal(suma, 2)} €. Volta: 50,00 − ${formatEsDecimal(suma, 2)} = ${formatEsDecimal(vuelta, 2)} €.`,
                  },
                  locale
                )
              : `${formatEsDecimal(p1, 2)} + ${formatEsDecimal(p2, 2)} = ${formatEsDecimal(suma, 2)} €.`,
            errorSiFalla: 'canjes',
          },
        },
        {
          kind: 'ideal_diagram',
          esquema: 'barras_parte_todo',
          etiquetas: askVuelta
            ? { total: '50,00 €', parteA: `${formatEsDecimal(p1, 2)} + ${formatEsDecimal(p2, 2)} €`, parteB: '? €' }
            : { total: '? €', parteA: `${formatEsDecimal(p1, 2)} €`, parteB: `${formatEsDecimal(p2, 2)} €` },
        }
      );
    }

    case 1: {
      // Horarios de cine / observatorio + división exacta
      const h = randInt(16, 19);
      const m = pickOne([15, 20, 30, 40, 45]);
      const dur = pickOne([75, 90, 105, 110]);
      const startTotal = h * 60 + m;
      const endTotal = startTotal + dur;
      const filas = randInt(6, 9);
      const porFila = randInt(12, 18);
      const butacas = filas * porFila;
      const askButacas = salt % 2 === 1;
      if (askButacas) {
        const seatFormatter = (v: number) =>
          pickL({ es: `${v} butacas`, eu: `${formatBasqueNoun(v, 'besaulki')}`, ca: `${v} butaques`, gl: `${v} butacas` }, locale);
        const { opciones, correctaIndex } = buildUniqueNumericOptions(porFila, [porFila + 2, porFila - 2, porFila + 4], seatFormatter);
        return buildOidoChallenge(
          'oido_sala',
          `oido_sala_${butacas}_${filas}`,
          {
            tematica: pickL({ es: 'Tiempo y Divisiones', eu: 'Denbora eta Zatiketak', ca: 'Temps i Divisions', gl: 'Tempo e Divisións' }, locale),
            tituloCaso: pickL({ es: 'Sesión del Planetario', eu: 'Planetarioko saioa', ca: 'Sessió del Planetari', gl: 'Sesión do Planetario' }, locale),
            guionAudio: pickL(
              {
                es: `La proyección empieza a las ${formatTimeHHMM(startTotal)} y dura ${dur} minutos. La sala tiene ${butacas} butacas repartidas en ${filas} filas iguales.`,
                eu: `Proiekzioa ${formatTimeHHMM(startTotal)}etan hasten da eta ${formatBasqueNoun(dur, 'minutu')} irauten du. Aretoak ${formatBasqueNoun(butacas, 'besaulki')} ditu ${formatBasqueNoun(filas, 'ilara')} berdinetan banatuta.`,
                ca: `La projecció comença a les ${formatTimeHHMM(startTotal)} i dura ${dur} minuts. La sala té ${butacas} butaques repartides en ${filas} files iguals.`,
                gl: `A proxección comeza ás ${formatTimeHHMM(startTotal)} e dura ${dur} minutos. A sala ten ${butacas} butacas repartidas en ${filas} filas iguais.`,
              },
              locale
            ),
            pistasBlocNotas: pickL(
              {
                es: [`Inicio: ${formatTimeHHMM(startTotal)}`, `Duración: ${dur} min`, `${butacas} butacas en ${filas} filas`],
                eu: [`Hasiera: ${formatTimeHHMM(startTotal)}`, `Iraupena: ${dur} min`, `${formatBasqueNoun(butacas, 'besaulki')} (${formatBasqueNoun(filas, 'ilara')})`],
                ca: [`Inici: ${formatTimeHHMM(startTotal)}`, `Durada: ${dur} min`, `${butacas} butaques en ${filas} files`],
                gl: [`Inicio: ${formatTimeHHMM(startTotal)}`, `Duración: ${dur} min`, `${butacas} butacas en ${filas} filas`],
              },
              locale
            ),
            pregunta: {
              id: nextInstanceId('oq'),
              enunciado: pickL(
                {
                  es: '¿Cuántas butacas hay exactamente en cada fila?',
                  eu: 'Zenbat besaulki daude zehazki ilara bakoitzean?',
                  ca: 'Quantes butaques hi ha exactament a cada fila?',
                  gl: 'Cantas butacas hai exactamente en cada fila?',
                },
                locale
              ),
              opciones,
              correctaIndex,
              explicacion: `${butacas} ÷ ${filas} = ${seatFormatter(porFila)}.`,
              errorSiFalla: 'canjes',
            },
          },
          { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: { total: `${butacas}`, parteA: `${filas} filas`, parteB: '? / fila', gruposCount: filas } }
        );
      }
      const ans = formatTimeHHMM(endTotal);
      const { opciones, correctaIndex } = buildUniqueStringOptions(ans, [formatTimeHHMM(endTotal + 15), formatTimeHHMM(endTotal - 15), formatTimeHHMM(endTotal + 60)], 4);
      return buildOidoChallenge(
        'oido_hora_fin',
        `oido_hf_${startTotal}_${dur}`,
        {
          tematica: pickL({ es: 'Tiempo y Divisiones', eu: 'Denbora eta Zatiketak', ca: 'Temps i Divisions', gl: 'Tempo e Divisións' }, locale),
          tituloCaso: pickL({ es: 'Horario del Planetario', eu: 'Planetarioko ordutegia', ca: 'Horari del Planetari', gl: 'Horario do Planetario' }, locale),
          guionAudio: pickL(
            {
              es: `La sesión empieza a las ${formatTimeHHMM(startTotal)} y dura exactamente ${dur} minutos. Hay ${butacas} asistentes en la sala.`,
              eu: `Saioa ${formatTimeHHMM(startTotal)}etan hasten da eta zehazki ${formatBasqueNoun(dur, 'minutu')} irauten du. Aretoan ${formatBasqueNoun(butacas, 'ikusle')} daude.`,
              ca: `La sessió comença a les ${formatTimeHHMM(startTotal)} i dura exactament ${dur} minuts. Hi ha ${butacas} assistents a la sala.`,
              gl: `A sesión comeza ás ${formatTimeHHMM(startTotal)} e dura exactamente ${dur} minutos. Hai ${butacas} asistentes na sala.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Inicio: ${formatTimeHHMM(startTotal)}`, `Duración: ${dur} min`, `Aforo: ${butacas}`],
              eu: [`Hasiera: ${formatTimeHHMM(startTotal)}`, `Iraupena: ${dur} min`, `Edukiera: ${butacas}`],
              ca: [`Inici: ${formatTimeHHMM(startTotal)}`, `Durada: ${dur} min`, `Aforament: ${butacas}`],
              gl: [`Inicio: ${formatTimeHHMM(startTotal)}`, `Duración: ${dur} min`, `Aforo: ${butacas}`],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿A qué hora termina la sesión?',
                eu: 'Zer ordutan amaitzen da saioa?',
                ca: 'A quina hora acaba la sessió?',
                gl: 'A que hora remata a sesión?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `${formatTimeHHMM(startTotal)} + ${dur} min (${Math.floor(dur / 60)} h ${dur % 60} min) = ${ans}.`,
            errorSiFalla: 'unidades',
          },
        },
        {
          kind: 'reloj',
          hora: ((Math.floor(startTotal / 60) - 1 + 12) % 12) + 1,
          minuto: startTotal % 60,
          textoHora: ans,
          etiquetaPista: `${formatTimeHHMM(startTotal)} + ${dur} min → ?`,
        }
      );
    }

    case 2: {
      // Receta en gramos y kilogramos
      const harinaG = pickOne([750, 800, 1200, 1500]);
      const azucarG = pickOne([250, 400, 500]);
      const totalG = harinaG + azucarG;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        `${formatEsDecimal(totalG / 1000, 2)} kg`,
        [`${formatEsDecimal(totalG / 100, 1)} kg`, `${formatEsDecimal((totalG + 500) / 1000, 2)} kg`, `${totalG} kg`],
        4
      );
      return buildOidoChallenge(
        'oido_masa',
        `oido_masa_${harinaG}_${azucarG}`,
        {
          tematica: pickL({ es: 'Masa y Recetas', eu: 'Masa eta Errezetak', ca: 'Massa i Receptes', gl: 'Masa e Receitas' }, locale),
          tituloCaso: pickL(
            { es: `Receta de ${nombre}`, eu: `${nombre}: errezeta`, ca: `Recepta ${formatCatalanDe(nombre)}`, gl: `Receita de ${nombre}` },
            locale
          ),
          guionAudio: pickL(
            {
              es: `Para hornear galletas, ${nombre} mezcla ${harinaG} gramos de harina y ${azucarG} gramos de azúcar en un bol grande.`,
              eu: `Gailetak egiteko, ${euErg(nombre)} ${harinaG} gramo irin eta ${azucarG} gramo azukre nahastu ditu ontzi handi batean.`,
              ca: `Per coure galetes, ${nombre} barreja ${harinaG} grams de farina i ${azucarG} grams de sucre en un bol gran.`,
              gl: `Para enfornar galletas, ${nombre} mestura ${harinaG} gramos de fariña e ${azucarG} gramos de azucre nun bol grande.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Harina: ${harinaG} g`, `Azúcar: ${azucarG} g`, '1 kg = 1.000 g'],
              eu: [`Irina: ${harinaG} g`, `Azukrea: ${azucarG} g`, '1 kg = 1.000 g'],
              ca: [`Farina: ${harinaG} g`, `Sucre: ${azucarG} g`, '1 kg = 1.000 g'],
              gl: [`Fariña: ${harinaG} g`, `Azucre: ${azucarG} g`, '1 kg = 1.000 g'],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Cuántos kilogramos pesan juntos la harina y el azúcar?',
                eu: 'Zenbat kilogramo pisatzen dute elkarrekin irinak eta azukreak?',
                ca: 'Quants quilograms pesen junts la farina i el sucre?',
                gl: 'Cantos quilogramos pesan xuntos a fariña e o azucre?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `${harinaG} + ${azucarG} = ${formatEsNumber(totalG)} g = ${formatEsDecimal(totalG / 1000, 2)} kg.`,
            errorSiFalla: 'unidades',
          },
        },
        { kind: 'medida_equivalencia', valIzq: `${harinaG} g + ${azucarG} g`, valDer: `${formatEsDecimal(totalG / 1000, 2)} kg`, etiqueta: '1 kg = 1.000 g' }
      );
    }

    case 3: {
      // Ciclismo y distancias en metros/km
      const idaM = randInt(12, 28) * 100;
      const totM = idaM * 2;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        `${formatEsDecimal(totM / 1000, 1)} km`,
        [`${formatEsDecimal(idaM / 1000, 1)} km`, `${formatEsDecimal(totM / 100, 1)} km`, `${totM} km`],
        4
      );
      return buildOidoChallenge(
        'oido_ciclismo',
        `oido_cic_${idaM}`,
        {
          tematica: pickL({ es: 'Longitud (m ↔ km)', eu: 'Luzera (m ↔ km)', ca: 'Longitud (m ↔ km)', gl: 'Lonxitude (m ↔ km)' }, locale),
          tituloCaso: pickL(
            { es: `Paseo en bici de ${nombre}`, eu: `${nombre}: bizikleta-ibilaldia`, ca: `Passeig en bici ${formatCatalanDe(nombre)}`, gl: `Paseo en bici de ${nombre}` },
            locale
          ),
          guionAudio: pickL(
            {
              es: `${nombre} recorre en bicicleta ${formatEsNumber(idaM)} metros hasta el faro y regresa por el mismo camino hasta el punto de salida.`,
              eu: `${euErg(nombre)} bizikletaz ${formatEsNumber(idaM)} metro egin ditu itsasargiraino eta bide beretik itzuli da irteera-puntura.`,
              ca: `${nombre} recorre en bicicleta ${formatEsNumber(idaM)} metres fins al far i torna pel mateix camí fins al punt de sortida.`,
              gl: `${nombre} percorre en bicicleta ${formatEsNumber(idaM)} metros ata o faro e regresa polo mesmo camiño ata o punto de saída.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Ida: ${formatEsNumber(idaM)} m`, 'Vuelta: misma distancia', '1 km = 1.000 m'],
              eu: [`Joana: ${formatEsNumber(idaM)} m`, 'Itzulera: distantzia bera', '1 km = 1.000 m'],
              ca: [`Anada: ${formatEsNumber(idaM)} m`, 'Tornada: mateixa distància', '1 km = 1.000 m'],
              gl: [`Ida: ${formatEsNumber(idaM)} m`, 'Volta: mesma distancia', '1 km = 1.000 m'],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Cuántos kilómetros ha recorrido entre la ida y la vuelta?',
                eu: 'Zenbat kilometro egin ditu joan-etorrian?',
                ca: 'Quants quilòmetres ha recorregut entre l’anada i la tornada?',
                gl: 'Cantos quilómetros percorreu entre a ida e a volta?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `${formatEsNumber(idaM)} × 2 = ${formatEsNumber(totM)} m = ${formatEsDecimal(totM / 1000, 1)} km.`,
            errorSiFalla: 'unidades',
          },
        },
        { kind: 'medida_equivalencia', valIzq: `${formatEsNumber(idaM)} m × 2`, valDer: `${formatEsDecimal(totM / 1000, 1)} km`, etiqueta: '1 km = 1.000 m' }
      );
    }

    case 4: {
      // Perímetro de parcela deportiva
      const largo = randInt(18, 35);
      const ancho = randInt(8, 16);
      const perim = 2 * (largo + ancho);
      const { opciones, correctaIndex } = buildUniqueNumericOptions(perim, [largo + ancho, largo * ancho, perim + 4], (v) => `${v} m`);
      return buildOidoChallenge(
        'oido_perim',
        `oido_per_${largo}_${ancho}`,
        {
          tematica: pickL({ es: 'Geometría Auditiva', eu: 'Entzumen-Geometria', ca: 'Geometria Auditiva', gl: 'Xeometría Auditiva' }, locale),
          tituloCaso: pickL({ es: 'Pista Deportiva', eu: 'Kirol-pista', ca: 'Pista Esportiva', gl: 'Pista Deportiva' }, locale),
          guionAudio: pickL(
            {
              es: `Una pista rectangular de patinaje mide ${largo} metros de largo y ${ancho} metros de ancho. Queremos rodear todo el borde con una cinta azul.`,
              eu: `Patinaje-pista laukizuzen batek ${formatBasqueNoun(largo, 'metro')} luze eta ${formatBasqueNoun(ancho, 'metro')} zabal ditu. Ertz osoa zinta urdin batekin inguratu nahi dugu.`,
              ca: `Una pista rectangular de patinatge mesura ${largo} metres de llarg i ${ancho} metres d’ample. Volem envoltar tota la vora amb una cinta blava.`,
              gl: `Unha pista rectangular de patinaxe mide ${largo} metros de longo e ${ancho} metros de ancho. Queremos rodear todo o bordo cunha cinta azul.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Largo: ${largo} m (×2)`, `Ancho: ${ancho} m (×2)`],
              eu: [`Luzera: ${largo} m (×2)`, `Zabalera: ${ancho} m (×2)`],
              ca: [`Llarg: ${largo} m (×2)`, `Ample: ${ancho} m (×2)`],
              gl: [`Longo: ${largo} m (×2)`, `Ancho: ${ancho} m (×2)`],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Cuántos metros de cinta hacen falta para todo el perímetro?',
                eu: 'Zenbat metro zinta behar dira perimetro osorako?',
                ca: 'Quants metres de cinta fan falta per a tot el perímetre?',
                gl: 'Cantos metros de cinta fan falta para todo o perímetro?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `(${largo} + ${ancho}) × 2 = ${perim} m.`,
            errorSiFalla: 'unidades',
          },
        },
        { kind: 'geometria_grid', base: largo, altura: ancho, unidad: 'm', esPerimetro: true }
      );
    }

    case 5: {
      // Fracciones de litros o personas
      const total = pickOne([24, 32, 40, 48, 60]);
      const den = pickOne([4, 6]);
      const num = randInt(1, den - 1);
      const ans = (total / den) * num;
      const fmtStudents = (v: number) =>
        pickL({ es: `${v} alumnos`, eu: `${formatBasqueNoun(v, 'ikasle')}`, ca: `${v} alumnes`, gl: `${v} alumnos` }, locale);
      const { opciones, correctaIndex } = buildUniqueNumericOptions(ans, [total / den, total - ans, ans + 4], fmtStudents);
      return buildOidoChallenge(
        'oido_fraccion',
        `oido_frac_${total}_${num}_${den}`,
        {
          tematica: pickL({ es: 'Fracciones Orales', eu: 'Ahozko Zatikiak', ca: 'Fraccions Orals', gl: 'Fraccións Orais' }, locale),
          tituloCaso: pickL({ es: 'Encuesta del Colegio', eu: 'Ikastetxeko inkesta', ca: 'Enquesta de l’Escola', gl: 'Enquisa do Colexio' }, locale),
          guionAudio: pickL(
            {
              es: `En un grupo de ${total} alumnos de 4.º de Primaria, exactamente ${num}/${den} eligieron hacer el taller de robótica.`,
              eu: `LH 4ko ${formatBasqueNoun(total, 'ikasle')}ko talde batean, zehazki ${num}/${den}ek robotika-tailerra egitea aukeratu dute.`,
              ca: `En un grup de ${total} alumnes de 4t de Primària, exactament ${num}/${den} van triar fer el taller de robòtica.`,
              gl: `Nun grupo de ${total} alumnos de 4.º de Primaria, exactamente ${num}/${den} elixiron facer o obradoiro de robótica.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Total: ${total} alumnos`, `Robótica: ${num}/${den}`],
              eu: [`Guztira: ${formatBasqueNoun(total, 'ikasle')}`, `Robotika: ${num}/${den}`],
              ca: [`Total: ${total} alumnes`, `Robòtica: ${num}/${den}`],
              gl: [`Total: ${total} alumnos`, `Robótica: ${num}/${den}`],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Cuántos alumnos eligieron el taller de robótica?',
                eu: 'Zenbat ikaslek aukeratu dute robotika-tailerra?',
                ca: 'Quants alumnes van triar el taller de robòtica?',
                gl: 'Cantos alumnos elixiron o obradoiro de robótica?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `${total} ÷ ${den} = ${total / den}; × ${num} = ${fmtStudents(ans)}.`,
            errorSiFalla: 'estimacion',
          },
        },
        { kind: 'fraccion', numerador: num, denominador: den, etiqueta: `${num}/${den} de ${total} → ?` }
      );
    }

    case 6: {
      // División con resto en laboratorio / cajas
      const porCaja = pickOne([6, 8, 9, 12]);
      const cajas = randInt(5, 11);
      const sobran = randInt(2, porCaja - 1);
      const total = cajas * porCaja + sobran;
      const fmtBotes = (v: number) =>
        pickL({ es: `${v} botes`, eu: `${formatBasqueNoun(v, 'pote')}`, ca: `${v} pots`, gl: `${v} botes` }, locale);
      const { opciones, correctaIndex } = buildUniqueNumericOptions(sobran, [0, cajas, sobran + 1], fmtBotes);
      return buildOidoChallenge(
        'oido_resto',
        `oido_res_${total}_${porCaja}`,
        {
          tematica: pickL({ es: 'División y Resto', eu: 'Zatiketa eta Hondarra', ca: 'Divisió i Residu', gl: 'División e Resto' }, locale),
          tituloCaso: pickL({ es: 'Almacén del Laboratorio', eu: 'Laborategiko biltegia', ca: 'Magatzem del Laboratori', gl: 'Almacén do Laboratorio' }, locale),
          guionAudio: pickL(
            {
              es: `Tenemos ${total} botes de pintura y los guardamos en cajas completas de ${porCaja} botes cada una.`,
              eu: `${formatBasqueNoun(total, 'pintura-pote')} ditugu eta ${formatBasqueNoun(porCaja, 'pote')}ko kaxa osoetan gordetzen ditugu.`,
              ca: `Tenim ${total} pots de pintura i els guardem en capses completes de ${porCaja} pots cadascuna.`,
              gl: `Temos ${total} botes de pintura e gardámolos en caixas completas de ${porCaja} botes cada unha.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`${total} botes`, `Cajas de ${porCaja}`],
              eu: [`${formatBasqueNoun(total, 'pote')}`, `${porCaja}ko kaxak`],
              ca: [`${total} pots`, `Capses de ${porCaja}`],
              gl: [`${total} botes`, `Caixas de ${porCaja}`],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Cuántos botes quedarán sueltos sin poder completar otra caja?',
                eu: 'Zenbat pote geratuko dira solte beste kaxa bat bete gabe?',
                ca: 'Quants pots quedaran solts sense poder completar una altra capsa?',
                gl: 'Cantos botes quedarán soltos sen poder completar outra caixa?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `${total} ÷ ${porCaja} = ${cajas} (${cajas * porCaja}), ${pickL({ es: 'sobran', eu: 'hondarra:', ca: 'sobren', gl: 'sobran' }, locale)} ${fmtBotes(sobran)}.`,
            errorSiFalla: 'canjes',
          },
        },
        { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: { total: `${total}`, parteA: `${porCaja} / u.`, parteB: 'Sueltos: ?' } }
      );
    }

    case 7: {
      // Dato intruso auditivo
      const edad = randInt(9, 11);
      const cromos = randInt(45, 95);
      const regalo = randInt(18, 36);
      const total = cromos + regalo;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        pickL(
          {
            es: `Los ${edad} años de ${nombre}`,
            eu: `${nombre}: ${formatBasqueNoun(edad, 'urte')}`,
            ca: `Els ${edad} anys ${formatCatalanDe(nombre)}`,
            gl: `Os ${edad} anos de ${nombre}`,
          },
          locale
        ),
        pickL(
          {
            es: [`Los ${cromos} cromos iniciales`, `Los ${regalo} cromos regalados`],
            eu: [`Hasierako ${formatBasqueNoun(cromos, 'kromo')}`, `Oparitutako ${formatBasqueNoun(regalo, 'kromo')}`],
            ca: [`Els ${cromos} cromos inicials`, `Els ${regalo} cromos regalats`],
            gl: [`Os ${cromos} cromos iniciais`, `Os ${regalo} cromos regalados`],
          },
          locale
        ),
        3
      );
      return buildOidoChallenge(
        'oido_intruso',
        `oido_int_${edad}_${cromos}_${regalo}`,
        {
          tematica: pickL({ es: 'Detección de Datos', eu: 'Datuen Detekzioa', ca: 'Detecció de Dades', gl: 'Detección de Datos' }, locale),
          tituloCaso: pickL(
            { es: `Colección de ${nombre}`, eu: `${nombre}: bilduma`, ca: `Col·lecció ${formatCatalanDe(nombre)}`, gl: `Colección de ${nombre}` },
            locale
          ),
          guionAudio: pickL(
            {
              es: `${nombre}, que acaba de cumplir ${edad} años, tenía ${cromos} cromos de minerales y su abuela le regaló ${regalo} cromos nuevos. En total ahora reúne ${total}.`,
              eu: `${euErg(nombre)} ${edad} urte bete berri ditu; mineralen ${formatBasqueNoun(cromos, 'kromo')} zituen eta amonak ${formatBasqueNoun(regalo, 'kromo')} berri oparitu dizkio. Guztira ${total} ditu orain.`,
              ca: `${nombre}, que acaba de fer ${edad} anys, tenia ${cromos} cromos de minerals i la seva àvia li va regalar ${regalo} cromos nous. En total ara en reuneix ${total}.`,
              gl: `${nombre}, que acaba de cumprir ${edad} anos, tiña ${cromos} cromos de minerais e a súa avoa regaloulle ${regalo} cromos novos. En total agora reúne ${total}.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Edad: ${edad}`, `Inicio: ${cromos}`, `Regalo: ${regalo}`],
              eu: [`Adina: ${edad}`, `Hasiera: ${cromos}`, `Oparia: ${regalo}`],
              ca: [`Edat: ${edad}`, `Inici: ${cromos}`, `Regal: ${regalo}`],
              gl: [`Idade: ${edad}`, `Inicio: ${cromos}`, `Agasallo: ${regalo}`],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Qué dato escuchado es un DATO INTRUSO que no sirve para calcular los cromos?',
                eu: 'Entzundako zein datu da DATU ARROTZA kromoak kalkulatzeko balio ez duena?',
                ca: 'Quina dada escoltada és una DADA INTRUSA que no serveix per calcular els cromos?',
                gl: 'Que dato escoitado é un DATO INTRUSO que non serve para calcular os cromos?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: pickL(
              {
                es: `La edad (${edad} años) no influye en el conteo de cromos.`,
                eu: `Adinak (${edad} urte) ez du eraginik kromoen zenbaketan.`,
                ca: `L’edat (${edad} anys) no influeix en el recompte de cromos.`,
                gl: `A idade (${edad} anos) non inflúe na conta de cromos.`,
              },
              locale
            ),
            errorSiFalla: 'datos_intrusos',
          },
        },
        { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: { total: `${total}`, parteA: `${cromos}`, parteB: `${regalo}` } }
      );
    }

    case 8: {
      // Doble y mitad en huerto
      const manzanos = randInt(24, 68) * 2;
      const mitad = manzanos / 2;
      const fmtTrees = (v: number) =>
        pickL({ es: `${v} perales`, eu: `${formatBasqueNoun(v, 'udareondo')}`, ca: `${v} pereres`, gl: `${v} pereiras` }, locale);
      const { opciones, correctaIndex } = buildUniqueNumericOptions(mitad, [manzanos * 2, mitad + 10, Math.max(4, mitad - 10)], fmtTrees);
      return buildOidoChallenge(
        'oido_mitad',
        `oido_mit_${manzanos}`,
        {
          tematica: pickL({ es: 'Relaciones Numéricas', eu: 'Zenbaki-Erlazioak', ca: 'Relacions Numèriques', gl: 'Relacións Numéricas' }, locale),
          tituloCaso: pickL({ es: 'Árboles del Vivero', eu: 'Mintegiko zuhaitzak', ca: 'Arbres del Viver', gl: 'Árbores do Viveiro' }, locale),
          guionAudio: pickL(
            {
              es: `En el vivero municipal han plantado ${manzanos} manzanos, que es justo el doble que el número de perales.`,
              eu: `Udal-mintegian ${formatBasqueNoun(manzanos, 'sagarrondo')} landatu dituzte, hau da, udareondo kopuruaren bikoitza.`,
              ca: `Al viver municipal han plantat ${manzanos} pomeres, que és just el doble que el nombre de pereres.`,
              gl: `No viveiro municipal plantaron ${manzanos} maceiras, que é xusto o dobre ca o número de pereiras.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Manzanos: ${manzanos}`, 'Manzanos = doble de perales'],
              eu: [`Sagarrondoak: ${manzanos}`, 'Sagarrondoak = udareondoen bikoitza'],
              ca: [`Pomeres: ${manzanos}`, 'Pomeres = doble de pereres'],
              gl: [`Maceiras: ${manzanos}`, 'Maceiras = dobre de pereiras'],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Cuántos perales hay en el vivero?',
                eu: 'Zenbat udareondo daude mintegian?',
                ca: 'Quantes pereres hi ha al viver?',
                gl: 'Cantas pereiras hai no viveiro?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `${manzanos} ÷ 2 = ${fmtTrees(mitad)}.`,
            errorSiFalla: 'palabra_clave',
          },
        },
        { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: { parteA: `${manzanos}`, parteB: '?', total: '÷ 2' } }
      );
    }

    default: {
      // Capacidad en vasos de cuarto de litro
      const litros = randInt(2, 5);
      const vasos = litros * 4;
      const fmtVasos = (v: number) =>
        pickL({ es: `${v} vasos`, eu: `${formatBasqueNoun(v, 'edalontzi')}`, ca: `${v} gots`, gl: `${v} vasos` }, locale);
      const { opciones, correctaIndex } = buildUniqueNumericOptions(vasos, [litros * 2, litros * 8, vasos + 2], fmtVasos);
      return buildOidoChallenge(
        'oido_cuartos',
        `oido_cua_${litros}`,
        {
          tematica: pickL({ es: 'Capacidad (L y cuartos)', eu: 'Edukiera (L eta laurdenak)', ca: 'Capacitat (L i quarts)', gl: 'Capacidade (L e cuartos)' }, locale),
          tituloCaso: pickL({ es: 'Merienda de Acampada', eu: 'Kanpaldiko askaria', ca: 'Berenar d’Acampada', gl: 'Merenda de Acampada' }, locale),
          guionAudio: pickL(
            {
              es: `Hemos preparado ${litros} litros completos de batido de fresa para repartir en vasos de un cuarto de litro, es decir, de 250 mililitros cada uno.`,
              eu: `${formatBasqueNoun(litros, 'litro')} oso marrubi-irabiaki prestatu dugu litro-laurdeneko edo 250 mililitroko edalontzietan banatzeko.`,
              ca: `Hem preparat ${litros} litres sencers de batut de maduixa per repartir en gots d’un quart de litre, és a dir, de 250 mil·lilitres cadascun.`,
              gl: `Preparamos ${litros} litros completos de batido de amorodo para repartir en vasos dun cuarto de litro, é dicir, de 250 mililitros cada un.`,
            },
            locale
          ),
          pistasBlocNotas: pickL(
            {
              es: [`Total: ${litros} litros`, '1 L = 4 vasos de 250 mL'],
              eu: [`Guztira: ${formatBasqueNoun(litros, 'litro')}`, '1 L = 250 mL-ko 4 edalontzi'],
              ca: [`Total: ${litros} litres`, '1 L = 4 gots de 250 mL'],
              gl: [`Total: ${litros} litros`, '1 L = 4 vasos de 250 mL'],
            },
            locale
          ),
          pregunta: {
            id: nextInstanceId('oq'),
            enunciado: pickL(
              {
                es: '¿Cuántos vasos llenos conseguimos servir?',
                eu: 'Zenbat edalontzi bete zerbitzatzea lortu dugu?',
                ca: 'Quants gots plens aconseguim servir?',
                gl: 'Cantos vasos cheos conseguimos servir?',
              },
              locale
            ),
            opciones,
            correctaIndex,
            explicacion: `${litros} × 4 = ${fmtVasos(vasos)}.`,
            errorSiFalla: 'unidades',
          },
        },
        { kind: 'medida_equivalencia', valIzq: `${litros} L (${litros * 1000} mL) ÷ 250 mL`, valDer: `${vasos}`, etiqueta: '1/4 L = 250 mL' }
      );
    }
  }
}

function makeOidoLevelVariant(
  mision: OidoMatematicoMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<OidoChallengePayload> {
  const locale = getActiveLocale();
  const nombre = pickOne(NOMBRES_BY_LOCALE[locale] || NOMBRES_BY_LOCALE.es);
  if (level === 1) {
    const a = randInt(2, 8) * 10;
    const b = randInt(1, 4) * 10;
    const total = a + b;
    const fmtBooks = (v: number) =>
      pickL({ es: `${v} libros`, eu: `${formatBasqueNoun(v, 'liburu')}`, ca: `${v} llibres`, gl: `${v} libros` }, locale);
    const { opciones, correctaIndex } = buildUniqueNumericOptions(total, [total + 10, Math.max(10, total - 10), a - b > 0 ? a - b : total + 20], fmtBooks);
    return buildOidoChallenge(
      'l1_oido_directo',
      `l1_oido_${mision.id}_${a}_${b}`,
      {
        tematica: pickL({ es: 'Audición Guiada', eu: 'Entzumen Gidatua', ca: 'Audició Guiada', gl: 'Audición Guiada' }, locale),
        tituloCaso: pickL(
          { es: `Estante de ${nombre}`, eu: `${nombre}: apalategia`, ca: `Prestatge ${formatCatalanDe(nombre)}`, gl: `Estante de ${nombre}` },
          locale
        ),
        guionAudio: pickL(
          {
            es: `Escucha con atención: ${nombre} colocó ${a} libros en la balda azul y luego añadió ${b} libros más en la balda verde.`,
            eu: `Entzun arretaz: ${euErg(nombre)} ${formatBasqueNoun(a, 'liburu')} jarri ditu apal urdinean eta gero ${formatBasqueNoun(b, 'liburu')} gehiago gehitu ditu apal berdean.`,
            ca: `Escolta amb atenció: ${nombre} va col·locar ${a} llibres al prestatge blau i després hi va afegir ${b} llibres més al prestatge verd.`,
            gl: `Escoita con atención: ${nombre} colocou ${a} libros no andel azul e logo engadiu ${b} libros máis no andel verde.`,
          },
          locale
        ),
        pistasBlocNotas: pickL(
          {
            es: [`Balda azul: ${a}`, `Balda verde: ${b}`],
            eu: [`Apal urdina: ${a}`, `Apal berdea: ${b}`],
            ca: [`Prestatge blau: ${a}`, `Prestatge verd: ${b}`],
            gl: [`Andel azul: ${a}`, `Andel verde: ${b}`],
          },
          locale
        ),
        pregunta: {
          id: nextInstanceId('oq'),
          enunciado: pickL(
            {
              es: '¿Cuántos libros colocó en total entre las dos baldas?',
              eu: 'Zenbat liburu jarri ditu guztira bi apalen artean?',
              ca: 'Quants llibres va col·locar en total entre tots dos prestatges?',
              gl: 'Cantos libros colocou en total entre os dous andeis?',
            },
            locale
          ),
          opciones,
          correctaIndex,
          explicacion: `${a} + ${b} = ${fmtBooks(total)}.`,
          errorSiFalla: 'canjes',
        },
      },
      { kind: 'recta_salto', inicio: a, salto: b, op: 'suma' },
      1
    );
  }

  // Nivel 3: 2 pasos + dato distractor auditivo + cálculo inverso
  const allowMultDiv = mision.curso !== '1º Primaria' && !(mision.curso === '2º Primaria' && mision.numero < 10);
  const fmtBotes = (v: number) =>
    pickL({ es: `${v} botes`, eu: `${formatBasqueNoun(v, 'pote')}`, ca: `${v} pots`, gl: `${v} botes` }, locale);

  if (!allowMultDiv) {
    const isGrade1 = mision.curso === '1º Primaria';
    const cajaA = isGrade1 ? randInt(4, 9) : randInt(12, 34);
    const cajaB = isGrade1 ? randInt(3, 8) : randInt(11, 29);
    const sueltos = isGrade1 ? randInt(2, 6) : randInt(6, 18);
    const total = cajaA + cajaB + sueltos;
    const sala = randInt(2, 8);
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      sueltos,
      [sueltos + 3, Math.max(1, sueltos - 2), cajaA + cajaB],
      fmtBotes
    );
    return buildOidoChallenge(
      'l3_oido_inverso_sum',
      `l3_oido_sum_${mision.id}_${cajaA}_${cajaB}_${sueltos}`,
      {
        tematica: pickL(
          { es: 'Comprensión Inversa de 2 Pasos', eu: '2 Urratseko Alderantzizko Ulermena', ca: 'Comprensió Inversa de 2 Passos', gl: 'Comprensión Inversa de 2 Pasos' },
          locale
        ),
        tituloCaso: pickL(
          { es: `Inventario en Sala ${sala}`, eu: `Inbentarioa ${sala}. gelan`, ca: `Inventari a la Sala ${sala}`, gl: `Inventario na Sala ${sala}` },
          locale
        ),
        guionAudio: pickL(
          {
            es: `En el almacén de la sala ${sala} hay ${total} botes en total: ${cajaA} en la caja roja, ${cajaB} en la caja azul y el resto sueltos encima de la mesa.`,
            eu: `${sala}. gelako biltegian ${formatBasqueNoun(total, 'pote')} daude guztira: ${cajaA} kaxa gorrian, ${cajaB} kaxa urdinean eta gainerakoak solte mahai gainean.`,
            ca: `Al magatzem de la sala ${sala} hi ha ${total} pots en total: ${cajaA} a la capsa vermella, ${cajaB} a la capsa blava i la resta solts damunt la taula.`,
            gl: `No almacén da sala ${sala} hai ${total} botes en total: ${cajaA} na caixa vermella, ${cajaB} na caixa azul e o resto soltos enriba da mesa.`,
          },
          locale
        ),
        pistasBlocNotas: pickL(
          {
            es: [`Total: ${total} botes`, `Caja roja: ${cajaA}`, `Caja azul: ${cajaB}`, `Sala ${sala} (distractor)`],
            eu: [`Guztira: ${formatBasqueNoun(total, 'pote')}`, `Kaxa gorria: ${cajaA}`, `Kaxa urdina: ${cajaB}`, `${sala}. gela (distraktorea)`],
            ca: [`Total: ${total} pots`, `Capsa vermella: ${cajaA}`, `Capsa blava: ${cajaB}`, `Sala ${sala} (distractor)`],
            gl: [`Total: ${total} botes`, `Caixa vermella: ${cajaA}`, `Caixa azul: ${cajaB}`, `Sala ${sala} (distractor)`],
          },
          locale
        ),
        pregunta: {
          id: nextInstanceId('oq'),
          enunciado: pickL(
            {
              es: '¿Cuántos botes quedan sueltos encima de la mesa?',
              eu: 'Zenbat pote daude solte mahai gainean?',
              ca: 'Quants pots queden solts damunt la taula?',
              gl: 'Cantos botes quedan soltos enriba da mesa?',
            },
            locale
          ),
          opciones,
          correctaIndex,
          explicacion: `${total} − (${cajaA} + ${cajaB}) = ${total} − ${cajaA + cajaB} = ${fmtBotes(sueltos)}.`,
          errorSiFalla: 'datos_intrusos',
        },
      },
      {
        kind: 'ideal_diagram',
        esquema: 'barras_parte_todo',
        etiquetas: {
          total: `${total}`,
          parteA: `${cajaA + cajaB}`,
          parteB: '?',
        },
      },
      3
    );
  }

  const cajas = randInt(4, 7);
  const porCaja = randInt(6, 12);
  const sueltos = randInt(3, 9);
  const total = cajas * porCaja + sueltos;
  const sala = randInt(2, 8);
  const { opciones, correctaIndex } = buildUniqueNumericOptions(
    porCaja,
    [porCaja + 2, Math.max(2, porCaja - 2), cajas],
    fmtBotes
  );
  return buildOidoChallenge(
    'l3_oido_inverso',
    `l3_oido_${mision.id}_${cajas}_${porCaja}_${sueltos}`,
    {
      tematica: pickL(
        { es: 'Comprensión Inversa de 2 Pasos', eu: '2 Urratseko Alderantzizko Ulermena', ca: 'Comprensió Inversa de 2 Passos', gl: 'Comprensión Inversa de 2 Pasos' },
        locale
      ),
      tituloCaso: pickL(
        { es: `Inventario en Sala ${sala}`, eu: `Inbentarioa ${sala}. gelan`, ca: `Inventari a la Sala ${sala}`, gl: `Inventario na Sala ${sala}` },
        locale
      ),
      guionAudio: pickL(
        {
          es: `En el almacén de la sala ${sala} hay ${total} botes repartidos en ${cajas} cajas iguales y ${sueltos} botes sueltos encima de la mesa.`,
          eu: `${sala}. gelako biltegian ${formatBasqueNoun(total, 'pote')} daude ${formatBasqueNoun(cajas, 'kaxa')} berdinetan banatuta eta ${formatBasqueNoun(sueltos, 'pote')} solte mahai gainean.`,
          ca: `Al magatzem de la sala ${sala} hi ha ${total} pots repartits en ${cajas} capses iguals i ${sueltos} pots solts damunt la taula.`,
          gl: `No almacén da sala ${sala} hai ${total} botes repartidos en ${cajas} caixas iguais e ${sueltos} botes soltos enriba da mesa.`,
        },
        locale
      ),
      pistasBlocNotas: pickL(
        {
          es: [`Total: ${total} botes`, `${cajas} cajas iguales`, `Sueltos: ${sueltos}`, `Sala ${sala} (distractor)`],
          eu: [`Guztira: ${formatBasqueNoun(total, 'pote')}`, `${formatBasqueNoun(cajas, 'kaxa')} berdin`, `Solte: ${sueltos}`, `${sala}. gela (distraktorea)`],
          ca: [`Total: ${total} pots`, `${cajas} capses iguals`, `Solts: ${sueltos}`, `Sala ${sala} (distractor)`],
          gl: [`Total: ${total} botes`, `${cajas} caixas iguais`, `Soltos: ${sueltos}`, `Sala ${sala} (distractor)`],
        },
        locale
      ),
      pregunta: {
        id: nextInstanceId('oq'),
        enunciado: pickL(
          {
            es: '¿Cuántos botes contiene exactamente cada caja?',
            eu: 'Zenbat pote ditu zehazki kaxa bakoitzak?',
            ca: 'Quants pots conté exactament cada capsa?',
            gl: 'Cantos botes contén exactamente cada caixa?',
          },
          locale
        ),
        opciones,
        correctaIndex,
        explicacion: `(${total} − ${sueltos}) ÷ ${cajas} = ${cajas * porCaja} ÷ ${cajas} = ${fmtBotes(porCaja)}.`,
        errorSiFalla: 'datos_intrusos',
      },
    },
    {
      kind: 'ideal_diagram',
      esquema: 'barras_grupos_iguales',
      etiquetas: {
        total: `${total} (− ${sueltos})`,
        parteA: `${cajas} u.`,
        parteB: '? / u.',
        gruposCount: cajas,
      },
    },
    3
  );
}

export function createOidoChallengeGenerator(
  mision: OidoMatematicoMision
): ChallengeGenerator<OidoChallengePayload> {
  const makeUnique = (
    salt: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2
  ): GeneratedChallenge<OidoChallengePayload> => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      if (level !== 2) {
        const ch = makeOidoLevelVariant(mision, salt + attempt, level);
        if (!used.has(ch.signature)) return ch;
      } else if (mision.curso === '4º Primaria') {
        const ch = { ...makeGrade4OidoCase(mision, salt + attempt), scaffoldingLevel: 2 as ScaffoldingLevel };
        if (!used.has(ch.signature)) return ch;
      } else {
        const qBase = mision.preguntas[(salt + attempt) % mision.preguntas.length];
        const sig = `gen_oido_${mision.id}_${qBase.id}_${salt + attempt}`;
        if (!used.has(sig)) {
          return buildOidoChallenge(
            `gen_oido_${qBase.id}`,
            sig,
            {
              tematica: mision.tematica,
              tituloCaso: mision.titulo,
              guionAudio: mision.guionAudio,
              pistasBlocNotas: mision.pistasBlocNotas,
              pregunta: qBase,
            },
            {
              kind: 'flash_patron',
              resumen: qBase.explicacion,
              pista: mision.pistasBlocNotas.slice(0, 2).join(' · ') || undefined,
            },
            2
          );
        }
      }
    }
    const fallback = level !== 2 ? makeOidoLevelVariant(mision, randInt(100, 999), level) : makeGrade4OidoCase(mision, randInt(100, 999));
    return { ...fallback, signature: `${fallback.signature}_${nextInstanceId('u')}`, scaffoldingLevel: level };
  };

  const buildOverlayChallenge = (
    level: ScaffoldingLevel = 2,
    tag = '0'
  ): GeneratedChallenge<OidoChallengePayload> | null => {
    const patch = mision.overlayPatch;
    if (!patch || (!patch.prompt && !patch.options)) return null;
    const baseQ = mision.preguntas[0];
    if (!baseQ) return null;
    const opts =
      patch.options && patch.options.length >= 2 ? [...patch.options] : [...baseQ.opciones];
    const cIdx =
      typeof patch.correctIndex === 'number' &&
      patch.correctIndex >= 0 &&
      patch.correctIndex < opts.length
        ? patch.correctIndex
        : baseQ.correctaIndex;
    const q: OidoPregunta = {
      ...baseQ,
      enunciado: patch.prompt || baseQ.enunciado,
      opciones: opts,
      correctaIndex: cIdx,
      explicacion: patch.explanation || baseQ.explicacion,
    };
    return buildOidoChallenge(
      'oido_teacher_overlay',
      `oido_overlay_${mision.id}_${tag}`,
      {
        tematica: mision.tematica,
        tituloCaso: patch.title || mision.titulo,
        guionAudio: patch.prompt || mision.guionAudio,
        pistasBlocNotas: patch.hint ? [patch.hint] : mision.pistasBlocNotas,
        pregunta: q,
      },
      {
        kind: 'flash_patron',
        resumen: q.explicacion,
        pista: patch.hint || mision.pistasBlocNotas.slice(0, 2).join(' · ') || undefined,
      },
      level
    );
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<OidoChallengePayload>[] = [];
      for (let i = 0; i < options.count; i += 1) {
        if ((i === 0 && mision.overlayPatch) || mision.overlayPatch?.isCustomNew) {
          const patched = buildOverlayChallenge(level, `${i}`);
          if (patched) {
            used.add(patched.signature);
            out.push(patched);
            continue;
          }
        }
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

// ============================================================================
// 3. DETECTIVE DE IMPOSIBLES (SENTIDO CRÍTICO Y HERRAMIENTAS)
// ============================================================================
export interface DetectiveChallengePayload {
  caso: DetectiveImposiblesMision;
}

function buildDetectiveChallenge(
  templateId: string,
  signature: string,
  caso: DetectiveImposiblesMision,
  cpaScaffold: CpaScaffoldSpec,
  scaffoldingLevel: ScaffoldingLevel = 2
): GeneratedChallenge<DetectiveChallengePayload> {
  return {
    instanceId: nextInstanceId('det'),
    signature,
    templateId,
    errorSiFalla: caso.errorAsociado,
    explicacionCpa: caso.explicacionExperta,
    cpaScaffold,
    scaffoldingLevel,
    payload: { caso },
  };
}

function makeGrade4DetectiveCase(
  mision: DetectiveImposiblesMision,
  salt: number,
  forcePosible?: boolean
): GeneratedChallenge<DetectiveChallengePayload> {
  const locale = getActiveLocale();
  const esPosible = typeof forcePosible === 'boolean' ? forcePosible : (salt + mision.numero) % 2 === 0;
  const archetype = Math.abs(salt + mision.numero) % 6;

  switch (archetype) {
    case 0: {
      // Factura / Ticket de papelería en Balanza Lógica
      const cant = randInt(3, 6);
      const pUnit = randInt(2, 5) + pickOne([0.25, 0.5]);
      const extra = randInt(4, 9);
      const realTotal = Number((cant * pUnit + extra).toFixed(2));
      const claimed = esPosible ? realTotal : Number((realTotal + pickOne([2, 3, -2])).toFixed(2));
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${cant} × ${formatEsDecimal(pUnit, 2)} = ${formatEsDecimal(cant * pUnit, 2)} €, más ${extra} € = ${formatEsDecimal(realTotal, 2)} €.`,
                eu: `POSIBLE DA: ${cant} × ${formatEsDecimal(pUnit, 2)} = ${formatEsDecimal(cant * pUnit, 2)} €, gehi ${extra} € = ${formatEsDecimal(realTotal, 2)} €.`,
                ca: `És POSSIBLE: ${cant} × ${formatEsDecimal(pUnit, 2)} = ${formatEsDecimal(cant * pUnit, 2)} €, més ${extra} € = ${formatEsDecimal(realTotal, 2)} €.`,
                gl: `É POSIBLE: ${cant} × ${formatEsDecimal(pUnit, 2)} = ${formatEsDecimal(cant * pUnit, 2)} €, máis ${extra} € = ${formatEsDecimal(realTotal, 2)} €.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: la suma real da ${formatEsDecimal(realTotal, 2)} €, no ${formatEsDecimal(claimed, 2)} €.`,
                eu: `EZINEZKOA DA: benetako batura ${formatEsDecimal(realTotal, 2)} € da, ez ${formatEsDecimal(claimed, 2)} €.`,
                ca: `És IMPOSSIBLE: la suma real dona ${formatEsDecimal(realTotal, 2)} €, no ${formatEsDecimal(claimed, 2)} €.`,
                gl: `É IMPOSIBLE: a suma real dá ${formatEsDecimal(realTotal, 2)} €, non ${formatEsDecimal(claimed, 2)} €.`,
              },
              locale
            ),
        [
          esPosible
            ? pickL(
                {
                  es: `Es IMPOSIBLE porque ${cant} × ${formatEsDecimal(pUnit, 2)} no suma eso.`,
                  eu: `EZINEZKOA DA, ${cant} × ${formatEsDecimal(pUnit, 2)} ez duelako hori batzen.`,
                  ca: `És IMPOSSIBLE perquè ${cant} × ${formatEsDecimal(pUnit, 2)} no suma això.`,
                  gl: `É IMPOSIBLE porque ${cant} × ${formatEsDecimal(pUnit, 2)} non suma iso.`,
                },
                locale
              )
            : pickL(
                {
                  es: 'Es POSIBLE si se redondean los céntimos.',
                  eu: 'POSIBLE DA zentimoak biribiltzen badira.',
                  ca: 'És POSSIBLE si s’arrodoneixen els cèntims.',
                  gl: 'É POSIBLE se se redondean os céntimos.',
                },
                locale
              ),
          pickL(
            {
              es: 'Falta multiplicar por 2 al final.',
              eu: 'Amaieran 2z biderkatzea falta da.',
              ca: 'Falta multiplicar per 2 al final.',
              gl: 'Falta multiplicar por 2 ao final.',
            },
            locale
          ),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL(
          {
            es: 'Ticket de Papelería',
            eu: 'Paper-dendako tiketa',
            ca: 'Tiquet de Papereria',
            gl: 'Tícket de Papelaría',
          },
          locale
        ),
        tipoCaso: 'factura_ticket',
        textoCaso: pickL(
          {
            es: `Ticket de caja: ${cant} cuadernos a ${formatEsDecimal(pUnit, 2)} € cada uno y 1 estuche de ${extra},00 €. Total cobrado: ${formatEsDecimal(claimed, 2)} €.`,
            eu: `Kutxako tiketa: ${formatBasqueNoun(cant, 'koaderno')} ${formatEsDecimal(pUnit, 2)} €-an bakoitza eta ${extra},00 €-ko estutxe bat. Guztira kobratuta: ${formatEsDecimal(claimed, 2)} €.`,
            ca: `Tiquet de caixa: ${cant} quaderns a ${formatEsDecimal(pUnit, 2)} € cadascun i 1 estoig de ${extra},00 €. Total cobrat: ${formatEsDecimal(claimed, 2)} €.`,
            gl: `Tícket de caixa: ${cant} cadernos a ${formatEsDecimal(pUnit, 2)} € cada un e 1 estoxo de ${extra},00 €. Total cobrado: ${formatEsDecimal(claimed, 2)} €.`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: {
          ladoIzq: realTotal,
          ladoIzqLabel: `${cant}×${formatEsDecimal(pUnit, 2)} + ${extra}`,
          ladoDer: claimed,
          ladoDerLabel: pickL({ es: 'Total ticket', eu: 'Tiketa guztira', ca: 'Total tiquet', gl: 'Total tícket' }, locale),
        },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: esPosible
          ? pickL(
              {
                es: `La balanza queda equilibrada en ${formatEsDecimal(realTotal, 2)} €.`,
                eu: `Balantza orekatuta geratzen da ${formatEsDecimal(realTotal, 2)} €-tan.`,
                ca: `La balança queda equilibrada en ${formatEsDecimal(realTotal, 2)} €.`,
                gl: `A balanza queda equilibrada en ${formatEsDecimal(realTotal, 2)} €.`,
              },
              locale
            )
          : pickL(
              {
                es: `Desequilibrio en la balanza: el coste real es ${formatEsDecimal(realTotal, 2)} € y cobran ${formatEsDecimal(claimed, 2)} €.`,
                eu: `Desoreka balantzan: benetako kostua ${formatEsDecimal(realTotal, 2)} € da eta ${formatEsDecimal(claimed, 2)} € kobratzen dute.`,
                ca: `Desequilibri a la balança: el cost real és ${formatEsDecimal(realTotal, 2)} € i en cobren ${formatEsDecimal(claimed, 2)} €.`,
                gl: `Desequilibrio na balanza: o custo real é ${formatEsDecimal(realTotal, 2)} € e cobran ${formatEsDecimal(claimed, 2)} €.`,
              },
              locale
            ),
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_ticket', `det_t_${cant}_${pUnit}_${claimed}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${cant} × ${formatEsDecimal(pUnit, 2)} € + ${extra} €`,
        valDer: `${formatEsDecimal(realTotal, 2)} €`,
        etiqueta: `${pickL({ es: 'Ticket', eu: 'Tiketa', ca: 'Tiquet', gl: 'Tícket' }, locale)}: ${formatEsDecimal(claimed, 2)} €`,
      });
    }

    case 1: {
      // Geometría: Perímetro de cuadrado o rectángulo
      const lado = randInt(5, 14);
      const realPerim = 4 * lado;
      const claimed = esPosible ? realPerim : realPerim - pickOne([4, 6, 8]);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: un cuadrado tiene 4 lados iguales y 4 × ${lado} cm = ${realPerim} cm.`,
                eu: `POSIBLE DA: karratuak 4 alde berdin ditu eta 4 × ${lado} cm = ${realPerim} cm.`,
                ca: `És POSSIBLE: un quadrat té 4 costats iguals i 4 × ${lado} cm = ${realPerim} cm.`,
                gl: `É POSIBLE: un cadrado ten 4 lados iguais e 4 × ${lado} cm = ${realPerim} cm.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: un cuadrado de ${lado} cm por lado mide 4 × ${lado} = ${realPerim} cm, nunca ${claimed} cm.`,
                eu: `EZINEZKOA DA: ${lado} cm-ko aldea duen karratuak 4 × ${lado} = ${realPerim} cm neurtzen du, ez ${claimed} cm.`,
                ca: `És IMPOSSIBLE: un quadrat de ${lado} cm per costat mesura 4 × ${lado} = ${realPerim} cm, mai ${claimed} cm.`,
                gl: `É IMPOSIBLE: un cadrado de ${lado} cm por lado mide 4 × ${lado} = ${realPerim} cm, nunca ${claimed} cm.`,
              },
              locale
            ),
        [
          esPosible
            ? pickL(
                {
                  es: 'Es IMPOSIBLE porque un cuadrado tiene 3 lados.',
                  eu: 'EZINEZKOA DA karratuak 3 alde dituelako.',
                  ca: 'És IMPOSSIBLE perquè un quadrat té 3 costats.',
                  gl: 'É IMPOSIBLE porque un cadrado ten 3 lados.',
                },
                locale
              )
            : pickL(
                {
                  es: 'Es POSIBLE si solo sumamos 2 lados.',
                  eu: 'POSIBLE DA 2 alde bakarrik batzen baditugu.',
                  ca: 'És POSSIBLE si només sumem 2 costats.',
                  gl: 'É POSIBLE se só sumamos 2 lados.',
                },
                locale
              ),
          pickL(
            {
              es: 'El perímetro siempre se divide entre 4.',
              eu: 'Perimetroa beti 4z zatitzen da.',
              ca: 'El perímetre sempre es divideix entre 4.',
              gl: 'O perímetro sempre se divide entre 4.',
            },
            locale
          ),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL(
          {
            es: `Plano de Arquitectura (${lado} cm)`,
            eu: `Arkitektura-planoa (${lado} cm)`,
            ca: `Plànol d’Arquitectura (${lado} cm)`,
            gl: `Plano de Arquitectura (${lado} cm)`,
          },
          locale
        ),
        tipoCaso: 'problema_resuelto',
        textoCaso: pickL(
          {
            es: `Un plano técnico afirma: «El perímetro de este cuadrado mide ${claimed} cm y cada uno de sus lados mide exactamente ${lado} cm».`,
            eu: `Plano tekniko batek dio: «Karratu honen perimetroa ${claimed} cm da eta alde bakoitzak zehazki ${lado} cm neurtzen du».`,
            ca: `Un plànol tècnic afirma: «El perímetre d’aquest quadrat mesura ${claimed} cm i cadascun dels seus costats mesura exactament ${lado} cm».`,
            gl: `Un plano técnico afirma: «O perímetro deste cadrado mide ${claimed} cm e cada un dos seus lados mide exactamente ${lado} cm».`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: {
          ladoIzq: realPerim,
          ladoIzqLabel: `4 × ${lado} cm`,
          ladoDer: claimed,
          ladoDerLabel: pickL({ es: 'Perímetro afirmado', eu: 'Adierazitako perimetroa', ca: 'Perímetre afirmat', gl: 'Perímetro afirmado' }, locale),
        },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `4 × ${lado} = ${realPerim} cm.`,
        errorAsociado: 'unidades',
      };
      return buildDetectiveChallenge('det_cuadrado', `det_sq_${lado}_${claimed}`, caso, {
        kind: 'geometria_grid',
        base: lado,
        altura: lado,
        unidad: 'cm',
        esPerimetro: true,
      });
    }

    case 2: {
      // Conversor de unidades: km <-> m o kg <-> g
      const isKm = salt % 2 === 0;
      const val = randInt(2, 6);
      const origUnit = isKm ? 'km' : 'kg';
      const destUnit = isKm ? 'm' : 'g';
      const realConv = val * 1000;
      const claimedConv = esPosible ? realConv : val * 100;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: 1 ${origUnit} = 1.000 ${destUnit}, así que ${val} ${origUnit} = ${formatEsNumber(realConv)} ${destUnit}.`,
                eu: `POSIBLE DA: 1 ${origUnit} = 1.000 ${destUnit}; beraz, ${val} ${origUnit} = ${formatEsNumber(realConv)} ${destUnit}.`,
                ca: `És POSSIBLE: 1 ${origUnit} = 1.000 ${destUnit}, així que ${val} ${origUnit} = ${formatEsNumber(realConv)} ${destUnit}.`,
                gl: `É POSIBLE: 1 ${origUnit} = 1.000 ${destUnit}, así que ${val} ${origUnit} = ${formatEsNumber(realConv)} ${destUnit}.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: faltó un cero. ${val} ${origUnit} son ${formatEsNumber(realConv)} ${destUnit}, no ${claimedConv} ${destUnit}.`,
                eu: `EZINEZKOA DA: zero bat falta da. ${val} ${origUnit} = ${formatEsNumber(realConv)} ${destUnit} dira, ez ${claimedConv} ${destUnit}.`,
                ca: `És IMPOSSIBLE: hi falta un zero. ${val} ${origUnit} són ${formatEsNumber(realConv)} ${destUnit}, no ${claimedConv} ${destUnit}.`,
                gl: `É IMPOSIBLE: faltou un cero. ${val} ${origUnit} son ${formatEsNumber(realConv)} ${destUnit}, non ${claimedConv} ${destUnit}.`,
              },
              locale
            ),
        [
          esPosible
            ? pickL(
                {
                  es: `Es IMPOSIBLE porque 1 ${origUnit} son 100 ${destUnit}.`,
                  eu: `EZINEZKOA DA 1 ${origUnit} = 100 ${destUnit} direlako.`,
                  ca: `És IMPOSSIBLE perquè 1 ${origUnit} són 100 ${destUnit}.`,
                  gl: `É IMPOSIBLE porque 1 ${origUnit} son 100 ${destUnit}.`,
                },
                locale
              )
            : pickL(
                {
                  es: 'Es POSIBLE porque se multiplica por 100.',
                  eu: 'POSIBLE DA 100ez biderkatzen delako.',
                  ca: 'És POSSIBLE perquè es multiplica per 100.',
                  gl: 'É POSIBLE porque se multiplica por 100.',
                },
                locale
              ),
          pickL(
            {
              es: 'No se pueden convertir esas unidades.',
              eu: 'Unitate horiek ezin dira bihurtu.',
              ca: 'No es poden convertir aquestes unitats.',
              gl: 'Non se poden converter esas unidades.',
            },
            locale
          ),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL(
          {
            es: `Noticia de Medidas (${origUnit} a ${destUnit})`,
            eu: `Neurrien albistea (${origUnit} → ${destUnit})`,
            ca: `Notícia de Mesures (${origUnit} a ${destUnit})`,
            gl: `Nova de Medidas (${origUnit} a ${destUnit})`,
          },
          locale
        ),
        tipoCaso: 'afirmacion_medida',
        textoCaso: pickL(
          {
            es: `Un cartel informativo asegura: «La carga de ${val} ${origUnit} equivale exactamente a ${formatEsNumber(claimedConv)} ${destUnit}».`,
            eu: `Informazio-kartel batek ziurtatzen du: «${val} ${origUnit}-ko karga zehazki ${formatEsNumber(claimedConv)} ${destUnit} da».`,
            ca: `Un cartell informatiu assegura: «La càrrega de ${val} ${origUnit} equival exactament a ${formatEsNumber(claimedConv)} ${destUnit}».`,
            gl: `Un cartel informativo asegura: «A carga de ${val} ${origUnit} equivale exactamente a ${formatEsNumber(claimedConv)} ${destUnit}».`,
          },
          locale
        ),
        herramientaRecomendada: 'conversor_unidades',
        datosParaHerramienta: {
          valorOriginal: val,
          unidadOriginal: origUnit,
          unidadDestino: destUnit,
          referenciaReal: `${val} ${origUnit} = ${formatEsNumber(realConv)} ${destUnit}`,
        },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `1 ${origUnit} = 1.000 ${destUnit}: ${val} × 1.000 = ${formatEsNumber(realConv)} ${destUnit}.`,
        errorAsociado: 'unidades',
      };
      return buildDetectiveChallenge('det_conv', `det_conv_${origUnit}_${val}_${claimedConv}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${val} ${origUnit}`,
        valDer: `${formatEsNumber(realConv)} ${destUnit}`,
        etiqueta: `${formatEsNumber(claimedConv)} ${destUnit} ? (× 1.000)`,
      });
    }

    case 3: {
      // Comprobador de magnitudes realistas (peso / capacidad / longitud)
      const scenarios = [
        {
          key: 'mochila',
          ok: true,
          val: 4,
          u: 'kg',
          titulo: pickL(
            { es: 'Mochila Escolar', eu: 'Eskolako motxila', ca: 'Motxilla Escolar', gl: 'Mochila Escolar' },
            locale
          ),
          texto: pickL(
            {
              es: 'Un informe indica que la mochila llena de libros de un alumno de 4.º pesa 4 kg.',
              eu: 'Txosten batek dio LH 4ko ikasle baten liburuz betetako motxilak 4 kg pisatzen duela.',
              ca: 'Un informe indica que la motxilla plena de llibres d’un alumne de 4t pesa 4 kg.',
              gl: 'Un informe indica que a mochila chea de libros dun alumno de 4.º pesa 4 kg.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Una mochila escolar con libros suele pesar entre 3 y 5 kg.',
              eu: 'Liburuz betetako eskolako motxilak 3 eta 5 kg artean pisatzen du normalean.',
              ca: 'Una motxilla escolar amb llibres acostuma a pesar entre 3 i 5 kg.',
              gl: 'Unha mochila escolar con libros adoita pesar entre 3 e 5 kg.',
            },
            locale
          ),
        },
        {
          key: 'lapiz',
          ok: false,
          val: 18,
          u: 'm',
          titulo: pickL(
            { es: 'Lápiz Gigante de Bolsillo', eu: 'Poltsikoko arkatz erraldoia', ca: 'Llapis Gegant de Butxaca', gl: 'Lapis Xigante de Peto' },
            locale
          ),
          texto: pickL(
            {
              es: 'Una noticia afirma que un lápiz escolar normal cabe en el estuche y mide 18 metros de largo.',
              eu: 'Albiste batek dio eskolako arkatz arrunt bat estutxean sartzen dela eta 18 metro luze dela.',
              ca: 'Una notícia afirma que un llapis escolar normal cap a l’estoig i mesura 18 metres de llarg.',
              gl: 'Unha nova afirma que un lapis escolar normal cabe no estoxo e mide 18 metros de longo.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Un lápiz escolar mide unos 18 cm (0,18 m), nunca 18 metros (un edificio de 6 plantas).',
              eu: 'Eskolako arkatz batek 18 cm inguru (0,18 m) neurtzen du, inoiz ez 18 metro (6 solairuko eraikin bat).',
              ca: 'Un llapis escolar mesura uns 18 cm (0,18 m), mai 18 metres (un edifici de 6 plantes).',
              gl: 'Un lapis escolar mide uns 18 cm (0,18 m), nunca 18 metros (un edificio de 6 plantas).',
            },
            locale
          ),
        },
        {
          key: 'cantimplora',
          ok: false,
          val: 500,
          u: 'L',
          titulo: pickL(
            { es: 'Cantimplora de Excursión', eu: 'Txangorako kantinplora', ca: 'Cantimplora d’Excursió', gl: 'Cantimplora de Excursión' },
            locale
          ),
          texto: pickL(
            {
              es: 'Un anuncio dice que una cantimplora pequeña de excursión contiene 500 litros de agua.',
              eu: 'Iragarki batek dio txangorako kantinplora txiki batek 500 litro ur dituela.',
              ca: 'Un anunci diu que una cantimplora petita d’excursió conté 500 litres d’aigua.',
              gl: 'Un anuncio di que unha cantimplora pequena de excursión contén 500 litros de auga.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Una cantimplora contiene unos 500 mL (medio litro), ¡500 litros llenarían una bañera enorme!',
              eu: 'Kantinplora batek 500 mL inguru (litro erdi) ditu; 500 litrok bainuontzi erraldoi bat beteko lukete!',
              ca: 'Una cantimplora conté uns 500 mL (mig litre); 500 litres omplirien una banyera enorme!',
              gl: 'Unha cantimplora contén uns 500 mL (medio litro); 500 litros encherían unha bañeira enorme!',
            },
            locale
          ),
        },
        {
          key: 'piscina',
          ok: true,
          val: 25,
          u: 'm',
          titulo: pickL(
            { es: 'Piscina de Natación', eu: 'Igerilekua', ca: 'Piscina de Natació', gl: 'Piscina de Natación' },
            locale
          ),
          texto: pickL(
            {
              es: 'El polideportivo anuncia una piscina de entrenamiento de 25 metros de largo.',
              eu: 'Kiroldegiak 25 metro luze den entrenamendu-igerileku bat iragarri du.',
              ca: 'El poliesportiu anuncia una piscina d’entrenament de 25 metres de llarg.',
              gl: 'O polideportivo anuncia unha piscina de adestramento de 25 metros de longo.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Una piscina semiolímpica mide exactamente 25 metros de longitud.',
              eu: 'Igerileku erdiolimpiko batek zehazki 25 metro luze ditu.',
              ca: 'Una piscina semiolímpica mesura exactament 25 metres de longitud.',
              gl: 'Unha piscina semiolímpica mide exactamente 25 metros de lonxitude.',
            },
            locale
          ),
        },
        {
          key: 'jarra',
          ok: true,
          val: 2,
          u: 'L',
          titulo: pickL(
            { es: 'Jarra del Comedor', eu: 'Jantokiko pitxerra', ca: 'Gerra del Menjador', gl: 'Xerra do Comedor' },
            locale
          ),
          texto: pickL(
            {
              es: 'La etiqueta indica que la jarra grande de agua de la mesa tiene capacidad para 2 litros.',
              eu: 'Etiketak dio mahaiko ur-pitxer handiak 2 litroko edukiera duela.',
              ca: 'L’etiqueta indica que la gerra gran d’aigua de la taula té capacitat per a 2 litres.',
              gl: 'A etiqueta indica que a xerra grande de auga da mesa ten capacidade para 2 litros.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Una jarra familiar de comedor suele contener entre 1,5 y 2 litros.',
              eu: 'Jantokiko pitxer handi batek 1,5 eta 2 litro artean izaten ditu.',
              ca: 'Una gerra familiar de menjador acostuma a contenir entre 1,5 i 2 litres.',
              gl: 'Unha xerra familiar de comedor adoita conter entre 1,5 e 2 litros.',
            },
            locale
          ),
        },
        {
          key: 'estuche',
          ok: false,
          val: 40,
          u: 'kg',
          titulo: pickL(
            { es: 'Estuche de Plomo', eu: 'Berunezko estutxea', ca: 'Estoig de Plom', gl: 'Estoxo de Chumbo' },
            locale
          ),
          texto: pickL(
            {
              es: 'Una ficha afirma que un estuche normal con diez rotuladores pesa 40 kg.',
              eu: 'Fitxa batek dio hamar errotuladore dituen estutxe arrunt batek 40 kg pisatzen duela.',
              ca: 'Una fitxa afirma que un estoig normal amb deu retoladors pesa 40 kg.',
              gl: 'Unha ficha afirma que un estoxo normal con dez rotuladores pesa 40 kg.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Un estuche escolar pesa unos 300 gramos; ¡40 kg pesa un alumno entero!',
              eu: 'Eskolako estutxe batek 300 gramo inguru pisatzen du; 40 kg ikasle batek pisatzen du!',
              ca: 'Un estoig escolar pesa uns 300 grams; 40 kg pesa un alumne sencer!',
              gl: 'Un estoxo escolar pesa uns 300 gramos; 40 kg pesa un alumno enteiro!',
            },
            locale
          ),
        },
      ];
      const matchingPool = scenarios.filter((s) => s.ok === esPosible);
      const sc = matchingPool[Math.abs(salt + mision.numero) % matchingPool.length] || scenarios[0];
      const posPrefix = pickL({ es: 'Es POSIBLE', eu: 'POSIBLE DA', ca: 'És POSSIBLE', gl: 'É POSIBLE' }, locale);
      const impPrefix = pickL({ es: 'Es IMPOSIBLE', eu: 'EZINEZKOA DA', ca: 'És IMPOSSIBLE', gl: 'É IMPOSIBLE' }, locale);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        sc.ok ? `${posPrefix}: ${sc.ref}` : `${impPrefix}: ${sc.ref}`,
        [
          sc.ok
            ? pickL({ es: 'Es IMPOSIBLE por escala.', eu: 'EZINEZKOA DA eskalagatik.', ca: 'És IMPOSSIBLE per escala.', gl: 'É IMPOSIBLE por escala.' }, locale)
            : pickL({ es: 'Es POSIBLE si es de plástico.', eu: 'POSIBLE DA plastikozkoa bada.', ca: 'És POSSIBLE si és de plàstic.', gl: 'É POSIBLE se é de plástico.' }, locale),
          pickL({ es: 'Falta conocer el precio del objeto.', eu: 'Objektuaren prezioa jakitea falta da.', ca: 'Falta saber el preu de l’objecte.', gl: 'Falta coñecer o prezo do obxecto.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: sc.titulo,
        tipoCaso: 'noticia_datos',
        textoCaso: sc.texto,
        herramientaRecomendada: 'comprobador_magnitudes',
        datosParaHerramienta: {
          valorOriginal: sc.val,
          unidadOriginal: sc.u,
          referenciaReal: sc.ref,
        },
        esPosible: sc.ok,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: sc.ref,
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_magnitud', `det_mag_${sc.key}_${salt % 4}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${sc.val} ${sc.u}`,
        valDer: sc.ok
          ? pickL({ es: 'Escala coherente', eu: 'Eskala koherentea', ca: 'Escala coherent', gl: 'Escala coherente' }, locale)
          : pickL({ es: 'Escala absurda', eu: 'Eskala zentzugabea', ca: 'Escala absurda', gl: 'Escala absurda' }, locale),
        etiqueta: sc.titulo,
      });
    }

    case 4: {
      // Fracciones mayores que el entero en un reparto imposible
      const porcionesTotal = pickOne([6, 8, 10]);
      const a = randInt(2, Math.floor(porcionesTotal / 2));
      const b = esPosible ? randInt(1, porcionesTotal - a) : porcionesTotal - a + randInt(2, 4);
      const sumaNum = a + b;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, que no supera la pizza entera (${porcionesTotal}/${porcionesTotal}).`,
                eu: `POSIBLE DA: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, ez du pizza osoa (${porcionesTotal}/${porcionesTotal}) gainditzen.`,
                ca: `És POSSIBLE: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, que no supera la pizza sencera (${porcionesTotal}/${porcionesTotal}).`,
                gl: `É POSIBLE: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, que non supera a pizza enteira (${porcionesTotal}/${porcionesTotal}).`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, ¡más de 1 pizza entera!`,
                eu: `EZINEZKOA DA: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, pizza oso bat baino gehiago!`,
                ca: `És IMPOSSIBLE: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, més d’1 pizza sencera!`,
                gl: `É IMPOSIBLE: ${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}, máis de 1 pizza enteira!`,
              },
              locale
            ),
        [
          esPosible
            ? pickL(
                {
                  es: 'Es IMPOSIBLE porque las fracciones no se pueden sumar.',
                  eu: 'EZINEZKOA DA zatikiak ezin direlako batu.',
                  ca: 'És IMPOSSIBLE perquè les fraccions no es poden sumar.',
                  gl: 'É IMPOSIBLE porque as fraccións non se poden sumar.',
                },
                locale
              )
            : pickL(
                {
                  es: 'Es POSIBLE porque sobraron trozos.',
                  eu: 'POSIBLE DA zatiak sobratu direlako.',
                  ca: 'És POSSIBLE perquè en van sobrar trossos.',
                  gl: 'É POSIBLE porque sobraron anacos.',
                },
                locale
              ),
          pickL(
            {
              es: 'El denominador también se suma.',
              eu: 'Izendatzailea ere batzen da.',
              ca: 'El denominador també se suma.',
              gl: 'O denominador tamén se suma.',
            },
            locale
          ),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL(
          {
            es: `Reparto de Pizza (${porcionesTotal} porciones)`,
            eu: `Pizza-banaketa (${formatBasqueNoun(porcionesTotal, 'zati')})`,
            ca: `Repartiment de Pizza (${porcionesTotal} porcions)`,
            gl: `Reparto de Pizza (${porcionesTotal} porcións)`,
          },
          locale
        ),
        tipoCaso: 'noticia_datos',
        textoCaso: pickL(
          {
            es: `Una noticia afirma: «De UNA sola pizza, Ana comió ${a}/${porcionesTotal} y Hugo comió ${b}/${porcionesTotal}».`,
            eu: `Albiste batek dio: «Pizza bakar batetik, Anek ${a}/${porcionesTotal} jan du eta Mikelek ${b}/${porcionesTotal} jan du».`,
            ca: `Una notícia afirma: «D’UNA sola pizza, la Laia en va menjar ${a}/${porcionesTotal} i en Pau en va menjar ${b}/${porcionesTotal}».`,
            gl: `Unha nova afirma: «Dunha soa pizza, Ana comiu ${a}/${porcionesTotal} e Brais comiu ${b}/${porcionesTotal}».`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: {
          ladoIzq: sumaNum,
          ladoIzqLabel: `${a} + ${b}`,
          ladoDer: porcionesTotal,
          ladoDerLabel: `1 (${porcionesTotal}/${porcionesTotal})`,
        },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${a}/${porcionesTotal} + ${b}/${porcionesTotal} = ${sumaNum}/${porcionesTotal}.`,
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_pizza', `det_piz_${porcionesTotal}_${a}_${b}`, caso, {
        kind: 'fraccion',
        numerador: Math.min(porcionesTotal, a),
        denominador: porcionesTotal,
        ocultarEtiquetas: true,
        etiqueta: `${a}/${porcionesTotal} + ${b}/${porcionesTotal} ≤ 1 ?`,
      });
    }

    default: {
      // Reloj e intervalos imposibles
      const startMin = randInt(9, 14) * 60 + 20;
      const dur = pickOne([45, 65, 80]);
      const realEnd = startMin + dur;
      const claimedEnd = esPosible ? realEnd : startMin - 20;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${formatTimeHHMM(startMin)} + ${dur} min = ${formatTimeHHMM(realEnd)}.`,
                eu: `POSIBLE DA: ${formatTimeHHMM(startMin)} + ${dur} min = ${formatTimeHHMM(realEnd)}.`,
                ca: `És POSSIBLE: ${formatTimeHHMM(startMin)} + ${dur} min = ${formatTimeHHMM(realEnd)}.`,
                gl: `É POSIBLE: ${formatTimeHHMM(startMin)} + ${dur} min = ${formatTimeHHMM(realEnd)}.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: no puede terminar a las ${formatTimeHHMM(claimedEnd)}, antes de haber empezado (${formatTimeHHMM(startMin)}).`,
                eu: `EZINEZKOA DA: ezin da ${formatTimeHHMM(claimedEnd)}ean amaitu, hasi (${formatTimeHHMM(startMin)}) baino lehen.`,
                ca: `És IMPOSSIBLE: no pot acabar a les ${formatTimeHHMM(claimedEnd)}, abans d’haver començat (${formatTimeHHMM(startMin)}).`,
                gl: `É IMPOSIBLE: non pode rematar ás ${formatTimeHHMM(claimedEnd)}, antes de ter comezado (${formatTimeHHMM(startMin)}).`,
              },
              locale
            ),
        [
          esPosible
            ? pickL(
                {
                  es: 'Es IMPOSIBLE porque pasa de 60 minutos.',
                  eu: 'EZINEZKOA DA 60 minututik pasatzen delako.',
                  ca: 'És IMPOSSIBLE perquè passa de 60 minuts.',
                  gl: 'É IMPOSIBLE porque pasa de 60 minutos.',
                },
                locale
              )
            : pickL(
                {
                  es: 'Es POSIBLE si el reloj va hacia atrás.',
                  eu: 'POSIBLE DA erlojua atzeraka badabil.',
                  ca: 'És POSSIBLE si el rellotge va cap enrere.',
                  gl: 'É POSIBLE se o reloxo vai cara atrás.',
                },
                locale
              ),
          pickL(
            {
              es: 'Faltan 100 minutos por hora.',
              eu: 'Orduko 100 minutu falta dira.',
              ca: 'Falten 100 minuts per hora.',
              gl: 'Faltan 100 minutos por hora.',
            },
            locale
          ),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL(
          {
            es: `Horario de Autobús (${formatTimeHHMM(startMin)})`,
            eu: `Autobusaren ordutegia (${formatTimeHHMM(startMin)})`,
            ca: `Horari d’Autobús (${formatTimeHHMM(startMin)})`,
            gl: `Horario de Autobús (${formatTimeHHMM(startMin)})`,
          },
          locale
        ),
        tipoCaso: 'noticia_datos',
        textoCaso: pickL(
          {
            es: `El panel de la estación indica: «Salida a las ${formatTimeHHMM(startMin)}, duración ${dur} minutos, llegada a las ${formatTimeHHMM(claimedEnd)}».`,
            eu: `Geltokiko panelak dio: «Irteera ${formatTimeHHMM(startMin)}ean, iraupena ${formatBasqueNoun(dur, 'minutu')}, iritsiera ${formatTimeHHMM(claimedEnd)}ean».`,
            ca: `El panell de l’estació indica: «Sortida a les ${formatTimeHHMM(startMin)}, durada ${dur} minuts, arribada a les ${formatTimeHHMM(claimedEnd)}».`,
            gl: `O panel da estación indica: «Saída ás ${formatTimeHHMM(startMin)}, duración ${dur} minutos, chegada ás ${formatTimeHHMM(claimedEnd)}».`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: {
          ladoIzq: realEnd,
          ladoIzqLabel: `${formatTimeHHMM(realEnd)}`,
          ladoDer: claimedEnd,
          ladoDerLabel: `${formatTimeHHMM(claimedEnd)}`,
        },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${formatTimeHHMM(startMin)} + ${dur} min = ${formatTimeHHMM(realEnd)}.`,
        errorAsociado: 'unidades',
      };
      return buildDetectiveChallenge('det_reloj', `det_rel_${startMin}_${dur}_${claimedEnd}`, caso, {
        kind: 'reloj',
        hora: ((Math.floor(startMin / 60) - 1 + 12) % 12) + 1,
        minuto: startMin % 60,
        textoHora: formatTimeHHMM(realEnd),
        etiquetaPista: `${formatTimeHHMM(startMin)} + ${dur} min → ${formatTimeHHMM(claimedEnd)} ?`,
      });
    }
  }
}

function getDetectiveGradeNumber(curso?: string): number {
  const n = Number(String(curso || '').charAt(0));
  return Number.isFinite(n) && n >= 1 && n <= 6 ? n : 4;
}

function makeLowerDetectiveCase(
  mision: DetectiveImposiblesMision,
  salt: number,
  forcePosible?: boolean
): GeneratedChallenge<DetectiveChallengePayload> {
  const locale = getActiveLocale();
  const esPosible = typeof forcePosible === 'boolean' ? forcePosible : (salt + mision.numero) % 2 === 0;
  const archetype = Math.abs(salt + mision.numero) % 4;

  switch (archetype) {
    case 0: {
      // Ticket sencillo de euros enteros (<= 20 €)
      const p1 = randInt(2, 7);
      const p2 = randInt(3, 8);
      const realSum = p1 + p2;
      const claimed = esPosible ? realSum : realSum + pickOne([4, 5, 6]);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${p1} € + ${p2} € = ${realSum} € exactos.`,
                eu: `POSIBLE DA: ${p1} € + ${p2} € = ${realSum} € zehatz.`,
                ca: `És POSSIBLE: ${p1} € + ${p2} € = ${realSum} € exactes.`,
                gl: `É POSIBLE: ${p1} € + ${p2} € = ${realSum} € exactos.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: ${p1} € + ${p2} € son ${realSum} €, nunca ${claimed} €.`,
                eu: `EZINEZKOA DA: ${p1} € + ${p2} € = ${realSum} € dira, ez ${claimed} €.`,
                ca: `És IMPOSSIBLE: ${p1} € + ${p2} € són ${realSum} €, mai ${claimed} €.`,
                gl: `É IMPOSIBLE: ${p1} € + ${p2} € son ${realSum} €, nunca ${claimed} €.`,
              },
              locale
            ),
        [
          esPosible
            ? pickL({ es: 'Es IMPOSIBLE porque falta una moneda.', eu: 'EZINEZKOA DA txanpon bat falta delako.', ca: 'És IMPOSSIBLE perquè falta una moneda.', gl: 'É IMPOSIBLE porque falta unha moeda.' }, locale)
            : pickL({ es: 'Es POSIBLE si cobran dos estuches.', eu: 'POSIBLE DA bi estutxe kobratzen badira.', ca: 'És POSSIBLE si cobren dos estoigs.', gl: 'É POSIBLE se cobren dous estoxos.' }, locale),
          pickL({ es: 'No se pueden sumar euros enteros.', eu: 'Ezin dira euro osoak batu.', ca: 'No es poden sumar euros sencers.', gl: 'Non se poden sumar euros enteiros.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL({ es: 'Cuenta de la Tienda', eu: 'Dendako kontua', ca: 'Compte de la Botiga', gl: 'Conta da Tenda' }, locale),
        tipoCaso: 'factura_ticket',
        textoCaso: pickL(
          {
            es: `En la tienda del barrio, un cuaderno cuesta ${p1} € y un estuche cuesta ${p2} €. El ticket marca un total de ${claimed} €.`,
            eu: `Auzoko dendan koaderno batek ${p1} € balio du eta estutxe batek ${p2} €. Tiketak ${claimed} € markatzen du guztira.`,
            ca: `A la botiga del barri, un quadern costa ${p1} € i un estoig costa ${p2} €. El tiquet marca un total de ${claimed} €.`,
            gl: `Na tenda do barrio, un caderno custa ${p1} € e un estoxo custa ${p2} €. O tícket marca un total de ${claimed} €.`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: { ladoIzq: realSum, ladoIzqLabel: `${p1} + ${p2} €`, ladoDer: claimed, ladoDerLabel: `${claimed} €` },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${p1} € + ${p2} € = ${realSum} €.`,
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_c1_ticket', `det_c1_t_${p1}_${p2}_${claimed}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${p1} € + ${p2} €`,
        valDer: `${realSum} €`,
        etiqueta: `${pickL({ es: 'Ticket', eu: 'Tiketa', ca: 'Tiquet', gl: 'Tícket' }, locale)}: ${claimed} €`,
      });
    }

    case 1: {
      // Reparto de cromos / porciones entero (mitades y conteo sencillo <= 14)
      const total = pickOne([6, 8, 10, 12]);
      const a = randInt(2, total / 2);
      const b = esPosible ? randInt(1, total - a) : total - a + randInt(2, 4);
      const suma = a + b;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${a} + ${b} = ${suma}, que no pasa de los ${total} que había.`,
                eu: `POSIBLE DA: ${a} + ${b} = ${suma}, zeuden ${total} baino gehiago ez da.`,
                ca: `És POSSIBLE: ${a} + ${b} = ${suma}, que no passa dels ${total} que hi havia.`,
                gl: `É POSIBLE: ${a} + ${b} = ${suma}, que non pasa dos ${total} que había.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: ${a} + ${b} = ${suma}, ¡son más de las ${total} onzas que tenía la tableta!`,
                eu: `EZINEZKOA DA: ${a} + ${b} = ${suma}, tabletak zituen ${total} baino gehiago dira!`,
                ca: `És IMPOSSIBLE: ${a} + ${b} = ${suma}, són més de les ${total} preses que tenia la rajola!`,
                gl: `É IMPOSIBLE: ${a} + ${b} = ${suma}, son máis das ${total} onzas que tiña a tableta!`,
              },
              locale
            ),
        [
          esPosible
            ? pickL({ es: 'Es IMPOSIBLE porque sobran piezas.', eu: 'EZINEZKOA DA piezak sobratzen direlako.', ca: 'És IMPOSSIBLE perquè sobren peces.', gl: 'É IMPOSIBLE porque sobran pezas.' }, locale)
            : pickL({ es: 'Es POSIBLE si no contamos la última.', eu: 'POSIBLE DA azkena kontatzen ez badugu.', ca: 'És POSSIBLE si no comptem l’última.', gl: 'É POSIBLE se non contamos a última.' }, locale),
          pickL({ es: 'Falta saber el sabor del chocolate.', eu: 'Txokolatearen zaporea jakitea falta da.', ca: 'Falta saber el gust de la xocolata.', gl: 'Falta saber o sabor do chocolate.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL({ es: 'Tableta de Chocolate', eu: 'Txokolate-tableta', ca: 'Rajola de Xocolata', gl: 'Tableta de Chocolate' }, locale),
        tipoCaso: 'noticia_datos',
        textoCaso: pickL(
          {
            es: `Una sola tableta tiene ${total} onzas. Lucía dice: «Yo comí ${a} onzas y Mateo comió ${b} onzas de esa misma tableta».`,
            eu: `Tableta bakar batek ${total} ontza ditu. Anek dio: «Nik ${a} ontza jan ditut eta Unaik ${b} ontza jan ditu tableta beretik».`,
            ca: `Una sola rajola té ${total} preses. La Laia diu: «Jo en vaig menjar ${a} i en Marc en va menjar ${b} d’aquesta mateixa rajola».`,
            gl: `Unha soa tableta ten ${total} onzas. Uxía di: «Eu comín ${a} onzas e Mateo comiu ${b} onzas desa mesma tableta».`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: { ladoIzq: suma, ladoIzqLabel: `${a} + ${b}`, ladoDer: total, ladoDerLabel: `${total}` },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${a} + ${b} = ${suma} frente a ${total} disponibles.`,
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_c1_reparto', `det_c1_rep_${total}_${a}_${b}`, caso, {
        kind: 'fraccion',
        numerador: Math.min(total, a),
        denominador: total,
        ocultarEtiquetas: true,
        etiqueta: `${a} + ${b} ≤ ${total} ?`,
      });
    }

    case 2: {
      // Reloj sencillo en horas en punto / y media
      const startH = randInt(9, 12);
      const startM = pickOne([0, 30]);
      const startMin = startH * 60 + startM;
      const dur = pickOne([30, 60]);
      const realEnd = startMin + dur;
      const claimedEnd = esPosible ? realEnd : startMin - 30;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: de las ${formatTimeHHMM(startMin)} pasan ${dur} minutos hasta las ${formatTimeHHMM(realEnd)}.`,
                eu: `POSIBLE DA: ${formatTimeHHMM(startMin)}etatik ${dur} minutu pasatzen dira ${formatTimeHHMM(realEnd)} arte.`,
                ca: `És POSSIBLE: de les ${formatTimeHHMM(startMin)} passen ${dur} minuts fins a les ${formatTimeHHMM(realEnd)}.`,
                gl: `É POSIBLE: das ${formatTimeHHMM(startMin)} pasan ${dur} minutos ata as ${formatTimeHHMM(realEnd)}.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: la clase no puede acabar a las ${formatTimeHHMM(claimedEnd)}, antes de empezar (${formatTimeHHMM(startMin)}).`,
                eu: `EZINEZKOA DA: klasea ezin da ${formatTimeHHMM(claimedEnd)}etan amaitu, hasi (${formatTimeHHMM(startMin)}) baino lehen.`,
                ca: `És IMPOSSIBLE: la classe no pot acabar a les ${formatTimeHHMM(claimedEnd)}, abans de començar (${formatTimeHHMM(startMin)}).`,
                gl: `É IMPOSIBLE: a clase non pode rematar ás ${formatTimeHHMM(claimedEnd)}, antes de empezar (${formatTimeHHMM(startMin)}).`,
              },
              locale
            ),
        [
          esPosible
            ? pickL({ es: 'Es IMPOSIBLE porque una hora tiene 100 minutos.', eu: 'EZINEZKOA DA ordu batek 100 minutu dituelako.', ca: 'És IMPOSSIBLE perquè una hora té 100 minuts.', gl: 'É IMPOSIBLE porque unha hora ten 100 minutos.' }, locale)
            : pickL({ es: 'Es POSIBLE si el reloj cuenta hacia atrás.', eu: 'POSIBLE DA erlojuak atzeraka kontatzen badu.', ca: 'És POSSIBLE si el rellotge compta enrere.', gl: 'É POSIBLE se o reloxo conta cara atrás.' }, locale),
          pickL({ es: 'No podemos mirar las agujas.', eu: 'Ezin ditugu orratzak begiratu.', ca: 'No podem mirar les agulles.', gl: 'Non podemos mirar as agullas.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL({ es: 'Horario del Recreo', eu: 'Jolas-orduko ordutegia', ca: 'Horari del Pati', gl: 'Horario do Recreo' }, locale),
        tipoCaso: 'noticia_datos',
        textoCaso: pickL(
          {
            es: `El reloj del aula marca: «El taller empieza a las ${formatTimeHHMM(startMin)}, dura ${dur} minutos y termina a las ${formatTimeHHMM(claimedEnd)}».`,
            eu: `Gelako erlojuak dio: «Tailerra ${formatTimeHHMM(startMin)}etan hasten da, ${dur} minutu irauten du eta ${formatTimeHHMM(claimedEnd)}etan amaitzen da».`,
            ca: `El rellotge de l’aula marca: «El taller comença a les ${formatTimeHHMM(startMin)}, dura ${dur} minuts i acaba a les ${formatTimeHHMM(claimedEnd)}».`,
            gl: `O reloxo da aula marca: «O obradoiro comeza ás ${formatTimeHHMM(startMin)}, dura ${dur} minutos e remata ás ${formatTimeHHMM(claimedEnd)}».`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: { ladoIzq: realEnd, ladoIzqLabel: formatTimeHHMM(realEnd), ladoDer: claimedEnd, ladoDerLabel: formatTimeHHMM(claimedEnd) },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${formatTimeHHMM(startMin)} + ${dur} min = ${formatTimeHHMM(realEnd)}.`,
        errorAsociado: 'unidades',
      };
      return buildDetectiveChallenge('det_c1_reloj', `det_c1_rel_${startMin}_${dur}_${claimedEnd}`, caso, {
        kind: 'reloj',
        hora: ((Math.floor(startMin / 60) - 1 + 12) % 12) + 1,
        minuto: startMin % 60,
        textoHora: formatTimeHHMM(realEnd),
        etiquetaPista: `${formatTimeHHMM(startMin)} + ${dur} min → ${formatTimeHHMM(claimedEnd)} ?`,
      });
    }

    default: {
      // Escala cotidiana sencilla (cm / m / kg sin decimales)
      const scenarios = [
        {
          key: 'goma',
          ok: false,
          val: 4,
          u: 'm',
          titulo: pickL({ es: 'Goma de Borrar Gigante', eu: 'Borragoma erraldoia', ca: 'Goma d’Esborrar Gegant', gl: 'Goma de Borrar Xigante' }, locale),
          texto: pickL(
            {
              es: 'Un cartel dice que una goma de borrar pequeña del estuche mide 4 metros de largo.',
              eu: 'Kartel batek dio estutxeko borragoma txiki batek 4 metro luze dituela.',
              ca: 'Un cartell diu que una goma d’esborrar petita de l’estoig mesura 4 metres de llarg.',
              gl: 'Un cartel di que unha goma de borrar pequena do estoxo mide 4 metros de longo.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Una goma mide unos 4 centímetros (cm), nunca 4 metros (más larga que un coche).',
              eu: 'Borragoma batek 4 zentimetro (cm) inguru neurtzen du, inoiz ez 4 metro.',
              ca: 'Una goma mesura uns 4 centímetres (cm), mai 4 metres (més llarga que un cotxe).',
              gl: 'Unha goma mide uns 4 centímetros (cm), nunca 4 metros (máis longa ca un coche).',
            },
            locale
          ),
        },
        {
          key: 'regla',
          ok: true,
          val: 20,
          u: 'cm',
          titulo: pickL({ es: 'Regla del Estuche', eu: 'Estutxeko erregela', ca: 'Regle de l’Estoig', gl: 'Regra do Estoxo' }, locale),
          texto: pickL(
            {
              es: 'Una etiqueta indica que la regla escolar del estuche mide 20 cm de longitud.',
              eu: 'Etiketa batek dio estutxeko eskolako erregelak 20 cm-ko luzera duela.',
              ca: 'Una etiqueta indica que el regle escolar de l’estoig mesura 20 cm de longitud.',
              gl: 'Unha etiqueta indica que a regra escolar do estoxo mide 20 cm de lonxitude.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Las reglas escolares pequeñas suelen medir exactamente 15 cm o 20 cm.',
              eu: 'Eskolako erregela txikiek 15 cm edo 20 cm neurtzen dute normalean.',
              ca: 'Els regles escolars petits acostumen a mesurar 15 cm o 20 cm.',
              gl: 'As regras escolares pequenas adoitan medir 15 cm ou 20 cm.',
            },
            locale
          ),
        },
        {
          key: 'manzana',
          ok: false,
          val: 50,
          u: 'kg',
          titulo: pickL({ es: 'Manzana Pesadísima', eu: 'Sagar astuna', ca: 'Poma Pesadíssima', gl: 'Mazá Pesadísima' }, locale),
          texto: pickL(
            {
              es: 'En el mercado aseguran que 1 manzana de merienda pesa 50 kg.',
              eu: 'Azokan ziurtatzen dute askariko sagar bakar batek 50 kg pisatzen duela.',
              ca: 'Al mercat asseguren que 1 poma de berenar pesa 50 kg.',
              gl: 'No mercado aseguran que 1 mazá de merenda pesa 50 kg.',
            },
            locale
          ),
          ref: pickL(
            {
              es: '¡50 kg pesa una persona adulta o un saco grande, no 1 sola manzana!',
              eu: '50 kg pertsona heldu batek pisatzen du, ez sagar bakar batek!',
              ca: '50 kg pesa una persona adulta o un sac gran, no 1 sola poma!',
              gl: '50 kg pesa unha persoa adulta ou un saco grande, non 1 soa mazá!',
            },
            locale
          ),
        },
        {
          key: 'mochila_c1',
          ok: true,
          val: 3,
          u: 'kg',
          titulo: pickL({ es: 'Mochila de Clase', eu: 'Klaseko motxila', ca: 'Motxilla de Classe', gl: 'Mochila de Clase' }, locale),
          texto: pickL(
            {
              es: 'La báscula de clase indica que una mochila con dos libros y estuche pesa 3 kg.',
              eu: 'Gelako baskulak dio bi libururekin betetako motxilak 3 kg pisatzen duela.',
              ca: 'La bàscula de classe indica que una motxilla amb dos llibres i estoig pesa 3 kg.',
              gl: 'A báscula de clase indica que unha mochila con dous libros e estoxo pesa 3 kg.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Una mochila ligera de Primaria pesa alrededor de 2 o 3 kg.',
              eu: 'Lehen Hezkuntzako motxila arin batek 2 edo 3 kg inguru pisatzen du.',
              ca: 'Una motxilla lleugera de Primària pesa al voltant de 2 o 3 kg.',
              gl: 'Unha mochila lixeira de Primaria pesa arredor de 2 ou 3 kg.',
            },
            locale
          ),
        },
        {
          key: 'botella_c1',
          ok: true,
          val: 1,
          u: 'L',
          titulo: pickL({ es: 'Botella de Agua', eu: 'Ur-botila', ca: 'Ampolla d’Aigua', gl: 'Botella de Auga' }, locale),
          texto: pickL(
            {
              es: 'La botella reutilizable para la excursión del cole tiene capacidad para 1 litro de agua.',
              eu: 'Eskolako txangorako botilak litro 1eko edukiera du.',
              ca: 'L’ampolla reutilitzable per a l’excursió de l’escola té capacitat per a 1 litre d’aigua.',
              gl: 'A botella reutilizable para a excursión do colexio ten capacidade para 1 litro de auga.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Una botella grande de excursión suele ser de 1 litro exacto.',
              eu: 'Txangorako botila handi bat litro 1ekoa izan ohi da.',
              ca: 'Una ampolla gran d’excursió acostuma a ser d’1 litre exacte.',
              gl: 'Unha botella grande de excursión adoita ser de 1 litro exacto.',
            },
            locale
          ),
        },
        {
          key: 'lapiz_c1',
          ok: false,
          val: 9,
          u: 'm',
          titulo: pickL({ es: 'Lápiz Gigante', eu: 'Arkatz erraldoia', ca: 'Llapis Gegant', gl: 'Lapis Xigante' }, locale),
          texto: pickL(
            {
              es: 'Un letrero asegura que el lápiz rojo del estuche mide 9 metros de largo.',
              eu: 'Kartel batek dio estutxeko arkatz gorriak 9 metro luze dituela.',
              ca: 'Un rètol assegura que el llapis vermell de l’estoig mesura 9 metres de llarg.',
              gl: 'Un letreiro asegura que o lapis vermello do estoxo mide 9 metros de longo.',
            },
            locale
          ),
          ref: pickL(
            {
              es: 'Un lápiz cabe en la mano (unos 15 cm), ¡9 metros es más largo que un autobús!',
              eu: 'Arkatz bat eskuan sartzen da (15 cm inguru), 9 metro autobus bat baino luzeagoa da!',
              ca: 'Un llapis cap a la mà (uns 15 cm), 9 metres és més llarg que un autobús!',
              gl: 'Un lapis cabe na man (uns 15 cm), 9 metros é máis longo ca un autobús!',
            },
            locale
          ),
        },
      ];
      const matchingPool = scenarios.filter((s) => s.ok === esPosible);
      const sc = matchingPool[Math.abs(salt + mision.numero) % matchingPool.length] || scenarios[0];
      const posPrefix = pickL({ es: 'Es POSIBLE', eu: 'POSIBLE DA', ca: 'És POSSIBLE', gl: 'É POSIBLE' }, locale);
      const impPrefix = pickL({ es: 'Es IMPOSIBLE', eu: 'EZINEZKOA DA', ca: 'És IMPOSSIBLE', gl: 'É IMPOSIBLE' }, locale);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        sc.ok ? `${posPrefix}: ${sc.ref}` : `${impPrefix}: ${sc.ref}`,
        [
          sc.ok
            ? pickL({ es: 'Es IMPOSIBLE por el tamaño.', eu: 'EZINEZKOA DA tamainagatik.', ca: 'És IMPOSSIBLE per la mida.', gl: 'É IMPOSIBLE polo tamaño.' }, locale)
            : pickL({ es: 'Es POSIBLE si cabe en la mano.', eu: 'POSIBLE DA eskuan sartzen bada.', ca: 'És POSSIBLE si cap a la mà.', gl: 'É POSIBLE se cabe na man.' }, locale),
          pickL({ es: 'Falta saber de qué color es.', eu: 'Zein koloretakoa den jakitea falta da.', ca: 'Falta saber de quin color és.', gl: 'Falta saber de que cor é.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: sc.titulo,
        tipoCaso: 'noticia_datos',
        textoCaso: sc.texto,
        herramientaRecomendada: 'comprobador_magnitudes',
        datosParaHerramienta: { valorOriginal: sc.val, unidadOriginal: sc.u, referenciaReal: sc.ref },
        esPosible: sc.ok,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: sc.ref,
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_c1_mag', `det_c1_mag_${sc.key}_${salt % 4}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${sc.val} ${sc.u}`,
        valDer: sc.ok ? 'Coherente' : 'Absurdo',
        etiqueta: sc.titulo,
      });
    }
  }
}

function makeUpperDetectiveCase(
  mision: DetectiveImposiblesMision,
  salt: number,
  forcePosible?: boolean
): GeneratedChallenge<DetectiveChallengePayload> {
  const locale = getActiveLocale();
  const esPosible = typeof forcePosible === 'boolean' ? forcePosible : (salt + mision.numero) % 2 === 0;
  const archetype = Math.abs(salt + mision.numero) % 4;

  switch (archetype) {
    case 0: {
      // Porcentajes y descuentos reales vs erróneos
      const basePrecio = pickOne([40, 60, 80, 120]);
      const pct = pickOne([10, 20, 25]);
      const descuento = Math.round((basePrecio * pct) / 100);
      const realFinal = basePrecio - descuento;
      const claimed = esPosible ? realFinal : basePrecio - pct; // Trampa típica: restar el % directamente como €
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: el ${pct}% de ${basePrecio} € son ${descuento} €, así que ${basePrecio} − ${descuento} = ${realFinal} €.`,
                eu: `POSIBLE DA: ${basePrecio} €-ren %${pct} ${descuento} € dira; beraz, ${basePrecio} − ${descuento} = ${realFinal} €.`,
                ca: `És POSSIBLE: el ${pct}% de ${basePrecio} € són ${descuento} €, així que ${basePrecio} − ${descuento} = ${realFinal} €.`,
                gl: `É POSIBLE: o ${pct}% de ${basePrecio} € son ${descuento} €, así que ${basePrecio} − ${descuento} = ${realFinal} €.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: el ${pct}% de ${basePrecio} € son ${descuento} € (precio final ${realFinal} €). Restaron ${pct} € directamente en vez de calcular el porcentaje.`,
                eu: `EZINEZKOA DA: ${basePrecio} €-ren %${pct} ${descuento} € dira (azken prezioa ${realFinal} €). Zuzenean ${pct} € kendu dute ehunekoa kalkulatu beharrean.`,
                ca: `És IMPOSSIBLE: el ${pct}% de ${basePrecio} € són ${descuento} € (preu final ${realFinal} €). Van restar ${pct} € directament en lloc de calcular el percentatge.`,
                gl: `É IMPOSIBLE: o ${pct}% de ${basePrecio} € son ${descuento} € (prezo final ${realFinal} €). Restaron ${pct} € directamente en vez de calcular a porcentaxe.`,
              },
              locale
            ),
        [
          esPosible
            ? pickL({ es: `Es IMPOSIBLE porque el ${pct}% siempre vale ${pct} €.`, eu: `EZINEZKOA DA %${pct} beti ${pct} € direlako.`, ca: `És IMPOSSIBLE perquè el ${pct}% sempre val ${pct} €.`, gl: `É IMPOSIBLE porque o ${pct}% sempre vale ${pct} €.` }, locale)
            : pickL({ es: 'Es POSIBLE porque descuento significa restar esa cifra.', eu: 'POSIBLE DA deskontuak kopuru hori kentzea esan nahi duelako.', ca: 'És POSSIBLE perquè descompte vol dir restar aquesta xifra.', gl: 'É POSIBLE porque desconto significa restar esa cifra.' }, locale),
          pickL({ es: 'Falta sumar el IVA.', eu: 'BEZa gehitzea falta da.', ca: 'Falta sumar l’IVA.', gl: 'Falta sumar o IVE.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL({ es: `Auditoría de Oferta (${pct}%)`, eu: `Eskaintzaren ikuskapena (%${pct})`, ca: `Auditoria d’Oferta (${pct}%)`, gl: `Auditoría de Oferta (${pct}%)` }, locale),
        tipoCaso: 'factura_ticket',
        textoCaso: pickL(
          {
            es: `Un catálogo anuncia: «Artículo de ${basePrecio} € con un ${pct}% de descuento. Precio rebajado: ${claimed} €».`,
            eu: `Katalogo batek iragartzen du: «${basePrecio} €-ko artikulua %${pct}eko deskontuarekin. Prezio beheratua: ${claimed} €».`,
            ca: `Un catàleg anuncia: «Article de ${basePrecio} € amb un ${pct}% de descompte. Preu rebaixat: ${claimed} €».`,
            gl: `Un catálogo anuncia: «Artigo de ${basePrecio} € cun ${pct}% de desconto. Prezo rebaixado: ${claimed} €».`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: { ladoIzq: realFinal, ladoIzqLabel: `${basePrecio} − ${pct}%`, ladoDer: claimed, ladoDerLabel: `${claimed} €` },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${pct}% de ${basePrecio} = ${descuento} € → ${basePrecio} − ${descuento} = ${realFinal} €.`,
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_c3_pct', `det_c3_pct_${basePrecio}_${pct}_${claimed}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${basePrecio} € − ${pct}%`,
        valDer: `${realFinal} €`,
        etiqueta: `${claimed} € ?`,
      });
    }

    case 1: {
      // Desigualdad triangular imposible vs triángulo válido
      const a = randInt(4, 7);
      const b = randInt(5, 8);
      const c = esPosible ? a + b - randInt(2, 4) : a + b + randInt(2, 4);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${a} + ${b} = ${a + b} cm, que es mayor que el lado largo (${c} cm); los tres lados cierran el triángulo.`,
                eu: `POSIBLE DA: ${a} + ${b} = ${a + b} cm, alde luzeena (${c} cm) baino handiagoa da; triangelua ixten da.`,
                ca: `És POSSIBLE: ${a} + ${b} = ${a + b} cm, que és més gran que el costat llarg (${c} cm); tanca el triangle.`,
                gl: `É POSIBLE: ${a} + ${b} = ${a + b} cm, que é maior ca o lado longo (${c} cm); pecha o triángulo.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: ${a} cm + ${b} cm = ${a + b} cm, más corto que ${c} cm. ¡Los extremos nunca llegan a tocarse!`,
                eu: `EZINEZKOA DA: ${a} cm + ${b} cm = ${a + b} cm, ${c} cm baino laburragoa. Muturrak ez dira elkartzen!`,
                ca: `És IMPOSSIBLE: ${a} cm + ${b} cm = ${a + b} cm, més curt que ${c} cm. Els extrems mai no arriben a tocar-se!`,
                gl: `É IMPOSIBLE: ${a} cm + ${b} cm = ${a + b} cm, máis curto ca ${c} cm. Os extremos nunca chegan a tocarse!`,
              },
              locale
            ),
        [
          esPosible
            ? pickL({ es: 'Es IMPOSIBLE porque los 3 lados son distintos.', eu: 'EZINEZKOA DA 3 aldeak desberdinak direlako.', ca: 'És IMPOSSIBLE perquè els 3 costats són diferents.', gl: 'É IMPOSIBLE porque os 3 lados son distintos.' }, locale)
            : pickL({ es: 'Es POSIBLE si inclinamos más las varillas.', eu: 'POSIBLE DA hagaxkak gehiago okertzen baditugu.', ca: 'És POSSIBLE si inclinem més les varetes.', gl: 'É POSIBLE se inclinamos máis as variñas.' }, locale),
          pickL({ es: 'Solo hacen falta dos lados.', eu: 'Bi alde bakarrik behar dira.', ca: 'Només calen dos costats.', gl: 'Só fan falta dous lados.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL({ es: 'Construcción de Triángulo', eu: 'Triangelu-eraikuntza', ca: 'Construcció de Triangle', gl: 'Construción de Triángulo' }, locale),
        tipoCaso: 'problema_resuelto',
        textoCaso: pickL(
          {
            es: `Un diseñador asegura haber unido tres varillas rectas de ${a} cm, ${b} cm y ${c} cm para formar un triángulo cerrado.`,
            eu: `Diseinatzaile batek dio ${a} cm, ${b} cm eta ${c} cm-ko hiru hagaxka zuzen lotu dituela triangelu itxi bat osatzeko.`,
            ca: `Un dissenyador assegura haver unit tres varetes rectes de ${a} cm, ${b} cm i ${c} cm per formar un triangle tancat.`,
            gl: `Un deseñador asegura ter unido tres variñas rectas de ${a} cm, ${b} cm e ${c} cm para formar un triángulo pechado.`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: { ladoIzq: a + b, ladoIzqLabel: `${a} + ${b} cm`, ladoDer: c, ladoDerLabel: `Lado ${c} cm` },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `Desigualdad triangular: ${a} + ${b} = ${a + b} cm frente al lado mayor (${c} cm).`,
        errorAsociado: 'unidades',
      };
      return buildDetectiveChallenge('det_c3_triangulo', `det_c3_tri_${a}_${b}_${c}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${a} cm + ${b} cm`,
        valDer: `${a + b} cm`,
        etiqueta: `> ${c} cm ?`,
      });
    }

    case 2: {
      // Encuesta de porcentajes que suma > 100% vs <= 100%
      const pA = pickOne([45, 55, 60]);
      const pB = esPosible ? pickOne([25, 35]) : pickOne([50, 60]);
      const sumPct = pA + pB;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${pA}% + ${pB}% = ${sumPct}%, dentro del 100% del alumnado encuestado.`,
                eu: `POSIBLE DA: %${pA} + %${pB} = %${sumPct}, inkestatutako ikasleen %100en barruan.`,
                ca: `És POSSIBLE: ${pA}% + ${pB}% = ${sumPct}%, dins del 100% de l’alumnat enquestat.`,
                gl: `É POSIBLE: ${pA}% + ${pB}% = ${sumPct}%, dentro do 100% do alumnado enquisado.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: ${pA}% + ${pB}% = ${sumPct}%, supera el 100% total cuando cada alumno solo elige 1 opción.`,
                eu: `EZINEZKOA DA: %${pA} + %${pB} = %${sumPct}, %100a gainditzen du ikasle bakoitzak aukera bakarra badu.`,
                ca: `És IMPOSSIBLE: ${pA}% + ${pB}% = ${sumPct}%, supera el 100% total quan cada alumne només tria 1 opció.`,
                gl: `É IMPOSIBLE: ${pA}% + ${pB}% = ${sumPct}%, supera o 100% total cando cada alumno só escolle 1 opción.`,
              },
              locale
            ),
        [
          esPosible
            ? pickL({ es: 'Es IMPOSIBLE porque tiene que sumar 200%.', eu: 'EZINEZKOA DA %200 batu behar duelako.', ca: 'És IMPOSSIBLE perquè ha de sumar 200%.', gl: 'É IMPOSIBLE porque ten que sumar 200%.' }, locale)
            : pickL({ es: 'Es POSIBLE si el grupo es muy grande.', eu: 'POSIBLE DA taldea oso handia bada.', ca: 'És POSSIBLE si el grup és molt gran.', gl: 'É POSIBLE se o grupo é moi grande.' }, locale),
          pickL({ es: 'Falta saber el día de la encuesta.', eu: 'Inkestaren eguna jakitea falta da.', ca: 'Falta saber el dia de l’enquesta.', gl: 'Falta saber o día da enquisa.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL({ es: 'Gráfico de Encuesta', eu: 'Inkestaren grafikoa', ca: 'Gràfic d’Enquesta', gl: 'Gráfico de Enquisa' }, locale),
        tipoCaso: 'noticia_datos',
        textoCaso: pickL(
          {
            es: `Una noticia sobre una votación única (1 voto por persona) publica: «El ${pA}% eligió baloncesto y el ${pB}% eligió natación».`,
            eu: `Bozketa bakar bati buruzko albiste batek dio (ikasle bakoitzak bozka 1): «%${pA}k saskibaloia aukeratu du eta %${pB}k igeriketa».`,
            ca: `Una notícia sobre una votació única (1 vot per persona) publica: «El ${pA}% va triar bàsquet i el ${pB}% va triar natació».`,
            gl: `Unha nova sobre unha votación única (1 voto por persoa) publica: «O ${pA}% elixiu baloncesto e o ${pB}% elixiu natación».`,
          },
          locale
        ),
        herramientaRecomendada: 'balanza_logica',
        datosParaHerramienta: { ladoIzq: sumPct, ladoIzqLabel: `${pA}% + ${pB}%`, ladoDer: 100, ladoDerLabel: '100% total' },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${pA}% + ${pB}% = ${sumPct}% (el límite excluyente es 100%).`,
        errorAsociado: 'estimacion',
      };
      return buildDetectiveChallenge('det_c3_encuesta', `det_c3_enc_${pA}_${pB}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${pA}% + ${pB}%`,
        valDer: `${sumPct}%`,
        etiqueta: '≤ 100% ?',
      });
    }

    default: {
      // Conversión métrica decimal (km <-> m o L <-> mL)
      const isKm = salt % 2 === 0;
      const val = pickOne([1.25, 2.4, 3.75]);
      const origU = isKm ? 'km' : 'L';
      const destU = isKm ? 'm' : 'mL';
      const realConv = Math.round(val * 1000);
      const claimedConv = esPosible ? realConv : Math.round(val * 100);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        esPosible
          ? pickL(
              {
                es: `Es POSIBLE: ${formatEsDecimal(val, 2)} ${origU} × 1.000 = ${formatEsNumber(realConv)} ${destU}.`,
                eu: `POSIBLE DA: ${formatEsDecimal(val, 2)} ${origU} × 1.000 = ${formatEsNumber(realConv)} ${destU}.`,
                ca: `És POSSIBLE: ${formatEsDecimal(val, 2)} ${origU} × 1.000 = ${formatEsNumber(realConv)} ${destU}.`,
                gl: `É POSIBLE: ${formatEsDecimal(val, 2)} ${origU} × 1.000 = ${formatEsNumber(realConv)} ${destU}.`,
              },
              locale
            )
          : pickL(
              {
                es: `Es IMPOSIBLE: multiplicar por 1.000 da ${formatEsNumber(realConv)} ${destU}, no ${formatEsNumber(claimedConv)} ${destU}.`,
                eu: `EZINEZKOA DA: 1.000z biderkatzeak ${formatEsNumber(realConv)} ${destU} ematen du, ez ${formatEsNumber(claimedConv)} ${destU}.`,
                ca: `És IMPOSSIBLE: multiplicar per 1.000 dona ${formatEsNumber(realConv)} ${destU}, no ${formatEsNumber(claimedConv)} ${destU}.`,
                gl: `É IMPOSIBLE: multiplicar por 1.000 dá ${formatEsNumber(realConv)} ${destU}, non ${formatEsNumber(claimedConv)} ${destU}.`,
              },
              locale
            ),
        [
          esPosible
            ? pickL({ es: `Es IMPOSIBLE porque la coma corre 2 lugares.`, eu: `EZINEZKOA DA koma 2 leku mugitzen delako.`, ca: `És IMPOSSIBLE perquè la coma corre 2 llocs.`, gl: `É IMPOSIBLE porque a coma corre 2 lugares.` }, locale)
            : pickL({ es: 'Es POSIBLE porque se mueve la coma solo 2 posiciones.', eu: 'POSIBLE DA koma 2 posizio bakarrik mugitzen delako.', ca: 'És POSSIBLE perquè es mou la coma només 2 posicions.', gl: 'É POSIBLE porque se move a coma só 2 posicións.' }, locale),
          pickL({ es: 'No se pueden usar decimales en medidas.', eu: 'Ezin dira hamartarrak neurrietan erabili.', ca: 'No es poden fer servir decimals en mesures.', gl: 'Non se poden usar decimais en medidas.' }, locale),
        ],
        3
      );
      const caso: DetectiveImposiblesMision = {
        ...mision,
        titulo: pickL({ es: `Conversión Decimal (${origU} → ${destU})`, eu: `Bihurketa hamartarra (${origU} → ${destU})`, ca: `Conversió Decimal (${origU} → ${destU})`, gl: `Conversión Decimal (${origU} → ${destU})` }, locale),
        tipoCaso: 'afirmacion_medida',
        textoCaso: pickL(
          {
            es: `Una ficha técnica registra: «${formatEsDecimal(val, 2)} ${origU} equivalen exactamente a ${formatEsNumber(claimedConv)} ${destU}».`,
            eu: `Fitxa tekniko batek dio: «${formatEsDecimal(val, 2)} ${origU} zehazki ${formatEsNumber(claimedConv)} ${destU} dira».`,
            ca: `Una fitxa tècnica registra: «${formatEsDecimal(val, 2)} ${origU} equivalen exactament a ${formatEsNumber(claimedConv)} ${destU}».`,
            gl: `Unha ficha técnica rexistra: «${formatEsDecimal(val, 2)} ${origU} equivalen exactamente a ${formatEsNumber(claimedConv)} ${destU}».`,
          },
          locale
        ),
        herramientaRecomendada: 'conversor_unidades',
        datosParaHerramienta: { valorOriginal: val, unidadOriginal: origU, unidadDestino: destU, referenciaReal: `${formatEsDecimal(val, 2)} ${origU} = ${formatEsNumber(realConv)} ${destU}` },
        esPosible,
        justificacionOpciones: opciones,
        justificacionCorrectaIndex: correctaIndex,
        explicacionExperta: `${formatEsDecimal(val, 2)} ${origU} × 1.000 = ${formatEsNumber(realConv)} ${destU}.`,
        errorAsociado: 'unidades',
      };
      return buildDetectiveChallenge('det_c3_dec', `det_c3_dec_${origU}_${val}_${claimedConv}`, caso, {
        kind: 'medida_equivalencia',
        valIzq: `${formatEsDecimal(val, 2)} ${origU}`,
        valDer: `${formatEsNumber(realConv)} ${destU}`,
        etiqueta: `${formatEsNumber(claimedConv)} ${destU} ? (× 1.000)`,
      });
    }
  }
}

function makeDetectiveLevelVariant(
  mision: DetectiveImposiblesMision,
  salt: number,
  level: ScaffoldingLevel,
  forcePosible?: boolean
): GeneratedChallenge<DetectiveChallengePayload> {
  const grade = getDetectiveGradeNumber(mision.curso);
  if (grade <= 2) {
    return { ...makeLowerDetectiveCase(mision, salt, forcePosible), scaffoldingLevel: level };
  }
  if (grade >= 5 && level === 3) {
    return { ...makeUpperDetectiveCase(mision, salt, forcePosible), scaffoldingLevel: 3 };
  }

  const locale = getActiveLocale();
  if (level === 1) {
    const esPosible = typeof forcePosible === 'boolean' ? forcePosible : salt % 2 === 0;
    const p1 = randInt(2, 6);
    const p2 = randInt(3, 7);
    const realSum = p1 + p2;
    const claimed = esPosible ? realSum : realSum + pickOne([5, 6]);
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      esPosible
        ? pickL(
            {
              es: `Es POSIBLE: ${p1} € + ${p2} € = ${realSum} € exactos.`,
              eu: `POSIBLE DA: ${p1} € + ${p2} € = ${realSum} € zehatz.`,
              ca: `És POSSIBLE: ${p1} € + ${p2} € = ${realSum} € exactes.`,
              gl: `É POSIBLE: ${p1} € + ${p2} € = ${realSum} € exactos.`,
            },
            locale
          )
        : pickL(
            {
              es: `Es IMPOSIBLE: ${p1} € + ${p2} € son ${realSum} €, nunca ${claimed} €.`,
              eu: `EZINEZKOA DA: ${p1} € + ${p2} € = ${realSum} € dira, ez ${claimed} €.`,
              ca: `És IMPOSSIBLE: ${p1} € + ${p2} € són ${realSum} €, mai ${claimed} €.`,
              gl: `É IMPOSIBLE: ${p1} € + ${p2} € son ${realSum} €, nunca ${claimed} €.`,
            },
            locale
          ),
      [
        esPosible
          ? pickL({ es: 'Es IMPOSIBLE porque falta dinero.', eu: 'EZINEZKOA DA dirua falta delako.', ca: 'És IMPOSSIBLE perquè falten diners.', gl: 'É IMPOSIBLE porque faltan cartos.' }, locale)
          : pickL({ es: 'Es POSIBLE si se cobra el doble.', eu: 'POSIBLE DA bikoitza kobratzen bada.', ca: 'És POSSIBLE si es cobra el doble.', gl: 'É POSIBLE se se cobra o dobre.' }, locale),
        pickL({ es: 'No se pueden sumar euros.', eu: 'Ezin dira euroak batu.', ca: 'No es poden sumar euros.', gl: 'Non se poden sumar euros.' }, locale),
      ],
      3
    );
    const caso: DetectiveImposiblesMision = {
      ...mision,
      titulo: pickL(
        {
          es: 'Recibo Sencillo',
          eu: 'Ordainagiri erraza',
          ca: 'Rebut Senzill',
          gl: 'Recibo Sinxelo',
        },
        locale
      ),
      tipoCaso: 'factura_ticket',
      textoCaso: pickL(
        {
          es: `Un recibo sencillo marca: 1 cuaderno de ${p1} € y 1 estuche de ${p2} €. Total indicado: ${claimed} €.`,
          eu: `Ordainagiri erraz batek dio: ${p1} €-ko koaderno bat eta ${p2} €-ko estutxe bat. Adierazitako guztira: ${claimed} €.`,
          ca: `Un rebut senzill marca: 1 quadern de ${p1} € i 1 estoig de ${p2} €. Total indicat: ${claimed} €.`,
          gl: `Un recibo sinxelo marca: 1 caderno de ${p1} € e 1 estoxo de ${p2} €. Total indicado: ${claimed} €.`,
        },
        locale
      ),
      herramientaRecomendada: 'balanza_logica',
      datosParaHerramienta: {
        ladoIzq: realSum,
        ladoIzqLabel: `${p1} + ${p2} €`,
        ladoDer: claimed,
        ladoDerLabel: pickL({ es: 'Total recibo', eu: 'Ordainagiria guztira', ca: 'Total rebut', gl: 'Total recibo' }, locale),
      },
      esPosible,
      justificacionOpciones: opciones,
      justificacionCorrectaIndex: correctaIndex,
      explicacionExperta: `${p1} + ${p2} = ${realSum} €.`,
      errorAsociado: 'estimacion',
    };
    return buildDetectiveChallenge('l1_det_ticket', `l1_det_${p1}_${p2}_${claimed}`, caso, {
      kind: 'medida_equivalencia',
      valIzq: `${p1} € + ${p2} €`,
      valDer: `${realSum} €`,
      etiqueta: `${claimed} € ?`,
    }, 1);
  }

  // Nivel 3: Trampas sutiles de conversión decimal
  const esPosible = typeof forcePosible === 'boolean' ? forcePosible : salt % 2 === 0;
  const litros = pickOne([1.5, 2.5, 3.5]);
  const realMl = Math.round(litros * 1000);
  const claimedMl = esPosible ? realMl : Math.round(litros * 100);
  const { opciones, correctaIndex } = buildUniqueStringOptions(
    esPosible
      ? pickL(
          {
            es: `Es POSIBLE: ${formatEsDecimal(litros, 1)} L × 1.000 = ${formatEsNumber(realMl)} mL.`,
            eu: `POSIBLE DA: ${formatEsDecimal(litros, 1)} L × 1.000 = ${formatEsNumber(realMl)} mL.`,
            ca: `És POSSIBLE: ${formatEsDecimal(litros, 1)} L × 1.000 = ${formatEsNumber(realMl)} mL.`,
            gl: `É POSIBLE: ${formatEsDecimal(litros, 1)} L × 1.000 = ${formatEsNumber(realMl)} mL.`,
          },
          locale
        )
      : pickL(
          {
            es: `Es IMPOSIBLE: ${formatEsDecimal(litros, 1)} L son ${formatEsNumber(realMl)} mL, no ${claimedMl} mL (multiplicaron solo por 100).`,
            eu: `EZINEZKOA DA: ${formatEsDecimal(litros, 1)} L = ${formatEsNumber(realMl)} mL dira, ez ${claimedMl} mL (100ez bakarrik biderkatu dute).`,
            ca: `És IMPOSSIBLE: ${formatEsDecimal(litros, 1)} L són ${formatEsNumber(realMl)} mL, no ${claimedMl} mL (van multiplicar només per 100).`,
            gl: `É IMPOSIBLE: ${formatEsDecimal(litros, 1)} L son ${formatEsNumber(realMl)} mL, non ${claimedMl} mL (multiplicaron só por 100).`,
          },
          locale
        ),
    [
      esPosible
        ? pickL({ es: 'Es IMPOSIBLE porque 1 L tiene 100 mL.', eu: 'EZINEZKOA DA 1 L-k 100 mL dituelako.', ca: 'És IMPOSSIBLE perquè 1 L té 100 mL.', gl: 'É IMPOSIBLE porque 1 L ten 100 mL.' }, locale)
        : pickL({ es: 'Es POSIBLE porque la coma decimal quita un cero.', eu: 'POSIBLE DA koma hamartarrak zero bat kentzen duelako.', ca: 'És POSSIBLE perquè la coma decimal treu un zero.', gl: 'É POSIBLE porque a coma decimal quita un cero.' }, locale),
      pickL({ es: 'No se puede expresar en mililitros.', eu: 'Ezin da mililitrotan adierazi.', ca: 'No es pot expressar en mil·lilitres.', gl: 'Non se pode expresar en mililitros.' }, locale),
    ],
    3
  );
  const caso: DetectiveImposiblesMision = {
    ...mision,
    titulo: pickL(
      {
        es: `Etiqueta del Depósito (${formatEsDecimal(litros, 1)} L)`,
        eu: `Deposituaren etiketa (${formatEsDecimal(litros, 1)} L)`,
        ca: `Etiqueta del Dipòsit (${formatEsDecimal(litros, 1)} L)`,
        gl: `Etiqueta do Depósito (${formatEsDecimal(litros, 1)} L)`,
      },
      locale
    ),
    tipoCaso: 'afirmacion_medida',
    textoCaso: pickL(
      {
        es: `Una etiqueta técnica asegura: «Este depósito de ${formatEsDecimal(litros, 1)} litros contiene exactamente ${formatEsNumber(claimedMl)} mililitros».`,
        eu: `Etiketa tekniko batek dio: «${formatEsDecimal(litros, 1)} litroko depositu honek zehazki ${formatEsNumber(claimedMl)} mililitro ditu».`,
        ca: `Una etiqueta tècnica assegura: «Aquest dipòsit de ${formatEsDecimal(litros, 1)} litres conté exactament ${formatEsNumber(claimedMl)} mil·lilitres».`,
        gl: `Unha etiqueta técnica asegura: «Este depósito de ${formatEsDecimal(litros, 1)} litros contén exactamente ${formatEsNumber(claimedMl)} mililitros».`,
      },
      locale
    ),
    herramientaRecomendada: 'conversor_unidades',
    datosParaHerramienta: {
      valorOriginal: litros,
      unidadOriginal: 'L',
      unidadDestino: 'mL',
      referenciaReal: `${formatEsDecimal(litros, 1)} L = ${formatEsNumber(realMl)} mL`,
    },
    esPosible,
    justificacionOpciones: opciones,
    justificacionCorrectaIndex: correctaIndex,
    explicacionExperta: `${formatEsDecimal(litros, 1)} L × 1.000 = ${formatEsNumber(realMl)} mL.`,
    errorAsociado: 'unidades',
  };
  return buildDetectiveChallenge('l3_det_dec', `l3_det_${litros}_${claimedMl}`, caso, {
    kind: 'medida_equivalencia',
    valIzq: `${formatEsDecimal(litros, 1)} L`,
    valDer: `${formatEsNumber(realMl)} mL`,
    etiqueta: `${formatEsNumber(claimedMl)} mL ? (× 1.000)`,
  }, 3);
}

function makeDetectiveByGrade(
  mision: DetectiveImposiblesMision,
  salt: number,
  forcePosible?: boolean
): GeneratedChallenge<DetectiveChallengePayload> {
  const grade = getDetectiveGradeNumber(mision.curso);
  if (grade <= 2) return makeLowerDetectiveCase(mision, salt, forcePosible);
  if (grade >= 5) return makeUpperDetectiveCase(mision, salt, forcePosible);
  return makeGrade4DetectiveCase(mision, salt, forcePosible);
}

export function createDetectiveChallengeGenerator(
  mision: DetectiveImposiblesMision
): ChallengeGenerator<DetectiveChallengePayload> {
  const makeUnique = (
    salt: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2,
    forcePosible?: boolean
  ): GeneratedChallenge<DetectiveChallengePayload> => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const ch =
        level !== 2
          ? makeDetectiveLevelVariant(mision, salt + attempt, level, forcePosible)
          : { ...makeDetectiveByGrade(mision, salt + attempt, forcePosible), scaffoldingLevel: 2 as ScaffoldingLevel };
      if (!used.has(ch.signature)) return ch;
    }
    const fallback =
      level !== 2
        ? makeDetectiveLevelVariant(mision, randInt(100, 999), level, forcePosible)
        : makeDetectiveByGrade(mision, randInt(100, 999), forcePosible);
    return { ...fallback, signature: `${fallback.signature}_${nextInstanceId('u')}`, scaffoldingLevel: level };
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<DetectiveChallengePayload>[] = [];
      const half = Math.floor(options.count / 2);
      const posSchedule: boolean[] = Array.from({ length: options.count }, (_, idx) => idx < half);
      let s = Math.abs((mision.numero || 1) * 73 + (options.seedOffset || 0) * 19 + 11);
      for (let i = posSchedule.length - 1; i > 0; i -= 1) {
        s = (s * 1664525 + 1013904223) >>> 0;
        const j = s % (i + 1);
        const tmp = posSchedule[i];
        posSchedule[i] = posSchedule[j];
        posSchedule[j] = tmp;
      }
      for (let i = 0; i < options.count; i += 1) {
        if (i === 0 && mision.overlayPatch) {
          const patch = mision.overlayPatch;
          const opts =
            patch.options && patch.options.length >= 2
              ? [...patch.options]
              : [...mision.justificacionOpciones];
          const cIdx =
            typeof patch.correctIndex === 'number' &&
            patch.correctIndex >= 0 &&
            patch.correctIndex < opts.length
              ? patch.correctIndex
              : mision.justificacionCorrectaIndex;
          const patchedCaso: DetectiveImposiblesMision = {
            ...mision,
            titulo: patch.title || mision.titulo,
            textoCaso: patch.prompt || mision.textoCaso,
            justificacionOpciones: opts,
            justificacionCorrectaIndex: cIdx,
            explicacionExperta: patch.explanation || mision.explicacionExperta,
          };
          const patched = buildDetectiveChallenge(
            'det_teacher_overlay',
            `det_overlay_${mision.id}_0`,
            patchedCaso,
            {
              kind: 'flash_patron',
              resumen: patchedCaso.explicacionExperta,
              pista: patch.hint || undefined,
            },
            level
          );
          used.add(patched.signature);
          out.push(patched);
          continue;
        }
        const ch = makeUnique(i + (options.seedOffset || 0), used, level, posSchedule[i]);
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
