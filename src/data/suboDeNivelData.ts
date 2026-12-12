import { SeminarioNivel, ActividadJuego } from '../types/assessment';
import {
  genLetrasSilabasPalabras,
  genMayusculas,
  genElPunto,
  genPuntoYComa,
  genInterrogacionExclamacion,
  genSignosPuntuacionIntencion,
  genPuntuacionYAcentuacionCompleja,
  genMpMb,
  genBlBr,
  genZaZoZuCeCi,
  genCaCoCuQueQui,
  genGaGoGuGueGuiGeGiJeJi,
  genRFuerteRSuave,
  genPalabrasDZGuionRayaLenguas,
  genSilabaTonicaYClasificacion,
  genTildesLlanas,
  genTildesEsdrujulas,
  genReglasAcentuacionRepaso,
  genUsoBV,
  genReglasH,
  genHomofonasComaGJ,
  genPronombresLLY,
  genPalabrasTritonicas,
  genDiptongosHiatos,
  genDiptongosHiatosPreposicionesConjunciones,
} from './suboNivel/ortografiaGenerators';
import {
  genDiccionario,
  genSinonimosYDiccionario,
  genSinonimos,
  genAntonimos,
  genSinonimosYAntonimos,
  genOnomatopeyasSinonimosAntonimos,
  genOnomatopeyasIntencion,
  genOnomatopeyasInterjecciones,
  genOnomatopeyasInterjeccionesAdverbios,
  genPalabrasDerivadas,
  genDerivadasYLenguasEspana,
  genDiminutivos,
  genAumentativos,
  genDiminutivosYAumentativos,
  genPrefijosInDes,
  genPrefijosYSufijos,
  genPrefijosSufijosHomofonas,
  genFamiliasYCamposSemanticos,
  genPalabrasCompuestas,
  genSimplesCompuestasEmociones,
  genComparacion,
  genRimaAsonanteConsonante,
  genCampoLexicoYPoesia,
  genCamposSemanticosNeologismos,
  genHomofonasYAcentuacion,
  genMonosemicasPolisemicasHomonimas,
  genGentilicios,
  genVocabularioEspecializado,
  genArcaismosNeologismosSiglas,
  genComunicacionVerbalNoVerbal,
} from './suboNivel/lexicoGenerators';
import {
  genGeneroNumero,
  genArticulos,
  genClasesDeNombres,
  genSustantivosCompleto6ep,
  genDemostrativos,
  genPosesivos,
  genNumerales,
  genDeterminantesYPronombres,
  genAdjetivosCalificativos,
  genAdjetivoYSusClases,
  genGradosDelAdjetivo,
  genAdjetivosGradosYPronombres,
  genAdjetivosYAcentuacionEspecial,
  genGradosAdjetivoYGrupoVerbal,
  genPronombresPersonales,
  genClasesDePalabras,
  genSustantivosAdjetivosVerbos,
  genAdverbios,
  genAdverbiosYLenguasEspana,
  genPreposicionesYConjunciones,
} from './suboNivel/gramaticaNominalGenerators';
import {
  genVerboNumeroPersona,
  genPresentePasadoFuturo,
  genVerboInfinitivoPersonaNumero,
  genHeteronimosYVerbosBir,
  genConjugacionesSimplesCompuestas,
  genPresenteSubjuntivoVsIndicativo,
  genImperfectoSubjuntivoVsCondicional,
  genConjugacionesIndicativo,
  genFormasNoPersonales,
  genConjugacionesSubjuntivoOraciones,
  genImperativoYCondicional,
  genParadigmaVerbalCompleto,
  genTiemposVerbalesAspecto,
  genIndicativoSubjuntivoSiglas,
  genImperativoCondicionalPuntuacion,
  genClasesDeOraciones,
  genSujetoYPredicado,
  genGrupoNominalYNumerales,
  genGrupoNominalYComplementos,
  genGrupoNominalYPuntuacion,
  genGrupoVerbalYComplementos,
  genPredicadoNominalYVerbal,
} from './suboNivel/gramaticaVerbalSintaxisGenerators';

// Función para generar 20 actividades dinámicas competenciales exactas (10 Practicar + 10 Mejorar) adaptadas a cada subcontenido
export const generarActividadesSubcontenido = (
  curso: string,
  _seminarioNum: number,
  subcontenidoId: string,
  tituloSubcontenido: string
): { practicar: ActividadJuego[]; mejorar: ActividadJuego[] } => {
  switch (subcontenidoId) {
    // 2º PRIMARIA
    case '2ep_s1_sub1': return genLetrasSilabasPalabras(subcontenidoId);
    case '2ep_s1_sub2': return genMayusculas(subcontenidoId);
    case '2ep_s1_sub3': return genElPunto(subcontenidoId);
    case '2ep_s2_sub1': return genGeneroNumero(subcontenidoId, 2);
    case '2ep_s2_sub2': return genArticulos(subcontenidoId, 2);
    case '2ep_s2_sub3': return genClasesDeNombres(subcontenidoId, 2);
    case '2ep_s3_sub1': return genDemostrativos(subcontenidoId, 2);
    case '2ep_s3_sub2': return genMpMb(subcontenidoId);
    case '2ep_s3_sub3': return genOnomatopeyasSinonimosAntonimos(subcontenidoId);
    case '2ep_s3_sub4': return genAdjetivosCalificativos(subcontenidoId);
    case '2ep_s4_sub1': return genPalabrasDerivadas(subcontenidoId, 2);
    case '2ep_s4_sub2': return genDiminutivos(subcontenidoId, 2);
    case '2ep_s4_sub3': return genBlBr(subcontenidoId);
    case '2ep_s5_sub1': return genAumentativos(subcontenidoId, 2);
    case '2ep_s5_sub2': return genVerboNumeroPersona(subcontenidoId);
    case '2ep_s5_sub3': return genInterrogacionExclamacion(subcontenidoId);
    case '2ep_s6_sub1': return genPresentePasadoFuturo(subcontenidoId);
    case '2ep_s6_sub2': return genZaZoZuCeCi(subcontenidoId);
    case '2ep_s6_sub3': return genCaCoCuQueQui(subcontenidoId);
    case '2ep_s7_sub1': return genFamiliasYCamposSemanticos(subcontenidoId);
    case '2ep_s7_sub2': return genPalabrasCompuestas(subcontenidoId, 2);
    case '2ep_s7_sub3': return genGaGoGuGueGuiGeGiJeJi(subcontenidoId);
    case '2ep_s8_sub1': return genClasesDeOraciones(subcontenidoId);
    case '2ep_s8_sub2': return genRFuerteRSuave(subcontenidoId);
    case '2ep_s8_sub3': return genSujetoYPredicado(subcontenidoId, 2);
    case '2ep_s8_sub4': return genPalabrasDZGuionRayaLenguas(subcontenidoId);

    // 3º PRIMARIA
    case '3ep_s1_sub1': return genDiccionario(subcontenidoId);
    case '3ep_s1_sub2': return genPuntoYComa(subcontenidoId);
    case '3ep_s1_sub3': return genInterrogacionExclamacion(subcontenidoId);
    case '3ep_s2_sub1': return genSinonimos(subcontenidoId);
    case '3ep_s2_sub2': return genGeneroNumero(subcontenidoId, 3);
    case '3ep_s2_sub3': return genClasesDeNombres(subcontenidoId, 3);
    case '3ep_s3_sub1': return genArticulos(subcontenidoId, 3);
    case '3ep_s3_sub2': return genAntonimos(subcontenidoId);
    case '3ep_s3_sub3': return genSilabaTonicaYClasificacion(subcontenidoId);
    case '3ep_s4_sub1': return genDiminutivos(subcontenidoId, 3);
    case '3ep_s4_sub2': return genDemostrativos(subcontenidoId, 3);
    case '3ep_s4_sub3': return genComparacion(subcontenidoId);
    case '3ep_s5_sub1': return genPosesivos(subcontenidoId);
    case '3ep_s5_sub2': return genTildesLlanas(subcontenidoId);
    case '3ep_s5_sub3': return genAumentativos(subcontenidoId, 3);
    case '3ep_s6_sub1': return genNumerales(subcontenidoId);
    case '3ep_s6_sub2': return genPrefijosInDes(subcontenidoId);
    case '3ep_s6_sub3': return genTildesEsdrujulas(subcontenidoId);
    case '3ep_s7_sub1': return genAdjetivoYSusClases(subcontenidoId);
    case '3ep_s7_sub2': return genPalabrasDerivadas(subcontenidoId, 3);
    case '3ep_s7_sub3': return genReglasAcentuacionRepaso(subcontenidoId);
    case '3ep_s8_sub1': return genPronombresPersonales(subcontenidoId);
    case '3ep_s8_sub2': return genVerboInfinitivoPersonaNumero(subcontenidoId);
    case '3ep_s8_sub3': return genHeteronimosYVerbosBir(subcontenidoId);

    // 4º PRIMARIA
    case '4ep_s1_sub1': return genGeneroNumero(subcontenidoId, 4);
    case '4ep_s1_sub2': return genSilabaTonicaYClasificacion(subcontenidoId);
    case '4ep_s1_sub3': return genUsoBV(subcontenidoId);
    case '4ep_s2_sub1': return genGrupoNominalYNumerales(subcontenidoId);
    case '4ep_s2_sub2': return genSinonimosYDiccionario(subcontenidoId);
    case '4ep_s2_sub3': return genGradosDelAdjetivo(subcontenidoId);
    case '4ep_s3_sub1': return genConjugacionesSimplesCompuestas(subcontenidoId);
    case '4ep_s3_sub2': return genAdverbios(subcontenidoId);
    case '4ep_s3_sub3': return genSignosPuntuacionIntencion(subcontenidoId);
    case '4ep_s4_sub1': return genRimaAsonanteConsonante(subcontenidoId);
    case '4ep_s4_sub2': return genDiptongosHiatos(subcontenidoId, curso);
    case '4ep_s4_sub3': return genCampoLexicoYPoesia(subcontenidoId);
    case '4ep_s5_sub1': return genOnomatopeyasIntencion(subcontenidoId);
    case '4ep_s5_sub2': return genCamposSemanticosNeologismos(subcontenidoId);
    case '4ep_s5_sub3': return genReglasH(subcontenidoId);
    case '4ep_s6_sub1': return genPresenteSubjuntivoVsIndicativo(subcontenidoId);
    case '4ep_s6_sub2': return genImperfectoSubjuntivoVsCondicional(subcontenidoId);
    case '4ep_s6_sub3': return genHomofonasComaGJ(subcontenidoId);
    case '4ep_s7_sub1': return genClasesDePalabras(subcontenidoId);
    case '4ep_s7_sub2': return genSilabaTonicaYClasificacion(subcontenidoId);
    case '4ep_s7_sub3': return genPronombresLLY(subcontenidoId);
    case '4ep_s8_sub1': return genSujetoYPredicado(subcontenidoId, 4);
    case '4ep_s8_sub2': return genPrefijosYSufijos(subcontenidoId, 4);
    case '4ep_s8_sub3': return genPalabrasTritonicas(subcontenidoId);

    // 5º PRIMARIA
    case '5ep_s1_sub1': return genComunicacionVerbalNoVerbal(subcontenidoId);
    case '5ep_s1_sub2': return genHomofonasYAcentuacion(subcontenidoId);
    case '5ep_s1_sub3': return genMonosemicasPolisemicasHomonimas(subcontenidoId, false);
    case '5ep_s2_sub1': return genDerivadasYLenguasEspana(subcontenidoId);
    case '5ep_s2_sub2': return genPalabrasCompuestas(subcontenidoId, 5);
    case '5ep_s2_sub3': return genSinonimosYAntonimos(subcontenidoId, 5);
    case '5ep_s3_sub1': return genDiminutivosYAumentativos(subcontenidoId, 5);
    case '5ep_s3_sub2': return genGentilicios(subcontenidoId, 5);
    case '5ep_s3_sub3': return genPrefijosSufijosHomofonas(subcontenidoId);
    case '5ep_s4_sub1': return genVocabularioEspecializado(subcontenidoId);
    case '5ep_s4_sub2': return genGrupoNominalYComplementos(subcontenidoId, 5);
    case '5ep_s4_sub3': return genAdjetivosGradosYPronombres(subcontenidoId);
    case '5ep_s5_sub1': return genSustantivosAdjetivosVerbos(subcontenidoId);
    case '5ep_s5_sub2': return genGrupoVerbalYComplementos(subcontenidoId);
    case '5ep_s5_sub3': return genOnomatopeyasInterjeccionesAdverbios(subcontenidoId);
    case '5ep_s6_sub1': return genDeterminantesYPronombres(subcontenidoId, 5);
    case '5ep_s6_sub2': return genArcaismosNeologismosSiglas(subcontenidoId, true);
    case '5ep_s6_sub3': return genGrupoNominalYPuntuacion(subcontenidoId);
    case '5ep_s7_sub1': return genConjugacionesIndicativo(subcontenidoId);
    case '5ep_s7_sub2': return genFormasNoPersonales(subcontenidoId, false);
    case '5ep_s7_sub3': return genConjugacionesSubjuntivoOraciones(subcontenidoId);
    case '5ep_s8_sub1': return genImperativoYCondicional(subcontenidoId);
    case '5ep_s8_sub2': return genPredicadoNominalYVerbal(subcontenidoId, 5);
    case '5ep_s8_sub3': return genDiptongosHiatosPreposicionesConjunciones(subcontenidoId);

    // 6º PRIMARIA
    case '6ep_s1_sub1': return genPrefijosYSufijos(subcontenidoId, 6);
    case '6ep_s1_sub2': return genSinonimosYAntonimos(subcontenidoId, 6);
    case '6ep_s1_sub3': return genMonosemicasPolisemicasHomonimas(subcontenidoId, true);
    case '6ep_s2_sub1': return genPalabrasDerivadas(subcontenidoId, 6);
    case '6ep_s2_sub2': return genOnomatopeyasInterjecciones(subcontenidoId);
    case '6ep_s2_sub3': return genSimplesCompuestasEmociones(subcontenidoId);
    case '6ep_s3_sub1': return genDiminutivosYAumentativos(subcontenidoId, 6);
    case '6ep_s3_sub2': return genGentilicios(subcontenidoId, 6);
    case '6ep_s3_sub3': return genPuntuacionYAcentuacionCompleja(subcontenidoId);
    case '6ep_s4_sub1': return genSustantivosCompleto6ep(subcontenidoId);
    case '6ep_s4_sub2': return genArcaismosNeologismosSiglas(subcontenidoId, false);
    case '6ep_s4_sub3': return genAdjetivosYAcentuacionEspecial(subcontenidoId);
    case '6ep_s5_sub1': return genParadigmaVerbalCompleto(subcontenidoId);
    case '6ep_s5_sub2': return genGrupoNominalYComplementos(subcontenidoId, 6);
    case '6ep_s5_sub3': return genAdverbiosYLenguasEspana(subcontenidoId);
    case '6ep_s6_sub1': return genDeterminantesYPronombres(subcontenidoId, 6);
    case '6ep_s6_sub2': return genDiptongosHiatos(subcontenidoId, curso);
    case '6ep_s6_sub3': return genGradosAdjetivoYGrupoVerbal(subcontenidoId);
    case '6ep_s7_sub1': return genTiemposVerbalesAspecto(subcontenidoId);
    case '6ep_s7_sub2': return genFormasNoPersonales(subcontenidoId, true);
    case '6ep_s7_sub3': return genIndicativoSubjuntivoSiglas(subcontenidoId);
    case '6ep_s8_sub1': return genImperativoCondicionalPuntuacion(subcontenidoId);
    case '6ep_s8_sub2': return genPredicadoNominalYVerbal(subcontenidoId, 6);
    case '6ep_s8_sub3': return genPreposicionesYConjunciones(subcontenidoId);
  }

  // Respaldo inteligente por título solo si entrara un ID personalizado fuera de catálogo
  const t = tituloSubcontenido.toLowerCase();
  if (t.includes('demostrativo')) return genDemostrativos(subcontenidoId, 3);
  if (t.includes('posesivo')) return genPosesivos(subcontenidoId);
  if (t.includes('numeral')) return genNumerales(subcontenidoId);
  if (t.includes('diccionario')) return genDiccionario(subcontenidoId);
  if (t.includes('sinónimo') && t.includes('antónimo')) return genSinonimosYAntonimos(subcontenidoId, 5);
  if (t.includes('sinónimo')) return genSinonimos(subcontenidoId);
  if (t.includes('antónimo')) return genAntonimos(subcontenidoId);
  if (t.includes('diptongo') || t.includes('hiato')) return genDiptongosHiatos(subcontenidoId, curso);
  if (t.includes('esdrújula')) return genTildesEsdrujulas(subcontenidoId);
  if (t.includes('llana')) return genTildesLlanas(subcontenidoId);
  if (t.includes('adverbio')) return genAdverbios(subcontenidoId);
  if (t.includes('sujeto') || t.includes('predicado')) return genSujetoYPredicado(subcontenidoId, 4);
  return genClasesDePalabras(subcontenidoId);
};

// ESTRUCTURA COMPLETA DE SEMINARIOS Y SUB-CONTENIDOS SEGÚN EL PDF LOMLOE DE PRIMARIA
export const SUBO_DE_NIVEL_DATA: Record<string, SeminarioNivel[]> = {
  '2º Primaria': [
    {
      id: 'sem_2ep_1',
      numero: 1,
      titulo: 'Seminario 1: Escritura inicial y la oración básica',
      subcontenidos: [
        { id: '2ep_s1_sub1', numero: 1, titulo: 'Letras, sílabas y palabras', descripcion: 'Identificación y segmentación de unidades lingüísticas.' },
        { id: '2ep_s1_sub2', numero: 2, titulo: 'Nombres con mayúsculas', descripcion: 'Uso de mayúscula en nombres propios y al inicio de texto.' },
        { id: '2ep_s1_sub3', numero: 3, titulo: 'El punto', descripcion: 'Uso del punto para cerrar oraciones.' }
      ]
    },
    {
      id: 'sem_2ep_2',
      numero: 2,
      titulo: 'Seminario 2: El sustantivo y sus clases',
      subcontenidos: [
        { id: '2ep_s2_sub1', numero: 1, titulo: 'Género y número', descripcion: 'Masculino/Femenino y Singular/Plural.' },
        { id: '2ep_s2_sub2', numero: 2, titulo: 'Artículo y sustantivo', descripcion: 'Concordancia entre el artículo y el nombre.' },
        { id: '2ep_s2_sub3', numero: 3, titulo: 'Clases de nombres', descripcion: 'Sustantivos comunes y propios.' }
      ]
    },
    {
      id: 'sem_2ep_3',
      numero: 3,
      titulo: 'Seminario 3: Determinantes, adjetivos y reglas mp/mb',
      subcontenidos: [
        { id: '2ep_s3_sub1', numero: 1, titulo: 'Determinantes demostrativos', descripcion: 'Cercanía, distancia media y lejanía.' },
        { id: '2ep_s3_sub2', numero: 2, titulo: 'Regla Mp y Mb', descripcion: 'Antes de p y b siempre se escribe m.' },
        { id: '2ep_s3_sub3', numero: 3, titulo: 'Onomatopeyas, antónimos y sinónimos', descripcion: 'Palabras que imitan sonidos y significados.' },
        { id: '2ep_s3_sub4', numero: 4, titulo: 'Adjetivos calificativos', descripcion: 'Palabras que expresan cualidades del sustantivo.' }
      ]
    },
    {
      id: 'sem_2ep_4',
      numero: 4,
      titulo: 'Seminario 4: Formación de palabras y ortografía bl/br',
      subcontenidos: [
        { id: '2ep_s4_sub1', numero: 1, titulo: 'Palabras derivadas', descripcion: 'Formación a partir de palabras primitivas.' },
        { id: '2ep_s4_sub2', numero: 2, titulo: 'Diminutivos', descripcion: 'Sufijos -ito, -ita, -illo, -illa.' },
        { id: '2ep_s4_sub3', numero: 3, titulo: 'Palabras con bl y br', descripcion: 'Regla ortográfica de la b delante de l y r.' }
      ]
    },
    {
      id: 'sem_2ep_5',
      numero: 5,
      titulo: 'Seminario 5: Aumentativos, el verbo y puntuación viva',
      subcontenidos: [
        { id: '2ep_s5_sub1', numero: 1, titulo: 'Aumentativos', descripcion: 'Sufijos -ón, -ona, -azo, -aza.' },
        { id: '2ep_s5_sub2', numero: 2, titulo: 'El verbo (número y persona)', descripcion: 'Acciones en singular y plural con 1ª, 2ª y 3ª persona.' },
        { id: '2ep_s5_sub3', numero: 3, titulo: 'Interrogación y exclamación', descripcion: 'Uso de signos ¿? e ¡!.' }
      ]
    },
    {
      id: 'sem_2ep_6',
      numero: 6,
      titulo: 'Seminario 6: Tiempos verbales y ortografía ce/ci, que/qui',
      subcontenidos: [
        { id: '2ep_s6_sub1', numero: 1, titulo: 'Presente, pasado y futuro', descripcion: 'Ubicación temporal de la acción verbal.' },
        { id: '2ep_s6_sub2', numero: 2, titulo: 'Za, zo, zu, ce y ci', descripcion: 'Sonido Z y sus grafías según la vocal.' },
        { id: '2ep_s6_sub3', numero: 3, titulo: 'Ca, co, cu, que y qui', descripcion: 'Sonido K y uso de qu antes de e, i.' }
      ]
    },
    {
      id: 'sem_2ep_7',
      numero: 7,
      titulo: 'Seminario 7: Vocabulario estructurado y reglas de la G y J',
      subcontenidos: [
        { id: '2ep_s7_sub1', numero: 1, titulo: 'Familias de palabras y campos semánticos', descripcion: 'Relaciones de significado y raíz común.' },
        { id: '2ep_s7_sub2', numero: 2, titulo: 'Palabras compuestas', descripcion: 'Unión de dos palabras simples.' },
        { id: '2ep_s7_sub3', numero: 3, titulo: 'Ga, go, gu, gue, gui, güe, ge, gi, je, ji', descripcion: 'Uso de la diéresis y la u muda.' }
      ]
    },
    {
      id: 'sem_2ep_8',
      numero: 8,
      titulo: 'Seminario 8: Sintaxis básica, r fuerte/suave y cierre del curso',
      subcontenidos: [
        { id: '2ep_s8_sub1', numero: 1, titulo: 'Clases de oraciones', descripcion: 'Enunciativas, interrogativas y exclamativas.' },
        { id: '2ep_s8_sub2', numero: 2, titulo: 'R fuerte y R suave', descripcion: 'Uso de r y rr según la posición.' },
        { id: '2ep_s8_sub3', numero: 3, titulo: 'Sujeto y predicado', descripcion: 'Quién realiza la acción y qué se dice de él.' },
        { id: '2ep_s8_sub4', numero: 4, titulo: 'Palabras en -d y -z, guion/raya y Las lenguas de España', descripcion: 'Reglas finales de ortografía y diversidad lingüística.' }
      ]
    }
  ],
  '3º Primaria': [
    {
      id: 'sem_3ep_1',
      numero: 1,
      titulo: 'Seminario 1: Herramientas de consulta y puntuación',
      subcontenidos: [
        { id: '3ep_s1_sub1', numero: 1, titulo: 'El diccionario', descripcion: 'Orden alfabético y búsqueda de significados.' },
        { id: '3ep_s1_sub2', numero: 2, titulo: 'El punto y la coma', descripcion: 'Pausas en la lectura y seriación de elementos.' },
        { id: '3ep_s1_sub3', numero: 3, titulo: 'Interrogación y exclamación', descripcion: 'Expresividad y entonación de oraciones.' }
      ]
    },
    {
      id: 'sem_3ep_2',
      numero: 2,
      titulo: 'Seminario 2: Lexicología y el sustantivo profundo',
      subcontenidos: [
        { id: '3ep_s2_sub1', numero: 1, titulo: 'Sinónimos', descripcion: 'Palabras de significado equivalente.' },
        { id: '3ep_s2_sub2', numero: 2, titulo: 'Género y número del nombre', descripcion: 'Concordancia y excepciones.' },
        { id: '3ep_s2_sub3', numero: 3, titulo: 'Los sustantivos comunes y propios', descripcion: 'Clasificación y mayúsculas.' }
      ]
    },
    {
      id: 'sem_3ep_3',
      numero: 3,
      titulo: 'Seminario 3: Artículos, antónimos y acentuación',
      subcontenidos: [
        { id: '3ep_s3_sub1', numero: 1, titulo: 'Determinantes artículos determinados e indeterminados', descripcion: 'El, la, los, las / Un, una, unos, unas.' },
        { id: '3ep_s3_sub2', numero: 2, titulo: 'Los antónimos', descripcion: 'Palabras de significado opuesto.' },
        { id: '3ep_s3_sub3', numero: 3, titulo: 'Sílaba tónica, átona y acentuación agudas/llanas/esdrújulas', descripcion: 'Reglas generales de acentuación.' }
      ]
    },
    {
      id: 'sem_3ep_4',
      numero: 4,
      titulo: 'Seminario 4: Morfología y figuras literarias',
      subcontenidos: [
        { id: '3ep_s4_sub1', numero: 1, titulo: 'Diminutivos', descripcion: 'Expresión de menor tamaño o afecto.' },
        { id: '3ep_s4_sub2', numero: 2, titulo: 'Determinantes demostrativos', descripcion: 'Distancias gramaticales.' },
        { id: '3ep_s4_sub3', numero: 3, titulo: 'La comparación', descripcion: 'Recurso literario de semejanza.' }
      ]
    },
    {
      id: 'sem_3ep_5',
      numero: 5,
      titulo: 'Seminario 5: Posesivos y ortografía de llanas',
      subcontenidos: [
        { id: '3ep_s5_sub1', numero: 1, titulo: 'Determinantes posesivos', descripcion: 'Pertenencia y poseedores.' },
        { id: '3ep_s5_sub2', numero: 2, titulo: 'Tildes en palabras llanas', descripcion: 'Regla de la tilde cuando no terminan en n, s o vocal.' },
        { id: '3ep_s5_sub3', numero: 3, titulo: 'Aumentativos', descripcion: 'Construcción de palabras aumentativas.' }
      ]
    },
    {
      id: 'sem_3ep_6',
      numero: 6,
      titulo: 'Seminario 6: Numerales, prefijos y esdrújulas',
      subcontenidos: [
        { id: '3ep_s6_sub1', numero: 1, titulo: 'Determinantes numerales', descripcion: 'Cardinales y ordinales.' },
        { id: '3ep_s6_sub2', numero: 2, titulo: 'Prefijos in- y des-', descripcion: 'Formación de palabras de sentido contrario.' },
        { id: '3ep_s6_sub3', numero: 3, titulo: 'Acentuación de palabras esdrújulas', descripcion: 'Todas las esdrújulas llevan tilde.' }
      ]
    },
    {
      id: 'sem_3ep_7',
      numero: 7,
      titulo: 'Seminario 7: El adjetivo y sus clases',
      subcontenidos: [
        { id: '3ep_s7_sub1', numero: 1, titulo: 'El adjetivo y sus clases', descripcion: 'Explicativos y especificativos.' },
        { id: '3ep_s7_sub2', numero: 2, titulo: 'Palabras derivadas', descripcion: 'Sufijación y prefijación.' },
        { id: '3ep_s7_sub3', numero: 3, titulo: 'Reglas de acentuación', descripcion: 'Repaso integrador de tildes.' }
      ]
    },
    {
      id: 'sem_3ep_8',
      numero: 8,
      titulo: 'Seminario 8: Pronombres, infinitivo y verbos en -bir',
      subcontenidos: [
        { id: '3ep_s8_sub1', numero: 1, titulo: 'Pronombres personales', descripcion: 'Formas tónicas y átonas.' },
        { id: '3ep_s8_sub2', numero: 2, titulo: 'Verbos: El infinitivo, persona y número', descripcion: 'Las tres conjugaciones (-ar, -er, -ir).' },
        { id: '3ep_s8_sub3', numero: 3, titulo: 'Heterónimos y verbos terminados en -bir', descripcion: 'Regla de la b en verbos excepto hervir, servir y vivir.' }
      ]
    }
  ],
  '4º Primaria': [
    {
      id: 'sem_4ep_1',
      numero: 1,
      titulo: 'Seminario 1: Acentuación básica y concordancia',
      subcontenidos: [
        { id: '4ep_s1_sub1', numero: 1, titulo: 'Concordancia género y número', descripcion: 'Ajuste entre componentes de la oración.' },
        { id: '4ep_s1_sub2', numero: 2, titulo: 'Palabras agudas, llanas y esdrújulas', descripcion: 'Clasificación por sílaba tónica.' },
        { id: '4ep_s1_sub3', numero: 3, titulo: 'Uso de la b y la v', descripcion: 'Reglas ortográficas esenciales.' }
      ]
    },
    {
      id: 'sem_4ep_2',
      numero: 2,
      titulo: 'Seminario 2: Grupo nominal y grados del adjetivo',
      subcontenidos: [
        { id: '4ep_s2_sub1', numero: 1, titulo: 'Grupo nominal y determinantes numerales', descripcion: 'Estructura del núcleo del sujeto.' },
        { id: '4ep_s2_sub2', numero: 2, titulo: 'Sinónimos y diccionario', descripcion: 'Enriquecimiento del vocabulario.' },
        { id: '4ep_s2_sub3', numero: 3, titulo: 'Comparaciones y grados del adjetivo', descripcion: 'Positivo, comparativo y superlativo.' }
      ]
    },
    {
      id: 'sem_4ep_3',
      numero: 3,
      titulo: 'Seminario 3: Conjugaciones, adverbios y puntuación',
      subcontenidos: [
        { id: '4ep_s3_sub1', numero: 1, titulo: 'Conjugaciones verbales', descripcion: 'Formas simples y compuestas.' },
        { id: '4ep_s3_sub2', numero: 2, titulo: 'Adverbios', descripcion: 'Lugar, tiempo, modo y cantidad.' },
        { id: '4ep_s3_sub3', numero: 3, titulo: 'Signos de puntuación e intención comunicativa', descripcion: 'Interrogativos y exclamativos.' }
      ]
    },
    {
      id: 'sem_4ep_4',
      numero: 4,
      titulo: 'Seminario 4: La rima, diptongos e hiatos',
      subcontenidos: [
        { id: '4ep_s4_sub1', numero: 1, titulo: 'La rima (asonante y consonante)', descripcion: 'Estructura métrica poética.' },
        { id: '4ep_s4_sub2', numero: 2, titulo: 'Acentuación de diptongos e hiatos', descripcion: 'Tilde diacrítica e hiato fonético.' },
        { id: '4ep_s4_sub3', numero: 3, titulo: 'Campo léxico y poesía', descripcion: 'Recursos estilísticos.' }
      ]
    },
    {
      id: 'sem_4ep_5',
      numero: 5,
      titulo: 'Seminario 5: Semántica avanzada y la H',
      subcontenidos: [
        { id: '4ep_s5_sub1', numero: 1, titulo: 'Onomatopeyas e intención comunicativa', descripcion: 'Expresividad lingüística.' },
        { id: '4ep_s5_sub2', numero: 2, titulo: 'Campos semánticos y neologismos', descripcion: 'Nuevas palabras e integración.' },
        { id: '4ep_s5_sub3', numero: 3, titulo: 'Reglas de la H', descripcion: 'Palabras que empiezan por hie-, hue-.' }
      ]
    },
    {
      id: 'sem_4ep_6',
      numero: 6,
      titulo: 'Seminario 6: Modo verbal, homófonas y G/J',
      subcontenidos: [
        { id: '4ep_s6_sub1', numero: 1, titulo: 'Presente de subjuntivo vs indicativo', descripcion: 'Deseo vs realidad.' },
        { id: '4ep_s6_sub2', numero: 2, titulo: 'Pretérito imperfecto de subjuntivo vs condicional', descripcion: 'Hipótesis y condición.' },
        { id: '4ep_s6_sub3', numero: 3, titulo: 'Homófonas, la coma y la G/J', descripcion: 'Ortografía de precisión.' }
      ]
    },
    {
      id: 'sem_4ep_7',
      numero: 7,
      titulo: 'Seminario 7: Categorías gramaticales e Y/LL',
      subcontenidos: [
        { id: '4ep_s7_sub1', numero: 1, titulo: 'Clases de palabras', descripcion: 'Sustantivo, adjetivo, verbo y adverbio.' },
        { id: '4ep_s7_sub2', numero: 2, titulo: 'Sílabas y acentuación', descripcion: 'Estructura silábica.' },
        { id: '4ep_s7_sub3', numero: 3, titulo: 'Pronombres y uso de LL e Y', descripcion: 'Diferenciación ortográfica.' }
      ]
    },
    {
      id: 'sem_4ep_8',
      numero: 8,
      titulo: 'Seminario 8: Sintaxis, prefijos/sufijos y palabras tritónicas',
      subcontenidos: [
        { id: '4ep_s8_sub1', numero: 1, titulo: 'La oración: sujeto y predicado', descripcion: 'Análisis sintáctico elemental.' },
        { id: '4ep_s8_sub2', numero: 2, titulo: 'Prefijos y sufijos', descripcion: 'Morfología derivativa.' },
        { id: '4ep_s8_sub3', numero: 3, titulo: 'Palabras tritónicas', descripcion: 'Cambio de tilde según función.' }
      ]
    }
  ],
  '5º Primaria': [
    {
      id: 'sem_5ep_1',
      numero: 1,
      titulo: 'Seminario 1: Comunicación y polisemia',
      subcontenidos: [
        { id: '5ep_s1_sub1', numero: 1, titulo: 'Comunicación verbal y no verbal', descripcion: 'Canales comunicativos.' },
        { id: '5ep_s1_sub2', numero: 2, titulo: 'Palabras homófonas y acentuación', descripcion: 'Distinción fonética y tildes.' },
        { id: '5ep_s1_sub3', numero: 3, titulo: 'Palabras monosémicas y polisémicas', descripcion: 'Múltiples acepciones.' }
      ]
    },
    {
      id: 'sem_5ep_2',
      numero: 2,
      titulo: 'Seminario 2: Estructura de palabras y variedad dialectal',
      subcontenidos: [
        { id: '5ep_s2_sub1', numero: 1, titulo: 'Palabras derivadas y primitivas. Lenguas de España', descripcion: 'Origen y lenguas cooficiales.' },
        { id: '5ep_s2_sub2', numero: 2, titulo: 'Palabras simples y compuestas', descripcion: 'Composición léxica.' },
        { id: '5ep_s2_sub3', numero: 3, titulo: 'Sinónimos y antónimos', descripcion: 'Relaciones semánticas complejas.' }
      ]
    },
    {
      id: 'sem_5ep_3',
      numero: 3,
      titulo: 'Seminario 3: Apreciación léxica y gentilicios',
      subcontenidos: [
        { id: '5ep_s3_sub1', numero: 1, titulo: 'Diminutivos y aumentativos', descripcion: 'Matices valorativos.' },
        { id: '5ep_s3_sub2', numero: 2, titulo: 'Gentilicios', descripcion: 'Nombres de origen geográfico.' },
        { id: '5ep_s3_sub3', numero: 3, titulo: 'Prefijos y sufijos. Palabras homófonas', descripcion: 'Formación avanzada de palabras.' }
      ]
    },
    {
      id: 'sem_5ep_4',
      numero: 4,
      titulo: 'Seminario 4: El grupo nominal y grados adjetivales',
      subcontenidos: [
        { id: '5ep_s4_sub1', numero: 1, titulo: 'Vocabulario especializado', descripcion: 'Ampliación léxica.' },
        { id: '5ep_s4_sub2', numero: 2, titulo: 'El grupo nominal y sus complementos', descripcion: 'Modificadores del núcleo.' },
        { id: '5ep_s4_sub3', numero: 3, titulo: 'Adjetivos y sus grados. Pronombres personales', descripcion: 'Profundización gramatical.' }
      ]
    },
    {
      id: 'sem_5ep_5',
      numero: 5,
      titulo: 'Seminario 5: El grupo verbal y adverbios',
      subcontenidos: [
        { id: '5ep_s5_sub1', numero: 1, titulo: 'Sustantivos, adjetivos y verbos', descripcion: 'Repaso morfológico.' },
        { id: '5ep_s5_sub2', numero: 2, titulo: 'El grupo verbal y sus complementos', descripcion: 'Objeto directo e indirecto.' },
        { id: '5ep_s5_sub3', numero: 3, titulo: 'Onomatopeyas, interjecciones y adverbios', descripcion: 'Expresividad y circunstancias.' }
      ]
    },
    {
      id: 'sem_5ep_6',
      numero: 6,
      titulo: 'Seminario 6: Neologismos, siglas y puntuación',
      subcontenidos: [
        { id: '5ep_s6_sub1', numero: 1, titulo: 'Determinantes y pronombres', descripcion: 'Sustitución y presentación.' },
        { id: '5ep_s6_sub2', numero: 2, titulo: 'Arcaísmos, extranjerismos, neologismos, siglas y abreviaturas', descripcion: 'Léxico moderno e histórico.' },
        { id: '5ep_s6_sub3', numero: 3, titulo: 'El grupo nominal y puntuación', descripcion: 'Cohesión en la redacción.' }
      ]
    },
    {
      id: 'sem_5ep_7',
      numero: 7,
      titulo: 'Seminario 7: Sistema verbal: Indicativo y Subjuntivo',
      subcontenidos: [
        { id: '5ep_s7_sub1', numero: 1, titulo: 'Conjugaciones: Indicativo', descripcion: 'Tiempos simples y compuestos.' },
        { id: '5ep_s7_sub2', numero: 2, titulo: 'Formas no personales del verbo', descripcion: 'Infinitivo, gerundio y participio.' },
        { id: '5ep_s7_sub3', numero: 3, titulo: 'Conjugaciones: Subjuntivo y oraciones', descripcion: 'Modo de duda o deseo.' }
      ]
    },
    {
      id: 'sem_5ep_8',
      numero: 8,
      titulo: 'Seminario 8: Sintaxis de predicados y conectores',
      subcontenidos: [
        { id: '5ep_s8_sub1', numero: 1, titulo: 'Imperativo y condicional', descripcion: 'Órdenes y situaciones hipotéticas.' },
        { id: '5ep_s8_sub2', numero: 2, titulo: 'Predicado nominal y predicado verbal', descripcion: 'Verbos copulativos y predicativos.' },
        { id: '5ep_s8_sub3', numero: 3, titulo: 'Diptongos, hiatos, preposiciones y conjunciones', descripcion: 'Enlaces gramaticales y acentuación.' }
      ]
    }
  ],
  '6º Primaria': [
    {
      id: 'sem_6ep_1',
      numero: 1,
      titulo: 'Seminario 1: Morfología léxica y relaciones de significado',
      subcontenidos: [
        { id: '6ep_s1_sub1', numero: 1, titulo: 'Prefijos y sufijos', descripcion: 'Creación de términos académicos.' },
        { id: '6ep_s1_sub2', numero: 2, titulo: 'Sinónimos y antónimos', descripcion: 'Matices de significado en textos complejos.' },
        { id: '6ep_s1_sub3', numero: 3, titulo: 'Palabras monosémicas, polisémicas y homónimas', descripcion: 'Precisión semántica.' }
      ]
    },
    {
      id: 'sem_6ep_2',
      numero: 2,
      titulo: 'Seminario 2: Tipología de palabras y expresividad',
      subcontenidos: [
        { id: '6ep_s2_sub1', numero: 1, titulo: 'Palabras derivadas y primitivas', descripcion: 'Familias etimológicas.' },
        { id: '6ep_s2_sub2', numero: 2, titulo: 'Onomatopeyas e interjecciones', descripcion: 'Recursos pragmáticos.' },
        { id: '6ep_s2_sub3', numero: 3, titulo: 'Palabras simples, compuestas y emociones', descripcion: 'Vocabulario emocional.' }
      ]
    },
    {
      id: 'sem_6ep_3',
      numero: 3,
      titulo: 'Seminario 3: Afijación y ortografía avanzada',
      subcontenidos: [
        { id: '6ep_s3_sub1', numero: 1, titulo: 'Diminutivos y aumentativos', descripcion: 'Expresividad en la composición.' },
        { id: '6ep_s3_sub2', numero: 2, titulo: 'Gentilicios', descripcion: 'Sufijos geográficos.' },
        { id: '6ep_s3_sub3', numero: 3, titulo: 'Acentuación y puntuación compleja', descripcion: 'Tilde diacrítica, dos puntos y comillas.' }
      ]
    },
    {
      id: 'sem_6ep_4',
      numero: 4,
      titulo: 'Seminario 4: Categorías nominales e historia del léxico',
      subcontenidos: [
        { id: '6ep_s4_sub1', numero: 1, titulo: 'Sustantivos', descripcion: 'Clasificación semántica y formal completa.' },
        { id: '6ep_s4_sub2', numero: 2, titulo: 'Arcaísmos, extranjerismos y neologismos', descripcion: 'Evolución de la lengua española.' },
        { id: '6ep_s4_sub3', numero: 3, titulo: 'Adjetivos y acentuación especial', descripcion: 'Población adjetival y normas.' }
      ]
    },
    {
      id: 'sem_6ep_5',
      numero: 5,
      titulo: 'Seminario 5: El verbo, sintagmas y multilingüismo',
      subcontenidos: [
        { id: '6ep_s5_sub1', numero: 1, titulo: 'Verbos', descripcion: 'Paradigma verbal completo.' },
        { id: '6ep_s5_sub2', numero: 2, titulo: 'El grupo nominal y sus complementos', descripcion: 'Aposición, adjetivo y sintagma preposicional.' },
        { id: '6ep_s5_sub3', numero: 3, titulo: 'Adverbios y Las lenguas de España', descripcion: 'Diversidad lingüística y sociolingüística.' }
      ]
    },
    {
      id: 'sem_6ep_6',
      numero: 6,
      titulo: 'Seminario 6: Proyección sintáctica y adjetivación',
      subcontenidos: [
        { id: '6ep_s6_sub1', numero: 1, titulo: 'Determinantes y pronombres', descripcion: 'Distinción contextual precisa.' },
        { id: '6ep_s6_sub2', numero: 2, titulo: 'Diptongos e hiatos', descripcion: 'Tildes en secuencias vocálicas complejas.' },
        { id: '6ep_s6_sub3', numero: 3, titulo: 'Los grados del adjetivo y el grupo verbal', descripcion: 'Sintaxis avanzada.' }
      ]
    },
    {
      id: 'sem_6ep_7',
      numero: 7,
      titulo: 'Seminario 7: Tiempos verbales y formas no personales',
      subcontenidos: [
        { id: '6ep_s7_sub1', numero: 1, titulo: 'Los tiempos verbales', descripcion: 'Aspecto perfecto e imperfecto.' },
        { id: '6ep_s7_sub2', numero: 2, titulo: 'Formas no personales del verbo', descripcion: 'Infinitivo, gerundio y participio en perífrasis.' },
        { id: '6ep_s7_sub3', numero: 3, titulo: 'Indicativo, subjuntivo, siglas y abreviaturas', descripcion: 'Modos y convenciones escritas.' }
      ]
    },
    {
      id: 'sem_6ep_8',
      numero: 8,
      titulo: 'Seminario 8: Sintaxis de la oración compuesta y conectores',
      subcontenidos: [
        { id: '6ep_s8_sub1', numero: 1, titulo: 'Imperativo, condicional y puntuación', descripcion: 'Modos y signos estructuradores.' },
        { id: '6ep_s8_sub2', numero: 2, titulo: 'Predicado nominal y predicado verbal', descripcion: 'Atributo y complementos (CD, CI, CC, CAg).' },
        { id: '6ep_s8_sub3', numero: 3, titulo: 'Preposiciones y conjunciones', descripcion: 'Subordinación y coordinación.' }
      ]
    }
  ]
};
