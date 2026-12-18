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

function pickMaestroGrade2(loc: NonDefaultLocale) {
  const out: Record<string, (typeof MAESTRO_I18N_1_3)['eu'][string]> = {};
  for (let i = 1; i <= 12; i += 1) {
    const id = `g2_maestro_${i}`;
    if (MAESTRO_I18N_1_3[loc]?.[id]) out[id] = MAESTRO_I18N_1_3[loc][id];
  }
  return out;
}

function buildFlash2(loc: NonDefaultLocale): Record<string, FlashTextPatch> {
  const base1_2: Record<NonDefaultLocale, Record<string, FlashTextPatch>> = {
    eu: {
      g2_flash_1: {
        titulo: 'Ehunekoekin Oinarri 10 Blokeak',
        objetivoCurricular: 'Ehuneko plaken, hamarreko barren eta kuboen irakurketa azkarra.',
        items: [
          { consigna: 'Zein zenbaki ikusi duzu?', explicacion: 'Ehuneko 1 (100) + 2 hamarreko (20) + 4 = 124.' },
          { consigna: 'Zein zenbaki irudikatzen du?', explicacion: '2 ehuneko eta 5 bateko, hamarrekorik gabe = 205.' },
          { consigna: 'Zein zenbaki ikusi duzu?', explicacion: 'Plaka 1 eta 4 barra = 140.' },
          { consigna: 'Zein zenbaki ikusi duzu?', explicacion: '200 + 30 + 2 = 232.' },
          { consigna: 'Zein zenbaki irudikatzen du?', explicacion: '300 + 10 + 6 = 316.' },
        ],
      },
      g2_flash_2: {
        titulo: '100aren Lagunak (Hamarrekoak)',
        objetivoCurricular: 'Hamarrekoen osagarriak 100era.',
        items: [
          { consigna: '100aren laguna:', explicacion: '4 hamarreko + 6 hamarreko = 10 hamarreko (100).' },
          { consigna: '100aren laguna:', explicacion: '70 + 30 = 100.' },
          { consigna: '100aren laguna:', explicacion: '25 + 75 = 100.' },
          { consigna: '100aren laguna:', explicacion: '55 + 45 = 100.' },
          { consigna: '100aren laguna:', explicacion: '90 + 10 = 100.' },
        ],
      },
    },
    ca: {
      g2_flash_1: {
        titulo: 'Blocs Base 10 amb Centenes',
        objetivoCurricular: 'Lectura ràpida de plaques de centena, barres de desena i cubs.',
        items: [
          { consigna: 'Quin nombre has vist?', explicacion: '1 centena (100) + 2 desenes (20) + 4 = 124.' },
          { consigna: 'Quin nombre representa?', explicacion: '2 centenes i 5 unitats, sense desenes = 205.' },
          { consigna: 'Quin nombre has vist?', explicacion: '1 placa i 4 barres = 140.' },
          { consigna: 'Quin nombre has vist?', explicacion: '200 + 30 + 2 = 232.' },
          { consigna: 'Quin nombre representa?', explicacion: '300 + 10 + 6 = 316.' },
        ],
      },
      g2_flash_2: {
        titulo: 'Amics del 100 (Desenes)',
        objetivoCurricular: 'Complements de desenes al 100.',
        items: [
          { consigna: 'Amic del 100:', explicacion: '4 desenes + 6 desenes = 10 desenes (100).' },
          { consigna: 'Amic del 100:', explicacion: '70 + 30 = 100.' },
          { consigna: 'Amic del 100:', explicacion: '25 + 75 = 100.' },
          { consigna: 'Amic del 100:', explicacion: '55 + 45 = 100.' },
          { consigna: 'Amic del 100:', explicacion: '90 + 10 = 100.' },
        ],
      },
    },
    gl: {
      g2_flash_1: {
        titulo: 'Bloques Base 10 con Centenas',
        objetivoCurricular: 'Lectura rápida de placas de centena, barras de decena e cubos.',
        items: [
          { consigna: 'Que número viches?', explicacion: '1 centena (100) + 2 decenas (20) + 4 = 124.' },
          { consigna: 'Que número representa?', explicacion: '2 centenas e 5 unidades, sen decenas = 205.' },
          { consigna: 'Que número viches?', explicacion: '1 placa e 4 barras = 140.' },
          { consigna: 'Que número viches?', explicacion: '200 + 30 + 2 = 232.' },
          { consigna: 'Que número representa?', explicacion: '300 + 10 + 6 = 316.' },
        ],
      },
      g2_flash_2: {
        titulo: 'Amigos do 100 (Decenas)',
        objetivoCurricular: 'Complementos de decenas ao 100.',
        items: [
          { consigna: 'Amigo do 100:', explicacion: '4 decenas + 6 decenas = 10 decenas (100).' },
          { consigna: 'Amigo do 100:', explicacion: '70 + 30 = 100.' },
          { consigna: 'Amigo do 100:', explicacion: '25 + 75 = 100.' },
          { consigna: 'Amigo do 100:', explicacion: '55 + 45 = 100.' },
          { consigna: 'Amigo do 100:', explicacion: '90 + 10 = 100.' },
        ],
      },
    },
  };

  const out: Record<string, FlashTextPatch> = { ...base1_2[loc] };
  for (let n = 3; n <= 12; n += 1) {
    const isSub = n % 2 === 1;
    if (loc === 'eu') {
      out[`g2_flash_${n}`] = {
        titulo: isSub ? `Subitizazio Azkarra · ${n}. erronka` : `Tximista Kalkulua · ${n}. erronka`,
        objetivoCurricular: '100era arteko pertzepzio-arintasuna eta buruzko kalkulua.',
        items: [
          { consigna: 'Zenbat lauki koloreztatuta ikusi dituzu?', explicacion: 'Zenbatu 10eko errenkada osoak eta gehitu batekoak.' },
          { consigna: 'Kalkulatu bikoitza:', expresionFlash: `${12 + n}ren bikoitza`, explicacion: `${12 + n}ren bikoitza = ${24 + 2 * n}.` },
          { consigna: 'Osatu 100era arte:', explicacion: `100 - ${30 + n * 5} = ${70 - n * 5}.` },
          { consigna: 'Batu 3 dadoak:', explicacion: '6 + 5 + 3 = 14.' },
          { consigna: 'Estimatu batuketa biribilduz:', explicacion: '49 ≈ 50 eta 21 ≈ 20 → 50 + 20 = 70.' },
        ],
      };
    } else if (loc === 'ca') {
      out[`g2_flash_${n}`] = {
        titulo: isSub ? `Subitització Ràpida · Repte ${n}` : `Càlcul Llampec · Repte ${n}`,
        objetivoCurricular: 'Agilitat perceptiva i càlcul mental fins a 100.',
        items: [
          { consigna: 'Quantes caselles has vist acolorides?', explicacion: 'Compta les files completes de 10 i afegeix-hi les unitats.' },
          { consigna: 'Calcula el doble:', expresionFlash: `Doble de ${12 + n}`, explicacion: `Doble de ${12 + n} = ${24 + 2 * n}.` },
          { consigna: 'Completa fins a 100:', explicacion: `100 - ${30 + n * 5} = ${70 - n * 5}.` },
          { consigna: 'Suma els 3 daus:', explicacion: '6 + 5 + 3 = 14.' },
          { consigna: 'Estima la suma arrodonint:', explicacion: '49 ≈ 50 i 21 ≈ 20 → 50 + 20 = 70.' },
        ],
      };
    } else {
      out[`g2_flash_${n}`] = {
        titulo: isSub ? `Subitización Rápida · Reto ${n}` : `Cálculo Lóstrego · Reto ${n}`,
        objetivoCurricular: 'Axilidade perceptiva e cálculo mental ata 100.',
        items: [
          { consigna: 'Cantas casas viches coloreadas?', explicacion: 'Conta as filas completas de 10 e engade as unidades.' },
          { consigna: 'Calcula o dobre:', expresionFlash: `Dobre de ${12 + n}`, explicacion: `Dobre de ${12 + n} = ${24 + 2 * n}.` },
          { consigna: 'Completa ata 100:', explicacion: `100 - ${30 + n * 5} = ${70 - n * 5}.` },
          { consigna: 'Suma os 3 dados:', explicacion: '6 + 5 + 3 = 14.' },
          { consigna: 'Estima a suma redondeando:', explicacion: '49 ≈ 50 e 21 ≈ 20 → 50 + 20 = 70.' },
        ],
      };
    }
  }
  return out;
}

function buildIdeal2(loc: NonDefaultLocale): Record<string, IdealTextPatch> {
  return idealMissionsToPatchMap(buildStaticIdealMissions('2º Primaria', loc));
}

function buildOido2(loc: NonDefaultLocale): Record<string, OidoTextPatch> {
  const out: Record<string, OidoTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const even = n % 2 === 0;
    if (loc === 'eu') {
      out[`g2_oido_${n}`] = {
        titulo: `Itsasontziko Kronika Matematikoa #${n}`,
        tematica: even ? 'Erosketak eta Euroak' : 'Neurriak eta Ordutegiak',
        guionAudio: even
          ? `Elena kapitainak ${12 + n} sardina eta ${8 + n} antxoa erosi zituen lonjan. 20 euroko billete batekin ordaindu zuen eta 5 euro itzuli zizkioten.`
          : `Itsasontzia goizeko hamar eta erdietan itsasoratu zen. 3 kutxa zeramatzan, bakoitzean 10 iparrorratzekin, eta 4 iparrorratz solte lemaren ondoan.`,
        pistasBlocNotas: even
          ? [`Sardinak: ${12 + n}`, `Antxoak: ${8 + n}`, 'Ordainketa: 20 € · Itzulia: 5 €']
          : ['Irteera: 10:30', n >= 10 ? '3 kutxa × 10 iparrorratz' : '3 kutxa: 10 + 10 + 10', '4 solte'],
        preguntas: even
          ? [
              { enunciado: 'Zenbat euro kostatu zen benetan erosketa?', explicacion: '20 € ordaindu eta 5 € itzuli bazizkioten, 20 - 5 = 15 € gastatu zituen.' },
              { enunciado: 'Zenbat arrain erosi zituen guztira?', explicacion: `${12 + n} + ${8 + n} = ${20 + 2 * n}.` },
              { enunciado: 'Zein datu EZ da beharrezkoa arrainen guztizkoa jakiteko?', opciones: ['Sardinak', '20 euroko billetea', 'Antxoak'], explicacion: 'Ordaindutako diruak ez du arrain kopurua aldatzen.' },
            ]
          : [
              { enunciado: 'Zenbat iparrorratz zeuden 3 kutxen barruan?', explicacion: n >= 10 ? '10eko 3 kutxa = 3 × 10 = 30.' : 'Kutxa bakoitzean 10: 10 + 10 + 10 = 30.' },
              { enunciado: 'Lemako 4 solteak batuta, zenbat iparrorratz daude guztira?', explicacion: '30 + 4 = 34 iparrorratz.' },
              { enunciado: 'Bidaiak ordu 1 irauten badu, zein ordutan iritsiko da 10:30ean atera bazen?', explicacion: '10:30 + ordu 1 = 11:30.' },
            ],
      };
    } else if (loc === 'ca') {
      out[`g2_oido_${n}`] = {
        titulo: `Crònica Matemàtica del Vaixell #${n}`,
        tematica: even ? 'Compres i Euros' : 'Mesures i Horaris',
        guionAudio: even
          ? `La capitana Elena va comprar a la llotja ${12 + n} sardines i ${8 + n} seitons. Va pagar amb un bitllet de 20 euros i li’n van tornar 5.`
          : `El vaixell va salpar a dos quarts d’onze del matí. Portava 3 caixes amb 10 brúixoles a cada caixa, i 4 brúixoles soltes al timó.`,
        pistasBlocNotas: even
          ? [`Sardines: ${12 + n}`, `Seitons: ${8 + n}`, 'Pagament: 20 € · Canvi: 5 €']
          : ['Sortida: 10:30', n >= 10 ? '3 caixes × 10 brúixoles' : '3 caixes: 10 + 10 + 10', '4 soltes'],
        preguntas: even
          ? [
              { enunciado: 'Quants euros va costar realment la compra?', explicacion: 'Si va pagar 20 € i li’n van tornar 5 €, va gastar 20 - 5 = 15 €.' },
              { enunciado: 'Quants peixos va comprar en total?', explicacion: `${12 + n} + ${8 + n} = ${20 + 2 * n}.` },
              { enunciado: 'Quina dada NO cal per saber el total de peixos?', opciones: ['Les sardines', 'El bitllet de 20 euros', 'Els seitons'], explicacion: 'Els diners pagats no canvien la quantitat de peixos.' },
            ]
          : [
              { enunciado: 'Quantes brúixoles hi havia dins de les 3 caixes?', explicacion: n >= 10 ? '3 caixes de 10 són 3 × 10 = 30.' : '3 caixes amb 10 cadascuna: 10 + 10 + 10 = 30.' },
              { enunciado: 'Sumant les 4 soltes del timó, quantes brúixoles hi ha en total?', explicacion: '30 + 4 = 34 brúixoles.' },
              { enunciado: 'Si el viatge dura 1 hora, a quina hora arribarà si va sortir a les 10:30?', explicacion: '10:30 + 1 hora = 11:30.' },
            ],
      };
    } else {
      out[`g2_oido_${n}`] = {
        titulo: `Crónica Matemática do Barco #${n}`,
        tematica: even ? 'Compras e Euros' : 'Medidas e Horarios',
        guionAudio: even
          ? `A capitá Elena comprou na lonxa ${12 + n} sardiñas e ${8 + n} bocartes. Pagou cun billete de 20 euros e devolvéronlle 5 euros.`
          : `O barco zarpou ás dez e media da mañá. Levaba 3 caixas con 10 compases en cada caixa, e 4 compases soltos no temón.`,
        pistasBlocNotas: even
          ? [`Sardiñas: ${12 + n}`, `Bocartes: ${8 + n}`, 'Pago: 20 € · Volta: 5 €']
          : ['Saída: 10:30', n >= 10 ? '3 caixas × 10 compases' : '3 caixas: 10 + 10 + 10', '4 soltos'],
        preguntas: even
          ? [
              { enunciado: 'Cantos euros custou realmente a compra?', explicacion: 'Se pagou 20 € e lle devolveron 5 €, gastou 20 - 5 = 15 €.' },
              { enunciado: 'Cantos peixes comprou en total?', explicacion: `${12 + n} + ${8 + n} = ${20 + 2 * n}.` },
              { enunciado: 'Que dato NON fai falta para saber o total de peixes?', opciones: ['As sardiñas', 'O billete de 20 euros', 'Os bocartes'], explicacion: 'O diñeiro pagado non cambia a cantidade de peixes.' },
            ]
          : [
              { enunciado: 'Cantos compases había dentro das 3 caixas?', explicacion: n >= 10 ? '3 caixas de 10 son 3 × 10 = 30.' : '3 caixas con 10 cada unha: 10 + 10 + 10 = 30.' },
              { enunciado: 'Sumando os 4 soltos do temón, cantos compases hai en total?', explicacion: '30 + 4 = 34 compases.' },
              { enunciado: 'Se a viaxe dura 1 hora, a que hora chegará se saíu ás 10:30?', explicacion: '10:30 + 1 hora = 11:30.' },
            ],
      };
    }
  }
  return out;
}

function buildDetective2(loc: NonDefaultLocale): Record<string, DetectiveTextPatch> {
  const out: Record<string, DetectiveTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const pos = n % 3 === 0;
    if (loc === 'eu') {
      out[`g2_det_${n}`] = pos
        ? {
            titulo: `Paper-dendako Faktura #${n}`,
            textoCaso: 'Tiketa: 2 koaderno, bakoitza 3 €-koa, eta 6 €-ko estutxe 1. Ordaindutakoa guztira: 12 €.',
            ladoDerLabel: 'Tiketa guztira (12 €)',
            justificacionOpciones: [
              n >= 10 ? 'POSIBLE da: 2 × 3 = 6 €, eta 6 + 6 = 12 € zehatz.' : 'POSIBLE da: 3 + 3 = 6 € koadernoak, eta 6 + 6 = 12 € zehatz.',
              'EZINEZKOA da 3 + 6 = 9 € delako.',
              'EZINEZKOA da estutxeek gehiago balio dutelako.',
            ],
            explicacionExperta: n >= 10
              ? '2 × 3 = 6 biderketak gehi 6 €-k 12 € batzen dute zehazki.'
              : 'Bi koadernoak (3 + 3 = 6 €) gehi estutxearen 6 €-ak 12 € batzen dute zehazki.',
          }
        : {
            titulo: `Baskularen Kasua #${n}`,
            textoCaso: 'Museoko albistea: «Jaio berri den txakurkume batek 250 kilogramo pisatu zituen atzo baskulan».',
            referenciaReal: 'Txakurkume batek 300 g eta 1 kg artean pisatzen du.',
            justificacionOpciones: [
              'EZINEZKOA da: 250 kg hartz edo lehoi heldu baten pisua da; txakurkume batek gramo gutxi batzuk edo 1 kg pisatzen du.',
              'POSIBLE da asko jaten badu.',
              'EZINEZKOA da txakurrak ez direlako kg-tan pisatzen.',
            ],
            explicacionExperta: 'Benetako magnitudeak alderatuz, 250 kg guztiz neurrigabea da txakurkume batentzat.',
          };
    } else if (loc === 'ca') {
      out[`g2_det_${n}`] = pos
        ? {
            titulo: `Factura de la Papereria #${n}`,
            textoCaso: 'Tiquet: 2 quaderns a 3 € cadascun i 1 estoig de 6 €. Total pagat: 12 €.',
            ladoDerLabel: 'Total tiquet (12 €)',
            justificacionOpciones: [
              n >= 10 ? 'ÉS POSSIBLE: 2 × 3 = 6 €, i 6 + 6 = 12 € exactes.' : 'ÉS POSSIBLE: 3 + 3 = 6 € pels 2 quaderns, i 6 + 6 = 12 € exactes.',
              'És IMPOSSIBLE perquè 3 + 6 = 9 €.',
              'És IMPOSSIBLE perquè els estoigs valen més.',
            ],
            explicacionExperta: n >= 10
              ? 'La multiplicació 2 × 3 = 6 més 6 € suma exactament 12 €.'
              : 'Sumant els 2 quaderns (3 + 3 = 6 €) més 6 € de l’estoig suma exactament 12 €.',
          }
        : {
            titulo: `Cas de la Bàscula #${n}`,
            textoCaso: 'Notícia de museu: «Un cadell de gos acabat de néixer va pesar ahir 250 quilograms a la bàscula».',
            referenciaReal: 'Un cadell pesa entre 300 g i 1 kg.',
            justificacionOpciones: [
              'ÉS IMPOSSIBLE: 250 kg és el pes d’un ós o d’un lleó adult, un cadell pesa uns pocs grams o 1 kg.',
              'ÉS POSSIBLE si menja molt.',
              'ÉS IMPOSSIBLE perquè els gossos no es pesen en kg.',
            ],
            explicacionExperta: 'Comparant magnituds reals, 250 kg és completament desproporcionat per a un cadell.',
          };
    } else {
      out[`g2_det_${n}`] = pos
        ? {
            titulo: `Factura da Papelaría #${n}`,
            textoCaso: 'Tícket: 2 cadernos a 3 € cada un e 1 estoxo de 6 €. Total pagado: 12 €.',
            ladoDerLabel: 'Total tícket (12 €)',
            justificacionOpciones: [
              n >= 10 ? 'É POSIBLE: 2 × 3 = 6 €, e 6 + 6 = 12 € exactos.' : 'É POSIBLE: 3 + 3 = 6 € polos 2 cadernos, e 6 + 6 = 12 € exactos.',
              'É IMPOSIBLE porque 3 + 6 = 9 €.',
              'É IMPOSIBLE porque os estoxos valen máis.',
            ],
            explicacionExperta: n >= 10
              ? 'A multiplicación 2 × 3 = 6 máis 6 € suma exactamente 12 €.'
              : 'Sumando os 2 cadernos (3 + 3 = 6 €) máis 6 € do estoxo suma exactamente 12 €.',
          }
        : {
            titulo: `Caso da Báscula #${n}`,
            textoCaso: 'Noticia de museo: «Un cadelo recentemente nado pesou onte 250 quilogramos na báscula».',
            referenciaReal: 'Un cadelo pesa entre 300 g e 1 kg.',
            justificacionOpciones: [
              'É IMPOSIBLE: 250 kg é o peso dun oso ou dun león adulto, un cadelo pesa uns poucos gramos ou 1 kg.',
              'É POSIBLE se come moito.',
              'É IMPOSIBLE porque os cans non se pesan en kg.',
            ],
            explicacionExperta: 'Comparando magnitudes reais, 250 kg é completamente desproporcionado para un cadelo.',
          };
    }
  }
  return out;
}

export const GRADE_2_I18N: GradeMultiLocalePatch = {
  eu: {
    salon: {
      g2_salon_1: {
        titulo: 'Itxi Kutxa (1etik 9ra)',
        subtitulo: 'Itxi 1etik 9ra +, − edo dado solteekin',
        objetivoCurricular: 'Buruzko arintasuna 2 dado manipulatuz 1etik 9ra ixteko.',
        reglaCopiloto: 'Probatu ea bi dadoak soltean ixtea edo + eta − bidez konbinatzea komeni den.',
      },
      g2_salon_2: {
        titulo: '50erantz Kartekin',
        subtitulo: 'Kalkulu metatua +10 eta -10ekin',
        objetivoCurricular: 'Hamarreko osoekin buruzko batuketa eta kenketa 50era arte.',
        reglaCopiloto: 'Idatzi metatutakoa jokaldi bakoitzaren ondoren paperean.',
      },
      g2_salon_3: {
        titulo: 'Iparrorratzaren Sudoku 4×4',
        subtitulo: 'Dedukzio logikoa zifrak errepikatu gabe',
        objetivoCurricular: 'Pentsamendu logikoa eta bazterketa sistematikoa.',
        reglaCopiloto: 'Azaldu taldeari zergatik aukeratu duzuen lauki hori.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.s4_b,
      },
      g2_salon_4: {
        titulo: 'Suziri Esploratzailea (Tangrama)',
        subtitulo: 'Konposizio geometrikoa gidekin',
        objetivoCurricular: 'Simetria, bira bisualak eta poligonoen konposizioa.',
        reglaCopiloto: 'Kokatu lehenengo gorputz nagusia eta gero hegalak.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.cohete,
      },
      g2_salon_5: {
        titulo: '18ko Karratu Magikoa',
        subtitulo: 'Orekako batuketen erronka maisua',
        objetivoCurricular: '18ra arteko batuketekin ebazpen estrategikoa.',
        reglaCopiloto: 'Egiaztatu errenkada guztiak Egiaztatu sakatu aurretik.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm3_18,
      },
      g2_salon_6: {
        titulo: 'Ehunekoen Zuzena 999ra arte',
        subtitulo: 'Ordenatu hiru zifrako zenbakiak',
        objetivoCurricular: 'Ehunekoen leku-balioa 999ra arte.',
        reglaCopiloto: 'Konparatu lehenengo ehunekoak fitxan.',
      },
      g2_salon_7: {
        titulo: 'Itxi Kutxa Taktikoa',
        subtitulo: 'Konbinatu batuketak, kenketak edo dado solteak 1etik 9ra',
        objetivoCurricular: 'Malgutasuna batuketa eta kenketekin eta bi dadorekin.',
        reglaCopiloto: 'Erabaki taldean dadoak batu, kendu edo biak bere horretan ixtea komeni den.',
      },
      g2_salon_8: {
        titulo: '15eko Karratu Magikoa',
        subtitulo: 'Lerro guztiek 15 batzen dute',
        objetivoCurricular: 'Hiru batugairen buruzko kalkulua.',
        reglaCopiloto: 'Egiaztatu diagonalak errenkadez eta zutabeez gain.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm3_15,
      },
      g2_salon_9: {
        titulo: 'Iparrorratz Arraina (Tangrama)',
        subtitulo: 'Irudiak erronboidearekin eta bira bisualekin',
        objetivoCurricular: 'Eraldaketa geometriko bisualak planoan.',
        reglaCopiloto: 'Behatu erronboidearen punta inklinatua biratu aurretik.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.pez,
      },
      g2_salon_10: {
        titulo: 'Marinelen 99a',
        subtitulo: 'Partida osoa 99ra arte pasatu gabe',
        objetivoCurricular: 'Hamarreko aldaketadun kalkulu metatua 99ra arte.',
        reglaCopiloto: 'Gorde -10 edo Pasa karta bat putzuak 85 gainditzen duenerako.',
      },
      g2_salon_11: {
        titulo: 'Poligonoak Alde Kopuruaren Arabera',
        subtitulo: 'Hirukiak, laukiak eta pentagonoak',
        objetivoCurricular: 'Poligonoen sailkapena alde eta erpinen arabera.',
        reglaCopiloto: 'Zenbatu aldeak banan-banan seinalatuz.',
        contenedores: [
          { etiqueta: '3 alde', descripcion: '3 erpin' },
          { etiqueta: '4 alde', descripcion: '4 erpin' },
          { etiqueta: '5 alde edo gehiago', descripcion: '5 erpin edo gehiago' },
        ],
        elementos: ['Hiruki ekilateroa', 'Erronboa', 'Pentagonoa', 'Trapezioa', 'Hexagonoa', 'Hiruki zuzena'],
      },
      g2_salon_12: {
        titulo: '2, 5 eta 10aren Taulak',
        subtitulo: 'Sailkatu biderketen emaitzak',
        objetivoCurricular: '2, 5 eta 10aren tauletarako sarrera erregulartasunen bidez.',
        reglaCopiloto: 'Gogoratu zein zifrutan amaitzen diren 5aren eta 10aren multiploak.',
        contenedores: [
          { etiqueta: '2aren Taula Bakarrik', descripcion: '0an eta 5ean amaitzen ez diren bikoitiak' },
          { etiqueta: '5aren Taula', descripcion: '0an edo 5ean amaitzen dira (5ekin zatigarriak)' },
          { etiqueta: '10aren Taula (0an amaitua)', descripcion: 'Hamarreko zehatzak (10ekin zatigarriak)' },
        ],
      },
    },
    flash: buildFlash2('eu'),
    ideal: buildIdeal2('eu'),
    oido: buildOido2('eu'),
    maestro: pickMaestroGrade2('eu'),
    detective: buildDetective2('eu'),
  },
  ca: {
    salon: {
      g2_salon_1: {
        titulo: 'Tanca la Caixa (1 al 9)',
        subtitulo: 'Tanca de l’1 al 9 amb +, − o daus sols',
        objetivoCurricular: 'Agilitat mental manipulant 2 daus per tancar de l’1 al 9.',
        reglaCopiloto: 'Proveu si convé tancar els dos daus sols o combinar-los amb + o −.',
      },
      g2_salon_2: {
        titulo: 'Rumb al 50 amb Cartes',
        subtitulo: 'Càlcul acumulat amb +10 i -10',
        objetivoCurricular: 'Sumes i restes mentals amb desenes completes fins a 50.',
        reglaCopiloto: 'Anoteu l’acumulat després de cada jugada al paper.',
      },
      g2_salon_3: {
        titulo: 'Sudoku 4×4 de la Brúixola',
        subtitulo: 'Deducció lògica sense repetir dígits',
        objetivoCurricular: 'Pensament lògic i descart sistemàtic.',
        reglaCopiloto: 'Expliqueu al grup per què heu triat aquesta casella.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.s4_b,
      },
      g2_salon_4: {
        titulo: 'Coet Explorador (Tangram)',
        subtitulo: 'Composició geomètrica amb guies',
        objetivoCurricular: 'Simetria, girs visuals i composició de polígons.',
        reglaCopiloto: 'Col·loqueu primer el cos central i després les aletes.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.cohete,
      },
      g2_salon_5: {
        titulo: 'Quadrat Màgic del 18',
        subtitulo: 'Repte mestre de sumes en equilibri',
        objetivoCurricular: 'Resolució estratègica amb sumes fins a 18.',
        reglaCopiloto: 'Verifiqueu totes les files abans de prémer Comprovar.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm3_18,
      },
      g2_salon_6: {
        titulo: 'Recta de Centenes fins a 999',
        subtitulo: 'Ordena nombres de tres xifres',
        objetivoCurricular: 'Valor posicional de les centenes fins a 999.',
        reglaCopiloto: 'Compareu primer les centenes a la fitxa.',
      },
      g2_salon_7: {
        titulo: 'Tanca la Caixa Tàctica',
        subtitulo: 'Combina sumes, restes o daus sols de l’1 al 9',
        objetivoCurricular: 'Flexibilitat amb sumes, restes i dos daus.',
        reglaCopiloto: 'Decidiu en equip si convé sumar, restar els daus o tancar-los tal qual.',
      },
      g2_salon_8: {
        titulo: 'Quadrat Màgic del 15',
        subtitulo: 'Totes les línies sumen 15',
        objetivoCurricular: 'Càlcul mental de tres sumands.',
        reglaCopiloto: 'Comproveu les diagonals a més de files i columnes.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm3_15,
      },
      g2_salon_9: {
        titulo: 'Peix Brúixola (Tangram)',
        subtitulo: 'Figures amb romboide i girs visuals',
        objetivoCurricular: 'Transformacions geomètriques visuals en el pla.',
        reglaCopiloto: 'Observeu la punta inclinada del romboide abans de girar-lo.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.pez,
      },
      g2_salon_10: {
        titulo: 'El 99 del Grum',
        subtitulo: 'Partida completa fins a 99 sense passar-se',
        objetivoCurricular: 'Càlcul acumulat amb canvi de desena fins a 99.',
        reglaCopiloto: 'Reserveu una carta de -10 o Passar per quan el pot passi de 85.',
      },
      g2_salon_11: {
        titulo: 'Polígons per Nombre de Costats',
        subtitulo: 'Triangles, quadrilàters i pentàgons',
        objetivoCurricular: 'Classificació de polígons per costats i vèrtexs.',
        reglaCopiloto: 'Compteu els costats assenyalant-los d’un en un.',
        contenedores: [
          { etiqueta: '3 costats', descripcion: '3 vèrtexs' },
          { etiqueta: '4 costats', descripcion: '4 vèrtexs' },
          { etiqueta: '5 o més costats', descripcion: '5 o més vèrtexs' },
        ],
        elementos: ['Triangle equilàter', 'Rombe', 'Pentàgon', 'Trapezi', 'Hexàgon', 'Triangle rectangle'],
      },
      g2_salon_12: {
        titulo: 'Taules del 2, 5 i 10',
        subtitulo: 'Classifica resultats de multiplicar',
        objetivoCurricular: 'Inici a les taules del 2, 5 i 10 mitjançant regularitats.',
        reglaCopiloto: 'Recordeu en quina xifra acaben els múltiples de 5 i els de 10.',
        contenedores: [
          { etiqueta: 'Només Taula del 2', descripcion: 'Parells que no acaben en 0 ni 5' },
          { etiqueta: 'Taula del 5', descripcion: 'Acaben en 0 o en 5 (divisibles per 5)' },
          { etiqueta: 'Taula del 10 (acaba en 0)', descripcion: 'Desenes exactes (divisibles per 10)' },
        ],
      },
    },
    flash: buildFlash2('ca'),
    ideal: buildIdeal2('ca'),
    oido: buildOido2('ca'),
    maestro: pickMaestroGrade2('ca'),
    detective: buildDetective2('ca'),
  },
  gl: {
    salon: {
      g2_salon_1: {
        titulo: 'Pecha a Caixa (1 ao 9)',
        subtitulo: 'Pecha do 1 ao 9 con +, − ou dados soltos',
        objetivoCurricular: 'Axilidade mental manipulando 2 dados para pechar do 1 ao 9.',
        reglaCopiloto: 'Probade se convén pechar os dous dados soltos ou combinalos con + ou −.',
      },
      g2_salon_2: {
        titulo: 'Rumbo ao 50 con Cartas',
        subtitulo: 'Cálculo acumulado con +10 e -10',
        objetivoCurricular: 'Sumas e restas mentais con decenas completas ata 50.',
        reglaCopiloto: 'Anotade o acumulado tras cada xogada no papel.',
      },
      g2_salon_3: {
        titulo: 'Sudoku 4×4 do Compás',
        subtitulo: 'Dedución lóxica sen repetir díxitos',
        objetivoCurricular: 'Pensamento lóxico e descarte sistemático.',
        reglaCopiloto: 'Explicade ao grupo por que escollestes esa casa.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.s4_b,
      },
      g2_salon_4: {
        titulo: 'Foguete Explorador (Tangram)',
        subtitulo: 'Composición xeométrica con guías',
        objetivoCurricular: 'Simetría, xiros visuais e composición de polígonos.',
        reglaCopiloto: 'Colocade primeiro o corpo central e despois as aletas.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.cohete,
      },
      g2_salon_5: {
        titulo: 'Cadrado Máxico do 18',
        subtitulo: 'Reto mestre de sumas en equilibrio',
        objetivoCurricular: 'Resolución estratéxica con sumas ata 18.',
        reglaCopiloto: 'Verificade todas as filas antes de premer Comprobar.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm3_18,
      },
      g2_salon_6: {
        titulo: 'Recta de Centenas ata 999',
        subtitulo: 'Ordena números de tres cifras',
        objetivoCurricular: 'Valor posicional das centenas ata 999.',
        reglaCopiloto: 'Comparade primeiro as centenas na ficha.',
      },
      g2_salon_7: {
        titulo: 'Pecha a Caixa Táctica',
        subtitulo: 'Combina sumas, restas ou dados soltos do 1 ao 9',
        objetivoCurricular: 'Flexibilidade con sumas, restas e dous dados.',
        reglaCopiloto: 'Decidide en equipo se convén sumar, restar os dados ou pechar ambos tal cal.',
      },
      g2_salon_8: {
        titulo: 'Cadrado Máxico do 15',
        subtitulo: 'Todas as liñas suman 15',
        objetivoCurricular: 'Cálculo mental de tres sumandos.',
        reglaCopiloto: 'Comprobade as diagonais ademais de filas e columnas.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm3_15,
      },
      g2_salon_9: {
        titulo: 'Peixe Compás (Tangram)',
        subtitulo: 'Figuras con romboide e xiros visuais',
        objetivoCurricular: 'Transformacións xeométricas visuais no plano.',
        reglaCopiloto: 'Observade a punta inclinada do romboide antes de xiralo.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.pez,
      },
      g2_salon_10: {
        titulo: 'O 99 do Grumete',
        subtitulo: 'Partida completa ata 99 sen pasarse',
        objetivoCurricular: 'Cálculo acumulado con cambio de decena ata 99.',
        reglaCopiloto: 'Reservade unha carta de -10 ou Pasar para cando o bote pase de 85.',
      },
      g2_salon_11: {
        titulo: 'Polígonos por Número de Lados',
        subtitulo: 'Triángulos, cuadriláteros e pentágonos',
        objetivoCurricular: 'Clasificación de polígonos por lados e vértices.',
        reglaCopiloto: 'Contade os lados sinalándoos un a un.',
        contenedores: [
          { etiqueta: '3 lados', descripcion: '3 vértices' },
          { etiqueta: '4 lados', descripcion: '4 vértices' },
          { etiqueta: '5 ou máis lados', descripcion: '5 ou máis vértices' },
        ],
        elementos: ['Triángulo equilátero', 'Rombo', 'Pentágono', 'Trapecio', 'Hexágono', 'Triángulo rectángulo'],
      },
      g2_salon_12: {
        titulo: 'Táboas do 2, 5 e 10',
        subtitulo: 'Clasifica resultados de multiplicar',
        objetivoCurricular: 'Inicio ás táboas do 2, 5 e 10 mediante regularidades.',
        reglaCopiloto: 'Lembrade en que cifra rematan os múltiplos de 5 e os de 10.',
        contenedores: [
          { etiqueta: 'Só Táboa do 2', descripcion: 'Pares que non rematan en 0 nin 5' },
          { etiqueta: 'Táboa do 5', descripcion: 'Rematan en 0 ou en 5 (divisibles por 5)' },
          { etiqueta: 'Táboa do 10 (remata en 0)', descripcion: 'Decenas exactas (divisibles por 10)' },
        ],
      },
    },
    flash: buildFlash2('gl'),
    ideal: buildIdeal2('gl'),
    oido: buildOido2('gl'),
    maestro: pickMaestroGrade2('gl'),
    detective: buildDetective2('gl'),
  },
};
