import type {
  CursoPrimaria,
  IdealLocaleKey,
  IdealMissionTheme,
  IdealThemeLocaleCopy,
  LaboratorioIdealMision,
} from './types';
import { IDEAL_THEMES_1_3 } from './idealThemesData_1_3';
import { IDEAL_THEMES_4_6 } from './idealThemesData_4_6';

export const ALL_IDEAL_THEMES: IdealMissionTheme[] = [
  ...IDEAL_THEMES_1_3,
  ...IDEAL_THEMES_4_6,
];

const GRADE_CODE: Record<CursoPrimaria, number> = {
  '1º Primaria': 1,
  '2º Primaria': 2,
  '3º Primaria': 3,
  '4º Primaria': 4,
  '5º Primaria': 5,
  '6º Primaria': 6,
};

export function getIdealMissionTheme(
  curso: CursoPrimaria,
  numero: number
): IdealMissionTheme {
  const found = ALL_IDEAL_THEMES.find(
    (t) => t.curso === curso && t.numero === numero
  );
  if (found) return found;
  return (
    ALL_IDEAL_THEMES.find((t) => t.curso === curso) || ALL_IDEAL_THEMES[0]
  );
}

export function getIdealThemeCopy(
  theme: IdealMissionTheme,
  locale: IdealLocaleKey = 'es'
): IdealThemeLocaleCopy {
  return theme.locales[locale] || theme.locales.es;
}

function l<T>(map: Record<IdealLocaleKey, T>, locale: IdealLocaleKey): T {
  return map[locale] ?? map.es;
}

function euNoun(n: number, stem: string): string {
  return `${n} ${stem}`;
}

export function capFirst(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function buildStaticIdealMission(
  theme: IdealMissionTheme,
  locale: IdealLocaleKey = 'es'
): LaboratorioIdealMision {
  const g = GRADE_CODE[theme.curso] || 1;
  const n = theme.numero;
  const c = getIdealThemeCopy(theme, locale);
  const intruso = c.intrusos[0];

  // Calibrate static representative problem by grade and progression (M1 review -> M12 advanced)
  // While preserving exact drawing compatibility when theme.sceneKey is set.
  if (theme.sceneKey === 'g1_canicas') {
    const a = 6;
    const b = 4;
    const total = 10;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g1_canicas',
      dibujoParams: { a, b },
      enunciado: l(
        {
          es: `En ${c.lugar}, Leo guarda ${a} canicas azules y ${b} canicas rojas en su mochila verde. ¿Cuántas canicas tiene en total?`,
          eu: `Eskolako jolastokian, Leok ${euNoun(a, 'kanika')} urdin eta ${euNoun(b, 'kanika')} gorri gorde ditu motxila berdean. Zenbat kanika ditu guztira?`,
          ca: `Al pati de l’escola, en Leo guarda ${a} bales blaves i ${b} bales vermelles a la seva motxilla verda. Quantes bales té en total?`,
          gl: `No patio do recreo, Leo garda ${a} bólas azuis e ${b} bólas vermellas na súa mochila verde. Cantas bólas ten en total?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`${a} canicas azules`, `${b} canicas rojas`],
          eu: [`${a} kanika urdin`, `${b} kanika gorri`],
          ca: [`${a} bales blaves`, `${b} bales vermelles`],
          gl: [`${a} bólas azuis`, `${b} bólas vermellas`],
        },
        locale
      ),
      datosIntrusos: [intruso],
      faltaDato: false,
      incognitaCorrecta: l(
        { es: 'Total de canicas', eu: 'Kanikak guztira', ca: 'Total de bales', gl: 'Total de bólas' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Total de canicas', 'Color de la mochila', 'Canicas perdidas'],
          eu: ['Kanikak guztira', 'Motxilaren kolorea', 'Galdutako kanikak'],
          ca: ['Total de bales', 'Color de la motxilla', 'Bales perdudes'],
          gl: ['Total de bólas', 'Cor da mochila', 'Bólas perdidas'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: 'Juntamos dos partes distintas para hallar el total.',
          eu: 'Bi zati desberdin elkartzen ditugu guztira aurkitzeko.',
          ca: 'Ajuntem dues parts diferents per trobar el total.',
          gl: 'Xuntamos dúas partes distintas para atopar o total.',
        },
        locale
      ),
      estructuraOpciones: [`${a} + ${b}`, `${a} − ${b}`, `${a} + 2`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_parte_todo',
      esquemaEtiquetas: { total: '?', parteA: `${a}`, parteB: `${b}` },
      operacionOpciones: [`${a} + ${b} = ${total}`, `${a} − ${b} = ${a - b}`, `${a} + ${b + 1} = ${total + 1}`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: total,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: '¿El total es mayor que las dos partes?', eu: 'Guztizkoa bi zatiak baino handiagoa da?', ca: 'El total és més gran que les dues parts?', gl: 'O total é maior ca as dúas partes?' },
        locale
      ),
      verificacionOpciones: l(
        {
          es: [`Sí, ${total} > ${a} y ${total} > ${b}`, `No, sería ${a - b}`, 'Faltan datos'],
          eu: [`Bai, ${total} > ${a} eta ${total} > ${b}`, `Ez, ${a - b} izango litzateke`, 'Datuak falta dira'],
          ca: [`Sí, ${total} > ${a} i ${total} > ${b}`, `No, seria ${a - b}`, 'Falten dades'],
          gl: [`Si, ${total} > ${a} e ${total} > ${b}`, `Non, sería ${a - b}`, 'Faltan datos'],
        },
        locale
      ),
      verificacionCorrectaIndex: 0,
      errorAsociado: 'datos_intrusos',
    };
  }

  if (theme.sceneKey === 'g1_manzanas') {
    const total = 18;
    const verdes = 7;
    const rojas = 11;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g1_manzanas',
      dibujoParams: { total, a: verdes },
      enunciado: l(
        {
          es: `En una cesta ${c.lugar} hay ${total} manzanas. ${verdes} son verdes y el resto son rojas. El delantal es azul. ¿Cuántas manzanas son rojas?`,
          eu: `Etxeko sukaldeko otarrean ${euNoun(total, 'sagar')} daude. ${verdes} berdeak dira eta gainerakoak gorriak. Mantala urdina da. Zenbat sagar dira gorriak?`,
          ca: `En un cistell ${c.lugar} hi ha ${total} pomes. ${verdes} són verdes i la resta són vermelles. El davantal és blau. Quantes pomes són vermelles?`,
          gl: `Nunha cesta ${c.lugar} hai ${total} mazás. ${verdes} son verdes e o resto son vermellas. O mandil é azul. Cantas mazás son vermellas?`,
        },
        locale
      ),
      datosReales: l(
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
      incognitaCorrecta: l(
        { es: 'Manzanas rojas', eu: 'Sagar gorriak', ca: 'Pomes vermelles', gl: 'Mazás vermellas' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Manzanas rojas', 'Total de manzanas', 'Color del delantal'],
          eu: ['Sagar gorriak', 'Sagarrak guztira', 'Mantalaren kolorea'],
          ca: ['Pomes vermelles', 'Total de pomes', 'Color del davantal'],
          gl: ['Mazás vermellas', 'Total de mazás', 'Cor do mandil'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: `Conocemos el total (${total}) y una parte (${verdes}). Restamos para hallar la otra parte.`,
          eu: `Guztizkoa (${total}) eta zati bat (${verdes}) dakizkigu. Kendu beste zatia aurkitzeko.`,
          ca: `Coneixem el total (${total}) i una part (${verdes}). Restem per trobar l’altra part.`,
          gl: `Coñecemos o total (${total}) e unha parte (${verdes}). Restamos para achar a outra parte.`,
        },
        locale
      ),
      estructuraOpciones: [`${total} − ${verdes}`, `${total} + ${verdes}`, `${verdes} + ${verdes}`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_parte_todo',
      esquemaEtiquetas: { total: `${total}`, parteA: `${verdes}`, parteB: '?' },
      operacionOpciones: [`${total} − ${verdes} = ${rojas}`, `${total} + ${verdes} = ${total + verdes}`, `${verdes} + ${verdes} = 14`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: rojas,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: 'Suma ambas partes:', eu: 'Batu bi zatiak:', ca: 'Suma totes dues parts:', gl: 'Suma ambas partes:' },
        locale
      ),
      verificacionOpciones: [`${verdes} + ${rojas} = ${total}`, `${total} + ${rojas} = 29`, `${rojas} − ${verdes} = 4`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'datos_intrusos',
    };
  }

  if (theme.sceneKey === 'g1_conchas') {
    const a = 12;
    const diff = 4;
    const mayor = 16;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g1_conchas',
      dibujoParams: { a, diff, nombre1: 'Marta', nombre2: 'Hugo' },
      enunciado: l(
        {
          es: `Marta recogió ${a} conchas en la playa. Si hubiera recogido ${diff} más, tendría las mismas que Hugo. ¿Cuántas conchas recogió Hugo?`,
          eu: `Martak ${euNoun(a, 'maskor')} bildu ditu hondartzan. ${diff} gehiago bildu izan balitu, Hugok adina izango lituzke. Zenbat maskor bildu ditu Hugok?`,
          ca: `La Marta va recollir ${a} petxines a la platja. Si n’hagués recollit ${diff} més, en tindria les mateixes que n’Hugo. Quantes petxines va recollir n’Hugo?`,
          gl: `Marta recolleu ${a} cunchas na praia. Se recollese ${diff} máis, tería as mesmas ca Hugo. Cantas cunchas recolleu Hugo?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`${a} conchas de Marta`, `${diff} conchas de diferencia`],
          eu: [`Martaren ${a} maskor`, `${diff} maskorreko aldea`],
          ca: [`${a} petxines de la Marta`, `${diff} petxines de diferència`],
          gl: [`${a} cunchas de Marta`, `${diff} cunchas de diferenza`],
        },
        locale
      ),
      datosIntrusos: [],
      faltaDato: false,
      incognitaCorrecta: l(
        { es: 'Conchas de Hugo', eu: 'Hugoren maskorrak', ca: 'Petxines d’en Hugo', gl: 'Cunchas de Hugo' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Conchas de Hugo', 'Conchas de Marta', 'Cubos de arena'],
          eu: ['Hugoren maskorrak', 'Martaren maskorrak', 'Hondar-ontziak'],
          ca: ['Petxines d’en Hugo', 'Petxines de la Marta', 'Cubells de sorra'],
          gl: ['Cunchas de Hugo', 'Cunchas de Marta', 'Caldeiros de area'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: `Si Marta necesita ${diff} más para alcanzar a Hugo, Hugo tiene ${diff} más.`,
          eu: `Martak ${diff} gehiago behar baditu Hugorengana iristeko, Hugok ${diff} gehiago ditu.`,
          ca: `Si la Marta necessita ${diff} més per atrapar n’Hugo, n’Hugo en té ${diff} més.`,
          gl: `Se Marta precisa ${diff} máis para alcanzar a Hugo, Hugo ten ${diff} máis.`,
        },
        locale
      ),
      estructuraOpciones: [`${a} + ${diff}`, `${a} − ${diff}`, `${a} + ${a}`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_comparacion',
      esquemaEtiquetas: { total: `Diferencia: ${diff}`, parteA: 'Hugo: ?', parteB: `Marta: ${a}` },
      operacionOpciones: [`${a} + ${diff} = ${mayor}`, `${a} − ${diff} = ${a - diff}`, `${a} + ${a} = 24`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: mayor,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' },
        locale
      ),
      verificacionOpciones: [`${a} + ${diff} = ${mayor}`, `${mayor} + ${diff} = 20`, `${a} − ${diff} = 8`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'palabra_clave',
    };
  }

  if (theme.sceneKey === 'g1_autobus') {
    const inicial = 15;
    const supuesto = 5;
    const quedan = 10;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g1_autobus',
      dibujoParams: { inicial },
      enunciado: l(
        {
          es: `En el autobús escolar subieron ${inicial} niños en la primera parada. En la segunda parada bajaron algunos niños. ¿Cuántos niños quedan ahora?`,
          eu: `Eskola-autobusean ${euNoun(inicial, 'haur')} igo dira lehen geralekuan. Bigarren geralekuan haur batzuk jaitsi dira. Zenbat haur geratzen dira orain?`,
          ca: `A l’autobús escolar hi van pujar ${inicial} infants a la primera parada. A la segona parada en van baixar alguns. Quants infants queden ara?`,
          gl: `No autobús escolar subiron ${inicial} nenos na primeira parada. Na segunda parada baixaron algúns nenos. Cantos nenos quedan agora?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`${inicial} niños al inicio`],
          eu: [`Hasieran ${inicial} haur`],
          ca: [`${inicial} infants a l’inici`],
          gl: [`${inicial} nenos ao inicio`],
        },
        locale
      ),
      datosIntrusos: [c.intrusos[0], c.intrusos[1]],
      faltaDato: true,
      datoFaltanteDescripcion: l(
        {
          es: 'Falta saber cuántos niños bajaron en la segunda parada.',
          eu: 'Bigarren geralekuan zenbat haur jaitsi diren jakitea falta da.',
          ca: 'Falta saber quants infants van baixar a la segona parada.',
          gl: 'Falta saber cantos nenos baixaron na segunda parada.',
        },
        locale
      ),
      datoFaltanteOpciones: l(
        {
          es: [`Cuántos niños bajaron (ej. ${supuesto})`, 'El color del autobús', 'El nombre del conductor'],
          eu: [`Zenbat haur jaitsi diren (adib. ${supuesto})`, 'Autobusaren kolorea', 'Gidariaren izena'],
          ca: [`Quants infants van baixar (ex. ${supuesto})`, 'El color de l’autobús', 'El nom del conductor'],
          gl: [`Cantos nenos baixaron (ex. ${supuesto})`, 'A cor do autobús', 'O nome do condutor'],
        },
        locale
      ),
      datoFaltanteCorrectoIndex: 0,
      incognitaCorrecta: l(
        { es: 'Niños que quedan en el autobús', eu: 'Autobusean geratzen diren haurrak', ca: 'Infants que queden a l’autobús', gl: 'Nenos que quedan no autobús' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Niños que quedan en el autobús', 'Hora de llegada', 'Ruedas del autobús'],
          eu: ['Autobusean geratzen diren haurrak', 'Iritsiera-ordua', 'Autobusaren gurpilak'],
          ca: ['Infants que queden a l’autobús', 'Hora d’arribada', 'Rodes de l’autobús'],
          gl: ['Nenos que quedan no autobús', 'Hora de chegada', 'Rodas do autobús'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: `Falta el dato de los que bajaron. Si suponemos que bajan ${supuesto}, restamos ${inicial} − ${supuesto}.`,
          eu: `Jaitsi direnen datua falta da. ${supuesto} jaitsi direla suposatuz, ${inicial} − ${supuesto} egiten dugu.`,
          ca: `Falta la dada dels que van baixar. Si suposem que en baixen ${supuesto}, restem ${inicial} − ${supuesto}.`,
          gl: `Falta o dato dos que baixaron. Se supomos que baixan ${supuesto}, restamos ${inicial} − ${supuesto}.`,
        },
        locale
      ),
      estructuraOpciones: [`${inicial} − ${supuesto} (si bajan ${supuesto})`, `${inicial} + 2`, `${inicial} − 1`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'recta_numerica_vacia',
      esquemaEtiquetas: { total: `Inicio: ${inicial}`, salto: `− ${supuesto} (supuesto)` },
      operacionOpciones: [`${inicial} − ${supuesto} = ${quedan}`, `${inicial} + ${supuesto} = 20`, `${inicial} − 2 = 13`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: quedan,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: '¿Qué hacer si falta un dato?', eu: 'Zer egin datu bat falta bada?', ca: 'Què cal fer si falta una dada?', gl: 'Que facer se falta un dato?' },
        locale
      ),
      verificacionOpciones: l(
        {
          es: ['Detectar el dato que falta antes de operar', 'Sumar 1 + 2', 'Inventar un número'],
          eu: ['Eragiketa egin aurretik falta den datua detektatu', '1 + 2 batu', 'Zenbaki bat asmatu'],
          ca: ['Detectar la dada que falta abans d’operar', 'Sumar 1 + 2', 'Inventar un nombre'],
          gl: ['Detectar o dato que falta antes de operar', 'Sumar 1 + 2', 'Inventar un número'],
        },
        locale
      ),
      verificacionCorrectaIndex: 0,
      errorAsociado: 'datos_faltantes',
    };
  }

  if (theme.sceneKey === 'g2_libros') {
    const ini = 45;
    const prest = 18;
    const quedan = 27;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g2_libros',
      dibujoParams: { inicial: ini, a: prest },
      enunciado: l(
        {
          es: `En la estantería ${c.lugar} había ${ini} libros. Esta semana prestaron ${prest} libros. ${c.qHowMany} libros quedan en la estantería?`,
          eu: `Eskolako liburutegiko apalategian ${euNoun(ini, 'liburu')} zeuden. Aste honetan ${euNoun(prest, 'liburu')} utzi dituzte maileguan. Zenbat liburu geratzen dira?`,
          ca: `A la prestatgeria ${c.lugar} hi havia ${ini} llibres. Aquesta setmana n’han prestat ${prest}. Quants llibres queden a la prestatgeria?`,
          gl: `No andel ${c.lugar} había ${ini} libros. Esta semana prestaron ${prest} libros. Cantos libros quedan no andel?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`${ini} libros al inicio`, `${prest} libros prestados`],
          eu: [`Hasieran ${ini} liburu`, `Maileguan ${prest} liburu`],
          ca: [`${ini} llibres a l’inici`, `${prest} llibres prestats`],
          gl: [`${ini} libros ao inicio`, `${prest} libros prestados`],
        },
        locale
      ),
      datosIntrusos: [intruso],
      faltaDato: false,
      incognitaCorrecta: l(
        { es: 'Libros que quedan', eu: 'Geratzen diren liburuak', ca: 'Llibres que queden', gl: 'Libros que quedan' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Libros que quedan', 'Libros nuevos', 'Color de las gafas'],
          eu: ['Geratzen diren liburuak', 'Liburu berriak', 'Betaurrekoen kolorea'],
          ca: ['Llibres que queden', 'Llibres nous', 'Color de les ulleres'],
          gl: ['Libros que quedan', 'Libros novos', 'Cor das lentes'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: 'Al prestar libros quitamos una parte del total inicial.',
          eu: 'Liburuak mailegatzean hasierako guztizkotik zati bat kentzen dugu.',
          ca: 'En prestar llibres treiem una part del total inicial.',
          gl: 'Ao prestar libros quitamos unha parte do total inicial.',
        },
        locale
      ),
      estructuraOpciones: [`${ini} − ${prest}`, `${ini} + ${prest}`, `${prest} + ${prest}`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_parte_todo',
      esquemaEtiquetas: { total: `${ini}`, parteA: `${prest}`, parteB: '?' },
      operacionOpciones: [`${ini} − ${prest} = ${quedan}`, `${ini} + ${prest} = ${ini + prest}`, `${ini} − 8 = 37`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: quedan,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: 'Comprueba sumando:', eu: 'Egiaztatu batuz:', ca: 'Comprova sumant:', gl: 'Comproba sumando:' },
        locale
      ),
      verificacionOpciones: [`${quedan} + ${prest} = ${ini}`, `${ini} + ${prest} = 63`, `${quedan} − ${prest} = 9`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'canjes',
    };
  }

  if (theme.sceneKey === 'g2_galletas') {
    const cajas = 6;
    const porCaja = 5;
    const total = 30;
    const sumRep = '5 + 5 + 5 + 5 + 5 + 5';
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g2_galletas',
      dibujoParams: { cajas, porCaja },
      enunciado: l(
        {
          es: `${capFirst(c.lugar)} compramos ${cajas} cajas de galletas. Cada caja trae ${porCaja} galletas de chocolate. La tienda abre a las 10:30. ¿Cuántas galletas hay en total?`,
          eu: `Askaria prestatzean ${euNoun(cajas, 'gaileta-kaxa')} erosi ditugu. Kaxa bakoitzak ${euNoun(porCaja, 'gaileta')} ditu. Denda 10:30ean irekitzen da. Zenbat gaileta daude guztira?`,
          ca: `Per berenar comprem ${cajas} capses de galetes. Cada capsa porta ${porCaja} galetes de xocolata. La botiga obre a les 10:30. Quantes galetes hi ha en total?`,
          gl: `Para a merenda mercamos ${cajas} caixas de galletas. Cada caixa trae ${porCaja} galletas de chocolate. A tenda abre ás 10:30. Cantas galletas hai en total?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`${cajas} cajas`, `${porCaja} galletas por caja`],
          eu: [`${cajas} kaxa`, `${porCaja} gaileta kaxako`],
          ca: [`${cajas} capses`, `${porCaja} galetes per capsa`],
          gl: [`${cajas} caixas`, `${porCaja} galletas por caixa`],
        },
        locale
      ),
      datosIntrusos: [intruso],
      faltaDato: false,
      incognitaCorrecta: l(
        { es: 'Total de galletas', eu: 'Gailetak guztira', ca: 'Total de galetes', gl: 'Total de galletas' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Total de galletas', 'Hora de apertura', 'Cajas vacías'],
          eu: ['Gailetak guztira', 'Irekiera-ordua', 'Kaxa hutsak'],
          ca: ['Total de galetes', 'Hora d’obertura', 'Capses buides'],
          gl: ['Total de galletas', 'Hora de apertura', 'Caixas baleiras'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: `Son ${cajas} grupos iguales de ${porCaja}: suma repetida.`,
          eu: `${porCaja}eko ${cajas} talde berdin dira: batuketa errepikatua.`,
          ca: `Són ${cajas} grups iguals de ${porCaja}: suma repetida.`,
          gl: `Son ${cajas} grupos iguais de ${porCaja}: suma repetida.`,
        },
        locale
      ),
      estructuraOpciones: [sumRep, `${cajas} + ${porCaja}`, `${cajas} − ${porCaja}`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_grupos_iguales',
      esquemaEtiquetas: {
        total: '?',
        parteA: `${cajas} ${c.contPlural}`,
        parteB: `${porCaja} ${c.objPlural}`,
        gruposCount: cajas,
      },
      operacionOpciones: [`${sumRep} = ${total}`, `${cajas} + ${porCaja} = 11`, `${sumRep} = 35`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: total,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: 'Comprueba contando grupos:', eu: 'Egiaztatu taldeak zenbatuz:', ca: 'Comprova comptant grups:', gl: 'Comproba contando grupos:' },
        locale
      ),
      verificacionOpciones: [`${cajas} × ${porCaja} = ${total}`, `${cajas} + ${porCaja} = 11`, `${porCaja} + ${porCaja} = 10`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'palabra_clave',
    };
  }

  if (theme.sceneKey === 'g2_sellos') {
    const a = 34;
    const diff = 12;
    const mayor = 46;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g2_sellos',
      dibujoParams: { a, diff, nombre1: 'Pablo', nombre2: 'Clara' },
      enunciado: l(
        {
          es: `Pablo tiene ${a} sellos en su álbum. Tiene ${diff} sellos MENOS que Clara. ¿Cuántos sellos tiene Clara?`,
          eu: `Pablok ${euNoun(a, 'zigilu')} ditu bere albumean. Clarak baino ${diff} zigilu GUTXIAGO ditu. Zenbat zigilu ditu Clarak?`,
          ca: `En Pablo té ${a} segells al seu àlbum. Té ${diff} segells MENYS que la Clara. Quants segells té la Clara?`,
          gl: `Pablo ten ${a} selos no seu álbum. Ten ${diff} selos MENOS ca Clara. Cantos selos ten Clara?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`Pablo: ${a} sellos`, `Diferencia: ${diff} sellos`],
          eu: [`Pablo: ${a} zigilu`, `Aldea: ${diff} zigilu`],
          ca: [`Pablo: ${a} segells`, `Diferència: ${diff} segells`],
          gl: [`Pablo: ${a} selos`, `Diferenza: ${diff} selos`],
        },
        locale
      ),
      datosIntrusos: [],
      faltaDato: false,
      incognitaCorrecta: l(
        { es: 'Sellos de Clara', eu: 'Clararen zigiluak', ca: 'Segells de la Clara', gl: 'Selos de Clara' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Sellos de Clara', 'Sellos de Pablo', 'Páginas del álbum'],
          eu: ['Clararen zigiluak', 'Pabloren zigiluak', 'Albumeko orrialdeak'],
          ca: ['Segells de la Clara', 'Segells d’en Pablo', 'Pàgines de l’àlbum'],
          gl: ['Selos de Clara', 'Selos de Pablo', 'Páxinas do álbum'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: 'Aunque dice «MENOS», Clara es quien tiene más sellos → sumamos.',
          eu: '«GUTXIAGO» dioen arren, Clarak ditu zigilu gehiago → batu.',
          ca: 'Encara que diu «MENYS», la Clara en té més → sumem.',
          gl: 'Aínda que di «MENOS», Clara ten máis selos → sumamos.',
        },
        locale
      ),
      estructuraOpciones: [`${a} + ${diff}`, `${a} − ${diff}`, `${a} + ${a}`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_comparacion',
      esquemaEtiquetas: { total: `Diferencia: ${diff}`, parteA: 'Clara: ?', parteB: `Pablo: ${a}` },
      operacionOpciones: [`${a} + ${diff} = ${mayor}`, `${a} − ${diff} = ${a - diff}`, `${a} + 22 = 56`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: mayor,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' },
        locale
      ),
      verificacionOpciones: [`${mayor} − ${diff} = ${a}`, `${a} − ${diff} = 22`, `${mayor} + ${diff} = 58`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'palabra_clave',
    };
  }

  if (theme.sceneKey === 'g3_cromos') {
    const total = 48;
    const amigos = 6;
    const cadaUno = 8;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g3_cromos',
      dibujoParams: { total, grupos: amigos },
      enunciado: l(
        {
          es: `${capFirst(c.lugar)}, reparten ${total} cromos en partes iguales entre ${amigos} amigos. El álbum es verde. ¿Cuántos cromos recibe cada amigo?`,
          eu: `Lagunekin kromoak banatzean, ${euNoun(total, 'kromo')} zati berdinetan banatzen dituzte ${amigos} lagunen artean. Albuma berdea da. Zenbat kromo jasotzen ditu bakoitzak?`,
          ca: `${capFirst(c.lugar)}, reparteixen ${total} cromos a parts iguals entre ${amigos} amics. L’àlbum és verd. Quants cromos rep cada amic?`,
          gl: `${capFirst(c.lugar)}, reparten ${total} cromos en partes iguais entre ${amigos} amigos. O álbum é verde. Cantos cromos recibe cada amigo?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`${total} cromos en total`, `${amigos} amigos`],
          eu: [`${total} kromo guztira`, `${amigos} lagun`],
          ca: [`${total} cromos en total`, `${amigos} amics`],
          gl: [`${total} cromos en total`, `${amigos} amigos`],
        },
        locale
      ),
      datosIntrusos: [intruso],
      faltaDato: false,
      incognitaCorrecta: l(
        { es: 'Cromos para cada amigo', eu: 'Lagun bakoitzarentzako kromoak', ca: 'Cromos per a cada amic', gl: 'Cromos para cada amigo' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Cromos para cada amigo', 'Total de cromos', 'Color del álbum'],
          eu: ['Lagun bakoitzarentzako kromoak', 'Kromoak guztira', 'Albumaren kolorea'],
          ca: ['Cromos per a cada amic', 'Total de cromos', 'Color de l’àlbum'],
          gl: ['Cromos para cada amigo', 'Total de cromos', 'Cor do álbum'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: 'Repartir en partes iguales corresponde a una división.',
          eu: 'Zati berdinetan banatzea zatiketa bat da.',
          ca: 'Repartir a parts iguals correspon a una divisió.',
          gl: 'Repartir en partes iguais corresponde a unha división.',
        },
        locale
      ),
      estructuraOpciones: [`${total} ÷ ${amigos}`, `${total} × ${amigos}`, `${total} − ${amigos}`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_grupos_iguales',
      esquemaEtiquetas: {
        total: `${total} ${c.objPlural}`,
        parteA: `${amigos} ${c.contPlural}`,
        parteB: `? ${c.objPlural}`,
        gruposCount: amigos,
      },
      operacionOpciones: [`${total} ÷ ${amigos} = ${cadaUno}`, `${total} − ${amigos} = 42`, `${total} + ${amigos} = 54`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: cadaUno,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: 'Comprueba multiplicando:', eu: 'Egiaztatu biderkatuz:', ca: 'Comprova multiplicant:', gl: 'Comproba multiplicando:' },
        locale
      ),
      verificacionOpciones: [`${amigos} × ${cadaUno} = ${total}`, `${amigos} + ${cadaUno} = 14`, `${total} × ${amigos} = 288`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'unidades',
    };
  }

  if (theme.sceneKey === 'g3_sendero') {
    const hechos = 1450;
    const totalSup = 2800;
    const faltan = 1350;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g3_sendero',
      dibujoParams: { a: hechos },
      enunciado: l(
        {
          es: `${capFirst(c.lugar)}, llevamos recorridos ${hechos} metros hasta el refugio. ¿Cuántos metros faltan para llegar?`,
          eu: `Mendiko ibilbidean, ${hechos} metro egin ditugu aterperaino. Zenbat metro falta dira iristeko?`,
          ca: `${capFirst(c.lugar)}, portem recorreguts ${hechos} metres fins al refugi. Quants metres falten per arribar?`,
          gl: `${capFirst(c.lugar)}, levamos percorridos ${hechos} metros ata o refuxio. Cantos metros faltan para chegar?`,
        },
        locale
      ),
      datosReales: l(
        {
          es: [`${hechos} metros recorridos`],
          eu: [`${hechos} metro eginda`],
          ca: [`${hechos} metres recorreguts`],
          gl: [`${hechos} metros percorridos`],
        },
        locale
      ),
      datosIntrusos: [intruso],
      faltaDato: true,
      datoFaltanteDescripcion: l(
        {
          es: 'Falta saber la distancia total de la ruta hasta el refugio.',
          eu: 'Aterperainoko ibilbide osoaren distantzia jakitea falta da.',
          ca: 'Falta saber la distància total de la ruta fins al refugi.',
          gl: 'Falta saber a distancia total da ruta ata o refuxio.',
        },
        locale
      ),
      datoFaltanteOpciones: l(
        {
          es: [`Distancia total de la ruta (ej. ${totalSup} m)`, 'Color de la camiseta', 'Altura de los árboles'],
          eu: [`Ibilbide osoaren distantzia (adib. ${totalSup} m)`, 'Kamisetaren kolorea', 'Zuhaitzen altuera'],
          ca: [`Distància total de la ruta (ex. ${totalSup} m)`, 'Color de la samarreta', 'Alçada dels arbres'],
          gl: [`Distancia total da ruta (ex. ${totalSup} m)`, 'Cor da camiseta', 'Altura das árbores'],
        },
        locale
      ),
      datoFaltanteCorrectoIndex: 0,
      incognitaCorrecta: l(
        { es: 'Metros que faltan para llegar', eu: 'Iristeko falta diren metroak', ca: 'Metres que falten per arribar', gl: 'Metros que faltan para chegar' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Metros que faltan para llegar', 'Metros ya caminados', 'Peso de la mochila'],
          eu: ['Iristeko falta diren metroak', 'Egindako metroak', 'Motxilaren pisua'],
          ca: ['Metres que falten per arribar', 'Metres ja caminats', 'Pes de la motxilla'],
          gl: ['Metros que faltan para chegar', 'Metros xa camiñados', 'Peso da mochila'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: `Falta la distancia total. Si la ruta mide ${totalSup} m, calculamos cuánto falta desde ${hechos} m.`,
          eu: `Distantzia osoa falta da. Ibilbideak ${totalSup} m baditu, ${hechos} m-tik zenbat falta den kalkulatzen dugu.`,
          ca: `Falta la distància total. Si la ruta fa ${totalSup} m, calculem quant falta des de ${hechos} m.`,
          gl: `Falta a distancia total. Se a ruta mide ${totalSup} m, calculamos canto falta desde ${hechos} m.`,
        },
        locale
      ),
      estructuraOpciones: [`${totalSup} − ${hechos} (si mide ${totalSup} m)`, `${hechos} + 100`, `${hechos} ÷ 2`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'recta_numerica_vacia',
      esquemaEtiquetas: { total: `${totalSup} m`, parteA: `${hechos} m`, salto: `+ ? m` },
      operacionOpciones: [`${totalSup} − ${hechos} = ${faltan}`, `${totalSup} + ${hechos} = 4250`, `${hechos} − 450 = 1000`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: faltan,
      unidadResultado: 'm',
      preguntaVerificacion: l(
        { es: 'Comprueba la suma:', eu: 'Egiaztatu batuketa:', ca: 'Comprova la suma:', gl: 'Comproba a suma:' },
        locale
      ),
      verificacionOpciones: [`${hechos} + ${faltan} = ${totalSup} m`, `${totalSup} + ${faltan} = 4150 m`, `${faltan} − ${hechos} = 0`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'datos_faltantes',
    };
  }

  if (theme.sceneKey === 'g3_barcos') {
    const norte = 325;
    const diff = 85;
    const sur = 240;
    return {
      id: `g${g}_ideal_${n}`,
      curso: theme.curso,
      numero: n,
      titulo: c.titulo,
      contexto: c.contexto,
      teaser: c.teaser,
      entorno: theme.entorno,
      nivelEtiqueta: theme.nivelEtiqueta,
      themeIcon: theme.themeIcon,
      dibujoEscenaId: 'g3_barcos',
      dibujoParams: { a: norte, diff },
      enunciado: l(
        {
          es: `En el puerto, el barco Norte descarga ${norte} cajas, que son ${diff} cajas MÁS que las del barco Sur. ¿Cuántas cajas descarga el barco Sur?`,
          eu: `Portuan, Iparreko itsasontziak ${euNoun(norte, 'kaxa')} deskargatzen ditu, Hegoaldekoak baino ${diff} kaxa GEHIAGO. Zenbat kaxa deskargatzen ditu Hegoaldekoak?`,
          ca: `Al port, el vaixell Nord descarrega ${norte} caixes, que són ${diff} caixes MÉS que les del vaixell Sud. Quantes caixes descarrega el vaixell Sud?`,
          gl: `No porto, o barco Norte descarga ${norte} caixas, que son ${diff} caixas MÁIS ca as do barco Sur. Cantas caixas descarga o barco Sur?`,
        },
        locale
      ),
      datosReales: l(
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
      incognitaCorrecta: l(
        { es: 'Cajas del barco Sur', eu: 'Hegoaldeko itsasontziaren kaxak', ca: 'Caixes del vaixell Sud', gl: 'Caixas do barco Sur' },
        locale
      ),
      incognitaOpciones: l(
        {
          es: ['Cajas del barco Sur', 'Cajas del barco Norte', 'Altura del faro'],
          eu: ['Hegoaldeko itsasontziaren kaxak', 'Iparrekoaren kaxak', 'Itsasargiaren altuera'],
          ca: ['Caixes del vaixell Sud', 'Caixes del vaixell Nord', 'Alçada del far'],
          gl: ['Caixas do barco Sur', 'Caixas do barco Norte', 'Altura do faro'],
        },
        locale
      ),
      alertaPalabraClave: l(
        {
          es: 'El Norte lleva más cajas; por tanto, el Sur lleva menos → restamos.',
          eu: 'Iparrekoak daramatza kaxa gehien; beraz, Hegoaldekoak gutxiago darama → kendu.',
          ca: 'El Nord porta més caixes; per tant, el Sud en porta menys → restem.',
          gl: 'O Norte leva máis caixas; polo tanto, o Sur leva menos → restamos.',
        },
        locale
      ),
      estructuraOpciones: [`${norte} − ${diff}`, `${norte} + ${diff}`, `${norte} × 2`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_comparacion',
      esquemaEtiquetas: { total: `Diferencia: ${diff}`, parteA: `Norte: ${norte}`, parteB: 'Sur: ?' },
      operacionOpciones: [`${norte} − ${diff} = ${sur}`, `${norte} + ${diff} = ${norte + diff}`, `${norte} − 100 = 225`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: sur,
      unidadResultado: c.objPlural,
      preguntaVerificacion: l(
        { es: 'Comprueba la diferencia:', eu: 'Egiaztatu aldea:', ca: 'Comprova la diferència:', gl: 'Comproba a diferenza:' },
        locale
      ),
      verificacionOpciones: [`${sur} + ${diff} = ${norte}`, `${norte} + ${diff} = 410`, `${sur} − ${diff} = 155`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'palabra_clave',
    };
  }

  // Generic progressive static problem tailored strictly to the mission's theme & grade tier
  const scale = g === 1 ? 1 : g === 2 ? 4 : g === 3 ? 12 : g === 4 ? 25 : g === 5 ? 40 : 60;
  const partA = Math.max(4, (n + 2) * scale);
  const partB = Math.max(3, (n + 1) * Math.max(1, Math.floor(scale * 0.6)));
  const total = partA + partB;

  return {
    id: `g${g}_ideal_${n}`,
    curso: theme.curso,
    numero: n,
    titulo: c.titulo,
    contexto: c.contexto,
    teaser: c.teaser,
    entorno: theme.entorno,
    nivelEtiqueta: theme.nivelEtiqueta,
    themeIcon: theme.themeIcon,
    enunciado: l(
      {
        es: `${capFirst(c.lugar)}, preparamos ${partA} ${c.objPlural} por la mañana y añadimos ${partB} ${c.objPlural} más por la tarde. ${c.intrusoOraciones[0]} ${c.qHowMany} ${c.objPlural} hay en total?`,
        eu: `${capFirst(c.lugar)}, goizean ${euNoun(partA, c.objEuStem)} prestatu ditugu eta arratsaldean beste ${euNoun(partB, c.objEuStem)} gehitu ditugu. ${c.intrusoOraciones[0]} Zenbat ${c.objEuStem} daude guztira?`,
        ca: `${capFirst(c.lugar)}, preparem ${partA} ${c.objPlural} al matí i n’afegim ${partB} més a la tarda. ${c.intrusoOraciones[0]} ${c.qHowMany} ${c.objPlural} hi ha en total?`,
        gl: `${capFirst(c.lugar)}, preparamos ${partA} ${c.objPlural} pola mañá e engadimos ${partB} máis pola tarde. ${c.intrusoOraciones[0]} ${c.qHowMany} ${c.objPlural} hai en total?`,
      },
      locale
    ),
    datosReales: l(
      {
        es: [`${partA} ${c.objPlural} (mañana)`, `${partB} ${c.objPlural} (tarde)`],
        eu: [`${partA} ${c.objEuStem} (goizean)`, `${partB} ${c.objEuStem} (arratsaldean)`],
        ca: [`${partA} ${c.objPlural} (matí)`, `${partB} ${c.objPlural} (tarda)`],
        gl: [`${partA} ${c.objPlural} (mañá)`, `${partB} ${c.objPlural} (tarde)`],
      },
      locale
    ),
    datosIntrusos: [intruso],
    faltaDato: false,
    incognitaCorrecta: l(
      {
        es: `Total de ${c.objPlural}`,
        eu: `${capFirst(c.objEuStem)} kopurua guztira`,
        ca: `Total de ${c.objPlural}`,
        gl: `Total de ${c.objPlural}`,
      },
      locale
    ),
    incognitaOpciones: l(
      {
        es: [`Total de ${c.objPlural}`, intruso, `Diferencia entre partes`],
        eu: [`${capFirst(c.objEuStem)} kopurua guztira`, intruso, `Zatien arteko aldea`],
        ca: [`Total de ${c.objPlural}`, intruso, `Diferència entre parts`],
        gl: [`Total de ${c.objPlural}`, intruso, `Diferenza entre partes`],
      },
      locale
    ),
    alertaPalabraClave: l(
      {
        es: 'Reunimos las dos cantidades para obtener el total sin usar datos intrusos.',
        eu: 'Bi kopuruak elkartzen ditugu guztizkoa lortzeko datu arrotzik erabili gabe.',
        ca: 'Reunim totes dues quantitats per obtenir el total sense fer servir dades intruses.',
        gl: 'Reunimos as dúas cantidades para obter o total sen usar datos intrusos.',
      },
      locale
    ),
    estructuraOpciones: [`${partA} + ${partB}`, `${partA} − ${partB}`, `${partA} × 2`],
    estructuraCorrectaIndex: 0,
    esquemaCorrecto: 'barras_parte_todo',
    esquemaEtiquetas: { total: '?', parteA: `${partA}`, parteB: `${partB}` },
    operacionOpciones: [`${partA} + ${partB} = ${total}`, `${partA} − ${partB} = ${Math.abs(partA - partB)}`, `${partA} + ${partB + 2} = ${total + 2}`],
    operacionCorrectaIndex: 0,
    resultadoNumerico: total,
    unidadResultado: c.objPlural,
    preguntaVerificacion: l(
      {
        es: 'Comprueba con la resta inversa:',
        eu: 'Egiaztatu alderantzizko kenketarekin:',
        ca: 'Comprova amb la resta inversa:',
        gl: 'Comproba coa resta inversa:',
      },
      locale
    ),
    verificacionOpciones: [
      `${total} − ${partB} = ${partA}`,
      `${partA} + ${total} = ${partA + total}`,
      `${total} − ${partA} = ${partB + 5}`,
    ],
    verificacionCorrectaIndex: 0,
    errorAsociado: 'datos_intrusos',
  };
}

export function buildStaticIdealMissions(
  curso: CursoPrimaria,
  locale: IdealLocaleKey = 'es'
): LaboratorioIdealMision[] {
  const list = ALL_IDEAL_THEMES.filter((t) => t.curso === curso).sort(
    (a, b) => a.numero - b.numero
  );
  return list.map((theme) => buildStaticIdealMission(theme, locale));
}
