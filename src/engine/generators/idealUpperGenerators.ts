import type { LaboratorioIdealMision } from '../../data/math/types';
import { capFirst } from '../../data/math/idealThemes';
import type { GeneratedChallenge } from '../MissionEngine';
import {
  formatBasqueNoun,
  formatCatalanDe,
  formatEsDecimal,
  formatEsNumber,
  formatTimeHHMM,
  pickL,
  pickOne,
  randInt,
} from './sharedRandom';
import {
  baseThemeFields,
  buildIdealChallenge,
  caPerA,
  contCountLabel,
  euErg,
  euGen,
  euRako,
  formatIntrusosVaried,
  objCountLabel,
  pickNames,
  pickPlaceIntro,
  resolveMissionTheme,
  type IdealChallengePayload,
} from './idealThemeUtils';

function howManyPlural(c: { qHowMany: string; objPlural: string; objEuStem: string }, locale: 'es' | 'eu' | 'ca' | 'gl'): string {
  if (locale === 'eu') return `Zenbat ${c.objEuStem}`;
  return `${c.qHowMany} ${c.objPlural}`;
}

// ============================================================================
// 4.º PRIMARIA — 8 ESTRATEGIAS VARIADAS DENTRO DEL TEMA DE CADA MISIÓN
// ============================================================================
export function makeGrade4IdealCase(
  mision: LaboratorioIdealMision,
  slot: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  const { locale, c, tierIdx, intruso, intruso2 } = res;
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre, nombre2] = pickNames(locale);
  const mode = (slot + mision.numero) % 8;

  // Progresión 4.º: M1 repaso 3º -> M9-12 avanzado 4º
  const scale = [1, 1.5, 2.2, 3][tierIdx];

  switch (mode) {
    case 0: {
      // División con resto interpretada en contexto real (cociente + 1)
      const cap = pickOne([8, 12, 14, 15, 18]);
      const completos = randInt(4, Math.min(10, 5 + tierIdx * 2));
      const sobran = randInt(2, cap - 2);
      const total = completos * cap + sobran;
      const necesarios = completos + 1;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} debemos guardar ${objCountLabel(total, c, locale)} en ${c.contPlural} donde caben ${cap} en cada uno. ${formatIntrusosVaried(c, slot)} ¿Cuántos ${c.contPlural} necesitamos como mínimo para que no quede ninguno fuera?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(total, c, locale)} gorde behar ditugu ${cap} sartzen diren ${c.contEuStem}etan. ${formatIntrusosVaried(c, slot)} Gutxienez zenbat ${c.contEuStem} behar ditugu bat bera ere kanpoan ez geratzeko?`,
            ca: `${pickPlaceIntro(c, slot, locale)} hem de desar ${objCountLabel(total, c, locale)} en ${c.contPlural} on en caben ${cap} a cadascun. ${formatIntrusosVaried(c, slot)} Quants ${c.contPlural} necessitem com a mínim perquè no en quedi cap fora?`,
            gl: `${pickPlaceIntro(c, slot, locale)} debemos gardar ${objCountLabel(total, c, locale)} en ${c.contPlural} onde caben ${cap} en cada un. ${formatIntrusosVaried(c, slot)} Cantos ${c.contPlural} necesitamos como mínimo para que non quede ningún fóra?`,
          },
          locale
        ),
        datosReales: [objCountLabel(total, c, locale), pickL({ es: `${cap} por ${c.contSingular}`, eu: `${cap} bakoitzean`, ca: `${cap} per ${c.contSingular}`, gl: `${cap} por ${c.contSingular}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Mínimo de ${c.contPlural}`, eu: `Gutxieneko ${c.contEuStem}ak`, ca: `Mínim de ${c.contPlural}`, gl: `Mínimo de ${c.contPlural}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Mínimo de ${c.contPlural}`, `Resto que sobra (${sobran})`, intruso],
            eu: [`Gutxieneko ${c.contEuStem}ak`, `Hondarra (${sobran})`, intruso],
            ca: [`Mínim de ${c.contPlural}`, `Residu que sobra (${sobran})`, intruso],
            gl: [`Mínimo de ${c.contPlural}`, `Resto que sobra (${sobran})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `${total} ÷ ${cap} = ${completos} completos y sobran ${sobran}: necesitamos ${completos} + 1 = ${necesarios}.`,
            eu: `${total} ÷ ${cap} = ${completos} oso eta ${sobran} geratzen dira: ${completos} + 1 = ${necesarios} behar ditugu.`,
            ca: `${total} ÷ ${cap} = ${completos} complets i en sobren ${sobran}: necessitem ${completos} + 1 = ${necesarios}.`,
            gl: `${total} ÷ ${cap} = ${completos} completos e sobran ${sobran}: necesitamos ${completos} + 1 = ${necesarios}.`,
          },
          locale
        ),
        estructuraOpciones: [`(${total} ÷ ${cap}) + 1 por el resto`, `${total} ÷ ${cap} (sin resto)`, `${total} − ${cap}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: `${total}`,
          parteA: `${necesarios} ${c.contPlural}`,
          parteB: `${cap} max`,
          gruposCount: necesarios,
        },
        operacionOpciones: [
          `${total} ÷ ${cap} = ${completos} (r ${sobran}) → ${necesarios}`,
          `${total} ÷ ${cap} = ${completos}`,
          `${total} + ${cap} = ${total + cap}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: necesarios,
        unidadResultado: c.contPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la capacidad total:', eu: 'Egiaztatu edukiera osoa:', ca: 'Comprova la capacitat total:', gl: 'Comproba a capacidade total:' }, locale),
        verificacionOpciones: [
          `${completos} × ${cap} + ${sobran} = ${total}`,
          `${completos} × ${cap} = ${total}`,
          `${necesarios} × ${cap} = ${total}`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g4_div_resto', `g4_m${mision.numero}_s${slot}_dr_${total}_${cap}`, p, {
        kind: 'ideal_diagram',
        esquema: 'barras_grupos_iguales',
        etiquetas: {
          total: `${total}`,
          parteA: `? ${c.contPlural}`,
          parteB: `${cap} max`,
          gruposCount: Math.min(8, Math.max(2, completos)),
        },
      }, 2, locale);
    }

    case 1: {
      // Compra con decimales (€) y cálculo de vuelta
      const unidades = randInt(2, 4 + tierIdx);
      const precioUnit = Number((randInt(2, 6 + tierIdx * 2) + pickOne([0.25, 0.5, 0.75])).toFixed(2));
      const gasto = Number((unidades * precioUnit).toFixed(2));
      const billete = gasto < 20 ? 20 : 50;
      const vuelta = Number((billete - gasto).toFixed(2));
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${unidades} unidades de ${c.itemA} a ${formatEsDecimal(precioUnit, 2)} € cada una y paga con ${billete} €. ${formatIntrusosVaried(c, slot)} ¿Cuánto dinero le devuelven?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${c.itemA} egiteko ${unidades} ale erosi ditu, bakoitza ${formatEsDecimal(precioUnit, 2)} €-an, eta ${billete} €-rekin ordaindu du. ${formatIntrusosVaried(c, slot)} Zenbat diru itzuli diote?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${unidades} unitats de ${c.itemA} a ${formatEsDecimal(precioUnit, 2)} € cadascuna i paga amb ${billete} €. ${formatIntrusosVaried(c, slot)} Quants diners li tornen?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${unidades} unidades de ${c.itemA} a ${formatEsDecimal(precioUnit, 2)} € cada unha e paga con ${billete} €. ${formatIntrusosVaried(c, slot)} Cantos cartos lle devolven?`,
          },
          locale
        ),
        datosReales: [`${unidades} × ${formatEsDecimal(precioUnit, 2)} €`, `${billete} €`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Vuelta en euros (€)', eu: 'Itzulia eurotan (€)', ca: 'Canvi en euros (€)', gl: 'Volta en euros (€)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Vuelta en euros (€)', `Precio unitario (${formatEsDecimal(precioUnit, 2)} €)`, intruso],
            eu: ['Itzulia eurotan (€)', `Prezioa (${formatEsDecimal(precioUnit, 2)} €)`, intruso],
            ca: ['Canvi en euros (€)', `Preu unitari (${formatEsDecimal(precioUnit, 2)} €)`, intruso],
            gl: ['Volta en euros (€)', `Prezo unitario (${formatEsDecimal(precioUnit, 2)} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Primero calculamos el gasto total (${unidades} × ${formatEsDecimal(precioUnit, 2)}) y luego restamos a ${billete} €.`,
            eu: `Lehenik gastu osoa kalkulatu (${unidades} × ${formatEsDecimal(precioUnit, 2)}) eta gero ${billete} €-tik kendu.`,
            ca: `Primer calculem la despesa total (${unidades} × ${formatEsDecimal(precioUnit, 2)}) i després restem de ${billete} €.`,
            gl: `Primeiro calculamos o gasto total (${unidades} × ${formatEsDecimal(precioUnit, 2)}) e logo restamos de ${billete} €.`,
          },
          locale
        ),
        estructuraOpciones: [
          `${billete} − (${unidades} × ${formatEsDecimal(precioUnit, 2)})`,
          `${billete} − ${formatEsDecimal(precioUnit, 2)}`,
          `${unidades} × ${formatEsDecimal(precioUnit, 2)}`,
        ],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${billete},00 €`, parteA: `${formatEsDecimal(gasto, 2)} €`, parteB: '? €' },
        operacionOpciones: [
          `${billete} − ${formatEsDecimal(gasto, 2)} = ${formatEsDecimal(vuelta, 2)}`,
          `${billete} − ${formatEsDecimal(precioUnit, 2)} = ${formatEsDecimal(billete - precioUnit, 2)}`,
          `${billete} + ${formatEsDecimal(gasto, 2)} = ${formatEsDecimal(billete + gasto, 2)}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: vuelta,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: 'Comprueba sumando gasto y vuelta:', eu: 'Egiaztatu gastua eta itzulia batuz:', ca: 'Comprova sumant despesa i canvi:', gl: 'Comproba sumando gasto e volta:' }, locale),
        verificacionOpciones: [
          `${formatEsDecimal(gasto, 2)} + ${formatEsDecimal(vuelta, 2)} = ${billete},00 €`,
          `${formatEsDecimal(gasto, 2)} + ${billete} = ${formatEsDecimal(billete + gasto, 2)} €`,
          `${formatEsDecimal(vuelta, 2)} − ${formatEsDecimal(precioUnit, 2)} = ${formatEsDecimal(Math.max(0, vuelta - precioUnit), 2)} €`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g4_decimales_euro', `g4_m${mision.numero}_s${slot}_dec_${unidades}_${gasto}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 2: {
      // Comparación multiplicativa + diferencia (tiene el triple que... y diferencia)
      const factor = tierIdx <= 1 ? 2 : 3;
      const baseQty = Math.round(randInt(18, 42) * scale);
      const mayor = baseQty * factor;
      const diff = mayor - baseQty;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} reúne ${objCountLabel(baseQty, c, locale)} y ${nombre2} logra exactamente ${factor} veces esa cantidad. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} más tiene ${nombre2} que ${nombre}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${objCountLabel(baseQty, c, locale)} bildu ditu eta ${euErg(nombre2)} kopuru hori halako ${factor} lortu du. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} gehiago ditu ${euErg(nombre2)} ${euErg(nombre)} baino?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} reuneix ${objCountLabel(baseQty, c, locale)} i ${nombre2} aconsegueix exactament ${factor} vegades aquesta quantitat. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} més té ${nombre2} que ${nombre}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} reúne ${objCountLabel(baseQty, c, locale)} e ${nombre2} logra exactamente ${factor} veces esa cantidade. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} máis ten ${nombre2} ca ${nombre}?`,
          },
          locale
        ),
        datosReales: [`${nombre}: ${baseQty}`, pickL({ es: `${nombre2}: ×${factor}`, eu: `${nombre2}: ×${factor}`, ca: `${nombre2}: ×${factor}`, gl: `${nombre2}: ×${factor}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Diferencia entre ${nombre2} y ${nombre}`, eu: `${nombre2} eta ${nombre} arteko aldea`, ca: `Diferència entre ${nombre2} i ${nombre}`, gl: `Diferenza entre ${nombre2} e ${nombre}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Diferencia entre ${nombre2} y ${nombre}`, `Cantidad de ${nombre2} (${mayor})`, intruso],
            eu: [`${nombre2} eta ${nombre} arteko aldea`, `${nombre2}: ${mayor}`, intruso],
            ca: [`Diferència entre ${nombre2} i ${nombre}`, `Quantitat ${formatCatalanDe(nombre2)} (${mayor})`, intruso],
            gl: [`Diferenza entre ${nombre2} e ${nombre}`, `Cantidade de ${nombre2} (${mayor})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Dos pasos: calculamos ${nombre2} (${baseQty} × ${factor} = ${mayor}) y restamos ${mayor} − ${baseQty}.`,
            eu: `Bi urrats: ${nombre2} kalkulatu (${baseQty} × ${factor} = ${mayor}) eta ${mayor} − ${baseQty} kendu.`,
            ca: `Dos passos: calculem ${nombre2} (${baseQty} × ${factor} = ${mayor}) i restem ${mayor} − ${baseQty}.`,
            gl: `Dous pasos: calculamos ${nombre2} (${baseQty} × ${factor} = ${mayor}) e restamos ${mayor} − ${baseQty}.`,
          },
          locale
        ),
        estructuraOpciones: [`(${baseQty} × ${factor}) − ${baseQty}`, `${baseQty} × ${factor}`, `${baseQty} + ${factor}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: '?', parteA: `${nombre2}: ${mayor}`, parteB: `${nombre}: ${baseQty}` },
        operacionOpciones: [`${mayor} − ${baseQty} = ${diff}`, `${baseQty} × ${factor} = ${mayor}`, `${mayor} + ${baseQty} = ${mayor + baseQty}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: diff,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la relación:', eu: 'Egiaztatu erlazioa:', ca: 'Comprova la relació:', gl: 'Comproba a relación:' }, locale),
        verificacionOpciones: [`${baseQty} + ${diff} = ${mayor} (${factor} × ${baseQty})`, `${mayor} + ${diff} = ${mayor + diff}`, `${baseQty} × 2 = ${baseQty * 2}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g4_comp_mult', `g4_m${mision.numero}_s${slot}_cm_${baseQty}_${factor}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 3: {
      // Tiempo transcurrido / horario en la recta numérica
      const startTot = randInt(9, 17) * 60 + pickOne([15, 25, 35, 45]);
      const dur = pickOne([55, 75, 95, 115, 130]) + tierIdx * 10;
      const endTot = startTot + dur;
      const startStr = formatTimeHHMM(startTot);
      const endStr = formatTimeHHMM(endTot);
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} la sesión sobre ${c.medidaCtx} empezó a las ${startStr} y terminó a las ${endStr}. ${formatIntrusosVaried(c, slot, true)} ¿Cuántos minutos duró en total?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} aztertzeko saioa ${startStr}ean hasi eta ${endStr}ean amaitu zen. ${formatIntrusosVaried(c, slot, true)} Zenbat minutu iraun zuen guztira?`,
            ca: `${pickPlaceIntro(c, slot, locale)} la sessió sobre ${c.medidaCtx} va començar a les ${startStr} i va acabar a les ${endStr}. ${formatIntrusosVaried(c, slot, true)} Quants minuts va durar en total?`,
            gl: `${pickPlaceIntro(c, slot, locale)} a sesión sobre ${c.medidaCtx} empezou ás ${startStr} e rematou ás ${endStr}. ${formatIntrusosVaried(c, slot, true)} Cantos minutos durou en total?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Inicio: ${startStr}`, eu: `Hasiera: ${startStr}`, ca: `Inici: ${startStr}`, gl: `Inicio: ${startStr}` }, locale),
          pickL({ es: `Fin: ${endStr}`, eu: `Amaiera: ${endStr}`, ca: `Final: ${endStr}`, gl: `Fin: ${endStr}` }, locale),
        ],
        datosIntrusos: [intruso, intruso2],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Duración total en minutos', eu: 'Iraupen osoa minututan', ca: 'Durada total en minuts', gl: 'Duración total en minutos' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Duración total en minutos', `Hora de inicio (${startStr})`, intruso],
            eu: ['Iraupen osoa minututan', `Hasiera-ordua (${startStr})`, intruso],
            ca: ['Durada total en minuts', `Hora d’inici (${startStr})`, intruso],
            gl: ['Duración total en minutos', `Hora de inicio (${startStr})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Recuerda: 1 hora son 60 minutos (no 100). Salta de ${startStr} hasta ${endStr}.`,
            eu: `Gogoratu: ordu 1 = 60 minutu (ez 100). Egin jauzi ${startStr}etik ${endStr}era.`,
            ca: `Recorda: 1 hora són 60 minuts (no 100). Salta de les ${startStr} fins a les ${endStr}.`,
            gl: `Lembra: 1 hora son 60 minutos (non 100). Salta de ${startStr} ata ${endStr}.`,
          },
          locale
        ),
        estructuraOpciones: [`${endStr} − ${startStr} (base 60)`, `${endStr} − ${startStr} (base 100)`, `60 + ${dur}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: endStr, parteA: startStr, salto: '+ ? min' },
        operacionOpciones: [`${endStr} − ${startStr} = ${dur} min`, `${endStr} − ${startStr} = ${dur + 40} min`, `${endStr} − ${startStr} = ${Math.max(10, dur - 25)} min`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: dur,
        unidadResultado: 'min',
        preguntaVerificacion: pickL({ es: 'Comprueba avanzando desde el inicio:', eu: 'Egiaztatu hasieratik aurreratuz:', ca: 'Comprova avançant des de l’inici:', gl: 'Comproba avanzando desde o inicio:' }, locale),
        verificacionOpciones: [`${startStr} + ${dur} min = ${endStr}`, `${startStr} + 100 min = ${endStr}`, `${endStr} + ${dur} min = ${startStr}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g4_tiempo_dur', `g4_m${mision.numero}_s${slot}_dur_${startTot}_${dur}`, p, {
        kind: 'reloj',
        hora: Math.floor(startTot / 60) % 12 || 12,
        minuto: startTot % 60,
        textoHora: `${dur} min (${startStr} → ${endStr})`,
        etiquetaPista: `${startStr} → ${endStr} (1 h = 60 min)`,
      }, 2, locale);
    }

    case 4: {
      // Geometría: Área frente a perímetro de superficie rectangular
      const askArea = slot % 2 === 0;
      const largo = randInt(12, 24 + tierIdx * 4);
      const ancho = randInt(6, 13 + tierIdx * 2);
      const resVal = askArea ? largo * ancho : 2 * (largo + ancho);
      const unit = askArea ? 'm²' : 'm';
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: askArea
              ? `${pickPlaceIntro(c, slot, locale)} medimos ${c.medidaCtx}, que es un rectángulo de ${largo} m de largo por ${ancho} m de ancho. ${formatIntrusosVaried(c, slot)} ¿Cuántos metros cuadrados de área ocupa en total?`
              : `${pickPlaceIntro(c, slot, locale)} queremos cercar ${c.medidaCtx}, un rectángulo de ${largo} m de largo por ${ancho} m de ancho. ${formatIntrusosVaried(c, slot)} ¿Cuántos metros de perímetro mide su contorno?`,
            eu: askArea
              ? `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} neurtu dugu, ${largo} m luze eta ${ancho} m zabal duen laukizuzena. ${formatIntrusosVaried(c, slot)} Zenbat metro karratuko azalera hartzen du?`
              : `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} inguratu nahi dugu, ${largo} m luze eta ${ancho} m zabal duena. ${formatIntrusosVaried(c, slot)} Zenbat metro ditu perimetroak?`,
            ca: askArea
              ? `${pickPlaceIntro(c, slot, locale)} mesurem ${c.medidaCtx}, un rectangle de ${largo} m de llarg per ${ancho} m d’ample. ${formatIntrusosVaried(c, slot)} Quants metres quadrats d’àrea ocupa en total?`
              : `${pickPlaceIntro(c, slot, locale)} volem envoltar ${c.medidaCtx}, un rectangle de ${largo} m de llarg per ${ancho} m d’ample. ${formatIntrusosVaried(c, slot)} Quants metres mesura el seu perímetre?`,
            gl: askArea
              ? `${pickPlaceIntro(c, slot, locale)} medimos ${c.medidaCtx}, un rectángulo de ${largo} m de longo por ${ancho} m de ancho. ${formatIntrusosVaried(c, slot)} Cantos metros cadrados de área ocupa en total?`
              : `${pickPlaceIntro(c, slot, locale)} queremos cercar ${c.medidaCtx}, un rectángulo de ${largo} m de longo por ${ancho} m de ancho. ${formatIntrusosVaried(c, slot)} Cantos metros mide o seu perímetro?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Largo: ${largo} m`, eu: `Luzera: ${largo} m`, ca: `Llarg: ${largo} m`, gl: `Longo: ${largo} m` }, locale),
          pickL({ es: `Ancho: ${ancho} m`, eu: `Zabalera: ${ancho} m`, ca: `Ample: ${ancho} m`, gl: `Ancho: ${ancho} m` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL(
          {
            es: askArea ? 'Área en m²' : 'Perímetro en m',
            eu: askArea ? 'Azalera m²-tan' : 'Perimetroa m-tan',
            ca: askArea ? 'Àrea en m²' : 'Perímetre en m',
            gl: askArea ? 'Área en m²' : 'Perímetro en m',
          },
          locale
        ),
        incognitaOpciones: pickL(
          {
            es: [askArea ? 'Área en m²' : 'Perímetro en m', askArea ? 'Perímetro en m' : 'Área en m²', intruso],
            eu: [askArea ? 'Azalera m²-tan' : 'Perimetroa m-tan', askArea ? 'Perimetroa m-tan' : 'Azalera m²-tan', intruso],
            ca: [askArea ? 'Àrea en m²' : 'Perímetre en m', askArea ? 'Perímetre en m' : 'Àrea en m²', intruso],
            gl: [askArea ? 'Área en m²' : 'Perímetro en m', askArea ? 'Perímetro en m' : 'Área en m²', intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: askArea ? 'Área = largo × ancho (superficie interior).' : 'Perímetro = suma de los 4 lados (borde exterior).',
            eu: askArea ? 'Azalera = luzera × zabalera (barruko gainazala).' : 'Perimetroa = 4 aldeen batura (kanpoko ertza).',
            ca: askArea ? 'Àrea = llarg × ample (superfície interior).' : 'Perímetre = suma dels 4 costats (vora exterior).',
            gl: askArea ? 'Área = longo × ancho (superficie interior).' : 'Perímetro = suma dos 4 lados (bordo exterior).',
          },
          locale
        ),
        estructuraOpciones: askArea
          ? [`${largo} × ${ancho}`, `(${largo} + ${ancho}) × 2`, `${largo} + ${ancho}`]
          : [`(${largo} + ${ancho}) × 2`, `${largo} × ${ancho}`, `${largo} + ${ancho}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: askArea
          ? { total: '? m²', parteA: `${largo} m`, parteB: `× ${ancho} m` }
          : { total: '? m', parteA: `2 × ${largo} m`, parteB: `2 × ${ancho} m` },
        operacionOpciones: askArea
          ? [`${largo} × ${ancho} = ${resVal}`, `(${largo} + ${ancho}) × 2 = ${2 * (largo + ancho)}`, `${largo} + ${ancho} = ${largo + ancho}`]
          : [`(${largo} + ${ancho}) × 2 = ${resVal}`, `${largo} × ${ancho} = ${largo * ancho}`, `${largo} + ${ancho} = ${largo + ancho}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: resVal,
        unidadResultado: unit,
        preguntaVerificacion: pickL({ es: 'Comprueba el cálculo inverso:', eu: 'Egiaztatu alderantzizko kalkuluaz:', ca: 'Comprova el càlcul invers:', gl: 'Comproba o cálculo inverso:' }, locale),
        verificacionOpciones: askArea
          ? [`${resVal} ÷ ${ancho} = ${largo} m`, `${largo} + ${ancho} = ${largo + ancho} m²`, `${resVal} ÷ 2 = ${resVal / 2}`]
          : [`${resVal} ÷ 2 = ${largo + ancho} m`, `${largo} × ${ancho} = ${largo * ancho} m`, `${resVal} + ${ancho} = ${resVal + ancho}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g4_geometria', `g4_m${mision.numero}_s${slot}_geo_${askArea ? 'a' : 'p'}_${largo}_${ancho}`, p, { kind: 'geometria_grid', base: largo, altura: ancho, unidad: 'm', esPerimetro: !askArea }, 2, locale);
    }

    case 5: {
      // Fracción de una cantidad
      const den = pickOne([3, 4, 5, 6]);
      const num = randInt(1, den - 1);
      const cadaParte = randInt(6, 12 + tierIdx * 4);
      const total = den * cadaParte;
      const ans = num * cadaParte;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} disponemos de ${objCountLabel(total, c, locale)}. Exactamente ${num}/${den} del total ya están preparados. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} están preparados?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(total, c, locale)} ditugu. Guztizkoaren ${num}/${den} prest daude dagoeneko. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} daude prest?`,
            ca: `${pickPlaceIntro(c, slot, locale)} disposem de ${objCountLabel(total, c, locale)}. Exactament ${num}/${den} del total ja estan preparats. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} estan preparats?`,
            gl: `${pickPlaceIntro(c, slot, locale)} dispoñemos de ${objCountLabel(total, c, locale)}. Exactamente ${num}/${den} do total xa están preparados. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} están preparados?`,
          },
          locale
        ),
        datosReales: [objCountLabel(total, c, locale), `${num}/${den}`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${num}/${den} de ${total}`, eu: `${total}(e)n ${num}/${den}`, ca: `${num}/${den} de ${total}`, gl: `${num}/${den} de ${total}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${num}/${den} de ${total}`, `Total inicial (${total})`, intruso],
            eu: [`${total}(e)n ${num}/${den}`, `Guztira (${total})`, intruso],
            ca: [`${num}/${den} de ${total}`, `Total inicial (${total})`, intruso],
            gl: [`${num}/${den} de ${total}`, `Total inicial (${total})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Dividimos ${total} en ${den} partes iguales (${cadaParte}) y tomamos ${num}.`,
            eu: `${total} zatitu ${den} zati berdinetan (${cadaParte}) eta hartu ${num}.`,
            ca: `Dividim ${total} en ${den} parts iguals (${cadaParte}) i en prenem ${num}.`,
            gl: `Dividimos ${total} en ${den} partes iguais (${cadaParte}) e tomamos ${num}.`,
          },
          locale
        ),
        estructuraOpciones: [`(${total} ÷ ${den}) × ${num}`, `${total} ÷ ${num}`, `${total} × ${den}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: `${total}`,
          parteA: `${den} partes (${num} marcadas)`,
          parteB: `${cadaParte}`,
          gruposCount: den,
        },
        operacionOpciones: [
          `(${total} ÷ ${den}) × ${num} = ${ans}`,
          `${total} ÷ ${den} = ${cadaParte}`,
          `${total} − ${den} = ${total - den}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: ans,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba las partes:', eu: 'Egiaztatu zatiak:', ca: 'Comprova les parts:', gl: 'Comproba as partes:' }, locale),
        verificacionOpciones: [
          `${ans} + ${(den - num) * cadaParte} = ${total}`,
          `${ans} × ${den} = ${total}`,
          `${cadaParte} + ${num} = ${cadaParte + num}`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'estimacion',
      };
      return buildIdealChallenge('g4_fraccion', `g4_m${mision.numero}_s${slot}_fr_${total}_${num}_${den}`, p, { kind: 'fraccion', numerador: num, denominador: den, etiqueta: `${num}/${den} de ${total} → ?` }, 2, locale);
    }

    case 6: {
      // Conversión de medida + "cuánto falta" hasta 1 km / 1 kg / 1 L (1.000 unidades)
      const meta = 1000 * (tierIdx >= 2 ? 2 : 1);
      const hechos = randInt(3, 8) * 100 + pickOne([25, 50, 75]);
      const finalHechos = Math.min(meta - 150, hechos);
      const falta = meta - finalHechos;
      const metaUnit = meta === 1000 ? '1 km (1.000 m)' : '2 km (2.000 m)';
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} comprobamos ${c.medidaCtx}: llevamos ${formatEsNumber(finalHechos)} metros y queremos completar exactamente ${meta === 1000 ? '1 kilómetro' : '2 kilómetros'}. ${formatIntrusosVaried(c, slot)} ¿Cuántos metros nos faltan?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} egiaztatzen ari gara: ${formatEsNumber(finalHechos)} metro egin ditugu eta zehazki ${meta === 1000 ? 'kilometro 1' : '2 kilometro'} osatu nahi dugu. ${formatIntrusosVaried(c, slot)} Zenbat metro falta zaizkigu?`,
            ca: `${pickPlaceIntro(c, slot, locale)} comprovem ${c.medidaCtx}: portem ${formatEsNumber(finalHechos)} metres i volem completar exactament ${meta === 1000 ? '1 quilòmetre' : '2 quilòmetres'}. ${formatIntrusosVaried(c, slot)} Quants metres ens falten?`,
            gl: `${pickPlaceIntro(c, slot, locale)} comprobamos ${c.medidaCtx}: levamos ${formatEsNumber(finalHechos)} metros e queremos completar exactamente ${meta === 1000 ? '1 quilómetro' : '2 quilómetros'}. ${formatIntrusosVaried(c, slot)} Cantos metros nos faltan?`,
          },
          locale
        ),
        datosReales: [`${formatEsNumber(finalHechos)} m`, metaUnit],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Metros que faltan', eu: 'Falta diren metroak', ca: 'Metres que falten', gl: 'Metros que faltan' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Metros que faltan', `Distancia hecha (${formatEsNumber(finalHechos)} m)`, intruso],
            eu: ['Falta diren metroak', `Egindakoa (${formatEsNumber(finalHechos)} m)`, intruso],
            ca: ['Metres que falten', `Distància feta (${formatEsNumber(finalHechos)} m)`, intruso],
            gl: ['Metros que faltan', `Distancia feita (${formatEsNumber(finalHechos)} m)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `1 km = 1.000 m. Pasa todo a metros (${formatEsNumber(meta)} m) antes de restar.`,
            eu: `1 km = 1.000 m. Pasatu dena metrotara (${formatEsNumber(meta)} m) kendu aurretik.`,
            ca: `1 km = 1.000 m. Passa-ho tot a metres (${formatEsNumber(meta)} m) abans de restar.`,
            gl: `1 km = 1.000 m. Pasa todo a metros (${formatEsNumber(meta)} m) antes de restar.`,
          },
          locale
        ),
        estructuraOpciones: [`${meta} − ${finalHechos}`, `${finalHechos} − ${meta / 1000}`, `${meta} + ${finalHechos}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${formatEsNumber(meta)} m`, parteA: `${formatEsNumber(finalHechos)} m`, salto: '+ ? m' },
        operacionOpciones: [`${meta} − ${finalHechos} = ${falta}`, `${meta / 10} − ${finalHechos} = ${Math.abs(meta / 10 - finalHechos)}`, `${meta} + ${finalHechos} = ${meta + finalHechos}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: falta,
        unidadResultado: 'm',
        preguntaVerificacion: pickL({ es: 'Comprueba la suma en metros:', eu: 'Egiaztatu batuketa metrotan:', ca: 'Comprova la suma en metres:', gl: 'Comproba a suma en metros:' }, locale),
        verificacionOpciones: [`${finalHechos} + ${falta} = ${meta} m`, `${finalHechos} + ${falta} = 100 m`, `${meta} + ${falta} = ${meta + falta} m`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g4_medida_km', `g4_m${mision.numero}_s${slot}_km_${finalHechos}_${meta}`, p, { kind: 'medida_equivalencia', valIzq: `${meta === 1000 ? '1 km' : '2 km'} − ${formatEsNumber(finalHechos)} m`, valDer: `${falta} m`, etiqueta: '1 km = 1.000 m' }, 2, locale);
    }

    default: {
      // Dato faltante temático
      const hay = Math.round(randInt(45, 95) * scale);
      const sup = Math.round(randInt(25, 65) * scale);
      const mayorSup = hay + sup;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} el grupo de ${nombre} tiene ${objCountLabel(hay, c, locale)}, que son algunos menos que el grupo de ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} tiene ${nombre2}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euGen(nombre)} taldeak ${objCountLabel(hay, c, locale)} ditu, ${euGen(nombre2)} taldeak baino gutxiago. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ditu ${euErg(nombre2)}?`,
            ca: `${pickPlaceIntro(c, slot, locale)} el grup ${formatCatalanDe(nombre)} té ${objCountLabel(hay, c, locale)}, que són alguns menys que el grup ${formatCatalanDe(nombre2)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} té ${nombre2}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} o grupo de ${nombre} ten ${objCountLabel(hay, c, locale)}, que son algúns menos ca o grupo de ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ten ${nombre2}?`,
          },
          locale
        ),
        datosReales: [`${nombre}: ${hay}`],
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: `Falta saber exactamente cuántos ${c.objPlural} más tiene ${nombre2}.`,
            eu: `Zehazki zenbat ${c.objEuStem} gehiago dituen ${nombre2}(e)k jakitea falta da.`,
            ca: `Falta saber exactament quants ${c.objPlural} més té ${nombre2}.`,
            gl: `Falta saber exactamente cantos ${c.objPlural} máis ten ${nombre2}.`,
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`La diferencia exacta (ej. ${sup} más)`, intruso, `El tamaño del ${c.contSingular}`],
            eu: [`Alde zehatza (adib. ${sup} gehiago)`, intruso, `${capFirst(c.contEuStem)}aren tamaina`],
            ca: [`La diferència exacta (ex. ${sup} més)`, intruso, `La mida de ${c.contSingular}`],
            gl: [`A diferenza exacta (ex. ${sup} máis)`, intruso, `O tamaño de ${c.contSingular}`],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} de ${nombre2}`, eu: `${nombre2}: ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} ${formatCatalanDe(nombre2)}`, gl: `${capFirst(c.objPlural)} de ${nombre2}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} de ${nombre2}`, `${capFirst(c.objPlural)} de ${nombre}`, intruso],
            eu: [`${nombre2}: ${c.objEuStem}ak`, `${nombre}: ${c.objEuStem}ak`, intruso],
            ca: [`${capFirst(c.objPlural)} ${formatCatalanDe(nombre2)}`, `${capFirst(c.objPlural)} ${formatCatalanDe(nombre)}`, intruso],
            gl: [`${capFirst(c.objPlural)} de ${nombre2}`, `${capFirst(c.objPlural)} de ${nombre}`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Dice «algunos menos» sin concretar cuántos. Con el supuesto de ${sup}, sumamos ${hay} + ${sup}.`,
            eu: `«Batzuk gutxiago» dio zenbat zehaztu gabe. ${sup} direla suposatuz, ${hay} + ${sup} batzen dugu.`,
            ca: `Diu «alguns menys» sense concretar quants. Amb el supòsit de ${sup}, sumem ${hay} + ${sup}.`,
            gl: `Di «algúns menos» sen concretar cantos. Co suposto de ${sup}, sumamos ${hay} + ${sup}.`,
          },
          locale
        ),
        estructuraOpciones: [`${hay} + ${sup} (supuesto)`, `${hay} − ${sup}`, `${hay} × 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `${sup} (?)`, parteA: `${nombre2}: ?`, parteB: `${nombre}: ${hay}` },
        operacionOpciones: [`${hay} + ${sup} = ${mayorSup}`, `${hay} − ${sup} = ${Math.max(0, hay - sup)}`, `${hay} + 10 = ${hay + 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: mayorSup,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la diferencia supuesta:', eu: 'Egiaztatu suposatutako aldea:', ca: 'Comprova la diferència suposada:', gl: 'Comproba a diferenza suposta:' }, locale),
        verificacionOpciones: [`${mayorSup} − ${hay} = ${sup}`, `${hay} + ${mayorSup} = ${hay + mayorSup}`, `${sup} − 1 = ${sup - 1}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g4_falta_dato', `g4_m${mision.numero}_s${slot}_fd_${hay}_${sup}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }
  }
}

// ============================================================================
// 5.º PRIMARIA — 8 ESTRATEGIAS VARIADAS DENTRO DEL TEMA DE CADA MISIÓN
// ============================================================================
export function makeGrade5IdealCase(
  mision: LaboratorioIdealMision,
  slot: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  const { locale, c, tierIdx, intruso, intruso2 } = res;
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre] = pickNames(locale);
  const mode = (slot + mision.numero) % 8;

  switch (mode) {
    case 0: {
      // Compra decimal multipaso con dos conceptos + cambio
      const cant = randInt(3, 5 + tierIdx);
      const precio = Number((randInt(2, 6 + tierIdx * 2) + pickOne([0.25, 0.4, 0.5, 0.75])).toFixed(2));
      const extra = Number((randInt(3, 8) + pickOne([0.2, 0.5, 0.8])).toFixed(2));
      const subtotal = Number((cant * precio).toFixed(2));
      const totalGasto = Number((subtotal + extra).toFixed(2));
      const billete = totalGasto < 50 ? 50 : 100;
      const vuelta = Number((billete - totalGasto).toFixed(2));
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${cant} lotes de ${c.itemA} a ${formatEsDecimal(precio, 2)} € cada uno y también ${c.itemB} por ${formatEsDecimal(extra, 2)} €. Paga con ${billete} €. ${formatIntrusosVaried(c, slot)} ¿Cuánto dinero le devuelven?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${c.itemA} egiteko ${cant} sorta erosi ditu, bakoitza ${formatEsDecimal(precio, 2)} €-an, eta ${c.itemB} ere bai ${formatEsDecimal(extra, 2)} €-an. ${billete} €-rekin ordaindu du. ${formatIntrusosVaried(c, slot)} Zenbat itzuli diote?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${cant} lots de ${c.itemA} a ${formatEsDecimal(precio, 2)} € cadascun i també ${c.itemB} per ${formatEsDecimal(extra, 2)} €. Paga amb ${billete} €. ${formatIntrusosVaried(c, slot)} Quants diners li tornen?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${cant} lotes de ${c.itemA} a ${formatEsDecimal(precio, 2)} € cada un e tamén ${c.itemB} por ${formatEsDecimal(extra, 2)} €. Paga con ${billete} €. ${formatIntrusosVaried(c, slot)} Cantos cartos lle devolven?`,
          },
          locale
        ),
        datosReales: [`${cant} × ${formatEsDecimal(precio, 2)} €`, `${formatEsDecimal(extra, 2)} €`, `${billete} €`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Vuelta en euros (€)', eu: 'Itzulia eurotan (€)', ca: 'Canvi en euros (€)', gl: 'Volta en euros (€)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Vuelta en euros (€)', `Gasto total (${formatEsDecimal(totalGasto, 2)} €)`, intruso],
            eu: ['Itzulia eurotan (€)', `Gastu osoa (${formatEsDecimal(totalGasto, 2)} €)`, intruso],
            ca: ['Canvi en euros (€)', `Despesa total (${formatEsDecimal(totalGasto, 2)} €)`, intruso],
            gl: ['Volta en euros (€)', `Gasto total (${formatEsDecimal(totalGasto, 2)} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Suma ${cant} × ${formatEsDecimal(precio, 2)} + ${formatEsDecimal(extra, 2)} = ${formatEsDecimal(totalGasto, 2)} € y réstalo de ${billete} €.`,
            eu: `Batu ${cant} × ${formatEsDecimal(precio, 2)} + ${formatEsDecimal(extra, 2)} = ${formatEsDecimal(totalGasto, 2)} € eta kendu ${billete} €-tik.`,
            ca: `Suma ${cant} × ${formatEsDecimal(precio, 2)} + ${formatEsDecimal(extra, 2)} = ${formatEsDecimal(totalGasto, 2)} € i resta-ho de ${billete} €.`,
            gl: `Suma ${cant} × ${formatEsDecimal(precio, 2)} + ${formatEsDecimal(extra, 2)} = ${formatEsDecimal(totalGasto, 2)} € e réstao de ${billete} €.`,
          },
          locale
        ),
        estructuraOpciones: [
          `${billete} − (${cant} × ${formatEsDecimal(precio, 2)} + ${formatEsDecimal(extra, 2)})`,
          `${billete} − ${formatEsDecimal(precio, 2)} − ${formatEsDecimal(extra, 2)}`,
          `${cant} × ${formatEsDecimal(precio, 2)} + ${formatEsDecimal(extra, 2)}`,
        ],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${billete},00 €`, parteA: `${formatEsDecimal(totalGasto, 2)} €`, parteB: '? €' },
        operacionOpciones: [
          `${billete} − ${formatEsDecimal(totalGasto, 2)} = ${formatEsDecimal(vuelta, 2)}`,
          `${billete} − ${formatEsDecimal(subtotal, 2)} = ${formatEsDecimal(billete - subtotal, 2)}`,
          `${billete} + ${formatEsDecimal(totalGasto, 2)} = ${formatEsDecimal(billete + totalGasto, 2)}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: vuelta,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: 'Comprueba sumando el ticket completo:', eu: 'Egiaztatu tiketa batuz:', ca: 'Comprova sumant el tiquet complet:', gl: 'Comproba sumando o tícket completo:' }, locale),
        verificacionOpciones: [
          `${formatEsDecimal(totalGasto, 2)} + ${formatEsDecimal(vuelta, 2)} = ${billete},00 €`,
          `${formatEsDecimal(subtotal, 2)} + ${formatEsDecimal(vuelta, 2)} = ${billete},00 €`,
          `${formatEsDecimal(vuelta, 2)} + ${formatEsDecimal(extra, 2)} = ${billete},00 €`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g5_decimal_ticket', `g5_m${mision.numero}_s${slot}_dec_${cant}_${totalGasto}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 1: {
      // Porcentaje (descuento o incremento 10%/20%/25%/50%)
      const pct = pickOne([10, 20, 25, 50]);
      const basePrecio = pickOne([40, 60, 80, 120, 160, 200].map((v) => v + tierIdx * 20).filter((v) => v !== 100));
      const rebaja = (basePrecio * pct) / 100;
      const finalPrecio = basePrecio - rebaja;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} el equipamiento de ${c.itemA} cuesta ${basePrecio} €, pero hoy tiene un descuento del ${pct}%. ${formatIntrusosVaried(c, slot, true)} ¿Cuál es el precio final tras aplicar el descuento?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.itemA} prestatzeko materialak ${basePrecio} € balio du, baina gaur %${pct}eko deskontua du. ${formatIntrusosVaried(c, slot, true)} Zein da azken prezioa deskontua aplikatu ondoren?`,
            ca: `${pickPlaceIntro(c, slot, locale)} l’equipament de ${c.itemA} costa ${basePrecio} €, però avui té un descompte del ${pct}%. ${formatIntrusosVaried(c, slot, true)} Quin és el preu final després d’aplicar el descompte?`,
            gl: `${pickPlaceIntro(c, slot, locale)} o equipamento de ${c.itemA} custa ${basePrecio} €, pero hoxe ten un desconto do ${pct}%. ${formatIntrusosVaried(c, slot, true)} Cal é o prezo final tras aplicar o desconto?`,
          },
          locale
        ),
        datosReales: [`${basePrecio} €`, `-${pct}%`],
        datosIntrusos: [intruso, intruso2],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Precio final con descuento (€)', eu: 'Azken prezioa deskontuarekin (€)', ca: 'Preu final amb descompte (€)', gl: 'Prezo final con desconto (€)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Precio final con descuento (€)', `Cantidad rebajada (${rebaja} €)`, intruso],
            eu: ['Azken prezioa deskontuarekin (€)', `Jaitsitakoa (${rebaja} €)`, intruso],
            ca: ['Preu final amb descompte (€)', `Quantitat rebaixada (${rebaja} €)`, intruso],
            gl: ['Prezo final con desconto (€)', `Cantidade rebaixada (${rebaja} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `El ${pct}% de ${basePrecio} € es ${rebaja} €; luego restamos ${basePrecio} − ${rebaja}.`,
            eu: `${basePrecio} €-ren %${pct}a ${rebaja} € da; gero ${basePrecio} − ${rebaja} kendu.`,
            ca: `El ${pct}% de ${basePrecio} € és ${rebaja} €; després restem ${basePrecio} − ${rebaja}.`,
            gl: `O ${pct}% de ${basePrecio} € é ${rebaja} €; logo restamos ${basePrecio} − ${rebaja}.`,
          },
          locale
        ),
        estructuraOpciones: [`${basePrecio} − (${pct}% de ${basePrecio})`, `${basePrecio} − ${pct}`, `${basePrecio} + (${pct}% de ${basePrecio})`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `-${rebaja} € (${pct}%)`, parteA: `Antes: ${basePrecio} €`, parteB: 'Ahora: ? €' },
        operacionOpciones: [`${basePrecio} − ${rebaja} = ${finalPrecio}`, `${basePrecio} − ${pct} = ${basePrecio - pct}`, `${basePrecio} + ${rebaja} = ${basePrecio + rebaja}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: finalPrecio,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: 'Comprueba la suma original:', eu: 'Egiaztatu jatorrizko prezioa:', ca: 'Comprova el preu original:', gl: 'Comproba o prezo orixinal:' }, locale),
        verificacionOpciones: [`${finalPrecio} + ${rebaja} = ${basePrecio} €`, `${finalPrecio} + ${pct} = ${basePrecio} €`, `${basePrecio} + ${rebaja} = ${basePrecio + rebaja} €`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'estimacion',
      };
      return buildIdealChallenge('g5_porcentaje', `g5_m${mision.numero}_s${slot}_pct_${basePrecio}_${pct}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 2: {
      // Fracción y resto complementario (cuántos faltan / quedan)
      const den = pickOne([4, 5, 6, 8]);
      const num = randInt(2, den - 1);
      const parte = randInt(8, 16 + tierIdx * 5);
      const total = den * parte;
      const usados = num * parte;
      const restantes = total - usados;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} tenemos ${objCountLabel(total, c, locale)} y ya hemos utilizado ${num}/${den} del total. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} quedan todavía disponibles?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(total, c, locale)} ditugu eta guztizkoaren ${num}/${den} erabili dugu dagoeneko. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} geratzen dira oraindik libre?`,
            ca: `${pickPlaceIntro(c, slot, locale)} tenim ${objCountLabel(total, c, locale)} i ja n’hem utilitzat ${num}/${den} del total. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} queden encara disponibles?`,
            gl: `${pickPlaceIntro(c, slot, locale)} temos ${objCountLabel(total, c, locale)} e xa utilizamos ${num}/${den} do total. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} quedan aínda dispoñibles?`,
          },
          locale
        ),
        datosReales: [objCountLabel(total, c, locale), `${num}/${den}`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} restantes`, eu: `Geratzen diren ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} restants`, gl: `${capFirst(c.objPlural)} restantes` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} restantes`, `Ya utilizados (${usados})`, intruso],
            eu: [`Geratzen diren ${c.objEuStem}ak`, `Erabilita (${usados})`, intruso],
            ca: [`${capFirst(c.objPlural)} restants`, `Ja utilitzats (${usados})`, intruso],
            gl: [`${capFirst(c.objPlural)} restantes`, `Xa utilizados (${usados})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Pregunta por los que QUEDAN (${den - num}/${den}), no por los ${num}/${den} usados.`,
            eu: `GERATZEN direnez galdetzen du (${den - num}/${den}), ez erabilitakoez (${num}/${den}).`,
            ca: `Pregunta pels que QUEDEN (${den - num}/${den}), no pels ${num}/${den} utilitzats.`,
            gl: `Pregunta polos que QUEDAN (${den - num}/${den}), non polos ${num}/${den} utilizados.`,
          },
          locale
        ),
        estructuraOpciones: [`${total} − ((${total} ÷ ${den}) × ${num})`, `(${total} ÷ ${den}) × ${num}`, `${total} ÷ ${den}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${total}`, parteA: `${usados} (${num}/${den})`, parteB: `? (${den - num}/${den})` },
        operacionOpciones: [`${total} − ${usados} = ${restantes}`, `${total} ÷ ${den} = ${parte}`, `${total} − ${den} = ${total - den}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: restantes,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Suma utilizados y restantes:', eu: 'Batu erabilitakoak eta geratzen direnak:', ca: 'Suma utilitzats i restants:', gl: 'Suma utilizados e restantes:' }, locale),
        verificacionOpciones: [`${usados} + ${restantes} = ${total}`, `${parte} + ${restantes} = ${total}`, `${total} + ${usados} = ${total + usados}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g5_frac_comp', `g5_m${mision.numero}_s${slot}_fc_${total}_${num}_${den}`, p, { kind: 'fraccion', numerador: num, denominador: den, etiqueta: `${num}/${den} · ?/${den}` }, 2, locale);
    }

    case 3: {
      // Proporcionalidad / reducción a la unidad
      const cant1 = pickOne([3, 4, 5, 6]);
      const cant2 = pickOne([7, 8, 9, 10]);
      const unitVal = randInt(4, 9 + tierIdx * 3);
      const coste1 = cant1 * unitVal;
      const coste2 = cant2 * unitVal;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(cant1, c, locale)} completos contienen exactamente ${objCountLabel(coste1, c, locale)}. ${formatIntrusosVaried(c, slot)} Si todos son iguales, ${howManyPlural(c, locale)} habrá en ${contCountLabel(cant2, c, locale)}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(cant1, c, locale)} osotan ${objCountLabel(coste1, c, locale)} daude zehazki. ${formatIntrusosVaried(c, slot)} Denak berdinak badira, ${howManyPlural(c, locale)} egongo dira ${contCountLabel(cant2, c, locale)}tan?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(cant1, c, locale)} complets contenen exactament ${objCountLabel(coste1, c, locale)}. ${formatIntrusosVaried(c, slot)} Si tots són iguals, ${howManyPlural(c, locale)} hi haurà en ${contCountLabel(cant2, c, locale)}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(cant1, c, locale)} completos conteñen exactamente ${objCountLabel(coste1, c, locale)}. ${formatIntrusosVaried(c, slot)} Se todos son iguais, ${howManyPlural(c, locale)} haberá en ${contCountLabel(cant2, c, locale)}?`,
          },
          locale
        ),
        datosReales: [`${contCountLabel(cant1, c, locale)} → ${coste1}`, contCountLabel(cant2, c, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} en ${cant2} ${c.contPlural}`, eu: `${cant2} ${c.contEuStem}etan daudenak`, ca: `${capFirst(c.objPlural)} en ${cant2} ${c.contPlural}`, gl: `${capFirst(c.objPlural)} en ${cant2} ${c.contPlural}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} en ${cant2} ${c.contPlural}`, `Por cada ${c.contSingular} (${unitVal})`, intruso],
            eu: [`${cant2} ${c.contEuStem}etan daudenak`, `${capFirst(c.contEuStem)} bakoitzean (${unitVal})`, intruso],
            ca: [`${capFirst(c.objPlural)} en ${cant2} ${c.contPlural}`, `Per cada ${c.contSingular} (${unitVal})`, intruso],
            gl: [`${capFirst(c.objPlural)} en ${cant2} ${c.contPlural}`, `Por cada ${c.contSingular} (${unitVal})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Reducción a la unidad: primero halla cuánto hay en 1 (${coste1} ÷ ${cant1} = ${unitVal}) y multiplica por ${cant2}.`,
            eu: `Unitatera laburtzea: lehenik aurkitu 1ean zenbat dagoen (${coste1} ÷ ${cant1} = ${unitVal}) eta biderkatu ${cant2}rekin.`,
            ca: `Reducció a la unitat: primer troba quant n’hi ha en 1 (${coste1} ÷ ${cant1} = ${unitVal}) i multiplica per ${cant2}.`,
            gl: `Redución á unidade: primeiro acha canto hai en 1 (${coste1} ÷ ${cant1} = ${unitVal}) e multiplica por ${cant2}.`,
          },
          locale
        ),
        estructuraOpciones: [`(${coste1} ÷ ${cant1}) × ${cant2}`, `${coste1} + ${cant2}`, `(${coste1} ÷ ${cant2}) × ${cant1}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: '?',
          parteA: contCountLabel(cant2, c, locale),
          parteB: `${unitVal} / 1`,
          gruposCount: cant2,
        },
        operacionOpciones: [`(${coste1} ÷ ${cant1}) × ${cant2} = ${coste2}`, `${coste1} + ${cant2} = ${coste1 + cant2}`, `${coste1} × ${cant2} = ${coste1 * cant2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: coste2,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la proporción unitaria:', eu: 'Egiaztatu unitate-proportzioa:', ca: 'Comprova la proporció unitària:', gl: 'Comproba a proporción unitaria:' }, locale),
        verificacionOpciones: [`${coste2} ÷ ${cant2} = ${unitVal} (= ${coste1} ÷ ${cant1})`, `${coste1} + ${coste2} = ${coste1 + coste2}`, `${cant1} × ${cant2} = ${cant1 * cant2}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g5_proporcionalidad', `g5_m${mision.numero}_s${slot}_pr_${cant1}_${cant2}_${unitVal}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 4: {
      // Área del triángulo ((base × altura) ÷ 2)
      const baseM = randInt(8, 18 + tierIdx * 3) * 2;
      const alturaM = randInt(6, 15 + tierIdx * 2);
      const area = (baseM * alturaM) / 2;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} diseñamos un panel triangular para ${c.medidaCtx} con ${baseM} cm de base y ${alturaM} cm de altura. ${formatIntrusosVaried(c, slot)} ¿Cuántos cm² de área tiene el triángulo?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euRako(c.medidaCtx)} panel triangeluar bat diseinatu dugu: oinarria ${baseM} cm eta altuera ${alturaM} cm. ${formatIntrusosVaried(c, slot)} Zenbat cm²-ko azalera du triangeluak?`,
            ca: `${pickPlaceIntro(c, slot, locale)} dissenyem un panell triangular ${caPerA(c.medidaCtx)} amb ${baseM} cm de base i ${alturaM} cm d’altura. ${formatIntrusosVaried(c, slot)} Quants cm² d’àrea té el triangle?`,
            gl: `${pickPlaceIntro(c, slot, locale)} deseñamos un panel triangular para ${c.medidaCtx} con ${baseM} cm de base e ${alturaM} cm de altura. ${formatIntrusosVaried(c, slot)} Cantos cm² de área ten o triángulo?`,
          },
          locale
        ),
        datosReales: [`Base: ${baseM} cm`, pickL({ es: `Altura: ${alturaM} cm`, eu: `Altuera: ${alturaM} cm`, ca: `Altura: ${alturaM} cm`, gl: `Altura: ${alturaM} cm` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Área del triángulo (cm²)', eu: 'Triangeluaren azalera (cm²)', ca: 'Àrea del triangle (cm²)', gl: 'Área do triángulo (cm²)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Área del triángulo (cm²)', `Área del rectángulo (${baseM * alturaM} cm²)`, intruso],
            eu: ['Triangeluaren azalera (cm²)', `Laukizuzenaren azalera (${baseM * alturaM} cm²)`, intruso],
            ca: ['Àrea del triangle (cm²)', `Àrea del rectangle (${baseM * alturaM} cm²)`, intruso],
            gl: ['Área do triángulo (cm²)', `Área do rectángulo (${baseM * alturaM} cm²)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Un triángulo es la mitad de un rectángulo: (base × altura) ÷ 2.`,
            eu: `Triangelua laukizuzenaren erdia da: (oinarria × altuera) ÷ 2.`,
            ca: `Un triangle és la meitat d’un rectangle: (base × altura) ÷ 2.`,
            gl: `Un triángulo é a metade dun rectángulo: (base × altura) ÷ 2.`,
          },
          locale
        ),
        estructuraOpciones: [`(${baseM} × ${alturaM}) ÷ 2`, `${baseM} × ${alturaM}`, `(${baseM} + ${alturaM}) × 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${baseM * alturaM} cm² (rect.)`, parteA: `? cm²`, parteB: `? cm²` },
        operacionOpciones: [`(${baseM} × ${alturaM}) ÷ 2 = ${area}`, `${baseM} × ${alturaM} = ${baseM * alturaM}`, `${baseM} + ${alturaM} = ${baseM + alturaM}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: area,
        unidadResultado: 'cm²',
        preguntaVerificacion: pickL({ es: 'Comprueba duplicando el triángulo:', eu: 'Egiaztatu triangelua bikoiztuz:', ca: 'Comprova duplicant el triangle:', gl: 'Comproba duplicando o triángulo:' }, locale),
        verificacionOpciones: [`${area} × 2 = ${baseM * alturaM} (= ${baseM} × ${alturaM})`, `${area} + ${baseM} = ${area + baseM}`, `${baseM} + ${alturaM} = ${area}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g5_area_triangulo', `g5_m${mision.numero}_s${slot}_tri_${baseM}_${alturaM}`, p, { kind: 'geometria_grid', base: baseM, altura: alturaM, unidad: 'cm', figura: 'triangulo' }, 2, locale);
    }

    case 5: {
      // Conversión de capacidad (L -> mL) y reparto en envases con resto
      const litros = pickOne([2.4, 3, 3.6, 4.5]) + (tierIdx >= 2 ? 1.5 : 0);
      const totalMl = Math.round(litros * 1000);
      const envaseMl = pickOne([250, 300, 400, 500]);
      const envases = Math.floor(totalMl / envaseMl);
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} medimos ${c.medidaCtx}: tenemos un recipiente con ${formatEsDecimal(litros, 1)} litros y llenamos botellas de ${envaseMl} mL. ${formatIntrusosVaried(c, slot)} ¿Cuántas botellas completas podemos llenar?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} neurtzen dugu: ${formatEsDecimal(litros, 1)} litroko ontzi bat dugu eta ${envaseMl} mL-ko botilak betetzen ditugu. ${formatIntrusosVaried(c, slot)} Zenbat botila oso bete ditzakegu?`,
            ca: `${pickPlaceIntro(c, slot, locale)} mesurem ${c.medidaCtx}: tenim un recipient amb ${formatEsDecimal(litros, 1)} litres i omplim ampolles de ${envaseMl} mL. ${formatIntrusosVaried(c, slot)} Quantes ampolles completes podem omplir?`,
            gl: `${pickPlaceIntro(c, slot, locale)} medimos ${c.medidaCtx}: temos un recipiente con ${formatEsDecimal(litros, 1)} litros e enchemos botellas de ${envaseMl} mL. ${formatIntrusosVaried(c, slot)} Cantas botellas completas podemos encher?`,
          },
          locale
        ),
        datosReales: [`${formatEsDecimal(litros, 1)} L (${formatEsNumber(totalMl)} mL)`, `${envaseMl} mL / u.`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Botellas completas', eu: 'Botila osoak', ca: 'Ampolles completes', gl: 'Botellas completas' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Botellas completas', `Capacidad total (${formatEsDecimal(litros, 1)} L)`, intruso],
            eu: ['Botila osoak', `Edukiera osoa (${formatEsDecimal(litros, 1)} L)`, intruso],
            ca: ['Ampolles completes', `Capacitat total (${formatEsDecimal(litros, 1)} L)`, intruso],
            gl: ['Botellas completas', `Capacidade total (${formatEsDecimal(litros, 1)} L)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Convierte primero litros a mililitros (× 1.000): ${formatEsNumber(totalMl)} mL ÷ ${envaseMl} mL.`,
            eu: `Bihurtu lehenik litroak mililitrotara (× 1.000): ${formatEsNumber(totalMl)} mL ÷ ${envaseMl} mL.`,
            ca: `Converteix primer litres a mil·lilitres (× 1.000): ${formatEsNumber(totalMl)} mL ÷ ${envaseMl} mL.`,
            gl: `Converte primeiro litros a mililitros (× 1.000): ${formatEsNumber(totalMl)} mL ÷ ${envaseMl} mL.`,
          },
          locale
        ),
        estructuraOpciones: [`(${formatEsDecimal(litros, 1)} × 1.000) ÷ ${envaseMl}`, `${formatEsDecimal(litros, 1)} ÷ ${envaseMl}`, `${totalMl} × ${envaseMl}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: `${formatEsNumber(totalMl)} mL`,
          parteA: `? botellas`,
          parteB: `${envaseMl} mL`,
          gruposCount: Math.min(10, Math.max(2, envases)),
        },
        operacionOpciones: [
          `${formatEsNumber(totalMl)} ÷ ${envaseMl} = ${envases}`,
          `${formatEsNumber(Math.round(litros * 100))} ÷ ${envaseMl} = ${Math.floor((litros * 100) / envaseMl)}`,
          `${envases} + 4 = ${envases + 4}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: envases,
        unidadResultado: pickL({ es: 'botellas', eu: 'botila', ca: 'ampolles', gl: 'botellas' }, locale),
        preguntaVerificacion: pickL({ es: 'Comprueba multiplicando:', eu: 'Egiaztatu biderkatuz:', ca: 'Comprova multiplicant:', gl: 'Comproba multiplicando:' }, locale),
        verificacionOpciones: [
          `${envases} × ${envaseMl} = ${formatEsNumber(envases * envaseMl)} mL ≤ ${formatEsNumber(totalMl)} mL`,
          `${envases} + ${envaseMl} = ${envases + envaseMl}`,
          `${totalMl} × ${envaseMl} = ${totalMl * envaseMl}`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g5_cap_envases', `g5_m${mision.numero}_s${slot}_cap_${totalMl}_${envaseMl}`, p, { kind: 'medida_equivalencia', valIzq: `${formatEsDecimal(litros, 1)} L`, valDer: `${formatEsNumber(totalMl)} mL`, etiqueta: 'L → mL' }, 2, locale);
    }

    case 6: {
      // Recta numérica decimal en 2 etapas: cuánto falta
      const meta = randInt(12, 22 + tierIdx * 4);
      const e1 = Number((randInt(3, 6) + pickOne([0.25, 0.5, 0.75])).toFixed(2));
      const e2 = Number((randInt(2, 5) + pickOne([0.25, 0.5])).toFixed(2));
      const hecho = Number((e1 + e2).toFixed(2));
      const falta = Number((meta - hecho).toFixed(2));
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} la meta de ${c.medidaCtx} es ${meta} km. En la primera parte cubrimos ${formatEsDecimal(e1, 2)} km y en la segunda ${formatEsDecimal(e2, 2)} km. ${formatIntrusosVaried(c, slot)} ¿Cuántos kilómetros faltan para llegar a la meta?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} helburua ${meta} km da. Lehen zatian ${formatEsDecimal(e1, 2)} km eta bigarrenean ${formatEsDecimal(e2, 2)} km egin ditugu. ${formatIntrusosVaried(c, slot)} Zenbat kilometro falta dira helburura iristeko?`,
            ca: `${pickPlaceIntro(c, slot, locale)} la meta de ${c.medidaCtx} és ${meta} km. En la primera part cobrim ${formatEsDecimal(e1, 2)} km i en la segona ${formatEsDecimal(e2, 2)} km. ${formatIntrusosVaried(c, slot)} Quants quilòmetres falten per arribar a la meta?`,
            gl: `${pickPlaceIntro(c, slot, locale)} a meta de ${c.medidaCtx} é ${meta} km. Na primeira parte cubrimos ${formatEsDecimal(e1, 2)} km e na segunda ${formatEsDecimal(e2, 2)} km. ${formatIntrusosVaried(c, slot)} Cantos quilómetros faltan para chegar á meta?`,
          },
          locale
        ),
        datosReales: [`${meta} km`, `${formatEsDecimal(e1, 2)} km`, `${formatEsDecimal(e2, 2)} km`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Kilómetros que faltan', eu: 'Falta diren kilometroak', ca: 'Quilòmetres que falten', gl: 'Quilómetros que faltan' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Kilómetros que faltan', `Tramo cubierto (${formatEsDecimal(hecho, 2)} km)`, intruso],
            eu: ['Falta diren kilometroak', `Egindakoa (${formatEsDecimal(hecho, 2)} km)`, intruso],
            ca: ['Quilòmetres que falten', `Tram cobert (${formatEsDecimal(hecho, 2)} km)`, intruso],
            gl: ['Quilómetros que faltan', `Tramo cuberto (${formatEsDecimal(hecho, 2)} km)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Suma ambas etapas (${formatEsDecimal(hecho, 2)} km) y halla cuánto falta hasta ${meta} km.`,
            eu: `Batu bi etapak (${formatEsDecimal(hecho, 2)} km) eta kalkulatu ${meta} km-ra arte zenbat falta den.`,
            ca: `Suma totes dues etapes (${formatEsDecimal(hecho, 2)} km) i troba quant falta fins a ${meta} km.`,
            gl: `Suma ambas etapas (${formatEsDecimal(hecho, 2)} km) e acha canto falta ata ${meta} km.`,
          },
          locale
        ),
        estructuraOpciones: [`${meta} − (${formatEsDecimal(e1, 2)} + ${formatEsDecimal(e2, 2)})`, `${meta} − ${formatEsDecimal(e1, 2)}`, `${formatEsDecimal(e1, 2)} + ${formatEsDecimal(e2, 2)}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${meta} km`, parteA: `${formatEsDecimal(hecho, 2)} km`, salto: '+ ? km' },
        operacionOpciones: [
          `${meta} − ${formatEsDecimal(hecho, 2)} = ${formatEsDecimal(falta, 2)}`,
          `${meta} − ${formatEsDecimal(e1, 2)} = ${formatEsDecimal(meta - e1, 2)}`,
          `${meta} + ${formatEsDecimal(hecho, 2)} = ${formatEsDecimal(meta + hecho, 2)}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: falta,
        unidadResultado: 'km',
        preguntaVerificacion: pickL({ es: 'Comprueba la suma decimal:', eu: 'Egiaztatu batuketa hamartarra:', ca: 'Comprova la suma decimal:', gl: 'Comproba a suma decimal:' }, locale),
        verificacionOpciones: [
          `${formatEsDecimal(e1, 2)} + ${formatEsDecimal(e2, 2)} + ${formatEsDecimal(falta, 2)} = ${meta},00 km`,
          `${formatEsDecimal(hecho, 2)} + ${meta} = ${formatEsDecimal(meta + hecho, 2)} km`,
          `${formatEsDecimal(e1, 2)} − ${formatEsDecimal(e2, 2)} = ${formatEsDecimal(e1 - e2, 2)} km`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g5_recta_dec', `g5_m${mision.numero}_s${slot}_rd_${hecho}_${meta}`, p, {
        kind: 'recta_salto',
        inicio: hecho,
        salto: falta,
        op: 'suma',
        ocultar: 'salto',
        etiquetaInicio: `${formatEsDecimal(hecho, 2)} km`,
        etiquetaSalto: '+ ? km',
        etiquetaFin: `${meta},00 km`,
      }, 2, locale);
    }

    default: {
      // Dato faltante temático
      const basePrecio = randInt(40, 90);
      const pctSup = 25;
      const finalSup = Number(((basePrecio * (100 - pctSup)) / 100).toFixed(2));
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${c.itemA} costaba ${basePrecio} €, pero hoy aplicaron un descuento especial de temporada. ${formatIntrusosVaried(c, slot)} ¿Cuánto cuesta ahora con el descuento?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.itemA} lehen ${basePrecio} € balio zuen, baina gaur denboraldiko deskontu berezia jarri diote. ${formatIntrusosVaried(c, slot)} Zenbat balio du orain deskontuarekin?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${c.itemA} costava ${basePrecio} €, però avui hi han aplicat un descompte especial de temporada. ${formatIntrusosVaried(c, slot)} Quant costa ara amb el descompte?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${c.itemA} custaba ${basePrecio} €, pero hoxe aplicaron un desconto especial de tempada. ${formatIntrusosVaried(c, slot)} Canto custa agora co desconto?`,
          },
          locale
        ),
        datosReales: [`${basePrecio} €`],
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: 'Falta saber qué porcentaje (%) o cantidad de euros se descuenta.',
            eu: 'Zein ehuneko (%) edo zenbat euro deskontatzen diren jakitea falta da.',
            ca: 'Falta saber quin percentatge (%) o quantitat d’euros es descompta.',
            gl: 'Falta saber que porcentaxe (%) ou cantidade de euros se desconta.',
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`El porcentaje o importe del descuento (ej. ${pctSup}%)`, intruso, 'El horario de cierre'],
            eu: [`Deskontuaren ehunekoa edo zenbatekoa (adib. %${pctSup})`, intruso, 'Itxiera-ordua'],
            ca: [`El percentatge o import del descompte (ex. ${pctSup}%)`, intruso, 'L’horari de tancament'],
            gl: [`A porcentaxe ou importe do desconto (ex. ${pctSup}%)`, intruso, 'O horario de peche'],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: 'Precio final (€)', eu: 'Azken prezioa (€)', ca: 'Preu final (€)', gl: 'Prezo final (€)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Precio final (€)', `Precio original (${basePrecio} €)`, intruso],
            eu: ['Azken prezioa (€)', `Hasierako prezioa (${basePrecio} €)`, intruso],
            ca: ['Preu final (€)', `Preu original (${basePrecio} €)`, intruso],
            gl: ['Prezo final (€)', `Prezo orixinal (${basePrecio} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `No indica el porcentaje. Si suponemos un ${pctSup}% de ${basePrecio} €, calculamos el nuevo precio.`,
            eu: `Ez du ehunekoa zehazten. ${basePrecio} €-ren %${pctSup}a suposatuz, prezio berria kalkulatzen dugu.`,
            ca: `No indica el percentatge. Si suposem un ${pctSup}% de ${basePrecio} €, calculem el nou preu.`,
            gl: `Non indica a porcentaxe. Se supomos un ${pctSup}% de ${basePrecio} €, calculamos o novo prezo.`,
          },
          locale
        ),
        estructuraOpciones: [`${basePrecio} − (${pctSup}% de ${basePrecio})`, `${basePrecio} + ${pctSup}`, `${basePrecio} ÷ 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${basePrecio} €`, salto: `− ${pctSup}% (?)` },
        operacionOpciones: [
          `${basePrecio} − (${basePrecio} × 0,25) = ${finalSup}`,
          `${basePrecio} − 25 = ${basePrecio - 25}`,
          `${basePrecio} + 25 = ${basePrecio + 25}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: finalSup,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: '¿Qué faltaba para poder resolverlo directamente?', eu: 'Zer falta zen zuzenean ebazteko?', ca: 'Què faltava per poder resoldre’l directament?', gl: 'Que faltaba para poder resolvelo directamente?' }, locale),
        verificacionOpciones: pickL(
          {
            es: ['Conocer el valor del descuento', 'Multiplicar por el intruso', 'Dividir entre cero'],
            eu: ['Deskontuaren balioa ezagutzea', 'Datu arrotzarekin biderkatzea', 'Zerorekin zatitzea'],
            ca: ['Conèixer el valor del descompte', 'Multiplicar per l’intrús', 'Dividir entre zero'],
            gl: ['Coñecer o valor do desconto', 'Multiplicar polo intruso', 'Dividir entre cero'],
          },
          locale
        ),
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g5_falta_dato', `g5_m${mision.numero}_s${slot}_fd_${basePrecio}`, p, { kind: 'recta_salto', inicio: basePrecio, salto: Math.round(basePrecio * 0.25), op: 'resta' }, 2, locale);
    }
  }
}

// ============================================================================
// 6.º PRIMARIA — 8 ESTRATEGIAS VARIADAS DENTRO DEL TEMA DE CADA MISIÓN
// ============================================================================
export function makeGrade6IdealCase(
  mision: LaboratorioIdealMision,
  slot: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  const { locale, c, tierIdx, intruso, intruso2 } = res;
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre] = pickNames(locale);
  const mode = (slot + mision.numero) % 8;

  switch (mode) {
    case 0: {
      // Descuento + IVA / tasa añadida (2 porcentajes encadenados con resultado limpio)
      const basePrecio = pickOne([150, 200, 250, 300]) + tierIdx * 50;
      const descPct = 20;
      const trasDesc = Math.round(basePrecio * (1 - descPct / 100));
      const ivaPct = 10;
      const finalPrecio = Math.round(trasDesc * (1 + ivaPct / 100));
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} el lote de ${c.itemA} marca ${basePrecio} €. Primero aplican un ${descPct}% de descuento y al importe resultante le suman un ${ivaPct}% de tasa. ${formatIntrusosVaried(c, slot, true)} ¿Cuál es el precio final?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.itemA} sortak ${basePrecio} € markatzen du. Lehenik %${descPct}eko deskontua aplikatzen diote eta ondoriozko kopuruari %${ivaPct}eko tasa gehitzen zaio. ${formatIntrusosVaried(c, slot, true)} Zein da azken prezioa?`,
            ca: `${pickPlaceIntro(c, slot, locale)} el lot de ${c.itemA} marca ${basePrecio} €. Primer hi apliquen un ${descPct}% de descompte i a l’import resultant li sumen un ${ivaPct}% de taxa. ${formatIntrusosVaried(c, slot, true)} Quin és el preu final?`,
            gl: `${pickPlaceIntro(c, slot, locale)} o lote de ${c.itemA} marca ${basePrecio} €. Primeiro aplican un ${descPct}% de desconto e ao importe resultante súmanlle un ${ivaPct}% de taxa. ${formatIntrusosVaried(c, slot, true)} Cal é o prezo final?`,
          },
          locale
        ),
        datosReales: [`${basePrecio} €`, `-${descPct}%`, `+${ivaPct}%`],
        datosIntrusos: [intruso, intruso2],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Precio final (€)', eu: 'Azken prezioa (€)', ca: 'Preu final (€)', gl: 'Prezo final (€)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Precio final (€)', `Precio tras descuento (${trasDesc} €)`, intruso],
            eu: ['Azken prezioa (€)', `Deskontuaren ondorengoa (${trasDesc} €)`, intruso],
            ca: ['Preu final (€)', `Preu amb descompte (${trasDesc} €)`, intruso],
            gl: ['Prezo final (€)', `Prezo tras desconto (${trasDesc} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `No se restan los porcentajes entre sí: primero −${descPct}% (${trasDesc} €), luego +${ivaPct}% sobre ${trasDesc} €.`,
            eu: `Ehunekoak ez dira zuzenean kentzen: lehenik −%${descPct} (${trasDesc} €), gero +%${ivaPct} (${trasDesc} €-ri).`,
            ca: `No es resten els percentatges entre si: primer −${descPct}% (${trasDesc} €), després +${ivaPct}% sobre ${trasDesc} €.`,
            gl: `Non se restan as porcentaxes entre si: primeiro −${descPct}% (${trasDesc} €), logo +${ivaPct}% sobre ${trasDesc} €.`,
          },
          locale
        ),
        estructuraOpciones: [
          `(${basePrecio} × 0,80) × 1,10`,
          `${basePrecio} × (1 − 0,10)`,
          `${basePrecio} − ${descPct} + ${ivaPct}`,
        ],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `? €`, parteA: `Tras -${descPct}%: ${trasDesc} €`, parteB: `+${ivaPct}%` },
        operacionOpciones: [
          `${trasDesc} + ${Math.round(trasDesc * 0.1)} = ${finalPrecio}`,
          `${basePrecio} − ${Math.round(basePrecio * 0.1)} = ${Math.round(basePrecio * 0.9)}`,
          `${basePrecio} − 10 = ${basePrecio - 10}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: finalPrecio,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: 'Comprueba los dos pasos:', eu: 'Egiaztatu bi urratsak:', ca: 'Comprova tots dos passos:', gl: 'Comproba os dous pasos:' }, locale),
        verificacionOpciones: [
          `${basePrecio} → ${trasDesc} € → ${finalPrecio} €`,
          `${basePrecio} − ${descPct} = ${basePrecio - descPct} €`,
          `${trasDesc} − ${ivaPct} = ${trasDesc - ivaPct} €`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'estimacion',
      };
      return buildIdealChallenge('g6_doble_pct', `g6_m${mision.numero}_s${slot}_pct2_${basePrecio}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 1: {
      // Suma de dos fracciones distintas y resto complementario
      const mult = randInt(4, 9 + tierIdx * 3);
      const total = 12 * mult;
      const p1 = total / 3; // 1/3
      const p2 = total / 4; // 1/4
      const usados = p1 + p2; // 7/12
      const quedan = total - usados; // 5/12
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} disponemos de ${objCountLabel(total, c, locale)}. Dedicamos 1/3 a ${c.itemA} y 1/4 a ${c.itemB}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} quedan libres sin asignar?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(total, c, locale)} ditugu. 1/3 ${euRako(c.itemA)} eta 1/4 ${euRako(c.itemB)} erabili ditugu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} geratzen dira esleitu gabe?`,
            ca: `${pickPlaceIntro(c, slot, locale)} disposem de ${objCountLabel(total, c, locale)}. Dediquem 1/3 a ${c.itemA} i 1/4 a ${c.itemB}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} queden lliures sense assignar?`,
            gl: `${pickPlaceIntro(c, slot, locale)} dispoñemos de ${objCountLabel(total, c, locale)}. Dedicamos 1/3 a ${c.itemA} e 1/4 a ${c.itemB}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} quedan libres sen asignar?`,
          },
          locale
        ),
        datosReales: [objCountLabel(total, c, locale), '1/3', '1/4'],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} sin asignar`, eu: `Esleitu gabeko ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} sense assignar`, gl: `${capFirst(c.objPlural)} sen asignar` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} sin asignar`, `Suma usada (${usados})`, intruso],
            eu: [`Esleitu gabeko ${c.objEuStem}ak`, `Erabilitakoa (${usados})`, intruso],
            ca: [`${capFirst(c.objPlural)} sense assignar`, `Suma usada (${usados})`, intruso],
            gl: [`${capFirst(c.objPlural)} sen asignar`, `Suma usada (${usados})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `1/3 (${p1}) + 1/4 (${p2}) = 7/12 (${usados}); falta por asignar 5/12 = ${quedan}.`,
            eu: `1/3 (${p1}) + 1/4 (${p2}) = 7/12 (${usados}); falta da 5/12 = ${quedan}.`,
            ca: `1/3 (${p1}) + 1/4 (${p2}) = 7/12 (${usados}); resta 5/12 = ${quedan}.`,
            gl: `1/3 (${p1}) + 1/4 (${p2}) = 7/12 (${usados}); queda 5/12 = ${quedan}.`,
          },
          locale
        ),
        estructuraOpciones: [`${total} − (${total}÷3 + ${total}÷4)`, `${total} ÷ 3 + ${total} ÷ 4`, `${total} ÷ 7`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${total}`, parteA: `${p1} + ${p2} (7/12)`, parteB: `? (5/12)` },
        operacionOpciones: [`${total} − (${p1} + ${p2}) = ${quedan}`, `${p1} + ${p2} = ${usados}`, `${total} ÷ 4 = ${p2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: quedan,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Suma las tres fracciones del total:', eu: 'Batu guztizkoaren hiru zatiak:', ca: 'Suma les tres fraccions del total:', gl: 'Suma as tres fraccións do total:' }, locale),
        verificacionOpciones: [`${p1} + ${p2} + ${quedan} = ${total}`, `${p1} + ${p2} = ${total}`, `${quedan} × 2 = ${total}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'estimacion',
      };
      return buildIdealChallenge('g6_frac_resto', `g6_m${mision.numero}_s${slot}_fr_${total}`, p, {
        kind: 'fraccion',
        numerador: 7,
        denominador: 12,
        ocultarEtiquetas: true,
        etiqueta: '1/3 + 1/4 → ?/12',
      }, 2, locale);
    }

    case 2: {
      // Escala / comparación de tasas unitarias
      const escala = pickOne([50, 100, 200, 250]) * (tierIdx >= 2 ? 2 : 1);
      const planoCm = randInt(4, 9);
      const realM = (planoCm * escala) / 100;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} revisamos el plano de ${c.medidaCtx} a escala 1:${escala}. Un tramo mide ${planoCm} cm en el papel. ${formatIntrusosVaried(c, slot)} ¿Cuántos metros mide en la realidad?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} planoan 1:${escala} eskalan begiratzen dugu. Zati batek ${planoCm} cm neurtzen du paperean. ${formatIntrusosVaried(c, slot)} Zenbat metro neurtzen du errealitatean?`,
            ca: `${pickPlaceIntro(c, slot, locale)} revisem el plànol de ${c.medidaCtx} a escala 1:${escala}. Un tram mesura ${planoCm} cm al paper. ${formatIntrusosVaried(c, slot)} Quants metres mesura a la realitat?`,
            gl: `${pickPlaceIntro(c, slot, locale)} revisamos o plano de ${c.medidaCtx} a escala 1:${escala}. Un tramo mide ${planoCm} cm no papel. ${formatIntrusosVaried(c, slot)} Cantos metros mide na realidade?`,
          },
          locale
        ),
        datosReales: [`Escala 1:${escala}`, `${planoCm} cm`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Longitud real en metros', eu: 'Benetako luzera metrotan', ca: 'Longitud real en metres', gl: 'Lonxitude real en metros' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Longitud real en metros', `Medida en plano (${planoCm} cm)`, intruso],
            eu: ['Benetako luzera metrotan', `Planoko neurria (${planoCm} cm)`, intruso],
            ca: ['Longitud real en metres', `Mida al plànol (${planoCm} cm)`, intruso],
            gl: ['Lonxitude real en metros', `Medida no plano (${planoCm} cm)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Multiplica ${planoCm} × ${escala} = ${planoCm * escala} cm y divide entre 100 para pasar a metros.`,
            eu: `Biderkatu ${planoCm} × ${escala} = ${planoCm * escala} cm eta zatitu 100ekin metrotara pasatzeko.`,
            ca: `Multiplica ${planoCm} × ${escala} = ${planoCm * escala} cm i divideix entre 100 per passar a metres.`,
            gl: `Multiplica ${planoCm} × ${escala} = ${planoCm * escala} cm e divide entre 100 para pasar a metros.`,
          },
          locale
        ),
        estructuraOpciones: [`(${planoCm} × ${escala}) ÷ 100`, `${planoCm} × ${escala}`, `${escala} ÷ ${planoCm}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `× ${escala}`, parteA: `Real: ? m`, parteB: `Plano: ${planoCm} cm` },
        operacionOpciones: [
          `(${planoCm} × ${escala}) ÷ 100 = ${realM}`,
          `${planoCm} × ${escala} = ${planoCm * escala}`,
          `${planoCm} + ${escala} = ${planoCm + escala}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: realM,
        unidadResultado: 'm',
        preguntaVerificacion: pickL({ es: 'Comprueba convirtiendo a cm:', eu: 'Egiaztatu cm-tara pasatuz:', ca: 'Comprova convertint a cm:', gl: 'Comproba convertendo a cm:' }, locale),
        verificacionOpciones: [
          `${realM} m = ${realM * 100} cm (= ${planoCm} × ${escala})`,
          `${realM} m = ${realM * 10} cm`,
          `${planoCm} × 100 = ${planoCm * 100} m`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g6_escala', `g6_m${mision.numero}_s${slot}_esc_${planoCm}_${escala}`, p, { kind: 'medida_equivalencia', valIzq: `${planoCm} cm × ${escala}`, valDer: `${realM} m`, etiqueta: `1:${escala} (÷ 100)` }, 2, locale);
    }

    case 3: {
      // Mínimo común múltiplo (m.c.m.) de coincidencias en horarios
      const [intA, intB, mcm] = pickOne([
        [12, 15, 60],
        [15, 20, 60],
        [20, 30, 60],
        [12, 18, 36],
        [15, 25, 75],
      ]);
      const startH = randInt(9, 15);
      const startTot = startH * 60;
      const endTot = startTot + mcm;
      const startStr = formatTimeHHMM(startTot);
      const endStr = formatTimeHHMM(endTot);
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} a las ${startStr} salen a la vez el turno A con salidas cada ${intA} minutos y el turno B con salidas cada ${intB} minutos. ${formatIntrusosVaried(c, slot)} ¿Dentro de cuántos minutos volverán a coincidir exactamente juntos?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${startStr}ean aldi berean abiatzen dira ${intA} minuturo ateratzen den A txanda eta ${intB} minuturo ateratzen den B txanda. ${formatIntrusosVaried(c, slot)} Zenbat minutu barru elkartuko dira berriro?`,
            ca: `${pickPlaceIntro(c, slot, locale)} a les ${startStr} surten alhora el torn A que passa cada ${intA} minuts i el torn B que passa cada ${intB} minuts. ${formatIntrusosVaried(c, slot)} D’aquí a quants minuts tornaran a coincidir exactament junts?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ás ${startStr} saen á vez a quenda A que sae cada ${intA} minutos e a quenda B que sae cada ${intB} minutos. ${formatIntrusosVaried(c, slot)} Dentro de cantos minutos volverán coincidir exactamente xuntos?`,
          },
          locale
        ),
        datosReales: [`${intA} min`, `${intB} min`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Minutos hasta la próxima coincidencia', eu: 'Hurrengo bat-egiterako minutuak', ca: 'Minuts fins a la propera coincidència', gl: 'Minutos ata a próxima coincidencia' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Minutos hasta la próxima coincidencia', `Suma (${intA + intB} min)`, intruso],
            eu: ['Hurrengo bat-egiterako minutuak', `Batura (${intA + intB} min)`, intruso],
            ca: ['Minuts fins a la propera coincidència', `Suma (${intA + intB} min)`, intruso],
            gl: ['Minutos ata a próxima coincidencia', `Suma (${intA + intB} min)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Coincidir de nuevo exige el mínimo común múltiplo de ${intA} y ${intB} (coinciden a las ${endStr}).`,
            eu: `Berriro bat egiteko ${intA} eta ${intB}ren multiplo komun txikiena behar da (${endStr}ean).`,
            ca: `Coincidir de nou exigeix el mínim comú múltiple de ${intA} i ${intB} (a les ${endStr}).`,
            gl: `Coincidir de novo esixe o mínimo común múltiplo de ${intA} e ${intB} (ás ${endStr}).`,
          },
          locale
        ),
        estructuraOpciones: [`m.c.m.(${intA}, ${intB})`, `${intA} + ${intB}`, `${intA} × ${intB}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${endStr}`, parteA: startStr, salto: `+ ${mcm} min` },
        operacionOpciones: [`m.c.m.(${intA}, ${intB}) = ${mcm}`, `${intA} + ${intB} = ${intA + intB}`, `${intA} × ${intB} = ${intA * intB}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: mcm,
        unidadResultado: 'min',
        preguntaVerificacion: pickL({ es: 'Comprueba los múltiplos:', eu: 'Egiaztatu multiploek:', ca: 'Comprova els múltiples:', gl: 'Comproba os múltiplos:' }, locale),
        verificacionOpciones: [
          `${mcm} ÷ ${intA} = ${mcm / intA} y ${mcm} ÷ ${intB} = ${mcm / intB}`,
          `${intA} + ${intB} = ${mcm}`,
          `${mcm} ÷ 2 = ${mcm / 2}`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g6_mcm_horario', `g6_m${mision.numero}_s${slot}_mcm_${intA}_${intB}`, p, {
        kind: 'reloj',
        hora: Math.floor(startTot / 60) % 12 || 12,
        minuto: startTot % 60,
        textoHora: `${mcm} min (${endStr})`,
        etiquetaPista: `${startStr} + m.c.m.(${intA}, ${intB})`,
      }, 2, locale);
    }

    case 4: {
      // Volumen de prisma rectangular (largo × ancho × alto)
      const largo = randInt(4, 8 + tierIdx);
      const ancho = randInt(3, 6);
      const alto = randInt(2, 5);
      const vol = largo * ancho * alto;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} tenemos un módulo prismático para ${c.medidaCtx} que mide ${largo} dm de largo, ${ancho} dm de ancho y ${alto} dm de alto. ${formatIntrusosVaried(c, slot)} ¿Cuál es su volumen en decímetros cúbicos, es decir, en litros?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euRako(c.medidaCtx)} modulu prismatiko bat dugu: ${largo} dm luze, ${ancho} dm zabal eta ${alto} dm altu. ${formatIntrusosVaried(c, slot)} Zein da bere bolumena dezimetro kubikotan, hau da, litrotan?`,
            ca: `${pickPlaceIntro(c, slot, locale)} tenim un mòdul prismàtic ${caPerA(c.medidaCtx)} que mesura ${largo} dm de llarg, ${ancho} dm d’ample i ${alto} dm d’alt. ${formatIntrusosVaried(c, slot)} Quin és el seu volum en decímetres cúbics, és a dir, en litres?`,
            gl: `${pickPlaceIntro(c, slot, locale)} temos un módulo prismático para ${c.medidaCtx} que mide ${largo} dm de longo, ${ancho} dm de ancho e ${alto} dm de alto. ${formatIntrusosVaried(c, slot)} Cal é o seu volume en decímetros cúbicos, é dicir, en litros?`,
          },
          locale
        ),
        datosReales: [`${largo} dm`, `${ancho} dm`, `${alto} dm`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Volumen en dm³', eu: 'Bolumena dm³-tan', ca: 'Volum en dm³', gl: 'Volume en dm³' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Volumen en dm³', `Área de la base (${largo * ancho} dm²)`, intruso],
            eu: ['Bolumena dm³-tan', `Oinarriaren azalera (${largo * ancho} dm²)`, intruso],
            ca: ['Volum en dm³', `Àrea de la base (${largo * ancho} dm²)`, intruso],
            gl: ['Volume en dm³', `Área da base (${largo * ancho} dm²)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `El volumen multiplica las 3 dimensiones: largo × ancho × alto.`,
            eu: `Bolumenak 3 dimentsioak biderkatzen ditu: luzera × zabalera × altuera.`,
            ca: `El volum multiplica les 3 dimensions: llarg × ample × alt.`,
            gl: `O volume multiplica as 3 dimensións: longo × ancho × alto.`,
          },
          locale
        ),
        estructuraOpciones: [`${largo} × ${ancho} × ${alto}`, `(${largo} + ${ancho}) × 2`, `${largo} × ${ancho}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: '? dm³',
          parteA: `${alto} capas`,
          parteB: `${largo * ancho} dm²`,
          gruposCount: alto,
        },
        operacionOpciones: [`${largo} × ${ancho} × ${alto} = ${vol}`, `${largo} × ${ancho} = ${largo * ancho}`, `${largo} + ${ancho} + ${alto} = ${largo + ancho + alto}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: vol,
        unidadResultado: 'dm³',
        preguntaVerificacion: pickL({ es: 'Comprueba dividiendo entre la altura:', eu: 'Egiaztatu altueraz zatituz:', ca: 'Comprova dividint per l’altura:', gl: 'Comproba dividindo pola altura:' }, locale),
        verificacionOpciones: [`${vol} ÷ ${alto} = ${largo * ancho} dm²`, `${vol} − ${alto} = ${vol - alto}`, `${largo} + ${ancho} = ${vol}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g6_volumen', `g6_m${mision.numero}_s${slot}_vol_${largo}_${ancho}_${alto}`, p, { kind: 'geometria_grid', base: largo, altura: ancho, fondo: alto, figura: 'prisma', unidad: 'dm' }, 2, locale);
    }

    case 5: {
      // Media aritmética inversa (qué valor necesito para alcanzar media M)
      const mediaObj = randInt(16, 26 + tierIdx * 4);
      const r1 = mediaObj - randInt(2, 5);
      const r2 = mediaObj + randInt(1, 4);
      const r3 = mediaObj - randInt(1, 3);
      const sumNecesaria = mediaObj * 4;
      const sumActual = r1 + r2 + r3;
      const r4 = sumNecesaria - sumActual;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} en las tres primeras rondas de ${c.itemA} logramos ${r1}, ${r2} y ${r3} ${c.objPlural}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} debemos conseguir en la 4.ª ronda para alcanzar una media exacta de ${mediaObj}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.itemA} egiteko lehen hiru txandetan ${r1}, ${r2} eta ${r3} ${c.objEuStem} lortu ditugu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} lortu behar ditugu 4. txandan batez besteko zehatza ${mediaObj} izateko?`,
            ca: `${pickPlaceIntro(c, slot, locale)} en les tres primeres rondes de ${c.itemA} vam aconseguir ${r1}, ${r2} i ${r3} ${c.objPlural}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} hem d’aconseguir a la 4a ronda per assolir una mitjana exacta de ${mediaObj}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} nas tres primeiras roldas de ${c.itemA} logramos ${r1}, ${r2} e ${r3} ${c.objPlural}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} debemos conseguir na 4.ª rolda para acadar unha media exacta de ${mediaObj}?`,
          },
          locale
        ),
        datosReales: [`${r1}, ${r2}, ${r3}`, pickL({ es: `Media objetivo (4 rondas): ${mediaObj}`, eu: `Batez bestekoa (4 txanda): ${mediaObj}`, ca: `Mitjana objectiu (4 rondes): ${mediaObj}`, gl: `Media obxectivo (4 roldas): ${mediaObj}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Resultado de la 4.ª ronda`, eu: `4. txandako emaitza`, ca: `Resultat de la 4a ronda`, gl: `Resultado da 4.ª rolda` }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Resultado de la 4.ª ronda', `Suma de 4 rondas (${sumNecesaria})`, intruso],
            eu: ['4. txandako emaitza', `4 txanden batura (${sumNecesaria})`, intruso],
            ca: ['Resultat de la 4a ronda', `Suma de 4 rondes (${sumNecesaria})`, intruso],
            gl: ['Resultado da 4.ª rolda', `Suma de 4 roldas (${sumNecesaria})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Una media de ${mediaObj} en 4 rondas exige sumar ${mediaObj} × 4 = ${sumNecesaria}; resta los ${sumActual} ya obtenidos.`,
            eu: `4 txandatan ${mediaObj}ko batez bestekoak ${mediaObj} × 4 = ${sumNecesaria} behar du; kendu dagoeneko lortutako ${sumActual}ak.`,
            ca: `Una mitjana de ${mediaObj} en 4 rondes exigeix sumar ${mediaObj} × 4 = ${sumNecesaria}; resta els ${sumActual} ja obtinguts.`,
            gl: `Unha media de ${mediaObj} en 4 roldas esixe sumar ${mediaObj} × 4 = ${sumNecesaria}; resta os ${sumActual} xa obtidos.`,
          },
          locale
        ),
        estructuraOpciones: [`(${mediaObj} × 4) − (${r1} + ${r2} + ${r3})`, `(${r1} + ${r2} + ${r3}) ÷ 3`, `${mediaObj} × 4`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `? (4.ª)`, parteA: `Total 4 rondas: ${sumNecesaria}`, parteB: `3 rondas: ${sumActual}` },
        operacionOpciones: [`${sumNecesaria} − ${sumActual} = ${r4}`, `${sumActual} ÷ 3 = ${Math.round(sumActual / 3)}`, `${sumNecesaria} + ${sumActual} = ${sumNecesaria + sumActual}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: r4,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la media de las 4 rondas:', eu: 'Egiaztatu 4 txanden batez bestekoa:', ca: 'Comprova la mitjana de les 4 rondes:', gl: 'Comproba a media das 4 roldas:' }, locale),
        verificacionOpciones: [
          `(${sumActual} + ${r4}) ÷ 4 = ${mediaObj}`,
          `${sumActual} ÷ 4 = ${mediaObj}`,
          `${r4} × 4 = ${sumNecesaria}`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'estimacion',
      };
      return buildIdealChallenge('g6_media_inv', `g6_m${mision.numero}_s${slot}_med_${mediaObj}_${r4}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 6: {
      // Empaquetado con decimales y cociente entero + resto
      const capKg = pickOne([12, 15, 20, 25]);
      const cajas = randInt(5, 8);
      const pesoUnidad = Number((randInt(1, 2) + pickOne([0.25, 0.5])).toFixed(2));
      const subtotal = Number((cajas * pesoUnidad).toFixed(2));
      const extra = Number((randInt(2, 4) + pickOne([0.25, 0.5])).toFixed(2));
      const totalCarga = Number((subtotal + extra).toFixed(2));
      const margen = Number((capKg - totalCarga).toFixed(2));
      const safeCap = margen >= 0 ? capKg : Math.ceil(totalCarga + 4);
      const finalMargen = Number((safeCap - totalCarga).toFixed(2));
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} cargamos ${contCountLabel(cajas, c, locale)} de ${formatEsDecimal(pesoUnidad, 2)} kg cada uno y ${c.itemB} de ${formatEsDecimal(extra, 2)} kg en un soporte que resiste ${safeCap} kg. ${formatIntrusosVaried(c, slot)} ¿Cuántos kilogramos quedan de margen antes del límite?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(cajas, c, locale)}, bakoitza ${formatEsDecimal(pesoUnidad, 2)} kg-koa, eta ${formatEsDecimal(extra, 2)} kg-ko ${c.itemB} kargatu ditugu ${safeCap} kg jasaten dituen euskarrian. ${formatIntrusosVaried(c, slot)} Zenbat kilogramoko tartea geratzen da mugara iritsi arte?`,
            ca: `${pickPlaceIntro(c, slot, locale)} carreguem ${contCountLabel(cajas, c, locale)} de ${formatEsDecimal(pesoUnidad, 2)} kg cadascun i ${c.itemB} de ${formatEsDecimal(extra, 2)} kg en un suport que resisteix ${safeCap} kg. ${formatIntrusosVaried(c, slot)} Quants quilograms queden de marge abans del límit?`,
            gl: `${pickPlaceIntro(c, slot, locale)} cargamos ${contCountLabel(cajas, c, locale)} de ${formatEsDecimal(pesoUnidad, 2)} kg cada un e ${c.itemB} de ${formatEsDecimal(extra, 2)} kg nun soporte que resiste ${safeCap} kg. ${formatIntrusosVaried(c, slot)} Cantos quilogramos quedan de marxe antes do límite?`,
          },
          locale
        ),
        datosReales: [`${cajas} × ${formatEsDecimal(pesoUnidad, 2)} kg`, `${formatEsDecimal(extra, 2)} kg`, `${safeCap} kg`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Margen disponible en kg', eu: 'Tartea kg-tan', ca: 'Marge disponible en kg', gl: 'Marxe dispoñible en kg' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Margen disponible en kg', `Peso cargado (${formatEsDecimal(totalCarga, 2)} kg)`, intruso],
            eu: ['Tartea kg-tan', `Kargatutako pisua (${formatEsDecimal(totalCarga, 2)} kg)`, intruso],
            ca: ['Marge disponible en kg', `Pes carregat (${formatEsDecimal(totalCarga, 2)} kg)`, intruso],
            gl: ['Marxe dispoñible en kg', `Peso cargado (${formatEsDecimal(totalCarga, 2)} kg)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Calcula el peso total (${formatEsDecimal(totalCarga, 2)} kg) y comprueba cuánto falta hasta ${safeCap} kg.`,
            eu: `Kalkulatu pisu osoa (${formatEsDecimal(totalCarga, 2)} kg) eta ikusi zenbat falta den ${safeCap} kg-ra.`,
            ca: `Calcula el pes total (${formatEsDecimal(totalCarga, 2)} kg) i comprova quant falta fins a ${safeCap} kg.`,
            gl: `Calcula o peso total (${formatEsDecimal(totalCarga, 2)} kg) e comproba canto falta ata ${safeCap} kg.`,
          },
          locale
        ),
        estructuraOpciones: [
          `${safeCap} − (${cajas} × ${formatEsDecimal(pesoUnidad, 2)} + ${formatEsDecimal(extra, 2)})`,
          `${safeCap} − ${formatEsDecimal(pesoUnidad, 2)}`,
          `${cajas} × ${formatEsDecimal(pesoUnidad, 2)}`,
        ],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${safeCap},00 kg`, parteA: `${formatEsDecimal(totalCarga, 2)} kg`, salto: '+ ? kg' },
        operacionOpciones: [
          `${safeCap} − ${formatEsDecimal(totalCarga, 2)} = ${formatEsDecimal(finalMargen, 2)}`,
          `${safeCap} − ${formatEsDecimal(subtotal, 2)} = ${formatEsDecimal(safeCap - subtotal, 2)}`,
          `${safeCap} + ${formatEsDecimal(totalCarga, 2)} = ${formatEsDecimal(safeCap + totalCarga, 2)}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: finalMargen,
        unidadResultado: 'kg',
        preguntaVerificacion: pickL({ es: 'Comprueba el límite máximo:', eu: 'Egiaztatu gehienezko muga:', ca: 'Comprova el límit màxim:', gl: 'Comproba o límite máximo:' }, locale),
        verificacionOpciones: [
          `${formatEsDecimal(totalCarga, 2)} + ${formatEsDecimal(finalMargen, 2)} = ${safeCap},00 kg`,
          `${formatEsDecimal(subtotal, 2)} + ${formatEsDecimal(finalMargen, 2)} = ${safeCap},00 kg`,
          `${safeCap} + ${formatEsDecimal(finalMargen, 2)} = ${formatEsDecimal(safeCap + finalMargen, 2)} kg`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g6_recta_carga', `g6_m${mision.numero}_s${slot}_kg_${totalCarga}_${safeCap}`, p, {
        kind: 'recta_salto',
        inicio: totalCarga,
        salto: finalMargen,
        op: 'suma',
        ocultar: 'salto',
        etiquetaInicio: `${formatEsDecimal(totalCarga, 2)} kg`,
        etiquetaSalto: '+ ? kg',
        etiquetaFin: `${safeCap},00 kg`,
      }, 2, locale);
    }

    default: {
      // Dato faltante temático
      const costeUnit = randInt(12, 28);
      const cantSup = randInt(5, 9);
      const totalSup = costeUnit * cantSup;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} encarga varios lotes iguales de ${c.itemA} por ${costeUnit} € cada lote. ${formatIntrusosVaried(c, slot)} ¿Cuánto deberá pagar en total por todo el encargo?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${c.itemA} egiteko hainbat sorta berdin eskatu ditu, sorta bakoitza ${costeUnit} €-an. ${formatIntrusosVaried(c, slot)} Zenbat ordaindu beharko du guztira eskari osoagatik?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} encarrega diversos lots iguals de ${c.itemA} per ${costeUnit} € cada lot. ${formatIntrusosVaried(c, slot)} Quant haurà de pagar en total per tot l’encàrrec?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} encarga varios lotes iguais de ${c.itemA} por ${costeUnit} € cada lote. ${formatIntrusosVaried(c, slot)} Canto deberá pagar en total por todo o encargo?`,
          },
          locale
        ),
        datosReales: [`${costeUnit} € / lote`],
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: 'Falta saber cuántos lotes iguales encargó exactamente.',
            eu: 'Zehazki zenbat sorta berdin eskatu dituen jakitea falta da.',
            ca: 'Falta saber quants lots iguals va encarregar exactament.',
            gl: 'Falta saber cantos lotes iguais encargou exactamente.',
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`Número exacto de lotes (ej. ${cantSup})`, intruso, 'Día de la entrega'],
            eu: [`Sorta kopuru zehatza (adib. ${cantSup})`, intruso, 'Entregatzeko eguna'],
            ca: [`Nombre exacte de lots (ex. ${cantSup})`, intruso, 'Dia del lliurament'],
            gl: [`Número exacto de lotes (ex. ${cantSup})`, intruso, 'Día da entrega'],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: 'Importe total (€)', eu: 'Zenbateko osoa (€)', ca: 'Import total (€)', gl: 'Importe total (€)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Importe total (€)', `Precio de un lote (${costeUnit} €)`, intruso],
            eu: ['Zenbateko osoa (€)', `Sorta baten prezioa (${costeUnit} €)`, intruso],
            ca: ['Import total (€)', `Preu d’un lot (${costeUnit} €)`, intruso],
            gl: ['Importe total (€)', `Prezo dun lote (${costeUnit} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `«Varios lotes» no da un número concreto. Con el supuesto de ${cantSup} lotes, multiplicamos ${cantSup} × ${costeUnit} €.`,
            eu: `«Hainbat sorta» esateak ez du zenbaki zehatzik ematen. ${cantSup} sorta suposatuz, ${cantSup} × ${costeUnit} € biderkatu.`,
            ca: `«Diversos lots» no dona un nombre concret. Amb el supòsit de ${cantSup} lots, multipliquem ${cantSup} × ${costeUnit} €.`,
            gl: `«Varios lotes» non dá un número concreto. Co suposto de ${cantSup} lotes, multiplicamos ${cantSup} × ${costeUnit} €.`,
          },
          locale
        ),
        estructuraOpciones: [`${cantSup} × ${costeUnit} (supuesto)`, `${costeUnit} + ${cantSup}`, `${costeUnit} ÷ 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: '? €', parteA: `${cantSup} (?)`, parteB: `${costeUnit} €` },
        operacionOpciones: [`${cantSup} × ${costeUnit} = ${totalSup}`, `${costeUnit} + ${cantSup} = ${costeUnit + cantSup}`, `${costeUnit} × 10 = ${costeUnit * 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: totalSup,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: 'Comprueba el precio unitario:', eu: 'Egiaztatu unitate-prezioa:', ca: 'Comprova el preu unitari:', gl: 'Comproba o prezo unitario:' }, locale),
        verificacionOpciones: [`${totalSup} ÷ ${cantSup} = ${costeUnit} €`, `${totalSup} + ${costeUnit} = ${totalSup + costeUnit} €`, `${cantSup} + ${costeUnit} = ${cantSup + costeUnit}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g6_falta_dato', `g6_m${mision.numero}_s${slot}_fd_${costeUnit}_${cantSup}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }
  }
}
