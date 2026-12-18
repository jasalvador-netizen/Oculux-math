import type { LaboratorioIdealMision } from '../../data/math/types';
import { capFirst } from '../../data/math/idealThemes';
import type { GeneratedChallenge } from '../MissionEngine';
import {
  formatBasqueNoun,
  formatCatalanDe,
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
  euNumAllative,
  formatIntrusosVaried,
  makeSceneSlotChallenge,
  objCountLabel,
  pickNames,
  pickPlaceIntro,
  resolveMissionTheme,
  type IdealChallengePayload,
} from './idealThemeUtils';

function euHowMany(c: { objEuStem: string }): string {
  return `Zenbat ${c.objEuStem}`;
}

function howManyPlural(c: { qHowMany: string; objPlural: string; objEuStem: string }, locale: 'es' | 'eu' | 'ca' | 'gl'): string {
  if (locale === 'eu') return euHowMany(c);
  return `${c.qHowMany} ${c.objPlural}`;
}

// ============================================================================
// 1.º PRIMARIA — 8 ESTRATEGIAS VARIADAS DENTRO DEL TEMA DE CADA MISIÓN
// ============================================================================
export function makeGrade1IdealCase(
  mision: LaboratorioIdealMision,
  slot: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  if (slot === 0 && res.theme.sceneKey) {
    const sceneCh = makeSceneSlotChallenge(mision, res);
    if (sceneCh) return sceneCh;
  }

  const { locale, c, tierIdx, intruso, intruso2 } = res;
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre, nombre2] = pickNames(locale);
  const mode = (slot + mision.numero) % 8;

  // Escala por nivel dentro de 1.º: M1 repaso Infantil (<=12), M2-4 (<=20), M5-8 (<=48), M9-12 (<=90)
  const ranges = [
    { min: 3, max: 7, diffMax: 4, tens: [10, 15] },
    { min: 5, max: 11, diffMax: 6, tens: [15, 20] },
    { min: 11, max: 24, diffMax: 12, tens: [25, 45] },
    { min: 18, max: 42, diffMax: 18, tens: [50, 85] },
  ][tierIdx];

  switch (mode) {
    case 0: {
      // Suma parte-todo en el contexto exacto de la misión
      const a = randInt(ranges.min, ranges.max);
      const b = randInt(ranges.min - 1, ranges.max - 1);
      const total = a + b;
      const intrusos = tierIdx >= 2 ? [intruso, intruso2] : [intruso];
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} reúne ${objCountLabel(a, c, locale)} y ${nombre2} aporta ${objCountLabel(b, c, locale)}. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} juntan en total?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${objCountLabel(a, c, locale)} batu ditu eta ${euErg(nombre2)} ${objCountLabel(b, c, locale)} ekarri ditu. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} dituzte guztira?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} reuneix ${objCountLabel(a, c, locale)} i ${nombre2} n’aporta ${objCountLabel(b, c, locale)}. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} ajunten en total?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} reúne ${objCountLabel(a, c, locale)} e ${nombre2} achega ${objCountLabel(b, c, locale)}. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} xuntan en total?`,
          },
          locale
        ),
        datosReales: [
          `${nombre}: ${objCountLabel(a, c, locale)}`,
          `${nombre2}: ${objCountLabel(b, c, locale)}`,
        ],
        datosIntrusos: intrusos,
        faltaDato: false,
        incognitaCorrecta: pickL(
          { es: `Total de ${c.objPlural}`, eu: `${capFirst(c.objEuStem)}ak guztira`, ca: `Total de ${c.objPlural}`, gl: `Total de ${c.objPlural}` },
          locale
        ),
        incognitaOpciones: pickL(
          {
            es: [`Total de ${c.objPlural}`, intruso, `Diferencia entre ${nombre} y ${nombre2}`],
            eu: [`${capFirst(c.objEuStem)}ak guztira`, intruso, `${nombre} eta ${nombre2} arteko aldea`],
            ca: [`Total de ${c.objPlural}`, intruso, `Diferència entre ${nombre} i ${nombre2}`],
            gl: [`Total de ${c.objPlural}`, intruso, `Diferenza entre ${nombre} e ${nombre2}`],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Juntamos las dos partes (${a} y ${b}) en una sola colección.`,
            eu: `Bi zatiak (${a} eta ${b}) bilduma bakarrean elkartzen ditugu.`,
            ca: `Ajuntem les dues parts (${a} i ${b}) en una sola col·lecció.`,
            gl: `Xuntamos as dúas partes (${a} e ${b}) nunha soa colección.`,
          },
          locale
        ),
        estructuraOpciones: [`${a} + ${b}`, `${Math.max(a, b)} − ${Math.min(a, b)}`, `${a} + ${b + 2}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: '?', parteA: `${a}`, parteB: `${b}` },
        operacionOpciones: [`${a} + ${b} = ${total}`, `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`, `${a} + ${b + 2} = ${total + 2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: total,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba quitando una parte:', eu: 'Egiaztatu zati bat kenduz:', ca: 'Comprova traient-ne una part:', gl: 'Comproba quitando unha parte:' }, locale),
        verificacionOpciones: [`${total} − ${b} = ${a}`, `${a} − ${b} = ${Math.max(0, a - b)}`, `${total} + ${b} = ${total + b}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_intrusos',
      };
      return buildIdealChallenge('g1_join', `g1_m${mision.numero}_s${slot}_join_${a}_${b}`, p, { kind: 'recta_salto', inicio: a, salto: b, op: 'suma' }, 2, locale);
    }

    case 1: {
      // Resta parte desconocida (total − quitamos)
      const quedan = randInt(ranges.min, ranges.max);
      const usados = randInt(3, ranges.max - 1);
      const total = quedan + usados;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} había ${objCountLabel(total, c, locale)} en ${(c.contSingular.split(' ')[0] || '').endsWith('a') ? 'una' : 'un'} ${c.contSingular}. Ya usamos ${objCountLabel(usados, c, locale)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} quedan sin usar?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(total, c, locale)} zeuden. Dagoeneko ${objCountLabel(usados, c, locale)} erabili ditugu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} geratzen dira?`,
            ca: `${pickPlaceIntro(c, slot, locale)} hi havia ${objCountLabel(total, c, locale)}. Ja n’hem fet servir ${objCountLabel(usados, c, locale)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} queden sense fer servir?`,
            gl: `${pickPlaceIntro(c, slot, locale)} había ${objCountLabel(total, c, locale)}. Xa usamos ${objCountLabel(usados, c, locale)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} quedan sen usar?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Total inicial: ${total}`, eu: `Hasieran: ${total}`, ca: `Total inicial: ${total}`, gl: `Total inicial: ${total}` }, locale),
          pickL({ es: `Usados: ${usados}`, eu: `Erabilita: ${usados}`, ca: `Fets servir: ${usados}`, gl: `Usados: ${usados}` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL(
          { es: `${capFirst(c.objPlural)} que quedan`, eu: `Geratzen diren ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} que queden`, gl: `${capFirst(c.objPlural)} que quedan` },
          locale
        ),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} que quedan`, `Total inicial (${total})`, intruso],
            eu: [`Geratzen diren ${c.objEuStem}ak`, `Hasierako kopurua (${total})`, intruso],
            ca: [`${capFirst(c.objPlural)} que queden`, `Total inicial (${total})`, intruso],
            gl: [`${capFirst(c.objPlural)} que quedan`, `Total inicial (${total})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Conocemos el total (${total}) y quitamos la parte usada (${usados}).`,
            eu: `Guztizkoa (${total}) dakigu eta erabilitako zatia (${usados}) kentzen dugu.`,
            ca: `Coneixem el total (${total}) i en treiem la part usada (${usados}).`,
            gl: `Coñecemos o total (${total}) e quitamos a parte usada (${usados}).`,
          },
          locale
        ),
        estructuraOpciones: [`${total} − ${usados}`, `${total} + ${usados}`, `${usados} + ${usados}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${total}`, parteA: `${usados}`, parteB: '?' },
        operacionOpciones: [`${total} − ${usados} = ${quedan}`, `${total} + ${usados} = ${total + usados}`, `${total} − ${usados + 1} = ${Math.max(0, quedan - 1)}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: quedan,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Suma parte usada y parte restante:', eu: 'Batu erabilitakoa eta geratzen dena:', ca: 'Suma la part usada i la restant:', gl: 'Suma a parte usada e a restante:' }, locale),
        verificacionOpciones: [`${quedan} + ${usados} = ${total}`, `${total} + ${usados} = ${total + usados}`, `${quedan} − ${usados} = ${Math.abs(quedan - usados)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g1_take', `g1_m${mision.numero}_s${slot}_take_${total}_${usados}`, p, { kind: 'recta_salto', inicio: total, salto: usados, op: 'resta' }, 2, locale);
    }

    case 2: {
      // "Cuánto falta" desde actual hasta meta en la recta numérica
      const meta = randInt(ranges.tens[0], ranges.tens[1]);
      const actual = randInt(Math.max(3, Math.floor(meta * 0.35)), meta - 3);
      const falta = meta - actual;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} necesita ${objCountLabel(meta, c, locale)} para completar ${c.itemA}, pero solo tiene ${actual}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} le faltan para llegar a ${meta}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${objCountLabel(meta, c, locale)} behar ditu, baina ${actual} baino ez ditu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} falta zaizkio ${euNumAllative(meta)} iristeko?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} necessita ${objCountLabel(meta, c, locale)}, però només en té ${actual}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} li falten per arribar a ${meta}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} precisa ${objCountLabel(meta, c, locale)}, pero só ten ${actual}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} lle faltan para chegar a ${meta}?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Meta: ${meta}`, eu: `Helburua: ${meta}`, ca: `Meta: ${meta}`, gl: `Meta: ${meta}` }, locale),
          pickL({ es: `Ya tiene: ${actual}`, eu: `Dituenak: ${actual}`, ca: `Ja en té: ${actual}`, gl: `Xa ten: ${actual}` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL(
          { es: `${capFirst(c.objPlural)} que faltan hasta ${meta}`, eu: `${meta}(e)ra iristeko falta direnak`, ca: `${capFirst(c.objPlural)} que falten fins a ${meta}`, gl: `${capFirst(c.objPlural)} que faltan ata ${meta}` },
          locale
        ),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} que faltan hasta ${meta}`, `Suma de ${meta} y ${actual}`, intruso],
            eu: [`${meta}(e)ra iristeko falta direnak`, `${meta} eta ${actual}en batura`, intruso],
            ca: [`${capFirst(c.objPlural)} que falten fins a ${meta}`, `Suma de ${meta} i ${actual}`, intruso],
            gl: [`${capFirst(c.objPlural)} que faltan ata ${meta}`, `Suma de ${meta} e ${actual}`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Calculamos «cuánto falta» desde ${actual} hasta ${meta}: es la distancia ${meta} − ${actual}.`,
            eu: `${actual}(e)tik ${meta}(e)ra «zenbat falta den» kalkulatzen dugu: ${meta} − ${actual}.`,
            ca: `Calculem «quant falta» des de ${actual} fins a ${meta}: ${meta} − ${actual}.`,
            gl: `Calculamos «canto falta» desde ${actual} ata ${meta}: ${meta} − ${actual}.`,
          },
          locale
        ),
        estructuraOpciones: [`${meta} − ${actual}`, `${meta} + ${actual}`, `${actual} + 5`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${meta}`, parteA: `${actual}`, salto: `+ ?` },
        operacionOpciones: [`${meta} − ${actual} = ${falta}`, `${meta} + ${actual} = ${meta + actual}`, `${meta} − ${actual + 1} = ${Math.max(0, falta - 1)}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: falta,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Salta hacia delante desde el inicio:', eu: 'Egin jauzi aurrera hasieratik:', ca: 'Salta endavant des de l’inici:', gl: 'Salta cara adiante desde o inicio:' }, locale),
        verificacionOpciones: [`${actual} + ${falta} = ${meta}`, `${meta} + ${falta} = ${meta + falta}`, `${actual} − ${falta} = ${Math.abs(actual - falta)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g1_cuanto_falta', `g1_m${mision.numero}_s${slot}_cf_${actual}_${meta}`, p, { kind: 'recta_salto', inicio: actual, salto: falta, op: 'suma', ocultar: 'salto' }, 2, locale);
    }

    case 3: {
      // Comparación inversa con trampa ("tiene X MENOS que...")
      const a = randInt(ranges.min + 2, ranges.max + 4);
      const diff = randInt(2, ranges.diffMax);
      const mayor = a + diff;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} tiene ${objCountLabel(a, c, locale)}. Tiene ${diff} MENOS que ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} tiene ${nombre2}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${objCountLabel(a, c, locale)} ditu. ${euErg(nombre2)} baino ${diff} GUTXIAGO ditu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ditu ${euErg(nombre2)}?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} té ${objCountLabel(a, c, locale)}. En té ${diff} MENYS que ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} té ${nombre2}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} ten ${objCountLabel(a, c, locale)}. Ten ${diff} MENOS ca ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ten ${nombre2}?`,
          },
          locale
        ),
        datosReales: [`${nombre}: ${a}`, pickL({ es: `Diferencia: ${diff}`, eu: `Aldea: ${diff}`, ca: `Diferència: ${diff}`, gl: `Diferenza: ${diff}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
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
            es: `Cuidado con «MENOS»: ${nombre} tiene menos, así que ${nombre2} tiene ${diff} más.`,
            eu: `Kontuz «GUTXIAGO» hitzarekin: ${nombre}(e)k gutxiago ditu; beraz, ${nombre2}(e)k ${diff} gehiago ditu.`,
            ca: `Compte amb «MENYS»: ${nombre} en té menys, així que ${nombre2} en té ${diff} més.`,
            gl: `Coidado con «MENOS»: ${nombre} ten menos, así que ${nombre2} ten ${diff} máis.`,
          },
          locale
        ),
        estructuraOpciones: [`${a} + ${diff}`, `${a} − ${diff}`, `${a} + ${a}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `${diff}`, parteA: `${nombre2}: ?`, parteB: `${nombre}: ${a}` },
        operacionOpciones: [`${a} + ${diff} = ${mayor}`, `${a} − ${diff} = ${Math.max(0, a - diff)}`, `${a} + ${diff + 2} = ${mayor + 2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: mayor,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' }, locale),
        verificacionOpciones: [`${mayor} − ${a} = ${diff}`, `${a} − ${diff} = ${a - diff}`, `${mayor} + ${diff} = ${mayor + diff}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g1_comp_menos', `g1_m${mision.numero}_s${slot}_cm_${a}_${diff}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 4: {
      // Grupos iguales (suma repetida en 2s, 3s, 5s, 10s según el nivel)
      const grupos = tierIdx <= 1 ? randInt(3, 4) : randInt(3, 5);
      const porGrupo = tierIdx === 0 ? 2 : tierIdx === 1 ? pickOne([2, 5]) : pickOne([2, 5, 10]);
      const total = grupos * porGrupo;
      const sumRep = Array.from({ length: grupos }, () => String(porGrupo)).join(' + ');
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} colocamos ${contCountLabel(grupos, c, locale)} iguales con ${objCountLabel(porGrupo, c, locale)} en cada uno. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} hay en total?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(grupos, c, locale)} berdin jarri ditugu, bakoitzean ${objCountLabel(porGrupo, c, locale)} sartuta. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} daude guztira?`,
            ca: `${pickPlaceIntro(c, slot, locale)} col·loquem ${contCountLabel(grupos, c, locale)} iguals amb ${objCountLabel(porGrupo, c, locale)} a cadascun. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} hi ha en total?`,
            gl: `${pickPlaceIntro(c, slot, locale)} colocamos ${contCountLabel(grupos, c, locale)} iguais con ${objCountLabel(porGrupo, c, locale)} en cada un. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} hai en total?`,
          },
          locale
        ),
        datosReales: [contCountLabel(grupos, c, locale), pickL({ es: `${porGrupo} en cada`, eu: `${porGrupo} bakoitzean`, ca: `${porGrupo} a cadascun`, gl: `${porGrupo} en cada` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Total de ${c.objPlural}`, eu: `${capFirst(c.objEuStem)}ak guztira`, ca: `Total de ${c.objPlural}`, gl: `Total de ${c.objPlural}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Total de ${c.objPlural}`, `Número de ${c.contPlural}`, intruso],
            eu: [`${capFirst(c.objEuStem)}ak guztira`, `${capFirst(c.contEuStem)} kopurua`, intruso],
            ca: [`Total de ${c.objPlural}`, `Nombre de ${c.contPlural}`, intruso],
            gl: [`Total de ${c.objPlural}`, `Número de ${c.contPlural}`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Repetimos ${porGrupo} exactamente ${grupos} veces (no sumamos ${grupos} + ${porGrupo}).`,
            eu: `${porGrupo} kopurua ${grupos} aldiz errepikatzen dugu (ez dugu ${grupos} + ${porGrupo} batzen).`,
            ca: `Repetim ${porGrupo} exactament ${grupos} vegades (no sumem ${grupos} + ${porGrupo}).`,
            gl: `Repetimos ${porGrupo} exactamente ${grupos} veces (non sumamos ${grupos} + ${porGrupo}).`,
          },
          locale
        ),
        estructuraOpciones: [sumRep, `${grupos} + ${porGrupo}`, `${grupos} × 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: '?',
          parteA: contCountLabel(grupos, c, locale),
          parteB: objCountLabel(porGrupo, c, locale),
          gruposCount: grupos,
        },
        operacionOpciones: [`${sumRep} = ${total}`, `${grupos} + ${porGrupo} = ${grupos + porGrupo}`, `${sumRep} = ${total + porGrupo}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: total,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Cuenta de grupo en grupo:', eu: 'Zenbatu taldez talde:', ca: 'Compta de grup en grup:', gl: 'Conta de grupo en grupo:' }, locale),
        verificacionOpciones: [`${grupos} × ${porGrupo} = ${total}`, `${grupos} + ${porGrupo} = ${grupos + porGrupo}`, `${porGrupo} + 1 = ${porGrupo + 1}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g1_grupos', `g1_m${mision.numero}_s${slot}_grp_${grupos}_${porGrupo}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 5: {
      // Monedas / cambio sencillo con billete de 10 o 20 €
      const billete = tierIdx <= 1 ? 10 : 20;
      const costeA = tierIdx <= 1 ? randInt(3, 5) : randInt(6, 10);
      const costeB = tierIdx <= 1 ? randInt(2, 4) : randInt(3, 6);
      const gasto = costeA + costeB;
      const vuelta = billete - gasto;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${c.itemA} por ${costeA} € y ${c.itemB} por ${costeB} €, sumando un gasto total de ${gasto} €. Paga con ${billete} €. ${formatIntrusosVaried(c, slot)} ¿Cuántos euros le sobran?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${c.itemA} ${costeA} €-an eta ${c.itemB} ${costeB} €-an erosi ditu, guztira ${gasto} € gastatuz. ${billete} €-rekin ordaindu du. ${formatIntrusosVaried(c, slot)} Zenbat euro sobratzen zaizkio?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${c.itemA} per ${costeA} € i ${c.itemB} per ${costeB} €, amb una despesa total de ${gasto} €. Paga amb ${billete} €. ${formatIntrusosVaried(c, slot)} Quants euros li sobren?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${c.itemA} por ${costeA} € e ${c.itemB} por ${costeB} €, cun gasto total de ${gasto} €. Paga con ${billete} €. ${formatIntrusosVaried(c, slot)} Cantos euros lle sobran?`,
          },
          locale
        ),
        datosReales: [`${billete} €`, `${gasto} €`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Euros que sobran', eu: 'Sobratzen diren euroak', ca: 'Euros que sobren', gl: 'Euros que sobran' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Euros que sobran', `Gasto total (${gasto} €)`, intruso],
            eu: ['Sobratzen diren euroak', `Guztizko gastua (${gasto} €)`, intruso],
            ca: ['Euros que sobren', `Despesa total (${gasto} €)`, intruso],
            gl: ['Euros que sobran', `Gasto total (${gasto} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Partimos del billete (${billete} €) y restamos el gasto (${gasto} €).`,
            eu: `Billetearen (${billete} €) kopurutik abiatuta, gastua (${gasto} €) kentzen dugu.`,
            ca: `Partim del bitllet (${billete} €) i restem la despesa (${gasto} €).`,
            gl: `Partimos do billete (${billete} €) e restamos o gasto (${gasto} €).`,
          },
          locale
        ),
        estructuraOpciones: [`${billete} − ${gasto}`, `${billete} + ${gasto}`, `${costeA} + ${costeB}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${billete} €`, parteA: `${gasto} €`, parteB: '? €' },
        operacionOpciones: [`${billete} − ${gasto} = ${vuelta}`, `${billete} + ${gasto} = ${billete + gasto}`, `${billete} − ${costeA} = ${billete - costeA}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: vuelta,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: 'Comprueba sumando gasto y vuelta:', eu: 'Egiaztatu gastua eta itzulia batuz:', ca: 'Comprova sumant despesa i canvi:', gl: 'Comproba sumando gasto e volta:' }, locale),
        verificacionOpciones: [`${gasto} + ${vuelta} = ${billete} €`, `${billete} + ${vuelta} = ${billete + vuelta} €`, `${gasto} − ${vuelta} = ${Math.abs(gasto - vuelta)} €`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g1_euros', `g1_m${mision.numero}_s${slot}_eur_${billete}_${gasto}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 6: {
      // Medida / salto en recta numérica usando c.medidaCtx
      const inicio = randInt(ranges.min, ranges.max);
      const salto = randInt(3, ranges.diffMax);
      const fin = inicio + salto;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} medimos ${c.medidaCtx}: empezamos en ${inicio} pasos y avanzamos ${salto} pasos más. ${formatIntrusosVaried(c, slot)} ¿A qué número de pasos llegamos?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} neurtzen ari gara: ${inicio} urratsean hasi eta ${salto} urrats gehiago egin ditugu. ${formatIntrusosVaried(c, slot)} Zenbatgarren urratsera iritsi gara?`,
            ca: `${pickPlaceIntro(c, slot, locale)} mesurem ${c.medidaCtx}: comencem a ${inicio} passos i avancem ${salto} passos més. ${formatIntrusosVaried(c, slot)} A quin nombre de passos arribem?`,
            gl: `${pickPlaceIntro(c, slot, locale)} medimos ${c.medidaCtx}: empezamos en ${inicio} pasos e avanzamos ${salto} pasos máis. ${formatIntrusosVaried(c, slot)} A que número de pasos chegamos?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Inicio: ${inicio} pasos`, eu: `Hasiera: ${inicio} urrats`, ca: `Inici: ${inicio} passos`, gl: `Inicio: ${inicio} pasos` }, locale),
          pickL({ es: `Avance: +${salto} pasos`, eu: `Aurreratzea: +${salto} urrats`, ca: `Avanç: +${salto} passos`, gl: `Avance: +${salto} pasos` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Pasos finales', eu: 'Azken urratsa', ca: 'Passos finals', gl: 'Pasos finais' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Pasos finales', `Pasos iniciales (${inicio})`, intruso],
            eu: ['Azken urratsa', `Hasierako urratsa (${inicio})`, intruso],
            ca: ['Passos finals', `Passos inicials (${inicio})`, intruso],
            gl: ['Pasos finais', `Pasos iniciais (${inicio})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `En la recta numérica avanzamos ${salto} desde el ${inicio}.`,
            eu: `Zenbaki-zuzenean ${inicio}(e)tik ${salto} aurrera egiten dugu.`,
            ca: `A la recta numèrica avancem ${salto} des del ${inicio}.`,
            gl: `Na recta numérica avanzamos ${salto} desde o ${inicio}.`,
          },
          locale
        ),
        estructuraOpciones: [`${inicio} + ${salto}`, `${inicio} − ${salto}`, `${inicio} + ${salto + 2}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: '?', parteA: `${inicio}`, salto: `+ ${salto}` },
        operacionOpciones: [`${inicio} + ${salto} = ${fin}`, `${Math.max(inicio, salto)} − ${Math.min(inicio, salto)} = ${Math.abs(inicio - salto)}`, `${inicio} + ${salto + 1} = ${fin + 1}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: fin,
        unidadResultado: pickL({ es: 'pasos', eu: 'urrats', ca: 'passos', gl: 'pasos' }, locale),
        preguntaVerificacion: pickL({ es: 'Retrocede el salto para comprobar:', eu: 'Atzera egin egiaztatzeko:', ca: 'Retrocedeix el salt per comprovar:', gl: 'Retrocede o salto para comprobar:' }, locale),
        verificacionOpciones: [`${fin} − ${salto} = ${inicio}`, `${fin} + ${salto} = ${fin + salto}`, `${inicio} − ${salto} = ${Math.max(0, inicio - salto)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g1_medida_salto', `g1_m${mision.numero}_s${slot}_med_${inicio}_${salto}`, p, { kind: 'recta_salto', inicio, salto, op: 'suma' }, 2, locale);
    }

    default: {
      // Trampa de dato faltante temática
      const ini = randInt(ranges.min + 3, ranges.max + 5);
      const sup = randInt(3, 6);
      const quedan = ini - sup;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} tenía ${objCountLabel(ini, c, locale)} y regaló algunos a su clase. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} conserva ahora?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${objCountLabel(ini, c, locale)} zituen eta batzuk oparitu ditu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ditu orain?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} tenia ${objCountLabel(ini, c, locale)} i en va regalar alguns. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} conserva ara?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} tiña ${objCountLabel(ini, c, locale)} e regalou algúns. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} conserva agora?`,
          },
          locale
        ),
        datosReales: [pickL({ es: `Inicio: ${ini}`, eu: `Hasieran: ${ini}`, ca: `Inici: ${ini}`, gl: `Inicio: ${ini}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: `Falta saber cuántos ${c.objPlural} regaló.`,
            eu: `Zenbat ${c.objEuStem} oparitu dituen jakitea falta da.`,
            ca: `Falta saber quants ${c.objPlural} va regalar.`,
            gl: `Falta saber cantos ${c.objPlural} regalou.`,
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`Cuántos regaló (ej. ${sup})`, intruso, `El nombre de ${nombre}`],
            eu: [`Zenbat oparitu dituen (adib. ${sup})`, intruso, `${nombre} izena`],
            ca: [`Quants en va regalar (ex. ${sup})`, intruso, `El nom de ${nombre}`],
            gl: [`Cantos regalou (ex. ${sup})`, intruso, `O nome de ${nombre}`],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} que conserva`, eu: `Gordetzen dituen ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} que conserva`, gl: `${capFirst(c.objPlural)} que conserva` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} que conserva`, intruso, `Cantidad inicial (${ini})`],
            eu: [`Gordetzen dituen ${c.objEuStem}ak`, intruso, `Hasierako kopurua (${ini})`],
            ca: [`${capFirst(c.objPlural)} que conserva`, intruso, `Quantitat inicial (${ini})`],
            gl: [`${capFirst(c.objPlural)} que conserva`, intruso, `Cantidade inicial (${ini})`],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Falta saber cuántos regaló. Con el supuesto de ${sup}, restamos ${ini} − ${sup}.`,
            eu: `Zenbat oparitu dituen falta da. ${sup} direla suposatuz, ${ini} − ${sup} egiten dugu.`,
            ca: `Falta saber quants en va regalar. Amb el supòsit de ${sup}, restem ${ini} − ${sup}.`,
            gl: `Falta saber cantos regalou. Co suposto de ${sup}, restamos ${ini} − ${sup}.`,
          },
          locale
        ),
        estructuraOpciones: [`${ini} − ${sup} (supuesto)`, `${ini} + ${sup}`, `${ini} + 1`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${ini}`, salto: `− ${sup} (?)` },
        operacionOpciones: [`${ini} − ${sup} = ${quedan}`, `${ini} + ${sup} = ${ini + sup}`, `${ini} − 1 = ${ini - 1}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: quedan,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: '¿Qué detectamos antes de operar?', eu: 'Zer detektatzen dugu eragiketa aurretik?', ca: 'Què detectem abans d’operar?', gl: 'Que detectamos antes de operar?' }, locale),
        verificacionOpciones: pickL(
          {
            es: ['Faltaba un dato numérico', 'Había que multiplicar', 'Todos los datos sobraban'],
            eu: ['Zenbakizko datu bat falta zen', 'Biderkatu behar zen', 'Datu guztiak sobran zeuden'],
            ca: ['Faltava una dada numèrica', 'Calia multiplicar', 'Totes les dades sobraven'],
            gl: ['Faltaba un dato numérico', 'Había que multiplicar', 'Todos os datos sobraban'],
          },
          locale
        ),
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g1_falta_dato', `g1_m${mision.numero}_s${slot}_fd_${ini}_${sup}`, p, { kind: 'recta_salto', inicio: ini, salto: sup, op: 'resta' }, 2, locale);
    }
  }
}

// ============================================================================
// 2.º PRIMARIA — 8 ESTRATEGIAS VARIADAS DENTRO DEL TEMA DE CADA MISIÓN
// ============================================================================
export function makeGrade2IdealCase(
  mision: LaboratorioIdealMision,
  slot: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  if (slot === 0 && res.theme.sceneKey) {
    const sceneCh = makeSceneSlotChallenge(mision, res);
    if (sceneCh) return sceneCh;
  }

  const { locale, c, tierIdx, intruso, intruso2 } = res;
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre, nombre2] = pickNames(locale);
  const mode = (slot + mision.numero) % 8;
  const allowMult = mision.numero >= 10;

  // Progresión 2.º: M1 repaso 1º (<=65), M2-4 (<=160), M5-8 (<=450), M9-12 (<=920)
  const ranges = [
    { min: 14, max: 32, diffMin: 6, diffMax: 14, cajasMax: 5 },
    { min: 35, max: 78, diffMin: 12, diffMax: 28, cajasMax: 6 },
    { min: 85, max: 210, diffMin: 24, diffMax: 65, cajasMax: 8 },
    { min: 180, max: 420, diffMin: 45, diffMax: 120, cajasMax: 9 },
  ][tierIdx];

  switch (mode) {
    case 0: {
      // Resta con llevadas (inicial − retirados)
      const quedan = randInt(ranges.min, ranges.max);
      const sacados = randInt(Math.max(11, Math.floor(ranges.min * 0.6)), Math.floor(ranges.max * 0.8));
      const inicial = quedan + sacados;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} había ${objCountLabel(inicial, c, locale)}. Esta semana repartimos ${objCountLabel(sacados, c, locale)}. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} quedan ahora?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(inicial, c, locale)} zeuden. Aste honetan ${objCountLabel(sacados, c, locale)} banatu ditugu. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} geratzen dira orain?`,
            ca: `${pickPlaceIntro(c, slot, locale)} hi havia ${objCountLabel(inicial, c, locale)}. Aquesta setmana n’hem repartit ${objCountLabel(sacados, c, locale)}. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} queden ara?`,
            gl: `${pickPlaceIntro(c, slot, locale)} había ${objCountLabel(inicial, c, locale)}. Esta semana repartimos ${objCountLabel(sacados, c, locale)}. ${formatIntrusosVaried(c, slot, tierIdx >= 2)} ${howManyPlural(c, locale)} quedan agora?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Inicial: ${inicial}`, eu: `Hasieran: ${inicial}`, ca: `Inicial: ${inicial}`, gl: `Inicial: ${inicial}` }, locale),
          pickL({ es: `Repartidos: ${sacados}`, eu: `Banatuta: ${sacados}`, ca: `Repartits: ${sacados}`, gl: `Repartidos: ${sacados}` }, locale),
        ],
        datosIntrusos: tierIdx >= 2 ? [intruso, intruso2] : [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} que quedan`, eu: `Geratzen diren ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} que queden`, gl: `${capFirst(c.objPlural)} que quedan` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} que quedan`, `Cantidad inicial (${inicial})`, intruso],
            eu: [`Geratzen diren ${c.objEuStem}ak`, `Hasierako kopurua (${inicial})`, intruso],
            ca: [`${capFirst(c.objPlural)} que queden`, `Quantitat inicial (${inicial})`, intruso],
            gl: [`${capFirst(c.objPlural)} que quedan`, `Cantidade inicial (${inicial})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Al repartir o entregar sacamos ${sacados} del total ${inicial} → restamos.`,
            eu: `Banatzean ${sacados} kentzen dizkiogu ${inicial} guztizkoari → kenketa.`,
            ca: `En repartir treiem ${sacados} del total ${inicial} → restem.`,
            gl: `Ao repartir sacamos ${sacados} do total ${inicial} → restamos.`,
          },
          locale
        ),
        estructuraOpciones: [`${inicial} − ${sacados}`, `${inicial} + ${sacados}`, `${sacados} + ${sacados}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${inicial}`, parteA: `${sacados}`, parteB: '?' },
        operacionOpciones: [`${inicial} − ${sacados} = ${quedan}`, `${inicial} + ${sacados} = ${inicial + sacados}`, `${inicial} − ${sacados - 10} = ${quedan + 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: quedan,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba sumando:', eu: 'Egiaztatu batuz:', ca: 'Comprova sumant:', gl: 'Comproba sumando:' }, locale),
        verificacionOpciones: [`${quedan} + ${sacados} = ${inicial}`, `${inicial} + ${sacados} = ${inicial + sacados}`, `${quedan} − 10 = ${Math.max(0, quedan - 10)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g2_take_llevada', `g2_m${mision.numero}_s${slot}_tk_${inicial}_${sacados}`, p, { kind: 'recta_salto', inicio: inicial, salto: sacados, op: 'resta' }, 2, locale);
    }

    case 1: {
      // Grupos iguales: suma repetida hasta M9, multiplicación a partir de M10
      const useMultNotation = allowMult;
      const cajas = randInt(3, useMultNotation ? ranges.cajasMax : Math.min(5, ranges.cajasMax));
      const porCaja = tierIdx === 0 ? pickOne([2, 4, 5]) : randInt(3, 8);
      const total = cajas * porCaja;
      const sumRep = Array.from({ length: cajas }, () => String(porCaja)).join(' + ');
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} preparamos ${contCountLabel(cajas, c, locale)} iguales con ${objCountLabel(porCaja, c, locale)} en cada uno. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reunimos en total?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(cajas, c, locale)} berdin prestatu ditugu, bakoitzean ${objCountLabel(porCaja, c, locale)} jarrita. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ditugu guztira?`,
            ca: `${pickPlaceIntro(c, slot, locale)} preparem ${contCountLabel(cajas, c, locale)} iguals amb ${objCountLabel(porCaja, c, locale)} a cadascun. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reunim en total?`,
            gl: `${pickPlaceIntro(c, slot, locale)} preparamos ${contCountLabel(cajas, c, locale)} iguais con ${objCountLabel(porCaja, c, locale)} en cada un. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reunimos en total?`,
          },
          locale
        ),
        datosReales: [contCountLabel(cajas, c, locale), pickL({ es: `${porCaja} por ${c.contSingular}`, eu: `${porCaja} bakoitzean`, ca: `${porCaja} per ${c.contSingular}`, gl: `${porCaja} por ${c.contSingular}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Total de ${c.objPlural}`, eu: `${capFirst(c.objEuStem)}ak guztira`, ca: `Total de ${c.objPlural}`, gl: `Total de ${c.objPlural}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Total de ${c.objPlural}`, `Número de ${c.contPlural}`, intruso],
            eu: [`${capFirst(c.objEuStem)}ak guztira`, `${capFirst(c.contEuStem)} kopurua`, intruso],
            ca: [`Total de ${c.objPlural}`, `Nombre de ${c.contPlural}`, intruso],
            gl: [`Total de ${c.objPlural}`, `Número de ${c.contPlural}`, intruso],
          },
          locale
        ),
        alertaPalabraClave: useMultNotation
          ? pickL(
              {
                es: `Son ${cajas} grupos iguales de ${porCaja}: multiplicamos ${cajas} × ${porCaja}.`,
                eu: `${porCaja}eko ${cajas} talde berdin dira: ${cajas} × ${porCaja} biderkatu.`,
                ca: `Són ${cajas} grups iguals de ${porCaja}: multipliquem ${cajas} × ${porCaja}.`,
                gl: `Son ${cajas} grupos iguais de ${porCaja}: multiplicamos ${cajas} × ${porCaja}.`,
              },
              locale
            )
          : pickL(
              {
                es: `Son ${cajas} grupos iguales de ${porCaja}: sumamos ${porCaja} exactamente ${cajas} veces.`,
                eu: `${porCaja}eko ${cajas} talde berdin dira: ${porCaja} batu ${cajas} aldiz.`,
                ca: `Són ${cajas} grups iguals de ${porCaja}: sumem ${porCaja} exactament ${cajas} vegades.`,
                gl: `Son ${cajas} grupos iguais de ${porCaja}: sumamos ${porCaja} exactamente ${cajas} veces.`,
              },
              locale
            ),
        estructuraOpciones: [useMultNotation ? `${cajas} × ${porCaja}` : sumRep, `${cajas} + ${porCaja}`, `${Math.max(cajas, porCaja)} − ${Math.min(cajas, porCaja)}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: '?',
          parteA: contCountLabel(cajas, c, locale),
          parteB: objCountLabel(porCaja, c, locale),
          gruposCount: cajas,
        },
        operacionOpciones: useMultNotation
          ? [`${cajas} × ${porCaja} = ${total}`, `${cajas} + ${porCaja} = ${cajas + porCaja}`, `${cajas} × ${porCaja + 1} = ${total + cajas}`]
          : [`${sumRep} = ${total}`, `${cajas} + ${porCaja} = ${cajas + porCaja}`, `${sumRep} + ${porCaja} = ${total + porCaja}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: total,
        unidadResultado: c.objPlural,
        preguntaVerificacion: useMultNotation
          ? pickL({ es: 'Comprueba con suma repetida:', eu: 'Egiaztatu batuketa errepikatuarekin:', ca: 'Comprova amb suma repetida:', gl: 'Comproba con suma repetida:' }, locale)
          : pickL({ es: 'Comprueba quitando un grupo:', eu: 'Egiaztatu talde bat kenduz:', ca: 'Comprova traient un grup:', gl: 'Comproba quitando un grupo:' }, locale),
        verificacionOpciones: useMultNotation
          ? [`${sumRep} = ${total}`, `${cajas} + ${porCaja} = ${cajas + porCaja}`, `${total} + ${porCaja} = ${total + porCaja}`]
          : [`${total} − ${porCaja} = ${total - porCaja}`, `${cajas} + ${porCaja} = ${cajas + porCaja}`, `${total} + ${porCaja} = ${total + porCaja}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g2_grupos', `g2_m${mision.numero}_s${slot}_grp_${cajas}_${porCaja}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 2: {
      // "Cuánto falta" con salto de decenas/centenas en la recta numérica
      const actual = randInt(ranges.min, ranges.max);
      const falta = randInt(ranges.diffMin, ranges.diffMax);
      const meta = actual + falta;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} la meta es reunir ${objCountLabel(meta, c, locale)} para ${c.itemA}. Ya hemos conseguido ${actual}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} faltan todavía?`,
            eu: `${pickPlaceIntro(c, slot, locale)} helburua ${objCountLabel(meta, c, locale)} biltzea da. Dagoeneko ${actual} lortu ditugu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} falta dira oraindik?`,
            ca: `${pickPlaceIntro(c, slot, locale)} la meta és reunir ${objCountLabel(meta, c, locale)} ${caPerA(c.itemA)}. Ja n’hem aconseguit ${actual}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} falten encara?`,
            gl: `${pickPlaceIntro(c, slot, locale)} a meta é reunir ${objCountLabel(meta, c, locale)} para ${c.itemA}. Xa conseguimos ${actual}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} faltan aínda?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Meta: ${meta}`, eu: `Helburua: ${meta}`, ca: `Meta: ${meta}`, gl: `Meta: ${meta}` }, locale),
          pickL({ es: `Conseguidos: ${actual}`, eu: `Lortuak: ${actual}`, ca: `Aconseguits: ${actual}`, gl: `Conseguidos: ${actual}` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} que faltan`, eu: `Falta diren ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} que falten`, gl: `${capFirst(c.objPlural)} que faltan` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} que faltan`, `Meta total (${meta})`, intruso],
            eu: [`Falta diren ${c.objEuStem}ak`, `Helburu osoa (${meta})`, intruso],
            ca: [`${capFirst(c.objPlural)} que falten`, `Meta total (${meta})`, intruso],
            gl: [`${capFirst(c.objPlural)} que faltan`, `Meta total (${meta})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Calculamos cuánto falta desde ${actual} hasta ${meta}: ${meta} − ${actual}.`,
            eu: `${actual}(e)tik ${meta}(e)ra zenbat falta den kalkulatzen dugu: ${meta} − ${actual}.`,
            ca: `Calculem quant falta des de ${actual} fins a ${meta}: ${meta} − ${actual}.`,
            gl: `Calculamos canto falta desde ${actual} ata ${meta}: ${meta} − ${actual}.`,
          },
          locale
        ),
        estructuraOpciones: [`${meta} − ${actual}`, `${meta} + ${actual}`, `${actual} + 10`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${meta}`, parteA: `${actual}`, salto: '+ ?' },
        operacionOpciones: [`${meta} − ${actual} = ${falta}`, `${meta} + ${actual} = ${meta + actual}`, `${meta} − ${actual - 5} = ${falta + 5}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: falta,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba dando el salto:', eu: 'Egiaztatu jauzia eginez:', ca: 'Comprova fent el salt:', gl: 'Comproba dando o salto:' }, locale),
        verificacionOpciones: [`${actual} + ${falta} = ${meta}`, `${meta} + ${falta} = ${meta + falta}`, `${actual} − ${falta} = ${Math.max(0, actual - falta)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g2_cuanto_falta', `g2_m${mision.numero}_s${slot}_cf_${actual}_${meta}`, p, { kind: 'recta_salto', inicio: actual, salto: falta, op: 'suma', ocultar: 'salto' }, 2, locale);
    }

    case 3: {
      // Comparación inversa ("tiene X MÁS que..." -> restar)
      const menor = randInt(ranges.min, ranges.max);
      const diff = randInt(ranges.diffMin, ranges.diffMax);
      const mayor = menor + diff;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} reúne ${objCountLabel(mayor, c, locale)}, que son ${diff} MÁS que ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reúne ${nombre2}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${objCountLabel(mayor, c, locale)} bildu ditu, ${euErg(nombre2)} baino ${diff} GEHIAGO. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ditu ${euErg(nombre2)}?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} reuneix ${objCountLabel(mayor, c, locale)}, que són ${diff} MÉS que ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reuneix ${nombre2}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} reúne ${objCountLabel(mayor, c, locale)}, que son ${diff} MÁIS ca ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reúne ${nombre2}?`,
          },
          locale
        ),
        datosReales: [`${nombre}: ${mayor}`, pickL({ es: `Diferencia: ${diff}`, eu: `Aldea: ${diff}`, ca: `Diferència: ${diff}`, gl: `Diferenza: ${diff}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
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
            es: `Trampa de «MÁS»: ${nombre} tiene más, así que ${nombre2} tiene menos → restamos.`,
            eu: `«GEHIAGO» tranpa: ${nombre}(e)k du gehien; beraz, ${nombre2}(e)k gutxiago du → kendu.`,
            ca: `Trampa de «MÉS»: ${nombre} en té més, així que ${nombre2} en té menys → restem.`,
            gl: `Trampa de «MÁIS»: ${nombre} ten máis, así que ${nombre2} ten menos → restamos.`,
          },
          locale
        ),
        estructuraOpciones: [`${mayor} − ${diff}`, `${mayor} + ${diff}`, allowMult ? `${mayor} × 2` : `${mayor} + ${mayor}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `${diff}`, parteA: `${nombre}: ${mayor}`, parteB: `${nombre2}: ?` },
        operacionOpciones: [`${mayor} − ${diff} = ${menor}`, `${mayor} + ${diff} = ${mayor + diff}`, `${mayor} − ${diff + 5} = ${Math.max(0, menor - 5)}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: menor,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' }, locale),
        verificacionOpciones: [`${menor} + ${diff} = ${mayor}`, `${mayor} + ${diff} = ${mayor + diff}`, `${menor} − ${diff} = ${Math.max(0, menor - diff)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g2_comp_mas', `g2_m${mision.numero}_s${slot}_cm_${mayor}_${diff}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 4: {
      // Reparto exacto sencillo: sumandos iguales hasta M9, división a partir de M10
      const grupos = pickOne(allowMult ? [2, 3, 4, 5] : [2, 3, 4]);
      const cadaUno = allowMult ? (tierIdx <= 1 ? randInt(4, 9) : randInt(6, 15)) : randInt(3, 8);
      const total = grupos * cadaUno;
      const sumRepEach = Array.from({ length: grupos }, () => String(cadaUno)).join(' + ');
      const sumRepWrong = Array.from({ length: grupos }, () => String(cadaUno + 1)).join(' + ');
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} repartimos ${objCountLabel(total, c, locale)} en partes iguales entre ${contCountLabel(grupos, c, locale)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} van en cada uno?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(total, c, locale)} zati berdinetan banatzen ditugu ${contCountLabel(grupos, c, locale)} artean. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} doaz bakoitzean?`,
            ca: `${pickPlaceIntro(c, slot, locale)} repartim ${objCountLabel(total, c, locale)} a parts iguals entre ${contCountLabel(grupos, c, locale)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} van a cadascun?`,
            gl: `${pickPlaceIntro(c, slot, locale)} repartimos ${objCountLabel(total, c, locale)} en partes iguais entre ${contCountLabel(grupos, c, locale)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} van en cada un?`,
          },
          locale
        ),
        datosReales: [objCountLabel(total, c, locale), contCountLabel(grupos, c, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} por ${c.contSingular}`, eu: `${capFirst(c.contEuStem)} bakoitzeko ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} per ${c.contSingular}`, gl: `${capFirst(c.objPlural)} por ${c.contSingular}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} por ${c.contSingular}`, `Total (${total})`, intruso],
            eu: [`${capFirst(c.contEuStem)} bakoitzeko ${c.objEuStem}ak`, `Guztira (${total})`, intruso],
            ca: [`${capFirst(c.objPlural)} per ${c.contSingular}`, `Total (${total})`, intruso],
            gl: [`${capFirst(c.objPlural)} por ${c.contSingular}`, `Total (${total})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: allowMult
          ? pickL(
              {
                es: `Repartir en partes iguales entre ${grupos} significa dividir ${total} ÷ ${grupos}.`,
                eu: `${grupos}(e)n artean zati berdinetan banatzea ${total} ÷ ${grupos} zatitzea da.`,
                ca: `Repartir a parts iguals entre ${grupos} vol dir dividir ${total} ÷ ${grupos}.`,
                gl: `Repartir en partes iguais entre ${grupos} significa dividir ${total} ÷ ${grupos}.`,
              },
              locale
            )
          : pickL(
              {
                es: `Buscamos qué número sumado ${grupos} veces iguales da ${total}.`,
                eu: `${grupos} aldiz berdin batuta ${total} ematen duen zenbakia bilatzen dugu.`,
                ca: `Busquem quin nombre sumat ${grupos} vegades iguals dona ${total}.`,
                gl: `Buscamos que número sumado ${grupos} veces iguais dá ${total}.`,
              },
              locale
            ),
        estructuraOpciones: allowMult
          ? [`${total} ÷ ${grupos}`, `${total} × ${grupos}`, `${total} − ${grupos}`]
          : [sumRepEach, `${total} − ${grupos}`, `${total} + ${grupos}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: `${total}`,
          parteA: contCountLabel(grupos, c, locale),
          parteB: `? ${c.objPlural}`,
          gruposCount: grupos,
        },
        operacionOpciones: allowMult
          ? [`${total} ÷ ${grupos} = ${cadaUno}`, `${total} − ${grupos} = ${total - grupos}`, `${total} + ${grupos} = ${total + grupos}`]
          : [`${sumRepEach} = ${total}`, `${sumRepWrong} = ${grupos * (cadaUno + 1)}`, `${total} − ${grupos} = ${total - grupos}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: cadaUno,
        unidadResultado: c.objPlural,
        preguntaVerificacion: allowMult
          ? pickL({ es: 'Comprueba multiplicando:', eu: 'Egiaztatu biderkatuz:', ca: 'Comprova multiplicant:', gl: 'Comproba multiplicando:' }, locale)
          : pickL({ es: 'Comprueba quitando un grupo:', eu: 'Egiaztatu talde bat kenduz:', ca: 'Comprova traient un grup:', gl: 'Comproba quitando un grupo:' }, locale),
        verificacionOpciones: allowMult
          ? [`${grupos} × ${cadaUno} = ${total}`, `${grupos} + ${cadaUno} = ${grupos + cadaUno}`, `${total} × ${grupos} = ${total * grupos}`]
          : [`${total} − ${cadaUno} = ${total - cadaUno}`, `${grupos} + ${cadaUno} = ${grupos + cadaUno}`, `${total} + ${cadaUno} = ${total + cadaUno}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g2_reparto', `g2_m${mision.numero}_s${slot}_rep_${total}_${grupos}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 5: {
      // Suma de dos o tres partes con centenas/decenas y dato intruso
      const a = randInt(ranges.min, ranges.max);
      const b = randInt(ranges.min, ranges.max);
      const total = a + b;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} el equipo de ${nombre} prepara ${objCountLabel(a, c, locale)} y el equipo de ${nombre2} añade ${objCountLabel(b, c, locale)}. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} preparan juntos?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euGen(nombre)} taldeak ${objCountLabel(a, c, locale)} prestatu ditu eta ${euGen(nombre2)} taldeak ${objCountLabel(b, c, locale)} gehitu ditu. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} prestatu dituzte elkarrekin?`,
            ca: `${pickPlaceIntro(c, slot, locale)} l’equip ${formatCatalanDe(nombre)} prepara ${objCountLabel(a, c, locale)} i l’equip ${formatCatalanDe(nombre2)} n’afegeix ${objCountLabel(b, c, locale)}. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} preparen junts?`,
            gl: `${pickPlaceIntro(c, slot, locale)} o equipo de ${nombre} prepara ${objCountLabel(a, c, locale)} e o equipo de ${nombre2} engade ${objCountLabel(b, c, locale)}. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} preparan xuntos?`,
          },
          locale
        ),
        datosReales: [`${nombre}: ${a}`, `${nombre2}: ${b}`],
        datosIntrusos: [intruso, intruso2],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Total de ${c.objPlural}`, eu: `${capFirst(c.objEuStem)}ak guztira`, ca: `Total de ${c.objPlural}`, gl: `Total de ${c.objPlural}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Total de ${c.objPlural}`, intruso, `Diferencia`],
            eu: [`${capFirst(c.objEuStem)}ak guztira`, intruso, `Aldea`],
            ca: [`Total de ${c.objPlural}`, intruso, `Diferència`],
            gl: [`Total de ${c.objPlural}`, intruso, `Diferenza`],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Reunimos las aportaciones de ambos equipos (${a} + ${b}) ignorando los intrusos.`,
            eu: `Bi taldeen ekarpenak batzen ditugu (${a} + ${b}) datu arrotzak baztertuz.`,
            ca: `Reunim les aportacions de tots dos equips (${a} + ${b}) ignorant els intrusos.`,
            gl: `Reunimos as achegas de ambos equipos (${a} + ${b}) ignorando os intrusos.`,
          },
          locale
        ),
        estructuraOpciones: [`${a} + ${b}`, `${Math.max(a, b)} − ${Math.min(a, b)}`, `${a} + 10`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: '?', parteA: `${a}`, parteB: `${b}` },
        operacionOpciones: [`${a} + ${b} = ${total}`, `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`, `${a} + ${b + 10} = ${total + 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: total,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba restando una parte:', eu: 'Egiaztatu zati bat kenduz:', ca: 'Comprova restant una part:', gl: 'Comproba restando unha parte:' }, locale),
        verificacionOpciones: [`${total} − ${b} = ${a}`, `${total} + ${b} = ${total + b}`, `${a} − ${b} = ${Math.abs(a - b)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_intrusos',
      };
      return buildIdealChallenge('g2_suma_equipos', `g2_m${mision.numero}_s${slot}_sum_${a}_${b}`, p, { kind: 'recta_salto', inicio: a, salto: b, op: 'suma' }, 2, locale);
    }

    case 6: {
      // Salto de minutos en horario o medida temática sobre recta numérica
      const startH = randInt(9, 17);
      const startM = pickOne([0, 15, 30]);
      const startTot = startH * 60 + startM;
      const dur = tierIdx <= 1 ? pickOne([15, 20, 30]) : pickOne([25, 35, 45]);
      const endTot = startTot + dur;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} llevamos ${startM} minutos revisando ${c.medidaCtx} y seguimos ${dur} minutos más desde las ${formatTimeHHMM(startTot)}. ${formatIntrusosVaried(c, slot)} ¿Cuántos minutos acumularemos en total al terminar?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${startM} minutu daramatzagu ${c.medidaCtx} berrikusten, eta ${formatBasqueNoun(dur, 'minutu')} gehiago jarraituko dugu ${formatTimeHHMM(startTot)}etatik aurrera. ${formatIntrusosVaried(c, slot)} Zenbat minutu pilatuko ditugu guztira amaitzean?`,
            ca: `${pickPlaceIntro(c, slot, locale)} portem ${startM} minuts revisant ${c.medidaCtx} i hi seguim ${dur} minuts més des de les ${formatTimeHHMM(startTot)}. ${formatIntrusosVaried(c, slot)} Quants minuts acumularem en total en acabar?`,
            gl: `${pickPlaceIntro(c, slot, locale)} levamos ${startM} minutos revisando ${c.medidaCtx} e seguimos ${dur} minutos máis desde as ${formatTimeHHMM(startTot)}. ${formatIntrusosVaried(c, slot)} Cantos minutos acumularemos en total ao rematar?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Minuto inicial: ${startM}`, eu: `Hasierako minutua: ${startM}`, ca: `Minut inicial: ${startM}`, gl: `Minuto inicial: ${startM}` }, locale),
          pickL({ es: `Duración: ${dur} min`, eu: `Iraupena: ${dur} min`, ca: `Durada: ${dur} min`, gl: `Duración: ${dur} min` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Minutos acumulados', eu: 'Metatutako minutuak', ca: 'Minuts acumulats', gl: 'Minutos acumulados' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Minutos acumulados', `Hora de inicio (${formatTimeHHMM(startTot)})`, intruso],
            eu: ['Metatutako minutuak', `Hasiera-ordua (${formatTimeHHMM(startTot)})`, intruso],
            ca: ['Minuts acumulats', `Hora d’inici (${formatTimeHHMM(startTot)})`, intruso],
            gl: ['Minutos acumulados', `Hora de inicio (${formatTimeHHMM(startTot)})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Avanzamos +${dur} minutos desde el minuto ${startM} (hora final ${formatTimeHHMM(endTot)}).`,
            eu: `${startM}. minututik +${dur} minutu aurreratzen dugu (amaiera: ${formatTimeHHMM(endTot)}).`,
            ca: `Avancem +${dur} minuts des del minut ${startM} (hora final ${formatTimeHHMM(endTot)}).`,
            gl: `Avanzamos +${dur} minutos desde o minuto ${startM} (hora final ${formatTimeHHMM(endTot)}).`,
          },
          locale
        ),
        estructuraOpciones: [`${startM} + ${dur}`, `${dur} − ${startM}`, `60 − ${dur}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${startM + dur} min`, parteA: `${startM} min`, salto: `+ ${dur} min` },
        operacionOpciones: [`${startM} + ${dur} = ${startM + dur}`, `${Math.max(startM, dur)} − ${Math.min(startM, dur)} = ${Math.abs(dur - startM)}`, `${startM} + ${dur + 10} = ${startM + dur + 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: startM + dur,
        unidadResultado: 'min',
        preguntaVerificacion: pickL({ es: 'Comprueba la equivalencia en reloj:', eu: 'Egiaztatu ordularian:', ca: 'Comprova al rellotge:', gl: 'Comproba no reloxo:' }, locale),
        verificacionOpciones: [
          `${formatTimeHHMM(startTot)} + ${dur} min = ${formatTimeHHMM(endTot)}`,
          `${formatTimeHHMM(startTot)} − ${dur} min = ${formatTimeHHMM(startTot)}`,
          `${dur} + 60 = ${dur + 60}`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g2_tiempo_recta', `g2_m${mision.numero}_s${slot}_tmp_${startTot}_${dur}`, p, {
        kind: 'recta_salto',
        inicio: startM,
        salto: dur,
        op: 'suma',
        etiquetaInicio: `${startM} min`,
        etiquetaSalto: `+ ${dur} min`,
        etiquetaFin: `${startM + dur} min`,
      }, 2, locale);
    }

    default: {
      // Dato faltante temático
      const baseQty = randInt(ranges.min, ranges.max);
      const sup = randInt(ranges.diffMin, ranges.diffMax);
      const totalSup = baseQty + sup;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} ya guardó ${objCountLabel(baseQty, c, locale)} por la mañana y por la tarde añadió una caja nueva. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} tiene al terminar el día?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${objCountLabel(baseQty, c, locale)} gorde ditu goizean eta arratsaldean kaxa berri bat gehitu du. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ditu eguna amaitzean?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} ja va desar ${objCountLabel(baseQty, c, locale)} al matí i a la tarda hi va afegir una caixa nova. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} té en acabar el dia?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} xa gardou ${objCountLabel(baseQty, c, locale)} pola mañá e pola tarde engadiu unha caixa nova. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ten ao rematar o día?`,
          },
          locale
        ),
        datosReales: [pickL({ es: `Mañana: ${baseQty}`, eu: `Goizean: ${baseQty}`, ca: `Matí: ${baseQty}`, gl: `Mañá: ${baseQty}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: `Falta saber cuántos ${c.objPlural} traía la caja nueva de la tarde.`,
            eu: `Arratsaldeko kaxa berriak zenbat ${c.objEuStem} zituen jakitea falta da.`,
            ca: `Falta saber quants ${c.objPlural} portava la caixa nova de la tarda.`,
            gl: `Falta saber cantos ${c.objPlural} traía a caixa nova da tarde.`,
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`Cuántos venían en la caja (ej. ${sup})`, intruso, `La hora de la tarde`],
            eu: [`Kaxan zenbat zetozen (adib. ${sup})`, intruso, `Arratsaldeko ordua`],
            ca: [`Quants en venien a la caixa (ex. ${sup})`, intruso, `L’hora de la tarda`],
            gl: [`Cantos viñan na caixa (ex. ${sup})`, intruso, `A hora da tarde`],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: `Total al final del día`, eu: `Egunaren amaieran guztira`, ca: `Total al final del dia`, gl: `Total ao final do día` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Total al final del día`, `Cantidad de la mañana (${baseQty})`, intruso],
            eu: [`Egunaren amaieran guztira`, `Goizeko kopurua (${baseQty})`, intruso],
            ca: [`Total al final del dia`, `Quantitat del matí (${baseQty})`, intruso],
            gl: [`Total ao final do día`, `Cantidade da mañá (${baseQty})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Falta el contenido de la caja nueva. Con el supuesto de ${sup}, sumamos ${baseQty} + ${sup}.`,
            eu: `Kaxa berriaren edukia falta da. ${sup} direla suposatuz, ${baseQty} + ${sup} batzen ditugu.`,
            ca: `Falta el contingut de la caixa nova. Amb el supòsit de ${sup}, sumem ${baseQty} + ${sup}.`,
            gl: `Falta o contido da caixa nova. Co suposto de ${sup}, sumamos ${baseQty} + ${sup}.`,
          },
          locale
        ),
        estructuraOpciones: [`${baseQty} + ${sup} (supuesto)`, `${baseQty} − ${sup}`, allowMult ? `${baseQty} × 2` : `${baseQty} + ${baseQty}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: '?', parteA: `${baseQty}`, parteB: `${sup} (?)` },
        operacionOpciones: [`${baseQty} + ${sup} = ${totalSup}`, `${baseQty} − ${sup} = ${Math.abs(baseQty - sup)}`, `${baseQty} + 1 = ${baseQty + 1}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: totalSup,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: '¿Por qué no podíamos calcular sin suposición?', eu: 'Zergatik ezin genuen kalkulatu suposiziorik gabe?', ca: 'Per què no podíem calcular sense suposició?', gl: 'Por que non podiamos calcular sen suposición?' }, locale),
        verificacionOpciones: pickL(
          {
            es: ['Faltaba el dato de la caja añadida', 'Había que restar el intruso', 'Sobraban todos los números'],
            eu: ['Gehitutako kaxaren datua falta zen', 'Datu arrotza kendu behar zen', 'Zenbaki guztiak sobran zeuden'],
            ca: ['Faltava la dada de la caixa afegida', 'Calia restar l’intrús', 'Sobraven tots els nombres'],
            gl: ['Faltaba o dato da caixa engadida', 'Había que restar o intruso', 'Sobrabran todos os números'],
          },
          locale
        ),
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g2_falta_dato', `g2_m${mision.numero}_s${slot}_fd_${baseQty}_${sup}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }
  }
}

// ============================================================================
// 3.º PRIMARIA — 8 ESTRATEGIAS VARIADAS DENTRO DEL TEMA DE CADA MISIÓN
// ============================================================================
export function makeGrade3IdealCase(
  mision: LaboratorioIdealMision,
  slot: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  if (slot === 0 && res.theme.sceneKey) {
    const sceneCh = makeSceneSlotChallenge(mision, res);
    if (sceneCh) return sceneCh;
  }

  const { locale, c, tierIdx, intruso, intruso2 } = res;
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre, nombre2] = pickNames(locale);
  const mode = (slot + mision.numero) % 8;

  // Progresión 3.º: M1 repaso 2º (<=400), M2-4 (<=1200), M5-8 (<=3800), M9-12 (<=9200)
  const ranges = [
    { bigMin: 120, bigMax: 280, diffMin: 35, diffMax: 95, multA: [3, 6], multB: [6, 12] },
    { bigMin: 280, bigMax: 850, diffMin: 60, diffMax: 220, multA: [4, 8], multB: [12, 24] },
    { bigMin: 950, bigMax: 2400, diffMin: 180, diffMax: 550, multA: [5, 9], multB: [18, 35] },
    { bigMin: 2600, bigMax: 6800, diffMin: 420, diffMax: 1450, multA: [6, 10], multB: [24, 48] },
  ][tierIdx];

  switch (mode) {
    case 0: {
      // División / reparto exacto en lotes
      const grupos = randInt(ranges.multA[0], Math.min(9, ranges.multA[1]));
      const cadaUno = randInt(ranges.multB[0], ranges.multB[1]);
      const total = grupos * cadaUno;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} organizamos ${objCountLabel(total, c, locale)} en ${contCountLabel(grupos, c, locale)} iguales. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} colocamos en cada ${c.contSingular}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${objCountLabel(total, c, locale)} antolatzen ditugu ${contCountLabel(grupos, c, locale)} berdinetan. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} jartzen ditugu ${c.contSingular} bakoitzean?`,
            ca: `${pickPlaceIntro(c, slot, locale)} organitzem ${objCountLabel(total, c, locale)} en ${contCountLabel(grupos, c, locale)} iguals. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} col·loquem a cada ${c.contSingular}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} organizamos ${objCountLabel(total, c, locale)} en ${contCountLabel(grupos, c, locale)} iguais. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} colocamos en cada ${c.contSingular}?`,
          },
          locale
        ),
        datosReales: [objCountLabel(total, c, locale), contCountLabel(grupos, c, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} por ${c.contSingular}`, eu: `${capFirst(c.contEuStem)} bakoitzeko ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} per ${c.contSingular}`, gl: `${capFirst(c.objPlural)} por ${c.contSingular}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} por ${c.contSingular}`, `Total (${formatEsNumber(total)})`, intruso],
            eu: [`${capFirst(c.contEuStem)} bakoitzeko ${c.objEuStem}ak`, `Guztira (${formatEsNumber(total)})`, intruso],
            ca: [`${capFirst(c.objPlural)} per ${c.contSingular}`, `Total (${formatEsNumber(total)})`, intruso],
            gl: [`${capFirst(c.objPlural)} por ${c.contSingular}`, `Total (${formatEsNumber(total)})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Repartir ${formatEsNumber(total)} entre ${grupos} grupos iguales → dividimos.`,
            eu: `${formatEsNumber(total)} ${grupos} talde berdinetan banatzea → zatiketa.`,
            ca: `Repartir ${formatEsNumber(total)} entre ${grupos} grups iguals → dividim.`,
            gl: `Repartir ${formatEsNumber(total)} entre ${grupos} grupos iguais → dividimos.`,
          },
          locale
        ),
        estructuraOpciones: [`${total} ÷ ${grupos}`, `${total} × ${grupos}`, `${total} − ${grupos}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: `${formatEsNumber(total)}`,
          parteA: contCountLabel(grupos, c, locale),
          parteB: `? ${c.objPlural}`,
          gruposCount: grupos,
        },
        operacionOpciones: [`${total} ÷ ${grupos} = ${cadaUno}`, `${total} − ${grupos} = ${total - grupos}`, `${total} ÷ ${grupos} = ${cadaUno + 2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: cadaUno,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba multiplicando:', eu: 'Egiaztatu biderkatuz:', ca: 'Comprova multiplicant:', gl: 'Comproba multiplicando:' }, locale),
        verificacionOpciones: [`${grupos} × ${cadaUno} = ${total}`, `${grupos} + ${cadaUno} = ${grupos + cadaUno}`, `${total} × ${grupos} = ${total * grupos}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g3_div_exacta', `g3_m${mision.numero}_s${slot}_div_${total}_${grupos}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 1: {
      // Comparación de cantidades grandes con "MÁS que"
      const menor = randInt(ranges.bigMin, ranges.bigMax);
      const diff = randInt(ranges.diffMin, ranges.diffMax);
      const mayor = menor + diff;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} el grupo de ${nombre} reúne ${objCountLabel(mayor, c, locale)}, que son ${formatEsNumber(diff)} MÁS que el grupo de ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reúne ${nombre2}?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euGen(nombre)} taldeak ${objCountLabel(mayor, c, locale)} bildu ditu, ${euGen(nombre2)} taldeak baino ${formatEsNumber(diff)} GEHIAGO. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} bildu ditu ${euErg(nombre2)}?`,
            ca: `${pickPlaceIntro(c, slot, locale)} el grup ${formatCatalanDe(nombre)} reuneix ${objCountLabel(mayor, c, locale)}, que són ${formatEsNumber(diff)} MÉS que el grup ${formatCatalanDe(nombre2)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reuneix ${nombre2}?`,
            gl: `${pickPlaceIntro(c, slot, locale)} o grupo de ${nombre} reúne ${objCountLabel(mayor, c, locale)}, que son ${formatEsNumber(diff)} MÁIS ca o grupo de ${nombre2}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} reúne ${nombre2}?`,
          },
          locale
        ),
        datosReales: [`${nombre}: ${formatEsNumber(mayor)}`, pickL({ es: `Diferencia: ${formatEsNumber(diff)}`, eu: `Aldea: ${formatEsNumber(diff)}`, ca: `Diferència: ${formatEsNumber(diff)}`, gl: `Diferenza: ${formatEsNumber(diff)}` }, locale)],
        datosIntrusos: [intruso],
        faltaDato: false,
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
            es: `${nombre} tiene ${formatEsNumber(diff)} MÁS; luego ${nombre2} tiene menos → restamos.`,
            eu: `${nombre}(e)k ${formatEsNumber(diff)} GEHIAGO ditu; beraz, ${nombre2}(e)k gutxiago → kendu.`,
            ca: `${nombre} en té ${formatEsNumber(diff)} MÉS; doncs ${nombre2} en té menys → restem.`,
            gl: `${nombre} ten ${formatEsNumber(diff)} MÁIS; logo ${nombre2} ten menos → restamos.`,
          },
          locale
        ),
        estructuraOpciones: [`${mayor} − ${diff}`, `${mayor} + ${diff}`, `${mayor} × 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `${formatEsNumber(diff)}`, parteA: `${nombre}: ${formatEsNumber(mayor)}`, parteB: `${nombre2}: ?` },
        operacionOpciones: [`${mayor} − ${diff} = ${menor}`, `${mayor} + ${diff} = ${mayor + diff}`, `${mayor} − ${diff + 20} = ${Math.max(0, menor - 20)}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: menor,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba sumando:', eu: 'Egiaztatu batuz:', ca: 'Comprova sumant:', gl: 'Comproba sumando:' }, locale),
        verificacionOpciones: [`${menor} + ${diff} = ${mayor}`, `${mayor} + ${diff} = ${mayor + diff}`, `${menor} − ${diff} = ${Math.max(0, menor - diff)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g3_comp_mas', `g3_m${mision.numero}_s${slot}_cm_${mayor}_${diff}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 2: {
      // Multiplicación (lotes × objetos)
      const lotes = randInt(ranges.multA[0], Math.min(10, ranges.multA[1]));
      const porLote = randInt(ranges.multB[0], ranges.multB[1]);
      const total = lotes * porLote;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} llegan ${contCountLabel(lotes, c, locale)} completos. En cada ${c.contSingular} caben exactamente ${objCountLabel(porLote, c, locale)}. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} llegan en total?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(lotes, c, locale)} oso iritsi dira. ${capFirst(c.contEuStem)} bakoitzean ${objCountLabel(porLote, c, locale)} sartzen dira. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} iritsi dira guztira?`,
            ca: `${pickPlaceIntro(c, slot, locale)} arriben ${contCountLabel(lotes, c, locale)} complets. A cada ${c.contSingular} hi caben exactament ${objCountLabel(porLote, c, locale)}. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} arriben en total?`,
            gl: `${pickPlaceIntro(c, slot, locale)} chegan ${contCountLabel(lotes, c, locale)} completos. En cada ${c.contSingular} caben exactamente ${objCountLabel(porLote, c, locale)}. ${formatIntrusosVaried(c, slot, true)} ${howManyPlural(c, locale)} chegan en total?`,
          },
          locale
        ),
        datosReales: [contCountLabel(lotes, c, locale), pickL({ es: `${porLote} por ${c.contSingular}`, eu: `${porLote} bakoitzean`, ca: `${porLote} per ${c.contSingular}`, gl: `${porLote} por ${c.contSingular}` }, locale)],
        datosIntrusos: [intruso, intruso2],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Total de ${c.objPlural}`, eu: `${capFirst(c.objEuStem)}ak guztira`, ca: `Total de ${c.objPlural}`, gl: `Total de ${c.objPlural}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Total de ${c.objPlural}`, `Número de ${c.contPlural}`, intruso],
            eu: [`${capFirst(c.objEuStem)}ak guztira`, `${capFirst(c.contEuStem)} kopurua`, intruso],
            ca: [`Total de ${c.objPlural}`, `Nombre de ${c.contPlural}`, intruso],
            gl: [`Total de ${c.objPlural}`, `Número de ${c.contPlural}`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `${lotes} grupos iguales de ${porLote} → multiplicamos ${lotes} × ${porLote}.`,
            eu: `${porLote}eko ${lotes} talde berdin → ${lotes} × ${porLote} biderkatu.`,
            ca: `${lotes} grups iguals de ${porLote} → multipliquem ${lotes} × ${porLote}.`,
            gl: `${lotes} grupos iguais de ${porLote} → multiplicamos ${lotes} × ${porLote}.`,
          },
          locale
        ),
        estructuraOpciones: [`${lotes} × ${porLote}`, `${lotes} + ${porLote}`, `${porLote} ÷ ${lotes}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: '?',
          parteA: contCountLabel(lotes, c, locale),
          parteB: `${porLote}`,
          gruposCount: lotes,
        },
        operacionOpciones: [`${lotes} × ${porLote} = ${total}`, `${lotes} + ${porLote} = ${lotes + porLote}`, `${lotes} × ${porLote + 2} = ${total + 2 * lotes}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: total,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba dividiendo:', eu: 'Egiaztatu zatituz:', ca: 'Comprova dividint:', gl: 'Comproba dividindo:' }, locale),
        verificacionOpciones: [`${total} ÷ ${lotes} = ${porLote}`, `${total} + ${lotes} = ${total + lotes}`, `${porLote} − ${lotes} = ${porLote - lotes}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g3_mult', `g3_m${mision.numero}_s${slot}_mul_${lotes}_${porLote}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 3: {
      // "Cuánto falta" en la recta numérica (distancia / meta)
      const actual = randInt(ranges.bigMin, ranges.bigMax);
      const falta = randInt(ranges.diffMin, ranges.diffMax);
      const meta = actual + falta;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} el objetivo para ${c.itemA} son ${objCountLabel(meta, c, locale)}. Llevamos reunidos ${formatEsNumber(actual)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} nos faltan aún?`,
            eu: `${pickPlaceIntro(c, slot, locale)} helburua ${objCountLabel(meta, c, locale)} biltzea da. Dagoeneko ${formatEsNumber(actual)} bildu ditugu. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} falta zaizkigu oraindik?`,
            ca: `${pickPlaceIntro(c, slot, locale)} l’objectiu ${caPerA(c.itemA)} són ${objCountLabel(meta, c, locale)}. Ja en portem reunits ${formatEsNumber(actual)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} ens falten encara?`,
            gl: `${pickPlaceIntro(c, slot, locale)} o obxectivo para ${c.itemA} son ${objCountLabel(meta, c, locale)}. Levamos reunidos ${formatEsNumber(actual)}. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} nos faltan aínda?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Objetivo: ${formatEsNumber(meta)}`, eu: `Helburua: ${formatEsNumber(meta)}`, ca: `Objectiu: ${formatEsNumber(meta)}`, gl: `Obxectivo: ${formatEsNumber(meta)}` }, locale),
          pickL({ es: `Actual: ${formatEsNumber(actual)}`, eu: `Orain: ${formatEsNumber(actual)}`, ca: `Actual: ${formatEsNumber(actual)}`, gl: `Actual: ${formatEsNumber(actual)}` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} que faltan`, eu: `Falta diren ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} que falten`, gl: `${capFirst(c.objPlural)} que faltan` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`${capFirst(c.objPlural)} que faltan`, `Objetivo (${formatEsNumber(meta)})`, intruso],
            eu: [`Falta diren ${c.objEuStem}ak`, `Helburua (${formatEsNumber(meta)})`, intruso],
            ca: [`${capFirst(c.objPlural)} que falten`, `Objectiu (${formatEsNumber(meta)})`, intruso],
            gl: [`${capFirst(c.objPlural)} que faltan`, `Obxectivo (${formatEsNumber(meta)})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Para hallar cuánto falta hasta ${formatEsNumber(meta)}, restamos ${formatEsNumber(meta)} − ${formatEsNumber(actual)}.`,
            eu: `${formatEsNumber(meta)}(e)ra arte zenbat falta den jakiteko, ${formatEsNumber(meta)} − ${formatEsNumber(actual)} egiten dugu.`,
            ca: `Per trobar quant falta fins a ${formatEsNumber(meta)}, restem ${formatEsNumber(meta)} − ${formatEsNumber(actual)}.`,
            gl: `Para achar canto falta ata ${formatEsNumber(meta)}, restamos ${formatEsNumber(meta)} − ${formatEsNumber(actual)}.`,
          },
          locale
        ),
        estructuraOpciones: [`${meta} − ${actual}`, `${meta} + ${actual}`, `${actual} × 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${formatEsNumber(meta)}`, parteA: `${formatEsNumber(actual)}`, salto: '+ ?' },
        operacionOpciones: [`${meta} − ${actual} = ${falta}`, `${meta} + ${actual} = ${meta + actual}`, `${meta} − ${actual - 10} = ${falta + 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: falta,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba sumando:', eu: 'Egiaztatu batuz:', ca: 'Comprova sumant:', gl: 'Comproba sumando:' }, locale),
        verificacionOpciones: [`${actual} + ${falta} = ${meta}`, `${meta} + ${falta} = ${meta + falta}`, `${actual} − ${falta} = ${Math.max(0, actual - falta)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g3_cuanto_falta', `g3_m${mision.numero}_s${slot}_cf_${actual}_${meta}`, p, { kind: 'recta_salto', inicio: actual, salto: falta, op: 'suma', ocultar: 'salto' }, 2, locale);
    }

    case 4: {
      // Geometría: perímetro rectangular en c.medidaCtx
      const largo = tierIdx <= 1 ? randInt(8, 16) : randInt(14, 28);
      const ancho = tierIdx <= 1 ? randInt(4, 7) : randInt(6, 13);
      const perim = 2 * (largo + ancho);
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} queremos rodear ${c.medidaCtx} con forma rectangular de ${largo} m de largo y ${ancho} m de ancho. ${formatIntrusosVaried(c, slot)} ¿Cuántos metros de cinta necesitamos para todo el borde?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${c.medidaCtx} zintaz inguratu nahi dugu, laukizuzen itxura duena eta ${largo} m luze zein ${ancho} m zabal neurtzen duena. ${formatIntrusosVaried(c, slot)} Zenbat metro zinta behar ditugu ertz osorako?`,
            ca: `${pickPlaceIntro(c, slot, locale)} volem envoltar ${c.medidaCtx} de forma rectangular de ${largo} m de llarg i ${ancho} m d’ample. ${formatIntrusosVaried(c, slot)} Quants metres de cinta necessitem per a tota la vora?`,
            gl: `${pickPlaceIntro(c, slot, locale)} queremos rodear ${c.medidaCtx} con forma rectangular de ${largo} m de longo e ${ancho} m de ancho. ${formatIntrusosVaried(c, slot)} Cantos metros de cinta necesitamos para todo o bordo?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Largo: ${largo} m`, eu: `Luzera: ${largo} m`, ca: `Llarg: ${largo} m`, gl: `Longo: ${largo} m` }, locale),
          pickL({ es: `Ancho: ${ancho} m`, eu: `Zabalera: ${ancho} m`, ca: `Ample: ${ancho} m`, gl: `Ancho: ${ancho} m` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Perímetro total en metros', eu: 'Perimetro osoa metrotan', ca: 'Perímetre total en metres', gl: 'Perímetro total en metros' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Perímetro total en metros', `Largo (${largo} m)`, intruso],
            eu: ['Perimetro osoa metrotan', `Luzera (${largo} m)`, intruso],
            ca: ['Perímetre total en metres', `Llargada (${largo} m)`, intruso],
            gl: ['Perímetro total en metros', `Longo (${largo} m)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Un rectángulo tiene 2 largos y 2 anchos: sumamos (${largo} + ${ancho}) × 2.`,
            eu: `Laukizuzenak 2 luzera eta 2 zabalera ditu: (${largo} + ${ancho}) × 2.`,
            ca: `Un rectangle té 2 llargs i 2 amples: sumem (${largo} + ${ancho}) × 2.`,
            gl: `Un rectángulo ten 2 longos e 2 anchos: sumamos (${largo} + ${ancho}) × 2.`,
          },
          locale
        ),
        estructuraOpciones: [`(${largo} + ${ancho}) × 2`, `${largo} + ${ancho}`, `${largo} × ${ancho}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: '? m', parteA: `2 × ${largo} m`, parteB: `2 × ${ancho} m` },
        operacionOpciones: [`(${largo} + ${ancho}) × 2 = ${perim}`, `${largo} + ${ancho} = ${largo + ancho}`, `${largo} × ${ancho} = ${largo * ancho}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: perim,
        unidadResultado: 'm',
        preguntaVerificacion: pickL({ es: 'Suma los cuatro lados:', eu: 'Batu lau aldeak:', ca: 'Suma els quatre costats:', gl: 'Suma os catro lados:' }, locale),
        verificacionOpciones: [`${largo} + ${ancho} + ${largo} + ${ancho} = ${perim}`, `${largo} + ${ancho} = ${largo + ancho}`, `${largo} × ${ancho} = ${largo * ancho}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g3_perimetro', `g3_m${mision.numero}_s${slot}_per_${largo}_${ancho}`, p, { kind: 'geometria_grid', base: largo, altura: ancho, unidad: 'm', esPerimetro: true }, 2, locale);
    }

    case 5: {
      // Horario en la recta numérica (HH:MM + dur)
      const h = randInt(9, 18);
      const m = pickOne([10, 15, 20, 30, 45]);
      const startTot = h * 60 + m;
      const dur = tierIdx <= 1 ? pickOne([25, 35, 45]) : pickOne([55, 75, 85]);
      const endTot = startTot + dur;
      const startStr = formatTimeHHMM(startTot);
      const endStr = formatTimeHHMM(endTot);
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} la actividad empieza a las ${startStr} y dura exactamente ${dur} minutos. ${formatIntrusosVaried(c, slot)} ¿A qué hora termina?`,
            eu: `${pickPlaceIntro(c, slot, locale)} jarduera ${startStr}ean hasten da eta zehazki ${formatBasqueNoun(dur, 'minutu')} irauten du. ${formatIntrusosVaried(c, slot)} Zer ordutan amaitzen da?`,
            ca: `${pickPlaceIntro(c, slot, locale)} l’activitat comença a les ${startStr} i dura exactament ${dur} minuts. ${formatIntrusosVaried(c, slot)} A quina hora acaba?`,
            gl: `${pickPlaceIntro(c, slot, locale)} a actividade comeza ás ${startStr} e dura exactamente ${dur} minutos. ${formatIntrusosVaried(c, slot)} A que hora remata?`,
          },
          locale
        ),
        datosReales: [
          pickL({ es: `Inicio: ${startStr}`, eu: `Hasiera: ${startStr}`, ca: `Inici: ${startStr}`, gl: `Inicio: ${startStr}` }, locale),
          pickL({ es: `Duración: ${dur} min`, eu: `Iraupena: ${dur} min`, ca: `Durada: ${dur} min`, gl: `Duración: ${dur} min` }, locale),
        ],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Hora de finalización', eu: 'Amaiera-ordua', ca: 'Hora d’acabament', gl: 'Hora de finalización' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Hora de finalización', `Hora de inicio (${startStr})`, intruso],
            eu: ['Amaiera-ordua', `Hasiera-ordua (${startStr})`, intruso],
            ca: ['Hora d’acabament', `Hora d’inici (${startStr})`, intruso],
            gl: ['Hora de finalización', `Hora de inicio (${startStr})`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Recuerda que cada hora tiene 60 minutos: avanzamos +${dur} min desde las ${startStr}.`,
            eu: `Gogoratu ordu batek 60 minutu dituela: ${startStr}etik +${dur} min aurrera egiten dugu.`,
            ca: `Recorda que cada hora té 60 minuts: avancem +${dur} min des de les ${startStr}.`,
            gl: `Lembra que cada hora ten 60 minutos: avanzamos +${dur} min desde as ${startStr}.`,
          },
          locale
        ),
        estructuraOpciones: [`${startStr} + ${dur} min`, `${startStr} − ${dur} min`, `${dur} × 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: endStr, parteA: startStr, salto: `+ ${dur} min` },
        operacionOpciones: [
          `${startStr} + ${dur} min = ${endStr}`,
          `${startStr} + ${dur} min = ${formatTimeHHMM(endTot + 15)}`,
          `${startStr} − ${dur} min = ${formatTimeHHMM(Math.max(0, startTot - dur))}`,
        ],
        operacionCorrectaIndex: 0,
        resultadoNumerico: dur,
        unidadResultado: pickL({ es: `min (termina ${endStr})`, eu: `min (amaiera: ${endStr})`, ca: `min (acaba ${endStr})`, gl: `min (remata ${endStr})` }, locale),
        preguntaVerificacion: pickL({ es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' }, locale),
        verificacionOpciones: [
          `De ${startStr} a ${endStr} hay ${dur} min`,
          `De ${startStr} a ${endStr} hay 100 min`,
          `${dur} + 60 = ${dur + 60} min`,
        ],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g3_horario', `g3_m${mision.numero}_s${slot}_hor_${startTot}_${dur}`, p, {
        kind: 'reloj',
        hora: Math.floor(startTot / 60) % 12 || 12,
        minuto: startTot % 60,
        textoHora: endStr,
        etiquetaPista: `${startStr} + ${dur} min → ?`,
      }, 2, locale);
    }

    case 6: {
      // Compra de 2 pasos: suma de dos artículos y vuelta de billete
      const billete = tierIdx <= 1 ? 50 : 100;
      const pA = randInt(8, Math.floor(billete * 0.45));
      const pB = randInt(6, Math.floor(billete * 0.35));
      const gasto = pA + pB;
      const vuelta = billete - gasto;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${c.itemA} por ${pA} € y ${c.itemB} por ${pB} €. Paga con un billete de ${billete} €. ${formatIntrusosVaried(c, slot)} ¿Cuánto dinero le devuelven?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${euErg(nombre)} ${c.itemA} ${pA} €-an eta ${c.itemB} ${pB} €-an erosi ditu. ${billete} €-ko billeteaz ordaindu du. ${formatIntrusosVaried(c, slot)} Zenbat diru itzuli diote?`,
            ca: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${c.itemA} per ${pA} € i ${c.itemB} per ${pB} €. Paga amb un bitllet de ${billete} €. ${formatIntrusosVaried(c, slot)} Quants diners li tornen?`,
            gl: `${pickPlaceIntro(c, slot, locale)} ${nombre} compra ${c.itemA} por ${pA} € e ${c.itemB} por ${pB} €. Paga cun billete de ${billete} €. ${formatIntrusosVaried(c, slot)} Cantos cartos lle devolven?`,
          },
          locale
        ),
        datosReales: [`${pA} €`, `${pB} €`, `${billete} €`],
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Dinero devuelto (€)', eu: 'Itzulitako dirua (€)', ca: 'Canvi retornat (€)', gl: 'Cartos devoltos (€)' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Dinero devuelto (€)', `Gasto (${gasto} €)`, intruso],
            eu: ['Itzulitako dirua (€)', `Gastua (${gasto} €)`, intruso],
            ca: ['Canvi retornat (€)', `Despesa (${gasto} €)`, intruso],
            gl: ['Cartos devoltos (€)', `Gasto (${gasto} €)`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Dos pasos: primero sumamos ${pA} + ${pB} = ${gasto} €; luego restamos a ${billete} €.`,
            eu: `Bi urrats: lehenik ${pA} + ${pB} = ${gasto} € batu; gero ${billete} €-tik kendu.`,
            ca: `Dos passos: primer sumem ${pA} + ${pB} = ${gasto} €; després restem de ${billete} €.`,
            gl: `Dous pasos: primeiro sumamos ${pA} + ${pB} = ${gasto} €; logo restamos de ${billete} €.`,
          },
          locale
        ),
        estructuraOpciones: [`${billete} − (${pA} + ${pB})`, `${billete} − ${pA}`, `${billete} + ${pA} + ${pB}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${billete} €`, parteA: `${pA} + ${pB} €`, parteB: '? €' },
        operacionOpciones: [`${billete} − (${pA} + ${pB}) = ${vuelta}`, `${billete} − ${pA} = ${billete - pA}`, `${billete} + ${gasto} = ${billete + gasto}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: vuelta,
        unidadResultado: '€',
        preguntaVerificacion: pickL({ es: 'Comprueba el billete completo:', eu: 'Egiaztatu billete osoa:', ca: 'Comprova el bitllet complet:', gl: 'Comproba o billete completo:' }, locale),
        verificacionOpciones: [`${pA} + ${pB} + ${vuelta} = ${billete} €`, `${billete} + ${vuelta} = ${billete + vuelta} €`, `${gasto} − ${vuelta} = ${Math.abs(gasto - vuelta)} €`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g3_compra_2p', `g3_m${mision.numero}_s${slot}_c2_${billete}_${gasto}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    default: {
      // Dato faltante temático
      const cajas = randInt(4, 7);
      const porCajaSup = randInt(12, 24);
      const totalSup = cajas * porCajaSup;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        enunciado: pickL(
          {
            es: `${pickPlaceIntro(c, slot, locale)} hemos preparado ${contCountLabel(cajas, c, locale)} iguales con ${c.objPlural} dentro. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} hemos guardado en total?`,
            eu: `${pickPlaceIntro(c, slot, locale)} ${contCountLabel(cajas, c, locale)} berdin prestatu ditugu ${c.objEuStem}ekin barruan. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} gorde ditugu guztira?`,
            ca: `${pickPlaceIntro(c, slot, locale)} hem preparat ${contCountLabel(cajas, c, locale)} iguals amb ${c.objPlural} a dins. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} hem desat en total?`,
            gl: `${pickPlaceIntro(c, slot, locale)} preparamos ${contCountLabel(cajas, c, locale)} iguais con ${c.objPlural} dentro. ${formatIntrusosVaried(c, slot)} ${howManyPlural(c, locale)} gardamos en total?`,
          },
          locale
        ),
        datosReales: [contCountLabel(cajas, c, locale)],
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: `Falta saber cuántos ${c.objPlural} hay dentro de cada ${c.contSingular}.`,
            eu: `${capFirst(c.contEuStem)} bakoitzaren barruan zenbat ${c.objEuStem} dauden jakitea falta da.`,
            ca: `Falta saber quants ${c.objPlural} hi ha dins de cada ${c.contSingular}.`,
            gl: `Falta saber cantos ${c.objPlural} hai dentro de cada ${c.contSingular}.`,
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`Cuántos hay en cada ${c.contSingular} (ej. ${porCajaSup})`, intruso, `El color del ${c.contSingular}`],
            eu: [`Bakoitzean zenbat dauden (adib. ${porCajaSup})`, intruso, `${capFirst(c.contEuStem)}aren kolorea`],
            ca: [`Quants n’hi ha a cada ${c.contSingular} (ex. ${porCajaSup})`, intruso, `El color de ${c.contSingular}`],
            gl: [`Cantos hai en cada ${c.contSingular} (ex. ${porCajaSup})`, intruso, `A cor de ${c.contSingular}`],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: `Total de ${c.objPlural}`, eu: `${capFirst(c.objEuStem)}ak guztira`, ca: `Total de ${c.objPlural}`, gl: `Total de ${c.objPlural}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Total de ${c.objPlural}`, contCountLabel(cajas, c, locale), intruso],
            eu: [`${capFirst(c.objEuStem)}ak guztira`, contCountLabel(cajas, c, locale), intruso],
            ca: [`Total de ${c.objPlural}`, contCountLabel(cajas, c, locale), intruso],
            gl: [`Total de ${c.objPlural}`, contCountLabel(cajas, c, locale), intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Sin saber cuántos hay en cada ${c.contSingular} no podemos multiplicar. Si hay ${porCajaSup}, calculamos ${cajas} × ${porCajaSup}.`,
            eu: `Bakoitzean zenbat dauden jakin gabe ezin da biderkatu. ${porCajaSup} badaude, ${cajas} × ${porCajaSup} kalkulatzen dugu.`,
            ca: `Sense saber quants n’hi ha a cada ${c.contSingular} no podem multiplicar. Si n’hi ha ${porCajaSup}, calculem ${cajas} × ${porCajaSup}.`,
            gl: `Sen saber cantos hai en cada ${c.contSingular} non podemos multiplicar. Se hai ${porCajaSup}, calculamos ${cajas} × ${porCajaSup}.`,
          },
          locale
        ),
        estructuraOpciones: [`${cajas} × ${porCajaSup} (supuesto)`, `${cajas} + ${porCajaSup}`, `${porCajaSup} ÷ ${cajas}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: '?',
          parteA: contCountLabel(cajas, c, locale),
          parteB: `${porCajaSup} (?)`,
          gruposCount: cajas,
        },
        operacionOpciones: [`${cajas} × ${porCajaSup} = ${totalSup}`, `${cajas} + ${porCajaSup} = ${cajas + porCajaSup}`, `${cajas} × 10 = ${cajas * 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: totalSup,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba dividiendo:', eu: 'Egiaztatu zatituz:', ca: 'Comprova dividint:', gl: 'Comproba dividindo:' }, locale),
        verificacionOpciones: [`${totalSup} ÷ ${cajas} = ${porCajaSup}`, `${totalSup} + ${cajas} = ${totalSup + cajas}`, `${porCajaSup} − ${cajas} = ${porCajaSup - cajas}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g3_falta_dato', `g3_m${mision.numero}_s${slot}_fd_${cajas}_${porCajaSup}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }
  }
}
