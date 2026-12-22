// Tipos de datos para el Sistema de Evaluación Oculux y Cuaderno de Criterios Curriculares
// Especializado exclusivamente en Lengua Castellana y Literatura (Educación Primaria)

export type TipoErrorLectura = 'correcta' | 'omision' | 'sustitucion' | 'adicion' | 'vacilacion_silabeo';

export interface PalabraEvaluada {
  palabra_original: string;
  estado: TipoErrorLectura;
  palabra_leida?: string;
  observacion?: string;
}

export interface VelocidadYFluidez {
  duracion_segundos: number;
  total_palabras_texto: number;
  total_palabras_leidas?: number;
  total_errores?: number;
  ppm: number;
  pcpm: number;
  categoria_velocidad: 'Adecuada' | 'Lenta / En desarrollo' | 'Muy rápida con pérdida de precisión' | string;
  baremo_referencia: string;
}

export interface ConteoErrores {
  omisiones: number;
  sustituciones: number;
  adiciones: number;
  vacilaciones_silabeo: number;
}

export interface DeteccionErrores {
  conteo: ConteoErrores;
  detalle_palabras: PalabraEvaluada[];
}

export interface ProsodiaYExpresividad {
  puntuacion_prosodia: number; // 1-10
  entonacion_general: string;
  respeto_puntuacion: {
    puntuacion: number;
    observacion: string;
  };
  modulacion_signos: {
    puntuacion: number;
    observacion: string;
  };
}

export interface AlertaPedagogica {
  tipo_alerta: string;
  severidad: 'Leve' | 'Moderada' | 'Prioritaria';
  descripcion: string;
}

export interface ComprensionYAlertas {
  pregunta_comprension: string;
  respuesta_alumno: string;
  nivel_comprension: 'Excelente' | 'Adecuada' | 'Parcial / Incompleta' | 'No comprende / Incorrecta' | string;
  puntuacion_comprension: number; // 1-10
  justificacion_comprension: string;
  alertas_pedagogicas: AlertaPedagogica[];
}

export interface ActividadPlanAccion {
  titulo: string;
  contexto: 'Aula' | 'Casa' | 'Aula y Casa' | string;
  duracion_sugerida: string;
  objetivo: string;
  descripcion: string;
}

export interface EvaluacionCurricular {
  grado_adquisicion: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde';
  nota_numerica: number;
  competencia_especifica: string;
  competencias_clave_asociadas: string[];
  comentario_boletin: string;
}

// Compatibilidad
export type EvaluacionLomloe = EvaluacionCurricular;

export interface EvaluacionLecturaCompleta {
  resumen_pedagogico: string;
  velocidad_y_fluidez: VelocidadYFluidez;
  deteccion_errores: DeteccionErrores;
  prosodia_y_expresividad: ProsodiaYExpresividad;
  comprension_y_alertas: ComprensionYAlertas;
  plan_de_accion: ActividadPlanAccion[];
  evaluacion_lomloe: EvaluacionCurricular;
  evaluacion_curricular?: EvaluacionCurricular;
  puntos_criticos_mejora_docente?: string[]; // Screening pedagógico: 2-3 focos específicos para el maestro
  perfil_screening_riesgo?: string; // Cribado: ej. "Normotípico", "Riesgo de silabeo disléxico", "Disprosodia", "Lectura precipitada"
}

// Cuaderno del Docente - Sistema Semafórico de Calificación
export type GradoSemaforo = 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde' | null;

export interface EvidenciaCalificada {
  grado: GradoSemaforo;
  notaNumerica?: number;
  fecha?: string;
  titulo?: string;
  tipoEvidencia?: 'lectura_oral' | 'cuaderno' | 'proyecto' | 'prueba';
}

export interface EvaluacionCompetenciaAlumno {
  competenciaId: string;
  evidencias: [EvidenciaCalificada, EvidenciaCalificada, EvidenciaCalificada]; // Hasta 3 evidencias por trimestre
}

// Configuración de vinculación automática entre Libros Leídos del Diario y la Evidencia del Criterio 7
export interface ConfiguracionEvidenciaDiarioLector {
  activa: boolean;
  evidenciaSlot: 0 | 1 | 2; // Evidencia 1, 2 o 3 (por defecto Evidencia 3 o 1)
  // Umbrales de libros leídos para cada grado semafórico
  umbralVerde: number;    // ej. >= 4 libros -> Verde (Totalmente Adquirida)
  umbralAmarillo: number; // ej. >= 2 libros -> Amarillo (En Proceso)
  umbralNaranja: number;  // ej. >= 1 libro  -> Naranja (Iniciado)
  // Menos que umbralNaranja -> Rojo (No Iniciado)
}

export interface AlumnoEvaluado {
  id: string;
  nombre: string;
  curso: string;
  edad: number;
  evaluacionesPorArea: Record<string, EvaluacionCompetenciaAlumno[]>;
  historialLecturas?: {
    id: string;
    fecha: string;
    tituloTexto: string;
    resultado: EvaluacionLecturaCompleta;
  }[];
}

// -------------------------------------------------------------
// MODALIDAD DE TRABAJO (Individual, Co-Piloto, Trío y Cuarteto Cooperativo)
// Adaptado a metodologías Kagan y Puzzle de Aronson para Tablets y PDI
// -------------------------------------------------------------
export type ModoTrabajo = 'individual' | 'copiloto' | 'trio' | 'cuarteto';

export interface RolCooperativoDefinicion {
  id: string;
  nombre: string;
  subtitulo: string;
  icono: string;
  color: string;
  bgLight: string;
  borderColor: string;
  textColor: string;
  responsabilidad: string;
  dispositivo: 'digital' | 'papel_pdf' | 'verbal_consenso' | 'moderacion_tiempo';
  rol?: string;
}

export interface MiembroEquipo {
  alumnoId: string;
  alumnoNombre: string;
  rolId: string;
  rolNombre: string;
  rolIcono: string;
  rolResponsabilidad: string;
  rolColor?: string;
  rol?: string;
  icono?: string;
  responsabilidad?: string;
  color?: string;
}

export interface EvaluacionCooperativaCompetenciasClave {
  calificacionSemaforo: GradoSemaforo; // 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo' | null
  cpsaaPuntuacion?: number; // 1-5 (Personal, Social y de Aprender a Aprender: Cohesión, regulación y respeto de turnos)
  cclPuntuacion?: number;   // 1-5 (Comunicación Lingüística: Argumentación, diálogo y consenso)
  respetoTurnos: number;   // 1-5
  dialogoConsenso: number; // 1-5
  resolucionColaborativa: number; // 1-5
  observaciones?: string;
  docenteEvaluador?: string;
  fecha: string;
  semaforoTrabajoEquipo?: GradoSemaforo;
}

export interface SesionEquipoCooperativo {
  id: string;
  modo: ModoTrabajo;
  curso: string;
  fecha: string;
  actividadTitulo?: string;
  misionTitulo?: string;
  misionId?: string;
  misionNivel?: number;
  duracionSegundos?: number;
  trimestre?: number;
  areaId?: string;
  miembros: MiembroEquipo[];
  calificacionSemaforo?: GradoSemaforo;
  calificacionCompetencial?: {
    competenciaId: string;
    evidenciaIndex: number;
    gradoSemaforo: GradoSemaforo;
  };
  evaluacionCompetenciasClave?: EvaluacionCooperativaCompetenciasClave;
  consensoValidado: boolean;
  puntosCooperacionOtorgados?: number;
  medallaOtorgada?: TipoMedallaCopiloto;
  observaciones?: string;
}

export type TipoMedallaCopiloto =
  | 'medalla_esfuerzo'
  | 'medalla_supervelocidad'
  | 'medalla_expresividad'
  | 'medalla_detective'
  | 'medalla_concentracion'
  | 'medalla_cooperacion'
  | 'medalla_consenso';

export interface InfoMedallaCopiloto {
  id: TipoMedallaCopiloto;
  nombre: string;
  icono: string;
  descripcion: string;
  color: string;
}

export interface CoPilotoSesion {
  id: string;
  pilotoId: string;
  pilotoNombre: string;
  copilotoId: string;
  copilotoNombre: string;
  curso: string;
  fecha: string;
  actividadTitulo: string;
  duracionSegundos: number;
  tiempoLecturaPilotoSegundos: number;
  tiempoEscuchaCopilotoSegundos: number;
  puntosCooperacionOtorgados: number;
  medallaOtorgada?: TipoMedallaCopiloto;
  palabrasAliento?: string;
  logrosConquistados?: string[]; // "Qué has conquistado hoy" (botones de logros)
  retosMejora?: string[];        // "Tu próximo reto de mejora" (botones de reto constructivo)
  miembrosEquipo?: MiembroEquipo[]; // Para tríos y cuartetos
  modo?: ModoTrabajo;
  evaluacionCompetenciasClave?: EvaluacionCooperativaCompetenciasClave;
  consensoValidado?: boolean;
}

// -------------------------------------------------------------
// PROGRAMA ELEVA (Lectura en Voz Alta y Expresividad)
// -------------------------------------------------------------
export type TipoHabilidadEleva =
  | 'anticipacion_ocular'
  | 'lexico_sustitucion'
  | 'articulacion_diccion'
  | 'respiracion_entonacion';

export interface InfoHabilidadEleva {
  id: TipoHabilidadEleva;
  nombre: string;
  subtitulo: string;
  icono: string;
  color: string;
  bgGradient: string;
  descripcion: string;
  instruccionVoz: string;
}

export interface ActividadEleva {
  id: string;
  curso: string;
  habilidad: TipoHabilidadEleva;
  numeroActividad: number; // 1 a 20 por curso
  titulo: string;
  obraReferencia?: string;
  autorReferencia?: string;
  nivelDificultad: 'Iniciación' | 'Afianzamiento' | 'Consolidación' | 'Avanzado';
  
  // Contenido específico según habilidad:
  // 1. Anticipación ocular:
  textoConHuecos?: {
    segmentoInicial: string;
    huecoIndice: number;
    palabraCorrecta: string;
    opciones: string[];
    segmentoContinuacion: string;
  }[];

  // 2. Léxico y sustitución semántica:
  textoParaSustitucion?: {
    textoCompleto: string;
    palabrasMarcadas: {
      palabraOriginal: string;
      tipo: 'sinonimo' | 'antonimo';
      opciones: string[];
      opcionCorrecta: string;
      explicacion: string;
    }[];
  };

  // 3. Articulación y dicción:
  ejercicioArticulacion?: {
    tipo: 'trabalenguas' | 'retahila' | 'piramide_silabica';
    lineas: string[];
    fonemasFoco: string[];
    consejoArticulacion: string;
  };

  // 4. Respiración, entonación y modulación:
  ejercicioModulacion?: {
    fragmento: string;
    guiaPausas: string;
    signosFoco: string[]; // ¿?, ¡!, , .
    consejoProsodia: string;
  };
}

export interface ResultadoEleva {
  id: string;
  alumnoId: string;
  alumnoNombre: string;
  curso: string;
  habilidad: TipoHabilidadEleva;
  actividadId: string;
  tituloActividad: string;
  fecha: string;
  puntuacion: number; // 0-100
  precisionPronunciacion?: number; // 0-100
  respetoPausas?: number; // 0-100
  modulacionEntonacion?: number; // 0-100
  feedbackTactico: string; // Acción concreta de mejora
  tiempoSegundos: number;
  modoTrabajo: ModoTrabajo;
  copilotoNombre?: string;
}

export interface FeedbackIAEleva {
  puntuacion: number; // 0-100
  prosodia: number; // 1-10
  precision: number; // 0-100%
  feedback: string; // Mensaje cálido y motivador
  consejosMejora: string[]; // 2-3 sugerencias concretas
  palabrasDestacadas?: string[];
  palabrasParaPracticar?: string[];
  observacionPausas?: string;
  insignia?: string;
  transcripcion?: string;
}


// -------------------------------------------------------------
// ESTRATEGIAS LECTORAS (Lectura en Voz Baja y Eficacia Lectora)
// -------------------------------------------------------------
export type TipoMinijuegoSilencioso =
  | 'sopa_letras'
  | 'espiral_laberinto'
  | 'discriminacion_semantica';

export interface PreguntaDiezComprension {
  id: string;
  tipo: 'literal' | 'inferencial' | 'global_causal';
  numero: number; // 1 a 10
  enunciado: string;
  opciones: string[];
  opcionCorrectaIndex: number;
  explicacion: string;
  respuestaSeleccionada?: number | null;
}

export interface LecturaEstrategiasCurso {
  id: string;
  curso: string;
  titulo: string;
  obraReferencia: string;
  autor: string;
  textoCompleto: string;
  totalPalabras: number;
  preguntasDiez: PreguntaDiezComprension[]; // Exactamente 10: 4 literales, 4 inferenciales, 2 globales
}

export interface MinijuegoSilenciosoData {
  id: string;
  curso: string;
  tipo: TipoMinijuegoSilencioso;
  titulo: string;
  instrucciones: string;
  tiempoLimiteSegundos: number;

  // Sopa de letras
  sopaLetras?: {
    filas: number;
    columnas: number;
    matriz: string[][];
    palabrasOcultas: string[];
    tematica: string;
  };

  // Laberinto textual / espiral
  espiralLaberinto?: {
    textoEspiral: string[];
    conectoresClave: { pregunta: string; opciones: string[]; correcta: string }[];
  };

  // Discriminación semántica y corrección
  discriminacionSemantica?: {
    parrafo: string;
    palabrasIntrusas: { intrusa: string; correccion: string; posicion: number }[];
  };
}

export interface ResultadoEficaciaLectora {
  id: string;
  alumnoId: string;
  alumnoNombre: string;
  curso: string;
  fecha: string;
  textoTitulo: string;
  duracionSegundos: number;
  ppmSilenciosa: number; // Palabras Por Minuto en voz baja
  porcentajeComprension: number; // 0 - 100%
  eficaciaLectora: number; // PPM * (porcentajeComprension / 100)
  totalPreguntas: number; // 10
  preguntasAcertadas: number;
  desglose: {
    literalesAcertadas: number; // sobre 4
    literalesTotal: number;
    inferencialesAcertadas: number; // sobre 4
    inferencialesTotal: number;
    globalesAcertadas: number; // sobre 2
    globalesTotal: number;
  };
  modoTrabajo: ModoTrabajo;
  copilotoNombre?: string;
}

// -------------------------------------------------------------
// Tipos para Generador Adaptativo y Comprensión Multi-Nivel
// -------------------------------------------------------------
export type NivelComprensionTipo = 'literal' | 'inferencial' | 'global';

export interface PreguntaMultipleChoice {
  id?: string;
  tipo: NivelComprensionTipo;
  enunciado: string;
  opciones: [string, string, string, string] | string[];
  opcion_correcta_index: number;
  retroalimentacion: string;
  respuesta_seleccionada_index?: number | null;
}

export interface TextoAdaptativoGenerado {
  titulo: string;
  cuerpo: string;
  recuento_palabras: number;
  nivel: string;
  foco_fonologico: string;
}

export interface ActividadesTaquitoscopioConfig {
  palabras_clave: string[];
  palabras_distractoras: string[];
  tiempo_sugerido_ms: number;
  foco_habilidad: string;
  guia_pedagogica?: string;
}

export interface SesionAdaptativaCompleta {
  texto: TextoAdaptativoGenerado;
  comprension: PreguntaMultipleChoice[];
  actividades_taquitoscopio: ActividadesTaquitoscopioConfig;
}

// Microhabilidades Visuales
export type TipoMicrohabilidad =
  | 'agudeza_atencion'
  | 'campo_visual'
  | 'vision_periferica'
  | 'movimientos_sacadas'
  | 'lectura_busqueda'
  | 'reconocimiento_lexico'
  | 'memoria_visual';

export interface InfoMicrohabilidad {
  id: TipoMicrohabilidad;
  numero: number;
  nombre: string;
  subtitulo: string;
  icono: string;
  color: string;
  descripcion: string;
  objetivoPedagogico: string;
  duracionSugeridaMs: number;
}

// -------------------------------------------------------------
// Jerarquía Institucional y Gestión de Roles
// -------------------------------------------------------------
export type RolUsuario =
  | 'alumno'
  | 'profesor'
  | 'translator'
  | 'coordinador_etapa'
  | 'responsable_institucion'
  | 'super_admin'
  | 'superadmin';

export type UserRole = RolUsuario;

export interface Usuario {
  id: string;
  nombre: string;
  apellidos?: string;
  email: string; // Obligatorio para acceso con cuenta Google o Microsoft
  rol: RolUsuario;
  assignedLanguages?: ('es' | 'ca' | 'eu' | 'gl')[];
  codigoPin?: string; // Código de 4 cifras para acceso rápido en Modo Copiloto
  institucionId?: string;
  colegioId?: string;
  aulaId?: string;
  aulaPredeterminadaId?: string; // Clase prioritaria y predeterminada para precargar al entrar
  curso?: string; // Para alumnos (ej. "2º Primaria")
  avatar?: string;
  fechaCreacion?: string;
  activo: boolean;

  // Promoción de cursos y control de repetición
  repetidor?: boolean;
  cursoAnterior?: string;
  anoAcademico?: string;

  // Ajuste manual de nivel/ruta curricular por el profesor
  cursoMisionesAsignado?: string; // Nivel asignado manualmente (refuerzo o altas capacidades)
  nivelZpdPersonalizado?: number;
  velocidadMsPersonalizada?: number;
  modoAdaptativoZpdHabilitado?: boolean;
  permitirSeleccionCurso?: boolean;

  // Registro de tiempos y gamificación
  tiempoTotalPracticaSegundos?: number;
  tiempoLecturaPilotoSegundos?: number;
  tiempoEscuchaCopilotoSegundos?: number;
  puntosCooperacion?: number;
  medallasObtenidas?: string[];
  ultimoRetoDesbloqueado?: number; // Para progresión secuencial sin selección técnica

  // Módulo Colaborativo de Propuestas Curriculares (habilitado por Super Admin)
  esColaborador?: boolean;
  permitirProponerMejoras?: boolean;
}

export type ProposalStatus = 'pendiente_ia' | 'aprobada_ia' | 'pendiente_revision' | 'aprobada' | 'rechazada';

export interface CurriculumProposal {
  id: string;
  docenteId: string;
  docenteNombre: string;
  colegioId?: string;
  curso: string;
  modulo:
    | 'gimnasio'
    | 'curriculo_maestro'
    | 'juegos_logica'
    | 'manipulativos_cpa'
    | 'oido_maestro'
    | 'logica_conjuntos'
    | 'evaluador'
    | 'taquitoscopio'
    | 'estrategias'
    | 'eleva'
    | 'subo_nivel';
  tipoAccion: 'crear' | 'editar' | 'eliminar';
  tipologia?:
    | 'cuestionario_lectura'
    | 'cuadricula_palabras'
    | 'emparejamiento'
    | 'clasificacion_ordenacion'
    | 'completar_huecos'
    | 'minijuego_mision'
    | 'taquitoscopio_palabras'
    | 'teoria_subcontenido'
    | 'venn_logica'
    | 'mindmap_logica'
    | 'carroll_logica'
    | string;
  actividadOrigenId?: string;
  grupoCategoria?: string;
  subgrupoId?: string;
  tituloActividad: string;
  descripcionDetallada: string;
  datosActividadJson: string; // JSON string with activity payload
  datosOriginalesJson?: string;
  estado: ProposalStatus;
  analisisIa?: {
    coherenciaPedagogica: number; // 0-100
    alineacionLomloe: boolean;
    razonamiento: string;
    recomendacionAutomatica: 'aprobar' | 'revisar';
    detallesIntegridad?: string;
  };
  fechaCreacion: string;
  fechaRevision?: string;
  observacionesAdmin?: string;
}

// -------------------------------------------------------------
// Calendario de Evaluaciones Trimestrales por Colegio
// -------------------------------------------------------------
export interface TrimestreConfig {
  numero: 1 | 2 | 3;
  nombre: string;
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string;    // YYYY-MM-DD
}

export interface CalendarioTrimestres {
  anoAcademico: string; // ej. "2026/2027"
  t1: TrimestreConfig;
  t2: TrimestreConfig;
  t3: TrimestreConfig;
}

// -------------------------------------------------------------
// Alertas Pedagógicas Tempranas para el Profesor
// -------------------------------------------------------------
export type TipoAlertaDificultad =
  | 'velocidad_baja'
  | 'comprension_deficiente'
  | 'errores_fonologicos'
  | 'inversion_grafica'
  | 'bloqueo_zpd'
  | 'lomloe_rojo'
  | 'criterio_curricular_rojo';

export interface AlertaDificultadDocente {
  id: string;
  alumnoId: string;
  alumnoNombre: string;
  curso: string;
  fecha: string;
  tipo: TipoAlertaDificultad;
  titulo: string;
  descripcion: string;
  severidad: 'alta' | 'media' | 'informativa';
  sugerenciaDua: string;
  cursoSugerido?: string;
  nivelZpdSugerido?: number;
  atendida: boolean;
}

export type ModuloAlumnoId =
  | 'gimnasio'
  | 'eleva'
  | 'taquitoscopio'
  | 'estrategias'
  | 'oido_maestro'
  | 'subo_nivel'
  | 'diario'
  | 'avances'
  | 'detective';

export interface CursoModuloAccesoConfig {
  habilitado: boolean;
  accesoTodosModulos?: boolean; // true = usa los módulos habilitados del colegio; false = subconjunto específico del curso
  modulosHabilitados?: ModuloAlumnoId[];
}

export interface ColegioAccesoModulos {
  accesoTodosModulos: boolean; // true = todos los módulos; false = solo modulosHabilitados
  modulosHabilitados: ModuloAlumnoId[];
  cursosHabilitados: string[]; // ej. ['1º Primaria', ..., '6º Primaria']
  cursosConfig?: Record<string, CursoModuloAccesoConfig>;
  actualizadoPor?: string;
  fechaActualizacion?: string;
}

export interface AulaAccesoModulos {
  accesoTodosModulosPermitidos: boolean; // true = todos los permitidos por colegio/curso; false = selección del docente
  modulosHabilitados: ModuloAlumnoId[];
  actualizadoPor?: string;
  fechaActualizacion?: string;
}

export interface Institucion {
  id: string;
  nombre: string;
  codigo?: string;
  localidad?: string;
  responsableId?: string;
  fechaCreacion: string;
  activo: boolean;
}

export interface Colegio {
  id: string;
  nombre: string;
  codigoCentro: string;
  localidad: string;
  provincia?: string;
  institucionId?: string;
  redInstitucion?: string; // ej. "Red Educativa La Salle"
  etapas: string[];
  coordinadorEtapaId?: string;
  responsableId?: string;
  fechaCreacion: string;
  activo: boolean;
  anoAcademicoActivo?: string; // ej. "2026/2027"
  calendarioTrimestres?: CalendarioTrimestres;
  accesoModulos?: ColegioAccesoModulos;
}

export interface AulaConfiguracionActividades {
  aulaId: string;
  modulo: 'evaluador' | 'taquitoscopio' | 'estrategias' | 'eleva';
  modo: 'adaptativo' | 'manual';
  misionesDesbloqueadas: number[]; // números de niveles desbloqueados (ej. [1, 2, 5])
  ultimaModificacion?: string;
}

export interface Aula {
  id: string;
  colegioId: string;
  nombre: string; // ej. "2º Primaria A"
  curso: string;  // "1º Primaria" ... "6º Primaria"
  letra?: string;
  profesorId?: string;
  tutorNombre?: string;
  anoAcademico: string;
  alumnosIds?: string[];
  configuracionActividades?: Record<string, { modo: 'adaptativo' | 'manual'; misionesDesbloqueadas: number[] }>;
  accesoModulos?: AulaAccesoModulos;
}

// -------------------------------------------------------------
// Registro de Progreso y Métricas
// -------------------------------------------------------------
export interface DetalleFalloSesion {
  tipo: string;
  enunciado?: string;
  item?: string;
  respuestaDada?: string;
  respuestaCorrecta?: string;
  penalizacion?: number;
  timestamp?: string;
}

export interface RegistroProgresoAlumno {
  id: string;
  alumnoId: string;
  alumnoNombre: string;
  curso: string;
  colegioId?: string;
  aulaId?: string;
  fecha: string;
  fechaHora?: string;
  tipoSesion:
    | 'gimnasio'
    | 'salon_juegos'
    | 'laboratorio_ideal'
    | 'oido_matematico'
    | 'maestro_numero'
    | 'flash_numerico'
    | 'detective_imposibles'
    | 'lectura_adaptativa'
    | 'taquitoscopio'
    | 'evaluacion_oral'
    | 'eleva'
    | 'estrategias_lectoras'
    | 'minijuego_silencioso'
    | 'oido_maestro'
    | 'subo_nivel'
    | 'detective'
    | 'diario_lector';
  tituloActividad: string;

  // Métricas
  pcpm?: number;
  ppm?: number;
  ppmSilenciosa?: number;
  precisionLectura?: number; // 0-100%
  puntuacionComprension?: number; // 0-100%
  eficaciaLectora?: number; // PPM * % acierto
  preguntasAcertadas?: number;
  preguntasTotales?: number;
  desgloseComprension?: {
    literalesAcertadas: number;
    literalesTotales: number;
    inferencialesAcertadas: number;
    inferencialesTotales: number;
    globalesAcertadas: number;
    globalesTotales: number;
  };

  // Registro de fallos y penalizaciones
  totalFallos?: number;
  puntosRestadosPorFallos?: number;
  scoreFinal?: number;
  detalleFallos?: DetalleFalloSesion[];

  // Métricas de minijuegos vinculados al texto
  puntuacionSemantica?: number;
  puntuacionAgilidadOcular?: number;
  puntuacionOrtografiaVocabulario?: number;
  actividadId?: string;
  tipologiaTexto?: string;

  // Modalidad y tiempos
  modoTrabajo?: ModoTrabajo;
  rolEnSesion?: 'individual' | 'piloto' | 'copiloto' | 'detective' | 'portavoz' | 'locutor' | 'rastreador' | 'argumentador' | 'moderador' | string;
  copilotoNombre?: string;
  miembrosEquipoNombres?: string[];
  rolCooperativoNombre?: string;
  tiempoEntrenadoSegundos?: number;
  tiempoLecturaActivaSegundos?: number;
  tiempoEscuchaActivaSegundos?: number;
  puntosCooperacionGanados?: number;
  medallaOtorgada?: string;
  consensoValidado?: boolean;
  competenciaClaveSemaforo?: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde';

  // Tiempos de reacción / latencia de respuesta (ms)
  tiemposReaccionMs?: number[];
  tiempoReaccionMedioMs?: number;
  tiempoReaccionMedianaMs?: number;

  // Habilidades
  microhabilidadEntrenada?: TipoMicrohabilidad;
  habilidadEleva?: TipoHabilidadEleva;
  calificacionCurricular?: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde';
  calificacionLomloe?: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde';
  observaciones?: string;
}

// -------------------------------------------------------------
// Mi Diario Lector & Validación con Ranking
// -------------------------------------------------------------
export interface ValidacionLecturaPregunta {
  id: string;
  pregunta: string;
  tipo: 'protagonista' | 'autor' | 'conflicto' | 'escenario' | 'final';
  esperado?: string;
}

export interface RespuestaValidacionAlumno {
  pregunta: string;
  respuestaAlumno: string;
  esCorrecta: boolean;
  comentarioSistema?: string;
}

export interface LibroLeido {
  id: string;
  alumnoId: string;
  alumnoNombre: string;
  curso: string;
  colegioId?: string;
  tituloOriginal: string;
  tituloCanonico: string;
  autor: string;
  estrellas: number;
  comentario: string;
  fechaLectura: string;
  validado: boolean;
  preguntasValidacion?: RespuestaValidacionAlumno[];
  insigniaOtorgada?: string;
}

export interface LibroRankingItem {
  tituloCanonico: string;
  autorPrincipal: string;
  totalLecturas: number;
  totalValidados: number;
  mediaEstrellas: number;
  cursosRecomendados: string[];
  titulosVariantesRegistrados: string[];
  comentariosDestacados: {
    alumnoNombre: string;
    curso: string;
    estrellas: number;
    comentario: string;
  }[];
}

// -------------------------------------------------------------
// MÓDULO "SUBO DE NIVEL" (Seminarios Curriculares LOMLOE 2º a 6º EP)
// -------------------------------------------------------------
export type TipoMecanicaJuego =
  | 'opcion_multiple'
  | 'taquitoscopio'
  | 'arrastrar_ordenar'
  | 'completar_hueco'
  | 'clasificacion_rapida'
  | 'parejas_semanticas';

export interface ActividadJuego {
  id: string;
  modo: 'practicar' | 'mejorar';
  mecanica: TipoMecanicaJuego;
  pregunta: string;
  opciones?: string[];
  respuestaCorrecta: string | string[] | number;
  explicacion?: string;
  tiempoLimiteMs?: number;
  pistas?: string;
  palabraFlashMs?: number;
  palabraFlash?: string;
  itemsParaOrdenar?: string[];
}

export interface SubContenidoSeminario {
  id: string;
  numero: number;
  titulo: string;
  descripcion: string;
  actividadesPracticar?: ActividadJuego[];
  actividadesMejorar?: ActividadJuego[];
}

export interface SeminarioNivel {
  id: string;
  numero: number;
  titulo: string;
  subcontenidos: SubContenidoSeminario[];
}

export type CursoSuboDeNivel = '1º Primaria' | '2º Primaria' | '3º Primaria' | '4º Primaria' | '5º Primaria' | '6º Primaria';

export type MainTabType =
  | 'cuaderno'
  | 'evaluador'
  | 'taquitoscopio'
  | 'estrategias'
  | 'eleva'
  | 'diario'
  | 'alertas_docente'
  | 'gestion_institucional'
  | 'cooperativo'
  | 'subo_nivel'
  | 'propuestas_curriculares'
  | 'brujula';

export interface ReglaHorarioAcceso {
  id: string;
  scopeTipo: 'global' | 'colegio' | 'aula';
  scopeId: string; // 'global' | colegioId | aulaId
  scopeNombre: string;
  habilitado: boolean;
  horaInicio: string; // '08:30'
  horaFin: string;    // '20:00'
  diasPermitidos: number[]; // 1=Lunes..7=Domingo
  limiteDiarioMinutos: number; // 0 = sin limite
  bloquearFueraHorario: boolean;
  actualizadoPor?: string;
  fechaActualizacion?: string;
}


