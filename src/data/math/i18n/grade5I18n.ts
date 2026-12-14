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

function pickMaestroGrade5(loc: NonDefaultLocale) {
  const out: Record<string, (typeof MAESTRO_I18N_4_6)['eu'][string]> = {};
  for (let i = 1; i <= 12; i += 1) {
    const id = `g5_maestro_${i}`;
    if (MAESTRO_I18N_4_6[loc]?.[id]) out[id] = MAESTRO_I18N_4_6[loc][id];
  }
  return out;
}

function buildFlash5(loc: NonDefaultLocale): Record<string, FlashTextPatch> {
  const out: Record<string, FlashTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const isSub = n % 2 === 1;
    const pct = 20 + (n % 4) * 15;
    const base50 = 180 + n * 10;
    const half50 = 90 + n * 5;

    if (loc === 'eu') {
      out[`g5_flash_${n}`] = {
        titulo: isSub ? `Ehunekoak Laukian · ${n}. Flasha` : `Eragiketak eta Hamartarrak · ${n}. Flasha`,
        objetivoCurricular: 'Estimazio hamartarra, ehuneko bisualak (% 10, % 25, % 50) eta kalkulu konbinatua.',
        items: [
          {
            consigna: 'Laukiaren zer ehuneko ikusi duzu koloreztatuta?',
            explicacion: `100 karratuko sarean, karratu bakoitzak % 1 balio du: % ${pct}.`,
          },
          {
            consigna: 'Osatu 10era arte:',
            explicacion: '3,65 + 0,35 = 4, eta 4 + 6 = 10 → 6,35.',
          },
          {
            consigna: 'Kalkulatu % 10 eta % 50:',
            expresionFlash: `${base50} zenbakiaren % 50`,
            explicacion: `% 50 erdi zehatza da: (${base50}) ÷ 2 = ${half50}.`,
          },
          {
            consigna: 'Estimatu buruz biderkadura hamartarra:',
            explicacion: '19,8 ≈ 20; 20 × 5 = 100.',
          },
          {
            consigna: 'Plaka bakoitzak oso 1 eta barra bakoitzak 0,1 balio badu, zer hamartar ikusi duzu?',
            explicacion: '2 oso + 6 hamarren + 4 ehunen = 2,64.',
          },
        ],
      };
    } else if (loc === 'ca') {
      out[`g5_flash_${n}`] = {
        titulo: isSub ? `Percentatges en Graella · Flaix ${n}` : `Operacions i Decimals · Flaix ${n}`,
        objetivoCurricular: 'Estimació decimal, percentatges visuals (10%, 25%, 50%) i càlcul combinat.',
        items: [
          {
            consigna: 'Quin percentatge de la graella has vist acolorit?',
            explicacion: `En una malla de 100 quadrats, cada quadrat val 1%: ${pct}%.`,
          },
          {
            consigna: 'Completa fins a 10:',
            explicacion: '3,65 + 0,35 = 4, i 4 + 6 = 10 → 6,35.',
          },
          {
            consigna: 'Calcula el 10% i el 50%:',
            expresionFlash: `50% de ${base50}`,
            explicacion: `El 50% és la meitat exacta: (${base50}) ÷ 2 = ${half50}.`,
          },
          {
            consigna: 'Estima mentalment el producte decimal:',
            explicacion: '19,8 ≈ 20; 20 × 5 = 100.',
          },
          {
            consigna: 'Si cada placa val 1 sencer i cada barra 0,1, quin decimal has vist?',
            explicacion: '2 sencers + 6 dècimes + 4 centèsimes = 2,64.',
          },
        ],
      };
    } else {
      out[`g5_flash_${n}`] = {
        titulo: isSub ? `Porcentaxes en Cuadrícula · Flash ${n}` : `Operacións e Decimais · Flash ${n}`,
        objetivoCurricular: 'Estimación decimal, porcentaxes visuais (10%, 25%, 50%) e cálculo combinado.',
        items: [
          {
            consigna: 'Que porcentaxe da cuadrícula viches coloreado?',
            explicacion: `Nunha malla de 100 cadrados, cada cadrado vale 1%: ${pct}%.`,
          },
          {
            consigna: 'Completa ata 10:',
            explicacion: '3,65 + 0,35 = 4, e 4 + 6 = 10 → 6,35.',
          },
          {
            consigna: 'Calcula o 10% e o 50%:',
            expresionFlash: `50% de ${base50}`,
            explicacion: `O 50% é a metade exacta: (${base50}) ÷ 2 = ${half50}.`,
          },
          {
            consigna: 'Estima mentalmente o produto decimal:',
            explicacion: '19,8 ≈ 20; 20 × 5 = 100.',
          },
          {
            consigna: 'Se cada placa vale 1 enteiro e cada barra 0,1, que decimal viches?',
            explicacion: '2 enteiros + 6 décimas + 4 centésimas = 2,64.',
          },
        ],
      };
    }
  }
  return out;
}

function buildIdeal5(loc: NonDefaultLocale): Record<string, IdealTextPatch> {
  return idealMissionsToPatchMap(buildStaticIdealMissions('5º Primaria', loc));
}

function buildOido5(loc: NonDefaultLocale): Record<string, OidoTextPatch> {
  const map: Record<string, OidoTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const isEven = n % 2 === 0;
    if (loc === 'eu') {
      map[`g5_oido_${n}`] = isEven
        ? {
            titulo: `Irratiko Buletin Matematikoa #${n}`,
            tematica: 'Ehunekoak eta Grafikoak',
            guionAudio: 'LH 5eko bidaiaren helmuga bozkatu zuten 200 ikasleetatik, ehuneko 50ek mendia aukeratu zuen, ehuneko 25ek hondartza eta gainerakoek hiri historikoa aukeratu zuten.',
            pistasBlocNotas: ['Guztira: 200 ikasle', 'Mendia: % 50', 'Hondartza: % 25', 'Gainerakoa: ?%'],
            preguntas: [
              { enunciado: '200 ikasleen % 25ek hondartza aukeratu bazuten, zenbat ikasle izan ziren?', opciones: ['25 ikasle', '50 ikasle', '100 ikasle'], explicacion: '% 25 laurdena da: 200 ÷ 4 = 50 ikasle.' },
              { enunciado: 'Zer ehuneko adierazten du hiri historikoa aukeratu zuen «gainerakoak»?', opciones: ['% 15', '% 25', '% 35'], explicacion: '% 100 - (% 50 + % 25) = % 25.' },
              { enunciado: 'Zenbat ikaslek bozkatu zuten mendia?', opciones: ['50 ikasle', '100 ikasle', '150 ikasle'], explicacion: '200en % 50 erdia da: 100 ikasle.' },
            ],
          }
        : {
            titulo: `Irratiko Buletin Matematikoa #${n}`,
            tematica: 'Hamartarrak eta Hirurogeitarra',
            guionAudio: 'Txirrindulari batek 2 ordu eta 30 minutuz entrenatu zuen astelehenean, orduko 20 kilometroko batez besteko erritmoan. 1,5 litro ur edan zuen eta gurpil bat zulatu zitzaion 18. kilometroan.',
            pistasBlocNotas: ['Denbora: 2,5 ordu (2 h 30 min)', 'Abiadura: 20 km/h', 'Ura: 1,5 L'],
            preguntas: [
              { enunciado: 'Orduko 20 km-ko abiaduran, zenbat km egin zituen 2 ordu eta erdian?', explicacion: '2 ordu × 20 = 40 km, gehi ordu erdi (10 km) = 50 km.' },
              { enunciado: 'Zenbat minutu dira 2 ordu eta 30 minutu?', explicacion: '2 × 60 + 30 = 150 minutu.' },
              { enunciado: 'Entzundako zein datuk EZ du balio egindako km-ak kalkulatzeko?', opciones: ['2 ordu eta 30 minutuak', '20 km/h abiadura', '1,5 litro urak'], explicacion: 'Edandako ura datu intrusa da distantzia kalkulatzeko.' },
            ],
          };
    } else if (loc === 'ca') {
      map[`g5_oido_${n}`] = isEven
        ? {
            titulo: `Butlletí Matemàtic de Ràdio #${n}`,
            tematica: 'Percentatges i Gràfics',
            guionAudio: 'Dels 200 estudiants que van votar la destinació del viatge de 5è, el 50 per cent va triar muntanya, el 25 per cent va triar platja i la resta va triar ciutat històrica.',
            pistasBlocNotas: ['Total: 200 alumnes', 'Muntanya: 50%', 'Platja: 25%', 'Resta: ?%'],
            preguntas: [
              { enunciado: 'Si el 25% dels 200 estudiants va triar platja, quants alumnes van ser?', opciones: ['25 alumnes', '50 alumnes', '100 alumnes'], explicacion: 'El 25% és la quarta part: 200 ÷ 4 = 50 alumnes.' },
              { enunciado: 'Quin percentatge representa la «resta» que va triar ciutat històrica?', explicacion: '100% - (50% + 25%) = 25%.' },
              { enunciado: 'Quants alumnes van votar muntanya?', opciones: ['50 alumnes', '100 alumnes', '150 alumnes'], explicacion: 'El 50% de 200 és la meitat: 100 alumnes.' },
            ],
          }
        : {
            titulo: `Butlletí Matemàtic de Ràdio #${n}`,
            tematica: 'Decimals i Sexagesimal',
            guionAudio: 'Un ciclista va entrenar 2 hores i 30 minuts dilluns a un ritme mitjà de 20 quilòmetres per hora. Va beure 1,5 litres d’aigua i va punxar una roda al quilòmetre 18.',
            pistasBlocNotas: ['Temps: 2,5 hores (2 h 30 min)', 'Velocitat: 20 km/h', 'Aigua: 1,5 L'],
            preguntas: [
              { enunciado: 'A 20 km per hora, quants km va recórrer en 2 hores i mitja?', explicacion: '2 hores × 20 = 40 km, més mitja hora (10 km) = 50 km.' },
              { enunciado: 'Quants minuts són 2 hores i 30 minuts?', explicacion: '2 × 60 + 30 = 150 minuts.' },
              { enunciado: 'Quina dada escoltada NO serveix per trobar els km recorreguts?', opciones: ['Les 2 hores i 30 min', 'La velocitat de 20 km/h', 'Els 1,5 litres d’aigua'], explicacion: 'L’aigua beguda és una dada intrusa per calcular la distància.' },
            ],
          };
    } else {
      map[`g5_oido_${n}`] = isEven
        ? {
            titulo: `Boletín Matemático de Radio #${n}`,
            tematica: 'Porcentaxes e Gráficos',
            guionAudio: 'Dos 200 estudantes que votaron o destino da viaxe de 5.º, o 50 por cento elixiu montaña, o 25 por cento elixiu praia e o resto elixiu cidade histórica.',
            pistasBlocNotas: ['Total: 200 alumnos', 'Montaña: 50%', 'Praia: 25%', 'Resto: ?%'],
            preguntas: [
              { enunciado: 'Se o 25% dos 200 estudantes elixiu praia, cantos alumnos foron?', opciones: ['25 alumnos', '50 alumnos', '100 alumnos'], explicacion: 'O 25% é a cuarta parte: 200 ÷ 4 = 50 alumnos.' },
              { enunciado: 'Que porcentaxe representa o «resto» que elixiu cidade histórica?', explicacion: '100% - (50% + 25%) = 25%.' },
              { enunciado: 'Cantos alumnos votaron montaña?', opciones: ['50 alumnos', '100 alumnos', '150 alumnos'], explicacion: 'O 50% de 200 é a metade: 100 alumnos.' },
            ],
          }
        : {
            titulo: `Boletín Matemático de Radio #${n}`,
            tematica: 'Decimais e Sexaxesimal',
            guionAudio: 'Un ciclista adestrou 2 horas e 30 minutos o luns a un ritmo medio de 20 quilómetros por hora. Bebeu 1,5 litros de auga e picou unha roda no quilómetro 18.',
            pistasBlocNotas: ['Tempo: 2,5 horas (2 h 30 min)', 'Velocidade: 20 km/h', 'Auga: 1,5 L'],
            preguntas: [
              { enunciado: 'A 20 km por hora, cantos km percorreu en 2 horas e media?', explicacion: '2 horas × 20 = 40 km, máis media hora (10 km) = 50 km.' },
              { enunciado: 'Cantos minutos son 2 horas e 30 minutos?', explicacion: '2 × 60 + 30 = 150 minutos.' },
              { enunciado: 'Que dato escoitado NON serve para achar os km percorridos?', opciones: ['As 2 horas e 30 min', 'A velocidade de 20 km/h', 'Os 1,5 litros de auga'], explicacion: 'A auga bebida é un dato intruso para calcular a distancia.' },
            ],
          };
    }
  }
  return map;
}

function buildDetective5(loc: NonDefaultLocale): Record<string, DetectiveTextPatch> {
  const map: Record<string, DetectiveTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const esPosible = n % 3 === 0;
    if (loc === 'eu') {
      map[`g5_det_${n}`] = esPosible
        ? {
            titulo: `Patinetearen Eskaintza #${n}`,
            textoCaso: 'Egiaztatutako eskaintza: % 25eko deskontua duen 80 €-ko patinete batek 60 € balio du.',
            ladoIzqLabel: '80 € - % 25 (20 €)',
            ladoDerLabel: 'Jaitsitako prezioa',
            justificacionOpciones: [
              'POSIBLE da: 80ren % 25 20 € dira, eta 80 - 20 = 60 €.',
              'EZINEZKOA da 80 - 25 = 55 € direlako.',
              '2z biderkatzea falta da.',
            ],
            explicacionExperta: '% 25 = 80ren 1/4 = 20 €-ko jaitsiera; 80 - 20 = 60 €.',
          }
        : {
            titulo: `Ikastetxearen Altuera #${n}`,
            textoCaso: 'Albiste birala: «3 solairuko eskola-eraikin batek 450 metroko altuera du guztira dronearen arabera».',
            referenciaReal: 'Eskolako solairu bakoitzak 3-4 m inguru neurtzen ditu (3 solairu ≈ 10-12 m).',
            justificacionOpciones: [
              'EZINEZKOA da: 450 m 100 solairu baino gehiagoko etxe orratz baten parekoa da, ez 3ko eskola batena.',
              'POSIBLE da teilatu altua badu.',
              'EZINEZKOA da 450 m 45 cm direlako.',
            ],
            explicacionExperta: '3 solairu × 3,5 m estimatuz ~10,5 m ematen du, 450 m-tik oso urrun (ziur aski 450 cm edo 10,5 m esan nahi zuten).',
          };
    } else if (loc === 'ca') {
      map[`g5_det_${n}`] = esPosible
        ? {
            titulo: `Oferta de Patinet #${n}`,
            textoCaso: 'Oferta comprovada: un patinet de 80 € amb un 25% de descompte costa 60 €.',
            ladoDerLabel: 'Preu rebaixat',
            justificacionOpciones: [
              'ÉS POSSIBLE: el 25% de 80 són 20 €, i 80 - 20 = 60 €.',
              'ÉS IMPOSSIBLE perquè 80 - 25 = 55 €.',
              'Falta multiplicar per 2.',
            ],
            explicacionExperta: '25% = 1/4 de 80 = 20 € de rebaixa; 80 - 20 = 60 €.',
          }
        : {
            titulo: `Altura de l’Escola #${n}`,
            textoCaso: 'Notícia viral: «Un edifici escolar de 3 plantes fa 450 metres d’altura total segons el dron».',
            referenciaReal: 'Cada planta escolar fa uns 3-4 m (3 plantes ≈ 10-12 m).',
            justificacionOpciones: [
              'ÉS IMPOSSIBLE: 450 m equival a un gratacels de més de 100 plantes, no pas a una escola de 3.',
              'ÉS POSSIBLE si té la teulada alta.',
              'ÉS IMPOSSIBLE perquè 450 m són 45 cm.',
            ],
            explicacionExperta: 'Estimar 3 plantes × 3,5 m dona ~10,5 m, molt lluny de 450 m (segurament volien dir 450 cm o 10,5 m).',
          };
    } else {
      map[`g5_det_${n}`] = esPosible
        ? {
            titulo: `Oferta de Patinete #${n}`,
            textoCaso: 'Oferta comprobada: un patinete de 80 € cun 25% de desconto custa 60 €.',
            ladoDerLabel: 'Prezo rebaixado',
            justificacionOpciones: [
              'É POSIBLE: o 25% de 80 son 20 €, e 80 - 20 = 60 €.',
              'É IMPOSIBLE porque 80 - 25 = 55 €.',
              'Falta multiplicar por 2.',
            ],
            explicacionExperta: '25% = 1/4 de 80 = 20 € de rebaixa; 80 - 20 = 60 €.',
          }
        : {
            titulo: `Altura do Colexio #${n}`,
            textoCaso: 'Noticia viral: «Un edificio escolar de 3 plantas mide 450 metros de altura total segundo o dron».',
            referenciaReal: 'Cada planta escolar mide uns 3-4 m (3 plantas ≈ 10-12 m).',
            justificacionOpciones: [
              'É IMPOSIBLE: 450 m equivale a un rañaceos de máis de 100 plantas, non a un colexio de 3.',
              'É POSIBLE se ten tellado alto.',
              'É IMPOSIBLE porque 450 m son 45 cm.',
            ],
            explicacionExperta: 'Estimar 3 plantas × 3,5 m dá ~10,5 m, moi lonxe de 450 m (seguramente quixeron dicir 450 cm ou 10,5 m).',
          };
    }
  }
  return map;
}

const SALON_5: Record<NonDefaultLocale, Record<string, SalonTextPatch>> = {
  eu: {
    g5_salon_1: {
      titulo: 'Itxi Kutxa Hierarkiarekin',
      subtitulo: 'Erabili +, −, ×, ÷ edo dado solteak 1etik 9ra ixteko',
      objetivoCurricular: 'Konbinatoria numerikoa eta buruzko kalkulua 4 eragiketekin.',
      reglaCopiloto: 'Bilatu ea hobe den bi dado solteak ixtea edo konbinatzea fitxa altuak (7, 8, 9) ixteko.',
    },
    g5_salon_2: {
      titulo: '99 Hamartarra (+2.5 eta -1.5 kartak)',
      subtitulo: 'Kalkulu metatua zenbaki hamartarrekin',
      objetivoCurricular: 'Hamartar zehatzen buruzko batuketa eta kenketa.',
      reglaCopiloto: 'Egiaztatzaileak txanda bakoitzean hamarrenen bururakoa berrikusten du.',
    },
    g5_salon_3: {
      titulo: 'Karratu Magikoa 4×4 (34)',
      subtitulo: 'Dürer-en karratu magikoa',
      objetivoCurricular: '4 terminoko kalkulu-estrategiak.',
      reglaCopiloto: 'Egiaztatu 4 errenkadak, 4 zutabeak, diagonalak eta erdiko 2×2 karratua.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm4_34,
    },
    g5_salon_4: {
      titulo: 'Iparrorratz Arraina (Ingurune Hutsa)',
      subtitulo: 'Tangram aurreratua barne-lerrorik gabe',
      objetivoCurricular: 'Transformazio geometrikoak (45°-ko birak eta simetriak).',
      reglaCopiloto: 'Modelizatzaileak hiruki handi bakoitzak hartzen duen azalera estimatzen du mugitu aurretik.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.pez,
    },
    g5_salon_5: {
      titulo: 'Baliokidetzak Zatikia - Hamartarra - %',
      subtitulo: 'Sailkatu adierazpen baliokideak',
      objetivoCurricular: 'Zatikien, hamartarren eta oinarrizko ehunekoen (% 25, % 50, % 75) arteko lotura.',
      reglaCopiloto: 'Gogoratu «ehuneko» hitzak «100ez zatitua» esan nahi duela.',
      contenedores: [
        { etiqueta: 'Laurden Bat (0,25 = % 25)', descripcion: '4 zatitik 1' },
        { etiqueta: 'Erdia (0,50 = % 50)', descripcion: '2 zatitik 1' },
        { etiqueta: 'Hiru Laurden (0,75 = % 75)', descripcion: '4 zatitik 3' },
      ],
    },
    g5_salon_6: {
      titulo: 'Zuzen Mistoa: Zatikiak eta Hamartarrak',
      subtitulo: 'Ordenatu 0tik 2ra formatuak konbinatuz',
      objetivoCurricular: 'Zatikia hamartarrera buruz bihurtzea ordenatzeko.',
      reglaCopiloto: 'Pasatu zatiki guztiak zenbaki hamartarrera zuen paperean ordenatu aurretik.',
    },
    g5_salon_7: {
      titulo: 'Nabigatzailearen Sudoku 9×9',
      subtitulo: '1-9 zenbaki-logika osoa',
      objetivoCurricular: '9×9 sareten ebazpen sistematikoa.',
      reglaCopiloto: 'Markatu buruz hautagai posibleak digitu bat finkatu aurretik.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.s9_a,
    },
    g5_salon_8: {
      titulo: 'Itsasargiko Etxea Gidarik Gabe',
      subtitulo: 'Tangrama kanpo-siluetaren bidez',
      objetivoCurricular: 'Irudi konposatuen espazio-bistaratzea.',
      reglaCopiloto: 'Identifikatu karratuaren eta erronboidearen arteko tamaina-erlazioa.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.casa,
    },
    g5_salon_9: {
      titulo: 'Azalera eta Masa Unitateak',
      subtitulo: 'Sailkatu neurri baliokideak',
      objetivoCurricular: 'Baliokidetasun metrikoak eta hirurogeitarrak.',
      reglaCopiloto: 'Egiaztatu zenbat zero edo leku hamartar dauden unitate batetik bestera.',
      contenedores: [
        { etiqueta: '0,5 kg-ren baliokidea (500 g)', descripcion: 'Kilogramo erdia' },
        { etiqueta: '2,5 m-ren baliokidea (250 cm)', descripcion: 'Bi metro eta erdi' },
        { etiqueta: '1,5 h-ren baliokidea (90 min)', descripcion: 'Ordu eta erdi' },
      ],
      elementos: ['500 gramo', '250 cm', '90 minutu', '1/2 kg', '2.500 mm', '1 h 30 min'],
    },
    g5_salon_10: {
      titulo: '99 Hamartarra (2 Txanda)',
      subtitulo: 'Estrategia hamartarrekin IAren aurka',
      objetivoCurricular: 'Arintasuna hamarrenekin eta ehunenekin buruzko kalkuluan.',
      reglaCopiloto: 'Aprobetxatu +2.5 eta -1.5 99ko muga saihesteko.',
    },
    g5_salon_11: {
      titulo: 'Itxi Kutxa ×3 Txanda',
      subtitulo: 'Eragiketa-erresistentzia 1etik 9ra',
      objetivoCurricular: '2 dadorekin konbinazioen kalkulu arina.',
      reglaCopiloto: 'Saiatu lehenengo 9, 8 eta 7 ixten konbinazio bateragarriak ateratzen direnean.',
    },
    g5_salon_12: {
      titulo: 'Suziri Aurreratua Gidarik Gabe',
      subtitulo: 'Tangram maisua ingurunearen bidez',
      objetivoCurricular: '5 poligonoren osaketa zehatza barne-laguntzarik gabe.',
      reglaCopiloto: 'Egiaztatzaileak ikuskatzen du ertz bat bera ere ez dadila ingurunetik atera.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.cohete,
    },
  },
  ca: {
    g5_salon_1: {
      titulo: 'Tanca la Caixa amb Jerarquia',
      subtitulo: 'Fes servir +, −, ×, ÷ o daus sols per tancar de l’1 al 9',
      objetivoCurricular: 'Combinatòria numèrica i càlcul mental amb les 4 operacions.',
      reglaCopiloto: 'Busqueu si és millor tancar els dos daus sols o combinar-los per tancar fitxes altes (7, 8, 9).',
    },
    g5_salon_2: {
      titulo: 'El 99 Decimal (Cartes +2.5 i -1.5)',
      subtitulo: 'Càlcul acumulat amb nombres decimals',
      objetivoCurricular: 'Suma i resta mental de decimals exactes.',
      reglaCopiloto: 'El Verificador revisa el transport de dècimes a cada torn.',
    },
    g5_salon_3: {
      titulo: 'Quadrat Màgic 4×4 (34)',
      subtitulo: 'Quadrat màgic de Dürer',
      objetivoCurricular: 'Estratègies de càlcul amb 4 termes.',
      reglaCopiloto: 'Comproveu les 4 files, 4 columnes, diagonals i el quadrat central 2×2.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm4_34,
    },
    g5_salon_4: {
      titulo: 'Peix Brúixola (Contorn Pur)',
      subtitulo: 'Tangram avançat sense línies internes',
      objetivoCurricular: 'Transformacions geomètriques (girs de 45° i simetries).',
      reglaCopiloto: 'El Modelitzador estima quina àrea ocupa cada triangle gran abans de moure’l.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.pez,
    },
    g5_salon_5: {
      titulo: 'Equivalències Fracció - Decimal - %',
      subtitulo: 'Classifica expressions equivalents',
      objetivoCurricular: 'Connexió entre fraccions, decimals i percentatges bàsics (25%, 50%, 75%).',
      reglaCopiloto: 'Recordeu que «per cent» vol dir «partit per 100».',
      contenedores: [
        { etiqueta: 'Un Quart (0,25 = 25%)', descripcion: '1 de cada 4 parts' },
        { etiqueta: 'La Meitat (0,50 = 50%)', descripcion: '1 de cada 2 parts' },
        { etiqueta: 'Tres Quarts (0,75 = 75%)', descripcion: '3 de cada 4 parts' },
      ],
    },
    g5_salon_6: {
      titulo: 'Recta Mixta: Fraccions i Decimals',
      subtitulo: 'Ordena del 0 al 2 combinant formats',
      objetivoCurricular: 'Conversió mental de fracció a decimal per ordenar.',
      reglaCopiloto: 'Passeu totes les fraccions a nombre decimal al vostre paper abans d’ordenar.',
    },
    g5_salon_7: {
      titulo: 'Sudoku 9×9 del Navegant',
      subtitulo: 'Lògica numèrica completa 1-9',
      objetivoCurricular: 'Resolució sistemàtica de graelles 9×9.',
      reglaCopiloto: 'Marqueu mentalment els candidats possibles abans de fixar un dígit.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.s9_a,
    },
    g5_salon_8: {
      titulo: 'Casa del Far sense Guies',
      subtitulo: 'Tangram per silueta exterior',
      objetivoCurricular: 'Visualització espacial de figures compostes.',
      reglaCopiloto: 'Identifiqueu la relació de mida entre el quadrat i el romboide.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.casa,
    },
    g5_salon_9: {
      titulo: 'Unitats de Superfície i Massa',
      subtitulo: 'Classifica mesures equivalents',
      objetivoCurricular: 'Equivalències mètriques i sexagesimals.',
      reglaCopiloto: 'Comproveu quants zeros o llocs decimals separen cada unitat.',
      contenedores: [
        { etiqueta: 'Equival a 0,5 kg (500 g)', descripcion: 'Mig quilogram' },
        { etiqueta: 'Equival a 2,5 m (250 cm)', descripcion: 'Dos metres i mig' },
        { etiqueta: 'Equival a 1,5 h (90 min)', descripcion: 'Hora i mitja' },
      ],
      elementos: ['500 grams', '250 cm', '90 minuts', '1/2 kg', '2.500 mm', '1 h 30 min'],
    },
    g5_salon_10: {
      titulo: 'El 99 Decimal (2 Rondes)',
      subtitulo: 'Estratègia amb decimals contra la IA',
      objetivoCurricular: 'Agilitat amb dècimes i centèsimes en càlcul mental.',
      reglaCopiloto: 'Aprofiteu +2.5 i -1.5 per esquivar el límit de 99.',
    },
    g5_salon_11: {
      titulo: 'Tanca la Caixa ×3 Rondes',
      subtitulo: 'Resistència operacional de l’1 al 9',
      objetivoCurricular: 'Càlcul àgil de combinacions amb 2 daus.',
      reglaCopiloto: 'Busqueu tancar primer 9, 8 i 7 sempre que surtin combinacions compatibles.',
    },
    g5_salon_12: {
      titulo: 'Coet Avançat sense Guies',
      subtitulo: 'Tangram mestre per contorn',
      objetivoCurricular: 'Composició precisa de 5 polígons sense suports interns.',
      reglaCopiloto: 'El Verificador comprova que cap vora sobresurti del contorn.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.cohete,
    },
  },
  gl: {
    g5_salon_1: {
      titulo: 'Pecha a Caixa con Xerarquía',
      subtitulo: 'Usa +, −, ×, ÷ ou dados soltos para pechar do 1 ao 9',
      objetivoCurricular: 'Combinatoria numérica e cálculo mental coas 4 operacións.',
      reglaCopiloto: 'Buscade se é mellor pechar os dous dados soltos ou combinalos para pechar fichas altas (7, 8, 9).',
    },
    g5_salon_2: {
      titulo: 'O 99 Decimal (Cartas +2.5 e -1.5)',
      subtitulo: 'Cálculo acumulado con números decimais',
      objetivoCurricular: 'Suma e resta mental de decimais exactos.',
      reglaCopiloto: 'Verificador revisa o carrexo de décimas en cada quenda.',
    },
    g5_salon_3: {
      titulo: 'Cadrado Máxico 4×4 (34)',
      subtitulo: 'Cadrado máxico de Durero',
      objetivoCurricular: 'Estratexias de cálculo con 4 termos.',
      reglaCopiloto: 'Comprobade as 4 filas, 4 columnas, diagonais e o cadrado central 2×2.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm4_34,
    },
    g5_salon_4: {
      titulo: 'Peixe Compás (Contorno Puro)',
      subtitulo: 'Tangram avanzado sen liñas internas',
      objetivoCurricular: 'Transformacións xeométricas (xiros de 45° e simetrías).',
      reglaCopiloto: 'Modelizador estima que área ocupa cada triángulo grande antes de movelo.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.pez,
    },
    g5_salon_5: {
      titulo: 'Equivalencias Fracción - Decimal - %',
      subtitulo: 'Clasifica expresións equivalentes',
      objetivoCurricular: 'Conexión entre fraccións, decimais e porcentaxes básicas (25%, 50%, 75%).',
      reglaCopiloto: 'Lembrade que «por cento» significa «partido por 100».',
      contenedores: [
        { etiqueta: 'Un Cuarto (0,25 = 25%)', descripcion: '1 de cada 4 partes' },
        { etiqueta: 'A Metade (0,50 = 50%)', descripcion: '1 de cada 2 partes' },
        { etiqueta: 'Tres Cuartos (0,75 = 75%)', descripcion: '3 de cada 4 partes' },
      ],
    },
    g5_salon_6: {
      titulo: 'Recta Mixta: Fraccións e Decimais',
      subtitulo: 'Ordena do 0 ao 2 combinando formatos',
      objetivoCurricular: 'Conversión mental de fracción a decimal para ordenar.',
      reglaCopiloto: 'Pasade todas as fraccións a número decimal no voso papel antes de ordenar.',
    },
    g5_salon_7: {
      titulo: 'Sudoku 9×9 do Navegante',
      subtitulo: 'Lóxica numérica completa 1-9',
      objetivoCurricular: 'Resolución sistemática de cuadrículas 9×9.',
      reglaCopiloto: 'Marcade mentalmente os candidatos posibles antes de fixar un díxito.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.s9_a,
    },
    g5_salon_8: {
      titulo: 'Casa do Faro sen Guías',
      subtitulo: 'Tangram por silueta exterior',
      objetivoCurricular: 'Visualización espacial de figuras compostas.',
      reglaCopiloto: 'Identificade a relación de tamaño entre o cadrado e o romboide.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.casa,
    },
    g5_salon_9: {
      titulo: 'Unidades de Superficie e Masa',
      subtitulo: 'Clasifica medidas equivalentes',
      objetivoCurricular: 'Equivalencias métricas e sexaxesimais.',
      reglaCopiloto: 'Comprobade cantos ceros ou lugares decimais separan cada unidade.',
      contenedores: [
        { etiqueta: 'Equivale a 0,5 kg (500 g)', descripcion: 'Medio quilogramo' },
        { etiqueta: 'Equivale a 2,5 m (250 cm)', descripcion: 'Dous metros e medio' },
        { etiqueta: 'Equivale a 1,5 h (90 min)', descripcion: 'Hora e media' },
      ],
      elementos: ['500 gramos', '250 cm', '90 minutos', '1/2 kg', '2.500 mm', '1 h 30 min'],
    },
    g5_salon_10: {
      titulo: 'O 99 Decimal (2 Roldas)',
      subtitulo: 'Estratexia con decimais contra a IA',
      objetivoCurricular: 'Axilidade con décimas e centésimas en cálculo mental.',
      reglaCopiloto: 'Aproveitade +2.5 e -1.5 para esquivar o límite de 99.',
    },
    g5_salon_11: {
      titulo: 'Pecha a Caixa ×3 Roldas',
      subtitulo: 'Resistencia operacional do 1 ao 9',
      objetivoCurricular: 'Cálculo áxil de combinacións con 2 dados.',
      reglaCopiloto: 'Buscade pechar primeiro 9, 8 e 7 sempre que saian combinacións compatibles.',
    },
    g5_salon_12: {
      titulo: 'Foguete Avanzado sen Guías',
      subtitulo: 'Tangram mestre por contorno',
      objetivoCurricular: 'Composición precisa de 5 polígonos sen apoios internos.',
      reglaCopiloto: 'Verificador revisa que ningún bordo sobresaia do contorno.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.cohete,
    },
  },
};

export const GRADE_5_I18N: GradeMultiLocalePatch = {
  eu: {
    salon: SALON_5.eu,
    flash: buildFlash5('eu'),
    ideal: buildIdeal5('eu'),
    oido: buildOido5('eu'),
    maestro: pickMaestroGrade5('eu'),
    detective: buildDetective5('eu'),
  },
  ca: {
    salon: SALON_5.ca,
    flash: buildFlash5('ca'),
    ideal: buildIdeal5('ca'),
    oido: buildOido5('ca'),
    maestro: pickMaestroGrade5('ca'),
    detective: buildDetective5('ca'),
  },
  gl: {
    salon: SALON_5.gl,
    flash: buildFlash5('gl'),
    ideal: buildIdeal5('gl'),
    oido: buildOido5('gl'),
    maestro: pickMaestroGrade5('gl'),
    detective: buildDetective5('gl'),
  },
};
