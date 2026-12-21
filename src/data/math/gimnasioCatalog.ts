import type { CursoPrimaria } from './types';
import { getActiveLocale, type SupportedLocale } from '../../i18n';
import type { MissionTopicKind } from '../../components/math/MissionCardChrome';

export type GimnasioManipulativeKind =
  | 'ten_frames'
  | 'tabla_100'
  | 'base_10'
  | 'tabla_pitagorica'
  | 'modelo_area'
  | 'division_cdu'
  | 'tiras_fracciones'
  | 'tabla_decimal'
  | 'cuadricula_10x10'
  | 'jerarquia';

export interface LocalizedText {
  es: string;
  eu: string;
  ca: string;
  gl: string;
}

export type GimnasioOperationType = 'suma' | 'resta' | 'multiplicacion' | 'division';

export type SubtractionDigitTier = 'C' | 'UM' | 'DM' | 'CM';

export const SUBTRACTION_TIER_RANGES: Record<
  SubtractionDigitTier,
  { label: string; digits: number; min: number; max: number; subMin: number; subMax: number }
> = {
  C: { label: 'Hasta C (3 cifras)', digits: 3, min: 100, max: 999, subMin: 100, subMax: 999 },
  UM: { label: 'Hasta UM (4 cifras)', digits: 4, min: 1000, max: 9999, subMin: 1000, subMax: 9999 },
  DM: { label: 'Hasta DM (5 cifras)', digits: 5, min: 10000, max: 99999, subMin: 10000, subMax: 99999 },
  CM: { label: 'Hasta CM (6 cifras)', digits: 6, min: 100000, max: 999999, subMin: 100000, subMax: 999999 },
};

export interface GimnasioCustomMissionParams {
  operation: GimnasioOperationType;
  dividendRange: [number, number];
  divisorRange: [number, number];
  dividendDecimals: 0 | 1 | 2;
  divisorDecimals: 0 | 1 | 2;
  roundTo: 0 | 1 | 2;
  subtractionTier?: SubtractionDigitTier;
  withCarries?: boolean;
  includeIntermediateZeros?: boolean;
}

export const CUSTOM_GIMNASIO_STORAGE_KEY = 'oculux_custom_gimnasio_missions_v1';

export interface GimnasioStepMeta {
  id: string;
  curso: CursoPrimaria;
  escalon: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  ciclo: 1 | 2 | 3;
  manipulativo: GimnasioManipulativeKind;
  topicIcon: MissionTopicKind;
  titulo: LocalizedText;
  subtitulo: LocalizedText;
  pistaCpa: LocalizedText;
  competenciaLomloe: string;
}

const RAW_GIMNASIO_CATALOG: Record<CursoPrimaria, Omit<GimnasioStepMeta, 'curso' | 'ciclo'>[]> = {
  '1º Primaria': [
    {
      id: 'g1_s1',
      escalon: 1,
      manipulativo: 'ten_frames',
      topicIcon: 'friends_10',
      competenciaLomloe: 'CE.MAT.1 · Numeración',
      titulo: {
        es: 'Subitización y conteo hasta 10',
        eu: 'Subitizazioa eta 10era arteko zenbaketa',
        ca: 'Subitització i recompte fins a 10',
        gl: 'Subitización e reconto ata 10',
      },
      subtitulo: {
        es: 'Reconoce cantidades de un vistazo en marcos de 10.',
        eu: 'Ikusi batera ezagutu kantitateak 10eko markoetan.',
        ca: 'Reconeix quantitats d’una ullada en marcs de 10.',
        gl: 'Recoñece cantidades dunha ollada en marcos de 10.',
      },
      pistaCpa: {
        es: 'La fila superior completa siempre tiene 5 puntos. Cuenta desde 5 para ir más rápido.',
        eu: 'Goiko errenkada osoak beti 5 puntu ditu. Hasi 5etik azkarrago zenbatzeko.',
        ca: 'La fila superior completa sempre té 5 punts. Compta des de 5 per anar més ràpid.',
        gl: 'A fila superior completa sempre ten 5 puntos. Conta dende 5 para ir máis rápido.',
      },
    },
    {
      id: 'g1_s2',
      escalon: 2,
      manipulativo: 'ten_frames',
      topicIcon: 'friends_10',
      competenciaLomloe: 'CE.MAT.1 · Composición',
      titulo: {
        es: 'Amigos del 10',
        eu: '10aren lagunak',
        ca: 'Amics del 10',
        gl: 'Amigos do 10',
      },
      subtitulo: {
        es: 'Compón y descompón el 10 completando el marco.',
        eu: 'Osatu eta deskonposatu 10a markoa betez.',
        ca: 'Composa i descompon el 10 completant el marc.',
        gl: 'Compón e descompón o 10 completando o marco.',
      },
      pistaCpa: {
        es: 'Observa las casillas vacías que faltan para llenar el marco completo de 10.',
        eu: 'Begiratu 10eko marko osoa betetzeko falta diren hutsuneak.',
        ca: 'Observa les caselles buides que falten per omplir el marc complet de 10.',
        gl: 'Observa as casas baleiras que faltan para encher o marco completo de 10.',
      },
    },
    {
      id: 'g1_s3',
      escalon: 3,
      manipulativo: 'tabla_100',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.1 · Patrones',
      titulo: {
        es: 'Saltos en la Tabla del 100',
        eu: 'Jauziak 100eko Taulan',
        ca: 'Salts a la Taula del 100',
        gl: 'Saltos na Táboa do 100',
      },
      subtitulo: {
        es: 'Muévete con saltos de +1/-1 y +10/-10 en el tablero.',
        eu: 'Mugitu +1/-1 eta +10/-10 jauziekin taulan.',
        ca: 'Mou-te amb salts de +1/-1 i +10/-10 al tauler.',
        gl: 'Móvete con saltos de +1/-1 e +10/-10 no taboleiro.',
      },
      pistaCpa: {
        es: 'A la derecha sumas 1, a la izquierda restas 1. Bajar una fila suma 10 y subir resta 10.',
        eu: 'Eskuinera +1, ezkerrera -1. Errenkada bat jaistea +10 da eta igotzea -10.',
        ca: 'A la dreta sumes 1, a l’esquerra restes 1. Baixar una fila suma 10 i pujar resta 10.',
        gl: 'Á dereita sumas 1, á esquerda restas 1. Baixar unha fila suma 10 e subir resta 10.',
      },
    },
    {
      id: 'g1_s4',
      escalon: 4,
      manipulativo: 'ten_frames',
      topicIcon: 'friends_10',
      competenciaLomloe: 'CE.MAT.2 · Suma inicial',
      titulo: {
        es: 'Suma sin llevada hasta 20',
        eu: 'Batuketa eramanik gabe 20ra arte',
        ca: 'Suma sense portar-ne fins a 20',
        gl: 'Suma sen levada ata 20',
      },
      subtitulo: {
        es: 'Suma combinando una decena completa y unidades sueltas.',
        eu: 'Batu hamarreko oso bat eta unitate solteak elkartuz.',
        ca: 'Suma combinant una desena completa i unitats soltes.',
        gl: 'Suma combinando unha decena completa e unidades soltas.',
      },
      pistaCpa: {
        es: 'Llena primero un marco de 10 y añade las fichas nuevas en el segundo marco.',
        eu: 'Bete lehenik 10eko markoa eta gehitu fitxa berriak bigarrenean.',
        ca: 'Omple primer un marc de 10 i afegeix les fitxes noves al segon marc.',
        gl: 'Enche primeiro un marco de 10 e engade as fichas novas no segundo marco.',
      },
    },
    {
      id: 'g1_s5',
      escalon: 5,
      manipulativo: 'ten_frames',
      topicIcon: 'friends_10',
      competenciaLomloe: 'CE.MAT.2 · Resta visual',
      titulo: {
        es: 'Resta sin llevada tachando',
        eu: 'Kenketa eramanik gabe marratuz',
        ca: 'Resta sense portar-ne tatxant',
        gl: 'Resta sen levada riscando',
      },
      subtitulo: {
        es: 'Quita o tacha fichas en marcos de 10 para hallar la diferencia.',
        eu: 'Kendu edo marratu fitxak 10eko markoetan aldea aurkitzeko.',
        ca: 'Treu o tatxa fitxes en marcs de 10 per trobar la diferència.',
        gl: 'Quita ou risca fichas en marcos de 10 para atopar a diferenza.',
      },
      pistaCpa: {
        es: 'Tacha desde el final tantas fichas como indica el segundo número y cuenta las que quedan.',
        eu: 'Marratu amaieratik bigarren zenbakiak dioen adina fitxa eta zenbatu geratzen direnak.',
        ca: 'Tatxa des del final tantes fitxes com indica el segon nombre i compta les que queden.',
        gl: 'Risca dende o final tantas fichas como indica o segundo número e conta as que quedan.',
      },
    },
    {
      id: 'g1_s6',
      escalon: 6,
      manipulativo: 'ten_frames',
      topicIcon: 'dice',
      competenciaLomloe: 'CE.MAT.3 · Cálculo mental',
      titulo: {
        es: 'Dobles y casi-dobles',
        eu: 'Bikoitzak eta ia-bikoitzak',
        ca: 'Dobles i gairebé dobles',
        gl: 'Dobres e case dobres',
      },
      subtitulo: {
        es: 'Apóyate en los dobles (5+5, 6+6) para calcular sumas cercanas.',
        eu: 'Oinarritu bikoitzetan (5+5, 6+6) hurbileko batuketak kalkulatzeko.',
        ca: 'Recolza’t en els dobles (5+5, 6+6) per calcular sumes properes.',
        gl: 'Apóiate nos dobres (5+5, 6+6) para calcular sumas próximas.',
      },
      pistaCpa: {
        es: 'Calcula primero el doble de la cantidad menor y luego suma 1 más.',
        eu: 'Kalkulatu lehenik kopuru txikienaren bikoitza eta gero gehitu 1.',
        ca: 'Calcula primer el doble de la quantitat menor i després suma 1 més.',
        gl: 'Calcula primeiro o dobre da cantidade menor e despois suma 1 máis.',
      },
    },
    {
      id: 'g1_s7',
      escalon: 7,
      manipulativo: 'ten_frames',
      topicIcon: 'friends_10',
      competenciaLomloe: 'CE.MAT.3 · Asociativa',
      titulo: {
        es: 'Suma de 3 sumandos buscando el 10',
        eu: '3 batugairen batuketa 10a bilatuz',
        ca: 'Suma de 3 sumands buscant el 10',
        gl: 'Suma de 3 sumandos buscando o 10',
      },
      subtitulo: {
        es: 'Agrupa primero dos números que formen 10 y añade el tercero.',
        eu: 'Elkartu lehenik 10 osatzen duten bi zenbaki eta gehitu hirugarrena.',
        ca: 'Agrupa primer dos nombres que formin 10 i afegeix el tercer.',
        gl: 'Agrupa primeiro dous números que formen 10 e engade o terceiro.',
      },
      pistaCpa: {
        es: 'Busca la pareja amiga del 10 entre los tres números; después solo te queda sumar 10 + el último.',
        eu: 'Bilatu 10aren bikote laguna hiru zenbakien artean; gero batu 10 + azkena.',
        ca: 'Cerca la parella amiga del 10 entre els tres nombres; després només suma 10 + l’últim.',
        gl: 'Busca a parella amiga do 10 entre os tres números; despois só suma 10 + o último.',
      },
    },
    {
      id: 'g1_s8',
      escalon: 8,
      manipulativo: 'tabla_100',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.2 · Decenas',
      titulo: {
        es: 'Suma y resta de decenas completas',
        eu: 'Hamarreko osoen batuketa eta kenketa',
        ca: 'Suma i resta de desenes completes',
        gl: 'Suma e resta de decenas completas',
      },
      subtitulo: {
        es: 'Opera con 10, 20, 30… bajando o subiendo filas en la tabla.',
        eu: 'Kalkulatu 10, 20, 30… taulan errenkadak jaitsiz edo igoz.',
        ca: 'Opera amb 10, 20, 30… baixant o pujant files a la taula.',
        gl: 'Opera con 10, 20, 30… baixando ou subindo filas na táboa.',
      },
      pistaCpa: {
        es: 'Cada fila que bajas suma 10; si sumas 30, baja 3 filas completas manteniendo la misma columna.',
        eu: 'Jaisten duzun errenkada bakoitzak +10 du; 30 batzeko, jaitsi 3 errenkada zutabe berean.',
        ca: 'Cada fila que baixes suma 10; si sumes 30, baixa 3 files completes a la mateixa columna.',
        gl: 'Cada fila que baixas suma 10; se sumas 30, baixa 3 filas completas na mesma columna.',
      },
    },
  ],
  '2º Primaria': [
    {
      id: 'g2_s1',
      escalon: 1,
      manipulativo: 'tabla_100',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.1 · Complementos al 100',
      titulo: {
        es: 'Amigos del 100 (decenas completas)',
        eu: '100aren lagunak (hamarreko osoak)',
        ca: 'Amics del 100 (desenes completes)',
        gl: 'Amigos do 100 (decenas completas)',
      },
      subtitulo: {
        es: 'Encuentra la decena exacta que falta para llegar a 100.',
        eu: 'Aurkitu 100era iristeko falta den hamarreko zehatza.',
        ca: 'Troba la desena exacta que falta per arribar a 100.',
        gl: 'Atopa a decena exacta que falta para chegar a 100.',
      },
      pistaCpa: {
        es: 'Si 4 + 6 = 10, entonces 40 + 60 = 100. Cuenta cuántas filas faltan hasta el 100.',
        eu: '4 + 6 = 10 bada, orduan 40 + 60 = 100. Zenbatu zenbat errenkada falta diren 100era.',
        ca: 'Si 4 + 6 = 10, llavors 40 + 60 = 100. Compta quantes files falten fins al 100.',
        gl: 'Se 4 + 6 = 10, entón 40 + 60 = 100. Conta cantas filas faltan ata o 100.',
      },
    },
    {
      id: 'g2_s2',
      escalon: 2,
      manipulativo: 'base_10',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.1 · Valor posicional',
      titulo: {
        es: 'Descomposición C-D-U y ceros intermedios',
        eu: 'E-H-B deskonposaketa eta tarteko zeroak',
        ca: 'Descomposició C-D-U i zeros intermedis',
        gl: 'Descomposición C-D-U e ceros intermedios',
      },
      subtitulo: {
        es: 'Construye números de 3 cifras con placas, barras y cubos.',
        eu: 'Eraiki 3 zifrako zenbakiak plaka, barra eta kuboekin.',
        ca: 'Construeix nombres de 3 xifres amb plaques, barres i cubs.',
        gl: 'Constrúe números de 3 cifras con placas, barras e cubos.',
      },
      pistaCpa: {
        es: 'Si falta alguna barra de decena o placa de centena, su lugar se escribe con un 0.',
        eu: 'Hamarreko barra edo ehuneko plaka bat falta bada, 0 idazten da bere lekuan.',
        ca: 'Si falta alguna barra de desena o placa de centena, al seu lloc s’hi escriu un 0.',
        gl: 'Se falta algunha barra de decena ou placa de centena, no seu lugar escríbese un 0.',
      },
    },
    {
      id: 'g2_s3',
      escalon: 3,
      manipulativo: 'base_10',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Adición',
      titulo: {
        es: 'Suma sin llevada (2 y 3 cifras)',
        eu: 'Batuketa eramanik gabe (2 eta 3 zifra)',
        ca: 'Suma sense portar-ne (2 i 3 xifres)',
        gl: 'Suma sen levada (2 e 3 cifras)',
      },
      subtitulo: {
        es: 'Junta unidades con unidades, decenas con decenas y centenas.',
        eu: 'Elkartu unitateak unitateekin, hamarrekoak hamarrekoekin eta ehunekoak.',
        ca: 'Ajunta unitats amb unitats, desenes amb desenes i centenes.',
        gl: 'Xunta unidades con unidades, decenas con decenas e centenas.',
      },
      pistaCpa: {
        es: 'Empieza agrupando los cubos de 1, luego las barras de 10 y por último las placas de 100.',
        eu: 'Hasi 1eko kuboak batzen, gero 10eko barrak eta azkenik 100eko plakak.',
        ca: 'Comença agrupant els cubs d’1, després les barres de 10 i finalment les plaques de 100.',
        gl: 'Comeza agrupando os cubos de 1, despois as barras de 10 e por último as placas de 100.',
      },
    },
    {
      id: 'g2_s4',
      escalon: 4,
      manipulativo: 'base_10',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Sustracción',
      titulo: {
        es: 'Resta sin llevada (2 y 3 cifras)',
        eu: 'Kenketa eramanik gabe (2 eta 3 zifra)',
        ca: 'Resta sense portar-ne (2 i 3 xifres)',
        gl: 'Resta sen levada (2 e 3 cifras)',
      },
      subtitulo: {
        es: 'Retira unidades, decenas y centenas en cada columna.',
        eu: 'Kendu unitateak, hamarrekoak eta ehunekoak zutabe bakoitzean.',
        ca: 'Retira unitats, desenes i centenes a cada columna.',
        gl: 'Retira unidades, decenas e centenas en cada columna.',
      },
      pistaCpa: {
        es: 'Resta siempre columna por columna sin mezclar unidades con decenas.',
        eu: 'Kendu beti zutabez zutabe, unitateak eta hamarrekoak nahastu gabe.',
        ca: 'Resta sempre columna per columna sense barrejar unitats amb desenes.',
        gl: 'Resta sempre columna por columna sen mesturar unidades con decenas.',
      },
    },
    {
      id: 'g2_s5',
      escalon: 5,
      manipulativo: 'base_10',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Canje U→D',
      titulo: {
        es: 'Suma con canje U → D',
        eu: 'Batuketa trukaketarekin B → H',
        ca: 'Suma amb canvi U → D',
        gl: 'Suma con troco U → D',
      },
      subtitulo: {
        es: 'Canjea 10 cubos sueltos por 1 barra de decena cuando llegas a 10.',
        eu: 'Trukatu 10 kubo solte hamarreko barra 1ekin 10era iristean.',
        ca: 'Canvia 10 cubs solts per 1 barra de desena quan arribes a 10.',
        gl: 'Troca 10 cubos soltos por 1 barra de decena cando chegas a 10.',
      },
      pistaCpa: {
        es: 'Al juntar las unidades superas 9: agrupa 10 unidades y cámbialas por 1 decena nueva.',
        eu: 'Unitateak batzean 9 gainditzen baduzu: elkartu 10 unitate eta trukatu hamarreko 1engatik.',
        ca: 'En ajuntar les unitats superes 9: agrupa 10 unitats i canvia-les per 1 desena nova.',
        gl: 'Ao xuntar as unidades superas 9: agrupa 10 unidades e trócaas por 1 decena nova.',
      },
    },
    {
      id: 'g2_s6',
      escalon: 6,
      manipulativo: 'base_10',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Doble canje',
      titulo: {
        es: 'Suma con doble canje (U → D y D → C)',
        eu: 'Batuketa trukaketa bikoitzarekin (B → H eta H → E)',
        ca: 'Suma amb doble canvi (U → D i D → C)',
        gl: 'Suma con dobre troco (U → D e D → C)',
      },
      subtitulo: {
        es: 'Reagrupa 10 U en 1 D y 10 D en 1 C con bloques Base 10.',
        eu: 'Berrelkartu 10 B hamarreko 1ean eta 10 H ehuneko 1ean.',
        ca: 'Reagrupa 10 U en 1 D i 10 D en 1 C amb blocs Base 10.',
        gl: 'Reagrupa 10 U en 1 D e 10 D en 1 C con bloques Base 10.',
      },
      pistaCpa: {
        es: 'Primero canjea 10 cubos en 1 barra; luego si hay 10 o más barras, canjea 10 por 1 placa de 100.',
        eu: 'Lehenik trukatu 10 kubo barra 1engatik; gero 10 barra badaude, trukatu 100eko plaka 1engatik.',
        ca: 'Primer canvia 10 cubs per 1 barra; després si hi ha 10 o més barres, canvia 10 per 1 placa de 100.',
        gl: 'Primeiro troca 10 cubos por 1 barra; despois se hai 10 ou máis barras, troca 10 por 1 placa de 100.',
      },
    },
    {
      id: 'g2_s7',
      escalon: 7,
      manipulativo: 'base_10',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Desagrupación D→U',
      titulo: {
        es: 'Resta con llevada D → U',
        eu: 'Kenketa eramanarekin H → B',
        ca: 'Resta amb canvi D → U',
        gl: 'Resta con levada D → U',
      },
      subtitulo: {
        es: 'Descompón 1 barra de decena en 10 cubos cuando no alcanzan las unidades.',
        eu: 'Deskonposatu hamarreko barra 1 10 kubotan unitateak nahikoa ez direnean.',
        ca: 'Descompon 1 barra de desena en 10 cubs quan no n’hi ha prou amb les unitats.',
        gl: 'Descompón 1 barra de decena en 10 cubos cando non chegan as unidades.',
      },
      pistaCpa: {
        es: 'Si abajo hay más unidades que arriba, abre 1 decena para convertirla en 10 unidades más.',
        eu: 'Behean goian baino unitate gehiago badaude, ireki hamarreko 1 eta bihurtu 10 unitate.',
        ca: 'Si a sota hi ha més unitats que a dalt, obre 1 desena per convertir-la en 10 unitats més.',
        gl: 'Se abaixo hai máis unidades ca arriba, abre 1 decena para convertela en 10 unidades máis.',
      },
    },
    {
      id: 'g2_s8',
      escalon: 8,
      manipulativo: 'base_10',
      topicIcon: 'dice',
      competenciaLomloe: 'CE.MAT.2 · Sumandos iguales',
      titulo: {
        es: 'Grupos iguales (de 2, de 5 y de 10)',
        eu: 'Talde berdinak (2koak, 5ekoak eta 10ekoak)',
        ca: 'Grups iguals (de 2, de 5 i de 10)',
        gl: 'Grupos iguais (de 2, de 5 e de 10)',
      },
      subtitulo: {
        es: 'Calcula el total sumando grupos iguales repetidos (ej. 5 + 5 + 5).',
        eu: 'Kalkulatu guztira talde berdinak errepikatuz batuz (adib. 5 + 5 + 5).',
        ca: 'Calcula el total sumant grups iguals repetits (ex. 5 + 5 + 5).',
        gl: 'Calcula o total sumando grupos iguais repetidos (ex. 5 + 5 + 5).',
      },
      pistaCpa: {
        es: 'Cuenta cuántos grupos hay y suma la misma cantidad tantas veces como grupos ves.',
        eu: 'Zenbatu zenbat talde dauden eta batu kantitate bera talde adina aldiz.',
        ca: 'Compta quants grups hi ha i suma la mateixa quantitat tantes vegades com grups veus.',
        gl: 'Conta cantos grupos hai e suma a mesma cantidade tantas veces como grupos ves.',
      },
    },
  ],
  '3º Primaria': [
    {
      id: 'g3_s1',
      escalon: 1,
      manipulativo: 'base_10',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Canjes hasta 999',
      titulo: {
        es: 'Suma y resta con canje hasta 999',
        eu: '999ra arteko batuketa eta kenketa trukaketarekin',
        ca: 'Suma i resta amb canvi fins a 999',
        gl: 'Suma e resta con troco ata 999',
      },
      subtitulo: {
        es: 'Domina los reagrupamientos en centenas, decenas y unidades.',
        eu: 'Menderatu ehuneko, hamarreko eta unitateetako berrelkartzeak.',
        ca: 'Domina els reagrupaments en centenes, desenes i unitats.',
        gl: 'Domina os reagrupamentos en centenas, decenas e unidades.',
      },
      pistaCpa: {
        es: 'Usa los botones de canje en Base 10 para convertir 10 U↔1 D o 10 D↔1 C antes de calcular.',
        eu: 'Erabili Base 10 trukatzeko botoiak 10 B↔1 H edo 10 H↔1 E bihurtzeko.',
        ca: 'Fes servir els botons de canvi en Base 10 per convertir 10 U↔1 D o 10 D↔1 C.',
        gl: 'Usa os botóns de troco en Base 10 para converter 10 U↔1 D ou 10 D↔1 C.',
      },
    },
    {
      id: 'g3_s2',
      escalon: 2,
      manipulativo: 'tabla_pitagorica',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.2 · Tablas 1–5',
      titulo: {
        es: 'Tablas del 1 al 5 (Tabla Pitagórica)',
        eu: '1etik 5erako taulak (Taula Pitagorikoa)',
        ca: 'Taules de l’1 al 5 (Taula Pitagòrica)',
        gl: 'Táboas do 1 ao 5 (Táboa Pitagórica)',
      },
      subtitulo: {
        es: 'Encuentra productos cruzando filas y columnas en la tabla.',
        eu: 'Aurkitu biderkadurak taulako errenkadak eta zutabeak gurutzatuz.',
        ca: 'Troba productes creuant files i columnes a la taula.',
        gl: 'Atopa produtos cruzando filas e columnas na táboa.',
      },
      pistaCpa: {
        es: 'El cruce de la fila y la columna muestra el rectángulo completo de casillas.',
        eu: 'Errenkadaren eta zutabearen gurutzaketak laukizuzen osoaren laukiak erakusten ditu.',
        ca: 'L’encreuament de la fila i la columna mostra el rectangle complet de caselles.',
        gl: 'O cruzamento da fila e a columna mostra o rectángulo completo de casas.',
      },
    },
    {
      id: 'g3_s3',
      escalon: 3,
      manipulativo: 'tabla_pitagorica',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.2 · Tablas 6–10',
      titulo: {
        es: 'Tablas del 6 al 10 (trucos y simetría)',
        eu: '6tik 10erako taulak (trikimailuak eta simetria)',
        ca: 'Taules del 6 al 10 (trucs i simetria)',
        gl: 'Táboas do 6 ao 10 (trucos e simetría)',
      },
      subtitulo: {
        es: 'Aplica simetría, dobles (×6, ×8) y descomposición (×7, ×9).',
        eu: 'Aplikatu simetria, bikoitzak (×6, ×8) eta deskonposaketa (×7, ×9).',
        ca: 'Aplica simetria, dobles (×6, ×8) i descomposició (×7, ×9).',
        gl: 'Aplica simetría, dobres (×6, ×8) e descomposición (×7, ×9).',
      },
      pistaCpa: {
        es: 'Para ×9 haz ×10 menos el número; para ×6 calcula ×5 más una vez más.',
        eu: '×9 egiteko, kalkulatu ×10 ken zenbakia; ×6 egiteko, ×5 gehi zenbakia.',
        ca: 'Per fer ×9 calcula ×10 menys el nombre; per fer ×6 calcula ×5 més una vegada més.',
        gl: 'Para ×9 fai ×10 menos o número; para ×6 calcula ×5 máis unha vez máis.',
      },
    },
    {
      id: 'g3_s4',
      escalon: 4,
      manipulativo: 'tabla_pitagorica',
      topicIcon: 'lightning',
      competenciaLomloe: 'CE.MAT.3 · Conmutativa y ×10/100',
      titulo: {
        es: 'Propiedad conmutativa y ×10 / ×100',
        eu: 'Propietate trukakorra eta ×10 / ×100',
        ca: 'Propietat commutativa i ×10 / ×100',
        gl: 'Propiedade conmutativa e ×10 / ×100',
      },
      subtitulo: {
        es: 'Gira rectángulos (a×b = b×a) y multiplica por la unidad seguida de ceros.',
        eu: 'Biratu laukizuzenak (a×b = b×a) eta biderkatu 10 eta 100ekin.',
        ca: 'Gira rectangles (a×b = b×a) i multiplica per 10 i per 100.',
        gl: 'Xira rectángulos (a×b = b×a) e multiplica por 10 e por 100.',
      },
      pistaCpa: {
        es: '3 × 8 tiene las mismas casillas que 8 × 3. Al multiplicar por 10 cada unidad pasa a decena.',
        eu: '3 × 8-k eta 8 × 3-k lauki berberak dituzte. 10ez biderkatzean unitateak hamarreko bihurtzen dira.',
        ca: '3 × 8 té les mateixes caselles que 8 × 3. En multiplicar per 10 cada unitat passa a desena.',
        gl: '3 × 8 ten as mesmas casas ca 8 × 3. Ao multiplicar por 10 cada unidade pasa a decena.',
      },
    },
    {
      id: 'g3_s5',
      escalon: 5,
      manipulativo: 'modelo_area',
      topicIcon: 'geometry',
      competenciaLomloe: 'CE.MAT.2 · Modelo de Área',
      titulo: {
        es: 'Multiplicación por 1 cifra (Modelo de Área)',
        eu: 'Zifra bateko biderketa (Azalera Eredua)',
        ca: 'Multiplicació per 1 xifra (Model d’Àrea)',
        gl: 'Multiplicación por 1 cifra (Modelo de Área)',
      },
      subtitulo: {
        es: 'Descompón el número grande en decenas y unidades dentro de cajas.',
        eu: 'Deskonposatu zenbaki handia hamarreko eta unitateetan kutxetan.',
        ca: 'Descompon el nombre gran en desenes i unitats dins de caixes.',
        gl: 'Descompón o número grande en decenas e unidades dentro de caixas.',
      },
      pistaCpa: {
        es: 'Multiplica cada parte por separado (decenas por un lado, unidades por otro) y luego suma.',
        eu: 'Biderkatu zati bakoitza bereiz (hamarrekoak eta unitateak) eta gero batu biak.',
        ca: 'Multiplica cada part per separat (desenes i unitats) i després suma els resultats.',
        gl: 'Multiplica cada parte por separado (decenas e unidades) e despois suma os resultados.',
      },
    },
    {
      id: 'g3_s6',
      escalon: 6,
      manipulativo: 'modelo_area',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Algoritmo vertical',
      titulo: {
        es: 'Multiplicación por 1 cifra (algoritmo vertical)',
        eu: 'Zifra bateko biderketa (algoritmo bertikala)',
        ca: 'Multiplicació per 1 xifra (algorisme vertical)',
        gl: 'Multiplicación por 1 cifra (algoritmo vertical)',
      },
      subtitulo: {
        es: 'Conecta los productos parciales del área con el algoritmo tradicional.',
        eu: 'Lotu azalerako biderkadura partzialak ohiko algoritmoarekin.',
        ca: 'Connecta els productes parcials de l’àrea amb l’algorisme tradicional.',
        gl: 'Conecta os produtos parciais da área co algoritmo tradicional.',
      },
      pistaCpa: {
        es: 'Empieza por las unidades; si superas 9, anota la decena que te llevas para sumarla después.',
        eu: 'Hasi unitateetatik; 9 gaindituz gero, gorde eramaten duzun hamarrekoa gero batzeko.',
        ca: 'Comença per les unitats; si superes 9, anota la desena que en portes per sumar-la després.',
        gl: 'Comeza polas unidades; se superas 9, anota a decena que levas para sumala despois.',
      },
    },
    {
      id: 'g3_s7',
      escalon: 7,
      manipulativo: 'modelo_area',
      topicIcon: 'geometry',
      competenciaLomloe: 'CE.MAT.2 · Producto 2×2 cifras',
      titulo: {
        es: 'Multiplicación por 2 cifras (Modelo de Área)',
        eu: '2 zifrako biderketa (Azalera Eredua)',
        ca: 'Multiplicació per 2 xifres (Model d’Àrea)',
        gl: 'Multiplicación por 2 cifras (Modelo de Área)',
      },
      subtitulo: {
        es: 'Divide el rectángulo en 4 regiones (D+U) × (D+U) y suma las áreas.',
        eu: 'Zatitu laukizuzena 4 eremutan (H+B) × (H+B) eta batu azalerak.',
        ca: 'Divideix el rectangle en 4 regions (D+U) × (D+U) i suma les àrees.',
        gl: 'Divide o rectángulo en 4 rexións (D+U) × (D+U) e suma as áreas.',
      },
      pistaCpa: {
        es: 'Calcula los 4 rectángulos parciales y súmalos ordenadamente por filas.',
        eu: 'Kalkulatu 4 laukizuzen partzialak eta batu ordenan errenkadaka.',
        ca: 'Calcula els 4 rectangles parcials i suma’ls ordenadament per files.',
        gl: 'Calcula os 4 rectángulos parciais e súmaos ordenadamente por filas.',
      },
    },
    {
      id: 'g3_s8',
      escalon: 8,
      manipulativo: 'tabla_pitagorica',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.2 · División inversa',
      titulo: {
        es: 'División exacta como multiplicación inversa',
        eu: 'Zatiketa zehatza alderantzizko biderketa gisa',
        ca: 'Divisió exacta com a multiplicació inversa',
        gl: 'División exacta como multiplicación inversa',
      },
      subtitulo: {
        es: 'Busca en la Tabla Pitagórica qué número multiplicado da el dividendo.',
        eu: 'Bilatu Taula Pitagorikoan zein zenbakik biderkatuz ematen duen zatikizuna.',
        ca: 'Cerca a la Taula Pitagòrica quin nombre multiplicat dona el dividend.',
        gl: 'Busca na Táboa Pitagórica que número multiplicado dá o dividendo.',
      },
      pistaCpa: {
        es: 'Dividir 42 ÷ 6 es preguntarse: ¿6 por qué número da 42? Localiza 42 en la fila del 6.',
        eu: '42 ÷ 6 zatitzea hau galdetzea da: 6 bider zer da 42? Aurkitu 42a 6aren errenkadan.',
        ca: 'Dividir 42 ÷ 6 és preguntar-se: 6 per quin nombre dona 42? Localitza el 42 a la fila del 6.',
        gl: 'Dividir 42 ÷ 6 é preguntarse: 6 por que número dá 42? Localiza o 42 na fila do 6.',
      },
    },
  ],
  '4º Primaria': [
    {
      id: 'g4_s1',
      escalon: 1,
      manipulativo: 'modelo_area',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Multiplicación avanzada',
      titulo: {
        es: 'Multiplicación con llevadas y ceros intermedios',
        eu: 'Biderketa eramanekin eta tarteko zeroekin',
        ca: 'Multiplicació portant-ne i amb zeros intermedis',
        gl: 'Multiplicación con levadas e ceros intermedios',
      },
      subtitulo: {
        es: 'Multiplica números con ceros en decenas o centenas sin perder la posición.',
        eu: 'Biderkatu hamarrekoetan edo ehunekoetan zeroak dituzten zenbakiak.',
        ca: 'Multiplica nombres amb zeros a desenes o centenes sense perdre la posició.',
        gl: 'Multiplica números con ceros en decenas ou centenas sen perder a posición.',
      },
      pistaCpa: {
        es: 'Cualquier cifra × 0 es 0, pero no olvides sumar lo que te llevabas de la columna anterior.',
        eu: 'Edozein zifra × 0 = 0 da, baina ez ahaztu aurreko zutabetik zeneramana batzea.',
        ca: 'Qualsevol xifra × 0 és 0, però no oblidis sumar el que en portaves de la columna anterior.',
        gl: 'Calquera cifra × 0 é 0, pero non esquezas sumar o que levabas da columna anterior.',
      },
    },
    {
      id: 'g4_s2',
      escalon: 2,
      manipulativo: 'division_cdu',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Reparto exacto',
      titulo: {
        es: 'División exacta por 1 cifra (reparto Base 10)',
        eu: 'Zifra bateko zatiketa zehatza (Base 10 banaketa)',
        ca: 'Divisió exacta per 1 xifra (repartiment Base 10)',
        gl: 'División exacta por 1 cifra (reparto Base 10)',
      },
      subtitulo: {
        es: 'Reparte en partes iguales empezando por el orden mayor.',
        eu: 'Banatu zati berdinetan ordena handienetik hasita.',
        ca: 'Reparteix en parts iguals començant per l’ordre més gran.',
        gl: 'Reparte en partes iguais comezando pola orde maior.',
      },
      pistaCpa: {
        es: 'Si sobra alguna decena al repartir, canjéala por 10 unidades y súmala a las unidades.',
        eu: 'Banatzean hamarreko bat soberan badago, trukatu 10 unitaterengatik.',
        ca: 'Si sobra alguna desena en repartir, canvia-la per 10 unitats i suma-la a les unitats.',
        gl: 'Se sobra algunha decena ao repartir, trócaa por 10 unidades e súmaa ás unidades.',
      },
    },
    {
      id: 'g4_s3',
      escalon: 3,
      manipulativo: 'division_cdu',
      topicIcon: 'sort',
      competenciaLomloe: 'CE.MAT.2 · División entera',
      titulo: {
        es: 'División por 1 cifra con resto',
        eu: 'Zifra bateko zatiketa hondarrarekin',
        ca: 'Divisió per 1 xifra amb resta',
        gl: 'División por 1 cifra con resto',
      },
      subtitulo: {
        es: 'Halla el cociente y lo que sobra sin repartir (resto < divisor).',
        eu: 'Aurkitu zatidura eta banatu gabe geratzen dena (hondarra < zatitzailea).',
        ca: 'Troba el quocient i el que sobra sense repartir (resta < divisor).',
        gl: 'Atopa o cociente e o que sobra sen repartir (resto < divisor).',
      },
      pistaCpa: {
        es: 'El resto siempre tiene que ser menor que el divisor; si no, cabe un reparto más.',
        eu: 'Hondarra beti zatitzailea baino txikiagoa izan behar da.',
        ca: 'La resta sempre ha de ser més petita que el divisor; si no, hi cap un repartiment més.',
        gl: 'O resto sempre ten que ser menor que o divisor; se non, cabe un reparto máis.',
      },
    },
    {
      id: 'g4_s4',
      escalon: 4,
      manipulativo: 'division_cdu',
      topicIcon: 'balance',
      competenciaLomloe: 'CE.MAT.3 · Verificación',
      titulo: {
        es: 'Prueba de la división (D = d × c + r)',
        eu: 'Zatiketaren proba (D = d × c + r)',
        ca: 'Prova de la divisió (D = d × c + r)',
        gl: 'Proba da división (D = d × c + r)',
      },
      subtitulo: {
        es: 'Comprueba o reconstruye el dividendo a partir de d, c y r.',
        eu: 'Egiaztatu edo berreraiki zatikizuna d, c eta r-tik abiatuta.',
        ca: 'Comprova o reconstrueix el dividend a partir de d, c i r.',
        gl: 'Comproba ou reconstrúe o dividendo a partir de d, c e r.',
      },
      pistaCpa: {
        es: 'Multiplica divisor × cociente y al resultado súmale el resto para recuperar el total.',
        eu: 'Biderkatu zatitzailea × zatidura eta emaitzari gehitu hondarra.',
        ca: 'Multiplica divisor × quocient i al resultat suma-li la resta per recuperar el total.',
        gl: 'Multiplica divisor × cociente e ao resultado súmalle o resto para recuperar o total.',
      },
    },
    {
      id: 'g4_s5',
      escalon: 5,
      manipulativo: 'tiras_fracciones',
      topicIcon: 'fraction',
      competenciaLomloe: 'CE.MAT.1 · Fracciones propias',
      titulo: {
        es: 'Fracciones propias en tiras y recta',
        eu: 'Zatiki propioak tiratan eta zuzen zenbakizkoan',
        ca: 'Fraccions pròpies en tires i recta numèrica',
        gl: 'Fraccións propias en tiras e recta numérica',
      },
      subtitulo: {
        es: 'Identifica numerador y denominador entre 0 y 1.',
        eu: 'Identifikatu zenbakitzailea eta izendatzailea 0 eta 1 artean.',
        ca: 'Identifica numerador i denominador entre 0 i 1.',
        gl: 'Identifica numerador e denominador entre 0 e 1.',
      },
      pistaCpa: {
        es: 'El denominador dice en cuántas partes iguales se divide la unidad; el numerador cuántas tomas.',
        eu: 'Izendatzaileak unitatea zenbat zati berdinetan banatzen den dio; zenbakitzaileak zenbat hartzen diren.',
        ca: 'El denominador indica en quantes parts iguals es divideix la unitat; el numerador quantes en prens.',
        gl: 'O denominador di en cantas partes iguais se divide a unidade; o numerador cantas tomas.',
      },
    },
    {
      id: 'g4_s6',
      escalon: 6,
      manipulativo: 'tiras_fracciones',
      topicIcon: 'fraction',
      competenciaLomloe: 'CE.MAT.2 · Operador fracción',
      titulo: {
        es: 'Fracción de una cantidad',
        eu: 'Kantitate baten zatikia',
        ca: 'Fracció d’una quantitat',
        gl: 'Fracción dunha cantidade',
      },
      subtitulo: {
        es: 'Divide primero entre el denominador y multiplica por el numerador.',
        eu: 'Zatitu lehenik izendatzaileaz eta biderkatu zenbakitzaileaz.',
        ca: 'Divideix primer pel denominador i multiplica pel numerador.',
        gl: 'Divide primeiro entre o denominador e multiplica polo numerador.',
      },
      pistaCpa: {
        es: 'Reparte el total en tantos grupos iguales como indica el denominador y toma los que pide el numerador.',
        eu: 'Banatu guztira izendatzaileak adierazten dituen talde berdinetan eta hartu behar direnak.',
        ca: 'Reparteix el total en tants grups iguals com indica el denominador i pren els del numerador.',
        gl: 'Reparte o total en tantos grupos iguais como indica o denominador e toma os do numerador.',
      },
    },
    {
      id: 'g4_s7',
      escalon: 7,
      manipulativo: 'tabla_decimal',
      topicIcon: 'number_line',
      competenciaLomloe: 'CE.MAT.1 · Décimas',
      titulo: {
        es: 'Decimales básicos: décimas en recta y monedas',
        eu: 'Hamartar oinarrizkoak: hamarrenak zuzenean eta txanponetan',
        ca: 'Decimals bàsics: dècimes en recta i monedes',
        gl: 'Decimais básicos: décimas en recta e moedas',
      },
      subtitulo: {
        es: 'Relaciona décimas (0,1 = 10 céntimos) en la recta numérica.',
        eu: 'Erlazionatu hamarrenak (0,1 = 10 zentimo) zuzen zenbakizkoan.',
        ca: 'Relaciona dècimes (0,1 = 10 cèntims) a la recta numèrica.',
        gl: 'Relaciona décimas (0,1 = 10 céntimos) na recta numérica.',
      },
      pistaCpa: {
        es: 'Cada unidad se divide en 10 saltos iguales (décimas). 10 décimas forman 1 unidad entera.',
        eu: 'Unitate bakoitza 10 jauzi berdinetan banatzen da (hamarrenak). 10 hamarren = 1.',
        ca: 'Cada unitat es divideix en 10 salts iguals (dècimes). 10 dècimes formen 1 unitat.',
        gl: 'Cada unidade divídese en 10 saltos iguais (décimas). 10 décimas forman 1 unidade.',
      },
    },
    {
      id: 'g4_s8',
      escalon: 8,
      manipulativo: 'tabla_decimal',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.1 · Centésimas',
      titulo: {
        es: 'Centésimas en tabla C D U , d c',
        eu: 'Ehunenak E H B , h e taulan',
        ca: 'Centèsimes en taula C D U , d c',
        gl: 'Centésimas en táboa C D U , d c',
      },
      subtitulo: {
        es: 'Ubica y compara décimas y centésimas en la tabla posicional.',
        eu: 'Kokatu eta alderatu hamarrenak eta ehunenak posizio-taulan.',
        ca: 'Situa i compara dècimes i centèsimes a la taula posicional.',
        gl: 'Sitúa e compara décimas e centésimas na táboa posicional.',
      },
      pistaCpa: {
        es: 'La primera cifra tras la coma son décimas (d) y la segunda centésimas (c). Ej: 0,4 > 0,38.',
        eu: 'Komaren ondorengo lehen zifra hamarrenak dira (h) eta bigarrena ehunenak (e).',
        ca: 'La primera xifra rere la coma són dècimes (d) i la segona centèsimes (c). Ex: 0,4 > 0,38.',
        gl: 'A primeira cifra tras a coma son décimas (d) e a segunda centésimas (c). Ex: 0,4 > 0,38.',
      },
    },
  ],
  '5º Primaria': [
    {
      id: 'g5_s1',
      escalon: 1,
      manipulativo: 'division_cdu',
      topicIcon: 'sort',
      competenciaLomloe: 'CE.MAT.2 · División 2 cifras',
      titulo: {
        es: 'División por 2 cifras (estimación)',
        eu: '2 zifrako zatiketa (estimazioa)',
        ca: 'Divisió per 2 xifres (estimació)',
        gl: 'División por 2 cifras (estimación)',
      },
      subtitulo: {
        es: 'Redondea el divisor a la decena para tantear el cociente exacto.',
        eu: 'Biribildu zatitzailea hamarrekora zatidura estimatzeko.',
        ca: 'Arrodoneix el divisor a la desena per tantejar el quocient exacte.',
        gl: 'Arredonda o divisor á decena para tantear o cociente exacto.',
      },
      pistaCpa: {
        es: 'Tapa mentalmente la última cifra de dividendo y divisor para estimar cuántas veces cabe.',
        eu: 'Estali buruz azken zifra zenbat aldiz sartzen den estimatzeko.',
        ca: 'Tapa mentalment l’última xifra de dividend i divisor per estimar quantes vegades hi cap.',
        gl: 'Tapa mentalmente a última cifra de dividendo e divisor para estimar cantas veces cabe.',
      },
    },
    {
      id: 'g5_s2',
      escalon: 2,
      manipulativo: 'division_cdu',
      topicIcon: 'sort',
      competenciaLomloe: 'CE.MAT.2 · Ceros en el cociente',
      titulo: {
        es: 'División por 2 cifras con ceros en el cociente',
        eu: '2 zifrako zatiketa zatiduran zeroekin',
        ca: 'Divisió per 2 xifres amb zeros al quocient',
        gl: 'División por 2 cifras con ceros no cociente',
      },
      subtitulo: {
        es: 'Coloca 0 en el cociente cuando el resto parcial es menor que el divisor.',
        eu: 'Jarri 0 zatiduran hondar partziala zatitzailea baino txikiagoa denean.',
        ca: 'Posa 0 al quocient quan el residu parcial és menor que el divisor.',
        gl: 'Pon 0 no cociente cando o resto parcial é menor que o divisor.',
      },
      pistaCpa: {
        es: 'Al bajar una cifra, si el número formado sigue siendo menor que el divisor: ¡cero al cociente!',
        eu: 'Zifra jaistean zatitzailea baino txikiagoa bada: zero zatiduran!',
        ca: 'En baixar una xifra, si el nombre continua sent menor que el divisor: zero al quocient!',
        gl: 'Ao baixar unha cifra, se o número segue sendo menor que o divisor: cero ao cociente!',
      },
    },
    {
      id: 'g5_s3',
      escalon: 3,
      manipulativo: 'tabla_decimal',
      topicIcon: 'blocks',
      competenciaLomloe: 'CE.MAT.2 · Adición decimal',
      titulo: {
        es: 'Suma y resta de decimales (alineando comas)',
        eu: 'Hamartarren batuketa eta kenketa (komak lerrokatuz)',
        ca: 'Suma i resta de decimals (alineant comes)',
        gl: 'Suma e resta de decimais (aliñando comas)',
      },
      subtitulo: {
        es: 'Alinea cada orden en la tabla C D U , d c y completa ceros si hace falta.',
        eu: 'Lerrokatu ordena bakoitza E H B , h e taulan eta osatu zeroekin.',
        ca: 'Alinea cada ordre a la taula C D U , d c i completa amb zeros si cal.',
        gl: 'Aliña cada orde na táboa C D U , d c e completa ceros se fai falta.',
      },
      pistaCpa: {
        es: 'La coma siempre queda en la misma columna. Rellena los huecos decimales con 0 (ej. 4,5 = 4,50).',
        eu: 'Koma beti zutabe berean geratzen da. Bete hutsune hamartarrak 0rekin.',
        ca: 'La coma sempre queda a la mateixa columna. Omple els buits decimals amb 0 (ex. 4,5 = 4,50).',
        gl: 'A coma sempre queda na mesma columna. Enche os ocos decimais con 0 (ex. 4,5 = 4,50).',
      },
    },
    {
      id: 'g5_s4',
      escalon: 4,
      manipulativo: 'tabla_decimal',
      topicIcon: 'lightning',
      competenciaLomloe: 'CE.MAT.2 · Producto decimal',
      titulo: {
        es: 'Multiplicación de decimales',
        eu: 'Hamartarren biderketa',
        ca: 'Multiplicació de decimals',
        gl: 'Multiplicación de decimais',
      },
      subtitulo: {
        es: 'Multiplica como enteros y coloca la coma sumando las cifras decimales.',
        eu: 'Biderkatu osoak bezala eta kokatu koma zifra hamartarrak batuz.',
        ca: 'Multiplica com enters i col·loca la coma sumant les xifres decimals.',
        gl: 'Multiplica como enteiros e coloca a coma sumando as cifras decimais.',
      },
      pistaCpa: {
        es: 'Estima el resultado entero primero y cuenta el total de cifras decimales entre ambos factores.',
        eu: 'Estimatu emaitza osoa lehenik eta zenbatu bi faktoreen zifra hamartarrak.',
        ca: 'Estima primer el resultat enter i compta el total de xifres decimals dels dos factors.',
        gl: 'Estima primeiro o resultado enteiro e conta o total de cifras decimais dos dous factores.',
      },
    },
    {
      id: 'g5_s5',
      escalon: 5,
      manipulativo: 'tiras_fracciones',
      topicIcon: 'fraction',
      competenciaLomloe: 'CE.MAT.1 · Equivalencia',
      titulo: {
        es: 'Fracciones equivalentes (amplificar y simplificar)',
        eu: 'Zatiki baliokideak (anplifikatu eta sinplifikatu)',
        ca: 'Fraccions equivalents (amplificar i simplificar)',
        gl: 'Fraccións equivalentes (amplificar e simplificar)',
      },
      subtitulo: {
        es: 'Comprueba en tiras que dos fracciones ocupan exactamente la misma longitud.',
        eu: 'Egiaztatu tiratan bi zatikik luzera bera hartzen dutela.',
        ca: 'Comprova en tires que dues fraccions ocupen exactament la mateixa longitud.',
        gl: 'Comproba en tiras que dúas fraccións ocupan exactamente a mesma lonxitude.',
      },
      pistaCpa: {
        es: 'Multiplica o divide numerador y denominador por el mismo número distinto de 0.',
        eu: 'Biderkatu edo zatitu zenbakitzailea eta izendatzailea zenbaki berberaz.',
        ca: 'Multiplica o divideix numerador i denominador pel mateix nombre diferent de 0.',
        gl: 'Multiplica ou divide numerador e denominador polo mesmo número distinto de 0.',
      },
    },
    {
      id: 'g5_s6',
      escalon: 6,
      manipulativo: 'tiras_fracciones',
      topicIcon: 'fraction',
      competenciaLomloe: 'CE.MAT.2 · Fracciones homogéneas',
      titulo: {
        es: 'Suma y resta de fracciones (igual denominador)',
        eu: 'Zatikien batuketa eta kenketa (izendatzaile bera)',
        ca: 'Suma i resta de fraccions (mateix denominador)',
        gl: 'Suma e resta de fraccións (igual denominador)',
      },
      subtitulo: {
        es: 'Opera con los numeradores manteniendo el tamaño de cada parte.',
        eu: 'Eragiketa egin zenbakitzaileekin, zati bakoitzaren tamaina mantenduz.',
        ca: 'Opera amb els numeradors mantenint la mida de cada part.',
        gl: 'Opera cos numeradores mantendo o tamaño de cada parte.',
      },
      pistaCpa: {
        es: 'Las piezas miden lo mismo: suma o resta solo los numeradores y deja igual el denominador.',
        eu: 'Piezek tamaina bera dute: batu edo kendu zenbakitzaileak soilik.',
        ca: 'Les peces mesuren el mateix: suma o resta només els numeradors i deixa igual el denominador.',
        gl: 'As pezas miden o mesmo: suma ou resta só os numeradores e deixa igual o denominador.',
      },
    },
    {
      id: 'g5_s7',
      escalon: 7,
      manipulativo: 'tiras_fracciones',
      topicIcon: 'fraction',
      competenciaLomloe: 'CE.MAT.2 · Fracciones heterogéneas',
      titulo: {
        es: 'Suma y resta de fracciones (distinto denominador)',
        eu: 'Zatikien batuketa eta kenketa (izendatzaile desberdina)',
        ca: 'Suma i resta de fraccions (diferent denominador)',
        gl: 'Suma e resta de fraccións (distinto denominador)',
      },
      subtitulo: {
        es: 'Busca fracciones equivalentes con denominador común antes de operar.',
        eu: 'Bilatu izendatzaile komuneko zatiki baliokideak eragiketa baino lehen.',
        ca: 'Cerca fraccions equivalents amb denominador comú abans d’operar.',
        gl: 'Busca fraccións equivalentes con denominador común antes de operar.',
      },
      pistaCpa: {
        es: 'Convierte primero las dos tiras al mismo tamaño de pieza (denominador común) y luego suma o resta.',
        eu: 'Bihurtu bi tirak pieza-tamaina berera (izendatzaile komuna) eta gero batu edo kendu.',
        ca: 'Converteix primer les dues tires a la mateixa mida de peça (denominador comú).',
        gl: 'Converte primeiro as dúas tiras ao mesmo tamaño de peza (denominador común).',
      },
    },
    {
      id: 'g5_s8',
      escalon: 8,
      manipulativo: 'jerarquia',
      topicIcon: 'sort',
      competenciaLomloe: 'CE.MAT.3 · Jerarquía',
      titulo: {
        es: 'Jerarquía de operaciones con paréntesis',
        eu: 'Eragiketen hierarkia parentesiekin',
        ca: 'Jerarquia d’operacions amb parèntesis',
        gl: 'Xerarquía de operacións con parénteses',
      },
      subtitulo: {
        es: 'Resuelve siguiendo el orden: 1.º Paréntesis, 2.º × y ÷, 3.º + y −.',
        eu: 'Ebatzi ordena jarraituz: 1. Parentesiak, 2. × eta ÷, 3. + eta −.',
        ca: 'Resol seguint l’ordre: 1r Parèntesis, 2n × i ÷, 3r + i −.',
        gl: 'Resolve seguindo a orde: 1.º Parénteses, 2.º × e ÷, 3.º + e −.',
      },
      pistaCpa: {
        es: 'Resuelve paso a paso: primero lo de dentro del paréntesis, luego ×/÷ de izq. a der., y al final +/−.',
        eu: 'Ebatzi urratsez urrats: lehenik parentesia, gero ×/÷ eta amaieran +/−.',
        ca: 'Resol pas a pas: primer el parèntesi, després ×/÷ d’esq. a dreta, i al final +/−.',
        gl: 'Resolve paso a paso: primeiro a paréntese, despois ×/÷ de esq. a der., e ao final +/−.',
      },
    },
  ],
  '6º Primaria': [
    {
      id: 'g6_s1',
      escalon: 1,
      manipulativo: 'tabla_decimal',
      topicIcon: 'number_line',
      competenciaLomloe: 'CE.MAT.2 · División decimal ÷ natural',
      titulo: {
        es: 'División de decimal entre natural',
        eu: 'Hamartarra zenbaki arruntaz zatitzea',
        ca: 'Divisió de decimal entre natural',
        gl: 'División de decimal entre natural',
      },
      subtitulo: {
        es: 'Coloca la coma en el cociente justo al bajar la primera cifra decimal.',
        eu: 'Kokatu koma zatiduran lehen zifra hamartarra jaistean.',
        ca: 'Posa la coma al quocient just en baixar la primera xifra decimal.',
        gl: 'Coloca a coma no cociente xusto ao baixar a primeira cifra decimal.',
      },
      pistaCpa: {
        es: 'Divide la parte entera normal; al cruzar la coma y bajar las décimas, escribe la coma en el cociente.',
        eu: 'Zatitu zati osoa normal; koma zeharkatzean jarri koma zatiduran.',
        ca: 'Divideix la part entera normal; en creuar la coma i baixar les dècimes, posa la coma al quocient.',
        gl: 'Divide a parte enteira normal; ao cruzar a coma e baixar as décimas, pon a coma no cociente.',
      },
    },
    {
      id: 'g6_s2',
      escalon: 2,
      manipulativo: 'tabla_decimal',
      topicIcon: 'lightning',
      competenciaLomloe: 'CE.MAT.2 · División entre decimales',
      titulo: {
        es: 'División entre números decimales',
        eu: 'Zenbaki hamartarren arteko zatiketa',
        ca: 'Divisió entre nombres decimals',
        gl: 'División entre números decimais',
      },
      subtitulo: {
        es: 'Multiplica dividendo y divisor por 10 o 100 para eliminar la coma del divisor.',
        eu: 'Biderkatu zatikizuna eta zatitzailea 10ez edo 100ez zatitzaileko koma kentzeko.',
        ca: 'Multiplica dividend i divisor per 10 o 100 per eliminar la coma del divisor.',
        gl: 'Multiplica dividendo e divisor por 10 ou 100 para eliminar a coma do divisor.',
      },
      pistaCpa: {
        es: 'Desplaza la coma el mismo número de lugares a la derecha en dividendo y divisor.',
        eu: 'Mugitu koma leku kopuru bera eskuinera zatikizunean eta zatitzailean.',
        ca: 'Desplaça la coma el mateix nombre de llocs a la dreta en dividend i divisor.',
        gl: 'Despraza a coma o mesmo número de lugares á dereita en dividendo e divisor.',
      },
    },
    {
      id: 'g6_s3',
      escalon: 3,
      manipulativo: 'cuadricula_10x10',
      topicIcon: 'fraction',
      competenciaLomloe: 'CE.MAT.2 · Producto de fracciones',
      titulo: {
        es: 'Multiplicación de fracciones (Modelo de Área)',
        eu: 'Zatikien biderketa (Azalera Eredua)',
        ca: 'Multiplicació de fraccions (Model d’Àrea)',
        gl: 'Multiplicación de fraccións (Modelo de Área)',
      },
      subtitulo: {
        es: 'Visualiza el cruce vertical y horizontal de dos fracciones sobre la unidad.',
        eu: 'Ikusi bi zatikien gurutzaketa bertikal eta horizontala unitatean.',
        ca: 'Visualitza l’encreuament vertical i horitzontal de dues fraccions sobre la unitat.',
        gl: 'Visualiza o cruzamento vertical e horizontal de dúas fraccións sobre a unidade.',
      },
      pistaCpa: {
        es: 'La zona donde coinciden ambos colores es el numerador (a×c) y el total de casillas el denominador (b×d).',
        eu: 'Bi koloreak bat egiten duten gunea zenbakitzailea da (a×c) eta guztira izendatzailea (b×d).',
        ca: 'La zona on coincideixen tots dos colors és el numerador (a×c) i el total de caselles el denominador (b×d).',
        gl: 'A zona onde coinciden ambas cores é o numerador (a×c) e o total de casas o denominador (b×d).',
      },
    },
    {
      id: 'g6_s4',
      escalon: 4,
      manipulativo: 'tiras_fracciones',
      topicIcon: 'fraction',
      competenciaLomloe: 'CE.MAT.2 · División de fracciones',
      titulo: {
        es: 'División de fracciones',
        eu: 'Zatikien zatiketa',
        ca: 'Divisió de fraccions',
        gl: 'División de fraccións',
      },
      subtitulo: {
        es: 'Cuántas veces cabe una fracción dentro de otra o multiplicación por la inversa.',
        eu: 'Zenbat aldiz sartzen den zatiki bat beste batean edo alderantzizko biderketa.',
        ca: 'Quantes vegades hi cap una fracció dins d’una altra o multiplicació per la inversa.',
        gl: 'Cantas veces cabe unha fracción dentro doutra ou multiplicación pola inversa.',
      },
      pistaCpa: {
        es: 'Dividir entre c/d equivale a multiplicar por su inversa d/c: multiplica en cruz (a×d)/(b×c).',
        eu: 'c/d-z zatitzea d/c alderantzizkoaz biderkatzea bezalakoa da: gurutzatuta biderkatu.',
        ca: 'Dividir entre c/d equival a multiplicar per la seva inversa d/c: multiplica en creu (a×d)/(b×c).',
        gl: 'Dividir entre c/d equivale a multiplicar pola súa inversa d/c: multiplica en cruz (a×d)/(b×c).',
      },
    },
    {
      id: 'g6_s5',
      escalon: 5,
      manipulativo: 'cuadricula_10x10',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.1 · Equivalencia F-D-%',
      titulo: {
        es: 'Equivalencia Fracción ↔ Decimal ↔ % (10×10)',
        eu: 'Zatikia ↔ Hamartarra ↔ % baliokidetza (10×10)',
        ca: 'Equivalència Fracció ↔ Decimal ↔ % (10×10)',
        gl: 'Equivalencia Fracción ↔ Decimal ↔ % (10×10)',
      },
      subtitulo: {
        es: 'Conecta porciones sobre 100 cuadritos con decimales y porcentajes.',
        eu: 'Lotu 100 laukitxoen gaineko zatiak hamartarrekin eta ehunekoekin.',
        ca: 'Connecta porcions sobre 100 quadrets amb decimals i percentatges.',
        gl: 'Conecta porcións sobre 100 cadriños con decimais e porcentaxes.',
      },
      pistaCpa: {
        es: 'En la rejilla 10×10 hay 100 cuadritos: 25 cuadritos = 25/100 = 1/4 = 0,25 = 25%.',
        eu: '10×10 saretan 100 laukitxo daude: 25 laukitxo = 25/100 = 1/4 = 0,25 = %25.',
        ca: 'A la graella 10×10 hi ha 100 quadrets: 25 quadrets = 25/100 = 1/4 = 0,25 = 25%.',
        gl: 'Na grella 10×10 hai 100 cadriños: 25 cadriños = 25/100 = 1/4 = 0,25 = 25%.',
      },
    },
    {
      id: 'g6_s6',
      escalon: 6,
      manipulativo: 'cuadricula_10x10',
      topicIcon: 'grid_100',
      competenciaLomloe: 'CE.MAT.2 · Porcentajes',
      titulo: {
        es: 'Cálculo de porcentajes (10%, 25%, 50%, 75%)',
        eu: 'Ehunekoen kalkulua (%10, %25, %50, %75)',
        ca: 'Càlcul de percentatges (10%, 25%, 50%, 75%)',
        gl: 'Cálculo de porcentaxes (10%, 25%, 50%, 75%)',
      },
      subtitulo: {
        es: 'Usa estrategias visuales rápidas (÷10, ÷4, ÷2) para calcular porcentajes.',
        eu: 'Erabili estrategia bisual azkarrak (÷10, ÷4, ÷2) ehunekoak kalkulatzeko.',
        ca: 'Fes servir estratègies visuals ràpides (÷10, ÷4, ÷2) per calcular percentatges.',
        gl: 'Usa estratexias visuais rápidas (÷10, ÷4, ÷2) para calcular porcentaxes.',
      },
      pistaCpa: {
        es: '50% es la mitad (÷2), 25% la cuarta parte (÷4), 10% es dividir entre 10 y 75% son tres cuartos.',
        eu: '%50 erdia da (÷2), %25 laurdena (÷4), %10 hamarrez zatitzea eta %75 hiru laurden.',
        ca: '50% és la meitat (÷2), 25% la quarta part (÷4), 10% és dividir per 10 i 75% tres quarts.',
        gl: '50% é a metade (÷2), 25% a cuarta parte (÷4), 10% é dividir entre 10 e 75% tres cuartos.',
      },
    },
    {
      id: 'g6_s7',
      escalon: 7,
      manipulativo: 'cuadricula_10x10',
      topicIcon: 'geometry',
      competenciaLomloe: 'CE.MAT.1 · Potencias',
      titulo: {
        es: 'Potencias y cuadrados perfectos (cuadrículas)',
        eu: 'Berreketak eta karratu perfektuak (laukiak)',
        ca: 'Potències i quadrats perfectes (quadrícules)',
        gl: 'Potencias e cadrados perfectos (cuadrículas)',
      },
      subtitulo: {
        es: 'Construye cuadrados n×n y potencias de base y exponente.',
        eu: 'Eraiki n×n karratuak eta oinarri eta berretzailedun berreketak.',
        ca: 'Construeix quadrats n×n i potències de base i exponent.',
        gl: 'Constrúe cadrados n×n e potencias de base e expoñente.',
      },
      pistaCpa: {
        es: 'Un número al cuadrado (n²) forma un cuadrado de lado n con n×n cuadraditos. ¡No es n×2!',
        eu: 'Zenbaki bat karratura (n²) n aldeko karratu bat da, n×n laukitxorekin. Ez da n×2!',
        ca: 'Un nombre al quadrat (n²) forma un quadrat de costat n amb n×n quadrets. No és n×2!',
        gl: 'Un número ao cadrado (n²) forma un cadrado de lado n con n×n cadriños. Non é n×2!',
      },
    },
    {
      id: 'g6_s8',
      escalon: 8,
      manipulativo: 'cuadricula_10x10',
      topicIcon: 'geometry',
      competenciaLomloe: 'CE.MAT.2 · Raíz cuadrada',
      titulo: {
        es: 'Raíces cuadradas exactas (lado del cuadrado)',
        eu: 'Erro koadro zehatzak (karratuaren aldea)',
        ca: 'Arrels quadrades exactes (costat del quadrat)',
        gl: 'Raíces cadradas exactas (lado do cadrado)',
      },
      subtitulo: {
        es: 'Encuentra la longitud del lado que genera una cuadrícula de área exacta.',
        eu: 'Aurkitu azalera zehatzeko karratua osatzen duen aldearen luzera.',
        ca: 'Troba la longitud del costat que genera una quadrícula d’àrea exacta.',
        gl: 'Atopa a lonxitude do lado que xera unha cuadrícula de área exacta.',
      },
      pistaCpa: {
        es: 'La raíz cuadrada √N pregunta: si tengo N baldosas en un cuadrado perfecto, ¿cuánto mide su lado?',
        eu: '√N erro koadroak hau galdetzen du: N lauza baditut karratu batean, zenbat neurtzen du aldeak?',
        ca: 'L’arrel quadrada √N pregunta: si tinc N rajoles en un quadrat perfecte, quant mesura el costat?',
        gl: 'A raíz cadrada √N pregunta: se teño N baldosas nun cadrado perfecto, canto mide o seu lado?',
      },
    },
  ],
};

export interface LocalizedGimnasioStep {
  id: string;
  curso: CursoPrimaria;
  escalon: number;
  ciclo: 1 | 2 | 3;
  manipulativo: GimnasioManipulativeKind;
  topicIcon: MissionTopicKind;
  competenciaLomloe: string;
  titulo: string;
  subtitulo: string;
  pistaCpa: string;
  isCustomMission?: boolean;
  customParams?: GimnasioCustomMissionParams;
  sourceProposalId?: string;
}

export function resolveCicloForCurso(curso: CursoPrimaria): 1 | 2 | 3 {
  if (curso === '1º Primaria' || curso === '2º Primaria') return 1;
  if (curso === '3º Primaria' || curso === '4º Primaria') return 2;
  return 3;
}

export function resolveManipulativeForOperation(
  op: GimnasioOperationType,
  dividendDecimals: 0 | 1 | 2,
  divisorDecimals: 0 | 1 | 2
): GimnasioManipulativeKind {
  if (dividendDecimals > 0 || divisorDecimals > 0) return 'tabla_decimal';
  if (op === 'division') return 'division_cdu';
  if (op === 'multiplicacion') return 'modelo_area';
  return 'base_10';
}

export function loadLocalCustomGimnasioMissions(
  curso?: CursoPrimaria
): LocalizedGimnasioStep[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_GIMNASIO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m: any) =>
        m &&
        typeof m.id === 'string' &&
        m.customParams &&
        (!curso || m.curso === curso)
    ) as LocalizedGimnasioStep[];
  } catch {
    return [];
  }
}

export function saveLocalCustomGimnasioMission(mission: LocalizedGimnasioStep): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadLocalCustomGimnasioMissions();
    const filtered = existing.filter((m) => m.id !== mission.id);
    window.localStorage.setItem(
      CUSTOM_GIMNASIO_STORAGE_KEY,
      JSON.stringify([...filtered, mission])
    );
  } catch {
    // Silencioso si localStorage no está disponible
  }
}

export function getGimnasioSteps(
  curso: CursoPrimaria,
  locale: SupportedLocale = getActiveLocale()
): LocalizedGimnasioStep[] {
  const list = RAW_GIMNASIO_CATALOG[curso] || RAW_GIMNASIO_CATALOG['2º Primaria'];
  const ciclo = resolveCicloForCurso(curso);
  const base: LocalizedGimnasioStep[] = list.map((item) => ({
    id: item.id,
    curso,
    escalon: item.escalon,
    ciclo,
    manipulativo: item.manipulativo,
    topicIcon: item.topicIcon,
    competenciaLomloe: item.competenciaLomloe,
    titulo: item.titulo[locale] || item.titulo.es,
    subtitulo: item.subtitulo[locale] || item.subtitulo.es,
    pistaCpa: item.pistaCpa[locale] || item.pistaCpa.es,
  }));

  // Mezclar misiones personalizadas locales del curso (como respaldo/inmediatez)
  const localCustom = loadLocalCustomGimnasioMissions(curso);
  if (localCustom.length === 0) return base;

  const seenIds = new Set(base.map((b) => b.id));
  let nextEscalon = base.length;
  for (const cm of localCustom) {
    if (seenIds.has(cm.id)) continue;
    nextEscalon += 1;
    seenIds.add(cm.id);
    base.push({
      ...cm,
      curso,
      ciclo,
      escalon: nextEscalon,
      isCustomMission: true,
    });
  }
  return base;
}

export function getGimnasioStep(
  curso: CursoPrimaria,
  escalon: number,
  locale: SupportedLocale = getActiveLocale()
): LocalizedGimnasioStep {
  const steps = getGimnasioSteps(curso, locale);
  const target = Math.max(1, Math.round(escalon || 1));
  return steps.find((s) => s.escalon === target) || steps[0];
}
