import { GradoSemaforo } from './assessment';

export interface ChecklistItem {
  id: string;
  seccion?: string;
  criterio: string;
  descripcion: string;
  categoria?:
    | 'Estructura'
    | 'Cohesión'
    | 'Ortografía'
    | 'Léxico'
    | 'Presentación'
    | 'Oralidad'
    | 'Comprensión';
  recomendacionRojoNaranja?: string;
  recomendacionAmarilloVerde?: string;
}

export interface ConfiguracionDiarioCriterio {
  umbralVerde: number;
  umbralAmarillo: number;
  umbralNaranja: number;
}

export interface RubricaCriterio {
  id: string;
  criterio: string;
  niveles: {
    1: string; // Rojo (1-4 · No Iniciado)
    2: string; // Naranja (5-6 · Iniciado)
    3: string; // Amarillo (7-8 · En Proceso)
    4: string; // Verde (9-10 · Adquirida)
  };
}

export interface ConfiguracionEvidencia {
  id: string; // ej: "lengua_ce4_1"
  compId: string; // ej: "lengua_ce4"
  evIndex: number;
  titulo: string;
  contextoUso?: string;
  tipoInstrumento: 'semáforo_directo' | 'checklist' | 'diario_lector' | 'rubrica';
  cursoAplicado: string;
  itemsChecklist: ChecklistItem[];
  criteriosRubrica?: RubricaCriterio[];
  configuracionDiario?: ConfiguracionDiarioCriterio;
}

export interface EvaluacionEvidenciaChecklist {
  alumnoId: string;
  compId: string;
  evIndex: number;
  trimestre?: number;
  itemsEvaluados: Record<string, GradoSemaforo>;
  notaCalculada: number;
  gradoFinal: GradoSemaforo;
  accionesMejora?: string;
  observacionesDocente?: string;
  recomendacionesAlumno: string[];
  pautasAulaDocente: string[];
  comentarioBoletin: string;
  fecha: string;
}

export interface PlantillaChecklist {
  tituloSugerido: string;
  contextoUso?: string;
  evIndexSugerido?: number;
  items: ChecklistItem[];
}

// Checklists oficiales digitalizadas del Diario de Aprendizaje (4 destrezas lingüísticas)
// Escala de realización: Aún NO (Rojo 1-4) · Un POCO (Naranja 5-6) · BASTANTE (Amarillo 7-8) · ¡SÍ! (Verde 9-10)
export const CHECKLISTS_DIARIO_APRENDIZAJE: Record<string, PlantillaChecklist> = {
  lengua_ce2: {
    tituloSugerido: 'Comprensión Oral (Diario de aprendizaje)',
    contextoUso:
      'Para utilizar en tertulias literarias, club de lectura, acogidas, audios y vídeos, debates, presentaciones de los compañeros, diálogos de clase...',
    evIndexSugerido: 1, // E2 (E1 es la evolución trimestral de Oído Maestro)
    items: [
      {
        id: 'ce2_co_1',
        seccion: 'Atiendo y escucho',
        categoria: 'Oralidad',
        criterio: 'Observo cómo habla la persona para entender el mensaje (tono, volumen, velocidad...).',
        descripcion: 'Presta atención a la entonación, el ritmo y la expresividad de quien habla.',
        recomendacionRojoNaranja: 'Practicar juegos de escucha fijándose en si la voz sube, baja o hace pausas.',
        recomendacionAmarilloVerde: 'Identificar la intención o emoción del hablante a partir de su tono.',
      },
      {
        id: 'ce2_co_2',
        seccion: 'Atiendo y escucho',
        categoria: 'Oralidad',
        criterio: 'Participo y pongo atención.',
        descripcion: 'Mantiene la escucha activa durante audios, explicaciones e intervenciones de compañeros.',
        recomendacionRojoNaranja: 'Usar consignas breves de escucha activa con una pregunta guía antes del audio.',
        recomendacionAmarilloVerde: 'Mantener la atención sostenida incluso en intervenciones largas.',
      },
      {
        id: 'ce2_co_3',
        seccion: 'Atiendo y escucho',
        categoria: 'Oralidad',
        criterio: 'Muestro con mi cara y gestos que entiendo.',
        descripcion: 'Asiente, mira al interlocutor y acompaña con expresión corporal atenta.',
        recomendacionRojoNaranja: 'Recordar visualmente mirar a la persona que habla en asambleas y debates.',
        recomendacionAmarilloVerde: 'Dar retroalimentación gestual respetuosa durante exposiciones grupales.',
      },
      {
        id: 'ce2_co_4',
        seccion: 'Entiendo lo que escucho',
        categoria: 'Comprensión',
        criterio: 'Comprendo audios, vídeos y conversaciones.',
        descripcion: 'Capta la información literal y el sentido general de mensajes orales y audiovisuales.',
        recomendacionRojoNaranja: 'Escuchar fragmentos más cortos en Oído Maestro y repetir los datos clave.',
        recomendacionAmarilloVerde: 'Comparar varios mensajes orales sobre un mismo tema.',
      },
      {
        id: 'ce2_co_5',
        seccion: 'Entiendo lo que escucho',
        categoria: 'Comprensión',
        criterio: 'Entiendo lo que no dicen directamente.',
        descripcion: 'Realiza inferencias sencillas sobre intenciones, causas o sentimientos implícitos.',
        recomendacionRojoNaranja: 'Guiar con preguntas tipo "¿Por qué crees que lo ha dicho así?".',
        recomendacionAmarilloVerde: 'Justificar sus deducciones citando pistas concretas del audio.',
      },
      {
        id: 'ce2_co_6',
        seccion: 'Entiendo lo que escucho',
        categoria: 'Comprensión',
        criterio: 'Conecto lo nuevo con lo que ya sabía.',
        descripcion: 'Relaciona el mensaje oral con experiencias previas o conocimientos de clase.',
        recomendacionRojoNaranja: 'Activar conocimientos previos durante 1 minuto antes de iniciar la escucha.',
        recomendacionAmarilloVerde: 'Aportar ejemplos propios que amplían la idea escuchada.',
      },
      {
        id: 'ce2_co_7',
        seccion: 'Resumo y recuerdo lo más importante',
        categoria: 'Comprensión',
        criterio: 'Pienso sobre lo que escucho y cómo lo dicen.',
        descripcion: 'Reflexiona de forma crítica sobre el contenido y la forma del mensaje recibido.',
        recomendacionRojoNaranja: 'Preguntar al final qué le ha llamado más la atención del mensaje.',
        recomendacionAmarilloVerde: 'Valorar si la explicación escuchada fue clara y ordenada.',
      },
      {
        id: 'ce2_co_8',
        seccion: 'Resumo y recuerdo lo más importante',
        categoria: 'Estructura',
        criterio: 'Explico de forma sencilla lo más importante.',
        descripcion: 'Sintetiza oralmente o por escrito la idea principal tras escuchar.',
        recomendacionRojoNaranja: 'Resumir usando la regla de 3 pasos: quién, qué pasó y cómo terminó.',
        recomendacionAmarilloVerde: 'Sintetizar con precisión en una o dos frases sin perder datos esenciales.',
      },
    ],
  },

  lengua_ce5: {
    tituloSugerido: 'Expresión Oral (Diario de aprendizaje)',
    contextoUso:
      'Para utilizar en tertulias literarias, club de lectura, acogidas, debates, presentaciones, diálogos, actividades ELEVA, juegos y retos...',
    evIndexSugerido: 1, // E2 (E1 es Subo de Nivel)
    items: [
      {
        id: 'ce5_eo_1',
        seccion: 'Uso la voz',
        categoria: 'Oralidad',
        criterio: 'Hablo con un volumen adecuado (ni muy alto ni muy bajo).',
        descripcion: 'Ajusta el volumen de su voz al espacio y al grupo que le escucha.',
        recomendacionRojoNaranja: 'Practicar el "termómetro de la voz" antes de exponer en clase.',
        recomendacionAmarilloVerde: 'Proyectar la voz con seguridad hasta la última fila del aula.',
      },
      {
        id: 'ce5_eo_2',
        seccion: 'Uso la voz',
        categoria: 'Oralidad',
        criterio: 'Pronuncio bien las palabras.',
        descripcion: 'Articula con claridad todas las sílabas sin comerse finales ni trabadas.',
        recomendacionRojoNaranja: 'Realizar lecturas breves en voz alta marcando consonantes finales en modo copiloto.',
        recomendacionAmarilloVerde: 'Mantener dicción nítida incluso en palabras técnicas o complejas.',
      },
      {
        id: 'ce5_eo_3',
        seccion: 'Uso la voz',
        categoria: 'Oralidad',
        criterio: 'Hablo seguido, sin pausas largas.',
        descripcion: 'Mantiene un ritmo fluido evitando bloqueos prolongados o muletillas continuas.',
        recomendacionRojoNaranja: 'Preparar un guion visual con 3 palabras clave de apoyo antes de intervenir.',
        recomendacionAmarilloVerde: 'Dosificar las pausas breves para dar claridad al discurso.',
      },
      {
        id: 'ce5_eo_4',
        seccion: 'Uso la voz',
        categoria: 'Oralidad',
        criterio: 'Cambio el tono de voz para que sea interesante escucharme.',
        descripcion: 'Modula la entonación en preguntas, exclamaciones y momentos clave.',
        recomendacionRojoNaranja: 'Jugar en parejas ELEVA a leer la misma frase alegre, misteriosa o sorprendida.',
        recomendacionAmarilloVerde: 'Usar énfasis expresivo natural para captar la atención del grupo.',
      },
      {
        id: 'ce5_eo_5',
        seccion: 'Uso el cuerpo',
        categoria: 'Presentación',
        criterio: 'Miro a las personas cuando hablo.',
        descripcion: 'Establece contacto visual con sus compañeros y docente al dirigirse a ellos.',
        recomendacionRojoNaranja: 'Elegir dos puntos de referencia amables en el aula mientras habla.',
        recomendacionAmarilloVerde: 'Repartir la mirada entre todo el público de forma natural.',
      },
      {
        id: 'ce5_eo_6',
        seccion: 'Uso el cuerpo',
        categoria: 'Presentación',
        criterio: 'Uso gestos para ayudar a explicar lo que digo.',
        descripcion: 'Acompaña su intervención con postura abierta y gestos naturales.',
        recomendacionRojoNaranja: 'Ensayar apoyándose con las manos para enumerar ideas.',
        recomendacionAmarilloVerde: 'Integrar gestos expresivos coherentes con lo que explica.',
      },
      {
        id: 'ce5_eo_7',
        seccion: 'Organizo lo que digo',
        categoria: 'Estructura',
        criterio: 'Hablo sobre el tema que se pide.',
        descripcion: 'Mantiene sus intervenciones centradas en el tema o pregunta propuesta.',
        recomendacionRojoNaranja: 'Recordar al empezar: "¿Sobre qué voy a hablar hoy?".',
        recomendacionAmarilloVerde: 'Aportar ejemplos siempre pertinentes al hilo de la conversación.',
      },
      {
        id: 'ce5_eo_8',
        seccion: 'Organizo lo que digo',
        categoria: 'Estructura',
        criterio: 'Organizo mis ideas antes de hablar.',
        descripcion: 'Presenta sus ideas con orden (inicio, desarrollo y cierre).',
        recomendacionRojoNaranja: 'Usar la estructura "Primero..., después..., por último...".',
        recomendacionAmarilloVerde: 'Estructurar argumentos con claridad y conclusión breve.',
      },
      {
        id: 'ce5_eo_9',
        seccion: 'Organizo lo que digo',
        categoria: 'Cohesión',
        criterio: 'Uso palabras para unir ideas (y, luego, pero, además...).',
        descripcion: 'Enlaza sus frases con conectores orales variados.',
        recomendacionRojoNaranja: 'Tener visible una lista de 4 conectores de apoyo en la mesa.',
        recomendacionAmarilloVerde: 'Incorporar conectores de causa y contraste ("porque", "sin embargo").',
      },
      {
        id: 'ce5_eo_10',
        seccion: 'Uso el lenguaje',
        categoria: 'Léxico',
        criterio: 'Uso palabras adecuadas al tema.',
        descripcion: 'Selecciona vocabulario preciso y ajustado a la situación comunicativa.',
        recomendacionRojoNaranja: 'Anotar 3 palabras importantes del tema antes de la exposición.',
        recomendacionAmarilloVerde: 'Evitar palabras comodín ("cosa", "eso") usando términos precisos.',
      },
      {
        id: 'ce5_eo_11',
        seccion: 'Uso el lenguaje',
        categoria: 'Estructura',
        criterio: 'Hablo con frases claras y completas.',
        descripcion: 'Construye enunciados completos con sentido y concordancia.',
        recomendacionRojoNaranja: 'Evitar respuestas de una sola palabra animando a completar la oración.',
        recomendacionAmarilloVerde: 'Expresar ideas complejas con fluidez gramatical.',
      },
      {
        id: 'ce5_eo_12',
        seccion: 'Participo y respeto a los demás',
        categoria: 'Oralidad',
        criterio: 'Escucho a los demás sin interrumpir.',
        descripcion: 'Respeta los turnos de palabra en debates, tertulias y diálogos.',
        recomendacionRojoNaranja: 'Levantar la mano y esperar a que el compañero termine su frase.',
        recomendacionAmarilloVerde: 'Escuchar activamente retomando ideas de los compañeros.',
      },
      {
        id: 'ce5_eo_13',
        seccion: 'Participo y respeto a los demás',
        categoria: 'Oralidad',
        criterio: 'Participo en clase.',
        descripcion: 'Interviene con iniciativa en asambleas, tertulias y retos orales.',
        recomendacionRojoNaranja: 'Facilitar preguntas directas y breves en pequeño grupo para ganar confianza.',
        recomendacionAmarilloVerde: 'Contribuir de forma equilibrada animando también a compañeros más tímidos.',
      },
      {
        id: 'ce5_eo_14',
        seccion: 'Participo y respeto a los demás',
        categoria: 'Oralidad',
        criterio: 'Expreso mis ideas con respeto.',
        descripcion: 'Cuida el tono, la amabilidad y el respeto aunque opine diferente.',
        recomendacionRojoNaranja: 'Usar fórmulas respetuosas como "Yo pienso que..." o "Estoy de acuerdo en...".',
        recomendacionAmarilloVerde: 'Argumentar discrepancias con serenidad y empatía.',
      },
      {
        id: 'ce5_eo_15',
        seccion: 'Participo y respeto a los demás',
        categoria: 'Oralidad',
        criterio: 'Trabajo bien en grupo.',
        descripcion: 'Colabora, acuerda roles y coopera en actividades en pareja o equipo.',
        recomendacionRojoNaranja: 'Reforzar el rol concreto en modo copiloto o equipos cooperativos.',
        recomendacionAmarilloVerde: 'Favorecer el consenso y ayudar al grupo a cumplir sus retos.',
      },
    ],
  },

  lengua_ce3: {
    tituloSugerido: 'Comprensión Escrita (Diario de aprendizaje)',
    contextoUso:
      'Para utilizar en tertulias literarias, club de lectura, búsquedas de información, estrategias lectoras, viajes literarios...',
    evIndexSugerido: 2, // E3 (E1 es Estrategias Lectoras, E2 es ELEVA)
    items: [
      {
        id: 'ce3_ce_1',
        seccion: 'Entiendo lo que leo',
        categoria: 'Comprensión',
        criterio: 'Entiendo la información que aparece en el texto.',
        descripcion: 'Localiza datos explícitos, personajes, lugares y hechos del texto leído.',
        recomendacionRojoNaranja: 'Subrayar con color dónde aparece exactamente cada respuesta en el texto.',
        recomendacionAmarilloVerde: 'Integrar detalles literales de distintas partes del texto.',
      },
      {
        id: 'ce3_ce_2',
        seccion: 'Entiendo lo que leo',
        categoria: 'Comprensión',
        criterio: 'Encuentro las ideas importantes.',
        descripcion: 'Distingue la información principal de los detalles secundarios.',
        recomendacionRojoNaranja: 'Practicar "El título secreto" poniendo un título corto a cada párrafo.',
        recomendacionAmarilloVerde: 'Jerarquizar ideas clave en textos expositivos y narrativos.',
      },
      {
        id: 'ce3_ce_3',
        seccion: 'Entiendo lo que leo',
        categoria: 'Comprensión',
        criterio: 'Puedo explicar de qué trata el texto.',
        descripcion: 'Expresa con sus palabras el tema y sentido global de la lectura.',
        recomendacionRojoNaranja: 'Responder al terminar la lectura: "¿De qué trata en una sola frase?".',
        recomendacionAmarilloVerde: 'Explicar el propósito del autor y el tema con claridad.',
      },
      {
        id: 'ce3_ce_4',
        seccion: 'Pienso sobre lo que leo',
        categoria: 'Comprensión',
        criterio: 'Entiendo lo que el texto quiere decir, aunque no lo diga directamente.',
        descripcion: 'Realiza inferencias sobre causas, intenciones o mensajes implícitos.',
        recomendacionRojoNaranja: 'Trabajar preguntas tipo detective en Estrategias Lectoras buscando pistas.',
        recomendacionAmarilloVerde: 'Explicar el sentido figurado, dobles sentidos o moralejas.',
      },
      {
        id: 'ce3_ce_5',
        seccion: 'Pienso sobre lo que leo',
        categoria: 'Comprensión',
        criterio: 'Hago suposiciones usando pistas del texto.',
        descripcion: 'Formula hipótesis y anticipa lo que puede ocurrir apoyándose en indicios.',
        recomendacionRojoNaranja: 'Detener la lectura a mitad de página y preguntar qué cree que ocurrirá.',
        recomendacionAmarilloVerde: 'Revisar sus hipótesis al avanzar la lectura comprobando si acertó.',
      },
      {
        id: 'ce3_ce_6',
        seccion: 'Pienso sobre lo que leo',
        categoria: 'Comprensión',
        criterio: 'Doy mi opinión con razones.',
        descripcion: 'Valora el texto o las decisiones de los personajes justificando su postura.',
        recomendacionRojoNaranja: 'Usar la plantilla "Me ha gustado / No me ha gustado porque...".',
        recomendacionAmarilloVerde: 'Argumentar sus opiniones conectando con ejemplos del texto.',
      },
      {
        id: 'ce3_ce_7',
        seccion: 'Resumo y organizo la información',
        categoria: 'Estructura',
        criterio: 'Sé resumir lo más importante.',
        descripcion: 'Redacta o expone brevemente lo esencial de lo leído sin copiar todo.',
        recomendacionRojoNaranja: 'Subrayar 3 palabras clave por párrafo antes de redactar el resumen.',
        recomendacionAmarilloVerde: 'Elaborar resúmenes concisos, ordenados y con vocabulario propio.',
      },
      {
        id: 'ce3_ce_8',
        seccion: 'Resumo y organizo la información',
        categoria: 'Estructura',
        criterio: 'Uno ideas para entender mejor el texto.',
        descripcion: 'Relaciona partes del texto o elabora esquemas y mapas visuales sencillos.',
        recomendacionRojoNaranja: 'Utilizar organizadores gráficos (inicio-nudo-desenlace o mapa de ideas).',
        recomendacionAmarilloVerde: 'Relacionar información del texto con gráficos, tablas o ilustraciones.',
      },
      {
        id: 'ce3_ce_9',
        seccion: 'Leo y participo',
        categoria: 'Comprensión',
        criterio: 'Participo en actividades de lectura.',
        descripcion: 'Se implica en tertulias, club de lectura, retos ELEVA y lecturas compartidas.',
        recomendacionRojoNaranja: 'Asignar lecturas compartidas breves con un compañero copiloto.',
        recomendacionAmarilloVerde: 'Compartir reflexiones y animar al grupo en tertulias literarias.',
      },
      {
        id: 'ce3_ce_10',
        seccion: 'Leo y participo',
        categoria: 'Comprensión',
        criterio: 'Leo diferentes tipos de textos.',
        descripcion: 'Aborda cuentos, noticias, instrucciones, infografías, poemas y textos informativos.',
        recomendacionRojoNaranja: 'Alternar relatos breves con textos cotidianos (carteles, recetas, notas).',
        recomendacionAmarilloVerde: 'Adaptar su estrategia lectora según el tipo de texto.',
      },
      {
        id: 'ce3_ce_11',
        seccion: 'Leo y participo',
        categoria: 'Comprensión',
        criterio: 'Busco información cuando la necesito.',
        descripcion: 'Consulta textos, diccionarios o fuentes para resolver dudas o contrastar datos.',
        recomendacionRojoNaranja: 'Practicar la localización rápida de datos en el módulo Detective.',
        recomendacionAmarilloVerde: 'Contrastar varias fuentes con autonomía para verificar un dato.',
      },
      {
        id: 'ce3_ce_12',
        seccion: 'Leo y participo',
        categoria: 'Comprensión',
        criterio: 'Disfruto leyendo.',
        descripcion: 'Muestra interés, curiosidad y actitud positiva hacia la lectura.',
        recomendacionRojoNaranja: 'Ayudarle a elegir lecturas breves sobre sus temas favoritos en el Diario Lector.',
        recomendacionAmarilloVerde: 'Recomendar libros a sus compañeros con entusiasmo.',
      },
    ],
  },

  lengua_ce4: {
    tituloSugerido: 'Expresión Escrita (Diario de aprendizaje)',
    contextoUso:
      'Para utilizar en actividades de creación de textos, borradores, juegos y retos, dictados, viajes literarios, resúmenes...',
    evIndexSugerido: 1, // E2 (E1 es Subo de Nivel)
    items: [
      {
        id: 'ce4_ee_1',
        seccion: 'Cuido la presentación de mis textos',
        categoria: 'Presentación',
        criterio: 'Escribo limpio y ordenado.',
        descripcion: 'Mantiene la hoja sin tachones excesivos y con disposición clara.',
        recomendacionRojoNaranja: 'Realizar primero un borrador rápido y pasar a limpio sin prisas.',
        recomendacionAmarilloVerde: 'Mantener un acabado visual pulcro en todos sus escritos.',
      },
      {
        id: 'ce4_ee_2',
        seccion: 'Cuido la presentación de mis textos',
        categoria: 'Presentación',
        criterio: 'Se entiende bien mi letra.',
        descripcion: 'Trazo legible con separación adecuada entre letras y palabras.',
        recomendacionRojoNaranja: 'Practicar trazos pausados y vigilar el tamaño uniforme de las letras.',
        recomendacionAmarilloVerde: 'Conservar una caligrafía fluida y clara incluso en textos largos.',
      },
      {
        id: 'ce4_ee_3',
        seccion: 'Cuido la presentación de mis textos',
        categoria: 'Presentación',
        criterio: 'Uso los márgenes correctamente.',
        descripcion: 'Respeta los márgenes izquierdo, derecho, superior e inferior.',
        recomendacionRojoNaranja: 'Marcar suavemente con lápiz una guía visual de margen antes de escribir.',
        recomendacionAmarilloVerde: 'Estructurar títulos, sangrías y márgenes de forma autónoma.',
      },
      {
        id: 'ce4_ee_4',
        seccion: 'Cuido la presentación de mis textos',
        categoria: 'Presentación',
        criterio: 'Cuido la presentación de mi trabajo.',
        descripcion: 'Incluye título, fecha o encabezados claros y cuida el aspecto general.',
        recomendacionRojoNaranja: 'Usar una lista visual rápida de 3 pasos al terminar (título, nombre, limpieza).',
        recomendacionAmarilloVerde: 'Enriquecer la presentación con subtítulos o esquemas limpios.',
      },
      {
        id: 'ce4_ee_5',
        seccion: 'Organizo las ideas',
        categoria: 'Estructura',
        criterio: 'Escribo sobre el tema que se pide.',
        descripcion: 'El texto responde al propósito comunicativo y al tema propuesto.',
        recomendacionRojoNaranja: 'Dibujar o anotar 3 palabras del tema antes de empezar a redactar.',
        recomendacionAmarilloVerde: 'Desarrollar el tema con enfoque claro de principio a fin.',
      },
      {
        id: 'ce4_ee_6',
        seccion: 'Organizo las ideas',
        categoria: 'Estructura',
        criterio: 'Ordeno mis ideas.',
        descripcion: 'Secuencia el texto en partes lógicas o párrafos comprensibles.',
        recomendacionRojoNaranja: 'Utilizar un esquema previo de 3 bloques: inicio, desarrollo y final.',
        recomendacionAmarilloVerde: 'Separar correctamente las ideas en párrafos diferenciados.',
      },
      {
        id: 'ce4_ee_7',
        seccion: 'Organizo las ideas',
        categoria: 'Cohesión',
        criterio: 'Uso palabras para unir ideas (y, luego, porque, además...).',
        descripcion: 'Emplea conectores variados para cohesionar las oraciones y párrafos.',
        recomendacionRojoNaranja: 'Sustituir la repetición de "y luego" por una tarjeta de conectores variados.',
        recomendacionAmarilloVerde: 'Usar conectores causales, temporales y de contraste con acierto.',
      },
      {
        id: 'ce4_ee_8',
        seccion: 'Cuido la ortografía y la puntuación',
        categoria: 'Ortografía',
        criterio: 'Escribo sin faltas de ortografía.',
        descripcion: 'Aplica las reglas ortográficas trabajadas en su nivel y revisa su texto.',
        recomendacionRojoNaranja: 'Reforzar ortografía visual en Subo de Nivel y revisar con lectura en voz baja.',
        recomendacionAmarilloVerde: 'Autocorregirse con seguridad aplicando las normas aprendidas.',
      },
      {
        id: 'ce4_ee_9',
        seccion: 'Cuido la ortografía y la puntuación',
        categoria: 'Ortografía',
        criterio: 'Utilizo correctamente las tildes.',
        descripcion: 'Acentúa palabras frecuentes y aplica las reglas de acentuación del ciclo.',
        recomendacionRojoNaranja: 'Repasar la sílaba tónica dando palmadas en palabras frecuentes.',
        recomendacionAmarilloVerde: 'Revisar las tildes en agudas, llanas, esdrújulas e interrogativos.',
      },
      {
        id: 'ce4_ee_10',
        seccion: 'Cuido la ortografía y la puntuación',
        categoria: 'Ortografía',
        criterio: 'Uso bien los puntos, comas y otros signos de puntuación.',
        descripcion: 'Coloca mayúscula tras punto, usa comas en enumeraciones y signos ¿? ¡!.',
        recomendacionRojoNaranja: 'Leer su texto en voz alta parando donde falte un punto o una coma.',
        recomendacionAmarilloVerde: 'Combinar punto y seguido, punto y aparte y diálogos con precisión.',
      },
      {
        id: 'ce4_ee_11',
        seccion: 'Elijo las palabras',
        categoria: 'Léxico',
        criterio: 'Uso palabras variadas.',
        descripcion: 'Evita repetir siempre las mismas palabras empleando sinónimos o pronombres.',
        recomendacionRojoNaranja: 'Subrayar palabras repetidas en el borrador y buscar un sinónimo.',
        recomendacionAmarilloVerde: 'Aportar adjetivos y verbos expresivos que dan viveza al texto.',
      },
      {
        id: 'ce4_ee_12',
        seccion: 'Elijo las palabras',
        categoria: 'Léxico',
        criterio: 'Elijo palabras adecuadas para el texto.',
        descripcion: 'Ajusta el vocabulario al tipo de texto y a quién va dirigido.',
        recomendacionRojoNaranja: 'Preparar un pequeño banco de palabras del tema antes de escribir.',
        recomendacionAmarilloVerde: 'Utilizar vocabulario preciso y propio del género textual.',
      },
      {
        id: 'ce4_ee_13',
        seccion: 'Construyo frases y oraciones',
        categoria: 'Estructura',
        criterio: 'Escribo frases completas y claras.',
        descripcion: 'Redacta oraciones con sujeto, verbo y complementos comprensibles.',
        recomendacionRojoNaranja: 'Ordenar oraciones desordenadas en Subo de Nivel antes de redactar.',
        recomendacionAmarilloVerde: 'Alternar oraciones simples y compuestas con fluidez.',
      },
      {
        id: 'ce4_ee_14',
        seccion: 'Construyo frases y oraciones',
        categoria: 'Cohesión',
        criterio: 'Las palabras concuerdan bien (masculino/femenino y singular/plural).',
        descripcion: 'Mantiene concordancia de género, número y persona verbal.',
        recomendacionRojoNaranja: 'Leer frase por frase señalando artículos y sustantivos para comprobar si "suena bien".',
        recomendacionAmarilloVerde: 'Mantener concordancia impecable en textos extensos.',
      },
      {
        id: 'ce4_ee_15',
        seccion: 'Soy creativo y participo',
        categoria: 'Léxico',
        criterio: 'Añado ideas personales a mis textos (no copio).',
        descripcion: 'Aporta detalles originales, imaginación y voz propia al redactar.',
        recomendacionRojoNaranja: 'Añadir una idea o detalle propio al final de cada texto guiado.',
        recomendacionAmarilloVerde: 'Sorprender con enfoques originales, humor o recursos literarios.',
      },
      {
        id: 'ce4_ee_16',
        seccion: 'Soy creativo y participo',
        categoria: 'Presentación',
        criterio: 'Participo activamente en las actividades de escritura.',
        descripcion: 'Muestra constancia, revisa sus borradores y comparte sus creaciones.',
        recomendacionRojoNaranja: 'Celebrar pequeños avances en cada borrador con metas cortas.',
        recomendacionAmarilloVerde: 'Participar con entusiasmo en talleres, retos y revisiones por parejas.',
      },
    ],
  },
};

// Mapeo oficial de evidencias automáticas conectadas a módulos de la plataforma
export const ORIGEN_MODULO_EVIDENCIAS: Record<
  string,
  Partial<Record<number, { modulo: string; etiquetaCorta: string; esTrimestral?: boolean }>>
> = {
  lengua_ce2: {
    0: { modulo: 'Oído Maestro', etiquetaCorta: 'Oído Maestro (trimestral)', esTrimestral: true },
    1: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Comprensión Oral' },
  },
  lengua_ce3: {
    0: { modulo: 'Estrategias Lectoras', etiquetaCorta: 'Estrategias Lectoras' },
    1: { modulo: 'ELEVA', etiquetaCorta: 'ELEVA' },
    2: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Comprensión Escrita' },
  },
  lengua_ce4: {
    1: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Expresión Escrita' },
  },
  lengua_ce5: {
    0: { modulo: 'Subo de Nivel', etiquetaCorta: 'Subo de Nivel' },
    1: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Expresión Oral' },
  },
  lengua_ce6: {
    0: { modulo: 'Taquitoscopio', etiquetaCorta: 'Taquitoscopio' },
    1: { modulo: 'Detective', etiquetaCorta: 'Detective' },
  },
  lengua_ce7: {
    0: { modulo: 'Diario Lector', etiquetaCorta: 'Diario Lector' },
  },
};

// Plantillas agrupadas por competencia (compatibilidad + selector en configuración)
export const PLANTILLAS_CHECKLIST_CURRICULARES: Record<
  string,
  Record<string, PlantillaChecklist>
> = {
  lengua_ce2: {
    'Diario de aprendizaje · Comprensión Oral': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce2,
  },
  lengua_ce3: {
    'Diario de aprendizaje · Comprensión Escrita': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce3,
  },
  lengua_ce4: {
    'Diario de aprendizaje · Expresión Escrita': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce4,
  },
  lengua_ce5: {
    'Diario de aprendizaje · Expresión Oral': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce5,
  },
};

export function getDefaultConfiguracionesEvidencias(
  cursoActual: string
): Record<string, ConfiguracionEvidencia> {
  const res: Record<string, ConfiguracionEvidencia> = {};

  (['lengua_ce2', 'lengua_ce3', 'lengua_ce4', 'lengua_ce5'] as const).forEach((compId) => {
    const p = CHECKLISTS_DIARIO_APRENDIZAJE[compId];
    const evIndex = p.evIndexSugerido ?? 1;
    const key = `${compId}_${evIndex}`;
    res[key] = {
      id: key,
      compId,
      evIndex,
      titulo: p.tituloSugerido,
      contextoUso: p.contextoUso,
      tipoInstrumento: 'checklist',
      cursoAplicado: cursoActual,
      itemsChecklist: p.items,
    };
  });

  res['lengua_ce7_0'] = {
    id: 'lengua_ce7_0',
    compId: 'lengua_ce7',
    evIndex: 0,
    titulo: 'E1: Diario Lector (Hábito lector)',
    tipoInstrumento: 'diario_lector',
    cursoAplicado: cursoActual,
    itemsChecklist: [],
    configuracionDiario: {
      umbralVerde: cursoActual.includes('1º') ? 3 : 4,
      umbralAmarillo: 2,
      umbralNaranja: 1,
    },
  };

  return res;
}

// Conversión de grado semáforo a valor numérico estándar
export function gradoSemaforoANumero(g: GradoSemaforo): number {
  switch (g) {
    case 'Rojo':
      return 3.5;
    case 'Naranja':
      return 5.5;
    case 'Amarillo':
      return 7.5;
    case 'Verde':
      return 9.5;
    default:
      return 0;
  }
}

// Conversión de valor numérico a grado semáforo estándar
export function numeroAGradoSemaforo(n: number): GradoSemaforo {
  if (n < 5) return 'Rojo';
  if (n < 7) return 'Naranja';
  if (n < 9) return 'Amarillo';
  return 'Verde';
}

// Cálculo automático sobre los ítems valorados hasta el momento (permite guardado parcial durante el trimestre)
export function calcularResultadoChecklist(
  items: ChecklistItem[],
  evaluaciones: Record<string, GradoSemaforo>
): {
  nota: number;
  grado: GradoSemaforo;
  conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number>;
  totalEvaluados: number;
} {
  let suma = 0;
  let count = 0;
  const conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number> = {
    Rojo: 0,
    Naranja: 0,
    Amarillo: 0,
    Verde: 0,
  };

  items.forEach((it) => {
    const g = evaluaciones[it.id];
    if (g) {
      suma += gradoSemaforoANumero(g);
      count++;
      conteo[g]++;
    }
  });

  if (count === 0) {
    return { nota: 0, grado: null, conteo, totalEvaluados: 0 };
  }

  const media = parseFloat((suma / count).toFixed(1));
  return {
    nota: media,
    grado: numeroAGradoSemaforo(media),
    conteo,
    totalEvaluados: count,
  };
}

// Generador de recomendaciones pedagógicas automáticas inmediatas según los ítems marcados
export function generarRecomendacionesDesdeChecklist(
  items: ChecklistItem[],
  evaluaciones: Record<string, GradoSemaforo>,
  alumnoNombre: string,
  curso: string
): {
  recomendacionesAlumno: string[];
  pautasAulaDocente: string[];
  comentarioBoletin: string;
} {
  const evaluados = items.filter((it) => Boolean(evaluaciones[it.id]));
  const itemsEnRojoONaranja = evaluados.filter(
    (it) => evaluaciones[it.id] === 'Rojo' || evaluaciones[it.id] === 'Naranja'
  );
  const itemsEnAmarillo = evaluados.filter((it) => evaluaciones[it.id] === 'Amarillo');

  const recsAlumno: string[] = [];
  const pautasDocente: string[] = [];

  if (evaluados.length === 0) {
    return {
      recomendacionesAlumno: [
        'Checklist iniciada: marca los ítems que vayas observando a lo largo del trimestre.',
      ],
      pautasAulaDocente: [
        'Puedes guardar observaciones y acciones de mejora en cualquier momento sin completar todos los ítems.',
      ],
      comentarioBoletin: `${alumnoNombre} se encuentra en seguimiento trimestral continuo en ${curso}.`,
    };
  }

  if (itemsEnRojoONaranja.length > 0) {
    itemsEnRojoONaranja.forEach((it) => {
      recsAlumno.push(
        it.recomendacionRojoNaranja
          ? `${it.criterio} — ${it.recomendacionRojoNaranja}`
          : `${it.criterio} — Reforzar con ejemplos visuales y práctica guiada.`
      );
      pautasDocente.push(`Reforzar "${it.criterio}" con apoyo visual y práctica guiada.`);
    });
  } else if (itemsEnAmarillo.length > 0) {
    itemsEnAmarillo.forEach((it) => {
      if (it.recomendacionAmarilloVerde) {
        recsAlumno.push(`${it.criterio} — ${it.recomendacionAmarilloVerde}`);
      }
    });
    pautasDocente.push('Fomentar la autonomía y la revisión previa en los ítems en proceso.');
  } else {
    recsAlumno.push('Excelente evolución en los ítems observados hasta el momento.');
    pautasDocente.push('Proponer retos de ampliación o ayuda entre iguales.');
  }

  let comentarioBoletin = '';
  if (itemsEnRojoONaranja.length > 0) {
    const nombresCriterios = itemsEnRojoONaranja
      .slice(0, 2)
      .map((i) => i.criterio.replace(/\.$/, '').toLowerCase())
      .join(' y ');
    comentarioBoletin = `${alumnoNombre} progresa en ${curso}; como acción de mejora prioritaria seguiremos reforzando ${nombresCriterios}.`;
  } else if (itemsEnAmarillo.length > 0) {
    comentarioBoletin = `${alumnoNombre} muestra un buen desempeño en ${curso}, consolidando con constancia los objetivos trabajados.`;
  } else {
    comentarioBoletin = `Excelente desempeño de ${alumnoNombre} en los indicadores observados hasta el momento en ${curso}.`;
  }

  return {
    recomendacionesAlumno: recsAlumno.slice(0, 4),
    pautasAulaDocente: pautasDocente.slice(0, 3),
    comentarioBoletin,
  };
}

// ============================================================================
// RÚBRICAS PREDETERMINADAS OFICIALES (NCA La Salle · 4 destrezas lingüísticas)
// Escala 1-4 equivalente a Semáforo: 1=Rojo (1-4), 2=Naranja (5-6), 3=Amarillo (7-8), 4=Verde (9-10)
// ============================================================================

export interface PlantillaRubrica {
  id: string;
  compId: string;
  tituloSugerido: string;
  etiquetaCorta: string;
  contextoUso: string;
  criterios: RubricaCriterio[];
}

export const RUBRICAS_PREDETERMINADAS: Record<string, PlantillaRubrica> = {
  lengua_ce2: {
    id: 'rubrica_comprension_oral',
    compId: 'lengua_ce2',
    tituloSugerido: 'Rúbrica Comprensión Oral',
    etiquetaCorta: 'Comprensión Oral',
    contextoUso: 'Evaluación criterial de escucha activa, retención, comprensión y síntesis de mensajes orales.',
    criterios: [
      {
        id: 'rub_co_1',
        criterio: 'ESCUCHA ACTIVA',
        niveles: {
          1: 'Tiene muchas dificultades para mantener la atención durante el discurso, para identificar aspectos formales del texto (tono, ritmo, entonación) y para utilizar lenguaje no verbal.',
          2: 'Se distrae de manera ocasional durante el discurso. Identifica algunos aspectos formales del texto y utiliza lenguaje no verbal de manera esporádica.',
          3: 'Mantiene la atención, pero no retiene toda la información. Identifica la mayoría de los aspectos formales del texto y utiliza lenguaje no verbal de manera adecuada.',
          4: 'Mantiene una atención constante durante todo el discurso. Identifica todos los aspectos formales del texto y utiliza lenguaje no verbal de manera eficaz y constante.',
        },
      },
      {
        id: 'rub_co_2',
        criterio: 'RETENCIÓN DE IDEAS',
        niveles: {
          1: 'No recuerda e identifica las ideas y expresiones importantes del discurso.',
          2: 'Recuerda e identifica algunas ideas y expresiones importantes del discurso.',
          3: 'Recuerda e identifica la mayoría de las ideas y expresiones importantes del discurso.',
          4: 'Recuerda e identifica con facilidad ideas y expresiones importantes del discurso.',
        },
      },
      {
        id: 'rub_co_3',
        criterio: 'COMPRENSIÓN',
        niveles: {
          1: 'Comprende mensajes explícitos e implícitos de manera limitada. Tiene muchas dificultades para relacionar la información del texto con conocimientos previos.',
          2: 'Comprende mensajes explícitos y algunos implícitos. Relaciona la información del texto con conocimientos previos de manera básica.',
          3: 'Comprende mensajes explícitos e implícitos de manera adecuada. Relaciona la información del texto con conocimientos previos de manera adecuada.',
          4: 'Comprende mensajes explícitos e implícitos de manera profunda. Relaciona la información del texto con conocimientos previos de manera eficaz y detallada.',
        },
      },
      {
        id: 'rub_co_4',
        criterio: 'SÍNTESIS',
        niveles: {
          1: 'Tiene muchas dificultades para resumir la información y para realizar una valoración crítica del contenido y de los elementos no verbales.',
          2: 'Puede resumir la información de manera clara, pero con alguna incoherencia. La valoración crítica del contenido y de los elementos no verbales es básica.',
          3: 'Puede resumir la información de manera coherente y lógica. La valoración crítica del contenido y de los elementos no verbales es adecuada.',
          4: 'Puede resumir la información de manera coherente, lógica y fluida. La valoración crítica del contenido y de los elementos no verbales es detallada.',
        },
      },
    ],
  },

  lengua_ce3: {
    id: 'rubrica_comprension_escrita',
    compId: 'lengua_ce3',
    tituloSugerido: 'Rúbrica Comprensión Escrita',
    etiquetaCorta: 'Comprensión Escrita',
    contextoUso: 'Evaluación criterial de identificación textual, comprensión literal e inferencial, síntesis e interés lector.',
    criterios: [
      {
        id: 'rub_ce_1',
        criterio: 'IDENTIFICACIÓN TEXTUAL',
        niveles: {
          1: 'Tiene muchas dificultades para reconocer la clase de texto y para analizar y reflexionar sobre la trama, los personajes y los mensajes de las obras leídas.',
          2: 'Reconoce con ayuda la clase de texto y su finalidad. Reflexiona de manera básica sobre el contenido, la forma, la trama, los personajes y los mensajes de las obras leídas.',
          3: 'Reconoce la clase de texto y su finalidad. Reflexiona y analiza sobre el contenido, la forma, la trama, los personajes y los mensajes de las obras leídas, expresando opiniones fundamentadas.',
          4: 'Identifica perfectamente la tipología textual y su finalidad. Reflexiona y analiza el contenido, la forma, la trama, los personajes y los mensajes con profundidad y opiniones bien fundamentadas.',
        },
      },
      {
        id: 'rub_ce_2',
        criterio: 'COMPRENSIÓN LITERAL',
        niveles: {
          1: 'Localiza información, pero tiene dificultades para utilizarla en la resolución de las preguntas.',
          2: 'Identifica y analiza la información explícita de manera básica, pero con inconsistencias, y no responde todas las preguntas.',
          3: 'Identifica y analiza la información explícita del texto de manera adecuada y responde todas las preguntas.',
          4: 'Identifica y analiza sin dificultad la información explícita del texto y responde de manera precisa y exacta todas las preguntas.',
        },
      },
      {
        id: 'rub_ce_3',
        criterio: 'COMPRENSIÓN INFERENCIAL',
        niveles: {
          1: 'Tiene dificultades para identificar el propósito del autor y para inducir conclusiones; a menudo copia literalmente partes del texto.',
          2: 'Identifica el propósito del autor y algunas intenciones implícitas de manera básica y realiza inferencias básicas con apoyo.',
          3: 'Identifica el propósito del autor y las posibles intenciones implícitas de forma adecuada y suele realizar inferencias básicas.',
          4: 'Identifica el propósito y las posibles intenciones implícitas de forma profunda y detallada. Realiza inferencias avanzadas y precisas.',
        },
      },
      {
        id: 'rub_ce_4',
        criterio: 'SÍNTESIS',
        niveles: {
          1: 'Le cuesta mucho combinar ideas para construir un entendimiento global del texto y poder realizar una evaluación crítica de la información.',
          2: 'Combina ideas de manera básica y comienza a evaluar críticamente la información, pero con apoyo.',
          3: 'Combina ideas para construir un entendimiento global del texto de manera adecuada y suele evaluar críticamente la información.',
          4: 'Combina ideas de manera excelente para construir un entendimiento global y evalúa críticamente la información considerando su fiabilidad.',
        },
      },
      {
        id: 'rub_ce_5',
        criterio: 'PARTICIPACIÓN E INTERÉS',
        niveles: {
          1: 'Muestra un interés y participación muy limitados en actividades de lectura y comprensión.',
          2: 'Muestra un interés y participación moderados. Lee varios géneros literarios y busca información con alguna orientación.',
          3: 'Muestra interés y participa. Lee diversos géneros literarios, construye su identidad lectora, busca información y aprecia la literatura como arte.',
          4: 'Muestra un alto nivel de interés y participación. Lee gran variedad de géneros, tiene una buena identidad lectora y busca información de forma excelente. Aprecia profundamente la literatura como forma de arte.',
        },
      },
    ],
  },

  lengua_ce4: {
    id: 'rubrica_expresion_escrita',
    compId: 'lengua_ce4',
    tituloSugerido: 'Rúbrica Expresión Escrita',
    etiquetaCorta: 'Expresión Escrita',
    contextoUso: 'Evaluación criterial de presentación, adecuación, ortografía, léxico, morfosintaxis y creatividad escrita.',
    criterios: [
      {
        id: 'rub_ee_1',
        criterio: 'PRESENTACIÓN',
        niveles: {
          1: 'Escribe de manera legible en pocas ocasiones. Rara vez utiliza márgenes, sangrías, formato adecuado o mejoras gráficas. No muestra respeto hacia la propiedad intelectual.',
          2: 'Escribe de forma legible en varios soportes, pero con mejoras gráficas básicas y un formato adecuado de forma inconsistente. A veces muestra respeto hacia la propiedad intelectual.',
          3: 'Escribe de manera legible y cuidada en diferentes soportes. Utiliza mejoras gráficas, márgenes, sangrías y el formato adecuado casi siempre. Generalmente muestra respeto hacia la propiedad intelectual.',
          4: 'Escribe siempre de forma legible y muy cuidada en una gran variedad de soportes. Utiliza mejoras gráficas y el formato de manera ejemplar, y siempre muestra gran respeto hacia la propiedad intelectual.',
        },
      },
      {
        id: 'rub_ee_2',
        criterio: 'ADECUACIÓN, COHERENCIA Y COHESIÓN',
        niveles: {
          1: 'El texto elaborado no incluye los contenidos pedidos. La estructura no es clara ni ordenada.',
          2: 'El texto no incluye todos los contenidos pedidos. Necesita ayuda para conseguir una estructura ordenada y la información no es clara.',
          3: 'El texto mantiene un sentido global y se adecua al tema pedido. En general, la estructura es clara y ordenada sin repetición de ideas.',
          4: 'El texto es adecuado al tema y coherente con la tipología textual trabajada. Tiene una estructura clara y ordenada, sin información innecesaria.',
        },
      },
      {
        id: 'rub_ee_3',
        criterio: 'ORTOGRAFÍA Y PUNTUACIÓN',
        niveles: {
          1: 'En el texto hay muchos errores de ortografía natural y arbitraria y de puntuación.',
          2: 'En el texto hay bastantes errores de ortografía natural y arbitraria y de puntuación.',
          3: 'En el texto no hay errores de ortografía natural. Hay pocos errores de ortografía arbitraria y puntuación.',
          4: 'En el texto no hay errores de ortografía natural y hay muy pocos errores de ortografía arbitraria o de puntuación.',
        },
      },
      {
        id: 'rub_ee_4',
        criterio: 'LÉXICO',
        niveles: {
          1: 'Muestra poca variedad en el uso de palabras y frecuentemente repite términos. Utiliza un vocabulario limitado e inapropiado para el nivel y el tema del texto.',
          2: 'Muestra cierta variedad en el uso de palabras, pero con repeticiones. Utiliza un vocabulario básico y generalmente apropiado para el nivel y el tema del texto.',
          3: 'Muestra una buena variedad en el uso de palabras, evitando repeticiones. Utiliza vocabulario apropiado para el nivel y el tema del texto de manera consistente.',
          4: 'Muestra una amplia variedad en el uso de palabras, evitando las repeticiones. Utiliza un vocabulario rico y apropiado para el nivel y el tema del texto.',
        },
      },
      {
        id: 'rub_ee_5',
        criterio: 'MORFOSINTAXIS',
        niveles: {
          1: 'Comete errores de concordancia y en estructuras gramaticales básicas. Rara vez reflexiona metalingüísticamente.',
          2: 'Comete pocos errores de concordancia y en estructuras gramaticales básicas. Comienza a reflexionar sobre aspectos gramaticales y lingüísticos.',
          3: 'No comete errores de concordancia ni con estructuras gramaticales básicas. Reflexiona metalingüísticamente y puede observar, comparar y transformar palabras, enunciados y textos.',
          4: 'Aplica la concordancia y la gramática de manera excelente. Reflexiona de forma profunda metalingüísticamente y es muy hábil para comparar y transformar palabras, enunciados y textos.',
        },
      },
      {
        id: 'rub_ee_6',
        criterio: 'CREATIVIDAD',
        niveles: {
          1: 'Su aportación personal en la recreación de textos es escasa o nula y participa de manera mínima en la creación de textos.',
          2: 'Añade algunos elementos personales en la recreación de textos y participa con ayuda en la creación de textos.',
          3: 'Recrea textos con modificaciones significativas y participa de forma activa en la creación de textos, individualmente y en colaboración.',
          4: 'Recrea textos de forma innovadora y participa en la creación de textos con contribuciones significativas, originales e inspiradoras.',
        },
      },
    ],
  },

  lengua_ce5: {
    id: 'rubrica_expresion_oral',
    compId: 'lengua_ce5',
    tituloSugerido: 'Rúbrica Expresión Oral',
    etiquetaCorta: 'Expresión Oral',
    contextoUso: 'Evaluación criterial de articulación y fluidez, lenguaje no verbal, léxico y gramática, adecuación y asertividad.',
    criterios: [
      {
        id: 'rub_eo_1',
        criterio: 'ARTICULACIÓN, CLARIDAD, FLUIDEZ, VOLUMEN Y ENTONACIÓN',
        niveles: {
          1: 'Muestra dificultades para transmitir el mensaje con fluidez, volumen, entonación y vocalización adecuadas.',
          2: 'Muestra poca fluidez y entonación con alguna pausa o bloqueo. La vocalización y el volumen son adecuados en la mayoría de las ocasiones.',
          3: 'Se expresa con fluidez y el volumen, la entonación y la articulación son correctos.',
          4: 'Se expresa con fluidez y espontaneidad, y el volumen, la entonación y la articulación son excelentes.',
        },
      },
      {
        id: 'rub_eo_2',
        criterio: 'ASPECTOS NO VERBALES',
        niveles: {
          1: 'No mantiene el contacto visual con los interlocutores y no gesticula para acompañar el mensaje.',
          2: 'Se ayuda de algún gesto para mejorar su expresividad, pero mantiene poco contacto visual con los interlocutores.',
          3: 'Usa bastantes gestos para mejorar su expresividad y mantiene en general el contacto visual con los interlocutores.',
          4: 'Gesticula con naturalidad para mejorar su exposición oral. Mantiene el contacto visual con los interlocutores de manera constante y efectiva.',
        },
      },
      {
        id: 'rub_eo_3',
        criterio: 'ASPECTOS LÉXICOS Y GRAMATICALES',
        niveles: {
          1: 'El lenguaje es pobre, repite vocabulario y conectores. Tiene dificultades para estructurar correctamente las oraciones y el discurso es difícil de seguir.',
          2: 'Utiliza léxico básico con algunas repeticiones de vocabulario y conectores. La construcción de las frases es correcta pero simple y repetitiva.',
          3: 'El vocabulario es correcto y adecuado. Construye correctamente las oraciones y utiliza conectores y transiciones.',
          4: 'El vocabulario es variado y preciso. La construcción de las oraciones es muy adecuada y el uso de conectores mejora la fluidez del discurso.',
        },
      },
      {
        id: 'rub_eo_4',
        criterio: 'ADECUACIÓN AL TEMA Y CONTENIDO',
        niveles: {
          1: 'El mensaje no responde al tema propuesto. Tiene dificultades para estructurar las ideas.',
          2: 'El mensaje responde bastante bien al tema propuesto, pero es desorganizado y difícil de seguir.',
          3: 'El mensaje responde al tema propuesto y está bastante bien organizado.',
          4: 'El mensaje responde perfectamente al tema propuesto y lo explica de manera clara, estructurada y con sentido.',
        },
      },
      {
        id: 'rub_eo_5',
        criterio: 'PARTICIPACIÓN Y ASERTIVIDAD',
        niveles: {
          1: 'La participación en la planificación de proyectos de investigación es mínima. Tiene dificultades para expresar sus ideas y opiniones de manera clara y respetuosa.',
          2: 'Participa en la planificación de proyectos con ideas básicas y requiere apoyo ocasional. Presenta algunas dificultades para mantener la asertividad y el respeto.',
          3: 'Participa activamente en la planificación de proyectos de investigación. Comunica sus ideas y opiniones de forma clara y asertiva en la mayoría de las situaciones.',
          4: 'Participa de forma sobresaliente en la planificación de proyectos de investigación. Comunica sus ideas y opiniones de manera excepcionalmente clara y asertiva.',
        },
      },
    ],
  },
};

export const PLANTILLAS_RUBRICA_DISPONIBLES: PlantillaRubrica[] = [
  RUBRICAS_PREDETERMINADAS.lengua_ce2,
  RUBRICAS_PREDETERMINADAS.lengua_ce3,
  RUBRICAS_PREDETERMINADAS.lengua_ce4,
  RUBRICAS_PREDETERMINADAS.lengua_ce5,
];

export function gradoSemaforoANivelRubrica(g: GradoSemaforo): 1 | 2 | 3 | 4 | null {
  switch (g) {
    case 'Rojo':
      return 1;
    case 'Naranja':
      return 2;
    case 'Amarillo':
      return 3;
    case 'Verde':
      return 4;
    default:
      return null;
  }
}

export function calcularResultadoRubrica(
  criterios: RubricaCriterio[],
  evaluaciones: Record<string, GradoSemaforo>
): {
  nota: number;
  grado: GradoSemaforo;
  conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number>;
  totalEvaluados: number;
} {
  let suma = 0;
  let count = 0;
  const conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number> = {
    Rojo: 0,
    Naranja: 0,
    Amarillo: 0,
    Verde: 0,
  };

  criterios.forEach((cr) => {
    const g = evaluaciones[cr.id];
    if (g) {
      suma += gradoSemaforoANumero(g);
      count++;
      conteo[g]++;
    }
  });

  if (count === 0) {
    return { nota: 0, grado: null, conteo, totalEvaluados: 0 };
  }

  const media = parseFloat((suma / count).toFixed(1));
  return {
    nota: media,
    grado: numeroAGradoSemaforo(media),
    conteo,
    totalEvaluados: count,
  };
}

export function generarRecomendacionesDesdeRubrica(
  criterios: RubricaCriterio[],
  evaluaciones: Record<string, GradoSemaforo>,
  alumnoNombre: string,
  curso: string
): {
  recomendacionesAlumno: string[];
  pautasAulaDocente: string[];
  comentarioBoletin: string;
} {
  const evaluados = criterios.filter((c) => Boolean(evaluaciones[c.id]));
  const enRefuerzo = evaluados.filter(
    (c) => evaluaciones[c.id] === 'Rojo' || evaluaciones[c.id] === 'Naranja'
  );
  const enProceso = evaluados.filter((c) => evaluaciones[c.id] === 'Amarillo');

  if (evaluados.length === 0) {
    return {
      recomendacionesAlumno: [
        'Rúbrica preparada: selecciona el nivel (1 a 4) observado en cada criterio.',
      ],
      pautasAulaDocente: [
        'Puedes guardar valoraciones parciales de la rúbrica y completarlas durante el trimestre.',
      ],
      comentarioBoletin: `${alumnoNombre} se encuentra en evaluación continua mediante rúbrica en ${curso}.`,
    };
  }

  const recsAlumno: string[] = [];
  const pautasDocente: string[] = [];

  if (enRefuerzo.length > 0) {
    enRefuerzo.forEach((c) => {
      recsAlumno.push(`${c.criterio}: avanzar hacia «${c.niveles[3]}»`);
      pautasDocente.push(`Reforzar el criterio "${c.criterio}" con práctica guiada y modelado.`);
    });
  } else if (enProceso.length > 0) {
    enProceso.forEach((c) => {
      recsAlumno.push(`${c.criterio}: consolidar hacia nivel 4 («${c.niveles[4]}»)`);
    });
    pautasDocente.push('Promover la autoevaluación con los descriptores del nivel 4 de la rúbrica.');
  } else {
    recsAlumno.push('Desempeño sobresaliente en todos los criterios evaluados de la rúbrica.');
    pautasDocente.push('Proponer tareas de ampliación y tutoría entre iguales.');
  }

  let comentarioBoletin = '';
  if (enRefuerzo.length > 0) {
    const nombres = enRefuerzo
      .slice(0, 2)
      .map((c) => c.criterio.toLowerCase())
      .join(' y ');
    comentarioBoletin = `${alumnoNombre} progresa en ${curso}; según la rúbrica, priorizaremos el refuerzo en ${nombres}.`;
  } else if (enProceso.length > 0) {
    comentarioBoletin = `${alumnoNombre} muestra un desarrollo adecuado en los criterios de la rúbrica en ${curso}, consolidando los niveles superiores.`;
  } else {
    comentarioBoletin = `Excelente desempeño de ${alumnoNombre} en todos los criterios evaluados mediante rúbrica en ${curso}.`;
  }

  return {
    recomendacionesAlumno: recsAlumno.slice(0, 4),
    pautasAulaDocente: pautasDocente.slice(0, 3),
    comentarioBoletin,
  };
}

