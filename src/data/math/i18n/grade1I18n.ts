import {
  SUDOKU_PISTAS_I18N,
  TANGRAM_NAMES_I18N,
  idealMissionsToPatchMap,
  type DetectiveTextPatch,
  type FlashTextPatch,
  type GradeMultiLocalePatch,
  type IdealTextPatch,
  type NonDefaultLocale,
  type OidoTextPatch,
} from './applyCurriculumI18n';
import { buildStaticIdealMissions } from '../idealThemes';
import { MAESTRO_I18N_1_3 } from './maestroI18n_1_3';

function pickMaestroGrade1(loc: NonDefaultLocale) {
  const out: Record<string, (typeof MAESTRO_I18N_1_3)['eu'][string]> = {};
  for (let i = 1; i <= 12; i += 1) {
    const id = `g1_maestro_${i}`;
    if (MAESTRO_I18N_1_3[loc]?.[id]) out[id] = MAESTRO_I18N_1_3[loc][id];
  }
  return out;
}

function buildIdeal1(loc: NonDefaultLocale): Record<string, IdealTextPatch> {
  return idealMissionsToPatchMap(buildStaticIdealMissions('1º Primaria', loc));
}

function buildOido1(loc: NonDefaultLocale): Record<string, OidoTextPatch> {
  const scripts: Record<NonDefaultLocale, OidoTextPatch[]> = {
    eu: [
      {
        titulo: 'Portuko Okindegia',
        tematica: 'Eguneroko bizitza',
        guionAudio: 'Gaur goizean, Carmen okinak 10 ogi-barra laberatu ditu goizean eta 6 opil gozo arratsaldean. Bostetan 4 opil saldu dizkie marinel batzuei.',
        pistasBlocNotas: ['Ogi-barrak: 10', 'Laberatutako opilak: 6', 'Saldutako opilak: 4'],
        preguntas: [
          { enunciado: 'Zenbat opil gozo laberatu zituen Carmenek?', opciones: ['4 opil', '6 opil', '10 opil'], explicacion: 'Audioak dio 6 opil gozo laberatu zituela.' },
          { enunciado: 'Zenbat opil gozo geratu zitzaizkion saldu gabe?', opciones: ['2 opil', '4 opil', '6 opil'], explicacion: '6 opil ken 4 salduak = 2 opil.' },
          { enunciado: 'Zenbat ogi-barra eta opil laberatu zituen guztira saldu aurretik?', opciones: ['14 pieza', '16 pieza', '20 pieza'], explicacion: '10 barra + 6 opil = 16 pieza.' },
        ],
      },
      {
        titulo: 'Jostailuzko Trenean Bidaia',
        tematica: 'Zenbaketa eta jauziak',
        guionAudio: 'Pabloren egurrezko trenak 2 bagoi handi ditu. Lehenengo bagoian 8 panpina doaz eta bigarren bagoian 7 panpina. Gainera, trenak lokomotora gorri bat darama.',
        pistasBlocNotas: ['1. bagoia: 8', '2. bagoia: 7', 'Lokomotora gorria: 1'],
        preguntas: [
          { enunciado: 'Zenbat panpina doaz guztira bi bagoietan?', opciones: ['14 panpina', '15 panpina', '16 panpina'], explicacion: '8 + 7 = 15 (7 + 7 + 1).' },
          { enunciado: 'Zein bagoitan daude panpina gutxiago?', opciones: ['Lehenengoan', 'Bigarrenean', 'Kopuru bera dute'], explicacion: '7 txikiagoa da 8 baino.' },
          { enunciado: 'Lehenengo bagoitik 5 panpina jaisten badira, zenbat geratzen dira bagoi horretan?', opciones: ['2 panpina', '3 panpina', '4 panpina'], explicacion: '8 - 5 = 3.' },
        ],
      },
      {
        titulo: 'Txanponak Itsulapikoan',
        tematica: 'Dirua (euroak)',
        guionAudio: 'Sofiak txerri itxurako itsulapiko bat du. Astelehenean 5 euroko billete bat sartu zuen eta asteartean 2 euroko bi txanpon.',
        pistasBlocNotas: ['Astelehena: 5 €', 'Asteartea: 2 €-ko 2 txanpon'],
        preguntas: [
          { enunciado: 'Zenbat euro sartu zituen Sofiak asteartean?', opciones: ['2 euro', '4 euro', '5 euro'], explicacion: '2 euroko 2 txanpon 2 + 2 = 4 euro dira.' },
          { enunciado: 'Zenbat diru du guztira itsulapikoan?', opciones: ['7 euro', '8 euro', '9 euro'], explicacion: '5 + 4 = 9 euro.' },
          { enunciado: '6 euro balio duen ipuin bat erosten badu, zenbat geratzen zaio?', opciones: ['2 euro', '3 euro', '4 euro'], explicacion: '9 - 6 = 3 euro.' },
        ],
      },
    ],
    ca: [
      {
        titulo: 'El Forn del Port',
        tematica: 'Vida quotidiana',
        guionAudio: 'Aquest matí, la fornera Carmen ha enfornat 10 barres de pa al matí i 6 brioixos dolços a la tarda. A les cinc va vendre 4 brioixos a uns mariners.',
        pistasBlocNotas: ['Barres de pa: 10', 'Brioixos enfornats: 6', 'Brioixos venuts: 4'],
        preguntas: [
          { enunciado: 'Quants brioixos dolços va enfornar la Carmen?', opciones: ['4 brioixos', '6 brioixos', '10 brioixos'], explicacion: 'L’àudio indica que va enfornar 6 brioixos dolços.' },
          { enunciado: 'Quants brioixos dolços li van quedar sense vendre?', opciones: ['2 brioixos', '4 brioixos', '6 brioixos'], explicacion: '6 brioixos menys 4 venuts = 2 brioixos.' },
          { enunciado: 'Quantes peces de pa i brioixos va enfornar en total abans de vendre?', opciones: ['14 peces', '16 peces', '20 peces'], explicacion: '10 barres + 6 brioixos = 16 peces.' },
        ],
      },
      {
        titulo: 'Viatge en Tren de Joguina',
        tematica: 'Recompte i salts',
        guionAudio: 'El tren de fusta d’en Pablo té 2 vagons grans. Al primer vagó hi viatgen 8 ninots i al segon vagó hi viatgen 7 ninots. A més, el tren porta una locomotora vermella.',
        pistasBlocNotas: ['Vagó 1: 8', 'Vagó 2: 7', 'Locomotora vermella: 1'],
        preguntas: [
          { enunciado: 'Quants ninots viatgen en total als dos vagons?', opciones: ['14 ninots', '15 ninots', '16 ninots'], explicacion: '8 + 7 = 15 (7 + 7 + 1).' },
          { enunciado: 'En quin vagó hi ha menys ninots?', opciones: ['Al primer', 'Al segon', 'En tenen els mateixos'], explicacion: '7 és menor que 8.' },
          { enunciado: 'Si baixen 5 ninots del primer vagó, quants en queden en aquell vagó?', opciones: ['2 ninots', '3 ninots', '4 ninots'], explicacion: '8 - 5 = 3.' },
        ],
      },
      {
        titulo: 'Monedes a la Guardiola',
        tematica: 'Diners (euros)',
        guionAudio: 'La Sofia té una guardiola en forma de porquet. Dilluns hi va posar un bitllet de 5 euros i dimarts hi va posar dues monedes de 2 euros cadascuna.',
        pistasBlocNotas: ['Dilluns: 5 €', 'Dimarts: 2 monedes de 2 €'],
        preguntas: [
          { enunciado: 'Quants euros hi va posar la Sofia dimarts?', opciones: ['2 euros', '4 euros', '5 euros'], explicacion: '2 monedes de 2 euros són 2 + 2 = 4 euros.' },
          { enunciado: 'Quants diners té en total a la seva guardiola?', opciones: ['7 euros', '8 euros', '9 euros'], explicacion: '5 + 4 = 9 euros.' },
          { enunciado: 'Si compra un conte que costa 6 euros, quant li sobra?', opciones: ['2 euros', '3 euros', '4 euros'], explicacion: '9 - 6 = 3 euros.' },
        ],
      },
    ],
    gl: [
      {
        titulo: 'A Panadaría do Porto',
        tematica: 'Vida cotiá',
        guionAudio: 'Esta mañá, a panadeira Carmen enfornou 10 barras de pan pola mañá e 6 bolos doces pola tarde. Ás cinco vendeu 4 bolos a uns mariñeiros.',
        pistasBlocNotas: ['Barras de pan: 10', 'Bolos enfornados: 6', 'Bolos vendidos: 4'],
        preguntas: [
          { enunciado: 'Cantos bolos doces enfornou Carmen?', opciones: ['4 bolos', '6 bolos', '10 bolos'], explicacion: 'O audio indica que enfornou 6 bolos doces.' },
          { enunciado: 'Cantos bolos doces lle quedaron sen vender?', opciones: ['2 bolos', '4 bolos', '6 bolos'], explicacion: '6 bolos menos 4 vendidos = 2 bolos.' },
          { enunciado: 'Cantas pezas de pan e bolos enfornou en total antes de vender?', opciones: ['14 pezas', '16 pezas', '20 pezas'], explicacion: '10 barras + 6 bolos = 16 pezas.' },
        ],
      },
      {
        titulo: 'Viaxe en Tren de Xoguete',
        tematica: 'Conteo e saltos',
        guionAudio: 'O tren de madeira de Pablo ten 2 vagóns grandes. No primeiro vagón viaxan 8 bonecos e no segundo vagón viaxan 7 bonecos. Ademais, o tren leva unha locomotora vermella.',
        pistasBlocNotas: ['Vagón 1: 8', 'Vagón 2: 7', 'Locomotora vermella: 1'],
        preguntas: [
          { enunciado: 'Cantos bonecos viaxan en total nos dous vagóns?', opciones: ['14 bonecos', '15 bonecos', '16 bonecos'], explicacion: '8 + 7 = 15 (7 + 7 + 1).' },
          { enunciado: 'En que vagón hai menos bonecos?', opciones: ['No primeiro', 'No segundo', 'Teñen os mesmos'], explicacion: '7 é menor ca 8.' },
          { enunciado: 'Se baixan 5 bonecos do primeiro vagón, cantos quedan nese vagón?', opciones: ['2 bonecos', '3 bonecos', '4 bonecos'], explicacion: '8 - 5 = 3.' },
        ],
      },
      {
        titulo: 'Moedas no Peto',
        tematica: 'Diñeiro (euros)',
        guionAudio: 'Sofía ten un peto con forma de porquiño. O luns meteu un billete de 5 euros e o martes meteu dúas moedas de 2 euros cada unha.',
        pistasBlocNotas: ['Luns: 5 €', 'Martes: 2 moedas de 2 €'],
        preguntas: [
          { enunciado: 'Cantos euros meteu Sofía o martes?', opciones: ['2 euros', '4 euros', '5 euros'], explicacion: '2 moedas de 2 euros son 2 + 2 = 4 euros.' },
          { enunciado: 'Canto diñeiro ten en total no seu peto?', opciones: ['7 euros', '8 euros', '9 euros'], explicacion: '5 + 4 = 9 euros.' },
          { enunciado: 'Se compra un conto que custa 6 euros, canto lle sobra?', opciones: ['2 euros', '3 euros', '4 euros'], explicacion: '9 - 6 = 3 euros.' },
        ],
      },
    ],
  };

  const map: Record<string, OidoTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const s = scripts[loc][(n - 1) % 3];
    const ep = loc === 'eu' ? ` (${n}. atala)` : loc === 'ca' ? ` (Episodi ${n})` : ` (Episodio ${n})`;
    map[`g1_oido_${n}`] = {
      ...s,
      titulo: n <= 3 ? s.titulo : `${s.titulo}${ep}`,
    };
  }
  return map;
}

function buildDetective1(loc: NonDefaultLocale): Record<string, DetectiveTextPatch> {
  const bases: Record<NonDefaultLocale, DetectiveTextPatch[]> = {
    eu: [
      {
        titulo: '2 Metroko Arkatz Erraldoia',
        textoCaso: 'Eskolako albistea: «Lucíak 2 metro luze den arkatz berri bat gorde du gaur bere estutxean».',
        referenciaReal: 'Estutxe batek 20 cm inguru neurtzen ditu.',
        justificacionOpciones: [
          'EZINEZKOA da, 2 metro 200 cm direlako, ikasmahai bat baino handiagoa eta ez da estutxean sartzen.',
          'POSIBLE da arkatz guztiek 2 metro neurtzen dutelako.',
          'EZINEZKOA da estutxeek kremailerarik ez dutelako.',
        ],
        explicacionExperta: '2 m = 200 cm (pertsona heldu bat baino altuagoa!). Benetako arkatz batek 15-18 cm inguru neurtzen ditu.',
      },
      {
        titulo: 'Fruta-dendako Batuketa',
        textoCaso: 'Ikasle batek ebatzi zuen: «9 marrubi nituen eta 3 jan ditut. Eragiketa: 9 + 3 = 12. 12 marrubi geratzen zaizkit».',
        ladoIzqLabel: 'Hasierako marrubiak (9)',
        ladoDerLabel: 'Idatzitako emaitza (12)',
        justificacionOpciones: [
          'EZINEZKOA da: 3 marrubi jaten badituzu, 9 baino GUTXIAGO izan behar dituzu, ez 12.',
          'POSIBLE da, 9 + 3 beti 12 delako.',
          'EZINEZKOA da marrubiak ez direlako zenbatzen.',
        ],
        explicacionExperta: 'Marrubiak jatean kopurua gutxitzen da: 9 - 3 = 6 marrubi.',
      },
      {
        titulo: 'Danielen Kromoak',
        textoCaso: 'Danielek 8 kromo zituen eta bere izebak beste 5 oparitu zizkion urtebetetzean. Orain 13 kromo ditu bere albumean.',
        ladoIzqLabel: '8 + 5',
        ladoDerLabel: 'Albuma guztira (13)',
        justificacionOpciones: [
          'POSIBLE da, 8 + 5 = 13 delako eta kromoak oparituta hasieran baino gehiago dituelako.',
          'EZINEZKOA da 8 + 5 = 14 direlako.',
          'EZINEZKOA da album batean 13 kromo ez direlako sartzen.',
        ],
        explicacionExperta: '8 + 5 = 13, datuak eta magnitudea guztiz koherenteak dira.',
      },
    ],
    ca: [
      {
        titulo: 'El Llapis Gegant de 2 Metres',
        textoCaso: 'Notícia de l’escola: «La Lucía ha desat avui al seu estoig escolar un llapis nou que fa 2 metres de llarg».',
        referenciaReal: 'Un estoig fa uns 20 cm.',
        justificacionOpciones: [
          'ÉS IMPOSSIBLE perquè 2 metres són 200 cm, més gran que un pupitre i no cap en un estoig.',
          'ÉS POSSIBLE perquè tots els llapis fan 2 metres.',
          'ÉS IMPOSSIBLE perquè els estoigs no porten cremallera.',
        ],
        explicacionExperta: '2 m = 200 cm (més alt que una persona adulta!). Un llapis real fa uns 15-18 cm.',
      },
      {
        titulo: 'La Suma de la Fruiteria',
        textoCaso: 'Un alumne va resoldre: «Tenia 9 maduixes i me’n vaig menjar 3. Operació: 9 + 3 = 12. Em queden 12 maduixes».',
        ladoIzqLabel: 'Maduixes inicials (9)',
        ladoDerLabel: 'Resultat escrit (12)',
        justificacionOpciones: [
          'ÉS IMPOSSIBLE: si et menges 3 maduixes n’has de tenir MENYS de 9, no pas 12.',
          'ÉS POSSIBLE perquè 9 + 3 sempre fa 12.',
          'ÉS IMPOSSIBLE perquè les maduixes no es compten.',
        ],
        explicacionExperta: 'En menjar maduixes la quantitat disminueix: 9 - 3 = 6 maduixes.',
      },
      {
        titulo: 'Els Cromos d’en Daniel',
        textoCaso: 'En Daniel tenia 8 cromos i la seva tieta li’n va regalar 5 més pel seu aniversari. Ara té 13 cromos al seu àlbum.',
        ladoIzqLabel: '8 + 5',
        ladoDerLabel: 'Total àlbum (13)',
        justificacionOpciones: [
          'ÉS POSSIBLE perquè 8 + 5 = 13 i en regalar-li cromos en té més que al principi.',
          'ÉS IMPOSSIBLE perquè 8 + 5 són 14.',
          'ÉS IMPOSSIBLE perquè no caben 13 cromos en un àlbum.',
        ],
        explicacionExperta: '8 + 5 = 13, les dades i la magnitud són totalment coherents.',
      },
    ],
    gl: [
      {
        titulo: 'O Lapis Xigante de 2 Metros',
        textoCaso: 'Noticia do colexio: «Lucía gardou hoxe no seu estoxo escolar un lapis novo que mide 2 metros de longo».',
        referenciaReal: 'Un estoxo mide uns 20 cm.',
        justificacionOpciones: [
          'É IMPOSIBLE porque 2 metros son 200 cm, máis grande ca un pupitre e non cabe nun estoxo.',
          'É POSIBLE porque todos os lapis miden 2 metros.',
          'É IMPOSIBLE porque os estoxos non levan cremalleira.',
        ],
        explicacionExperta: '2 m = 200 cm (máis alto ca unha persoa adulta!). Un lapis real mide uns 15-18 cm.',
      },
      {
        titulo: 'A Suma da Froitaría',
        textoCaso: 'Un alumno resolveu: «Tiña 9 amorodos e comín 3. Operación: 9 + 3 = 12. Quédanme 12 amorodos».',
        ladoIzqLabel: 'Amorodos iniciais (9)',
        ladoDerLabel: 'Resultado escrito (12)',
        justificacionOpciones: [
          'É IMPOSIBLE: se comes 3 amorodos debes ter MENOS de 9, non 12.',
          'É POSIBLE porque 9 + 3 sempre dá 12.',
          'É IMPOSIBLE porque os amorodos non se contan.',
        ],
        explicacionExperta: 'Ao comer amorodos a cantidade diminúe: 9 - 3 = 6 amorodos.',
      },
      {
        titulo: 'Os Cromos de Daniel',
        textoCaso: 'Daniel tiña 8 cromos e a súa tía regaloulle 5 máis polo seu aniversario. Agora ten 13 cromos no seu álbum.',
        ladoIzqLabel: '8 + 5',
        ladoDerLabel: 'Total álbum (13)',
        justificacionOpciones: [
          'É POSIBLE porque 8 + 5 = 13 e ao regalarlle cromos ten máis ca ao principio.',
          'É IMPOSIBLE porque 8 + 5 son 14.',
          'É IMPOSIBLE porque non caben 13 cromos nun álbum.',
        ],
        explicacionExperta: '8 + 5 = 13, os datos e a magnitude son totalmente coherentes.',
      },
    ],
  };

  const map: Record<string, DetectiveTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const c = bases[loc][(n - 1) % 3];
    const exp = loc === 'eu' ? ` · ${n}. espedientea` : loc === 'ca' ? ` · Expedient ${n}` : ` · Expediente ${n}`;
    map[`g1_det_${n}`] = {
      ...c,
      titulo: n <= 3 ? c.titulo : `${c.titulo}${exp}`,
    };
  }
  return map;
}

const FLASH_1: Record<NonDefaultLocale, Record<string, FlashTextPatch>> = {
  eu: {
    g1_flash_1: {
      titulo: '10eko Markoa: Lehen Argiak',
      objetivoCurricular: 'Subitizazioa 6 arte 10eko markoan.',
      items: [
        { consigna: 'Zenbat puntu ikusi dituzu 10eko markoan?', explicacion: 'Goiko errenkadan 3 puntu zeuden jarraian.' },
        { consigna: 'Zenbat puntu daude?', explicacion: '10eko markoaren errenkada oso batek beti ditu 5 puntu.' },
        { consigna: 'Zenbat puntu ikusi dituzu?', explicacion: 'Hutsune 1 falta zen 5eko errenkada betetzeko.' },
        { consigna: 'Zein zenbaki irudikatzen du?', explicacion: '5 goian eta 1 behean 6 dira.' },
        { consigna: 'Zenbat puntu ikusi dituzu?', explicacion: '2 puntu bakarrik hasieran.' },
      ],
    },
    g1_flash_2: {
      titulo: 'Dado Bikiak',
      objetivoCurricular: 'Dadoen konfigurazioen subitizazio azkarra.',
      items: [
        { consigna: 'Zenbat batzen dute dadoek?', explicacion: '2 eta 2, 4 dira.' },
        { consigna: 'Zenbat batzen dute dado hauek?', explicacion: '3 + 2 = 5.' },
        { consigna: 'Zenbat batzen dute?', explicacion: '4 eta 1 gehiago 5 dira.' },
        { consigna: 'Zein batuketa ikusi duzu?', explicacion: '5 + 2 = 7.' },
        { consigna: 'Zenbat batzen dute?', explicacion: '3ren bikoitza 6 da.' },
      ],
    },
    g1_flash_3: {
      titulo: '10eko Marko Osoa (7tik 10era)',
      objetivoCurricular: '5 eta 10 erreferenteak erabiliz subitizatzea.',
      items: [
        { consigna: 'Zenbat puntu ikusi dituzu?', explicacion: '5 goian eta 2 behean 7 dira.' },
        { consigna: 'Zenbat puntu daude?', explicacion: 'Hutsune 1 bakarrik falta da 10erako, beraz 9 daude.' },
        { consigna: 'Zenbat puntu ikusi dituzu?', explicacion: '2 falta dira 10erako: 8 dira.' },
        { consigna: 'Zenbat puntu daude?', explicacion: 'Marko osoa = 10.' },
        { consigna: 'Zenbat puntu ikusi dituzu?', explicacion: '5 eta 1 gehiago 6 dira.' },
      ],
    },
    g1_flash_4: {
      titulo: '10aren Lagunak',
      objetivoCurricular: '10aren osagarriak.',
      items: [
        { consigna: 'Zein zenbaki da 6aren laguna 10 egiteko?', explicacion: '6 + 4 = 10.' },
        { consigna: 'Osatu 10aren laguna:', explicacion: '7 + 3 = 10.' },
        { consigna: 'Nork laguntzen dio 2ari?', explicacion: '2 + 8 = 10.' },
        { consigna: 'Zer falta da 10erako?', explicacion: '9 + 1 = 10.' },
        { consigna: '5aren laguna:', explicacion: '5 + 5 = 10.' },
      ],
    },
    g1_flash_5: {
      titulo: 'Oinarri 10 Blokeak: Hamarrekoak eta Batekoak',
      objetivoCurricular: 'Hamarrekoen (barrak) eta batekoen (kuboak) irakurketa azkarra.',
      items: [
        { consigna: 'Zein zenbaki ikusi duzu blokeetan?', explicacion: 'Hamarreko 1 (10) + 4 bateko = 14.' },
        { consigna: 'Zein zenbaki ikusi duzu?', explicacion: '2 hamarreko (20) + 3 bateko = 23.' },
        { consigna: 'Zein zenbaki irudikatzen du?', explicacion: '10eko 3 barra eta kubo 1 = 31.' },
        { consigna: 'Zein zenbaki ikusi duzu?', explicacion: '2 hamarreko eta 5 bateko = 25.' },
        { consigna: 'Zein zenbaki ikusi duzu?', explicacion: '4 hamarreko oso = 40.' },
      ],
    },
    g1_flash_6: {
      titulo: 'Bikoitzak 20ra arte',
      objetivoCurricular: '1etik 10erako bikoitzak ulermenez ikastea.',
      items: [
        { consigna: 'Zein da 4aren bikoitza?', explicacion: '4 + 4 = 8.' },
        { consigna: 'Zein da 6aren bikoitza?', explicacion: '6 + 6 = 12.' },
        { consigna: 'Zein da 8aren bikoitza?', explicacion: '8 + 8 = 16.' },
        { consigna: 'Zein da 7aren bikoitza?', explicacion: '7 + 7 = 14.' },
        { consigna: 'Zein da 9aren bikoitza?', explicacion: '9 + 9 = 18.' },
      ],
    },
    g1_flash_7: {
      titulo: '10eko Marko Bikoitza (11tik 20ra)',
      objetivoCurricular: '11tik 20rako zenbakiak 10 + batekoak bezala osatzea.',
      items: [
        { consigna: 'Zenbat puntu ikusi dituzu guztira?', explicacion: '10 eta 2, 12 dira.' },
        { consigna: 'Zenbat puntu ikusi dituzu?', explicacion: '10 goian eta 5 behean = 15.' },
        { consigna: 'Zenbat puntu daude?', explicacion: '10 eta 8, 18 dira.' },
        { consigna: 'Zenbat puntu ikusi dituzu?', explicacion: '10 + 4 = 14.' },
        { consigna: 'Zenbat puntu daude?', explicacion: 'Puntu 1 bakarrik falta da 20ak osatzeko.' },
      ],
    },
    g1_flash_8: {
      titulo: 'Erdi Zehatzak 20ra arte',
      objetivoCurricular: 'Bikoitzaren eta erdiaren arteko alderantzizko erlazioa.',
      items: [
        { consigna: 'Zein da 10aren erdia?', expresionFlash: '10aren erdia', explicacion: '5 + 5 = 10.' },
        { consigna: 'Zein da 8aren erdia?', expresionFlash: '8aren erdia', explicacion: '4 + 4 = 8.' },
        { consigna: 'Zein da 12aren erdia?', expresionFlash: '12aren erdia', explicacion: '6 + 6 = 12.' },
        { consigna: 'Zein da 16aren erdia?', expresionFlash: '16aren erdia', explicacion: '8 + 8 = 16.' },
        { consigna: 'Zein da 20aren erdia?', expresionFlash: '20aren erdia', explicacion: '10 + 10 = 20.' },
      ],
    },
    g1_flash_9: {
      titulo: '100eko Laukia: Hamarrekoak',
      objetivoCurricular: '100eko taulan hamarrekoen estimazioa eta zenbaketa.',
      items: [
        { consigna: 'Zenbat lauki koloreztatuta ikusi dituzu?', explicacion: '10eko 2 errenkada oso 20 dira.' },
        { consigna: 'Zenbat lauki daude margotuta?', explicacion: '10eko 3 errenkada = 30.' },
        { consigna: 'Zenbat lauki ikusi dituzu?', explicacion: '100eko laukiaren erdi zehatza 50 da.' },
        { consigna: 'Zenbat lauki ikusi dituzu?', explicacion: '2 errenkada oso (20) eta errenkada erdi (5) = 25.' },
        { consigna: 'Zenbat lauki daude?', explicacion: '4 errenkada oso = 40.' },
      ],
    },
    g1_flash_10: {
      titulo: '20aren Lagunak eta 10eko Jauziak',
      objetivoCurricular: 'Zifra bateko edo biko zenbaki bati 10 batzea.',
      items: [
        { consigna: 'Kalkulatu azkar:', explicacion: 'Hamarrekoa bakarrik igotzen da 1: 34.' },
        { consigna: 'Kalkulatu azkar:', explicacion: '47 + 10 = 57.' },
        { consigna: 'Zenbat falta da 20rako?', explicacion: '15 + 5 = 20.' },
        { consigna: 'Kalkulatu azkar:', explicacion: 'Hamarreko bat jaisten dugu: 52.' },
        { consigna: 'Zenbat falta da 20rako?', explicacion: '2 + 8 = 10, beraz 12 + 8 = 20.' },
      ],
    },
    g1_flash_11: {
      titulo: 'Dadoak Katean (3 dado)',
      objetivoCurricular: 'Batugaiak elkartzea 10aren lagunak bilatuz.',
      items: [
        { consigna: 'Bilatu 10a eta batu:', explicacion: '6 + 4 = 10, eta 10 + 3 = 13.' },
        { consigna: 'Batu 3 dadoak:', explicacion: '5 + 5 = 10, gehi 2 = 12.' },
        { consigna: 'Batu 3 dadoak:', explicacion: '4 + 4 = 8, + 4 = 12.' },
        { consigna: 'Batu azkar:', explicacion: '6 + 4 = 10, gehi 5 = 15.' },
        { consigna: 'Batu azkar:', explicacion: '3 + 2 = 5, eta 5 + 5 = 10.' },
      ],
    },
    g1_flash_12: {
      titulo: 'Hurbileneko Hamarrekora Biribiltzea',
      objetivoCurricular: '100era arte hurbileneko hamarrekoaren estimazioa.',
      items: [
        { consigna: 'Zein hamarrekotik hurbilago dago 19?', explicacion: '1 bakarrik falta zaio 20ra iristeko.' },
        { consigna: 'Zein hamarreko dago 31tik hurbilago?', explicacion: 'Pauso 1era dago 30etik.' },
        { consigna: 'Estimatu batuketa:', explicacion: '19 ≈ 20 eta 11 ≈ 10 → 20 + 10 = 30.' },
        { consigna: 'Zein hamarrekotik hurbilago dago 48?', explicacion: '48 oso gertu dago 50etik.' },
        { consigna: 'Estimatu batuketa:', explicacion: '30 + 20 = 50.' },
      ],
    },
  },
  ca: {
    g1_flash_1: {
      titulo: 'Marc del 10: Primeres Llums',
      objetivoCurricular: 'Subitització fins a 6 en marc de 10.',
      items: [
        { consigna: 'Quants punts has vist al marc del 10?', explicacion: 'Hi havia 3 punts seguits a la fila superior.' },
        { consigna: 'Quants punts hi ha?', explicacion: 'Una fila sencera del marc del 10 sempre en té 5.' },
        { consigna: 'Quants punts has vist?', explicacion: 'Faltava 1 espai per omplir la fila de 5.' },
        { consigna: 'Quin nombre representa?', explicacion: '5 a dalt i 1 a baix són 6.' },
        { consigna: 'Quants punts has vist?', explicacion: 'Només 2 punts a l’inici.' },
      ],
    },
    g1_flash_2: {
      titulo: 'Daus Bessons',
      objetivoCurricular: 'Subitització ràpida de configuracions de daus.',
      items: [
        { consigna: 'Quant sumen els daus?', explicacion: '2 i 2 són 4.' },
        { consigna: 'Quant sumen aquests daus?', explicacion: '3 + 2 = 5.' },
        { consigna: 'Quant sumen?', explicacion: '4 i 1 més són 5.' },
        { consigna: 'Quina suma has vist?', explicacion: '5 + 2 = 7.' },
        { consigna: 'Quant sumen?', explicacion: 'El doble de 3 és 6.' },
      ],
    },
    g1_flash_3: {
      titulo: 'Marc del 10 Complet (7 al 10)',
      objetivoCurricular: 'Subitització fent servir el referent del 5 i del 10.',
      items: [
        { consigna: 'Quants punts has vist?', explicacion: '5 a dalt i 2 a baix són 7.' },
        { consigna: 'Quants punts hi ha?', explicacion: 'Només falta 1 espai per al 10, així que n’hi ha 9.' },
        { consigna: 'Quants punts has vist?', explicacion: 'En falten 2 per a 10: són 8.' },
        { consigna: 'Quants punts hi ha?', explicacion: 'Marc complet = 10.' },
        { consigna: 'Quants punts has vist?', explicacion: '5 i 1 més són 6.' },
      ],
    },
    g1_flash_4: {
      titulo: 'Amics del 10',
      objetivoCurricular: 'Complements del 10.',
      items: [
        { consigna: 'Quin nombre és amic del 6 per fer 10?', explicacion: '6 + 4 = 10.' },
        { consigna: 'Completa l’amic del 10:', explicacion: '7 + 3 = 10.' },
        { consigna: 'Qui acompanya el 2?', explicacion: '2 + 8 = 10.' },
        { consigna: 'Què falta per a 10?', explicacion: '9 + 1 = 10.' },
        { consigna: 'Amic del 5:', explicacion: '5 + 5 = 10.' },
      ],
    },
    g1_flash_5: {
      titulo: 'Blocs Base 10: Desenes i Unitats',
      objetivoCurricular: 'Lectura ràpida de desenes (barres) i unitats (cubs).',
      items: [
        { consigna: 'Quin nombre has vist en blocs?', explicacion: '1 desena (10) + 4 unitats = 14.' },
        { consigna: 'Quin nombre has vist?', explicacion: '2 desenes (20) + 3 unitats = 23.' },
        { consigna: 'Quin nombre representa?', explicacion: '3 barres de 10 i 1 cub = 31.' },
        { consigna: 'Quin nombre has vist?', explicacion: '2 desenes i 5 unitats = 25.' },
        { consigna: 'Quin nombre has vist?', explicacion: '4 desenes completes = 40.' },
      ],
    },
    g1_flash_6: {
      titulo: 'Dobles fins al 20',
      objetivoCurricular: 'Memorització comprensiva de dobles de l’1 al 10.',
      items: [
        { consigna: 'Quin és el doble de 4?', explicacion: '4 + 4 = 8.' },
        { consigna: 'Quin és el doble de 6?', explicacion: '6 + 6 = 12.' },
        { consigna: 'Quin és el doble de 8?', explicacion: '8 + 8 = 16.' },
        { consigna: 'Quin és el doble de 7?', explicacion: '7 + 7 = 14.' },
        { consigna: 'Quin és el doble de 9?', explicacion: '9 + 9 = 18.' },
      ],
    },
    g1_flash_7: {
      titulo: 'Doble Marc del 10 (11 al 20)',
      objetivoCurricular: 'Compondre nombres de l’11 al 20 com 10 + unitats.',
      items: [
        { consigna: 'Quants punts has vist en total?', explicacion: '10 i 2 són 12.' },
        { consigna: 'Quants punts has vist?', explicacion: '10 a dalt i 5 a baix = 15.' },
        { consigna: 'Quants punts hi ha?', explicacion: '10 i 8 són 18.' },
        { consigna: 'Quants punts has vist?', explicacion: '10 + 4 = 14.' },
        { consigna: 'Quants punts hi ha?', explicacion: 'Només falta 1 punt per completar els 20.' },
      ],
    },
    g1_flash_8: {
      titulo: 'Meitats Exactes fins al 20',
      objetivoCurricular: 'Relació inversa entre doble i meitat.',
      items: [
        { consigna: 'Quina és la meitat de 10?', expresionFlash: 'Meitat de 10', explicacion: '5 + 5 = 10.' },
        { consigna: 'Quina és la meitat de 8?', expresionFlash: 'Meitat de 8', explicacion: '4 + 4 = 8.' },
        { consigna: 'Quina és la meitat de 12?', expresionFlash: 'Meitat de 12', explicacion: '6 + 6 = 12.' },
        { consigna: 'Quina és la meitat de 16?', expresionFlash: 'Meitat de 16', explicacion: '8 + 8 = 16.' },
        { consigna: 'Quina és la meitat de 20?', expresionFlash: 'Meitat de 20', explicacion: '10 + 10 = 20.' },
      ],
    },
    g1_flash_9: {
      titulo: 'Graella del 100: Desenes',
      objetivoCurricular: 'Estimació i recompte de desenes a la taula del 100.',
      items: [
        { consigna: 'Quantes caselles acolorides has vist?', explicacion: '2 files senceres de 10 són 20.' },
        { consigna: 'Quantes caselles hi ha pintades?', explicacion: '3 files de 10 = 30.' },
        { consigna: 'Quantes caselles has vist?', explicacion: 'La meitat exacta de la graella de 100 és 50.' },
        { consigna: 'Quantes caselles has vist?', explicacion: '2 files completes (20) i mitja fila (5) = 25.' },
        { consigna: 'Quantes caselles hi ha?', explicacion: '4 files completes = 40.' },
      ],
    },
    g1_flash_10: {
      titulo: 'Amics del 20 i Salts de 10',
      objetivoCurricular: 'Sumar 10 a un nombre d’una o dues xifres.',
      items: [
        { consigna: 'Calcula ràpid:', explicacion: 'Només augmenta 1 la desena: 34.' },
        { consigna: 'Calcula ràpid:', explicacion: '47 + 10 = 57.' },
        { consigna: 'Quant falta per a 20?', explicacion: '15 + 5 = 20.' },
        { consigna: 'Calcula ràpid:', explicacion: 'Baixem una desena: 52.' },
        { consigna: 'Quant falta per a 20?', explicacion: '2 + 8 = 10, així que 12 + 8 = 20.' },
      ],
    },
    g1_flash_11: {
      titulo: 'Daus en Cadena (3 daus)',
      objetivoCurricular: 'Agrupar sumands buscant amics del 10.',
      items: [
        { consigna: 'Busca el 10 i suma:', explicacion: '6 + 4 = 10, i 10 + 3 = 13.' },
        { consigna: 'Suma els 3 daus:', explicacion: '5 + 5 = 10, més 2 = 12.' },
        { consigna: 'Suma els 3 daus:', explicacion: '4 + 4 = 8, + 4 = 12.' },
        { consigna: 'Suma ràpid:', explicacion: '6 + 4 = 10, més 5 = 15.' },
        { consigna: 'Suma ràpid:', explicacion: '3 + 2 = 5, i 5 + 5 = 10.' },
      ],
    },
    g1_flash_12: {
      titulo: 'Arrodoniment a la Desena Propera',
      objetivoCurricular: 'Estimació de la desena més propera fins a 100.',
      items: [
        { consigna: 'De quina desena és més a prop el 19?', explicacion: 'Només li falta 1 per arribar a 20.' },
        { consigna: 'Quina desena és més a prop del 31?', explicacion: 'És a 1 pas de 30.' },
        { consigna: 'Estima la suma:', explicacion: '19 ≈ 20 i 11 ≈ 10 → 20 + 10 = 30.' },
        { consigna: 'De quina desena és més a prop el 48?', explicacion: 'El 48 és molt a prop del 50.' },
        { consigna: 'Estima la suma:', explicacion: '30 + 20 = 50.' },
      ],
    },
  },
  gl: {
    g1_flash_1: {
      titulo: 'Marco do 10: Primeiras Luces',
      objetivoCurricular: 'Subitización ata 6 en marco de 10.',
      items: [
        { consigna: 'Cantos puntos viches no marco do 10?', explicacion: 'Había 3 puntos seguidos na fila superior.' },
        { consigna: 'Cantos puntos hai?', explicacion: 'Unha fila enteira do marco do 10 sempre ten 5.' },
        { consigna: 'Cantos puntos viches?', explicacion: 'Faltaba 1 oco para encher a fila de 5.' },
        { consigna: 'Que número representa?', explicacion: '5 arriba e 1 abaixo son 6.' },
        { consigna: 'Cantos puntos viches?', explicacion: 'Só 2 puntos ao inicio.' },
      ],
    },
    g1_flash_2: {
      titulo: 'Dados Xemelgos',
      objetivoCurricular: 'Subitización rápida de configuracións de dados.',
      items: [
        { consigna: 'Canto suman os dados?', explicacion: '2 e 2 son 4.' },
        { consigna: 'Canto suman estes dados?', explicacion: '3 + 2 = 5.' },
        { consigna: 'Canto suman?', explicacion: '4 e 1 máis son 5.' },
        { consigna: 'Que suma viches?', explicacion: '5 + 2 = 7.' },
        { consigna: 'Canto suman?', explicacion: 'O dobre de 3 é 6.' },
      ],
    },
    g1_flash_3: {
      titulo: 'Marco do 10 Completo (7 ao 10)',
      objetivoCurricular: 'Subitización usando o referente do 5 e do 10.',
      items: [
        { consigna: 'Cantos puntos viches?', explicacion: '5 arriba e 2 abaixo son 7.' },
        { consigna: 'Cantos puntos hai?', explicacion: 'Só falta 1 oco para o 10, así que hai 9.' },
        { consigna: 'Cantos puntos viches?', explicacion: 'Faltan 2 para 10: son 8.' },
        { consigna: 'Cantos puntos hai?', explicacion: 'Marco completo = 10.' },
        { consigna: 'Cantos puntos viches?', explicacion: '5 e 1 máis son 6.' },
      ],
    },
    g1_flash_4: {
      titulo: 'Amigos do 10',
      objetivoCurricular: 'Complementos do 10.',
      items: [
        { consigna: 'Que número é amigo do 6 para facer 10?', explicacion: '6 + 4 = 10.' },
        { consigna: 'Completa o amigo do 10:', explicacion: '7 + 3 = 10.' },
        { consigna: 'Quen acompaña o 2?', explicacion: '2 + 8 = 10.' },
        { consigna: 'Que falta para 10?', explicacion: '9 + 1 = 10.' },
        { consigna: 'Amigo do 5:', explicacion: '5 + 5 = 10.' },
      ],
    },
    g1_flash_5: {
      titulo: 'Bloques Base 10: Decenas e Unidades',
      objetivoCurricular: 'Lectura rápida de decenas (barras) e unidades (cubos).',
      items: [
        { consigna: 'Que número viches en bloques?', explicacion: '1 decena (10) + 4 unidades = 14.' },
        { consigna: 'Que número viches?', explicacion: '2 decenas (20) + 3 unidades = 23.' },
        { consigna: 'Que número representa?', explicacion: '3 barras de 10 e 1 cubo = 31.' },
        { consigna: 'Que número viches?', explicacion: '2 decenas e 5 unidades = 25.' },
        { consigna: 'Que número viches?', explicacion: '4 decenas completas = 40.' },
      ],
    },
    g1_flash_6: {
      titulo: 'Dobres ata o 20',
      objetivoCurricular: 'Memorización comprensiva de dobres do 1 ao 10.',
      items: [
        { consigna: 'Cal é o dobre de 4?', explicacion: '4 + 4 = 8.' },
        { consigna: 'Cal é o dobre de 6?', explicacion: '6 + 6 = 12.' },
        { consigna: 'Cal é o dobre de 8?', explicacion: '8 + 8 = 16.' },
        { consigna: 'Cal é o dobre de 7?', explicacion: '7 + 7 = 14.' },
        { consigna: 'Cal é o dobre de 9?', explicacion: '9 + 9 = 18.' },
      ],
    },
    g1_flash_7: {
      titulo: 'Dobre Marco do 10 (11 ao 20)',
      objetivoCurricular: 'Compoñer números do 11 ao 20 como 10 + unidades.',
      items: [
        { consigna: 'Cantos puntos viches en total?', explicacion: '10 e 2 son 12.' },
        { consigna: 'Cantos puntos viches?', explicacion: '10 arriba e 5 abaixo = 15.' },
        { consigna: 'Cantos puntos hai?', explicacion: '10 e 8 son 18.' },
        { consigna: 'Cantos puntos viches?', explicacion: '10 + 4 = 14.' },
        { consigna: 'Cantos puntos hai?', explicacion: 'Só falta 1 punto para completar os 20.' },
      ],
    },
    g1_flash_8: {
      titulo: 'Metades Exactas ata o 20',
      objetivoCurricular: 'Relación inversa entre dobre e metade.',
      items: [
        { consigna: 'Cal é a metade de 10?', expresionFlash: 'Metade de 10', explicacion: '5 + 5 = 10.' },
        { consigna: 'Cal é a metade de 8?', expresionFlash: 'Metade de 8', explicacion: '4 + 4 = 8.' },
        { consigna: 'Cal é a metade de 12?', expresionFlash: 'Metade de 12', explicacion: '6 + 6 = 12.' },
        { consigna: 'Cal é a metade de 16?', expresionFlash: 'Metade de 16', explicacion: '8 + 8 = 16.' },
        { consigna: 'Cal é a metade de 20?', expresionFlash: 'Metade de 20', explicacion: '10 + 10 = 20.' },
      ],
    },
    g1_flash_9: {
      titulo: 'Cuadrícula do 100: Decenas',
      objetivoCurricular: 'Estimación e conteo de decenas na táboa do 100.',
      items: [
        { consigna: 'Cantas casas coloreadas viches?', explicacion: '2 filas enteiras de 10 son 20.' },
        { consigna: 'Cantas casas hai pintadas?', explicacion: '3 filas de 10 = 30.' },
        { consigna: 'Cantas casas viches?', explicacion: 'A metade exacta da cuadrícula de 100 é 50.' },
        { consigna: 'Cantas casas viches?', explicacion: '2 filas completas (20) e media fila (5) = 25.' },
        { consigna: 'Cantas casas hai?', explicacion: '4 filas completas = 40.' },
      ],
    },
    g1_flash_10: {
      titulo: 'Amigos do 20 e Saltos de 10',
      objetivoCurricular: 'Sumar 10 a un número dunha ou dúas cifras.',
      items: [
        { consigna: 'Calcula rápido:', explicacion: 'Só aumenta 1 a decena: 34.' },
        { consigna: 'Calcula rápido:', explicacion: '47 + 10 = 57.' },
        { consigna: 'Canto falta para 20?', explicacion: '15 + 5 = 20.' },
        { consigna: 'Calcula rápido:', explicacion: 'Baixamos unha decena: 52.' },
        { consigna: 'Canto falta para 20?', explicacion: '2 + 8 = 10, así que 12 + 8 = 20.' },
      ],
    },
    g1_flash_11: {
      titulo: 'Dados en Cadea (3 dados)',
      objetivoCurricular: 'Agrupar sumandos buscando amigos do 10.',
      items: [
        { consigna: 'Busca o 10 e suma:', explicacion: '6 + 4 = 10, e 10 + 3 = 13.' },
        { consigna: 'Suma os 3 dados:', explicacion: '5 + 5 = 10, máis 2 = 12.' },
        { consigna: 'Suma os 3 dados:', explicacion: '4 + 4 = 8, + 4 = 12.' },
        { consigna: 'Suma rápido:', explicacion: '6 + 4 = 10, máis 5 = 15.' },
        { consigna: 'Suma rápido:', explicacion: '3 + 2 = 5, e 5 + 5 = 10.' },
      ],
    },
    g1_flash_12: {
      titulo: 'Redondeo á Decena Próxima',
      objetivoCurricular: 'Estimación da decena máis próxima ata 100.',
      items: [
        { consigna: 'De que decena está máis preto o 19?', explicacion: 'Só lle falta 1 para chegar a 20.' },
        { consigna: 'Que decena está máis preto do 31?', explicacion: 'Está a 1 paso de 30.' },
        { consigna: 'Estima a suma:', explicacion: '19 ≈ 20 e 11 ≈ 10 → 20 + 10 = 30.' },
        { consigna: 'De que decena está máis preto o 48?', explicacion: 'O 48 está moi preto do 50.' },
        { consigna: 'Estima a suma:', explicacion: '30 + 20 = 50.' },
      ],
    },
  },
};

export const GRADE_1_I18N: GradeMultiLocalePatch = {
  eu: {
    salon: {
      g1_salon_1: {
        titulo: 'Itxi 9aren Kutxa',
        subtitulo: 'Itxi 1etik 9ra 2 dadorekin',
        objetivoCurricular: '1etik 9rako zenbakien deskonposizioa eta oinarrizko eragiketak.',
        reglaCopiloto: 'Modelizatzaileak paperean idazten ditu aukera posibleak (+, −, ×, ÷ edo dado solteak) fitxak itxi aurretik.',
      },
      g1_salon_2: {
        titulo: 'Bikoitiak eta Bakoitiak Portuan',
        subtitulo: '20ra arteko zenbakien sailkapena',
        objetivoCurricular: 'Zenbaki bikoitiak eta bakoitiak identifikatzea bikoteak eginez.',
        reglaCopiloto: 'Egiaztatu paperean bikoteen marrazkiekin bat soberan geratzen den (bakoitia) edo bat ere ez (bikoitia).',
        contenedores: [
          { etiqueta: 'Zenbaki Bikoitiak', descripcion: 'Bikote zehatzetan bana daitezke' },
          { etiqueta: 'Zenbaki Bakoitiak', descripcion: 'Beti geratzen da 1 solte' },
        ],
      },
      g1_salon_3: {
        titulo: 'Itsasargiko Etxea (Tangrama)',
        subtitulo: 'Irudi lauen eraikuntza gidekin',
        objetivoCurricular: 'Hirukiak, karratuak eta erronboideak ezagutzea osaketaren bidez.',
        reglaCopiloto: 'Irakurleak irudi bakoitzaren izena eta kolorea esaten ditu kokatu aurretik.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.casa,
      },
      g1_salon_4: {
        titulo: '20rantz (Kartak)',
        subtitulo: 'Kalkulu metatua 20tik pasatu gabe',
        objetivoCurricular: 'Buruzko batuketa eta kenketa lehen hogeikoan.',
        reglaCopiloto: 'Zenbatu elkarrekin ozen edo paperezko zenbaki-zuzenarekin karta bota aurretik.',
      },
      g1_salon_5: {
        titulo: 'Itsasoko Sudoku 4×4',
        subtitulo: 'Logika 1etik 4rako zenbakiekin',
        objetivoCurricular: 'Arrazoibide logikoa eta errenkada zein zutabeen behaketa.',
        reglaCopiloto: 'Marratu zuen orrian errenkadan dauden zenbakiak.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.s4_a,
      },
      g1_salon_6: {
        titulo: 'Ordenatu Flota 50era arte',
        subtitulo: 'Zenbaki-zuzena txikienetik handienera',
        objetivoCurricular: '50era arteko zenbaki arrunten konparazioa eta ordenazioa.',
        reglaCopiloto: 'Begiratu lehenengo hamarrekoen zifrari.',
      },
      g1_salon_7: {
        titulo: 'Itxi Kutxa: 1–9 Estrategia',
        subtitulo: 'Manipulatu 2 dado 1etik 9ra ixteko',
        objetivoCurricular: '+, −, ×, ÷ edo dado solteen erabilera malgua 1etik 9ra.',
        reglaCopiloto: 'Saiatu lehenengo fitxa handienak ixten.',
      },
      g1_salon_8: {
        titulo: 'Oculux Belaontzia',
        subtitulo: 'Geomosaikoa biraketa gidatuekin',
        objetivoCurricular: 'Orientazio espaziala eta urratsez urratseko bira bisualak.',
        reglaCopiloto: 'Biratu piezak elkarrekin erpinak bat etorri arte.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.barco,
      },
      g1_salon_9: {
        titulo: '50erantz (Kartak)',
        subtitulo: 'Batu hamarreko osoak +10 eta -10ekin',
        objetivoCurricular: '+10 eta -10 kalkulua batekoak mantenduz.',
        reglaCopiloto: 'Egiaztatzaileak ziurtatzen du ez dela 50 gainditzen.',
      },
      g1_salon_10: {
        titulo: 'Sailkatu Formak',
        subtitulo: 'Alde zuzenak eta lerro kurbatuak',
        objetivoCurricular: 'Oinarrizko poligonoak eta gorputz kurbatuak bereiztea.',
        reglaCopiloto: 'Zenbatu erpinak ozen irudia askatu aurretik.',
        contenedores: [
          { etiqueta: 'Alde Zuzenak (3 edo 4)', descripcion: 'Hirukiak eta laukiak' },
          { etiqueta: 'Kurbekin', descripcion: 'Zirkuluak eta obaloak' },
        ],
        elementos: ['Hirukia (3 alde)', 'Zirkulua', 'Karratua (4 alde)', 'Obaloa', 'Laukizuzena (4 alde)', 'Zirkuluerdia'],
      },
      g1_salon_11: {
        titulo: '15eko Karratu Magikoa',
        subtitulo: 'Batu 15 errenkada eta zutabeetan',
        objetivoCurricular: '15era arteko hiru batugairen batuketak.',
        reglaCopiloto: 'Batu lehenengo bi zenbaki eta bilatu zenbat falta den 15erako.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm3_15,
      },
      g1_salon_12: {
        titulo: 'Estropada Handia 99ra arte',
        subtitulo: 'Ordenatu bi zifrako zenbakiak 99ra arte',
        objetivoCurricular: '0tik 99rako zenbaki-seriearen domeinua.',
        reglaCopiloto: 'Konparatu hamarrekoak eta gero batekoak.',
      },
    },
    flash: FLASH_1.eu,
    ideal: buildIdeal1('eu'),
    oido: buildOido1('eu'),
    maestro: pickMaestroGrade1('eu'),
    detective: buildDetective1('eu'),
  },
  ca: {
    salon: {
      g1_salon_1: {
        titulo: 'Tanca la Caixa del 9',
        subtitulo: 'Tanca de l’1 al 9 amb 2 daus',
        objetivoCurricular: 'Descomposició i operacions bàsiques de l’1 al 9.',
        reglaCopiloto: 'El Modelitzador anota al paper les jugades possibles (+, −, ×, ÷ o daus sols) abans de tancar fitxes.',
      },
      g1_salon_2: {
        titulo: 'Parells i Senars al Port',
        subtitulo: 'Classificació de nombres fins al 20',
        objetivoCurricular: 'Identificar nombres parells i senars fent parelles.',
        reglaCopiloto: 'Comproveu amb dibuixos de parelles al paper si en sobra un (senar) o no en sobra cap (parell).',
        contenedores: [
          { etiqueta: 'Nombres Parells', descripcion: 'Es poden repartir en parelles exactes' },
          { etiqueta: 'Nombres Senars', descripcion: 'Sempre en queda 1 sol' },
        ],
      },
      g1_salon_3: {
        titulo: 'La Casa del Far (Tangram)',
        subtitulo: 'Construcció de figures planes amb guies',
        objetivoCurricular: 'Reconèixer triangles, quadrats i romboides mitjançant composició.',
        reglaCopiloto: 'El Lector anomena cada figura i el seu color abans de col·locar-la.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.casa,
      },
      g1_salon_4: {
        titulo: 'Rumb al 20 (Cartes)',
        subtitulo: 'Càlcul acumulat sense passar de 20',
        objetivoCurricular: 'Suma i resta mental en la primera vintena.',
        reglaCopiloto: 'Compteu junts en veu alta o amb la recta numèrica de paper abans de llançar carta.',
      },
      g1_salon_5: {
        titulo: 'Sudoku Marí 4×4',
        subtitulo: 'Lògica amb els nombres de l’1 al 4',
        objetivoCurricular: 'Raonament lògic i observació de files i columnes.',
        reglaCopiloto: 'Ratlleu al vostre full els nombres que ja són a la fila.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.s4_a,
      },
      g1_salon_6: {
        titulo: 'Ordena la Flota fins al 50',
        subtitulo: 'Recta numèrica de menor a major',
        objetivoCurricular: 'Comparació i ordenació de nombres naturals fins a 50.',
        reglaCopiloto: 'Fixeu-vos primer en la xifra de les desenes.',
      },
      g1_salon_7: {
        titulo: 'Tanca la Caixa: Estratègia 1–9',
        subtitulo: 'Manipula 2 daus per tancar de l’1 al 9',
        objetivoCurricular: 'Ús flexible de +, −, ×, ÷ o daus sols de l’1 al 9.',
        reglaCopiloto: 'Intenteu tancar primer les fitxes més grans.',
      },
      g1_salon_8: {
        titulo: 'Veler de Navegació',
        subtitulo: 'Geomosaic amb rotacions guiades',
        objetivoCurricular: 'Orientació espacial i girs visuals pas a pas.',
        reglaCopiloto: 'Gireu junts les peces fins que coincideixin els vèrtexs.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.barco,
      },
      g1_salon_9: {
        titulo: 'Rumb al 50 (Cartes)',
        subtitulo: 'Suma desenes completes amb +10 i -10',
        objetivoCurricular: 'Càlcul de +10 i -10 mantenint les unitats.',
        reglaCopiloto: 'El Verificador comprova que no se superi el 50.',
      },
      g1_salon_10: {
        titulo: 'Classifica les Formes',
        subtitulo: 'Costats rectes enfront de línies corbes',
        objetivoCurricular: 'Diferenciació de polígons bàsics i cossos corbs.',
        reglaCopiloto: 'Compteu els vèrtexs en veu alta abans de deixar anar la figura.',
        contenedores: [
          { etiqueta: 'Costats Rectes (3 o 4)', descripcion: 'Triangles i quadrilàters' },
          { etiqueta: 'Amb Corbes', descripcion: 'Cercles i òvals' },
        ],
        elementos: ['Triangle (3 costats)', 'Cercle', 'Quadrat (4 costats)', 'Òval', 'Rectangle (4 costats)', 'Semicercle'],
      },
      g1_salon_11: {
        titulo: 'Quadrat Màgic del 15',
        subtitulo: 'Suma 15 en files i columnes',
        objetivoCurricular: 'Sumes de tres sumands fins a 15.',
        reglaCopiloto: 'Sumeu primer dos nombres i busqueu quant falta fins a 15.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm3_15,
      },
      g1_salon_12: {
        titulo: 'Gran Regata fins al 99',
        subtitulo: 'Ordena nombres de dues xifres fins al 99',
        objetivoCurricular: 'Domini de la sèrie numèrica del 0 al 99.',
        reglaCopiloto: 'Compareu les desenes i després les unitats.',
      },
    },
    flash: FLASH_1.ca,
    ideal: buildIdeal1('ca'),
    oido: buildOido1('ca'),
    maestro: pickMaestroGrade1('ca'),
    detective: buildDetective1('ca'),
  },
  gl: {
    salon: {
      g1_salon_1: {
        titulo: 'Pecha a Caixa do 9',
        subtitulo: 'Pecha do 1 ao 9 con 2 dados',
        objetivoCurricular: 'Descomposición e operacións básicas do 1 ao 9.',
        reglaCopiloto: 'O Modelizador anota en papel as xogadas posibles (+, −, ×, ÷ ou dados soltos) antes de pechar fichas.',
      },
      g1_salon_2: {
        titulo: 'Pares e Impares no Porto',
        subtitulo: 'Clasificación de números ata o 20',
        objetivoCurricular: 'Identificar números pares e impares facendo parellas.',
        reglaCopiloto: 'Comprobade con debuxos de parellas no papel se sobra un (impar) ou non sobra ningún (par).',
        contenedores: [
          { etiqueta: 'Números Pares', descripcion: 'Pódense repartir en parellas exactas' },
          { etiqueta: 'Números Impares', descripcion: 'Sempre queda 1 solto' },
        ],
      },
      g1_salon_3: {
        titulo: 'A Casa do Faro (Tangram)',
        subtitulo: 'Construción de figuras planas con guías',
        objetivoCurricular: 'Recoñecer triángulos, cadrados e romboides mediante composición.',
        reglaCopiloto: 'O Lector nomea cada figura e a súa cor antes de colocala.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.casa,
      },
      g1_salon_4: {
        titulo: 'Rumbo ao 20 (Cartas)',
        subtitulo: 'Cálculo acumulado sen pasarse de 20',
        objetivoCurricular: 'Suma e resta mental na primeira vintena.',
        reglaCopiloto: 'Contade xuntos en voz alta ou coa recta numérica de papel antes de botar carta.',
      },
      g1_salon_5: {
        titulo: 'Sudoku Mariño 4×4',
        subtitulo: 'Lóxica cos números do 1 ao 4',
        objetivoCurricular: 'Razoamento lóxico e observación de filas e columnas.',
        reglaCopiloto: 'Riscade na vosa folla os números que xa están na fila.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.s4_a,
      },
      g1_salon_6: {
        titulo: 'Ordena a Frota ata o 50',
        subtitulo: 'Recta numérica de menor a maior',
        objetivoCurricular: 'Comparación e ordenación de números naturais ata 50.',
        reglaCopiloto: 'Fixádevos primeiro na cifra das decenas.',
      },
      g1_salon_7: {
        titulo: 'Pecha a Caixa: Estratexia 1–9',
        subtitulo: 'Manipula 2 dados para pechar do 1 ao 9',
        objetivoCurricular: 'Uso flexible de +, −, ×, ÷ ou dados soltos do 1 ao 9.',
        reglaCopiloto: 'Tentade pechar primeiro as fichas máis grandes.',
      },
      g1_salon_8: {
        titulo: 'Veleiro de Navegación',
        subtitulo: 'Xeomosaico con rotacións guiadas',
        objetivoCurricular: 'Orientación espacial e xiros visuais paso a paso.',
        reglaCopiloto: 'Xirade xuntos as pezas ata que coincidan os vértices.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.barco,
      },
      g1_salon_9: {
        titulo: 'Rumbo ao 50 (Cartas)',
        subtitulo: 'Suma decenas completas con +10 e -10',
        objetivoCurricular: 'Cálculo de +10 e -10 mantendo as unidades.',
        reglaCopiloto: 'O Verificador comproba que non se supere o 50.',
      },
      g1_salon_10: {
        titulo: 'Clasifica as Formas',
        subtitulo: 'Lados rectos fronte a liñas curvas',
        objetivoCurricular: 'Diferenciación de polígonos básicos e corpos curvos.',
        reglaCopiloto: 'Contade os vértices en voz alta antes de soltar a figura.',
        contenedores: [
          { etiqueta: 'Lados Rectos (3 ou 4)', descripcion: 'Triángulos e cuadriláteros' },
          { etiqueta: 'Con Curvas', descripcion: 'Círculos e óvalos' },
        ],
        elementos: ['Triángulo (3 lados)', 'Círculo', 'Cadrado (4 lados)', 'Óvalo', 'Rectángulo (4 lados)', 'Semicírculo'],
      },
      g1_salon_11: {
        titulo: 'Cadrado Máxico do 15',
        subtitulo: 'Suma 15 en filas e columnas',
        objetivoCurricular: 'Sumas de tres sumandos ata 15.',
        reglaCopiloto: 'Sumade primeiro dous números e buscade canto falta ata 15.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm3_15,
      },
      g1_salon_12: {
        titulo: 'Gran Regata ata o 99',
        subtitulo: 'Ordena números de dúas cifras ata o 99',
        objetivoCurricular: 'Dominio da serie numérica do 0 ao 99.',
        reglaCopiloto: 'Comparade as decenas e despois as unidades.',
      },
    },
    flash: FLASH_1.gl,
    ideal: buildIdeal1('gl'),
    oido: buildOido1('gl'),
    maestro: pickMaestroGrade1('gl'),
    detective: buildDetective1('gl'),
  },
};
