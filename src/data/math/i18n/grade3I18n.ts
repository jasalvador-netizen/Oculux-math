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

function pickMaestroGrade3(loc: NonDefaultLocale) {
  const out: Record<string, (typeof MAESTRO_I18N_1_3)['eu'][string]> = {};
  for (let i = 1; i <= 12; i += 1) {
    const id = `g3_maestro_${i}`;
    if (MAESTRO_I18N_1_3[loc]?.[id]) out[id] = MAESTRO_I18N_1_3[loc][id];
  }
  return out;
}

function buildFlash3(loc: NonDefaultLocale): Record<string, FlashTextPatch> {
  const out: Record<string, FlashTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const isSub = n % 2 === 1;
    const c = 2 + (n % 3);
    const d = (n % 5) + 1;
    const u = (n % 4) + 2;
    const mult = n <= 6 ? 4 : 5;
    if (loc === 'eu') {
      out[`g3_flash_${n}`] = {
        titulo: isSub ? `Oinarri 10 eta Laukia · ${n}. Flasha` : `Taulak eta 100aren Lagunak · ${n}. Flasha`,
        objetivoCurricular: '999ra arteko subitizazioa eta taulen, bikoitzen eta osagarrien tximista-kalkulua.',
        items: [
          {
            consigna: 'Zein zenbaki ikusi duzu Oinarri 10 blokeetan?',
            explicacion: `${c} ehuneko, ${d} hamarreko eta ${u} bateko dira.`,
          },
          {
            consigna: 'Osatu 100era arte:',
            explicacion: `Batu lehenengo hurrengo hamarrekora eta gero 100era: ${82 - n * 4}.`,
          },
          {
            consigna: 'Erdi zehatza:',
            expresionFlash: `${40 + n * 4}ren erdia`,
            explicacion: `${40 + n * 4}ren erdia ${20 + n * 2} da.`,
          },
          {
            consigna: 'Zenbat lauki itzalduta zeuden?',
            explicacion: 'Zenbatu 10eko errenkada osoak eta batu osatu gabeko azken errenkada.',
          },
          {
            consigna: 'Estimatu biderkadura biribilduz:',
            explicacion: `19 oso gertu dago 20tik; 20 × ${mult} = ${20 * mult}.`,
          },
        ],
      };
    } else if (loc === 'ca') {
      out[`g3_flash_${n}`] = {
        titulo: isSub ? `Base 10 i Graella · Flaix ${n}` : `Taules i Amics del 100 · Flaix ${n}`,
        objetivoCurricular: 'Subitització fins a 999 i càlcul llampec de taules, dobles i complements.',
        items: [
          {
            consigna: 'Quin nombre has vist en blocs Base 10?',
            explicacion: `Són ${c} centenes, ${d} desenes i ${u} unitats.`,
          },
          {
            consigna: 'Completa fins a 100:',
            explicacion: `Suma primer fins a la desena següent i després fins a 100: ${82 - n * 4}.`,
          },
          {
            consigna: 'Meitat exacta:',
            expresionFlash: `Meitat de ${40 + n * 4}`,
            explicacion: `La meitat de ${40 + n * 4} és ${20 + n * 2}.`,
          },
          {
            consigna: 'Quants quadres ombrejats hi havia?',
            explicacion: 'Compta les files completes de 10 i suma-hi l’última fila incompleta.',
          },
          {
            consigna: 'Estima el producte arrodonint:',
            explicacion: `19 és molt a prop de 20; 20 × ${mult} = ${20 * mult}.`,
          },
        ],
      };
    } else {
      out[`g3_flash_${n}`] = {
        titulo: isSub ? `Base 10 e Cuadrícula · Flash ${n}` : `Táboas e Amigos do 100 · Flash ${n}`,
        objetivoCurricular: 'Subitización ata 999 e cálculo lóstrego de táboas, dobres e complementos.',
        items: [
          {
            consigna: 'Que número viches en bloques Base 10?',
            explicacion: `Son ${c} centenas, ${d} decenas e ${u} unidades.`,
          },
          {
            consigna: 'Completa ata 100:',
            explicacion: `Suma primeiro ata a decena seguinte e despois ata 100: ${82 - n * 4}.`,
          },
          {
            consigna: 'Metade exacta:',
            expresionFlash: `Metade de ${40 + n * 4}`,
            explicacion: `A metade de ${40 + n * 4} é ${20 + n * 2}.`,
          },
          {
            consigna: 'Cantos cadros sombreados había?',
            explicacion: 'Conta as filas completas de 10 e suma a última fila incompleta.',
          },
          {
            consigna: 'Estima o produto redondeando:',
            explicacion: `19 está moi preto de 20; 20 × ${mult} = ${20 * mult}.`,
          },
        ],
      };
    }
  }
  return out;
}

function buildIdeal3(loc: NonDefaultLocale): Record<string, IdealTextPatch> {
  return idealMissionsToPatchMap(buildStaticIdealMissions('3º Primaria', loc));
}

function buildOido3(loc: NonDefaultLocale): Record<string, OidoTextPatch> {
  const out: Record<string, OidoTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const isFrac = n % 2 === 0;
    if (loc === 'eu') {
      out[`g3_oido_${n}`] = {
        titulo: `Entzumenezko Nabigazio-Koadernoa #${n}`,
        tematica: isFrac ? 'Zatikiak eta Banaketak' : 'Edukiera eta Biderketa',
        guionAudio: isFrac
          ? 'Itsas jaian enpanada erraldoi bat 8 zati berdinetan moztu zuten. Martak 3 zati jan zituen, Leok 2 zati jan zituen eta mahaiak bi metro luze zituen.'
          : 'Kapitainak ur gezako 5 litroko 4 bidoi eta litro erdiko 2 botila bete zituen astearteko zeharkaldirako.',
        pistasBlocNotas: isFrac
          ? ['Enpanada: 8 zati berdin', 'Marta: 3/8', 'Leo: 2/8', 'Mahaia: 2 m (balio du?)']
          : ['4 bidoi × 5 L', '2 botila × 1/2 L'],
        preguntas: isFrac
          ? [
              { enunciado: 'Zein enpanada-zatiki jan zuten Martaren eta Leoren artean?', explicacion: '3 zortziren + 2 zortziren = 5 zortziren (5/8).' },
              { enunciado: 'Zenbat zati geratu ziren soberan erretiluan?', opciones: ['2 zati', '3 zati', '4 zati'], explicacion: '8 - 5 = 3 zati soberan (3/8).' },
              { enunciado: 'Entzundako zein datu zen datu soberakina?', opciones: ['8 zatiak', 'Mahaiaren 2 metroak', 'Leoren zatiak'], explicacion: 'Mahaiaren luzerak ez du eraginik enpanada zatietan.' },
            ]
          : [
              { enunciado: 'Zenbat litro batzen dituzte 5 litroko 4 bidoiek?', opciones: ['9 litro', '20 litro', '25 litro'], explicacion: '4 × 5 = 20 litro.' },
              { enunciado: 'Zenbat litro osatzen dituzte litro erdiko 2 botilek?', opciones: ['Litro 1', '2 litro', 'Litro erdi'], explicacion: '1/2 + 1/2 = litro 1 oso.' },
              { enunciado: 'Zenbat ur geza daramate guztira?', opciones: ['20 litro', '21 litro', '22 litro'], explicacion: '20 L + 1 L = 21 litro.' },
            ],
      };
    } else if (loc === 'ca') {
      out[`g3_oido_${n}`] = {
        titulo: `Quadern de Bitàcola Auditiu #${n}`,
        tematica: isFrac ? 'Fraccions i Repartiments' : 'Capacitat i Multiplicació',
        guionAudio: isFrac
          ? 'A la festa marinera van tallar una empanada gegant en 8 trossos iguals. La Marta en va menjar 3 trossos, en Leo en va menjar 2 trossos i la taula feia dos metres de llarg.'
          : 'El capità va omplir 4 garrafes de 5 litres d’aigua dolça i 2 ampolles de mig litre per a la travessia de dimarts.',
        pistasBlocNotas: isFrac
          ? ['Empanada: 8 parts iguals', 'Marta: 3/8', 'Leo: 2/8', 'Taula: 2 m (serveix?)']
          : ['4 garrafes × 5 L', '2 ampolles × 1/2 L'],
        preguntas: isFrac
          ? [
              { enunciado: 'Quina fracció d’empanada van menjar entre la Marta i en Leo?', explicacion: '3 vuitens + 2 vuitens = 5 vuitens (5/8).' },
              { enunciado: 'Quants trossos van sobrar a la safata?', opciones: ['2 trossos', '3 trossos', '4 trossos'], explicacion: '8 - 5 = 3 trossos sobrants (3/8).' },
              { enunciado: 'Quina dada escoltada era una dada intrusa?', opciones: ['Els 8 trossos', 'Els 2 metres de la taula', 'Els trossos d’en Leo'], explicacion: 'La longitud de la taula no influeix en els trossos d’empanada.' },
            ]
          : [
              { enunciado: 'Quants litres sumen les 4 garrafes de 5 litres?', opciones: ['9 litres', '20 litres', '25 litres'], explicacion: '4 × 5 = 20 litres.' },
              { enunciado: 'Quants litres formen les 2 ampolles de mig litre?', opciones: ['1 litre', '2 litres', 'Mig litre'], explicacion: '1/2 + 1/2 = 1 litre complet.' },
              { enunciado: 'Quanta aigua dolça porten en total?', opciones: ['20 litres', '21 litres', '22 litres'], explicacion: '20 L + 1 L = 21 litres.' },
            ],
      };
    } else {
      out[`g3_oido_${n}`] = {
        titulo: `Caderno de Bitácora Auditivo #${n}`,
        tematica: isFrac ? 'Fraccións e Repartos' : 'Capacidade e Multiplicación',
        guionAudio: isFrac
          ? 'Na festa mariñeira cortaron unha empanada xigante en 8 anacos iguais. Marta comeu 3 anacos, Leo comeu 2 anacos e a mesa medía dous metros de longo.'
          : 'O capitán encheu 4 garrafas de 5 litros de auga doce e 2 botellas de medio litro para a travesía do martes.',
        pistasBlocNotas: isFrac
          ? ['Empanada: 8 partes iguais', 'Marta: 3/8', 'Leo: 2/8', 'Mesa: 2 m (serve?)']
          : ['4 garrafas × 5 L', '2 botellas × 1/2 L'],
        preguntas: isFrac
          ? [
              { enunciado: 'Que fracción de empanada comeron entre Marta e Leo?', explicacion: '3 oitavos + 2 oitavos = 5 oitavos (5/8).' },
              { enunciado: 'Cantos anacos sobraron na bandexa?', opciones: ['2 anacos', '3 anacos', '4 anacos'], explicacion: '8 - 5 = 3 anacos sobrantes (3/8).' },
              { enunciado: 'Que dato escoitado era un dato intruso?', opciones: ['Os 8 anacos', 'Os 2 metros da mesa', 'Os anacos de Leo'], explicacion: 'A lonxitude da mesa non inflúe nos anacos de empanada.' },
            ]
          : [
              { enunciado: 'Cantos litros suman as 4 garrafas de 5 litros?', opciones: ['9 litros', '20 litros', '25 litros'], explicacion: '4 × 5 = 20 litros.' },
              { enunciado: 'Cantos litros forman as 2 botellas de medio litro?', opciones: ['1 litro', '2 litros', 'Medio litro'], explicacion: '1/2 + 1/2 = 1 litro completo.' },
              { enunciado: 'Canta auga doce levan en total?', opciones: ['20 litros', '21 litros', '22 litros'], explicacion: '20 L + 1 L = 21 litros.' },
            ],
      };
    }
  }
  return out;
}

function buildDetective3(loc: NonDefaultLocale): Record<string, DetectiveTextPatch> {
  const out: Record<string, DetectiveTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const pos = n % 3 === 0;
    if (loc === 'eu') {
      out[`g3_det_${n}`] = pos
        ? {
            titulo: `Sagarren Banaketa #${n}`,
            textoCaso: 'Baratze batean 36 sagar bildu ziren eta 4 saskitan gorde ziren kopuru berarekin: 9 sagar saski bakoitzean.',
            ladoIzqLabel: '4 saski × 9',
            ladoDerLabel: 'Sagar guztira',
            justificacionOpciones: [
              'POSIBLE da: 4 × 9 = 36 sagar zehatz.',
              'EZINEZKOA da 36 ÷ 4 = 8 delako.',
              'Pisuaren datuak falta dira.',
            ],
            explicacionExperta: 'Balantzak 4 × 9 = 36 baieztatzen du bi platertxoetan.',
          }
        : {
            titulo: `Lasterketa Patioan #${n}`,
            textoCaso: 'Kirol-titularra: «3. mailako lasterkariak bira bat eman zion eskolako 200 metroko patioari eta 50 kilometro egin zituen».',
            referenciaReal: 'Bira 1 = 200 m; 50 km 250 bira izango lirateke.',
            justificacionOpciones: [
              'EZINEZKOA da: 50 km 50.000 metro dira, 200 m-ko patioari 250 bira izango lirateke!',
              'POSIBLE da oso azkar korrika egiten badu.',
              'EZINEZKOA da 1 km 10 metro direlako.',
            ],
            explicacionExperta: 'Bihurgailuak erakusten du 50 km = 50.000 m direla, ezinezkoa 200 m-ko bira bakarrarekin.',
          };
    } else if (loc === 'ca') {
      out[`g3_det_${n}`] = pos
        ? {
            titulo: `Repartiment de Pomes #${n}`,
            textoCaso: 'En un hort es van recollir 36 pomes i es van desar en 4 cistells amb la mateixa quantitat: 9 pomes per cistell.',
            ladoIzqLabel: '4 cistells × 9',
            ladoDerLabel: 'Total pomes',
            justificacionOpciones: [
              'ÉS POSSIBLE: 4 × 9 = 36 pomes exactes.',
              'ÉS IMPOSSIBLE perquè 36 ÷ 4 = 8.',
              'Falten dades de pes.',
            ],
            explicacionExperta: 'La balança confirma 4 × 9 = 36 a tots dos plats.',
          }
        : {
            titulo: `Cursa al Pati #${n}`,
            textoCaso: 'Titular esportiu: «La corredora de 3r va fer una volta al pati de l’escola de 200 metres i va recórrer 50 quilòmetres».',
            referenciaReal: '1 volta = 200 m; 50 km serien 250 voltes.',
            justificacionOpciones: [
              'ÉS IMPOSSIBLE: 50 km són 50.000 metres, serien 250 voltes al pati de 200 m!',
              'ÉS POSSIBLE si corre molt de pressa.',
              'ÉS IMPOSSIBLE perquè 1 km són 10 metres.',
            ],
            explicacionExperta: 'El conversor demostra que 50 km = 50.000 m, incompatible amb una sola volta de 200 m.',
          };
    } else {
      out[`g3_det_${n}`] = pos
        ? {
            titulo: `Reparto de Mazás #${n}`,
            textoCaso: 'Nunha horta recolléronse 36 mazás e gardáronse en 4 cestas con igual cantidade: 9 mazás por cesta.',
            ladoIzqLabel: '4 cestas × 9',
            ladoDerLabel: 'Total mazás',
            justificacionOpciones: [
              'É POSIBLE: 4 × 9 = 36 mazás exactas.',
              'É IMPOSIBLE porque 36 ÷ 4 = 8.',
              'Faltan datos de peso.',
            ],
            explicacionExperta: 'A balanza confirma 4 × 9 = 36 en ambos pratos.',
          }
        : {
            titulo: `Carreira no Patio #${n}`,
            textoCaso: 'Titular deportivo: «A corredora de 3.º deu unha volta ao patio do colexio de 200 metros e percorreu 50 quilómetros».',
            referenciaReal: '1 volta = 200 m; 50 km serían 250 voltas.',
            justificacionOpciones: [
              'É IMPOSIBLE: 50 km son 50.000 metros, serían 250 voltas ao patio de 200 m!',
              'É POSIBLE se corre moi rápido.',
              'É IMPOSIBLE porque 1 km son 10 metros.',
            ],
            explicacionExperta: 'O convertedor mostra que 50 km = 50.000 m, incompatible cunha soa volta de 200 m.',
          };
    }
  }
  return out;
}

export const GRADE_3_I18N: GradeMultiLocalePatch = {
  eu: {
    salon: {
      g3_salon_1: {
        titulo: 'Itxi Erabilera Anitzeko Kutxa',
        subtitulo: 'Konbinatu +, −, ×, ÷ edo dado solteak 1etik 9ra',
        objetivoCurricular: 'Arintasuna 4 oinarrizko eragiketekin eta kalkulu konbinatuarekin.',
        reglaCopiloto: 'Kalkulatzaileak egiaztatzen du biderkatzeak, zatitzeak edo dadoak solte uzteak fitxa gehiago desblokeatzen dituen.',
      },
      g3_salon_2: {
        titulo: 'Iparrorratzaren 99a',
        subtitulo: 'Partida estrategikoa 99ra arte karta bereziekin',
        objetivoCurricular: 'Buruzko kalkulu metatua 0-99 tartean.',
        reglaCopiloto: 'Idatzi batuketa partzial bakoitza koadernoan bota aurretik.',
      },
      g3_salon_3: {
        titulo: 'Itsasargiko Sudoku 6×6',
        subtitulo: '1etik 6rako zenbaki-logika 2×3 blokeetan',
        objetivoCurricular: 'Arrazoibide deduktiboa 6×6 lauki-sareetan.',
        reglaCopiloto: 'Bilatu lehenengo hutsune gutxien dituzten errenkadak edo kutxak.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.s6_a,
      },
      g3_salon_4: {
        titulo: 'Oculux Belaontzia (Tangrama)',
        subtitulo: 'Hiruki eta karratuen osaketa gidekin',
        objetivoCurricular: 'Biraketak, translazioak eta azaleren baliokidetasuna.',
        reglaCopiloto: 'Biratu piezak urratsez urrats belak siluetan ahokatu arte.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.barco,
      },
      g3_salon_5: {
        titulo: 'Sailkatu 3, 4 eta 5aren Multiploak',
        subtitulo: 'Biderketa-taulak edukiontzietan',
        objetivoCurricular: '3, 4 eta 5aren multiploak ezagutzea.',
        reglaCopiloto: 'Egiaztatu buruz biderkatuz edo zatituz askatu aurretik.',
        contenedores: [
          { etiqueta: '3aren Taula Bakarrik', descripcion: '3aren multiploak (ez 4arenak ez 5arenak)' },
          { etiqueta: '4aren Taula Bakarrik', descripcion: '4aren multiploak (ez 3arenak ez 5arenak)' },
          { etiqueta: '5aren Taula', descripcion: '5ean edo 0an amaitzen dira (adib. 25, 35)' },
        ],
      },
      g3_salon_6: {
        titulo: 'Zatiki Errazen Zuzena',
        subtitulo: 'Ordenatu laurdenak eta erdiak 0 eta 1 artean',
        objetivoCurricular: 'Zatiki unitario eta propioen ulermen bisuala.',
        reglaCopiloto: 'Marraztu 4 zati berdinetan banatutako barra bat zuen fitxan.',
        etiquetaMax: 'oso 1',
      },
      g3_salon_7: {
        titulo: 'Itxi Kutxa ×2 Txanda',
        subtitulo: 'Txanda bikoitza +, −, ×, ÷ edo eragiketarik gabe',
        objetivoCurricular: '1etik 9ra ixteko eragiketen aukeraketa estrategikoa.',
        reglaCopiloto: 'Konparatu zein konbinaziok uzten dituen aukera gehiago irekita hurrengo jaurtiketarako.',
      },
      g3_salon_8: {
        titulo: '18ko Karratu Magikoa',
        subtitulo: 'Zenbaki-oreka 3×3an',
        objetivoCurricular: 'Kalkulu erlazionalean eta batugaien konpentsazioan trebatzea.',
        reglaCopiloto: 'Egiaztatu errenkadak, zutabeak eta bi diagonalak.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm3_18,
      },
      g3_salon_9: {
        titulo: 'Iparrorratz Arraina Gidarik Gabe',
        subtitulo: 'Tangrama kanpo-ingeradaren bidez',
        objetivoCurricular: 'Ikuspegi espazial autonomoa barne-lerrorik gabe.',
        reglaCopiloto: 'Bilatu non ahokatzen den hiruki handia pieza txikiak jarri aurretik.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.pez,
      },
      g3_salon_10: {
        titulo: '9.999ra arteko Zuzena',
        subtitulo: 'Ordenatu milakoak',
        objetivoCurricular: 'Lau zifrako zenbakien ordenazioa eta konparazioa.',
        reglaCopiloto: 'Begiratu lehenengo milakoei eta gero ehunekoei.',
      },
      g3_salon_11: {
        titulo: '99rako Lehia (Bi Txanda)',
        subtitulo: 'Karta berezien kontrola IAren aurrean',
        objetivoCurricular: 'Aurreratutako plangintza buruzko kalkuluan.',
        reglaCopiloto: 'Gorde Alderantzikatu edo Pasa 99 gainditzea saihesteko.',
      },
      g3_salon_12: {
        titulo: '34ko Karratu Magikoa',
        subtitulo: '4×4ko erronka aurreratua',
        objetivoCurricular: 'Lau terminoren batuketa estrategikoa 34ra arte.',
        reglaCopiloto: 'Hasi dagoeneko hiru zenbaki jarrita dituen errenkadatik.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm4_34,
      },
    },
    flash: buildFlash3('eu'),
    ideal: buildIdeal3('eu'),
    oido: buildOido3('eu'),
    maestro: pickMaestroGrade3('eu'),
    detective: buildDetective3('eu'),
  },
  ca: {
    salon: {
      g3_salon_1: {
        titulo: 'Tanca la Caixa Multipropòsit',
        subtitulo: 'Combina +, −, ×, ÷ o daus sols de l’1 al 9',
        objetivoCurricular: 'Agilitat amb les 4 operacions elementals i càlcul combinat.',
        reglaCopiloto: 'El Calculista comprova si multiplicar, dividir o deixar els daus sols desbloqueja més fitxes.',
      },
      g3_salon_2: {
        titulo: 'El 99 de la Brúixola',
        subtitulo: 'Partida estratègica fins a 99 amb cartes especials',
        objetivoCurricular: 'Càlcul mental acumulat en el rang 0-99.',
        reglaCopiloto: 'Anoteu cada suma parcial al quadern abans de llançar.',
      },
      g3_salon_3: {
        titulo: 'Sudoku 6×6 del Far',
        subtitulo: 'Lògica numèrica de l’1 al 6 en blocs 2×3',
        objetivoCurricular: 'Raonament deductiu en graelles 6×6.',
        reglaCopiloto: 'Busqueu primer files o caixes amb menys espais buits.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.s6_a,
      },
      g3_salon_4: {
        titulo: 'Veler de Navegació (Tangram)',
        subtitulo: 'Composició de triangles i quadrats amb guies',
        objetivoCurricular: 'Girs, translacions i equivalència d’àrees.',
        reglaCopiloto: 'Gireu les peces pas a pas fins a encaixar les veles en la silueta.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.barco,
      },
      g3_salon_5: {
        titulo: 'Classifica Múltiples de 3, 4 i 5',
        subtitulo: 'Taules de multiplicar en contenidors',
        objetivoCurricular: 'Reconeixement de múltiples de 3, 4 i 5.',
        reglaCopiloto: 'Verifiqueu multiplicant o dividint de cap abans de deixar anar.',
        contenedores: [
          { etiqueta: 'Només Taula del 3', descripcion: 'Múltiples de 3 (no de 4 ni 5)' },
          { etiqueta: 'Només Taula del 4', descripcion: 'Múltiples de 4 (no de 3 ni 5)' },
          { etiqueta: 'Taula del 5', descripcion: 'Acaben en 5 o en 0 (ex. 25, 35)' },
        ],
      },
      g3_salon_6: {
        titulo: 'Recta de Fraccions Senzilles',
        subtitulo: 'Ordena quarts i mitjos entre 0 i 1',
        objetivoCurricular: 'Comprensió visual de fraccions unitàries i pròpies.',
        reglaCopiloto: 'Dibuixeu una barra partida en 4 trossos iguals a la vostra fitxa.',
        etiquetaMax: '1 sencer',
      },
      g3_salon_7: {
        titulo: 'Tanca la Caixa ×2 Rondes',
        subtitulo: 'Doble ronda combinant +, −, ×, ÷ o sense operar',
        objetivoCurricular: 'Selecció estratègica d’operacions per tancar de l’1 al 9.',
        reglaCopiloto: 'Compareu quina combinació deixa més opcions obertes per a la tirada següent.',
      },
      g3_salon_8: {
        titulo: 'Quadrat Màgic del 18',
        subtitulo: 'Equilibri numèric en 3×3',
        objetivoCurricular: 'Càlcul relacional i compensació entre sumands.',
        reglaCopiloto: 'Comproveu files, columnes i les dues diagonals.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm3_18,
      },
      g3_salon_9: {
        titulo: 'Peix Brúixola sense Guies',
        subtitulo: 'Tangram per contorn exterior',
        objetivoCurricular: 'Visualització espacial autònoma sense línies internes.',
        reglaCopiloto: 'Busqueu on encaixa el triangle gran abans de col·locar les peces petites.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.pez,
      },
      g3_salon_10: {
        titulo: 'Recta fins a 9.999',
        subtitulo: 'Ordena unitats de miler',
        objetivoCurricular: 'Ordenació i comparació de nombres de quatre xifres.',
        reglaCopiloto: 'Fixeu-vos primer en les unitats de miler i després en les centenes.',
      },
      g3_salon_11: {
        titulo: 'Duel al 99 (Dues Rondes)',
        subtitulo: 'Control de cartes especials davant la IA',
        objetivoCurricular: 'Planificació anticipada en càlcul mental.',
        reglaCopiloto: 'Guardeu l’Invertir o Passar per evitar superar 99.',
      },
      g3_salon_12: {
        titulo: 'Quadrat Màgic del 34',
        subtitulo: 'Desafiament avançat de 4×4',
        objetivoCurricular: 'Suma estratègica de quatre termes fins a 34.',
        reglaCopiloto: 'Comenceu per la fila que ja tingui tres nombres col·locats.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm4_34,
      },
    },
    flash: buildFlash3('ca'),
    ideal: buildIdeal3('ca'),
    oido: buildOido3('ca'),
    maestro: pickMaestroGrade3('ca'),
    detective: buildDetective3('ca'),
  },
  gl: {
    salon: {
      g3_salon_1: {
        titulo: 'Pecha a Caixa Multipropósito',
        subtitulo: 'Combina +, −, ×, ÷ ou dados soltos do 1 ao 9',
        objetivoCurricular: 'Axilidade coas 4 operacións elementais e cálculo combinado.',
        reglaCopiloto: 'Calculista comproba se multiplicar, dividir ou deixar os dados soltos desbloquea máis fichas.',
      },
      g3_salon_2: {
        titulo: 'O 99 do Compás',
        subtitulo: 'Partida estratéxica ata 99 con cartas especiais',
        objetivoCurricular: 'Cálculo mental acumulado no rango 0-99.',
        reglaCopiloto: 'Anotade cada suma parcial no caderno antes de tirar.',
      },
      g3_salon_3: {
        titulo: 'Sudoku 6×6 do Faro',
        subtitulo: 'Lóxica numérica do 1 ao 6 en bloques 2×3',
        objetivoCurricular: 'Razoamento dedutivo en cuadrículas 6×6.',
        reglaCopiloto: 'Buscade primeiro filas ou caixas con menos ocos baleiros.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.s6_a,
      },
      g3_salon_4: {
        titulo: 'Veleiro de Navegación (Tangram)',
        subtitulo: 'Composición de triángulos e cadrados con guías',
        objetivoCurricular: 'Xiros, translacións e equivalencia de áreas.',
        reglaCopiloto: 'Xirade as pezas paso a paso ata encaixar as velas na silueta.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.barco,
      },
      g3_salon_5: {
        titulo: 'Clasifica Múltiplos de 3, 4 e 5',
        subtitulo: 'Táboas de multiplicar en contedores',
        objetivoCurricular: 'Recoñecemento de múltiplos de 3, 4 e 5.',
        reglaCopiloto: 'Verificade multiplicando ou dividindo de cabeza antes de soltar.',
        contenedores: [
          { etiqueta: 'Só Táboa do 3', descripcion: 'Múltiplos de 3 (non de 4 nin 5)' },
          { etiqueta: 'Só Táboa do 4', descripcion: 'Múltiplos de 4 (non de 3 nin 5)' },
          { etiqueta: 'Táboa do 5', descripcion: 'Rematan en 5 ou en 0 (ex. 25, 35)' },
        ],
      },
      g3_salon_6: {
        titulo: 'Recta de Fraccións Sinxelas',
        subtitulo: 'Ordena cuartos e medios entre 0 e 1',
        objetivoCurricular: 'Comprensión visual de fraccións unitarias e propias.',
        reglaCopiloto: 'Debuxade unha barra partida en 4 anacos iguais na vosa ficha.',
        etiquetaMax: '1 enteiro',
      },
      g3_salon_7: {
        titulo: 'Pecha a Caixa ×2 Roldas',
        subtitulo: 'Dobre rolda combinando +, −, ×, ÷ ou sen operar',
        objetivoCurricular: 'Selección estratéxica de operacións para pechar do 1 ao 9.',
        reglaCopiloto: 'Comparade que combinación deixa máis opcións abertas para a seguinte tirada.',
      },
      g3_salon_8: {
        titulo: 'Cadrado Máxico do 18',
        subtitulo: 'Equilibrio numérico en 3×3',
        objetivoCurricular: 'Cálculo relacional e compensación entre sumandos.',
        reglaCopiloto: 'Comprobade filas, columnas e as dúas diagonais.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm3_18,
      },
      g3_salon_9: {
        titulo: 'Peixe Compás sen Guías',
        subtitulo: 'Tangram por contorno exterior',
        objetivoCurricular: 'Visualización espacial autónoma sen liñas internas.',
        reglaCopiloto: 'Buscade onde encaixa o triángulo grande antes de colocar as pezas pequenas.',
        tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.pez,
      },
      g3_salon_10: {
        titulo: 'Recta ata 9.999',
        subtitulo: 'Ordena unidades de milleiro',
        objetivoCurricular: 'Ordenación e comparación de números de catro cifras.',
        reglaCopiloto: 'Fixádevos primeiro nas unidades de milleiro e despois nas centenas.',
      },
      g3_salon_11: {
        titulo: 'Duelo ao 99 (Dúas Roldas)',
        subtitulo: 'Control de cartas especiais fronte á IA',
        objetivoCurricular: 'Planificación anticipada en cálculo mental.',
        reglaCopiloto: 'Gardade o Inverter ou Pasar para evitar superar 99.',
      },
      g3_salon_12: {
        titulo: 'Cadrado Máxico do 34',
        subtitulo: 'Desafío avanzado de 4×4',
        objetivoCurricular: 'Suma estratéxica de catro termos ata 34.',
        reglaCopiloto: 'Empezade pola fila que xa teña tres números colocados.',
        sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm4_34,
      },
    },
    flash: buildFlash3('gl'),
    ideal: buildIdeal3('gl'),
    oido: buildOido3('gl'),
    maestro: pickMaestroGrade3('gl'),
    detective: buildDetective3('gl'),
  },
};
