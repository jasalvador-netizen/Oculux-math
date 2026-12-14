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

function pickMaestroGrade6(loc: NonDefaultLocale) {
  const out: Record<string, (typeof MAESTRO_I18N_4_6)['eu'][string]> = {};
  for (let i = 1; i <= 12; i += 1) {
    const id = `g6_maestro_${i}`;
    if (MAESTRO_I18N_4_6[loc]?.[id]) out[id] = MAESTRO_I18N_4_6[loc][id];
  }
  return out;
}

function buildFlash6(loc: NonDefaultLocale): Record<string, FlashTextPatch> {
  const out: Record<string, FlashTextPatch> = {};
  const roots = [36, 49, 64, 81, 100, 121];
  const rootVals = [6, 7, 8, 9, 10, 11];
  for (let n = 1; n <= 12; n += 1) {
    const isSub = n % 2 === 1;
    const baseSq = 3 + (n % 6);
    const rv = rootVals[n % 6];
    const ra = roots[n % 6];

    if (loc === 'eu') {
      out[`g6_flash_${n}`] = {
        titulo: isSub ? `Ehunekoen eta Berreturen Subitizazioa · ${n}. Flasha` : `Estimazioa, Osoak eta Erroak · ${n}. Flasha`,
        objetivoCurricular: 'Ehunekoen, berreturen, zenbaki osoen eta estimazioen buruzko kalkulu azkarra.',
        items: [
          {
            consigna: 'Zein zatiki laburtezinek adierazten du itzaldutako eremua?',
            explicacion: isSub ? '100etik 25 = % 25 = 1/4.' : '100etik 75 = % 75 = 3/4.',
          },
          {
            consigna: 'Kalkulatu buruz berretura:',
            explicacion: `Karratura igotzea bere buruaz biderkatzea da: ${baseSq} × ${baseSq} = ${baseSq ** 2}.`,
          },
          {
            consigna: 'Zenbaki osoen arteko jauzia:',
            expresionFlash: `-${n + 2} °C-tik +${n + 3} °C-ra...`,
            explicacion: `-${n + 2}tik 0ra ${n + 2} daude, eta 0tik +${n + 3}ra ${n + 3} daude: guztira ${2 * n + 5} °C.`,
          },
          {
            consigna: 'Estimatu % 20 azkar:',
            explicacion: '250 ÷ 5 = 50 (% 20 1/5en baliokidea da).',
          },
          {
            consigna: 'Estimatu erakutsitako azaleraren erro karratu zehatza:',
            explicacion: `${rv}² = ${ra}.`,
          },
        ],
      };
    } else if (loc === 'ca') {
      out[`g6_flash_${n}`] = {
        titulo: isSub ? `Subitització Percentual i Potències · Flaix ${n}` : `Estimació, Enters i Arrels · Flaix ${n}`,
        objetivoCurricular: 'Càlcul mental veloç de percentatges, potències, enters i estimacions.',
        items: [
          {
            consigna: 'Quina fracció irreductible representa la zona ombrejada?',
            explicacion: isSub ? '25 de 100 = 25% = 1/4.' : '75 de 100 = 75% = 3/4.',
          },
          {
            consigna: 'Calcula mentalment la potència:',
            explicacion: `Elevar al quadrat és multiplicar per si mateix: ${baseSq} × ${baseSq} = ${baseSq ** 2}.`,
          },
          {
            consigna: 'Salt entre nombres enters:',
            expresionFlash: `De -${n + 2} °C a +${n + 3} °C hi ha...`,
            explicacion: `Des de -${n + 2} fins a 0 hi ha ${n + 2}, i de 0 a +${n + 3} hi ha ${n + 3}: total ${2 * n + 5} °C.`,
          },
          {
            consigna: 'Estima el 20% ràpid:',
            explicacion: '250 ÷ 5 = 50 (el 20% equival a 1/5).',
          },
          {
            consigna: 'Estima l’arrel quadrada exacta de l’àrea mostrada:',
            explicacion: `${rv}² = ${ra}.`,
          },
        ],
      };
    } else {
      out[`g6_flash_${n}`] = {
        titulo: isSub ? `Subitización Porcentual e Potencias · Flash ${n}` : `Estimación, Enteiros e Raíces · Flash ${n}`,
        objetivoCurricular: 'Cálculo mental veloz de porcentaxes, potencias, enteiros e estimacións.',
        items: [
          {
            consigna: 'Que fracción irredutible representa a zona sombreada?',
            explicacion: isSub ? '25 de 100 = 25% = 1/4.' : '75 de 100 = 75% = 3/4.',
          },
          {
            consigna: 'Calcula mentalmente a potencia:',
            explicacion: `Elevar ao cadrado é multiplicar por si mesmo: ${baseSq} × ${baseSq} = ${baseSq ** 2}.`,
          },
          {
            consigna: 'Salto entre números enteiros:',
            expresionFlash: `De -${n + 2} °C a +${n + 3} °C hai...`,
            explicacion: `Desde -${n + 2} ata 0 hai ${n + 2}, e de 0 a +${n + 3} hai ${n + 3}: total ${2 * n + 5} °C.`,
          },
          {
            consigna: 'Estima o 20% rápido:',
            explicacion: '250 ÷ 5 = 50 (o 20% equivale a 1/5).',
          },
          {
            consigna: 'Estima a raíz cadrada exacta da área mostrada:',
            explicacion: `${rv}² = ${ra}.`,
          },
        ],
      };
    }
  }
  return out;
}

function buildIdeal6(loc: NonDefaultLocale): Record<string, IdealTextPatch> {
  return idealMissionsToPatchMap(buildStaticIdealMissions('6º Primaria', loc));
}

function buildOido6(loc: NonDefaultLocale): Record<string, OidoTextPatch> {
  const map: Record<string, OidoTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const isEven = n % 2 === 0;
    if (loc === 'eu') {
      map[`g6_oido_${n}`] = isEven
        ? {
            titulo: `Audio-Txosten Zientifikoa #${n}`,
            tematica: 'Estatistika eta Batez Bestekoa',
            guionAudio: 'Estazio polarrean 4 egunez neurtutako tenperatura minimoak hauek izan ziren: minus 4 gradu astelehenean, minus 2 gradu asteartean, 0 gradu asteazkenean eta plus 2 gradu ostegunean.',
            pistasBlocNotas: ['Astel.: -4 °C', 'Astear.: -2 °C', 'Asteaz.: 0 °C', 'Osteg.: +2 °C'],
            preguntas: [
              { enunciado: 'Zein da tenperatura-aldea asteleheneko -4 °C eta osteguneko +2 °C artean?', explicacion: '-4tik +2ra 4 + 2 = 6 graduko igoera dago.' },
              { enunciado: 'Zein izan zen 4 egunetako batez besteko tenperatura?', explicacion: 'Batura (-4 + -2 + 0 + 2) = -4; -4 ÷ 4 egun = -1 °C.' },
              { enunciado: 'Zein egunetan egin zuen hotz gehien?', opciones: ['Osteguna', 'Asteartea', 'Astelehena, -4 °C'], explicacion: '-4 urrunago dago 0tik ezkerraldera.' },
            ],
          }
        : {
            titulo: `Audio-Txosten Zientifikoa #${n}`,
            tematica: 'Bolumena, Ehunekoak eta Osoak',
            guionAudio: 'Ortoedro formako igerileku batek 10 metro luze, 5 metro zabal eta 2 metro sakon ditu. Gaur bere edukiera osoaren ehuneko 80an dago beteta.',
            pistasBlocNotas: ['10 m × 5 m × 2 m', '% 80an beteta', '1 m³ = 1.000 L'],
            preguntas: [
              { enunciado: 'Zein da igerilekuaren guztizko bolumena metro kubikotan?', explicacion: '10 × 5 × 2 = 100 m³.' },
              { enunciado: 'Bere edukieraren % 80an badago, zenbat m³ ur ditu gaur?', explicacion: '100 m³-ren % 80 80 m³ dira.' },
              { enunciado: 'Zenbat m³ falta dira guztiz betetzeko?', explicacion: '100 - 80 = 20 m³ falta dira.' },
            ],
          };
    } else if (loc === 'ca') {
      map[`g6_oido_${n}`] = isEven
        ? {
            titulo: `Despatx Científic d’Àudio #${n}`,
            tematica: 'Estadística i Mitjana',
            guionAudio: 'Les temperatures mínimes registrades durant 4 dies a l’estació polar van ser: menys 4 graus dilluns, menys 2 graus dimarts, 0 graus dimecres i més 2 graus dijous.',
            pistasBlocNotas: ['Dll: -4 °C', 'Dmt: -2 °C', 'Dmc: 0 °C', 'Djs: +2 °C'],
            preguntas: [
              { enunciado: 'Quina és la diferència de temperatura entre els -4 °C de dilluns i els +2 °C de dijous?', explicacion: 'De -4 a +2 hi ha 4 + 2 = 6 graus de pujada.' },
              { enunciado: 'Quina va ser la temperatura mitjana dels 4 dies?', explicacion: 'Suma (-4 + -2 + 0 + 2) = -4; -4 ÷ 4 dies = -1 °C.' },
              { enunciado: 'Quin dia va fer més fred?', opciones: ['Dijous', 'Dimarts', 'Dilluns amb -4 °C'], explicacion: '-4 és més allunyat cap a l’esquerra del 0.' },
            ],
          }
        : {
            titulo: `Despatx Científic d’Àudio #${n}`,
            tematica: 'Volum, Percentatges i Enters',
            guionAudio: 'Una piscina ortoèdrica fa 10 metres de llarg, 5 metres d’ample i 2 metres de profunditat. Avui és plena al 80 per cent de la seva capacitat total.',
            pistasBlocNotas: ['10 m × 5 m × 2 m', 'Plena al 80%', '1 m³ = 1.000 L'],
            preguntas: [
              { enunciado: 'Quin és el volum total de la piscina en metres cúbics?', explicacion: '10 × 5 × 2 = 100 m³.' },
              { enunciado: 'Si és al 80% de la seva capacitat, quants m³ d’aigua té avui?', explicacion: 'El 80% de 100 m³ són 80 m³.' },
              { enunciado: 'Quants m³ falten per omplir-la del tot?', explicacion: '100 - 80 = 20 m³ faltants.' },
            ],
          };
    } else {
      map[`g6_oido_${n}`] = isEven
        ? {
            titulo: `Despacho Científico de Audio #${n}`,
            tematica: 'Estatística e Media',
            guionAudio: 'As temperaturas mínimas rexistradas durante 4 días na estación polar foron: menos 4 graos o luns, menos 2 graos o martes, 0 graos o mércores e máis 2 graos o xoves.',
            pistasBlocNotas: ['Lun: -4 °C', 'Mar: -2 °C', 'Mér: 0 °C', 'Xov: +2 °C'],
            preguntas: [
              { enunciado: 'Cal é a diferenza de temperatura entre os -4 °C do luns e os +2 °C do xoves?', explicacion: 'De -4 a +2 hai 4 + 2 = 6 graos de subida.' },
              { enunciado: 'Cal foi a temperatura media dos 4 días?', explicacion: 'Suma (-4 + -2 + 0 + 2) = -4; -4 ÷ 4 días = -1 °C.' },
              { enunciado: 'Que día fixo máis frío?', opciones: ['Xoves', 'Martes', 'Luns con -4 °C'], explicacion: '-4 está máis afastado cara á esquerda do 0.' },
            ],
          }
        : {
            titulo: `Despacho Científico de Audio #${n}`,
            tematica: 'Volume, Porcentaxes e Enteiros',
            guionAudio: 'Unha piscina ortoedro mide 10 metros de longo, 5 metros de ancho e 2 metros de profundidade. Hoxe está chea ao 80 por cento da súa capacidade total.',
            pistasBlocNotas: ['10 m × 5 m × 2 m', 'Chea ao 80%', '1 m³ = 1.000 L'],
            preguntas: [
              { enunciado: 'Cal é o volume total da piscina en metros cúbicos?', explicacion: '10 × 5 × 2 = 100 m³.' },
              { enunciado: 'Se está ao 80% da súa capacidade, cantos m³ de auga ten hoxe?', explicacion: 'O 80% de 100 m³ son 80 m³.' },
              { enunciado: 'Cantos m³ faltan para enchela por completo?', explicacion: '100 - 80 = 20 m³ faltantes.' },
            ],
          };
    }
  }
  return map;
}

function buildDetective6(loc: NonDefaultLocale): Record<string, DetectiveTextPatch> {
  const map: Record<string, DetectiveTextPatch> = {};
  for (let n = 1; n <= 12; n += 1) {
    const esPosible = n % 3 === 0;
    if (loc === 'eu') {
      map[`g6_det_${n}`] = esPosible
        ? {
            titulo: `Akuarioaren Edukiera #${n}`,
            textoCaso: '50 cm × 30 cm × 40 cm-ko akuario angeluzuzen batek 60 litro ur ditu zehazki ertzeraino betetzen denean.',
            referenciaReal: '50 × 30 × 40 = 60.000 cm³ = 60 dm³ = 60 L.',
            justificacionOpciones: [
              'POSIBLE da: 50×30×40 = 60.000 cm³, eta horiek 60 dm³ = 60 litro dira.',
              'EZINEZKOA da 600 litro izan beharko liratekeelako.',
              'Kristalaren lodiera jakitea falta da.',
            ],
            explicacionExperta: 'Bihurgailuak erakusten du 60.000 cm³ = 60 L zehatz direla.',
          }
        : {
            titulo: `Eskola-inkesta #${n}`,
            textoCaso: 'Inkesta-txostena: «LH 6ko 20 ikasleetatik, % 60k igeriketa nahiago du eta % 55ek saskibaloia nahiago du, inork bi kirolak aukeratu gabe».',
            ladoIzqLabel: '% 60 + % 55 baztertzaile',
            ladoDerLabel: 'Gelako guztira (% 100)',
            justificacionOpciones: [
              'EZINEZKOA da: baztertzaileak badira ezin dute % 115 batu, gelako guztira % 100 delako.',
              'POSIBLE da gelak 25 ikasle baditu.',
              'EZINEZKOA da 20ren % 60 6 delako.',
            ],
            explicacionExperta: 'Balantzak % 115 erakusten du guztirako % 100aren aurrean; erantzun-ebakidurarik gabe matematikoki ezinezkoa da.',
          };
    } else if (loc === 'ca') {
      map[`g6_det_${n}`] = esPosible
        ? {
            titulo: `Capacitat de l’Aquari #${n}`,
            textoCaso: 'Un aquari rectangular de 50 cm × 30 cm × 40 cm conté exactament 60 litres d’aigua quan s’omple fins a la vora.',
            referenciaReal: '50 × 30 × 40 = 60.000 cm³ = 60 dm³ = 60 L.',
            justificacionOpciones: [
              'ÉS POSSIBLE: 50×30×40 = 60.000 cm³, que equivalen a 60 dm³ = 60 litres.',
              'ÉS IMPOSSIBLE perquè haurien de ser 600 litres.',
              'Falta saber el gruix del vidre.',
            ],
            explicacionExperta: 'El conversor demostra que 60.000 cm³ = 60 L exactes.',
          }
        : {
            titulo: `Enquesta Escolar #${n}`,
            textoCaso: 'Informe d’enquesta: «Dels 20 alumnes de 6è, el 60% prefereix natació i el 55% prefereix bàsquet, sense que ningú escollís tots dos esports».',
            ladoIzqLabel: '60% + 55% exclusiu',
            ladoDerLabel: 'Total de la classe (100%)',
            justificacionOpciones: [
              'ÉS IMPOSSIBLE: si són excloents no poden sumar 115%, perquè el total de la classe és 100%.',
              'ÉS POSSIBLE si la classe té 25 alumnes.',
              'ÉS IMPOSSIBLE perquè 60% de 20 és 6.',
            ],
            explicacionExperta: 'La balança mostra 115% davant del 100% total; sense intersecció de respostes és matemàticament impossible.',
          };
    } else {
      map[`g6_det_${n}`] = esPosible
        ? {
            titulo: `Capacidade do Acuario #${n}`,
            textoCaso: 'Un acuario rectangular de 50 cm × 30 cm × 40 cm contén exactamente 60 litros de auga cando se enche ata o bordo.',
            referenciaReal: '50 × 30 × 40 = 60.000 cm³ = 60 dm³ = 60 L.',
            justificacionOpciones: [
              'É POSIBLE: 50×30×40 = 60.000 cm³, que equivalen a 60 dm³ = 60 litros.',
              'É IMPOSIBLE porque deberían ser 600 litros.',
              'Falta saber o grosor do cristal.',
            ],
            explicacionExperta: 'O conversor demostra que 60.000 cm³ = 60 L exactos.',
          }
        : {
            titulo: `Enquisa Escolar #${n}`,
            textoCaso: 'Informe de enquisa: «Dos 20 alumnos de 6.º, o 60% prefire natación e o 55% prefire baloncesto, sen que ninguén elixise ambos deportes».',
            ladoIzqLabel: '60% + 55% exclusivo',
            ladoDerLabel: 'Total da clase (100%)',
            justificacionOpciones: [
              'É IMPOSIBLE: se son excluíntes non poden sumar 115%, porque o total da clase é 100%.',
              'É POSIBLE se a clase ten 25 alumnos.',
              'É IMPOSIBLE porque 60% de 20 é 6.',
            ],
            explicacionExperta: 'A balanza mostra 115% fronte ao 100% total; sen intersección de respostas é matematicamente imposible.',
          };
    }
  }
  return map;
}

const SALON_6: Record<NonDefaultLocale, Record<string, SalonTextPatch>> = {
  eu: {
    g6_salon_1: {
      titulo: 'Itxi Kutxa: Eragiketen Nagusitasuna',
      subtitulo: '2 txanda +, −, ×, ÷ edo dado solteak erabiliz 1etik 9ra',
      objetivoCurricular: 'Arintasun aritmetikoa eta konbinazio egokienen bilaketa 1etik 9ra.',
      reglaCopiloto: 'Kalkulugileak bi bide desberdin proposatzen ditu eta Egiaztatzaileak fitxa gakoak ixten dituena aukeratzen du.',
    },
    g6_salon_2: {
      titulo: '99a Oso Negatiboekin',
      subtitulo: '-5, -10, +2.5 eta -1.5 kartak barne',
      objetivoCurricular: 'Zenbaki oso eta hamartarrekin buruzko batuketa eta kenketa.',
      reglaCopiloto: 'Ez nahastu negatibo bat batzea alderantziz kentzearekin.',
    },
    g6_salon_3: {
      titulo: 'Sudoku 9×9 Aurreratua',
      subtitulo: '1etik 9rako taula osoa',
      objetivoCurricular: 'Irizpide anitzeko dedukzio logikoa 9×9an.',
      reglaCopiloto: 'Aplikatu errenkada eta koadranteen araketa idatzi aurretik.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.s9_a,
    },
    g6_salon_4: {
      titulo: 'Ozeanoko Belaontzia (Ingurunea Bakarrik)',
      subtitulo: 'Tangrama barne-laguntzarik gabe',
      objetivoCurricular: '45°-ko multiploen biraketa eta azaleren baliokidetasuna.',
      reglaCopiloto: 'Egiaztatu bi hiruki txikiek kroskoaren oinarria osatzen dutela.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.barco,
    },
    g6_salon_5: {
      titulo: 'Zenbaki Lehenak, Konposatuak eta Karratuak',
      subtitulo: 'Zatitzaileen araberako sailkapena',
      objetivoCurricular: 'Lehenak, konposatuak eta berretura karratuak bereiztea.',
      reglaCopiloto: 'Bilatu ea zenbakiak 1 eta bera ez den zatitzailerik duen.',
      contenedores: [
        { etiqueta: 'Zenbaki Lehenak', descripcion: '2 zatitzaile bakarrik (1 eta bera)' },
        { etiqueta: 'Karratu Perfektuak', descripcion: 'n²-ren emaitza (adib. 4², 5²)' },
        { etiqueta: 'Beste Konposatu Batzuk', descripcion: '2 zatitzaile baino gehiago, ez karratua' },
      ],
    },
    g6_salon_6: {
      titulo: 'Oso Negatibo eta Positiboen Zuzena',
      subtitulo: 'Ordenatu -10 °C eta +10 °C arteko tenperaturak',
      objetivoCurricular: 'Zenbaki osoen ordenazioa zenbaki-zuzenean.',
      reglaCopiloto: 'Zenbat eta zerotik ezkerrerago egon negatibo bat, orduan eta txikiagoa da.',
    },
    g6_salon_7: {
      titulo: 'Dürer-en Karratu Magikoa (34)',
      subtitulo: 'Errenkaden, zutabeen eta izkinen egiaztapena',
      objetivoCurricular: 'Hasierako pentsamendu aljebraikoa batura konstantearen bidez.',
      reglaCopiloto: 'Batu errenkada bakoitza buruz 17 batzen duten bikoteak erabiliz.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.eu.cm4_34,
    },
    g6_salon_8: {
      titulo: 'Proportzioak eta Eskalak',
      subtitulo: 'Ordenatu arrazoi baliokideak eta ehunekoak',
      objetivoCurricular: 'Proportzionaltasun zuzena, zatikiak eta ehunekoak.',
      reglaCopiloto: 'Kalkulatu arrazoi bakoitzaren balio hamartarra kokatzeko.',
    },
    g6_salon_9: {
      titulo: 'Iparrorratz Arrain Maisua',
      subtitulo: 'Tangrama ingurunearen bidez laguntzarik gabe',
      objetivoCurricular: 'Espazio-orientazioa eta 45°/90°-ko angeluak.',
      reglaCopiloto: 'Jarri lehenengo bizkarreko hegatseko erronboidea bere okertasun zehatzean.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.pez,
    },
    g6_salon_10: {
      titulo: '99 Gorena (Osoak eta Hamartarrak)',
      subtitulo: '2 txanda taktiko karta mistoekin',
      objetivoCurricular: 'Kalkulu malgua negatiboekin eta hamartarrekin konbinatuta.',
      reglaCopiloto: 'Erabili -5 eta -10 potea eremu kritikoan kontrolatuta mantentzeko.',
    },
    g6_salon_11: {
      titulo: 'Itxi Kutxa ×3 Txanda',
      subtitulo: 'Abiadura handiko kalkulu konbinatorioa (1etik 9ra)',
      objetivoCurricular: 'Muturreko buruzko arintasuna +, −, ×, ÷ eta dado solteekin.',
      reglaCopiloto: 'Idatzi jaurtiketa bakoitzean itxitako fitxak amaieran blokeatuta ez geratzeko.',
    },
    g6_salon_12: {
      titulo: 'Itsasargiko Etxea Gidarik Gabe',
      subtitulo: 'Geomosaikoko azken erronka',
      objetivoCurricular: 'Ingurune bidezko poligono-osaketan maisutasuna.',
      reglaCopiloto: 'Egiaztatzaileak erpinen bat etortzea berresten du balioztatu aurretik.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.eu.casa,
    },
  },
  ca: {
    g6_salon_1: {
      titulo: 'Tanca la Caixa: Domini Operacional',
      subtitulo: '2 rondes fent servir +, −, ×, ÷ o daus sols de l’1 al 9',
      objetivoCurricular: 'Fluïdesa aritmètica i cerca òptima de combinacions de l’1 al 9.',
      reglaCopiloto: 'El Calculista proposa dues vies diferents i el Verificador tria la que tanqui fitxes clau.',
    },
    g6_salon_2: {
      titulo: 'El 99 amb Enters Negatius',
      subtitulo: 'Inclou cartes -5, -10, +2.5 i -1.5',
      objetivoCurricular: 'Suma i resta mental amb nombres enters i decimals.',
      reglaCopiloto: 'No confongueu sumar un negatiu amb restar al revés.',
    },
    g6_salon_3: {
      titulo: 'Sudoku 9×9 Avançat',
      subtitulo: 'Tauler complet de l’1 al 9',
      objetivoCurricular: 'Deducció lògica multicriteri en 9×9.',
      reglaCopiloto: 'Apliqueu l’escombrat per files i quadrants abans d’escriure.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.s9_a,
    },
    g6_salon_4: {
      titulo: 'Veler Oceànic (Només Contorn)',
      subtitulo: 'Tangram sense ajuts interns',
      objetivoCurricular: 'Rotació en múltiples de 45° i equivalència d’àrees.',
      reglaCopiloto: 'Verifiqueu que els dos triangles petits formin la base del buc.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.barco,
    },
    g6_salon_5: {
      titulo: 'Nombres Primers, Compostos i Quadrats',
      subtitulo: 'Classificació per divisors',
      objetivoCurricular: 'Diferenciació de primers, compostos i potències quadrades.',
      reglaCopiloto: 'Busqueu si el nombre té algun divisor diferent d’1 i d’ell mateix.',
      contenedores: [
        { etiqueta: 'Nombres Primers', descripcion: 'Només 2 divisors (1 i ell mateix)' },
        { etiqueta: 'Quadrats Perfectes', descripcion: 'Resultat de n² (ex. 4², 5²)' },
        { etiqueta: 'Altres Compostos', descripcion: 'Més de 2 divisors, no quadrat' },
      ],
    },
    g6_salon_6: {
      titulo: 'Recta d’Enters Negatius i Positius',
      subtitulo: 'Ordena temperatures entre -10 °C i +10 °C',
      objetivoCurricular: 'Ordenació a la recta numèrica de nombres enters.',
      reglaCopiloto: 'Com més a l’esquerra del zero és un negatiu, més petit és.',
    },
    g6_salon_7: {
      titulo: 'Quadrat Màgic de Dürer (34)',
      subtitulo: 'Comprovació de files, columnes i cantonades',
      objetivoCurricular: 'Pensament algebraic inicial per suma constant.',
      reglaCopiloto: 'Sumeu cada fila mentalment fent servir parelles que sumin 17.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.ca.cm4_34,
    },
    g6_salon_8: {
      titulo: 'Proporcions i Escales',
      subtitulo: 'Ordena raons equivalents i percentatges',
      objetivoCurricular: 'Proporcionalitat directa, fraccions i percentatges.',
      reglaCopiloto: 'Calculeu el valor decimal de cada raó per ubicar-la.',
    },
    g6_salon_9: {
      titulo: 'Peix Brúixola Mestre',
      subtitulo: 'Tangram per contorn sense ajuts',
      objetivoCurricular: 'Orientació espacial i angles de 45°/90°.',
      reglaCopiloto: 'Col·loqueu primer el romboide de l’aleta dorsal en la seva inclinació exacta.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.pez,
    },
    g6_salon_10: {
      titulo: 'El 99 Suprem (Enters i Decimals)',
      subtitulo: '2 rondes tàctiques amb cartes mixtes',
      objetivoCurricular: 'Càlcul flexible combinat amb negatius i decimals.',
      reglaCopiloto: 'Feu servir -5 i -10 per mantenir el pot controlat en zona crítica.',
    },
    g6_salon_11: {
      titulo: 'Tanca la Caixa ×3 Rondes',
      subtitulo: 'Càlcul combinatori d’alta velocitat (1 al 9)',
      objetivoCurricular: 'Agilitat mental extrema amb +, −, ×, ÷ i daus sols.',
      reglaCopiloto: 'Anoteu les fitxes tancades a cada tirada per no quedar bloquejats al final.',
    },
    g6_salon_12: {
      titulo: 'Casa del Far sense Guies',
      subtitulo: 'Desafiament final de Geomosaic',
      objetivoCurricular: 'Mestria en composició poligonal per contorn.',
      reglaCopiloto: 'El Verificador confirma la coincidència de vèrtexs abans de validar.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.ca.casa,
    },
  },
  gl: {
    g6_salon_1: {
      titulo: 'Pecha a Caixa: Dominio Operacional',
      subtitulo: '2 roldas usando +, −, ×, ÷ ou dados soltos do 1 ao 9',
      objetivoCurricular: 'Fluidez aritmética e busca óptima de combinacións do 1 ao 9.',
      reglaCopiloto: 'Calculista propón dúas vías distintas e Verificador escolle a que peche fichas clave.',
    },
    g6_salon_2: {
      titulo: 'O 99 con Enteiros Negativos',
      subtitulo: 'Inclúe cartas -5, -10, +2.5 e -1.5',
      objetivoCurricular: 'Suma e resta mental con números enteiros e decimais.',
      reglaCopiloto: 'Non confundades sumar un negativo con restar ao revés.',
    },
    g6_salon_3: {
      titulo: 'Sudoku 9×9 Avanzado',
      subtitulo: 'Taboleiro completo do 1 ao 9',
      objetivoCurricular: 'Dedución lóxica multicriterio en 9×9.',
      reglaCopiloto: 'Aplicade o varrido por filas e cuadrantes antes de escribir.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.s9_a,
    },
    g6_salon_4: {
      titulo: 'Veleiro Oceánico (Só Contorno)',
      subtitulo: 'Tangram sen axudas internas',
      objetivoCurricular: 'Rotación en múltiplos de 45° e equivalencia de áreas.',
      reglaCopiloto: 'Verificade que os dous triángulos pequenos formen a base do casco.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.barco,
    },
    g6_salon_5: {
      titulo: 'Números Primos, Compostos e Cadrados',
      subtitulo: 'Clasificación por divisores',
      objetivoCurricular: 'Diferenciación de primos, compostos e potencias cadradas.',
      reglaCopiloto: 'Buscade se o número ten algún divisor distinto de 1 e el mesmo.',
      contenedores: [
        { etiqueta: 'Números Primos', descripcion: 'Só 2 divisores (1 e el mesmo)' },
        { etiqueta: 'Cadrados Perfectos', descripcion: 'Resultado de n² (ex. 4², 5²)' },
        { etiqueta: 'Outros Compostos', descripcion: 'Máis de 2 divisores, non cadrado' },
      ],
    },
    g6_salon_6: {
      titulo: 'Recta de Enteiros Negativos e Positivos',
      subtitulo: 'Ordena temperaturas entre -10 °C e +10 °C',
      objetivoCurricular: 'Ordenación na recta numérica de números enteiros.',
      reglaCopiloto: 'Canto máis á esquerda do cero está un negativo, menor é.',
    },
    g6_salon_7: {
      titulo: 'Cadrado Máxico de Durero (34)',
      subtitulo: 'Comprobación de filas, columnas e esquinas',
      objetivoCurricular: 'Pensamento alxébrico inicial por suma constante.',
      reglaCopiloto: 'Sumade cada fila mentalmente usando parellas que sumen 17.',
      sudokuPistaVisual: SUDOKU_PISTAS_I18N.gl.cm4_34,
    },
    g6_salon_8: {
      titulo: 'Proporcións e Escalas',
      subtitulo: 'Ordena razóns equivalentes e porcentaxes',
      objetivoCurricular: 'Proporcionalidade directa, fraccións e porcentaxes.',
      reglaCopiloto: 'Calculade o valor decimal de cada razón para situala.',
    },
    g6_salon_9: {
      titulo: 'Peixe Compás Mestre',
      subtitulo: 'Tangram por contorno sen axudas',
      objetivoCurricular: 'Orientación espacial e ángulos de 45°/90°.',
      reglaCopiloto: 'Colocade primeiro o romboide da aleta dorsal na súa inclinación exacta.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.pez,
    },
    g6_salon_10: {
      titulo: 'O 99 Supremo (Enteiros e Decimais)',
      subtitulo: '2 roldas tácticas con cartas mixtas',
      objetivoCurricular: 'Cálculo flexible combinado con negativos e decimais.',
      reglaCopiloto: 'Usade -5 e -10 para manter o pozo controlado en zona crítica.',
    },
    g6_salon_11: {
      titulo: 'Pecha a Caixa ×3 Roldas',
      subtitulo: 'Cálculo combinatorio de alta velocidade (1 ao 9)',
      objetivoCurricular: 'Axilidade mental extrema con +, −, ×, ÷ e dados soltos.',
      reglaCopiloto: 'Anotade as fichas pechadas en cada tirada para non quedar bloqueados ao final.',
    },
    g6_salon_12: {
      titulo: 'Casa do Faro sen Guías',
      subtitulo: 'Desafío final de Xeomosaico',
      objetivoCurricular: 'Maestría en composición poligonal por contorno.',
      reglaCopiloto: 'Verificador confirma a coincidencia de vértices antes de validar.',
      tangramSiluetaNombre: TANGRAM_NAMES_I18N.gl.casa,
    },
  },
};

export const GRADE_6_I18N: GradeMultiLocalePatch = {
  eu: {
    salon: SALON_6.eu,
    flash: buildFlash6('eu'),
    ideal: buildIdeal6('eu'),
    oido: buildOido6('eu'),
    maestro: pickMaestroGrade6('eu'),
    detective: buildDetective6('eu'),
  },
  ca: {
    salon: SALON_6.ca,
    flash: buildFlash6('ca'),
    ideal: buildIdeal6('ca'),
    oido: buildOido6('ca'),
    maestro: pickMaestroGrade6('ca'),
    detective: buildDetective6('ca'),
  },
  gl: {
    salon: SALON_6.gl,
    flash: buildFlash6('gl'),
    ideal: buildIdeal6('gl'),
    oido: buildOido6('gl'),
    maestro: pickMaestroGrade6('gl'),
    detective: buildDetective6('gl'),
  },
};
