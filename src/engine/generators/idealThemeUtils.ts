import type {
  CursoPrimaria,
  IdealLocaleKey,
  IdealMissionTheme,
  IdealNivelEtiqueta,
  IdealThemeLocaleCopy,
  LaboratorioIdealMision,
  ScaffoldingLevel,
} from '../../data/math/types';
import {
  capFirst,
  getIdealMissionTheme,
  getIdealThemeCopy,
} from '../../data/math/idealThemes';
import type { CpaScaffoldSpec, GeneratedChallenge } from '../MissionEngine';
import {
  formatBasqueNoun,
  formatCatalanDe,
  formatEsNumber,
  getActiveLocale,
  nextInstanceId,
  pickL,
  pickOne,
  randInt,
  type SupportedLocale,
} from './sharedRandom';

export interface IdealChallengePayload {
  problema: LaboratorioIdealMision;
}

export const NOMBRES_BY_LOCALE: Record<SupportedLocale, readonly string[]> = {
  es: ['Lucía', 'Mateo', 'Sofía', 'Hugo', 'Valeria', 'Daniel', 'Martina', 'Lucas', 'Carmen', 'Leo', 'Alba', 'Pablo'],
  eu: ['Ane', 'Unai', 'Irati', 'Mikel', 'Nora', 'Jon', 'June', 'Oihan', 'Maialen', 'Aitor', 'Uxue', 'Iker'],
  ca: ['Laia', 'Marc', 'Clàudia', 'Pau', 'Júlia', 'Pol', 'Martina', 'Biel', 'Aina', 'Arnau', 'Ona', 'Jan'],
  gl: ['Uxía', 'Mateo', 'Sofía', 'Brais', 'Noa', 'Xabier', 'Iria', 'Antón', 'Carmen', 'Anxo', 'Alba', 'Sabela'],
};

export function pickNames(locale: SupportedLocale): [string, string] {
  const list = NOMBRES_BY_LOCALE[locale] || NOMBRES_BY_LOCALE.es;
  const n1 = pickOne(list);
  const n2 = pickOne(list.filter((n) => n !== n1));
  return [n1, n2];
}

export function getGradeNumber(curso: CursoPrimaria): number {
  const n = Number(String(curso).charAt(0));
  return Number.isFinite(n) && n >= 1 && n <= 6 ? n : 4;
}

export function getMissionTier(numero: number): IdealNivelEtiqueta {
  if (numero <= 1) return 'repaso';
  if (numero <= 4) return 'inicial';
  if (numero <= 8) return 'intermedio';
  return 'avanzado';
}

export function getTierIndex(numero: number): 0 | 1 | 2 | 3 {
  if (numero <= 1) return 0;
  if (numero <= 4) return 1;
  if (numero <= 8) return 2;
  return 3;
}

export interface MissionThemeResolved {
  locale: SupportedLocale;
  theme: IdealMissionTheme;
  c: IdealThemeLocaleCopy;
  tier: IdealNivelEtiqueta;
  tierIdx: 0 | 1 | 2 | 3;
  intruso: string;
  intruso2: string;
}

export function resolveMissionTheme(mision: LaboratorioIdealMision): MissionThemeResolved {
  const locale = getActiveLocale();
  const idealLoc = (locale as IdealLocaleKey) || 'es';
  const theme = getIdealMissionTheme(mision.curso, mision.numero);
  const c = getIdealThemeCopy(theme, idealLoc);
  const tier = getMissionTier(mision.numero);
  const tierIdx = getTierIndex(mision.numero);
  return {
    locale,
    theme,
    c,
    tier,
    tierIdx,
    intruso: c.intrusos[0],
    intruso2: c.intrusos[1] || c.intrusos[0],
  };
}

export function baseThemeFields(
  mision: LaboratorioIdealMision,
  resolved: MissionThemeResolved
): Pick<
  LaboratorioIdealMision,
  'id' | 'curso' | 'numero' | 'titulo' | 'contexto' | 'teaser' | 'entorno' | 'nivelEtiqueta' | 'themeIcon'
> {
  return {
    id: mision.id,
    curso: mision.curso,
    numero: mision.numero,
    titulo: resolved.c.titulo,
    contexto: resolved.c.contexto,
    teaser: resolved.c.teaser,
    entorno: resolved.theme.entorno,
    nivelEtiqueta: resolved.tier,
    themeIcon: resolved.theme.themeIcon,
  };
}

export function buildIdealChallenge(
  templateId: string,
  signature: string,
  problema: LaboratorioIdealMision,
  cpaScaffold: CpaScaffoldSpec,
  scaffoldingLevel: ScaffoldingLevel = 2,
  locale: SupportedLocale = getActiveLocale()
): GeneratedChallenge<IdealChallengePayload> {
  const solWord = pickL({ es: 'Solución', eu: 'Emaitza', ca: 'Solució', gl: 'Solución' }, locale);
  const norm = (txt: string) => deEl(txt).replace(/\s{2,}/g, ' ').trim();
  const cleanProblema: LaboratorioIdealMision = {
    ...problema,
    enunciado: norm(problema.enunciado),
    alertaPalabraClave: problema.alertaPalabraClave ? norm(problema.alertaPalabraClave) : problema.alertaPalabraClave,
    datosReales: problema.datosReales.map(norm),
    datosIntrusos: problema.datosIntrusos.map(norm),
    incognitaCorrecta: norm(problema.incognitaCorrecta),
  };
  return {
    instanceId: nextInstanceId('ideal'),
    signature,
    templateId,
    errorSiFalla: cleanProblema.errorAsociado,
    explicacionCpa: `${cleanProblema.alertaPalabraClave || cleanProblema.incognitaCorrecta} ${solWord}: ${cleanProblema.operacionOpciones[cleanProblema.operacionCorrectaIndex]} (${cleanProblema.resultadoNumerico} ${cleanProblema.unidadResultado}).`,
    cpaScaffold,
    scaffoldingLevel,
    payload: { problema: cleanProblema },
  };
}

export function objCountLabel(count: number, c: IdealThemeLocaleCopy, locale: SupportedLocale): string {
  if (locale === 'eu') return formatBasqueNoun(count, c.objEuStem);
  return `${formatEsNumber(count)} ${count === 1 ? c.objSingular : c.objPlural}`;
}

export function contCountLabel(count: number, c: IdealThemeLocaleCopy, locale: SupportedLocale): string {
  if (locale === 'eu') return formatBasqueNoun(count, c.contEuStem);
  return `${formatEsNumber(count)} ${count === 1 ? c.contSingular : c.contPlural}`;
}

export function formatIntrusosText(
  c: IdealThemeLocaleCopy,
  includeSecond = false,
  slot?: number
): string {
  const effectiveSlot = typeof slot === 'number' ? slot : randInt(0, 999);
  return formatIntrusosVaried(c, effectiveSlot, includeSecond);
}

export function deEl(text: string): string {
  return String(text || '')
    .replace(/\bde el\b/gi, (m) => (m[0] === 'D' ? 'Del' : 'del'))
    .replace(/\ba el\b/gi, (m) => (m[0] === 'A' ? 'Al' : 'al'));
}

const EXTRA_INTRUSO_SENTENCES: Record<SupportedLocale, readonly string[]> = {
  es: [
    'El reloj de la pared marcaba las diez y cuarto.',
    'En la pizarra estaba anotada la fecha del martes.',
    'Cada equipo tenía su carpeta de color azul.',
    'Antes del recreo recogieron los cuadernos de dibujo.',
    'El cartel de la puerta anunciaba el turno de biblioteca.',
    'Encima de la mesa había un calendario del mes.',
    'La ventana daba al patio de los árboles.',
    'Dos compañeros compartieron la caja de ceras.',
    'En la esquina había una mochila colgada.',
    'La tutora dejó las hojas sobre la estantería verde.',
  ],
  eu: [
    'Hormako erlojuak hamarrak eta laurden markatzen zituen.',
    'Arbelean astearteko data idatzita zegoen.',
    'Talde bakoitzak bere karpeta urdina zeukan.',
    'Jolas-ordua baino lehen marrazki-koadernoak jaso zituzten.',
    'Ateko kartelak liburutegiko txanda iragartzen zuen.',
    'Mahai gainean hileko egutegi bat zegoen.',
    'Leihoak zuhaitzen patiora ematen zuen.',
    'Bi lagunek margo-kaxa partekatu zuten.',
    'Izkina batean motxila bat zegoen zintzilik.',
    'Irakasleak orriak apal berdean utzi zituen.',
  ],
  ca: [
    'El rellotge de la paret marcava un quart d’onze.',
    'A la pissarra hi havia anotada la data de dimarts.',
    'Cada equip tenia la seva carpeta blava.',
    'Abans del pati van recollir els quaderns de dibuix.',
    'El cartell de la porta anunciava el torn de biblioteca.',
    'Damunt la taula hi havia un calendari del mes.',
    'La finestra donava al pati dels arbres.',
    'Dos companys van compartir la caixa de ceres.',
    'Al racó hi havia una motxilla penjada.',
    'La mestra va deixar els fulls a la prestatgeria verda.',
  ],
  gl: [
    'O reloxo da parede marcaba as dez e cuarto.',
    'No encerado estaba anotada a data do martes.',
    'Cada equipo tiña o seu cartafol azul.',
    'Antes do recreo recolleron os cadernos de debuxo.',
    'O cartel da porta anunciaba a quenda de biblioteca.',
    'Enriba da mesa había un calendario do mes.',
    'A xanela daba ao patio das árbores.',
    'Dous compañeiros compartiron a caixa de ceras.',
    'Nun recanto había unha mochila colgada.',
    'A mestra deixou as follas no estante verde.',
  ],
};

export function pickPlaceIntro(
  c: IdealThemeLocaleCopy,
  slot: number,
  locale: SupportedLocale
): string {
  const lugarCap = capFirst(c.lugar);
  const v = Math.abs(slot) % 6;
  if (v === 0) return `${lugarCap},`;
  if (locale === 'eu') {
    if (v === 1) return `Gaur, ${c.lugar},`;
    if (v === 2) return `Goiz honetan, ${c.lugar},`;
    if (v === 3) return `Aste honetan, ${c.lugar},`;
    if (v === 4) return `Saio honetan, ${c.lugar},`;
    return `Taldean lanean, ${c.lugar},`;
  }
  if (locale === 'ca') {
    if (v === 1) return `Avui, ${c.lugar},`;
    if (v === 2) return `Aquest matí, ${c.lugar},`;
    if (v === 3) return `Aquesta setmana, ${c.lugar},`;
    if (v === 4) return `A la sessió d’avui, ${c.lugar},`;
    return `En començar l’activitat, ${c.lugar},`;
  }
  if (locale === 'gl') {
    if (v === 1) return `Hoxe, ${c.lugar},`;
    if (v === 2) return `Esta mañá, ${c.lugar},`;
    if (v === 3) return `Esta semana, ${c.lugar},`;
    if (v === 4) return `Na sesión de hoxe, ${c.lugar},`;
    return `Ao comezar a xornada, ${c.lugar},`;
  }
  if (v === 1) return `Hoy, ${c.lugar},`;
  if (v === 2) return `Esta mañana, ${c.lugar},`;
  if (v === 3) return `En la sesión de hoy, ${c.lugar},`;
  if (v === 4) return `Durante la actividad, ${c.lugar},`;
  return `Al empezar la jornada, ${c.lugar},`;
}

export function formatIntrusosVaried(
  c: IdealThemeLocaleCopy,
  slot: number,
  includeSecond = false
): string {
  const locale = getActiveLocale();
  const baseSentences =
    c.intrusoOraciones && c.intrusoOraciones.length > 0
      ? c.intrusoOraciones
      : c.intrusos.map((item) => (item.endsWith('.') ? item : `${item}.`));
  const extras = EXTRA_INTRUSO_SENTENCES[locale] || EXTRA_INTRUSO_SENTENCES.es;
  const pool = [...baseSentences, ...extras];
  const idx = Math.abs(slot) % pool.length;
  const first = pool[idx] || pool[0];
  if (!includeSecond) return first;
  const second = pool[(idx + 5) % pool.length] || pool[0];
  return first === second ? first : `${first} ${second}`;
}

export function euErg(name: string): string {
  const lower = name.trim().toLowerCase();
  const last = lower.charAt(lower.length - 1);
  if ('aeiouáéíóú'.includes(last)) return `${name}k`;
  if (last === 'r') return `${name}rek`;
  return `${name}ek`;
}

export function euGen(name: string): string {
  const lower = name.trim().toLowerCase();
  const last = lower.charAt(lower.length - 1);
  if ('aeiouáéíóú'.includes(last)) return `${name}ren`;
  if (last === 'r') return `${name}ren`;
  return `${name}en`;
}

function euEndsInVowel(num: number): boolean {
  const n = Math.abs(Math.trunc(num));
  const rem100 = n % 100;
  if (n % 1000 === 0 && n > 0) return true; // mila
  if (rem100 === 0) return false; // ehun
  const u = n % 10;
  if (rem100 === 10 || rem100 === 30 || rem100 === 50 || rem100 === 70 || rem100 === 90) return false; // hamar
  if (rem100 === 11) return true; // hamaika
  if (rem100 === 12) return true; // hamabi
  if (rem100 === 13) return true; // hamahiru
  if (rem100 === 14) return true; // hamalau
  if (rem100 === 15) return false; // hamabost
  if (rem100 === 16) return true; // hamasei
  if (rem100 === 17) return true; // hamazazpi
  if (rem100 === 18) return true; // hemezortzi
  if (rem100 === 19) return true; // hemeretzi
  if (rem100 % 20 === 0) return true; // hogei, berrogei, ...
  if (u === 1 || u === 5) return false; // bat, bost
  return true; // bi, hiru, lau, sei, zazpi, zortzi, bederatzi
}

export function euNumAllative(num: number): string {
  return `${formatEsNumber(num)}${euEndsInVowel(num) ? 'ra' : 'era'}`;
}

export function euNumAblative(num: number): string {
  return `${formatEsNumber(num)}${euEndsInVowel(num) ? 'tik' : 'etik'}`;
}

export function euNumGenitive(num: number): string {
  return `${formatEsNumber(num)}${euEndsInVowel(num) ? 'ren' : 'en'}`;
}

export function euNumInessive(num: number): string {
  return `${formatEsNumber(num)}${euEndsInVowel(num) ? 'n' : 'en'}`;
}

export function caPerA(text: string): string {
  if (text.startsWith('el ')) return `pel ${text.slice(3)}`;
  if (text.startsWith('els ')) return `pels ${text.slice(4)}`;
  return `per a ${text}`;
}

export function euRako(text: string): string {
  const t = text.trim();
  const lower = t.toLowerCase();
  if (lower.endsWith(' bat')) return `${t}erako`;
  const last = lower.charAt(lower.length - 1);
  if ('aeiouáéíóú'.includes(last)) return `${t}rako`;
  if (last === 'r') return `${t}rerako`;
  return `${t}erako`;
}

export function makeSceneSlotChallenge(
  mision: LaboratorioIdealMision,
  resolved: MissionThemeResolved
): GeneratedChallenge<IdealChallengePayload> | null {
  const { locale, theme, c, intruso } = resolved;
  const [nombre, nombre2] = pickNames(locale);
  const base = baseThemeFields(mision, resolved);

  switch (theme.sceneKey) {
    case 'g1_canicas': {
      const a = randInt(5, 11);
      const b = randInt(3, 8);
      const total = a + b;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g1_canicas',
        dibujoParams: { a, b },
        enunciado: pickL(
          {
            es: `En ${c.lugar}, ${nombre} guarda ${a} canicas azules y ${b} canicas rojas en su mochila verde. ¿Cuántas canicas tiene en total?`,
            eu: `${capFirst(c.lugar)}, ${euErg(nombre)} ${formatBasqueNoun(a, 'kanika')} urdin eta ${formatBasqueNoun(b, 'kanika')} gorri gorde ditu motxila berdean. Zenbat kanika ditu guztira?`,
            ca: `A ${c.lugar}, ${nombre} guarda ${a} bales blaves i ${b} bales vermelles a la seva motxilla verda. Quantes bales té en total?`,
            gl: `En ${c.lugar}, ${nombre} garda ${a} canicas azuis e ${b} canicas vermellas na súa mochila verde. Cantas canicas ten en total?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${a} canicas azules`, `${b} canicas rojas`],
            eu: [`${formatBasqueNoun(a, 'kanika')} urdin`, `${formatBasqueNoun(b, 'kanika')} gorri`],
            ca: [`${a} bales blaves`, `${b} bales vermelles`],
            gl: [`${a} canicas azuis`, `${b} canicas vermellas`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Total de canicas', eu: 'Kanikak guztira', ca: 'Total de bales', gl: 'Total de canicas' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Total de canicas', intruso, 'Canicas perdidas'],
            eu: ['Kanikak guztira', intruso, 'Galdutako kanikak'],
            ca: ['Total de bales', intruso, 'Bales perdudes'],
            gl: ['Total de canicas', intruso, 'Canicas perdidas'],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: 'Unimos las dos colecciones de canicas para hallar el total.',
            eu: 'Bi kanika-multzoak batzen ditugu guztizkoa lortzeko.',
            ca: 'Unim les dues col·leccions de bales per trobar el total.',
            gl: 'Unimos as dúas coleccións de canicas para atopar o total.',
          },
          locale
        ),
        estructuraOpciones: [`${a} + ${b}`, `${a} − ${b}`, `${a} + 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: '?', parteA: `${a}`, parteB: `${b}` },
        operacionOpciones: [`${a} + ${b} = ${total}`, `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`, `${a} + ${b + 1} = ${total + 1}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: total,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: '¿El total supera a cada parte?', eu: 'Guztizkoa zati bakoitza baino handiagoa da?', ca: 'El total supera cada part?', gl: 'O total supera cada parte?' }, locale),
        verificacionOpciones: pickL(
          {
            es: [`Sí, ${total} > ${a} y ${total} > ${b}`, `No, sería ${Math.abs(a - b)}`, 'Faltan datos'],
            eu: [`Bai, ${total} > ${a} eta ${total} > ${b}`, `Ez, ${Math.abs(a - b)} izango litzateke`, 'Datuak falta dira'],
            ca: [`Sí, ${total} > ${a} i ${total} > ${b}`, `No, seria ${Math.abs(a - b)}`, 'Falten dades'],
            gl: [`Si, ${total} > ${a} e ${total} > ${b}`, `Non, sería ${Math.abs(a - b)}`, 'Faltan datos'],
          },
          locale
        ),
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_intrusos',
      };
      return buildIdealChallenge('g1_scene_canicas', `g1_sc_can_${a}_${b}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 'g1_manzanas': {
      const verdes = randInt(5, 9);
      const rojas = randInt(6, 11);
      const total = verdes + rojas;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g1_manzanas',
        dibujoParams: { total, a: verdes },
        enunciado: pickL(
          {
            es: `En una cesta ${c.lugar} hay ${total} manzanas. ${verdes} son verdes y el resto son rojas. ${formatIntrusosText(c)} ¿Cuántas manzanas son rojas?`,
            eu: `${capFirst(c.lugar)} otarrean ${formatBasqueNoun(total, 'sagar')} daude. ${verdes} berdeak dira eta gainerakoak gorriak. ${formatIntrusosText(c)} Zenbat sagar dira gorriak?`,
            ca: `En un cistell ${c.lugar} hi ha ${total} pomes. ${verdes} són verdes i la resta són vermelles. ${formatIntrusosText(c)} Quantes pomes són vermelles?`,
            gl: `Nunha cesta ${c.lugar} hai ${total} mazás. ${verdes} son verdes e o resto son vermellas. ${formatIntrusosText(c)} Cantas mazás son vermellas?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${total} manzanas en total`, `${verdes} manzanas verdes`],
            eu: [`${total} sagar guztira`, `${verdes} sagar berde`],
            ca: [`${total} pomes en total`, `${verdes} pomes verdes`],
            gl: [`${total} mazás en total`, `${verdes} mazás verdes`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Manzanas rojas', eu: 'Sagar gorriak', ca: 'Pomes vermelles', gl: 'Mazás vermellas' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Manzanas rojas', 'Total de manzanas', intruso],
            eu: ['Sagar gorriak', 'Sagarrak guztira', intruso],
            ca: ['Pomes vermelles', 'Total de pomes', intruso],
            gl: ['Mazás vermellas', 'Total de mazás', intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Sabemos el total (${total}) y una parte (${verdes}). Restamos para hallar las rojas.`,
            eu: `Guztizkoa (${total}) eta zati bat (${verdes}) dakizkigu. Kendu gorriak aurkitzeko.`,
            ca: `Sabem el total (${total}) i una part (${verdes}). Restem per trobar les vermelles.`,
            gl: `Sabemos o total (${total}) e unha parte (${verdes}). Restamos para atopar as vermellas.`,
          },
          locale
        ),
        estructuraOpciones: [`${total} − ${verdes}`, `${total} + ${verdes}`, `${verdes} + ${verdes}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${total}`, parteA: `${verdes}`, parteB: '?' },
        operacionOpciones: [`${total} − ${verdes} = ${rojas}`, `${total} + ${verdes} = ${total + verdes}`, `${total} − 2 = ${total - 2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: rojas,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Suma las dos partes:', eu: 'Batu bi zatiak:', ca: 'Suma totes dues parts:', gl: 'Suma as dúas partes:' }, locale),
        verificacionOpciones: [`${verdes} + ${rojas} = ${total}`, `${total} + ${rojas} = ${total + rojas}`, `${rojas} − ${verdes} = ${Math.abs(rojas - verdes)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_intrusos',
      };
      return buildIdealChallenge('g1_scene_manzanas', `g1_sc_manz_${total}_${verdes}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 'g1_conchas': {
      const a = randInt(8, 14);
      const diff = randInt(3, 6);
      const mayor = a + diff;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g1_conchas',
        dibujoParams: { a, diff, nombre1: nombre, nombre2 },
        enunciado: pickL(
          {
            es: `${nombre} recogió ${a} conchas en la playa. Si hubiera recogido ${diff} más, tendría las mismas que ${nombre2}. ¿Cuántas conchas recogió ${nombre2}?`,
            eu: `${euErg(nombre)} ${formatBasqueNoun(a, 'maskor')} bildu ditu hondartzan. ${diff} gehiago bildu izan balitu, ${euErg(nombre2)} adina izango lituzke. Zenbat maskor bildu ditu ${euErg(nombre2)}?`,
            ca: `${nombre} va recollir ${a} petxines a la platja. Si n’hagués recollit ${diff} més, en tindria les mateixes que ${nombre2}. Quantes petxines va recollir ${nombre2}?`,
            gl: `${nombre} recolleu ${a} cunchas na praia. Se recollese ${diff} máis, tería as mesmas ca ${nombre2}. Cantas cunchas recolleu ${nombre2}?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${a} conchas de ${nombre}`, `${diff} conchas de diferencia`],
            eu: [`${nombre}: ${a} maskor`, `${diff} maskorreko aldea`],
            ca: [`${a} petxines ${formatCatalanDe(nombre)}`, `${diff} petxines de diferència`],
            gl: [`${a} cunchas de ${nombre}`, `${diff} cunchas de diferenza`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Conchas de ${nombre2}`, eu: `${nombre2}: maskorrak`, ca: `Petxines ${formatCatalanDe(nombre2)}`, gl: `Cunchas de ${nombre2}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Conchas de ${nombre2}`, `Conchas de ${nombre}`, intruso],
            eu: [`${nombre2}: maskorrak`, `${nombre}: maskorrak`, intruso],
            ca: [`Petxines ${formatCatalanDe(nombre2)}`, `Petxines ${formatCatalanDe(nombre)}`, intruso],
            gl: [`Cunchas de ${nombre2}`, `Cunchas de ${nombre}`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Si ${nombre} necesita ${diff} más para igualar, ${nombre2} tiene ${diff} más.`,
            eu: `${euErg(nombre)} ${diff} gehiago behar baditu berdintzeko, ${euErg(nombre2)} ${diff} gehiago ditu.`,
            ca: `Si ${nombre} en necessita ${diff} més per igualar, ${nombre2} en té ${diff} més.`,
            gl: `Se ${nombre} precisa ${diff} máis para igualar, ${nombre2} ten ${diff} máis.`,
          },
          locale
        ),
        estructuraOpciones: [`${a} + ${diff}`, `${a} − ${diff}`, `${a} + ${a}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `${diff}`, parteA: `${nombre2}: ?`, parteB: `${nombre}: ${a}` },
        operacionOpciones: [`${a} + ${diff} = ${mayor}`, `${a} − ${diff} = ${a - diff}`, `${a} + ${diff + 2} = ${mayor + 2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: mayor,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' }, locale),
        verificacionOpciones: [`${mayor} − ${a} = ${diff}`, `${mayor} + ${diff} = ${mayor + diff}`, `${a} − ${diff} = ${a - diff}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g1_scene_conchas', `g1_sc_con_${a}_${diff}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 'g1_autobus': {
      const inicial = randInt(12, 18);
      const sup = randInt(4, 7);
      const quedan = inicial - sup;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g1_autobus',
        dibujoParams: { inicial },
        enunciado: pickL(
          {
            es: `En el autobús escolar subieron ${inicial} niños en la primera parada. En la segunda parada bajaron algunos niños. ${formatIntrusosText(c)} ¿Cuántos niños quedan ahora?`,
            eu: `Eskola-autobusean ${formatBasqueNoun(inicial, 'haur')} igo dira lehen geralekuan. Bigarren geralekuan haur batzuk jaitsi dira. ${formatIntrusosText(c)} Zenbat haur geratzen dira orain?`,
            ca: `A l’autobús escolar hi van pujar ${inicial} nens a la primera parada. A la segona parada en van baixar alguns. ${formatIntrusosText(c)} Quants nens queden ara?`,
            gl: `No autobús escolar subiron ${inicial} nenos na primeira parada. Na segunda parada baixaron algúns. ${formatIntrusosText(c)} Cantos nenos quedan agora?`,
          },
          locale
        ),
        datosReales: pickL({ es: [`${inicial} niños al inicio`], eu: [`Hasieran ${inicial} haur`], ca: [`${inicial} nens a l’inici`], gl: [`${inicial} nenos ao inicio`] }, locale),
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: 'Falta saber cuántos niños bajaron en la parada.',
            eu: 'Geralekuan zenbat haur jaitsi diren jakitea falta da.',
            ca: 'Falta saber quants nens van baixar a la parada.',
            gl: 'Falta saber cantos nenos baixaron na parada.',
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`Cuántos niños bajaron (ej. ${sup})`, intruso, 'El nombre del conductor'],
            eu: [`Zenbat haur jaitsi diren (adib. ${sup})`, intruso, 'Gidariaren izena'],
            ca: [`Quants nens van baixar (ex. ${sup})`, intruso, 'El nom del conductor'],
            gl: [`Cantos nenos baixaron (ex. ${sup})`, intruso, 'O nome do condutor'],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: 'Niños que quedan', eu: 'Geratzen diren haurrak', ca: 'Nens que queden', gl: 'Nenos que quedan' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Niños que quedan', 'Número de paradas', intruso],
            eu: ['Geratzen diren haurrak', 'Geraleku kopurua', intruso],
            ca: ['Nens que queden', 'Nombre de parades', intruso],
            gl: ['Nenos que quedan', 'Número de paradas', intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Falta el número de niños que bajaron. Si bajan ${sup}, calculamos ${inicial} − ${sup}.`,
            eu: `Jaitsi direnen kopurua falta da. ${sup} jaisten badira, ${inicial} − ${sup} kalkulatzen dugu.`,
            ca: `Falta el nombre de nens que van baixar. Si en baixen ${sup}, calculem ${inicial} − ${sup}.`,
            gl: `Falta o número de nenos que baixaron. Se baixan ${sup}, calculamos ${inicial} − ${sup}.`,
          },
          locale
        ),
        estructuraOpciones: [`${inicial} − ${sup} (supuesto)`, `${inicial} + ${sup}`, `${inicial} + 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${inicial}`, salto: `− ${sup} (?)` },
        operacionOpciones: [`${inicial} − ${sup} = ${quedan}`, `${inicial} + ${sup} = ${inicial + sup}`, `${inicial} − 2 = ${inicial - 2}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: quedan,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: '¿Qué paso va primero cuando falta un dato?', eu: 'Zer urrats da lehena datu bat falta denean?', ca: 'Quin pas va primer quan falta una dada?', gl: 'Que paso vai primeiro cando falta un dato?' }, locale),
        verificacionOpciones: pickL(
          {
            es: ['Identificar el dato que falta antes de operar', 'Sumar cualquier número', 'Ignorar la pregunta'],
            eu: ['Eragiketa baino lehen falta den datua aurkitu', 'Edozein zenbaki batu', 'Galderari jaramonik ez egin'],
            ca: ['Identificar la dada que falta abans d’operar', 'Sumar qualsevol nombre', 'Ignorar la pregunta'],
            gl: ['Identificar o dato que falta antes de operar', 'Sumar calquera número', 'Ignorar a pregunta'],
          },
          locale
        ),
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g1_scene_autobus', `g1_sc_bus_${inicial}_${sup}`, p, { kind: 'recta_salto', inicio: inicial, salto: sup, op: 'resta' }, 2, locale);
    }

    case 'g2_libros': {
      const inicial = randInt(42, 78);
      const prestados = randInt(14, 29);
      const quedan = inicial - prestados;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g2_libros',
        dibujoParams: { inicial, a: prestados },
        enunciado: pickL(
          {
            es: `En la estantería ${c.lugar} había ${inicial} libros. Esta semana prestaron ${prestados} libros. ${formatIntrusosText(c)} ¿Cuántos libros quedan ahora?`,
            eu: `${capFirst(c.lugar)} apalategian ${formatBasqueNoun(inicial, 'liburu')} zeuden. Aste honetan ${formatBasqueNoun(prestados, 'liburu')} utzi dituzte maileguan. ${formatIntrusosText(c)} Zenbat liburu geratzen dira orain?`,
            ca: `A la prestatgeria ${c.lugar} hi havia ${inicial} llibres. Aquesta setmana n’han prestat ${prestados}. ${formatIntrusosText(c)} Quants llibres queden ara?`,
            gl: `No andel ${c.lugar} había ${inicial} libros. Esta semana prestaron ${prestados} libros. ${formatIntrusosText(c)} Cantos libros quedan agora?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${inicial} libros al inicio`, `${prestados} libros prestados`],
            eu: [`Hasieran ${inicial} liburu`, `Maileguan ${prestados} liburu`],
            ca: [`${inicial} llibres a l’inici`, `${prestados} llibres prestats`],
            gl: [`${inicial} libros ao inicio`, `${prestados} libros prestados`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Libros que quedan', eu: 'Geratzen diren liburuak', ca: 'Llibres que queden', gl: 'Libros que quedan' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Libros que quedan', 'Libros nuevos', intruso],
            eu: ['Geratzen diren liburuak', 'Liburu berriak', intruso],
            ca: ['Llibres que queden', 'Llibres nous', intruso],
            gl: ['Libros que quedan', 'Libros novos', intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: 'Al prestar libros sale una parte del total → restamos con canje si hace falta.',
            eu: 'Liburuak mailegatzean zati bat ateratzen da guztizkotik → kendu.',
            ca: 'En prestar llibres en surt una part del total → restem.',
            gl: 'Ao prestar libros sae unha parte do total → restamos.',
          },
          locale
        ),
        estructuraOpciones: [`${inicial} − ${prestados}`, `${inicial} + ${prestados}`, `${prestados} + ${prestados}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_parte_todo',
        esquemaEtiquetas: { total: `${inicial}`, parteA: `${prestados}`, parteB: '?' },
        operacionOpciones: [`${inicial} − ${prestados} = ${quedan}`, `${inicial} + ${prestados} = ${inicial + prestados}`, `${inicial} − ${prestados - 4} = ${quedan + 4}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: quedan,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba sumando:', eu: 'Egiaztatu batuz:', ca: 'Comprova sumant:', gl: 'Comproba sumando:' }, locale),
        verificacionOpciones: [`${quedan} + ${prestados} = ${inicial}`, `${inicial} + ${prestados} = ${inicial + prestados}`, `${quedan} − 5 = ${quedan - 5}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'canjes',
      };
      return buildIdealChallenge('g2_scene_libros', `g2_sc_lib_${inicial}_${prestados}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 'g2_galletas': {
      const cajas = randInt(4, 7);
      const porCaja = randInt(3, 6);
      const total = cajas * porCaja;
      const sumRep = Array.from({ length: cajas }, () => String(porCaja)).join(' + ');
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g2_galletas',
        dibujoParams: { cajas, porCaja },
        enunciado: pickL(
          {
            es: `Para la merienda compramos ${cajas} cajas de galletas. Cada caja trae ${porCaja} galletas de chocolate. La tienda abre a las 10:30. ¿Cuántas galletas hay en total?`,
            eu: `Askaria prestatzeko ${formatBasqueNoun(cajas, 'gaileta-kaxa')} erosi ditugu. Kaxa bakoitzak ${formatBasqueNoun(porCaja, 'gaileta')} dakartza. Denda 10:30ean irekitzen da. Zenbat gaileta daude guztira?`,
            ca: `Per berenar comprem ${cajas} caixes de galetes. Cada caixa porta ${porCaja} galetes de xocolata. La botiga obre a les 10:30. Quantes galetes hi ha en total?`,
            gl: `Para a merenda mercamos ${cajas} caixas de galletas. Cada caixa trae ${porCaja} galletas de chocolate. A tenda abre ás 10:30. Cantas galletas hai en total?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${cajas} cajas`, `${porCaja} galletas por caja`],
            eu: [`${cajas} kaxa`, `${porCaja} gaileta kaxako`],
            ca: [`${cajas} caixes`, `${porCaja} galetes per caixa`],
            gl: [`${cajas} caixas`, `${porCaja} galletas por caixa`],
          },
          locale
        ),
        datosIntrusos: [pickL({ es: 'Abre a las 10:30', eu: '10:30ean irekitzen da', ca: 'Obre a les 10:30', gl: 'Abre ás 10:30' }, locale)],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Total de galletas', eu: 'Gailetak guztira', ca: 'Total de galetes', gl: 'Total de galletas' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Total de galletas', 'Hora de apertura', 'Número de tiendas'],
            eu: ['Gailetak guztira', 'Irekiera-ordua', 'Denda kopurua'],
            ca: ['Total de galetes', 'Hora d’obertura', 'Nombre de botigues'],
            gl: ['Total de galletas', 'Hora de apertura', 'Número de tendas'],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `${cajas} grupos iguales de ${porCaja} galletas: sumamos ${porCaja} exactamente ${cajas} veces.`,
            eu: `${porCaja}eko ${cajas} talde berdin: ${porCaja} batu ${cajas} aldiz.`,
            ca: `${cajas} grups iguals de ${porCaja} galetes: sumem ${porCaja} exactament ${cajas} vegades.`,
            gl: `${cajas} grupos iguais de ${porCaja} galletas: sumamos ${porCaja} exactamente ${cajas} veces.`,
          },
          locale
        ),
        estructuraOpciones: [sumRep, `${cajas} + ${porCaja}`, `${cajas} − ${porCaja}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: '?',
          parteA: contCountLabel(cajas, c, locale),
          parteB: objCountLabel(porCaja, c, locale),
          gruposCount: cajas,
        },
        operacionOpciones: [`${sumRep} = ${total}`, `${cajas} + ${porCaja} = ${cajas + porCaja}`, `${sumRep} = ${total + porCaja}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: total,
        unidadResultado: c.objPlural,
        preguntaVerificacion:
          mision.numero >= 10
            ? pickL({ es: 'Expresa como multiplicación:', eu: 'Adierazi biderketa gisa:', ca: 'Expressa com a multiplicació:', gl: 'Expresa como multiplicación:' }, locale)
            : pickL({ es: 'Comprueba quitando una caja:', eu: 'Egiaztatu kaxa bat kenduz:', ca: 'Comprova traient una caixa:', gl: 'Comproba quitando unha caixa:' }, locale),
        verificacionOpciones:
          mision.numero >= 10
            ? [`${cajas} × ${porCaja} = ${total}`, `${cajas} + ${porCaja} = ${cajas + porCaja}`, `${cajas} × ${porCaja + 1} = ${cajas * (porCaja + 1)}`]
            : [`${total} − ${porCaja} = ${total - porCaja}`, `${cajas} + ${porCaja} = ${cajas + porCaja}`, `${total} + ${porCaja} = ${total + porCaja}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g2_scene_galletas', `g2_sc_gal_${cajas}_${porCaja}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 'g2_sellos': {
      const a = randInt(26, 48);
      const diff = randInt(9, 18);
      const mayor = a + diff;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g2_sellos',
        dibujoParams: { a, diff, nombre1: nombre, nombre2 },
        enunciado: pickL(
          {
            es: `${nombre} tiene ${a} sellos en su álbum. Tiene ${diff} sellos MENOS que ${nombre2}. ${formatIntrusosText(c)} ¿Cuántos sellos tiene ${nombre2}?`,
            eu: `${euErg(nombre)} ${formatBasqueNoun(a, 'zigilu')} ditu albumean. ${euErg(nombre2)} baino ${diff} zigilu GUTXIAGO ditu. ${formatIntrusosText(c)} Zenbat zigilu ditu ${euErg(nombre2)}?`,
            ca: `${nombre} té ${a} segells al seu àlbum. Té ${diff} segells MENYS que ${nombre2}. ${formatIntrusosText(c)} Quants segells té ${nombre2}?`,
            gl: `${nombre} ten ${a} selos no seu álbum. Ten ${diff} selos MENOS ca ${nombre2}. ${formatIntrusosText(c)} Cantos selos ten ${nombre2}?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${nombre}: ${a} sellos`, `Diferencia: ${diff} sellos`],
            eu: [`${nombre}: ${a} zigilu`, `Aldea: ${diff} zigilu`],
            ca: [`${nombre}: ${a} segells`, `Diferència: ${diff} segells`],
            gl: [`${nombre}: ${a} selos`, `Diferenza: ${diff} selos`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: `Sellos de ${nombre2}`, eu: `${nombre2}: zigiluak`, ca: `Segells ${formatCatalanDe(nombre2)}`, gl: `Selos de ${nombre2}` }, locale),
        incognitaOpciones: pickL(
          {
            es: [`Sellos de ${nombre2}`, `Sellos de ${nombre}`, intruso],
            eu: [`${nombre2}: zigiluak`, `${nombre}: zigiluak`, intruso],
            ca: [`Segells ${formatCatalanDe(nombre2)}`, `Segells ${formatCatalanDe(nombre)}`, intruso],
            gl: [`Selos de ${nombre2}`, `Selos de ${nombre}`, intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Aunque dice «MENOS», ${nombre2} tiene la cantidad mayor → sumamos ${a} + ${diff}.`,
            eu: `«GUTXIAGO» dioen arren, ${euErg(nombre2)} du kopuru handiena → batu ${a} + ${diff}.`,
            ca: `Encara que diu «MENYS», ${nombre2} en té més → sumem ${a} + ${diff}.`,
            gl: `Aínda que di «MENOS», ${nombre2} ten máis → sumamos ${a} + ${diff}.`,
          },
          locale
        ),
        estructuraOpciones: [`${a} + ${diff}`, `${a} − ${diff}`, `${a} + ${a}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `${diff}`, parteA: `${nombre2}: ?`, parteB: `${nombre}: ${a}` },
        operacionOpciones: [`${a} + ${diff} = ${mayor}`, `${a} − ${diff} = ${a - diff}`, `${a} + ${diff + 10} = ${mayor + 10}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: mayor,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' }, locale),
        verificacionOpciones: [`${mayor} − ${diff} = ${a}`, `${a} − ${diff} = ${a - diff}`, `${mayor} + ${diff} = ${mayor + diff}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g2_scene_sellos', `g2_sc_sel_${a}_${diff}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 'g3_cromos': {
      const grupos = randInt(4, 8);
      const cada = randInt(6, 12);
      const total = grupos * cada;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g3_cromos',
        dibujoParams: { total, grupos },
        enunciado: pickL(
          {
            es: `${capFirst(c.lugar)}, reparten ${total} cromos en partes iguales entre ${grupos} amigos. ${formatIntrusosText(c)} ¿Cuántos cromos recibe cada amigo?`,
            eu: `${capFirst(c.lugar)}, ${formatBasqueNoun(total, 'kromo')} zati berdinetan banatzen dituzte ${grupos} lagunen artean. ${formatIntrusosText(c)} Zenbat kromo jasotzen ditu bakoitzak?`,
            ca: `${capFirst(c.lugar)}, reparteixen ${total} cromos a parts iguals entre ${grupos} amics. ${formatIntrusosText(c)} Quants cromos rep cada amic?`,
            gl: `${capFirst(c.lugar)}, reparten ${total} cromos en partes iguais entre ${grupos} amigos. ${formatIntrusosText(c)} Cantos cromos recibe cada amigo?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${total} cromos en total`, `${grupos} amigos`],
            eu: [`${total} kromo guztira`, `${grupos} lagun`],
            ca: [`${total} cromos en total`, `${grupos} amics`],
            gl: [`${total} cromos en total`, `${grupos} amigos`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Cromos por amigo', eu: 'Lagun bakoitzeko kromoak', ca: 'Cromos per amic', gl: 'Cromos por amigo' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Cromos por amigo', 'Total de cromos', intruso],
            eu: ['Lagun bakoitzeko kromoak', 'Kromoak guztira', intruso],
            ca: ['Cromos per amic', 'Total de cromos', intruso],
            gl: ['Cromos por amigo', 'Total de cromos', intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: 'Repartir en partes iguales corresponde a una división exacta.',
            eu: 'Zati berdinetan banatzea zatiketa zehatza da.',
            ca: 'Repartir a parts iguals correspon a una divisió exacta.',
            gl: 'Repartir en partes iguais corresponde a unha división exacta.',
          },
          locale
        ),
        estructuraOpciones: [`${total} ÷ ${grupos}`, `${total} × ${grupos}`, `${total} − ${grupos}`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_grupos_iguales',
        esquemaEtiquetas: {
          total: objCountLabel(total, c, locale),
          parteA: contCountLabel(grupos, c, locale),
          parteB: `? ${c.objPlural}`,
          gruposCount: grupos,
        },
        operacionOpciones: [`${total} ÷ ${grupos} = ${cada}`, `${total} − ${grupos} = ${total - grupos}`, `${total} + ${grupos} = ${total + grupos}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: cada,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba multiplicando:', eu: 'Egiaztatu biderkatuz:', ca: 'Comprova multiplicant:', gl: 'Comproba multiplicando:' }, locale),
        verificacionOpciones: [`${grupos} × ${cada} = ${total}`, `${grupos} + ${cada} = ${grupos + cada}`, `${total} × ${grupos} = ${total * grupos}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'unidades',
      };
      return buildIdealChallenge('g3_scene_cromos', `g3_sc_cro_${total}_${grupos}`, p, { kind: 'ideal_diagram', esquema: 'barras_grupos_iguales', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    case 'g3_sendero': {
      const hechos = randInt(11, 18) * 100 + pickOne([25, 50, 75]);
      const faltan = randInt(8, 15) * 100;
      const totalSup = hechos + faltan;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g3_sendero',
        dibujoParams: { a: hechos },
        enunciado: pickL(
          {
            es: `${capFirst(c.lugar)}, llevamos recorridos ${formatEsNumber(hechos)} metros hasta el refugio. ${formatIntrusosText(c)} ¿Cuántos metros faltan para llegar?`,
            eu: `${capFirst(c.lugar)}, ${formatEsNumber(hechos)} metro egin ditugu aterperaino. ${formatIntrusosText(c)} Zenbat metro falta dira iristeko?`,
            ca: `${capFirst(c.lugar)}, portem recorreguts ${formatEsNumber(hechos)} metres fins al refugi. ${formatIntrusosText(c)} Quants metres falten per arribar?`,
            gl: `${capFirst(c.lugar)}, levamos percorridos ${formatEsNumber(hechos)} metros ata o refuxio. ${formatIntrusosText(c)} Cantos metros faltan para chegar?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`${formatEsNumber(hechos)} metros recorridos`],
            eu: [`${formatEsNumber(hechos)} metro eginda`],
            ca: [`${formatEsNumber(hechos)} metres recorreguts`],
            gl: [`${formatEsNumber(hechos)} metros percorridos`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: true,
        datoFaltanteDescripcion: pickL(
          {
            es: 'Falta saber la distancia total de la ruta hasta el refugio.',
            eu: 'Aterperainoko ibilbide osoaren distantzia jakitea falta da.',
            ca: 'Falta saber la distància total de la ruta fins al refugi.',
            gl: 'Falta saber a distancia total da ruta ata o refuxio.',
          },
          locale
        ),
        datoFaltanteOpciones: pickL(
          {
            es: [`Distancia total de la ruta (ej. ${formatEsNumber(totalSup)} m)`, intruso, 'Número de cantimploras'],
            eu: [`Ibilbide osoaren distantzia (adib. ${formatEsNumber(totalSup)} m)`, intruso, 'Kantinplora kopurua'],
            ca: [`Distància total de la ruta (ex. ${formatEsNumber(totalSup)} m)`, intruso, 'Nombre de cantimplores'],
            gl: [`Distancia total da ruta (ex. ${formatEsNumber(totalSup)} m)`, intruso, 'Número de cantimploras'],
          },
          locale
        ),
        datoFaltanteCorrectoIndex: 0,
        incognitaCorrecta: pickL({ es: 'Metros que faltan', eu: 'Falta diren metroak', ca: 'Metres que falten', gl: 'Metros que faltan' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Metros que faltan', 'Metros ya caminados', intruso],
            eu: ['Falta diren metroak', 'Egindako metroak', intruso],
            ca: ['Metres que falten', 'Metres ja caminats', intruso],
            gl: ['Metros que faltan', 'Metros xa camiñados', intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: `Falta el total de la ruta. Si mide ${formatEsNumber(totalSup)} m, calculamos cuánto falta desde ${formatEsNumber(hechos)} m.`,
            eu: `Ibilbide osoa falta da. ${formatEsNumber(totalSup)} m baditu, ${formatEsNumber(hechos)} m-tik zenbat falta den kalkulatzen dugu.`,
            ca: `Falta el total de la ruta. Si fa ${formatEsNumber(totalSup)} m, calculem quant falta des de ${formatEsNumber(hechos)} m.`,
            gl: `Falta o total da ruta. Se mide ${formatEsNumber(totalSup)} m, calculamos canto falta desde ${formatEsNumber(hechos)} m.`,
          },
          locale
        ),
        estructuraOpciones: [`${totalSup} − ${hechos} (supuesto)`, `${hechos} + 200`, `${hechos} ÷ 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'recta_numerica_vacia',
        esquemaEtiquetas: { total: `${formatEsNumber(totalSup)} m`, parteA: `${formatEsNumber(hechos)} m`, salto: '+ ? m' },
        operacionOpciones: [`${totalSup} − ${hechos} = ${faltan}`, `${totalSup} + ${hechos} = ${totalSup + hechos}`, `${hechos} − 300 = ${hechos - 300}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: faltan,
        unidadResultado: 'm',
        preguntaVerificacion: pickL({ es: 'Comprueba la suma:', eu: 'Egiaztatu batuketa:', ca: 'Comprova la suma:', gl: 'Comproba a suma:' }, locale),
        verificacionOpciones: [`${hechos} + ${faltan} = ${totalSup} m`, `${totalSup} + ${faltan} = ${totalSup + faltan} m`, `${faltan} − 100 = ${faltan - 100} m`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'datos_faltantes',
      };
      return buildIdealChallenge('g3_scene_sendero', `g3_sc_sen_${hechos}_${totalSup}`, p, {
        kind: 'recta_salto',
        inicio: hechos,
        salto: faltan,
        op: 'suma',
        ocultar: 'salto',
        etiquetaInicio: `${formatEsNumber(hechos)} m`,
        etiquetaSalto: '+ ? m',
        etiquetaFin: `${formatEsNumber(totalSup)} m`,
      }, 2, locale);
    }

    case 'g3_barcos': {
      const norte = randInt(28, 45) * 10 + 5;
      const diff = randInt(6, 12) * 10 + 5;
      const sur = norte - diff;
      const p: LaboratorioIdealMision = {
        ...mision,
        ...base,
        dibujoEscenaId: 'g3_barcos',
        dibujoParams: { a: norte, diff },
        enunciado: pickL(
          {
            es: `En el puerto, el barco Norte descarga ${norte} cajas, que son ${diff} cajas MÁS que las del barco Sur. ${formatIntrusosText(c)} ¿Cuántas cajas descarga el barco Sur?`,
            eu: `Portuan, Iparreko itsasontziak ${formatBasqueNoun(norte, 'kaxa')} deskargatzen ditu, Hegoaldekoak baino ${diff} kaxa GEHIAGO. ${formatIntrusosText(c)} Zenbat kaxa deskargatzen ditu Hegoaldekoak?`,
            ca: `Al port, el vaixell Nord descarrega ${norte} caixes, que són ${diff} caixes MÉS que les del vaixell Sud. ${formatIntrusosText(c)} Quantes caixes descarrega el vaixell Sud?`,
            gl: `No porto, o barco Norte descarga ${norte} caixas, que son ${diff} caixas MÁIS ca as do barco Sur. ${formatIntrusosText(c)} Cantas caixas descarga o barco Sur?`,
          },
          locale
        ),
        datosReales: pickL(
          {
            es: [`Barco Norte: ${norte} cajas`, `Diferencia: ${diff} cajas`],
            eu: [`Iparreko itsasontzia: ${norte} kaxa`, `Aldea: ${diff} kaxa`],
            ca: [`Vaixell Nord: ${norte} caixes`, `Diferència: ${diff} caixes`],
            gl: [`Barco Norte: ${norte} caixas`, `Diferenza: ${diff} caixas`],
          },
          locale
        ),
        datosIntrusos: [intruso],
        faltaDato: false,
        incognitaCorrecta: pickL({ es: 'Cajas del barco Sur', eu: 'Hegoaldekoaren kaxak', ca: 'Caixes del vaixell Sud', gl: 'Caixas do barco Sur' }, locale),
        incognitaOpciones: pickL(
          {
            es: ['Cajas del barco Sur', 'Cajas del barco Norte', intruso],
            eu: ['Hegoaldekoaren kaxak', 'Iparrekoaren kaxak', intruso],
            ca: ['Caixes del vaixell Sud', 'Caixes del vaixell Nord', intruso],
            gl: ['Caixas do barco Sur', 'Caixas do barco Norte', intruso],
          },
          locale
        ),
        alertaPalabraClave: pickL(
          {
            es: 'El barco Norte lleva más cajas; por tanto, el Sur lleva menos → restamos.',
            eu: 'Iparrekoak kaxa gehiago darama; beraz, Hegoaldekoak gutxiago → kendu.',
            ca: 'El Nord porta més caixes; per tant, el Sud en porta menys → restem.',
            gl: 'O Norte leva máis caixas; polo tanto, o Sur leva menos → restamos.',
          },
          locale
        ),
        estructuraOpciones: [`${norte} − ${diff}`, `${norte} + ${diff}`, `${norte} × 2`],
        estructuraCorrectaIndex: 0,
        esquemaCorrecto: 'barras_comparacion',
        esquemaEtiquetas: { total: `${diff}`, parteA: `Norte: ${norte}`, parteB: 'Sur: ?' },
        operacionOpciones: [`${norte} − ${diff} = ${sur}`, `${norte} + ${diff} = ${norte + diff}`, `${norte} − 100 = ${norte - 100}`],
        operacionCorrectaIndex: 0,
        resultadoNumerico: sur,
        unidadResultado: c.objPlural,
        preguntaVerificacion: pickL({ es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' }, locale),
        verificacionOpciones: [`${sur} + ${diff} = ${norte}`, `${norte} + ${diff} = ${norte + diff}`, `${sur} − ${diff} = ${Math.max(0, sur - diff)}`],
        verificacionCorrectaIndex: 0,
        errorAsociado: 'palabra_clave',
      };
      return buildIdealChallenge('g3_scene_barcos', `g3_sc_bar_${norte}_${diff}`, p, { kind: 'ideal_diagram', esquema: 'barras_comparacion', etiquetas: p.esquemaEtiquetas }, 2, locale);
    }

    default:
      return null;
  }
}
