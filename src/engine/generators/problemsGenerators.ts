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
          etiquetas: { total: '50,00 €', parteA: `${formatEsDecimal(suma, 2)} €`, parteB: `${formatEsDecimal(vuelta, 2)} €` },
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
          { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: { total: `${butacas}`, parteA: `${porFila} / fila` } }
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
        { kind: 'reloj', hora: ((Math.floor(endTotal / 60) - 1 + 12) % 12) + 1, minuto: endTotal % 60, textoHora: ans }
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
        { kind: 'medida_equivalencia', valIzq: `${formatEsNumber(totalG)} g`, valDer: `${formatEsDecimal(totalG / 1000, 2)} kg`, etiqueta: 'g → kg' }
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
        { kind: 'medida_equivalencia', valIzq: `${formatEsNumber(totM)} m`, valDer: `${formatEsDecimal(totM / 1000, 1)} km`, etiqueta: 'm → km' }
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
        { kind: 'geometria_grid', base: largo, altura: ancho, unidad: 'm' }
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
        { kind: 'fraccion', numerador: num, denominador: den }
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
        { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: { total: `${total}`, parteA: `${cajas} × ${porCaja} (+${sobran})` } }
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
        { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: { parteA: `${manzanos}`, parteB: `${mitad}`, total: '÷ 2' } }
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
        { kind: 'medida_equivalencia', valIzq: `${litros} L (${litros * 1000} mL)`, valDer: `${vasos} × 250 mL`, etiqueta: '1/4 L' }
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
  const cajas = randInt(4, 7);
  const porCaja = randInt(6, 12);
  const sueltos = randInt(3, 9);
  const total = cajas * porCaja + sueltos;
  const sala = randInt(2, 8);
  const fmtBotes = (v: number) =>
    pickL({ es: `${v} botes`, eu: `${formatBasqueNoun(v, 'pote')}`, ca: `${v} pots`, gl: `${v} botes` }, locale);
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
    { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: { total: `${total} (${cajas * porCaja} + ${sueltos})`, parteA: `${porCaja} / box` } },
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
            { kind: 'flash_patron', resumen: qBase.explicacion },
            2
          );
        }
      }
    }
    const fallback = level !== 2 ? makeOidoLevelVariant(mision, randInt(100, 999), level) : makeGrade4OidoCase(mision, randInt(100, 999));
    return { ...fallback, signature: `${fallback.signature}_${nextInstanceId('u')}`, scaffoldingLevel: level };
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<OidoChallengePayload>[] = [];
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

function makeGrade4DetectiveCase(mision: DetectiveImposiblesMision, salt: number): GeneratedChallenge<DetectiveChallengePayload> {
  const locale = getActiveLocale();
  const esPosible = (salt + mision.numero) % 2 === 0;
  const archetype = (salt + mision.numero) % 6;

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
        valIzq: `${formatEsDecimal(realTotal, 2)} €`,
        valDer: `${formatEsDecimal(claimed, 2)} €`,
        etiqueta: pickL({ es: 'Auditoría de Ticket', eu: 'Tiket-ikuskapena', ca: 'Auditoria de Tiquet', gl: 'Auditoría de Tícket' }, locale),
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
        etiqueta: `${formatEsNumber(claimedConv)} ${destUnit}`,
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
      ];
      const sc = scenarios[(salt + mision.numero) % scenarios.length];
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
        hora: ((Math.floor(realEnd / 60) - 1 + 12) % 12) + 1,
        minuto: realEnd % 60,
        textoHora: formatTimeHHMM(realEnd),
      });
    }
  }
}

function makeDetectiveLevelVariant(
  mision: DetectiveImposiblesMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<DetectiveChallengePayload> {
  const locale = getActiveLocale();
  if (level === 1) {
    const esPosible = salt % 2 === 0;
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
      valIzq: `${realSum} €`,
      valDer: `${claimed} €`,
      etiqueta: pickL({ es: 'Balanza de Comprobación', eu: 'Egiaztapen-balantza', ca: 'Balança de Comprovació', gl: 'Balanza de Comprobación' }, locale),
    }, 1);
  }

  // Nivel 3: Trampas sutiles de conversión decimal
  const esPosible = salt % 2 === 0;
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
    etiqueta: `${formatEsNumber(claimedMl)} mL`,
  }, 3);
}

export function createDetectiveChallengeGenerator(
  mision: DetectiveImposiblesMision
): ChallengeGenerator<DetectiveChallengePayload> {
  const makeUnique = (
    salt: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2
  ): GeneratedChallenge<DetectiveChallengePayload> => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const ch =
        level !== 2
          ? makeDetectiveLevelVariant(mision, salt + attempt, level)
          : { ...makeGrade4DetectiveCase(mision, salt + attempt), scaffoldingLevel: 2 as ScaffoldingLevel };
      if (!used.has(ch.signature)) return ch;
    }
    const fallback =
      level !== 2 ? makeDetectiveLevelVariant(mision, randInt(100, 999), level) : makeGrade4DetectiveCase(mision, randInt(100, 999));
    return { ...fallback, signature: `${fallback.signature}_${nextInstanceId('u')}`, scaffoldingLevel: level };
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<DetectiveChallengePayload>[] = [];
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
