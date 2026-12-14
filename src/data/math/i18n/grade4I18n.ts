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
  type SalonTextPatch,
} from './applyCurriculumI18n';
import { buildStaticIdealMissions } from '../idealThemes';
import { MAESTRO_I18N_4_6 } from './maestroI18n_4_6';

function pickMaestroGrade4(loc: NonDefaultLocale) {
  const out: Record<string, (typeof MAESTRO_I18N_4_6)['eu'][string]> = {};
  for (let i = 1; i <= 12; i += 1) {
    const id = `g4_maestro_${i}`;
    if (MAESTRO_I18N_4_6[loc]?.[id]) out[id] = MAESTRO_I18N_4_6[loc][id];
  }
  return out;
}

function buildFlash4(loc: NonDefaultLocale): Record<string, FlashTextPatch> {
  const out: Record<string, FlashTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const isSub = n % 2 === 1;
    const cent = 15 + n * 5;
    const dub = 125 + n * 10;
    const dubRes = 250 + n * 20;
    const compA = 25 + (n % 5) * 10;
    const compB = 75 - (n % 5) * 10;

    if (loc === 'eu') {
      out[`g4_flash_${n}`] = {
        titulo: isSub ? `Oinarri 10 eta % Subitizazioa · ${n}. Flasha` : `Buruzko Kalkulua eta Biribiltzea · ${n}. Flasha`,
        objetivoCurricular: '100eko laukiak ehunen gisa azkar irakurtzea, bikoitzak/erdiak eta estimazioa.',
        items: [
          {
            consigna: '100eko laukian, zer zenbaki hamartar ikusi duzu?',
            explicacion: `100etik ${cent} ehunen honela idazten dira: 0,${cent}.`,
          },
          {
            consigna: 'Kalkulatu bikoitza azkar:',
            expresionFlash: `${dub} zenbakiaren bikoitza`,
            explicacion: `125en bikoitza 250 da, gehi ${n * 10} zenbakiaren bikoitza = ${dubRes}.`,
          },
          {
            consigna: 'Osagarri hamartarra 1 osora iristeko:',
            explicacion: `100en lagunak bezala: ${compA} + ${compB} = 100 ehunen (1,00).`,
          },
          {
            consigna: 'Estimatu erakutsitako balioa:',
            explicacion: '3 plaka (300) + 4 barra (40) + 8 kubo = 348.',
          },
          {
            consigna: 'Estimatu biderkadura:',
            explicacion: '298 zenbakia 300era hurbiltzen da → 300 × 4 = 1.200.',
          },
        ],
      };
    } else if (loc === 'ca') {
      out[`g4_flash_${n}`] = {
        titulo: isSub ? `Subitització Base 10 i % · Flaix ${n}` : `Càlcul Mental i Arrodoniment · Flaix ${n}`,
        objetivoCurricular: 'Lectura ràpida de graelles com a centèsimes, dobles/meitats i estimació.',
        items: [
          {
            consigna: 'En una graella de 100, quin decimal has vist?',
            explicacion: `${cent} centèsimes de 100 s’escriuen com a 0,${cent}.`,
          },
          {
            consigna: 'Calcula el doble ràpid:',
            expresionFlash: `Doble de ${dub}`,
            explicacion: `El doble de 125 és 250, més el doble de ${n * 10} = ${dubRes}.`,
          },
          {
            consigna: 'Complement decimal fins a 1 sencer:',
            explicacion: `Igual que els amics del 100: ${compA} + ${compB} = 100 centèsimes (1,00).`,
          },
          {
            consigna: 'Estima el valor mostrat:',
            explicacion: '3 plaques (300) + 4 barres (40) + 8 cubs = 348.',
          },
          {
            consigna: 'Estima el producte:',
            explicacion: '298 s’aproxima a 300 → 300 × 4 = 1.200.',
          },
        ],
      };
    } else {
      out[`g4_flash_${n}`] = {
        titulo: isSub ? `Subitización Base 10 e % · Flash ${n}` : `Cálculo Mental e Redondeo · Flash ${n}`,
        objetivoCurricular: 'Lectura rápida de cuadrículas como centésimas, dobres/metades e estimación.',
        items: [
          {
            consigna: 'Nunha cuadrícula de 100, que decimal viches?',
            explicacion: `${cent} centésimas de 100 escríbense como 0,${cent}.`,
          },
          {
            consigna: 'Calcula o dobre rápido:',
            expresionFlash: `Dobre de ${dub}`,
            explicacion: `O dobre de 125 é 250, máis o dobre de ${n * 10} = ${dubRes}.`,
          },
          {
            consigna: 'Complemento decimal ata 1 enteiro:',
            explicacion: `Igual que os amigos do 100: ${compA} + ${compB} = 100 centésimas (1,00).`,
          },
          {
            consigna: 'Estima o valor mostrado:',
            explicacion: '3 placas (300) + 4 barras (40) + 8 cubos = 348.',
          },
          {
            consigna: 'Estima o produto:',
            explicacion: '298 aproxímase a 300 → 300 × 4 = 1.200.',
          },
        ],
      };
    }
  }
  return out;
}

function buildIdeal4(loc: NonDefaultLocale): Record<string, IdealTextPatch> {
  return idealMissionsToPatchMap(buildStaticIdealMissions('4º Primaria', loc));
}

function buildOido4(loc: NonDefaultLocale): Record<string, OidoTextPatch> {
  const map: Record<string, OidoTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const isEven = n % 2 === 0;
    if (loc === 'eu') {
      map[`g4_oido_${n}`] = isEven
        ? {
            titulo: `Behatokiko Soinu-Txostena #${n}`,
            tematica: 'Hamartarrak eta Dirua',
            guionAudio: 'Itsas dendan, largabista batek 18 euro eta 50 zentimo balio du, eta iparrorratz batek 6 euro eta 25 zentimo. Irenek 50 euroko billete batekin ordaindu zuen.',
            pistasBlocNotas: ['Largabista: 18,50 €', 'Iparrorratza: 6,25 €', 'Billetea: 50 €'],
            preguntas: [
              { enunciado: 'Zenbat balio dute batera largabistak eta iparrorratzak?', explicacion: '18,50 + 6,25 = 24,75 €.' },
              { enunciado: 'Zenbat diru itzultzen diote 50 €-rekin ordaintzean?', explicacion: '50,00 - 24,75 = 25,25 €.' },
              { enunciado: 'Zenbat ehunen osatzen dituzte guztirakoaren 75 zentimoek?', opciones: ['75 ehunen', '7,5 ehunen', '750 ehunen'], explicacion: 'Zentimo bakoitza euro baten ehunen 1 da.' },
            ],
          }
        : {
            titulo: `Behatokiko Soinu-Txostena #${n}`,
            tematica: 'Denbora eta Zatiketak',
            guionAudio: 'Ozeanoei buruzko pelikula bat 17:15ean hasten da eta zehazki 105 minutu irauten du. Aretoak 120 besaulki ditu, 8 ilara berdinetan banatuta.',
            pistasBlocNotas: ['Hasiera: 17:15', 'Iraupena: 105 min (1 h 45 min)', '120 besaulki 8 ilaratan'],
            preguntas: [
              { enunciado: 'Zer ordutan amaitzen da pelikula?', explicacion: '105 min = 1 h 45 min. 17:15 + 1 h 45 min = 19:00.' },
              { enunciado: 'Zenbat besaulki daude ilara bakoitzean?', opciones: ['12 besaulki', '15 besaulki', '16 besaulki'], explicacion: '120 ÷ 8 = 15 besaulki ilara bakoitzean.' },
              { enunciado: 'Zein datuk EZ du eragiten amaiera-orduan?', opciones: ['17:15 orduak', '105 minutuek', '120 besaulkiek'], explicacion: 'Aretoko edukierak ez du iraupena aldatzen.' },
            ],
          };
    } else if (loc === 'ca') {
      map[`g4_oido_${n}`] = isEven
        ? {
            titulo: `Informe Sonor de l’Observatori #${n}`,
            tematica: 'Decimals i Diners',
            guionAudio: 'A la botiga nàutica, una ullera de llarga vista costa 18 euros i 50 cèntims, i una brúixola costa 6 euros i 25 cèntims. La Irene va pagar amb un bitllet de 50 euros.',
            pistasBlocNotas: ['Ullera: 18,50 €', 'Brúixola: 6,25 €', 'Bitllet: 50 €'],
            preguntas: [
              { enunciado: 'Quant costen junts la ullera i la brúixola?', explicacion: '18,50 + 6,25 = 24,75 €.' },
              { enunciado: 'Quants diners li tornen en pagar amb 50 €?', explicacion: '50,00 - 24,75 = 25,25 €.' },
              { enunciado: 'Quantes centèsimes formen els 75 cèntims del total?', opciones: ['75 centèsimes', '7,5 centèsimes', '750 centèsimes'], explicacion: 'Cada cèntim és 1 centèsima d’euro.' },
            ],
          }
        : {
            titulo: `Informe Sonor de l’Observatori #${n}`,
            tematica: 'Temps i Divisions',
            guionAudio: 'Una pel·lícula sobre oceans comença a les 17:15 i dura exactament 105 minuts. La sala té 120 butaques repartides en 8 files iguals.',
            pistasBlocNotas: ['Inici: 17:15', 'Durada: 105 min (1 h 45 min)', '120 butaques en 8 files'],
            preguntas: [
              { enunciado: 'A quina hora acaba la pel·lícula?', explicacion: '105 min = 1 h 45 min. 17:15 + 1 h 45 min = 19:00.' },
              { enunciado: 'Quantes butaques hi ha a cada fila?', opciones: ['12 butaques', '15 butaques', '16 butaques'], explicacion: '120 ÷ 8 = 15 butaques per fila.' },
              { enunciado: 'Quina dada NO influeix en l’hora d’acabament?', opciones: ['Les 17:15', 'Els 105 minuts', 'Les 120 butaques'], explicacion: 'L’aforament de la sala no canvia la durada.' },
            ],
          };
    } else {
      map[`g4_oido_${n}`] = isEven
        ? {
            titulo: `Informe Sonoro do Observatorio #${n}`,
            tematica: 'Decimais e Diñeiro',
            guionAudio: 'Na tenda náutica, un cataleixo custa 18 euros e 50 céntimos, e un compás custa 6 euros e 25 céntimos. Irene pagou cun billete de 50 euros.',
            pistasBlocNotas: ['Cataleixo: 18,50 €', 'Compás: 6,25 €', 'Billete: 50 €'],
            preguntas: [
              { enunciado: 'Canto custan xuntos o cataleixo e o compás?', explicacion: '18,50 + 6,25 = 24,75 €.' },
              { enunciado: 'Canto diñeiro lle devolven ao pagar con 50 €?', explicacion: '50,00 - 24,75 = 25,25 €.' },
              { enunciado: 'Cantas centésimas forman os 75 céntimos do total?', opciones: ['75 centésimas', '7,5 centésimas', '750 centésimas'], explicacion: 'Cada céntimo é 1 centésima de euro.' },
            ],
          }
        : {
            titulo: `Informe Sonoro do Observatorio #${n}`,
            tematica: 'Tempo e Divisións',
            guionAudio: 'Unha película sobre océanos comeza ás 17:15 e dura exactamente 105 minutos. A sala ten 120 butacas repartidas en 8 filas iguais.',
            pistasBlocNotas: ['Inicio: 17:15', 'Duración: 105 min (1 h 45 min)', '120 butacas en 8 filas'],
            preguntas: [
              { enunciado: 'A que hora remata a película?', explicacion: '105 min = 1 h 45 min. 17:15 + 1 h 45 min = 19:00.' },
              { enunciado: 'Cantas butacas hai en cada fila?', opciones: ['12 butacas', '15 butacas', '16 butacas'], explicacion: '120 ÷ 8 = 15 butacas por fila.' },
              { enunciado: 'Que dato NON inflúe na hora de finalización?', opciones: ['As 17:15', 'Os 105 minutos', 'As 120 butacas'], explicacion: 'A capacidade da sala non cambia a duración.' },
            ],
          };
    }
  }
  return map;
}

function buildDetective4(loc: NonDefaultLocale): Record<string, DetectiveTextPatch> {
  const map: Record<string, DetectiveTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const esPosible = n % 3 === 0;
    if (loc === 'eu') {
      map[`g4_det_${n}`] = esPosible
        ? {
            titulo: `Eskola-Materialaren Tiketa #${n}`,
            textoCaso: 'Faktura: 4 arkatz-kaxa 3,50 €-an bakoitza eta 6,00 €-ko konpas bat. Guztira: 20,00 €.',
            ladoDerLabel: 'Faktura guztira',
            justificacionOpciones: [
              'POSIBLE da: 4 × 3,50 = 14,00 €, eta 14,00 + 6,00 = 20,00 €.',
              'EZINEZKOA da 4 × 3,50 = 12 € direlako.',
              'BEZa falta da.',
            ],
            explicacionExperta: 'Balantzaren bi aldeek 20,00 € zehatz batzen dituzte.',
          }
        : {
            titulo: `Karratuaren Planoa #${n}`,
            textoCaso: 'Arkitektura-plano batek dio: «Karratu honen perimetroa 24 cm-koa da, eta bere alde bakoitzak 8 cm neurtzen ditu».',
            ladoIzqLabel: '4 alde × 8 cm',
            ladoDerLabel: 'Adierazitako perimetroa',
            justificacionOpciones: [
              'EZINEZKOA da: karratuak 4 alde berdin ditu; 4 × 8 cm = 32 cm, inoiz ez 24 cm.',
              'POSIBLE da karratu inklinatua bada.',
              'EZINEZKOA da 24 ÷ 8 = 2 delako.',
            ],
            explicacionExperta: 'Balantzak desoreka nabaria erakusten du: 32 cm ≠ 24 cm.',
          };
    } else if (loc === 'ca') {
      map[`g4_det_${n}`] = esPosible
        ? {
            titulo: `Tiquet de Material Escolar #${n}`,
            textoCaso: 'Factura: 4 caixes de llapis a 3,50 € cadascuna i 1 compàs de 6,00 €. Total: 20,00 €.',
            ladoDerLabel: 'Total factura',
            justificacionOpciones: [
              'ÉS POSSIBLE: 4 × 3,50 = 14,00 €, i 14,00 + 6,00 = 20,00 €.',
              'ÉS IMPOSSIBLE perquè 4 × 3,50 són 12 €.',
              'Falta l’IVA.',
            ],
            explicacionExperta: 'Tots dos costats de la balança sumen 20,00 € exactes.',
          }
        : {
            titulo: `Plànol del Quadrat #${n}`,
            textoCaso: 'Un plànol d’arquitectura afirma: «El perímetre d’aquest quadrat és de 24 cm, i cadascun dels seus costats fa 8 cm».',
            ladoIzqLabel: '4 costats × 8 cm',
            ladoDerLabel: 'Perímetre afirmat',
            justificacionOpciones: [
              'ÉS IMPOSSIBLE: un quadrat té 4 costats iguals; 4 × 8 cm = 32 cm, mai 24 cm.',
              'ÉS POSSIBLE si és un quadrat inclinat.',
              'ÉS IMPOSSIBLE perquè 24 ÷ 8 = 2.',
            ],
            explicacionExperta: 'La balança mostra un desequilibri evident: 32 cm ≠ 24 cm.',
          };
    } else {
      map[`g4_det_${n}`] = esPosible
        ? {
            titulo: `Tícket de Material Escolar #${n}`,
            textoCaso: 'Factura: 4 caixas de lapis a 3,50 € cada unha e 1 compás de 6,00 €. Total: 20,00 €.',
            ladoDerLabel: 'Total factura',
            justificacionOpciones: [
              'É POSIBLE: 4 × 3,50 = 14,00 €, e 14,00 + 6,00 = 20,00 €.',
              'É IMPOSIBLE porque 4 × 3,50 son 12 €.',
              'Falta o IVE.',
            ],
            explicacionExperta: 'Ambos lados da balanza suman 20,00 € exactos.',
          }
        : {
            titulo: `Plano do Cadrado #${n}`,
            textoCaso: 'Un plano de arquitectura afirma: «O perímetro deste cadrado é de 24 cm, e cada un dos seus lados mide 8 cm».',
            ladoIzqLabel: '4 lados × 8 cm',
            ladoDerLabel: 'Perímetro afirmado',
            justificacionOpciones: [
              'É IMPOSIBLE: un cadrado ten 4 lados iguais; 4 × 8 cm = 32 cm, nunca 24 cm.',
              'É POSIBLE se é un cadrado inclinado.',
              'É IMPOSIBLE porque 24 ÷ 8 = 2.',
            ],
            explicacionExperta: 'A balanza mostra un desequilibrio evidente: 32 cm ≠ 24 cm.',
          };
    }
  }
  return map;
}

const SALON_4: Record<NonDefaultLocale, Record<string, SalonTextPatch>> = {
  eu: {
    g4_salon_1: {
      titulo: 'Itxi Kutxa Estrategikoa',
      subtitulo: '1-9 taula +, −, ×, ÷ edo dado solteekin 2 txandatan',
      objetivoCurricular: 'Konbinatoria numerikoa 1etik 9rako oinarrizko eragiketekin.',
      reglaCopiloto: 'Itxi aurretik, egiaztatu bi dadoak soltean ixtea edo +, −, ×, ÷ bidez konbinatzea komeni den.',
    },
    g4_salon_2: {
      titulo: 'Kapitainaren 99a',
      subtitulo: 'Kalkulu metatua txanda-alderantzikatzearekin',
      objetivoCurricular: 'Buruzko kalkulu azkarra eta arrisku-kudeaketa 99ra arte.',
      reglaCopiloto: 'Kalkulugileak metatutako berria kantatzen du Egiaztatzaileak balioztatzen duen bitartean.',
    },
    g4_salon_3: {
      titulo: 'Nabigazioko Sudoku 6×6',
      subtitulo: 'Dedukzio logikoa 2×3 kutxetan',
      objetivoCurricular: 'Arrazoibide logikoa eta bazterketa anizkoitza.',
      reglaCopiloto: 'Bete lehenengo taulan gehien errepikatzen diren zenbakiak.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.s6_a,
    },
    g4_salon_4: {
      titulo: 'Suziri Esploratzailea (Ingurunea Bakarrik)',
      subtitulo: 'Tangrama barne-gidarik gabe',
      objetivoCurricular: 'Irudi konposatuen buruzko deskonposizioa laguntzarik gabe.',
      reglaCopiloto: 'Kalkulatu bisualki nola osatzen duten laukizuzen bat bi hiruki txikik.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.cohete,
    },
    g4_salon_5: {
      titulo: '24 eta 36ren Zatitzaileak',
      subtitulo: 'Sailkatu zatitzaile zehatzak',
      objetivoCurricular: 'Zatitzailearen kontzeptua eta zero hondarra.',
      reglaCopiloto: 'Probatu buruzko zatiketa: hondarra 0 ez bada, ez da zatitzailea.',
      contenedores: [
        { etiqueta: '24ren Zatitzailea Bakarrik', descripcion: '24 zehazki zatitzen du baina 36 ez' },
        { etiqueta: '36ren Zatitzailea Bakarrik', descripcion: '36 zehazki zatitzen du baina 24 ez' },
        { etiqueta: 'Zatitzaile Komuna (24 eta 36)', descripcion: 'Biak zehazki zatitzen ditu' },
      ],
    },
    g4_salon_6: {
      titulo: 'Hamarrenen eta Ehunenen Zuzena',
      subtitulo: 'Ordenatu 0 eta 2 arteko hamartarrak',
      objetivoCurricular: 'Hamartarren irakurketa, konparazioa eta ordenazioa.',
      reglaCopiloto: 'Berdindu zifrak buruzko zeroak gehituz: 0,5 = 0,50.',
    },
    g4_salon_7: {
      titulo: 'Dürer-en Karratu Magikoa (34)',
      subtitulo: '4×4 sareta 34ko batura konstantearekin',
      objetivoCurricular: 'Estrategia deduktiboak eta 4 batugairen buruzko kalkulua.',
      reglaCopiloto: 'Berrikusi lau erpinen batura ere.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm4_34,
    },
    g4_salon_8: {
      titulo: 'Hirukiak eta Laukiak',
      subtitulo: 'Sailkatu aldeen eta paralelismoaren arabera',
      objetivoCurricular: 'Hirukien eta paralelogramoen sailkapena.',
      reglaCopiloto: 'Bereizi alde berdinak eta binaka paraleloak diren aldeak.',
      contenedores: [
        { etiqueta: 'Hirukiak (aldeen arabera)', descripcion: 'Aldekidea, isoszelea, eskalenoa' },
        { etiqueta: 'Paralelogramoak', descripcion: 'Aurkako aldeak binaka paraleloak' },
        { etiqueta: 'Ez-Paralelogramoak', descripcion: 'Trapezioa eta trapezoidea' },
      ],
      elementos: ['Erronboidea', 'Trapezio zuzena', 'Hiruki isoszelea', 'Erronboa', 'Trapezoidea', 'Hiruki eskalenoa'],
    },
    g4_salon_9: {
      titulo: 'Gidarik Gabeko Belaontzia (Tangrama)',
      subtitulo: 'Espazio-osaketa ingurunearen bidez',
      objetivoCurricular: 'Bira bisualak eta egokitzapen geometriko autonomoa.',
      reglaCopiloto: 'Eraiki lehenengo itsasontziaren beheko kroskoa.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.barco,
    },
    g4_salon_10: {
      titulo: 'Itxi Kutxa Maisua (3 Txanda)',
      subtitulo: '+, −, ×, ÷ eta dado solteen nagusitasuna',
      objetivoCurricular: 'Jaurtiketen optimizazioa 3 txandatan 1etik 9ra.',
      reglaCopiloto: 'Bilatu beti jaurtiketa adierazteko bi modu desberdin aukeratu aurretik.',
    },
    g4_salon_11: {
      titulo: '99a 2 Txanda Onenera',
      subtitulo: 'Potearen kontrola eta karta taktikoak',
      objetivoCurricular: 'Kalkulu azkarra presiopean.',
      reglaCopiloto: 'Saihestu potea 89an uztea aurkariak +10 bat badu.',
    },
    g4_salon_12: {
      titulo: 'Hastapeneko Sudoku 9×9',
      subtitulo: 'Zure lehen 9×9 taula osoa',
      objetivoCurricular: 'Logika aurreratua 1etik 9rako 3×3 kutxetan.',
      reglaCopiloto: 'Egiaztatu lehenengo erdiko kutxan falta den digitua.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.s9_a,
    },
  },
  ca: {
    g4_salon_1: {
      titulo: 'Tanca la Caixa Estratègica',
      subtitulo: 'Tauler 1-9 combinant +, −, ×, ÷ o daus sols en 2 rondes',
      objetivoCurricular: 'Combinatòria numèrica amb operacions bàsiques de l’1 al 9.',
      reglaCopiloto: 'Abans de tancar, comproveu si convé tancar els dos daus sols o combinar-los amb +, −, × o ÷.',
    },
    g4_salon_2: {
      titulo: 'El 99 del Capità',
      subtitulo: 'Càlcul acumulat amb inversió de torn',
      objetivoCurricular: 'Càlcul mental veloç i gestió de risc fins a 99.',
      reglaCopiloto: 'El Calculista canta el nou acumulat mentre el Verificador el valida.',
    },
    g4_salon_3: {
      titulo: 'Sudoku 6×6 de Navegació',
      subtitulo: 'Deducció lògica en caixes 2×3',
      objetivoCurricular: 'Raonament lògic i exclusió múltiple.',
      reglaCopiloto: 'Ompliu primer els nombres que es repeteixen més vegades al tauler.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.s6_a,
    },
    g4_salon_4: {
      titulo: 'Coet Explorador (Només Contorn)',
      subtitulo: 'Tangram sense guies internes',
      objetivoCurricular: 'Descomposició mental de figures compostes sense ajuts.',
      reglaCopiloto: 'Calculeu visualment com formen un rectangle dos triangles petits.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.cohete,
    },
    g4_salon_5: {
      titulo: 'Divisors de 24 i 36',
      subtitulo: 'Classifica divisors exactes',
      objetivoCurricular: 'Concepte de divisor i residu zero.',
      reglaCopiloto: 'Proveu la divisió mental: si el residu no és 0, no és divisor.',
      contenedores: [
        { etiqueta: 'Només Divisor de 24', descripcion: 'Divideix exacte 24 però no 36' },
        { etiqueta: 'Només Divisor de 36', descripcion: 'Divideix exacte 36 però no 24' },
        { etiqueta: 'Divisor Comú (24 i 36)', descripcion: 'Divideix exacte tots dos' },
      ],
    },
    g4_salon_6: {
      titulo: 'Recta de Dècimes i Centèsimes',
      subtitulo: 'Ordena decimals entre 0 i 2',
      objetivoCurricular: 'Lectura, comparació i ordenació de decimals.',
      reglaCopiloto: 'Igualeus xifres afegint zeros mentals: 0,5 = 0,50.',
    },
    g4_salon_7: {
      titulo: 'Quadrat Màgic de Dürer (34)',
      subtitulo: 'Graella 4×4 amb suma constant 34',
      objetivoCurricular: 'Estratègies deductives i càlcul mental de 4 sumands.',
      reglaCopiloto: 'Reviseu també la suma dels quatre vèrtexs.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm4_34,
    },
    g4_salon_8: {
      titulo: 'Triangles i Quadrilàters',
      subtitulo: 'Classifica per costats i paral·lelisme',
      objetivoCurricular: 'Classificació de triangles i paral·lelograms.',
      reglaCopiloto: 'Diferencieu entre costats iguals i costats paral·lels dos a dos.',
      contenedores: [
        { etiqueta: 'Triangles (segons costats)', descripcion: 'Equilàter, isòsceles, escalè' },
        { etiqueta: 'Paral·lelograms', descripcion: 'Costats oposats paral·lels 2 a 2' },
        { etiqueta: 'No Paral·lelograms', descripcion: 'Trapezi i trapezoide' },
      ],
      elementos: ['Romboide', 'Trapezi rectangle', 'Triangle isòsceles', 'Rombe', 'Trapezoide', 'Triangle escalè'],
    },
    g4_salon_9: {
      titulo: 'Veler sense Guies (Tangram)',
      subtitulo: 'Composició espacial per contorn',
      objetivoCurricular: 'Girs visuals i acoblament geomètric autònom.',
      reglaCopiloto: 'Construïu primer el buc inferior del vaixell.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.barco,
    },
    g4_salon_10: {
      titulo: 'Tanca la Caixa Mestre (3 Rondes)',
      subtitulo: 'Domini de +, −, ×, ÷ i daus sols',
      objetivoCurricular: 'Optimització de tirades en 3 rondes de l’1 al 9.',
      reglaCopiloto: 'Busqueu sempre dues maneres diferents d’expressar la tirada abans de triar.',
    },
    g4_salon_11: {
      titulo: 'El 99 al Millor de 2',
      subtitulo: 'Control de pot i cartes tàctiques',
      objetivoCurricular: 'Càlcul ràpid sota pressió.',
      reglaCopiloto: 'Eviteu deixar el pot en 89 si el rival pot tenir un +10.',
    },
    g4_salon_12: {
      titulo: 'Sudoku 9×9 d’Iniciació',
      subtitulo: 'El teu primer tauler 9×9 complet',
      objetivoCurricular: 'Lògica avançada en caixes 3×3 de l’1 al 9.',
      reglaCopiloto: 'Comproveu primer el dígit que falta a la caixa central.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.s9_a,
    },
  },
  gl: {
    g4_salon_1: {
      titulo: 'Pecha a Caixa Estratéxica',
      subtitulo: 'Taboleiro 1-9 combinando +, −, ×, ÷ ou dados soltos en 2 roldas',
      objetivoCurricular: 'Combinatoria numérica con operacións básicas do 1 ao 9.',
      reglaCopiloto: 'Antes de pechar, comprobade se convén pechar os dous dados soltos ou combinalos con +, −, × ou ÷.',
    },
    g4_salon_2: {
      titulo: 'O 99 do Capitán',
      subtitulo: 'Cálculo acumulado con inversión de quenda',
      objetivoCurricular: 'Cálculo mental veloz e xestión de risco ata 99.',
      reglaCopiloto: 'Calculista canta o novo acumulado mentres Verificador o valida.',
    },
    g4_salon_3: {
      titulo: 'Sudoku 6×6 de Navegación',
      subtitulo: 'Dedución lóxica en caixas 2×3',
      objetivoCurricular: 'Razoamento lóxico e exclusión múltiple.',
      reglaCopiloto: 'Enchede primeiro os números que se repiten máis veces no taboleiro.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.s6_a,
    },
    g4_salon_4: {
      titulo: 'Foguete Explorador (Só Contorno)',
      subtitulo: 'Tangram sen guías internas',
      objetivoCurricular: 'Descomposición mental de figuras compostas sen axudas.',
      reglaCopiloto: 'Calculade visualmente como forman un rectángulo dous triángulos pequenos.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.cohete,
    },
    g4_salon_5: {
      titulo: 'Divisores de 24 e 36',
      subtitulo: 'Clasifica divisores exactos',
      objetivoCurricular: 'Concepto de divisor e resto cero.',
      reglaCopiloto: 'Probade a división mental: se o resto non é 0, non é divisor.',
      contenedores: [
        { etiqueta: 'Só Divisor de 24', descripcion: 'Divide exacto a 24 pero non a 36' },
        { etiqueta: 'Só Divisor de 36', descripcion: 'Divide exacto a 36 pero non a 24' },
        { etiqueta: 'Divisor Común (24 e 36)', descripcion: 'Divide exacto a ambos' },
      ],
    },
    g4_salon_6: {
      titulo: 'Recta de Décimas e Centésimas',
      subtitulo: 'Ordena decimais entre 0 e 2',
      objetivoCurricular: 'Lectura, comparación e ordenación de decimais.',
      reglaCopiloto: 'Igualade cifras engadindo ceros mentais: 0,5 = 0,50.',
    },
    g4_salon_7: {
      titulo: 'Cadrado Máxico de Durero (34)',
      subtitulo: 'Cuadrícula 4×4 con suma constante 34',
      objetivoCurricular: 'Estratexias dedutivas e cálculo mental de 4 sumandos.',
      reglaCopiloto: 'Revisade tamén a suma dos catro vértices.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm4_34,
    },
    g4_salon_8: {
      titulo: 'Triángulos e Cuadriláteros',
      subtitulo: 'Clasifica por lados e paralelismo',
      objetivoCurricular: 'Clasificación de triángulos e paralelogramos.',
      reglaCopiloto: 'Diferenciade entre lados iguais e lados paralelos dous a dous.',
      contenedores: [
        { etiqueta: 'Triángulos (segundo lados)', descripcion: 'Equilátero, isósceles, escaleno' },
        { etiqueta: 'Paralelogramos', descripcion: 'Lados opostos paralelos 2 a 2' },
        { etiqueta: 'Non Paralelogramos', descripcion: 'Trapecio e trapezoide' },
      ],
      elementos: ['Romboide', 'Trapecio rectángulo', 'Triángulo isósceles', 'Rombo', 'Trapezoide', 'Triángulo escaleno'],
    },
    g4_salon_9: {
      titulo: 'Veleiro sen Guías (Tangram)',
      subtitulo: 'Composición espacial por contorno',
      objetivoCurricular: 'Xiros visuais e axuste xeométrico autónomo.',
      reglaCopiloto: 'Construíde primeiro o casco inferior do barco.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.barco,
    },
    g4_salon_10: {
      titulo: 'Pecha a Caixa Mestre (3 Roldas)',
      subtitulo: 'Dominio de +, −, ×, ÷ e dados soltos',
      objetivoCurricular: 'Optimización de tiradas en 3 roldas do 1 ao 9.',
      reglaCopiloto: 'Buscade sempre dúas formas distintas de expresar a tirada antes de escoller.',
    },
    g4_salon_11: {
      titulo: 'O 99 ao Mellor de 2',
      subtitulo: 'Control de pozo e cartas tácticas',
      objetivoCurricular: 'Cálculo rápido baixo presión.',
      reglaCopiloto: 'Evitade deixar o pozo en 89 se o rival pode ter un +10.',
    },
    g4_salon_12: {
      titulo: 'Sudoku 9×9 de Iniciación',
      subtitulo: 'O teu primeiro taboleiro 9×9 completo',
      objetivoCurricular: 'Lóxica avanzada en caixas 3×3 do 1 ao 9.',
      reglaCopiloto: 'Comprobade o díxito faltante na caixa central primeiro.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.s9_a,
    },
  },
};

export const GRADE_4_I18N: GradeMultiLocalePatch = {
  eu: {
    salon: SALON_4.eu,
    flash: buildFlash4('eu'),
    ideal: buildIdeal4('eu'),
    oido: buildOido4('eu'),
    maestro: pickMaestroGrade4('eu'),
    detective: buildDetective4('eu'),
  },
  ca: {
    salon: SALON_4.ca,
    flash: buildFlash4('ca'),
    ideal: buildIdeal4('ca'),
    oido: buildOido4('ca'),
    maestro: pickMaestroGrade4('ca'),
    detective: buildDetective4('ca'),
  },
  gl: {
    salon: SALON_4.gl,
    flash: buildFlash4('gl'),
    ideal: buildIdeal4('gl'),
    oido: buildOido4('gl'),
    maestro: pickMaestroGrade4('gl'),
    detective: buildDetective4('gl'),
  },
};
