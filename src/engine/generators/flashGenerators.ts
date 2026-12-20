import type { CursoPrimaria, ErrorConceptualTipo, FlashItem, FlashMision, ScaffoldingLevel } from '../../data/math/types';
import type {
  ChallengeGenerator,
  ChallengeGeneratorOptions,
  CpaScaffoldSpec,
  GeneratedChallenge,
} from '../MissionEngine';
import {
  buildUniqueNumericOptions,
  buildUniqueStringOptions,
  formatBasqueNoun,
  formatEsDecimal,
  formatEsNumber,
  getActiveLocale,
  getMathGlossary,
  nextInstanceId,
  pickL,
  pickOne,
  randInt,
} from './sharedRandom';

export interface FlashChallengePayload {
  item: FlashItem;
  exposicionMs: number;
}

function getGradeNumericScale(curso: CursoPrimaria): number {
  switch (curso) {
    case '1º Primaria':
      return 1;
    case '2º Primaria':
      return 2;
    case '3º Primaria':
      return 3;
    case '4º Primaria':
      return 4;
    case '5º Primaria':
      return 5;
    case '6º Primaria':
      return 6;
  }
}

function adjustExposicionMs(baseMs: number, level: ScaffoldingLevel): number {
  if (level === 1) return Math.min(3600, baseMs + 700);
  if (level === 3) return Math.max(850, Math.round(baseMs * 0.72));
  return baseMs;
}

function buildFlashChallenge(
  templateId: string,
  signature: string,
  item: FlashItem,
  exposicionMs: number,
  errorSiFalla: ErrorConceptualTipo,
  explicacionCpa: string,
  cpaScaffold?: CpaScaffoldSpec,
  scaffoldingLevel: ScaffoldingLevel = 2
): GeneratedChallenge<FlashChallengePayload> {
  return {
    instanceId: nextInstanceId('flash'),
    signature,
    templateId,
    errorSiFalla,
    explicacionCpa,
    cpaScaffold,
    scaffoldingLevel,
    payload: {
      item,
      exposicionMs: adjustExposicionMs(exposicionMs, scaffoldingLevel),
    },
  };
}

type FlashRecipeFn = (mision: FlashMision, salt: number) => GeneratedChallenge<FlashChallengePayload>;

const grade4Recipes: Record<number, FlashRecipeFn[]> = {
  // M1: Cuadrícula 100 -> Decimal y %
  1: [
    (m, s) => {
      const loc = getActiveLocale();
      const n = ((randInt(11, 97) + s * 7) % 88) + 11;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        formatEsDecimal(n / 100, 2),
        [
          `0,0${n}`,
          `1,${String(n).padStart(2, '0')}`,
          formatEsDecimal(Math.min(99, n + 10) / 100, 2),
          formatEsDecimal(Math.max(1, n - 10) / 100, 2),
        ],
        4
      );
      const exp = pickL(
        {
          es: `${n} de cada 100 cuadritos son ${n} centésimas = ${formatEsDecimal(n / 100, 2)}.`,
          eu: `100 laukitxotik ${n} ehunenak dira: ${n} ehunen = ${formatEsDecimal(n / 100, 2)}.`,
          ca: `${n} de cada 100 quadrets són ${n} centèsimes = ${formatEsDecimal(n / 100, 2)}.`,
          gl: `${n} de cada 100 cadriños son ${n} centésimas = ${formatEsDecimal(n / 100, 2)}.`,
        },
        loc
      );
      const consigna = pickL(
        {
          es: 'En la cuadrícula de 100, ¿qué decimal viste iluminado?',
          eu: '100eko sarean, zer zenbaki hamartar ikusi duzu argiztatuta?',
          ca: 'A la quadrícula de 100, quin decimal has vist il·luminat?',
          gl: 'Na cuadrícula de 100, que decimal viches iluminado?',
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f1_cuad_dec',
        `g4_f1_cuad_dec_${n}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'cuadricula_100',
          consigna,
          cantidad: n,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'valor_posicional',
        exp,
        { kind: 'cuadricula_100', cantidad: n, modo: 'decimal', etiqueta: '10 × 10 = 100' }
      );
    },
    (m, s) => {
      const loc = getActiveLocale();
      const n = [15, 20, 25, 30, 35, 40, 45, 50, 60, 65, 70, 75, 80, 85, 90, 95][(randInt(0, 15) + s) % 16];
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        `${n}%`,
        [`${Math.max(5, n - 10)}%`, `${Math.min(99, n + 10)}%`, `${100 - n}%`],
        4
      );
      const exp = pickL(
        {
          es: `${n} cuadritos pintados de 100 representan exactamente el ${n}%.`,
          eu: `100etik margotutako ${n} laukitxok %${n} adierazten dute zehazki.`,
          ca: `${n} quadrets pintats de 100 representen exactament el ${n}%.`,
          gl: `${n} cadriños pintados de 100 representan exactamente o ${n}%.`,
        },
        loc
      );
      const consigna = pickL(
        {
          es: '¿Qué porcentaje de la placa de 100 estaba coloreado?',
          eu: '100eko plakaren zer ehuneko zegoen margotuta?',
          ca: 'Quin percentatge de la placa de 100 estava acolorit?',
          gl: 'Que porcentaxe da placa de 100 estaba coloreado?',
        },
        loc
      );
      const resumen = pickL(
        {
          es: `${n} cuadritos de 100 = ${n}% = 0,${String(n).padStart(2, '0')}`,
          eu: `100etik ${n} laukitxo = %${n} = 0,${String(n).padStart(2, '0')}`,
          ca: `${n} quadrets de 100 = ${n}% = 0,${String(n).padStart(2, '0')}`,
          gl: `${n} cadriños de 100 = ${n}% = 0,${String(n).padStart(2, '0')}`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f1_cuad_pct',
        `g4_f1_cuad_pct_${n}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'cuadricula_100',
          consigna,
          cantidad: n,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'estimacion',
        exp,
        { kind: 'cuadricula_100', cantidad: n, modo: 'porcentaje', etiqueta: '10 × 10 = 100 (%)' }
      );
    },
  ],
  // M2: Dobles y mitades de 3 cifras
  2: [
    (m, s) => {
      const loc = getActiveLocale();
      const g = getMathGlossary(loc);
      const base = randInt(105, 465) + (s % 5);
      const ans = base * 2;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ans,
        [ans - 10, ans + 10, ans - 20, ans + 100],
        (v) => formatEsNumber(v)
      );
      const cPart = Math.floor(base / 100) * 100;
      const rPart = base % 100;
      const exp = pickL(
        {
          es: `Descomponemos ${base}: doble de ${cPart} + doble de ${rPart} = ${formatEsNumber(ans)}.`,
          eu: `${base} deskonposatzen dugu: ${cPart}en bikoitza + ${rPart}en bikoitza = ${formatEsNumber(ans)}.`,
          ca: `Descomponem ${base}: doble de ${cPart} + doble de ${rPart} = ${formatEsNumber(ans)}.`,
          gl: `Descompoñemos ${base}: dobre de ${cPart} + dobre de ${rPart} = ${formatEsNumber(ans)}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f2_doble',
        `g4_f2_doble_${base}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'dobles_mitades',
          consigna: pickL(
            {
              es: 'Calcula el doble al vuelo:',
              eu: 'Kalkulatu bikoitza berehala:',
              ca: 'Calcula el doble al vol:',
              gl: 'Calcula o dobre ao voo:',
            },
            loc
          ),
          expresionFlash:
            loc === 'eu'
              ? `${formatEsNumber(base)} · ${g.calculo.doble}`
              : `${g.calculo.doble} de ${formatEsNumber(base)}`,
          subtextoFlash: pickL(
            {
              es: 'Dobla centenas, decenas y unidades',
              eu: 'Bikoiztu ehunekoak, hamarrekoak eta batekoak',
              ca: 'Dobla centenes, desenes i unitats',
              gl: 'Dobra centenas, decenas e unidades',
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'canjes',
        exp,
        { kind: 'recta_salto', inicio: base, salto: base, op: 'suma' }
      );
    },
    (m, s) => {
      const loc = getActiveLocale();
      const g = getMathGlossary(loc);
      const half = randInt(110, 480) + (s % 4);
      const base = half * 2;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        half,
        [half - 10, half + 10, half + 5, half - 50],
        (v) => formatEsNumber(v)
      );
      const exp = pickL(
        {
          es: `La mitad de ${formatEsNumber(base)} es ${formatEsNumber(half)} porque ${formatEsNumber(half)} + ${formatEsNumber(half)} = ${formatEsNumber(base)}.`,
          eu: `${formatEsNumber(base)}ren erdia ${formatEsNumber(half)} da, ${formatEsNumber(half)} + ${formatEsNumber(half)} = ${formatEsNumber(base)} delako.`,
          ca: `La meitat de ${formatEsNumber(base)} és ${formatEsNumber(half)} perquè ${formatEsNumber(half)} + ${formatEsNumber(half)} = ${formatEsNumber(base)}.`,
          gl: `A metade de ${formatEsNumber(base)} é ${formatEsNumber(half)} porque ${formatEsNumber(half)} + ${formatEsNumber(half)} = ${formatEsNumber(base)}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f2_mitad',
        `g4_f2_mitad_${base}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'dobles_mitades',
          consigna: pickL(
            {
              es: 'Calcula la mitad exacta:',
              eu: 'Kalkulatu erdi zehatza:',
              ca: 'Calcula la meitat exacta:',
              gl: 'Calcula a metade exacta:',
            },
            loc
          ),
          expresionFlash:
            loc === 'eu'
              ? `${formatEsNumber(base)} · ${g.calculo.mitad}`
              : `${g.calculo.mitad} de ${formatEsNumber(base)}`,
          subtextoFlash: pickL(
            {
              es: 'Divide entre 2 por descomposición',
              eu: 'Zatitu 2z deskonposizioaren bidez',
              ca: 'Divideix entre 2 per descomposició',
              gl: 'Divide entre 2 por descomposición',
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'canjes',
        exp,
        {
          kind: 'flash_patron',
          resumen:
            loc === 'eu'
              ? `${formatEsNumber(base)}ren ${g.calculo.mitad.toLowerCase()} → ${formatEsNumber(half)}`
              : `${g.calculo.mitad} de ${formatEsNumber(base)} → ${formatEsNumber(half)}`,
          pista: pickL(
            {
              es: `Divide entre 2 por partes: centenas, decenas y unidades de ${formatEsNumber(base)}.`,
              eu: `Zatitu 2z zatika: ${formatEsNumber(base)}ren ehunekoak, hamarrekoak eta batekoak.`,
              ca: `Divideix entre 2 per parts: centenes, desenes i unitats de ${formatEsNumber(base)}.`,
              gl: `Divide entre 2 por partes: centenas, decenas e unidades de ${formatEsNumber(base)}.`,
            },
            loc
          ),
        }
      );
    },
  ],
  // M3: Base 10 hasta 999 (con ceros intermedios)
  3: [
    (m, s) => {
      const loc = getActiveLocale();
      const c = randInt(1, 8);
      const d = s % 3 === 0 ? 0 : randInt(1, 9);
      const u = s % 3 === 1 ? 0 : randInt(1, 9);
      const val = c * 100 + d * 10 + u;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        val,
        [c * 100 + u * 10 + d, d * 100 + c * 10 + u, val + 10, val - 10],
        (v) => formatEsNumber(v)
      );
      const exp = pickL(
        {
          es: `${c} placas (${c * 100}) + ${d} barras (${d * 10}) + ${u} cubos = ${val}.`,
          eu: `${formatBasqueNoun(c, 'plaka')} (${c * 100}) + ${formatBasqueNoun(d, 'barra')} (${d * 10}) + ${formatBasqueNoun(u, 'kubo')} = ${val}.`,
          ca: `${c} plaques (${c * 100}) + ${d} barres (${d * 10}) + ${u} cubs = ${val}.`,
          gl: `${c} placas (${c * 100}) + ${d} barras (${d * 10}) + ${u} cubos = ${val}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f3_b10',
        `g4_f3_b10_${val}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'base_10',
          consigna: pickL(
            {
              es: '¿Qué número forman estos bloques Base 10?',
              eu: 'Zer zenbaki osatzen dute 10 oinarriko bloke hauek?',
              ca: 'Quin nombre formen aquests blocs Base 10?',
              gl: 'Que número forman estes bloques Base 10?',
            },
            loc
          ),
          base10: { centenas: c, decenas: d, unidades: u },
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'valor_posicional',
        exp,
        {
          kind: 'numeracion',
          numero: val,
          label: pickL(
            {
              es: 'Composición en bloques Base 10',
              eu: '10 oinarriko blokeen osaera',
              ca: 'Composició en blocs Base 10',
              gl: 'Composición en bloques Base 10',
            },
            loc
          ),
        }
      );
    },
  ],
  // M4: Redondeo y estimación de productos
  4: [
    (m, s) => {
      const loc = getActiveLocale();
      const centena = randInt(2, 8) * 100;
      const delta = pickOne([-3, -2, -1, 1, 2, 3]);
      const factorA = centena + delta + (s % 2 === 0 ? 0 : pickOne([-4, 4]));
      const factorB = randInt(3, 8);
      const redondeado = Math.round(factorA / 100) * 100;
      const exactEstim = redondeado * factorB;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        exactEstim,
        [exactEstim + 200, exactEstim - 200, (redondeado - 100) * factorB, exactEstim + 400],
        (v) => formatEsNumber(v)
      );
      const exp = pickL(
        {
          es: `${factorA} está muy cerca de ${redondeado}. ${redondeado} × ${factorB} = ${formatEsNumber(exactEstim)}.`,
          eu: `${factorA} ${redondeado}tik oso hurbil dago. ${redondeado} × ${factorB} = ${formatEsNumber(exactEstim)}.`,
          ca: `${factorA} és molt a prop de ${redondeado}. ${redondeado} × ${factorB} = ${formatEsNumber(exactEstim)}.`,
          gl: `${factorA} está moi preto de ${redondeado}. ${redondeado} × ${factorB} = ${formatEsNumber(exactEstim)}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f4_est_prod',
        `g4_f4_est_prod_${factorA}_${factorB}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'redondeo_estimacion',
          consigna: pickL(
            {
              es: 'Estima el producto redondeando a la centena:',
              eu: 'Estimatu biderkadura ehunekora biribilduz:',
              ca: 'Estima el producte arrodonint a la centena:',
              gl: 'Estima o produto redondeando á centena:',
            },
            loc
          ),
          expresionFlash: `${factorA} × ${factorB} ≈ ?`,
          subtextoFlash: pickL(
            {
              es: 'Redondea primero a la centena limpia',
              eu: 'Biribildu lehenik ehuneko biribilera',
              ca: 'Arrodoneix primer a la centena neta',
              gl: 'Redondea primeiro á centena limpa',
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'estimacion',
        exp,
        {
          kind: 'flash_patron',
          resumen: `${factorA} ≈ ${redondeado} → ${redondeado} × ${factorB} = ${formatEsNumber(exactEstim)}`,
          pista: `${factorA} ≈ ${redondeado} → ${redondeado} × ${factorB} = ?`,
        }
      );
    },
  ],
  // M5: Amigos del 100 y del 1,00
  5: [
    (m, s) => {
      const loc = getActiveLocale();
      const part = randInt(12, 88) + (s % 2 === 0 ? 0 : 1);
      const safePart = Math.min(94, part);
      const comp = 100 - safePart;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        formatEsDecimal(comp / 100, 2),
        [
          formatEsDecimal(Math.max(0.01, (comp + 10) / 100), 2),
          formatEsDecimal(Math.max(0.01, (comp - 10) / 100), 2),
          `1,${String(comp).padStart(2, '0')}`,
        ],
        4
      );
      const exp = pickL(
        {
          es: `Como ${safePart} + ${comp} = 100, entonces ${formatEsDecimal(safePart / 100, 2)} + ${formatEsDecimal(comp / 100, 2)} = 1,00.`,
          eu: `${safePart} + ${comp} = 100 denez, ${formatEsDecimal(safePart / 100, 2)} + ${formatEsDecimal(comp / 100, 2)} = 1,00 da.`,
          ca: `Com que ${safePart} + ${comp} = 100, llavors ${formatEsDecimal(safePart / 100, 2)} + ${formatEsDecimal(comp / 100, 2)} = 1,00.`,
          gl: `Como ${safePart} + ${comp} = 100, entón ${formatEsDecimal(safePart / 100, 2)} + ${formatEsDecimal(comp / 100, 2)} = 1,00.`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f5_amigos_dec',
        `g4_f5_amigos_dec_${safePart}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'amigos_10_100',
          consigna: pickL(
            {
              es: 'Completa el amigo decimal del 1,00:',
              eu: 'Osatu 1,00aren lagun hamartarra:',
              ca: 'Completa l’amic decimal de l’1,00:',
              gl: 'Completa o amigo decimal do 1,00:',
            },
            loc
          ),
          expresionFlash: `${formatEsDecimal(safePart / 100, 2)} + ? = 1,00`,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'canjes',
        exp,
        {
          kind: 'recta_salto',
          inicio: safePart,
          salto: comp,
          op: 'suma',
          ocultar: 'salto',
          etiquetaInicio: formatEsDecimal(safePart / 100, 2),
          etiquetaSalto: '+ ?',
          etiquetaFin: '1,00',
        }
      );
    },
    (m, s) => {
      const loc = getActiveLocale();
      const part = randInt(120, 880) + (s % 5);
      const safePart = Math.min(950, Math.round(part / 10) * 10);
      const comp = 1000 - safePart;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        comp,
        [comp + 100, comp - 100, comp + 10, comp - 10],
        (v) => formatEsNumber(v)
      );
      const exp = `${safePart} + ${comp} = 1.000.`;
      return buildFlashChallenge(
        'g4_f5_amigos_mil',
        `g4_f5_amigos_mil_${safePart}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'amigos_10_100',
          consigna: pickL(
            {
              es: '¿Cuánto falta para completar 1.000?',
              eu: 'Zenbat falta da 1.000 osatzeko?',
              ca: 'Quant falta per completar 1.000?',
              gl: 'Canto falta para completar 1.000?',
            },
            loc
          ),
          expresionFlash: `${formatEsNumber(safePart)} + ? = 1.000`,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'canjes',
        exp,
        { kind: 'recta_salto', inicio: safePart, salto: comp, op: 'suma', ocultar: 'salto' }
      );
    },
  ],
  // M6: ×10, ×100, ×5 y ×4
  6: [
    (m, s) => {
      const loc = getActiveLocale();
      const a = randInt(14, 96) + (s % 3);
      const mult = pickOne([10, 100, 5, 4]);
      const ans = a * mult;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ans,
        mult === 10 || mult === 100
          ? [a * (mult === 10 ? 100 : 10), a + mult, ans + a]
          : [ans + mult, ans - mult, a * (mult + 1)],
        (v) => formatEsNumber(v)
      );
      const exp =
        mult === 5
          ? pickL(
              {
                es: `${a} × 5 es la mitad de ${a} × 10 (${a * 10} ÷ 2 = ${formatEsNumber(ans)}).`,
                eu: `${a} × 5 ${a} × 10en erdia da (${a * 10} ÷ 2 = ${formatEsNumber(ans)}).`,
                ca: `${a} × 5 és la meitat de ${a} × 10 (${a * 10} ÷ 2 = ${formatEsNumber(ans)}).`,
                gl: `${a} × 5 é a metade de ${a} × 10 (${a * 10} ÷ 2 = ${formatEsNumber(ans)}).`,
              },
              loc
            )
          : mult === 4
          ? pickL(
              {
                es: `${a} × 4 es el doble del doble de ${a}: ${a * 2} × 2 = ${formatEsNumber(ans)}.`,
                eu: `${a} × 4 ${a}ren bikoitzaren bikoitza da: ${a * 2} × 2 = ${formatEsNumber(ans)}.`,
                ca: `${a} × 4 és el doble del doble de ${a}: ${a * 2} × 2 = ${formatEsNumber(ans)}.`,
                gl: `${a} × 4 é o dobre do dobre de ${a}: ${a * 2} × 2 = ${formatEsNumber(ans)}.`,
              },
              loc
            )
          : pickL(
              {
                es: `Multiplicar ${a} × ${mult} añade ${mult === 10 ? 'un' : 'dos'} ceros → ${formatEsNumber(ans)}.`,
                eu: `${a} × ${mult} biderkatzean ${mult === 10 ? 'zero bat' : 'bi zero'} gehitzen dira → ${formatEsNumber(ans)}.`,
                ca: `Multiplicar ${a} × ${mult} afegeix ${mult === 10 ? 'un' : 'dos'} zeros → ${formatEsNumber(ans)}.`,
                gl: `Multiplicar ${a} × ${mult} engade ${mult === 10 ? 'un' : 'dous'} ceros → ${formatEsNumber(ans)}.`,
              },
              loc
            );
      const subtexto =
        mult === 5
          ? pickL({ es: 'Truco: ×10 y mitad', eu: 'Trikimailua: ×10 eta erdia', ca: 'Truc: ×10 i meitat', gl: 'Truco: ×10 e metade' }, loc)
          : mult === 4
          ? pickL({ es: 'Truco: doble del doble', eu: 'Trikimailua: bikoitzaren bikoitza', ca: 'Truc: doble del doble', gl: 'Truco: dobre do dobre' }, loc)
          : pickL({ es: 'Desplaza órdenes de unidad', eu: 'Mugitu unitate-ordenak', ca: 'Desplaça ordres d’unitat', gl: 'Despraza ordes de unidade' }, loc);

      return buildFlashChallenge(
        'g4_f6_mult_rapida',
        `g4_f6_mult_${a}_${mult}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'redondeo_estimacion',
          consigna: pickL(
            {
              es: 'Calcula este producto estratégico:',
              eu: 'Kalkulatu biderkadura estrategiko hau:',
              ca: 'Calcula aquest producte estratègic:',
              gl: 'Calcula este produto estratéxico:',
            },
            loc
          ),
          expresionFlash: `${a} × ${mult} = ?`,
          subtextoFlash: subtexto,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'valor_posicional',
        exp,
        {
          kind: 'flash_patron',
          resumen: `${a} × ${mult} = ${formatEsNumber(ans)}`,
          pista:
            mult === 5
              ? `${a} × 10 ÷ 2 = ?`
              : mult === 4
              ? `${a} × 2 × 2 = ?`
              : `${a} × ${mult} = ?`,
        }
      );
    },
  ],
  // M7: Dados Multiplicativos y Tablas rápidas
  7: [
    (m, s) => {
      const loc = getActiveLocale();
      const d1 = randInt(2, 6);
      const d2 = randInt(2, 6);
      const d3 = ((s + d1) % 5) + 2;
      const modoProducto = s % 2 === 0;
      const ans = modoProducto ? d1 * d2 * d3 : d1 * d2 + d3;
      const expr = modoProducto
        ? pickL(
            {
              es: 'Multiplica los 3 dados:',
              eu: 'Biderkatu 3 dadoak:',
              ca: 'Multiplica els 3 daus:',
              gl: 'Multiplica os 3 dados:',
            },
            loc
          )
        : pickL(
            {
              es: 'Multiplica los 2 primeros y suma el 3.º:',
              eu: 'Biderkatu lehenengo 2 dadoak eta batu 3.a:',
              ca: 'Multiplica els 2 primers i suma el 3r:',
              gl: 'Multiplica os 2 primeiros e suma o 3.º:',
            },
            loc
          );
      const { opciones, correctaIndex } = buildUniqueNumericOptions(ans, [
        d1 + d2 + d3,
        ans + d1,
        Math.max(1, ans - d2),
        ans + 4,
      ]);
      const exp = modoProducto
        ? pickL(
            {
              es: `${d1} × ${d2} = ${d1 * d2}; y ${d1 * d2} × ${d3} = ${ans}.`,
              eu: `${d1} × ${d2} = ${d1 * d2}; eta ${d1 * d2} × ${d3} = ${ans}.`,
              ca: `${d1} × ${d2} = ${d1 * d2}; i ${d1 * d2} × ${d3} = ${ans}.`,
              gl: `${d1} × ${d2} = ${d1 * d2}; e ${d1 * d2} × ${d3} = ${ans}.`,
            },
            loc
          )
        : pickL(
            {
              es: `${d1} × ${d2} = ${d1 * d2}; y ${d1 * d2} + ${d3} = ${ans}.`,
              eu: `${d1} × ${d2} = ${d1 * d2}; eta ${d1 * d2} + ${d3} = ${ans}.`,
              ca: `${d1} × ${d2} = ${d1 * d2}; i ${d1 * d2} + ${d3} = ${ans}.`,
              gl: `${d1} × ${d2} = ${d1 * d2}; e ${d1 * d2} + ${d3} = ${ans}.`,
            },
            loc
          );
      return buildFlashChallenge(
        'g4_f7_dados_op',
        `g4_f7_dados_${modoProducto ? 'prod' : 'mix'}_${d1}_${d2}_${d3}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'dados',
          consigna: expr,
          dadosValores: [d1, d2, d3],
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'canjes',
        exp,
        {
          kind: 'flash_patron',
          resumen: `[${d1}, ${d2}, ${d3}] → ${exp}`,
          pista: modoProducto ? `${d1} × ${d2} × ${d3} = ?` : `(${d1} × ${d2}) + ${d3} = ?`,
        }
      );
    },
  ],
  // M8: Sumas y Restas por compensación
  8: [
    (m, s) => {
      const loc = getActiveLocale();
      const isSum = s % 2 === 0;
      const base = randInt(215, 785);
      const near = pickOne([19, 29, 39, 49, 59, 98, 99, 199]);
      const safeNear = !isSum && near >= base ? 49 : near;
      const ans = isSum ? base + safeNear : base - safeNear;
      const clean = Math.round(safeNear / 10) * 10;
      const diff = clean - safeNear;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ans,
        [ans + diff * 2, ans - diff * 2, ans + 10, ans - 10],
        (v) => formatEsNumber(v)
      );
      const exp = isSum
        ? pickL(
            {
              es: `${base} + ${clean} = ${base + clean}; como sumamos ${diff} de más, restamos ${diff} → ${formatEsNumber(ans)}.`,
              eu: `${base} + ${clean} = ${base + clean}; ${diff} gehiegi batu dugunez, ${diff} kentzen dugu → ${formatEsNumber(ans)}.`,
              ca: `${base} + ${clean} = ${base + clean}; com que sumem ${diff} de més, restem ${diff} → ${formatEsNumber(ans)}.`,
              gl: `${base} + ${clean} = ${base + clean}; como sumamos ${diff} de máis, restamos ${diff} → ${formatEsNumber(ans)}.`,
            },
            loc
          )
        : pickL(
            {
              es: `${base} − ${clean} = ${base - clean}; devolvemos ${diff} → ${formatEsNumber(ans)}.`,
              eu: `${base} − ${clean} = ${base - clean}; ${diff} itzultzen dugu → ${formatEsNumber(ans)}.`,
              ca: `${base} − ${clean} = ${base - clean}; tornem ${diff} → ${formatEsNumber(ans)}.`,
              gl: `${base} − ${clean} = ${base - clean}; devolvemos ${diff} → ${formatEsNumber(ans)}.`,
            },
            loc
          );
      return buildFlashChallenge(
        'g4_f8_comp',
        `g4_f8_comp_${isSum ? 's' : 'r'}_${base}_${safeNear}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'amigos_10_100',
          consigna: pickL(
            {
              es: 'Resuelve por compensación mental:',
              eu: 'Ebatzi buruzko konpentsazioaren bidez:',
              ca: 'Resol per compensació mental:',
              gl: 'Resolve por compensación mental:',
            },
            loc
          ),
          expresionFlash: `${base} ${isSum ? '+' : '−'} ${safeNear}`,
          subtextoFlash: pickL(
            {
              es: `Aproxima ${safeNear} a ${clean}`,
              eu: `Hurbildu ${safeNear} → ${clean}`,
              ca: `Aproxima ${safeNear} a ${clean}`,
              gl: `Aproxima ${safeNear} a ${clean}`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'canjes',
        exp,
        { kind: 'recta_salto', inicio: base, salto: safeNear, op: isSum ? 'suma' : 'resta', ajuste: diff }
      );
    },
  ],
  // M9: Subitización de complemento en cuadrícula 100
  9: [
    (m, s) => {
      const loc = getActiveLocale();
      const n = ((randInt(14, 89) + s * 3) % 78) + 12;
      const falta = 100 - n;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        formatEsDecimal(falta / 100, 2),
        [
          formatEsDecimal(n / 100, 2),
          formatEsDecimal(Math.max(0.01, (falta + 10) / 100), 2),
          formatEsDecimal(Math.max(0.01, (falta - 10) / 100), 2),
        ],
        4
      );
      const exp = pickL(
        {
          es: `Hay ${n} cuadritos pintados (0,${String(n).padStart(2, '0')}). Faltan ${falta} blancos para 1,00 (${formatEsDecimal(falta / 100, 2)}).`,
          eu: `${formatBasqueNoun(n, 'laukitxo')} daude margotuta (0,${String(n).padStart(2, '0')}). ${formatBasqueNoun(falta, 'laukitxo zuri')} falta dira 1,00 osatzeko (${formatEsDecimal(falta / 100, 2)}).`,
          ca: `Hi ha ${n} quadrets pintats (0,${String(n).padStart(2, '0')}). En falten ${falta} de blancs per a 1,00 (${formatEsDecimal(falta / 100, 2)}).`,
          gl: `Hai ${n} cadriños pintados (0,${String(n).padStart(2, '0')}). Faltan ${falta} brancos para 1,00 (${formatEsDecimal(falta / 100, 2)}).`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f9_cuad_comp',
        `g4_f9_cuad_comp_${n}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'cuadricula_100',
          consigna: pickL(
            {
              es: '¿Qué parte BLANCA falta para completar 1 entero?',
              eu: 'Zer zati ZURI falta da osoa (1,00) osatzeko?',
              ca: 'Quina part BLANCA falta per completar 1 sencer?',
              gl: 'Que parte BRANCA falta para completar 1 enteiro?',
            },
            loc
          ),
          cantidad: n,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'canjes',
        exp,
        {
          kind: 'cuadricula_100',
          cantidad: n,
          modo: 'complemento',
          etiqueta: pickL(
            {
              es: 'Cuenta los cuadros SIN colorear hasta 100',
              eu: 'Zenbatu margotu GABEKO laukiak 100 arte',
              ca: 'Compta els quadres SENSE pintar fins a 100',
              gl: 'Conta os cadros SEN colorear ata 100',
            },
            loc
          ),
        }
      );
    },
  ],
  // M10: Estimación de cocientes y repartos
  10: [
    (m, s) => {
      const loc = getActiveLocale();
      const divisor = randInt(4, 9);
      const cociente = randInt(2, 9) * 10;
      const delta = pickOne([-4, -3, -2, 2, 3, 4]) + (s % 2);
      const dividendo = divisor * cociente + delta;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        cociente,
        [cociente + 10, cociente - 10, cociente + 20, Math.max(5, cociente - 20)]
      );
      const exp = pickL(
        {
          es: `${dividendo} está muy cerca de ${divisor * cociente}. Como ${divisor * cociente} ÷ ${divisor} = ${cociente}, la mejor estimación es ${cociente}.`,
          eu: `${dividendo} ${divisor * cociente}tik oso hurbil dago. ${divisor * cociente} ÷ ${divisor} = ${cociente} denez, estimaziorik onena ${cociente} da.`,
          ca: `${dividendo} és molt a prop de ${divisor * cociente}. Com que ${divisor * cociente} ÷ ${divisor} = ${cociente}, la millor estimació és ${cociente}.`,
          gl: `${dividendo} está moi preto de ${divisor * cociente}. Como ${divisor * cociente} ÷ ${divisor} = ${cociente}, a mellor estimación é ${cociente}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f10_est_div',
        `g4_f10_est_div_${dividendo}_${divisor}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'redondeo_estimacion',
          consigna: pickL(
            {
              es: 'Estima el cociente más cercano:',
              eu: 'Estimatu zatidurarik hurbilena:',
              ca: 'Estima el quocient més proper:',
              gl: 'Estima o cociente máis próximo:',
            },
            loc
          ),
          expresionFlash: `${dividendo} ÷ ${divisor} ≈ ?`,
          subtextoFlash: pickL(
            {
              es: `Busca el múltiplo limpio de ${divisor}`,
              eu: `Bilatu ${divisor}(r)en multiplo biribila`,
              ca: `Busca el múltiple net de ${divisor}`,
              gl: `Busca o múltiplo limpo de ${divisor}`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'estimacion',
        exp,
        {
          kind: 'flash_patron',
          resumen: `${dividendo} ≈ ${divisor * cociente} → ${divisor * cociente} ÷ ${divisor} = ${cociente}`,
          pista: pickL(
            {
              es: `Busca ${divisor} × ? cerca de ${dividendo}.`,
              eu: `Bilatu ${divisor} × ? ${dividendo}tik hurbil.`,
              ca: `Busca ${divisor} × ? a prop de ${dividendo}.`,
              gl: `Busca ${divisor} × ? preto de ${dividendo}.`,
            },
            loc
          ),
        }
      );
    },
  ],
  // M11: Subitización mixta Base 10 + desplazamiento
  11: [
    (m) => {
      const loc = getActiveLocale();
      const c = randInt(2, 9);
      const d = randInt(0, 9);
      const u = randInt(0, 9);
      const val = c * 100 + d * 10 + u;
      const sumaExtra = pickOne([10, 100, -10]);
      const target = val + sumaExtra;
      const opLabel = sumaExtra > 0 ? `+${sumaExtra}` : `−${Math.abs(sumaExtra)}`;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        target,
        [val, val - sumaExtra, target + 10, target - 10],
        (v) => formatEsNumber(v)
      );
      const exp = pickL(
        {
          es: `Viste ${val} en bloques. Al aplicar ${opLabel} obtenemos ${target}.`,
          eu: `${val} ikusi duzu blokeetan. ${opLabel} aplikatuta ${target} lortzen dugu.`,
          ca: `Has vist ${val} en blocs. En aplicar ${opLabel} obtenim ${target}.`,
          gl: `Viches ${val} en bloques. Ao aplicar ${opLabel} obtemos ${target}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'g4_f11_b10_shift',
        `g4_f11_b10_shift_${val}_${sumaExtra}`,
        {
          id: nextInstanceId('fi'),
          tipo: 'base_10',
          consigna: pickL(
            {
              es: `Observa los bloques y calcula (${opLabel}):`,
              eu: `Behatu blokeak eta kalkulatu (${opLabel}):`,
              ca: `Observa els blocs i calcula (${opLabel}):`,
              gl: `Observa os bloques e calcula (${opLabel}):`,
            },
            loc
          ),
          base10: { centenas: c, decenas: d, unidades: u },
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        m.exposicionDefaultMs,
        'valor_posicional',
        exp,
        {
          kind: 'numeracion',
          numero: val,
          label: pickL(
            {
              es: `Bloques Base 10 · aplica ${opLabel}`,
              eu: `10 oinarriko blokeak · aplikatu ${opLabel}`,
              ca: `Blocs Base 10 · aplica ${opLabel}`,
              gl: `Bloques Base 10 · aplica ${opLabel}`,
            },
            loc
          ),
        }
      );
    },
  ],
  12: [],
};

grade4Recipes[12] = [
  ...grade4Recipes[2],
  ...grade4Recipes[4],
  ...grade4Recipes[6],
  ...grade4Recipes[8],
  ...grade4Recipes[10],
];

function buildGenericGradeFlashChallenge(
  mision: FlashMision,
  slotHint: number,
  usedSignatures: Set<string>
): GeneratedChallenge<FlashChallengePayload> {
  const loc = getActiveLocale();
  const g = getMathGlossary(loc);
  const grade = getGradeNumericScale(mision.curso);
  const seedBase = mision.items[slotHint % Math.max(1, mision.items.length)];
  const tipo = seedBase?.tipo || mision.tipoPredominante;

  for (let attempt = 0; attempt < 45; attempt += 1) {
    if (tipo === 'marco_10') {
      const mode = attempt < 12 ? (slotHint + attempt) % 2 : attempt % 3;
      if (mode === 0) {
        const maxVal = grade === 1 ? 10 : 20;
        const minVal = grade === 1 ? 1 : 6;
        const cant = randInt(minVal, maxVal);
        const sig = `gen_marco_cnt_${mision.id}_${cant}`;
        if (usedSignatures.has(sig) && attempt < 38) continue;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(cant, [cant + 1, cant - 1, cant + 2, maxVal - cant]);
        const exp = pickL(
          {
            es: `Contando filas completas de 5 y los puntos restantes hay ${cant}.`,
            eu: `5eko errenkada osoak eta gainerako puntuak zenbatuta, ${cant} daude.`,
            ca: `Comptant files completes de 5 i els punts restants n’hi ha ${cant}.`,
            gl: `Contando filas completas de 5 e os puntos restantes hai ${cant}.`,
          },
          loc
        );
        return buildFlashChallenge(
          'gen_marco_10_cnt',
          usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
          {
            id: nextInstanceId('fi'),
            tipo: 'marco_10',
            consigna: pickL(
              {
                es: '¿Cuántos puntos viste en el marco de 10?',
                eu: 'Zenbat puntu ikusi dituzu 10eko markoan?',
                ca: 'Quants punts has vist al marc de 10?',
                gl: 'Cantos puntos viches no marco de 10?',
              },
              loc
            ),
            cantidad: cant,
            opciones,
            correctaIndex,
            explicacion: exp,
          },
          mision.exposicionDefaultMs,
          'valor_posicional',
          exp,
          {
            kind: 'flash_patron',
            resumen: pickL(
              {
                es: `Marco de 10 con ${cant} puntos.`,
                eu: `10eko markoa ${formatBasqueNoun(cant, 'puntu')}rekin.`,
                ca: `Marc de 10 amb ${cant} punts.`,
                gl: `Marco de 10 con ${cant} puntos.`,
              },
              loc
            ),
            pista: pickL(
              {
                es: 'Cuenta filas completas de 5 y añade los puntos restantes.',
                eu: 'Zenbatu 5eko errenkada osoak eta gehitu gainerako puntuak.',
                ca: 'Compta files completes de 5 i afegeix els punts restants.',
                gl: 'Conta filas completas de 5 e engade os puntos restantes.',
              },
              loc
            ),
          }
        );
      } else if (mode === 1) {
        const cant = randInt(1, 9);
        const faltan = 10 - cant;
        const sig = `gen_marco_comp_${mision.id}_${cant}`;
        if (usedSignatures.has(sig) && attempt < 38) continue;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(faltan, [cant, faltan + 1, Math.max(1, faltan - 1), faltan + 2]);
        const exp = pickL(
          {
            es: `Viste ${cant} puntos en el marco de 10. Como ${cant} + ${faltan} = 10, faltan ${faltan} huecos.`,
            eu: `${formatBasqueNoun(cant, 'puntu')} ikusi dituzu 10eko markoan. ${cant} + ${faltan} = 10 denez, ${formatBasqueNoun(faltan, 'hutsune')} falta dira.`,
            ca: `Has vist ${cant} punts al marc de 10. Com que ${cant} + ${faltan} = 10, falten ${faltan} forats.`,
            gl: `Viches ${cant} puntos no marco de 10. Como ${cant} + ${faltan} = 10, faltan ${faltan} ocos.`,
          },
          loc
        );
        return buildFlashChallenge(
          'gen_marco_10_comp',
          usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
          {
            id: nextInstanceId('fi'),
            tipo: 'marco_10',
            consigna: pickL(
              {
                es: '¿Cuántos puntos FALTAN para llenar el marco de 10?',
                eu: 'Zenbat puntu FALTA DIRA 10eko markoa betetzeko?',
                ca: 'Quants punts FALTEN per omplir el marc de 10?',
                gl: 'Cantos puntos FALTAN para encher o marco de 10?',
              },
              loc
            ),
            cantidad: cant,
            opciones,
            correctaIndex,
            explicacion: exp,
          },
          mision.exposicionDefaultMs,
          'canjes',
          exp,
          { kind: 'recta_salto', inicio: cant, salto: faltan, op: 'suma', ocultar: 'salto' }
        );
      } else {
        const cant = randInt(11, 19);
        const sig = `gen_marco_20_${mision.id}_${cant}`;
        if (usedSignatures.has(sig) && attempt < 38) continue;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(cant, [cant + 1, cant - 1, cant - 10, 20 - cant]);
        const exp = pickL(
          {
            es: `Un marco completo (10) y ${cant - 10} puntos en el segundo marco = ${cant}.`,
            eu: `Marko oso bat (10) eta ${formatBasqueNoun(cant - 10, 'puntu')} bigarren markoan = ${cant}.`,
            ca: `Un marc complet (10) i ${cant - 10} punts al segon marc = ${cant}.`,
            gl: `Un marco completo (10) e ${cant - 10} puntos no segundo marco = ${cant}.`,
          },
          loc
        );
        return buildFlashChallenge(
          'gen_marco_20',
          usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
          {
            id: nextInstanceId('fi'),
            tipo: 'marco_10',
            consigna: pickL(
              {
                es: '¿Cuántos puntos hay entre los dos marcos de 10?',
                eu: 'Zenbat puntu daude bi 10eko markoen artean?',
                ca: 'Quants punts hi ha entre els dos marcs de 10?',
                gl: 'Cantos puntos hai entre os dous marcos de 10?',
              },
              loc
            ),
            cantidad: cant,
            opciones,
            correctaIndex,
            explicacion: exp,
          },
          mision.exposicionDefaultMs,
          'valor_posicional',
          exp,
          {
            kind: 'flash_patron',
            resumen: `10 + ${cant - 10} = ${cant}`,
            pista: pickL(
              {
                es: '1 marco lleno son 10; cuenta los puntos del segundo marco.',
                eu: 'Marko bete bat 10 da; zenbatu bigarren markoko puntuak.',
                ca: '1 marc ple són 10; compta els punts del segon marc.',
                gl: '1 marco cheo son 10; conta os puntos do segundo marco.',
              },
              loc
            ),
          }
        );
      }
    }

    if (tipo === 'dados') {
      const numDados = grade >= 4 ? 3 : 2;
      const vals = Array.from({ length: numDados }, () => randInt(1, 6));
      const suma = vals.reduce((acc, v) => acc + v, 0);
      const sig = `gen_dados_${mision.id}_${vals.join('_')}`;
      if (usedSignatures.has(sig) && attempt < 38) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(suma, [suma + 1, suma - 1, suma + 2, suma - 2]);
      const exp = pickL(
        {
          es: `Sumando los dados: ${vals.join(' + ')} = ${suma}.`,
          eu: `Dadoak batuz: ${vals.join(' + ')} = ${suma}.`,
          ca: `Sumant els daus: ${vals.join(' + ')} = ${suma}.`,
          gl: `Sumando os dados: ${vals.join(' + ')} = ${suma}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'gen_dados',
        usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'dados',
          consigna: pickL(
            {
              es: '¿Cuánto suman los dados mostrados?',
              eu: 'Zenbat batzen dute erakutsitako dadoek?',
              ca: 'Quant sumen els daus mostrats?',
              gl: 'Canto suman os dados mostrados?',
            },
            loc
          ),
          dadosValores: vals,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'canjes',
        exp,
        { kind: 'flash_patron', resumen: `${vals.join(' + ')} = ${suma}`, pista: `${vals.join(' + ')} = ?` }
      );
    }

    if (tipo === 'base_10') {
      const maxC = grade <= 1 ? 0 : grade === 2 ? 5 : 9;
      const c = maxC === 0 ? 0 : randInt(1, maxC);
      const d = randInt(1, 9);
      const u = randInt(0, 9);
      const total = c * 100 + d * 10 + u;
      const sig = `gen_b10_${mision.id}_${total}`;
      if (usedSignatures.has(sig) && attempt < 38) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(total, [total + 10, total - 10, c * 100 + u * 10 + d, total + 1]);
      const exp = pickL(
        {
          es: `${c} placas + ${d} barras + ${u} cubos = ${total}.`,
          eu: `${formatBasqueNoun(c, 'plaka')} + ${formatBasqueNoun(d, 'barra')} + ${formatBasqueNoun(u, 'kubo')} = ${total}.`,
          ca: `${c} plaques + ${d} barres + ${u} cubs = ${total}.`,
          gl: `${c} placas + ${d} barras + ${u} cubos = ${total}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'gen_base10',
        usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'base_10',
          consigna: pickL(
            {
              es: '¿Qué número representa este conjunto Base 10?',
              eu: 'Zer zenbaki adierazten du 10 oinarriko multzo honek?',
              ca: 'Quin nombre representa aquest conjunt Base 10?',
              gl: 'Que número representa este conxunto Base 10?',
            },
            loc
          ),
          base10: { centenas: c, decenas: d, unidades: u },
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'valor_posicional',
        exp,
        { kind: 'numeracion', numero: total }
      );
    }

    if (tipo === 'cuadricula_100') {
      const n = randInt(12, 95);
      const asDecimal = grade >= 4;
      const sig = `gen_cuad_${mision.id}_${n}_${asDecimal ? 'd' : 'n'}`;
      if (usedSignatures.has(sig) && attempt < 38) continue;
      const ansText = asDecimal ? formatEsDecimal(n / 100, 2) : `${n}`;
      const { opciones, correctaIndex } = asDecimal
        ? buildUniqueStringOptions(ansText, [`0,0${n}`, formatEsDecimal((n + 10) / 100, 2), formatEsDecimal(Math.max(1, n - 10) / 100, 2)], 4)
        : buildUniqueNumericOptions(n, [n + 10, n - 10, n + 5, 100 - n]);
      const exp = asDecimal
        ? pickL(
            {
              es: `${n} de 100 cuadritos son ${ansText}.`,
              eu: `100 laukitxotik ${n} = ${ansText}.`,
              ca: `${n} de 100 quadrets són ${ansText}.`,
              gl: `${n} de 100 cadriños son ${ansText}.`,
            },
            loc
          )
        : pickL(
            {
              es: `Hay ${n} cuadritos iluminados de 100.`,
              eu: `100etik ${formatBasqueNoun(n, 'laukitxo')} daude argiztatuta.`,
              ca: `Hi ha ${n} quadrets il·luminats de 100.`,
              gl: `Hai ${n} cadriños iluminados de 100.`,
            },
            loc
          );
      return buildFlashChallenge(
        'gen_cuad100',
        usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'cuadricula_100',
          consigna: asDecimal
            ? pickL(
                {
                  es: '¿Qué número decimal viste en la placa de 100?',
                  eu: 'Zer zenbaki hamartar ikusi duzu 100eko plakan?',
                  ca: 'Quin nombre decimal has vist a la placa de 100?',
                  gl: 'Que número decimal viches na placa de 100?',
                },
                loc
              )
            : pickL(
                {
                  es: '¿Cuántos cuadritos iluminados había?',
                  eu: 'Zenbat laukitxo argiztatu zeuden?',
                  ca: 'Quants quadrets il·luminats hi havia?',
                  gl: 'Cantos cadriños iluminados había?',
                },
                loc
              ),
          cantidad: n,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'valor_posicional',
        exp,
        {
          kind: 'cuadricula_100',
          cantidad: n,
          modo: asDecimal ? 'decimal' : 'entero',
          etiqueta: asDecimal ? '10 × 10 = 100 (0,__)' : '10 × 10 = 100',
        }
      );
    }

    if (tipo === 'amigos_10_100') {
      const mode = (slotHint + attempt) % 3;
      const target = grade === 1 ? (mode === 2 ? 20 : 10) : grade <= 3 ? 100 : 1000;
      const a =
        grade === 1
          ? mode === 2
            ? randInt(2, 18)
            : randInt(1, 9)
          : grade <= 3
          ? randInt(12, 88)
          : randInt(15, 85) * 10;
      const ans = target - a;
      const isResta = mode === 1;
      const sig = `gen_amigos_${mision.id}_${isResta ? 'sub' : 'add'}_${a}_${target}`;
      if (usedSignatures.has(sig) && attempt < 38) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(ans, [ans + 10, Math.max(0, ans - 10), ans + 1, Math.max(0, ans - 1)]);
      const exp = isResta
        ? `${formatEsNumber(target)} − ${formatEsNumber(a)} = ${formatEsNumber(ans)}.`
        : `${formatEsNumber(a)} + ${formatEsNumber(ans)} = ${formatEsNumber(target)}.`;
      const targetStr = formatEsNumber(target);
      return buildFlashChallenge(
        'gen_amigos',
        usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'amigos_10_100',
          consigna: isResta
            ? pickL(
                {
                  es: `Calcula cuánto queda al restar de ${targetStr}:`,
                  eu: `Kalkulatu zenbat geratzen den ${targetStr}(e)tik kentzean:`,
                  ca: `Calcula quant queda en restar de ${targetStr}:`,
                  gl: `Calcula canto queda ao restar de ${targetStr}:`,
                },
                loc
              )
            : pickL(
                {
                  es: `Encuentra el amigo hasta ${targetStr}:`,
                  eu: `Aurkitu ${targetStr}(e)rako laguna:`,
                  ca: `Troba l’amic fins a ${targetStr}:`,
                  gl: `Atopa o amigo ata ${targetStr}:`,
                },
                loc
              ),
          expresionFlash: isResta
            ? `${targetStr} − ${formatEsNumber(a)} = ?`
            : `${formatEsNumber(a)} + ? = ${targetStr}`,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'canjes',
        exp,
        {
          kind: 'recta_salto',
          inicio: isResta ? target : a,
          salto: isResta ? a : ans,
          op: isResta ? 'resta' : 'suma',
          ocultar: isResta ? 'fin' : 'salto',
        }
      );
    }

    // dobles_mitades o redondeo_estimacion
    const isMitad = (slotHint + attempt) % 2 === 1;
    const base = grade === 1 ? randInt(2, 15) : grade === 2 ? randInt(12, 65) : randInt(45, 240);
    const totalPar = base * 2;
    const ans = isMitad ? base : totalPar;
    const sig = `gen_${isMitad ? 'mitad' : 'doble'}_${mision.id}_${base}`;
    if (usedSignatures.has(sig) && attempt < 38) continue;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(ans, [ans + 2, Math.max(1, ans - 2), ans + 10, Math.max(1, ans - 10)]);
    const exp = isMitad
      ? pickL(
          {
            es: `La mitad de ${totalPar} es ${base} porque ${base} + ${base} = ${totalPar}.`,
            eu: `${totalPar}ren erdia ${base} da, ${base} + ${base} = ${totalPar} delako.`,
            ca: `La meitat de ${totalPar} és ${base} perquè ${base} + ${base} = ${totalPar}.`,
            gl: `A metade de ${totalPar} é ${base} porque ${base} + ${base} = ${totalPar}.`,
          },
          loc
        )
      : pickL(
          {
            es: `El doble de ${base} es ${base} + ${base} = ${totalPar}.`,
            eu: `${base}ren bikoitza ${base} + ${base} = ${totalPar} da.`,
            ca: `El doble de ${base} és ${base} + ${base} = ${totalPar}.`,
            gl: `O dobre de ${base} é ${base} + ${base} = ${totalPar}.`,
          },
          loc
        );
    return buildFlashChallenge(
      isMitad ? 'gen_mitad' : 'gen_doble',
      usedSignatures.has(sig) ? `${sig}_v${attempt}` : sig,
      {
        id: nextInstanceId('fi'),
        tipo: 'dobles_mitades',
        consigna: isMitad
          ? pickL(
              {
                es: 'Calcula la mitad exacta:',
                eu: 'Kalkulatu erdi zehatza:',
                ca: 'Calcula la meitat exacta:',
                gl: 'Calcula a metade exacta:',
              },
              loc
            )
          : pickL(
              {
                es: 'Calcula el doble al instante:',
                eu: 'Kalkulatu bikoitza berehala:',
                ca: 'Calcula el doble a l’instant:',
                gl: 'Calcula o dobre ao instante:',
              },
              loc
            ),
        expresionFlash: isMitad
          ? loc === 'eu'
            ? `${totalPar} · ${g.calculo.mitad}`
            : `${g.calculo.mitad} de ${totalPar}`
          : loc === 'eu'
          ? `${base} · ${g.calculo.doble}`
          : `${g.calculo.doble} de ${base}`,
        opciones,
        correctaIndex,
        explicacion: exp,
      },
      mision.exposicionDefaultMs,
      'canjes',
      exp,
      isMitad
        ? {
            kind: 'flash_patron',
            resumen:
              grade >= 3 || (grade === 2 && mision.numero >= 10)
                ? `${totalPar} ÷ 2 = ${base}`
                : `${base} + ${base} = ${totalPar}`,
            pista:
              grade >= 3 || (grade === 2 && mision.numero >= 10)
                ? pickL(
                    {
                      es: `Divide ${totalPar} en 2 partes iguales.`,
                      eu: `Banatu ${totalPar} 2 zati berdinetan.`,
                      ca: `Divideix ${totalPar} en 2 parts iguals.`,
                      gl: `Divide ${totalPar} en 2 partes iguais.`,
                    },
                    loc
                  )
                : pickL(
                    {
                      es: `Dos partes iguales suman ${totalPar}.`,
                      eu: `Bi zati berdinek ${totalPar} batzen dute.`,
                      ca: `Dues parts iguals sumen ${totalPar}.`,
                      gl: `Dúas partes iguais suman ${totalPar}.`,
                    },
                    loc
                  ),
          }
        : { kind: 'recta_salto', inicio: base, salto: base, op: 'suma' }
    );
  }

  const fallbackVal = randInt(10, 99);
  const { opciones, correctaIndex } = buildUniqueNumericOptions(fallbackVal * 2, [fallbackVal * 2 + 4, fallbackVal * 2 - 4, fallbackVal * 2 + 10]);
  const fbExp = pickL(
    {
      es: `Doble de ${fallbackVal} = ${fallbackVal * 2}.`,
      eu: `${fallbackVal}ren bikoitza = ${fallbackVal * 2}.`,
      ca: `Doble de ${fallbackVal} = ${fallbackVal * 2}.`,
      gl: `Dobre de ${fallbackVal} = ${fallbackVal * 2}.`,
    },
    loc
  );
  return buildFlashChallenge(
    'gen_fallback',
    `gen_fallback_${mision.id}_${nextInstanceId('fb')}`,
    {
      id: nextInstanceId('fi'),
      tipo: 'dobles_mitades',
      consigna: pickL(
        {
          es: 'Calcula el doble rápido:',
          eu: 'Kalkulatu bikoitz azkarra:',
          ca: 'Calcula el doble ràpid:',
          gl: 'Calcula o dobre rápido:',
        },
        loc
      ),
      expresionFlash: loc === 'eu' ? `${fallbackVal} · ${g.calculo.doble}` : `${g.calculo.doble} de ${fallbackVal}`,
      opciones,
      correctaIndex,
      explicacion: fbExp,
    },
    mision.exposicionDefaultMs,
    'canjes',
    fbExp
  );
}

function buildAdaptiveLevel1Flash(
  mision: FlashMision,
  salt: number,
  used: Set<string>
): GeneratedChallenge<FlashChallengePayload> {
  const loc = getActiveLocale();
  const grade = getGradeNumericScale(mision.curso);
  const tipo = mision.tipoPredominante;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const s = salt + attempt;
    if (tipo === 'cuadricula_100') {
      const decena = randInt(1, 9) * 10;
      const sig = `l1_cuad_${mision.id}_${decena}`;
      if (used.has(sig) && attempt < 25) continue;
      const ans = grade >= 4 ? formatEsDecimal(decena / 100, 2) : `${decena}`;
      const { opciones, correctaIndex } = grade >= 4
        ? buildUniqueStringOptions(ans, [`0,0${decena / 10}`, formatEsDecimal(Math.min(90, decena + 10) / 100, 2), formatEsDecimal(Math.max(10, decena - 10) / 100, 2)], 4)
        : buildUniqueNumericOptions(decena, [decena + 10, Math.max(10, decena - 10), 100 - decena]);
      const rows = decena / 10;
      const exp = pickL(
        {
          es: `${rows} filas completas de 10 = ${decena} de 100 (${ans}).`,
          eu: `10eko ${formatBasqueNoun(rows, 'errenkada oso')} = 100etik ${decena} (${ans}).`,
          ca: `${rows} files completes de 10 = ${decena} de 100 (${ans}).`,
          gl: `${rows} filas completas de 10 = ${decena} de 100 (${ans}).`,
        },
        loc
      );
      return buildFlashChallenge(
        'l1_flash_cuad',
        used.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'cuadricula_100',
          consigna:
            grade >= 4
              ? pickL(
                  {
                    es: 'Filas completas de 10: ¿qué decimal viste?',
                    eu: '10eko errenkada osoak: zer hamartar ikusi duzu?',
                    ca: 'Files completes de 10: quin decimal has vist?',
                    gl: 'Filas completas de 10: que decimal viches?',
                  },
                  loc
                )
              : pickL(
                  {
                    es: 'Cuenta por decenas: ¿cuántos cuadritos hay?',
                    eu: 'Zenbatu hamarrekoka: zenbat laukitxo daude?',
                    ca: 'Compta per desenes: quants quadrets hi ha?',
                    gl: 'Conta por decenas: cantos cadriños hai?',
                  },
                  loc
                ),
          cantidad: decena,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'valor_posicional',
        exp,
        {
          kind: 'cuadricula_100',
          cantidad: decena,
          modo: grade >= 4 ? 'decimal' : 'entero',
          etiqueta: grade >= 4 ? 'Filas de 10 sobre 100 (0,_0)' : 'Cuenta las filas completas de 10',
        },
        1
      );
    }

    if (tipo === 'base_10') {
      const c = grade <= 1 ? 0 : randInt(1, Math.min(5, grade + 1));
      const d = randInt(1, 6);
      const u = s % 2 === 0 ? 0 : randInt(1, 5);
      const val = c * 100 + d * 10 + u;
      const sig = `l1_b10_${mision.id}_${val}`;
      if (used.has(sig) && attempt < 25) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(val, [val + 10, Math.max(10, val - 10), val + 100, val + 1], (v) => formatEsNumber(v));
      const exp = pickL(
        {
          es: `${c} placas (${c * 100}) + ${d} barras (${d * 10}) + ${u} cubos = ${val}.`,
          eu: `${formatBasqueNoun(c, 'plaka')} (${c * 100}) + ${formatBasqueNoun(d, 'barra')} (${d * 10}) + ${formatBasqueNoun(u, 'kubo')} = ${val}.`,
          ca: `${c} plaques (${c * 100}) + ${d} barres (${d * 10}) + ${u} cubs = ${val}.`,
          gl: `${c} placas (${c * 100}) + ${d} barras (${d * 10}) + ${u} cubos = ${val}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'l1_flash_b10',
        used.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'base_10',
          consigna: pickL(
            {
              es: 'Cuenta placas, barras y cubos con calma:',
              eu: 'Zenbatu plakak, barrak eta kuboak lasai:',
              ca: 'Compta plaques, barres i cubs amb calma:',
              gl: 'Conta placas, barras e cubos con calma:',
            },
            loc
          ),
          base10: { centenas: c, decenas: d, unidades: u },
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'valor_posicional',
        exp,
        {
          kind: 'numeracion',
          numero: val,
          label: pickL(
            {
              es: 'Apoyo visual Base 10',
              eu: '10 oinarriko laguntza bisuala',
              ca: 'Suport visual Base 10',
              gl: 'Apoio visual Base 10',
            },
            loc
          ),
        },
        1
      );
    }

    if (tipo === 'marco_10' || tipo === 'dados') {
      const a = randInt(1, 5);
      const b = randInt(1, 5);
      const sum = a + b;
      const sig = `l1_dados_${mision.id}_${a}_${b}`;
      if (used.has(sig) && attempt < 25) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(sum, [sum + 1, Math.max(1, sum - 1), sum + 2]);
      const exp = pickL(
        {
          es: `Contando los dos dados juntos: ${a} + ${b} = ${sum}.`,
          eu: `Bi dadoak elkarrekin zenbatuta: ${a} + ${b} = ${sum}.`,
          ca: `Comptant els dos daus junts: ${a} + ${b} = ${sum}.`,
          gl: `Contando os dous dados xuntos: ${a} + ${b} = ${sum}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'l1_flash_dados',
        used.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'dados',
          consigna: pickL(
            {
              es: 'Suma estos dos dados sencillos:',
              eu: 'Batu bi dado erraz hauek:',
              ca: 'Suma aquests dos daus senzills:',
              gl: 'Suma estes dous dados sinxelos:',
            },
            loc
          ),
          dadosValores: [a, b],
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'canjes',
        exp,
        { kind: 'recta_salto', inicio: a, salto: b, op: 'suma' },
        1
      );
    }

    // Cálculo / Amigos / Dobles limpios sin llevadas complejas
    const mult = grade === 1 ? 1 : grade <= 3 ? 10 : 100;
    const target = grade === 1 ? 10 : grade <= 3 ? 100 : 1000;
    const part = randInt(2, 8) * (grade === 1 ? 1 : mult / 10);
    const comp = target - part;
    const sig = `l1_amig_${mision.id}_${part}_${target}`;
    if (used.has(sig) && attempt < 25) continue;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      comp,
      [comp + (grade === 1 ? 1 : 10), Math.max(1, comp - (grade === 1 ? 1 : 10)), comp + (grade === 1 ? 2 : 20)],
      (v) => formatEsNumber(v)
    );
    const exp = pickL(
      {
        es: `Apoyo en recta: desde ${formatEsNumber(part)} faltan ${formatEsNumber(comp)} para llegar a ${formatEsNumber(target)}.`,
        eu: `Zuzeneko laguntza: ${formatEsNumber(part)}tik ${formatEsNumber(comp)} falta dira ${formatEsNumber(target)}ra iristeko.`,
        ca: `Suport en recta: des de ${formatEsNumber(part)} falten ${formatEsNumber(comp)} per arribar a ${formatEsNumber(target)}.`,
        gl: `Apoio en recta: desde ${formatEsNumber(part)} faltan ${formatEsNumber(comp)} para chegar a ${formatEsNumber(target)}.`,
      },
      loc
    );
    return buildFlashChallenge(
      'l1_flash_amig',
      used.has(sig) ? `${sig}_v${attempt}` : sig,
      {
        id: nextInstanceId('fi'),
        tipo: 'amigos_10_100',
        consigna: pickL(
          {
            es: 'Completa con apoyo hasta la decena/centena limpia:',
            eu: 'Osatu laguntzarekin hamarreko edo ehuneko biribileraino:',
            ca: 'Completa amb suport fins a la desena/centena neta:',
            gl: 'Completa con apoio ata a decena/centena limpa:',
          },
          loc
        ),
        expresionFlash: `${formatEsNumber(part)} + ? = ${formatEsNumber(target)}`,
        subtextoFlash: pickL(
          {
            es: 'Usa saltos limpios en la recta',
            eu: 'Erabili jauzi garbiak zenbaki-zuzenean',
            ca: 'Fes servir salts nets a la recta',
            gl: 'Usa saltos limpos na recta',
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
      },
      mision.exposicionDefaultMs,
      'canjes',
      exp,
      { kind: 'recta_salto', inicio: part, salto: comp, op: 'suma', ocultar: 'salto' },
      1
    );
  }
  const fallback = buildGenericGradeFlashChallenge(mision, salt, used);
  return {
    ...fallback,
    scaffoldingLevel: 1,
    payload: {
      ...fallback.payload,
      exposicionMs: adjustExposicionMs(fallback.payload.exposicionMs, 1),
    },
  };
}

function buildAdaptiveLevel3Flash(
  mision: FlashMision,
  salt: number,
  used: Set<string>
): GeneratedChallenge<FlashChallengePayload> {
  const loc = getActiveLocale();
  const g = getMathGlossary(loc);
  const grade = getGradeNumericScale(mision.curso);
  const allowMult = grade >= 3 || (grade === 2 && mision.numero >= 10);
  const mode = (salt + randInt(0, 3)) % 4;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (mode === 0) {
      const orig = grade <= 2 ? randInt(12, 48) : randInt(115, 485) + (attempt % 3);
      const doble = orig * 2;
      const sig = `l3_inv_doble_${mision.id}_${orig}`;
      if (used.has(sig) && attempt < 25) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        orig,
        [doble * 2, orig + 10, Math.max(2, orig - 10), orig + 5],
        (v) => formatEsNumber(v)
      );
      const exp = allowMult
        ? pickL(
            {
              es: `Pregunta inversa: si el doble es ${formatEsNumber(doble)}, el número original es ${formatEsNumber(doble)} ÷ 2 = ${formatEsNumber(orig)}.`,
              eu: `Alderantzizko galdera: bikoitza ${formatEsNumber(doble)} bada, jatorrizko zenbakia ${formatEsNumber(doble)} ÷ 2 = ${formatEsNumber(orig)} da.`,
              ca: `Pregunta inversa: si el doble és ${formatEsNumber(doble)}, el nombre original és ${formatEsNumber(doble)} ÷ 2 = ${formatEsNumber(orig)}.`,
              gl: `Pregunta inversa: se o dobre é ${formatEsNumber(doble)}, o número orixinal é ${formatEsNumber(doble)} ÷ 2 = ${formatEsNumber(orig)}.`,
            },
            loc
          )
        : pickL(
            {
              es: `Pregunta inversa: si dos sumandos iguales suman ${formatEsNumber(doble)}, cada uno vale ${formatEsNumber(orig)} (${formatEsNumber(orig)} + ${formatEsNumber(orig)} = ${formatEsNumber(doble)}).`,
              eu: `Alderantzizko galdera: bi batugai berdinek ${formatEsNumber(doble)} batzen badute, bakoitzak ${formatEsNumber(orig)} balio du (${formatEsNumber(orig)} + ${formatEsNumber(orig)} = ${formatEsNumber(doble)}).`,
              ca: `Pregunta inversa: si dos sumands iguals sumen ${formatEsNumber(doble)}, cadascun val ${formatEsNumber(orig)} (${formatEsNumber(orig)} + ${formatEsNumber(orig)} = ${formatEsNumber(doble)}).`,
              gl: `Pregunta inversa: se dous sumandos iguais suman ${formatEsNumber(doble)}, cada un vale ${formatEsNumber(orig)} (${formatEsNumber(orig)} + ${formatEsNumber(orig)} = ${formatEsNumber(doble)}).`,
            },
            loc
          );
      return buildFlashChallenge(
        'l3_inv_doble',
        used.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'dobles_mitades',
          consigna: pickL(
            {
              es: 'Reto inverso de extensión: descubre el número oculto:',
              eu: 'Hedapeneko alderantzizko erronka: aurkitu ezkutuko zenbakia:',
              ca: 'Repte invers d’extensió: descobreix el nombre ocult:',
              gl: 'Reto inverso de extensión: descobre o número oculto:',
            },
            loc
          ),
          expresionFlash: allowMult ? `? × 2 = ${formatEsNumber(doble)}` : `? + ? = ${formatEsNumber(doble)}`,
          subtextoFlash: allowMult
            ? pickL(
                {
                  es: 'El doble ya está calculado: halla el inicio',
                  eu: 'Bikoitza kalkulatuta dago: aurkitu hasierako zenbakia',
                  ca: 'El doble ja està calculat: troba l’inici',
                  gl: 'O dobre xa está calculado: acha o inicio',
                },
                loc
              )
            : pickL(
                {
                  es: 'Dos sumandos iguales forman el total: halla uno',
                  eu: 'Bi batugai berdinek guztizkoa osatzen dute: aurkitu bat',
                  ca: 'Dos sumands iguals formen el total: troba’n un',
                  gl: 'Dous sumandos iguais forman o total: acha un',
                },
                loc
              ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'canjes',
        exp,
        allowMult
          ? {
              kind: 'flash_patron',
              resumen: `${formatEsNumber(doble)} ÷ 2 = ${formatEsNumber(orig)}`,
              pista: `${formatEsNumber(doble)} ÷ 2 = ?`,
            }
          : {
              kind: 'flash_patron',
              resumen: `${formatEsNumber(orig)} + ${formatEsNumber(orig)} = ${formatEsNumber(doble)}`,
              pista: `? + ? = ${formatEsNumber(doble)}`,
            },
        3
      );
    }

    if (mode === 1) {
      const target = grade <= 1 ? 20 : grade <= 3 ? 100 : 1000;
      const missing = grade <= 1 ? randInt(3, 16) : grade <= 3 ? randInt(14, 86) : randInt(135, 865);
      const shown = target - missing;
      const sig = `l3_inv_op_${mision.id}_${shown}_${target}`;
      if (used.has(sig) && attempt < 25) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        missing,
        [missing + 10, Math.max(1, missing - 10), missing + 1, Math.max(1, missing - 1)],
        (v) => formatEsNumber(v)
      );
      const exp = pickL(
        {
          es: `Si ${formatEsNumber(target)} − ? = ${formatEsNumber(shown)}, entonces ? = ${formatEsNumber(target)} − ${formatEsNumber(shown)} = ${formatEsNumber(missing)}.`,
          eu: `${formatEsNumber(target)} − ? = ${formatEsNumber(shown)} bada, orduan ? = ${formatEsNumber(target)} − ${formatEsNumber(shown)} = ${formatEsNumber(missing)}.`,
          ca: `Si ${formatEsNumber(target)} − ? = ${formatEsNumber(shown)}, llavors ? = ${formatEsNumber(target)} − ${formatEsNumber(shown)} = ${formatEsNumber(missing)}.`,
          gl: `Se ${formatEsNumber(target)} − ? = ${formatEsNumber(shown)}, entón ? = ${formatEsNumber(target)} − ${formatEsNumber(shown)} = ${formatEsNumber(missing)}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'l3_inv_resta',
        used.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'amigos_10_100',
          consigna: pickL(
            {
              es: 'Halla el sustraendo perdido en tiempo récord:',
              eu: 'Aurkitu falta den kentzailea denbora errekorrean:',
              ca: 'Troba el substrahend perdut en temps rècord:',
              gl: 'Acha o subtraendo perdido en tempo récord:',
            },
            loc
          ),
          expresionFlash: `${formatEsNumber(target)} − ? = ${formatEsNumber(shown)}`,
          subtextoFlash: pickL(
            {
              es: 'Nivel Capitán: deduce el término faltante',
              eu: 'Kapitain Maila: deduzitu falta den gaia',
              ca: 'Nivell Capità: dedueix el terme que falta',
              gl: 'Nivel Capitán: deduce o termo que falta',
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'canjes',
        exp,
        { kind: 'recta_salto', inicio: shown, salto: missing, op: 'suma', ocultar: 'salto' },
        3
      );
    }

    if (mode === 2 && grade >= 3) {
      const c = randInt(2, 9);
      const u = randInt(1, 9);
      const val = c * 100 + u;
      const sig = `l3_b10_zero_${mision.id}_${val}`;
      if (used.has(sig) && attempt < 25) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        val,
        [c * 10 + u, c * 100 + u * 10, val + 10, val - 10],
        (v) => formatEsNumber(v)
      );
      const exp = pickL(
        {
          es: `${c} placas (${c * 100}) + 0 barras + ${u} cubos = ${val}. ¡No olvides el 0 en las decenas!`,
          eu: `${formatBasqueNoun(c, 'plaka')} (${c * 100}) + 0 barra + ${formatBasqueNoun(u, 'kubo')} = ${val}. Ez ahaztu 0 hamarrekoetan!`,
          ca: `${c} plaques (${c * 100}) + 0 barres + ${u} cubs = ${val}. No oblidis el 0 a les desenes!`,
          gl: `${c} placas (${c * 100}) + 0 barras + ${u} cubos = ${val}. Non esquezas o 0 nas decenas!`,
        },
        loc
      );
      return buildFlashChallenge(
        'l3_b10_zero',
        used.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'base_10',
          consigna: pickL(
            {
              es: 'Lectura ultrarrápida con cero intermedio:',
              eu: 'Irakurketa ultraazkarra erdiko zeroarekin:',
              ca: 'Lectura ultraràpida amb zero intermedi:',
              gl: 'Lectura ultrarrápida con cero intermedio:',
            },
            loc
          ),
          base10: { centenas: c, decenas: 0, unidades: u },
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'valor_posicional',
        exp,
        {
          kind: 'numeracion',
          numero: val,
          label: pickL(
            {
              es: `Atención a la columna vacía (0 ${g.valorPosicional.abreviaturaD})`,
              eu: `Adi hutsik dagoen zutabeari (0 ${g.valorPosicional.abreviaturaD})`,
              ca: `Atenció a la columna buida (0 ${g.valorPosicional.abreviaturaD})`,
              gl: `Atención á columna baleira (0 ${g.valorPosicional.abreviaturaD})`,
            },
            loc
          ),
        },
        3
      );
    }

    if (!allowMult) {
      const times = pickOne([3, 4]);
      const each = grade === 1 ? randInt(2, 5) : randInt(3, 9);
      const prod = times * each;
      const sig = `l3_inv_rep_${mision.id}_${times}_${each}`;
      if (used.has(sig) && attempt < 25) continue;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        each,
        [each + 1, Math.max(1, each - 1), each + 2],
        (v) => formatEsNumber(v)
      );
      const sumExpr = Array.from({ length: times }, () => String(each)).join(' + ');
      const qExpr = Array.from({ length: times }, () => '?').join(' + ');
      const exp = pickL(
        {
          es: `Suma de sumandos iguales: ${sumExpr} = ${prod}.`,
          eu: `Batugai berdinen batuketa: ${sumExpr} = ${prod}.`,
          ca: `Suma de sumands iguals: ${sumExpr} = ${prod}.`,
          gl: `Suma de sumandos iguais: ${sumExpr} = ${prod}.`,
        },
        loc
      );
      return buildFlashChallenge(
        'l3_inv_rep',
        used.has(sig) ? `${sig}_v${attempt}` : sig,
        {
          id: nextInstanceId('fi'),
          tipo: 'amigos_10_100',
          consigna: pickL(
            {
              es: 'Encuentra el sumando igual que se repite:',
              eu: 'Aurkitu errepikatzen den batugai berdina:',
              ca: 'Troba el sumand igual que es repeteix:',
              gl: 'Atopa o sumando igual que se repite:',
            },
            loc
          ),
          expresionFlash: `${qExpr} = ${prod}`,
          subtextoFlash: pickL(
            {
              es: `Son ${times} sumandos iguales`,
              eu: `${times} batugai berdin dira`,
              ca: `Són ${times} sumands iguals`,
              gl: `Son ${times} sumandos iguais`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        mision.exposicionDefaultMs,
        'canjes',
        exp,
        { kind: 'flash_patron', resumen: `${sumExpr} = ${prod}`, pista: `${qExpr} = ${prod}` },
        3
      );
    }

    const b = randInt(4, 9);
    const coc = randInt(3, 9) * (grade >= 4 ? 10 : 1);
    const prod = b * coc;
    const sig = `l3_inv_mult_${mision.id}_${b}_${prod}`;
    if (used.has(sig) && attempt < 25) continue;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      coc,
      [coc + (grade >= 4 ? 10 : 1), Math.max(2, coc - (grade >= 4 ? 10 : 1)), coc + 5],
      (v) => formatEsNumber(v)
    );
    const exp = pickL(
      {
        es: `Operación inversa: si ? × ${b} = ${formatEsNumber(prod)}, dividimos ${formatEsNumber(prod)} ÷ ${b} = ${coc}.`,
        eu: `Alderantzizko eragiketa: ? × ${b} = ${formatEsNumber(prod)} bada, ${formatEsNumber(prod)} ÷ ${b} = ${coc} zatitzen dugu.`,
        ca: `Operació inversa: si ? × ${b} = ${formatEsNumber(prod)}, dividim ${formatEsNumber(prod)} ÷ ${b} = ${coc}.`,
        gl: `Operación inversa: se ? × ${b} = ${formatEsNumber(prod)}, dividimos ${formatEsNumber(prod)} ÷ ${b} = ${coc}.`,
      },
      loc
    );
    return buildFlashChallenge(
      'l3_inv_mult',
      used.has(sig) ? `${sig}_v${attempt}` : sig,
      {
        id: nextInstanceId('fi'),
        tipo: 'redondeo_estimacion',
        consigna: pickL(
          {
            es: 'Encuentra el factor que falta para equilibrar el producto:',
            eu: 'Aurkitu biderkadura orekatzeko falta den biderkagaia:',
            ca: 'Troba el factor que falta per equilibrar el producte:',
            gl: 'Atopa o factor que falta para equilibrar o produto:',
          },
          loc
        ),
        expresionFlash: `? × ${b} = ${formatEsNumber(prod)}`,
        subtextoFlash: pickL(
          {
            es: 'Usa la división inversa al instante',
            eu: 'Erabili alderantzizko zatiketa berehala',
            ca: 'Fes servir la divisió inversa a l’instant',
            gl: 'Usa a división inversa ao instante',
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
      },
      mision.exposicionDefaultMs,
      'estimacion',
      exp,
      { kind: 'flash_patron', resumen: `${formatEsNumber(prod)} ÷ ${b} = ${coc}`, pista: `${formatEsNumber(prod)} ÷ ${b} = ?` },
      3
    );
  }

  const base = buildGenericGradeFlashChallenge(mision, salt, used);
  return {
    ...base,
    scaffoldingLevel: 3,
    payload: {
      ...base.payload,
      exposicionMs: adjustExposicionMs(base.payload.exposicionMs, 3),
    },
  };
}

export function createFlashChallengeGenerator(mision: FlashMision): ChallengeGenerator<FlashChallengePayload> {
  const isGrade4 = mision.curso === '4º Primaria';
  const g4List = grade4Recipes[mision.numero] || grade4Recipes[12];

  const buildOverlayChallenge = (
    level: ScaffoldingLevel = 2
  ): GeneratedChallenge<FlashChallengePayload> | null => {
    const patch = mision.overlayPatch;
    if (!patch || (!patch.prompt && !patch.options)) return null;
    const baseItem = mision.items[0];
    if (!baseItem) return null;
    const opts =
      patch.options && patch.options.length >= 2 ? [...patch.options] : [...baseItem.opciones];
    const cIdx =
      typeof patch.correctIndex === 'number' &&
      patch.correctIndex >= 0 &&
      patch.correctIndex < opts.length
        ? patch.correctIndex
        : baseItem.correctaIndex;
    const item: FlashItem = {
      ...baseItem,
      consigna: patch.prompt || baseItem.consigna,
      opciones: opts,
      correctaIndex: cIdx,
      explicacion: patch.explanation || baseItem.explicacion,
    };
    return buildFlashChallenge(
      'flash_teacher_overlay',
      `flash_overlay_${mision.id}_0`,
      item,
      mision.exposicionDefaultMs || 1800,
      'estimacion',
      item.explicacion,
      {
        kind: 'flash_patron',
        resumen: item.explicacion,
        pista: patch.hint || undefined,
      },
      level
    );
  };

  const makeOneForLevel = (
    slotIdx: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2,
    forcedTemplateId?: string
  ): GeneratedChallenge<FlashChallengePayload> => {
    if (level === 1) {
      return buildAdaptiveLevel1Flash(mision, slotIdx, used);
    }
    if (level === 3) {
      return buildAdaptiveLevel3Flash(mision, slotIdx, used);
    }

    if (isGrade4) {
      for (let attempt = 0; attempt < 35; attempt += 1) {
        const fn = forcedTemplateId
          ? g4List[attempt % g4List.length]
          : g4List[(slotIdx + attempt) % g4List.length];
        const candidate = fn(mision, slotIdx + attempt * 3);
        if (!used.has(candidate.signature)) {
          return { ...candidate, scaffoldingLevel: 2 };
        }
      }
      const fallback = pickOne(g4List)(mision, randInt(100, 999));
      return { ...fallback, signature: `${fallback.signature}_u${nextInstanceId('u')}`, scaffoldingLevel: 2 };
    }
    const base = buildGenericGradeFlashChallenge(mision, slotIdx, used);
    return { ...base, scaffoldingLevel: 2 };
  };

  const buildCustomFlashChallenge = (
    slotIdx: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2
  ): GeneratedChallenge<FlashChallengePayload> | null => {
    const cfg = mision.customFlashConfig;
    if (!cfg) return null;
    const min = Math.min(cfg.minVal, cfg.maxVal);
    const max = Math.max(cfg.minVal, cfg.maxVal);
    const dec = cfg.allowDecimals ? (cfg.decimalPlaces === 2 ? 2 : 1) : 0;
    const scale = Math.pow(10, dec);
    const roundDec = (v: number) => Math.round(v * scale) / scale;
    const opSym =
      cfg.operation === 'suma'
        ? '+'
        : cfg.operation === 'resta'
        ? '−'
        : cfg.operation === 'multiplicacion'
        ? '×'
        : '÷';

    for (let attempt = 0; attempt < 25; attempt += 1) {
      const aRaw = randInt(Math.round(min * scale), Math.round(max * scale)) / scale;
      const bSpanMax = Math.max(min, Math.min(max, cfg.operation === 'multiplicacion' ? 12 : cfg.operation === 'division' ? 10 : max));
      const bRaw =
        cfg.operation === 'division'
          ? Math.max(1, randInt(1, Math.max(1, Math.round(bSpanMax))))
          : randInt(Math.round(min * scale), Math.round(bSpanMax * scale)) / scale;

      let a = roundDec(aRaw);
      let b = roundDec(bRaw);
      let ans = 0;
      if (cfg.operation === 'suma') {
        ans = roundDec(a + b);
      } else if (cfg.operation === 'resta') {
        if (a < b) [a, b] = [b, a];
        ans = roundDec(a - b);
      } else if (cfg.operation === 'multiplicacion') {
        ans = roundDec(a * b);
      } else {
        if (b === 0) b = 1;
        if (!cfg.allowDecimals) {
          const q = Math.max(1, Math.round(Math.max(1, a) / Math.max(1, b)));
          a = q * b;
          ans = q;
        } else {
          ans = roundDec(a / b);
        }
      }

      const sig = `custom_flash_${mision.id}_${cfg.operation}_${a}_${b}_${slotIdx}`;
      if (used.has(sig) && attempt < 20) continue;
      const stepDelta = dec > 0 ? 1 / scale : 1;
      const formatVal = (v: number) =>
        dec > 0 ? formatEsDecimal(v, dec) : formatEsNumber(Math.round(v));
      const ansText = formatVal(ans);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        ansText,
        [
          formatVal(roundDec(ans + stepDelta)),
          formatVal(roundDec(Math.max(0, ans - stepDelta))),
          formatVal(roundDec(ans + (dec > 0 ? 10 / scale : 2))),
          formatVal(roundDec(Math.max(0, ans - (dec > 0 ? 5 / scale : 2)))),
        ],
        4
      );
      const expr = `${formatVal(a)} ${opSym} ${formatVal(b)}`;
      const exp = cfg.hint || `${expr} = ${ansText}.`;
      return buildFlashChallenge(
        'flash_custom_parametric',
        sig,
        {
          id: nextInstanceId('cf'),
          tipo: 'dobles_mitades',
          consigna: `Calcula rápido (${cfg.timeLimitSec} s):`,
          expresionFlash: expr,
          opciones,
          correctaIndex,
          explicacion: exp,
        },
        Math.round(cfg.timeLimitSec * 1000),
        'estimacion',
        exp,
        { kind: 'flash_patron', resumen: exp, pista: cfg.hint },
        level
      );
    }
    return null;
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<FlashChallengePayload>[] = [];
      const total = mision.customFlashConfig
        ? Math.max(2, Math.min(20, mision.customFlashConfig.totalQuestions || options.count))
        : options.count;
      for (let i = 0; i < total; i += 1) {
        if (mision.customFlashConfig) {
          const customCh = buildCustomFlashChallenge(i + (options.seedOffset || 0), used, level);
          if (customCh) {
            used.add(customCh.signature);
            out.push(customCh);
            continue;
          }
        }
        if (i === 0 && mision.overlayPatch) {
          const patched = buildOverlayChallenge(level);
          if (patched) {
            used.add(patched.signature);
            out.push(patched);
            continue;
          }
        }
        const ch = makeOneForLevel(i + (options.seedOffset || 0), used, level);
        used.add(ch.signature);
        out.push(ch);
      }
      return out;
    },
    generateVariant(failedChallenge, usedSignatures, scaffoldingLevel) {
      const level = scaffoldingLevel ?? failedChallenge.scaffoldingLevel ?? 2;
      const used = new Set(usedSignatures);
      return makeOneForLevel(randInt(1, 50), used, level, failedChallenge.templateId);
    },
    generateForLevel({ scaffoldingLevel, slotIndex, usedSignatures }) {
      return makeOneForLevel(slotIndex, new Set(usedSignatures), scaffoldingLevel);
    },
  };
}
