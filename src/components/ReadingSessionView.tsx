import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  Square,
  Sparkles,
  Lock,
  ChevronLeft,
  Star,
  ArrowRight,
  Volume2,
  Trophy,
  Play,
  RotateCcw,
  CheckCircle,
  Eye,
  Users,
  RefreshCw,
  Award,
  Heart,
  Zap,
  ShieldCheck,
  Lightbulb,
} from 'lucide-react';
import { useRegisterConsoleControls } from '../context/ConsoleHeaderContext';
import { PrintableBookletModal } from './PrintableBookletModal';
import {
  WorkModeSelector,
  WorkModeConfig,
  CoEvaluationModal,
  getRolesPorModo,
} from './WorkModeSelector';
import { GestorGrabacionAudio, GrabacionResultado } from '../utils/audioRecorder';
import { getSemaforoColorNombre } from './SemaforoDot';
import {
  EvaluacionLecturaCompleta,
  TipoMedallaCopiloto,
  Usuario,
  Aula,
  DetalleFalloSesion,
  MiembroEquipo,
  GradoSemaforo,
} from '../types/assessment';
import { generarEvaluacionRespaldo } from '../utils/pedagogicalEngine';
import { getOculuxAuthHeaders } from '../utils/authHeaders';
import { getMisionesPorCurso, MisionProgreso } from '../data/misiones';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { TeacherActivityControlPanel, ActivityItem } from './TeacherActivityControlPanel';
import {
  ClassroomActivityConfig,
  getLocalClassroomConfig,
  isActivityUnlockedForStudent,
  subscribeToClassroomConfig,
} from '../utils/classroomActivityManager';
import {
  applyProposalsToMisionesEvaluador,
  useApprovedCurriculumProposals,
} from '../utils/curriculumOverlayHelper';
import { VoiceWaveVisualizer } from './VoiceWaveVisualizer';
import { EnergyTrafficLightBar } from './EnergyTrafficLightBar';
import {
  getAnonymousPlayerAlias,
  porcentajeToGradoSemaforo,
  safeReadCompletedMissions,
  safeSaveCompletedMissions,
} from '../utils/gameStateGuard';

interface VoiceGuideFeedback {
  personaje: string;
  estadoSemaforo: Exclude<GradoSemaforo, null>;
  precisionEstimada: number;
  mensajeGuia: string;
  palabrasBrillantes: string[];
  necesitaRefuerzo: boolean;
  pistaAdaptativa: string;
  palabraRetoRefuerzo: string;
  energiaDelta: number;
}

interface FlashRoundItem {
  palabraObjetivo: string;
  opciones: string[];
}

interface ReadingSessionViewProps {
  cursoActual: string;
  currentUser?: Usuario;
  availableStudents?: Usuario[];
  availableClassrooms?: Aula[];
  alumnoObjetivoNombre?: string | null;
  onAssessmentCompleted: (
    evaluacion: EvaluacionLecturaCompleta,
    alumnoInfo: { nombre: string; curso: string; edad: number; textoTitulo: string }
  ) => void;
  onRegistrarTresEvidencias?: (
    alumnoNombre: string,
    evidencias: [GradoSemaforo, GradoSemaforo, GradoSemaforo]
  ) => void;
  onIrATaquitoscopio?: (palabras: string[], distractoras?: string[]) => void;
}

export const ReadingSessionView: React.FC<ReadingSessionViewProps> = ({
  cursoActual,
  currentUser,
  availableStudents = [],
  availableClassrooms = [],
  alumnoObjetivoNombre,
  onAssessmentCompleted,
  onRegistrarTresEvidencias,
  onIrATaquitoscopio,
}) => {
  const isAlumno = currentUser?.rol === 'alumno';

  // Si es profesor/admin, permite conmutar entre vista técnica y vista alumno (videojuego)
  const [vistaActiva, setVistaActiva] = useState<'alumno' | 'docente'>('alumno');

  const { approvedProposals: approvedEvaluadorProposals } = useApprovedCurriculumProposals('evaluador');

  // Misiones del curso activo (base + mejoras aprobadas por IA/Admin)
  const misionesCurso = useMemo(
    () =>
      applyProposalsToMisionesEvaluador(
        getMisionesPorCurso(cursoActual),
        cursoActual,
        approvedEvaluadorProposals
      ),
    [cursoActual, approvedEvaluadorProposals]
  );

  // Misiones completadas específicamente por el alumno (lectura íntegra y validada)
  const [misionesCompletadas, setMisionesCompletadas] = useState<number[]>(() =>
    safeReadCompletedMissions(currentUser?.id || 'alumno', cursoActual)
  );

  // Frontera adaptativa secuencial estricta:
  const fronteraSecuencial = useMemo(() => {
    let f = 1;
    while (misionesCompletadas.includes(f)) {
      f++;
    }
    return f;
  }, [misionesCompletadas]);

  const [misionIndex, setMisionIndex] = useState<number>(0);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  useRegisterConsoleControls({
    canToggleTeacherView: !isAlumno,
    isTeacherView: vistaActiva === 'docente',
    onToggleTeacherView: () => setVistaActiva((v) => (v === 'docente' ? 'alumno' : 'docente')),
    canPrint: true,
    printTooltip: 'Imprimir Cuaderno de Misiones (PDF)',
    onOpenPrint: () => setShowPrintModal(true),
  });
  const [modoLecturaActivo, setModoLecturaActivo] = useState<boolean>(false);
  // 3 Fases curriculares gamificadas + pantalla de victoria
  const [faseMision, setFaseMision] = useState<'lectura' | 'relampago' | 'preguntas' | 'victoria'>('lectura');
  const [mostrarModalPistaTexto, setMostrarModalPistaTexto] = useState<boolean>(false);

  // Misión activa
  const misionActiva = misionesCurso[misionIndex] || misionesCurso[0];

  // Configuración del Modo de Trabajo: Individual, Pareja, Trío o Cuarteto
  const [workMode, setWorkMode] = useState<WorkModeConfig>(() => {
    const compa = availableStudents.find((s) => s.id !== currentUser?.id) || availableStudents[1];
    return {
      modo: 'individual',
      pilotoId: currentUser?.id || 'alum_1',
      pilotoNombre: `${currentUser?.nombre || 'Lucas'} ${currentUser?.apellidos || ''}`.trim(),
      copilotoId: compa?.id || 'alum_2',
      copilotoNombre: compa
        ? `${compa.nombre} ${compa.apellidos || ''}`.trim()
        : 'Sofía Navarro',
      miembros: [
        {
          alumnoId: currentUser?.id || 'alum_1',
          alumnoNombre: `${currentUser?.nombre || 'Lucas'} ${currentUser?.apellidos || ''}`.trim(),
          rolId: 'piloto',
          rolNombre: 'Piloto',
          rolIcono: '🚀',
          rolResponsabilidad: 'Alumno en sesión.',
        },
      ],
    };
  });

  // Sincronizar alumno objetivo si el docente pulsó en evaluar alumno directo desde el cuaderno
  useEffect(() => {
    if (alumnoObjetivoNombre) {
      setWorkMode((prev) => ({
        ...prev,
        pilotoNombre: alumnoObjetivoNombre,
        miembros: prev.miembros?.map((m, idx) =>
          idx === 0 ? { ...m, alumnoNombre: alumnoObjetivoNombre } : m
        ),
      }));
    }
  }, [alumnoObjetivoNombre]);

  // Marcador táctil de incidencias durante la lectura en voz alta (sustituciones, omisiones, vacilaciones)
  const [palabrasMarcadas, setPalabrasMarcadas] = useState<Record<number, 'sustitucion' | 'omision' | 'vacilacion'>>({});

  const palabrasDelTexto = useMemo(() => {
    return (misionActiva?.texto || '').split(/\s+/).filter(Boolean);
  }, [misionActiva?.texto]);

  const handleTogglePalabraError = (index: number) => {
    setPalabrasMarcadas((prev) => {
      const current = prev[index];
      const copy = { ...prev };
      if (!current) {
        copy[index] = 'sustitucion';
        gameAudio.playError();
      } else if (current === 'sustitucion') {
        copy[index] = 'omision';
        gameAudio.playError();
      } else if (current === 'omision') {
        copy[index] = 'vacilacion';
        gameAudio.playPop();
      } else {
        delete copy[index];
      }
      return copy;
    });
  };

  const [turnTimerSecs, setTurnTimerSecs] = useState<number>(0);
  const [isTurnTimerActive, setIsTurnTimerActive] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [coevaluacionCompletada, setCoevaluacionCompletada] = useState<{
    medalla: TipoMedallaCopiloto;
    palabrasAliento: string;
    logros: string[];
    retos: string[];
  } | null>(null);

  // Validación Grupal de Consenso (Requirement C: [☑️ El equipo ha debatido y aprobado las respuestas])
  const [consensoEquipoAprobado, setConsensoEquipoAprobado] = useState<boolean>(false);

  // Pantalla de Transición de Rotación de Roles (Requirement B: "Misión X: Sofía pasa a ser Piloto...")
  const [showRoleTransitionModal, setShowRoleTransitionModal] = useState<boolean>(false);
  const [transitionMisionInfo, setTransitionMisionInfo] = useState<{
    nivel: number;
    titulo: string;
    miembros: MiembroEquipo[];
  } | null>(null);

  // Aula activa y configuración independiente de permisos y modo (adaptativo vs manual)
  const [activeAulaId, setActiveAulaId] = useState<string>(
    currentUser?.aulaId || availableClassrooms[0]?.id || 'aula_1'
  );
  const [classroomConfig, setClassroomConfig] = useState<ClassroomActivityConfig>(() =>
    getLocalClassroomConfig(activeAulaId, 'evaluador')
  );

  useEffect(() => {
    if (activeAulaId) {
      const cfg = getLocalClassroomConfig(activeAulaId, 'evaluador');
      setClassroomConfig(cfg);
    }
    return subscribeToClassroomConfig(activeAulaId, 'evaluador', (newCfg) => {
      setClassroomConfig(newCfg);
    });
  }, [activeAulaId]);

  // Gamificación y registro riguroso de fallos y puntos (los fallos restan puntos y quedan registrados)
  const [score, setScore] = useState<number>(100);
  const [combo, setCombo] = useState<number>(0);
  const [totalFallos, setTotalFallos] = useState<number>(0);
  const [puntosRestados, setPuntosRestados] = useState<number>(0);
  const [detalleFallos, setDetalleFallos] = useState<DetalleFalloSesion[]>([]);

  const actividadesParaPanel: ActivityItem[] = useMemo(() => {
    return misionesCurso.map((m) => ({
      id: m.id,
      nivel: m.nivel,
      titulo: `Misión ${m.nivel}: ${m.titulo}`,
      subtitulo: `${m.preguntas.length} preguntas de comprensión oral`,
      icono: m.icono,
      categoria: 'Lectura Oral & Comprensión',
    }));
  }, [misionesCurso]);

  // Cuestionario Wizard (Fase 3 / Evidencia 3)
  const [preguntaPasoIndex, setPreguntaPasoIndex] = useState<number>(0);
  const [respuestasSeleccionadas, setRespuestasSeleccionadas] = useState<Record<number, number>>({});
  const [preguntasFalladas, setPreguntasFalladas] = useState<number[]>([]);
  const [cuestionarioTerminado, setCuestionarioTerminado] = useState<boolean>(false);
  const [esRespuestaCorrectaFeedback, setEsRespuestaCorrectaFeedback] = useState<boolean | null>(null);
  const [pistaAdaptativaPregunta, setPistaAdaptativaPregunta] = useState<string | null>(null);

  // Audio / Grabación efímera + Visualizador de ondas + Guía Lumi
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [volumeLevel, setVolumeLevel] = useState<number>(0);
  const [waveBands, setWaveBands] = useState<number[]>(Array(16).fill(16));
  const [grabacionResult, setGrabacionResult] = useState<GrabacionResultado | null>(null);
  const [voiceGuideLoading, setVoiceGuideLoading] = useState<boolean>(false);
  const [voiceGuideFeedback, setVoiceGuideFeedback] = useState<VoiceGuideFeedback | null>(null);
  const [voiceAttempts, setVoiceAttempts] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [evaluacionCompletadaLocal, setEvaluacionCompletadaLocal] = useState<EvaluacionLecturaCompleta | null>(null);

  // Semáforo de Energía & 3 Evidencias de la Misión [E1 Voz, E2 Relámpago, E3 Comprensión]
  const [energiaMision, setEnergiaMision] = useState<number>(20);
  const [gradoSemaforoActivo, setGradoSemaforoActivo] = useState<Exclude<GradoSemaforo, null>>('Naranja');
  const [evidenciasMision, setEvidenciasMision] = useState<[GradoSemaforo, GradoSemaforo, GradoSemaforo]>([
    null,
    null,
    null,
  ]);
  const [maxComboAlcanzado, setMaxComboAlcanzado] = useState<number>(0);

  // Fase 2 (Evidencia 2): Relámpago de Palabras con Dificultad Adaptativa
  const [flashRoundIndex, setFlashRoundIndex] = useState<number>(0);
  const [flashVisible, setFlashVisible] = useState<boolean>(true);
  const [flashSpeedMs, setFlashSpeedMs] = useState<number>(850);
  const [flashAciertos, setFlashAciertos] = useState<number>(0);
  const [flashFallos, setFlashFallos] = useState<number>(0);
  const [flashFeedback, setFlashFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [flashPistaAdaptativa, setFlashPistaAdaptativa] = useState<string | null>(null);

  const audioRecorderRef = useRef<GestorGrabacionAudio | null>(null);
  const timerIntervalRef = useRef<any>(null);
  const flashTimerRef = useRef<any>(null);
  const voiceAbortRef = useRef<AbortController | null>(null);
  const flashShownAtRef = useRef<number>(Date.now());
  const questionShownAtRef = useRef<number>(Date.now());
  const reactionTimesMsRef = useRef<number[]>([]);

  // Alias anónimo para Gemini (RGPD-K / COPPA)
  const playerIdentity = useMemo(() => getAnonymousPlayerAlias(currentUser), [currentUser]);

  // Limpieza garantizada de micrófono, timers y peticiones al desmontar
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (audioRecorderRef.current) audioRecorderRef.current.limpiar();
      if (voiceAbortRef.current) voiceAbortRef.current.abort();
    };
  }, []);

  // Sincronizar piloto cuando cambia currentUser o availableStudents
  useEffect(() => {
    if (currentUser) {
      setWorkMode((prev) => {
        const compa = availableStudents.find((s) => s.id !== currentUser.id) || availableStudents[0];
        return {
          ...prev,
          pilotoId: currentUser.id,
          pilotoNombre: `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim(),
          copilotoId:
            prev.copilotoId === currentUser.id && compa ? compa.id : prev.copilotoId || compa?.id,
          copilotoNombre:
            prev.copilotoId === currentUser.id && compa
              ? `${compa.nombre} ${compa.apellidos || ''}`.trim()
              : prev.copilotoNombre || (compa ? `${compa.nombre} ${compa.apellidos || ''}`.trim() : 'Compañero/a'),
        };
      });
    }
  }, [currentUser, availableStudents]);

  // Cronómetro de turno de lectura
  useEffect(() => {
    let interval: any = null;
    if (isTurnTimerActive) {
      interval = setInterval(() => {
        setTurnTimerSecs((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTurnTimerActive]);

  useEffect(() => {
    const targetPupilId = workMode.modo === 'copiloto' ? workMode.pilotoId : currentUser?.id || 'alumno';
    const completadas = safeReadCompletedMissions(targetPupilId, cursoActual);
    setMisionesCompletadas(completadas);
    let f = 1;
    while (completadas.includes(f)) f++;
    const targetIndex = Math.min(Math.max(0, f - 1), Math.max(0, misionesCurso.length - 1));
    setMisionIndex(targetIndex);
  }, [cursoActual, currentUser?.id, workMode.pilotoId, workMode.modo, misionesCurso.length]);

  useEffect(() => {
    setFaseMision('lectura');
    setPreguntaPasoIndex(0);
    setRespuestasSeleccionadas({});
    setPreguntasFalladas([]);
    setCuestionarioTerminado(false);
    setIsRecording(false);
    setElapsedSeconds(0);
    setWaveBands(Array(16).fill(16));
    setGrabacionResult(null);
    setVoiceGuideFeedback(null);
    setVoiceAttempts(0);
    setEsRespuestaCorrectaFeedback(null);
    setPistaAdaptativaPregunta(null);
    setCoevaluacionCompletada(null);
    setScore(100);
    setCombo(0);
    setMaxComboAlcanzado(0);
    setTotalFallos(0);
    setPuntosRestados(0);
    setDetalleFallos([]);
    setEnergiaMision(20);
    setGradoSemaforoActivo('Naranja');
    setEvidenciasMision([null, null, null]);
    setFlashRoundIndex(0);
    setFlashVisible(true);
    setFlashSpeedMs(850);
    setFlashAciertos(0);
    setFlashFallos(0);
    setFlashFeedback(null);
    setFlashPistaAdaptativa(null);
    setEvaluacionCompletadaLocal(null);
    reactionTimesMsRef.current = [];
  }, [misionIndex, cursoActual]);

  // Rondas generadas para la Fase 2 (Evidencia 2: Relámpago de Palabras)
  const flashRounds: FlashRoundItem[] = useMemo(() => {
    const fuenteBase =
      (misionActiva?.palabrasTaquitoscopio && misionActiva.palabrasTaquitoscopio.length >= 4
        ? misionActiva.palabrasTaquitoscopio
        : (misionActiva?.texto || '')
            .split(/\s+/)
            .map((w) => w.replace(/[.,;:¡!¿?«»"]/g, ''))
            .filter((w) => w.length >= 4)) || [];

    const unicas = Array.from(new Set(fuenteBase)).slice(0, 4);
    while (unicas.length < 4) {
      unicas.push(['aventura', 'estrella', 'brillante', 'camino'][unicas.length]);
    }

    const distractPool = ['planeta', 'bosque', 'dragón', 'montaña', 'tesoro', 'brújula', 'cometa', 'relato'];

    return unicas.map((objetivo, idx) => {
      const alt1 = objetivo.length > 3 ? `${objetivo.slice(0, -1)}${objetivo.endsWith('a') ? 'o' : 'a'}` : `${objetivo}s`;
      const alt2 = distractPool[idx % distractPool.length];
      const alt3 = distractPool[(idx + 3) % distractPool.length];
      const opts = Array.from(new Set([objetivo, alt1, alt2, alt3]));
      while (opts.length < 4) opts.push(`reto${opts.length}`);
      // Orden determinista mezclado por índice de ronda
      const rotated = [...opts.slice(idx % 4), ...opts.slice(0, idx % 4)];
      return {
        palabraObjetivo: objetivo,
        opciones: rotated,
      };
    });
  }, [misionActiva]);

  // Mostrar brevemente el destello en Fase 2
  useEffect(() => {
    if (faseMision !== 'relampago' || !modoLecturaActivo) return;
    flashShownAtRef.current = Date.now();
    setFlashVisible(true);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => {
      setFlashVisible(false);
    }, flashSpeedMs);
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, [faseMision, flashRoundIndex, flashSpeedMs, modoLecturaActivo]);

  // Reiniciar cronómetro de latencia al mostrar cada pregunta de Fase 3
  useEffect(() => {
    if (faseMision === 'preguntas' && modoLecturaActivo) {
      questionShownAtRef.current = Date.now();
    }
  }, [faseMision, preguntaPasoIndex, modoLecturaActivo]);

  // Intercambio y Rotación de roles (Pareja, Trío y Cuarteto)
  const handleSwapCopilotRoles = () => {
    if (workMode.modo === 'individual') return;
    const roles = getRolesPorModo(workMode.modo);
    let currentMembers = workMode.miembros || [];

    // Si miembros tiene menos de 2 elementos, construirlo a partir de piloto/copiloto
    if (currentMembers.length < 2) {
      const compa =
        availableStudents.find((s) => s.id !== workMode.pilotoId) || availableStudents[1];
      const copilotoId = workMode.copilotoId || compa?.id || 'alum_2';
      const copilotoNombre =
        workMode.copilotoNombre ||
        (compa ? `${compa.nombre} ${compa.apellidos || ''}`.trim() : 'Sofía Navarro');
      currentMembers = [
        {
          alumnoId: workMode.pilotoId,
          alumnoNombre: workMode.pilotoNombre,
          rolId: roles[0]?.id || 'piloto',
          rolNombre: roles[0]?.nombre || 'Piloto',
          rolIcono: roles[0]?.icono || '🚀',
          rolResponsabilidad: roles[0]?.responsabilidad || 'Lector activo',
          rolColor: roles[0]?.color,
        },
        {
          alumnoId: copilotoId,
          alumnoNombre: copilotoNombre,
          rolId: roles[1]?.id || 'copiloto',
          rolNombre: roles[1]?.nombre || 'Copiloto',
          rolIcono: roles[1]?.icono || '🎧',
          rolResponsabilidad: roles[1]?.responsabilidad || 'Escucha activa',
          rolColor: roles[1]?.color,
        },
      ];
    }

    // Rotar cíclicamente los alumnos: el alumno en posición 0 pasa al final,
    // y el alumno en posición 1 pasa al frente como nuevo piloto
    const shiftedStudents = [...currentMembers.slice(1), currentMembers[0]];
    const rotatedMembers: MiembroEquipo[] = shiftedStudents.map((m, idx) => {
      const targetRole = roles[idx % roles.length] || roles[0];
      return {
        ...m,
        rolId: targetRole.id,
        rolNombre: targetRole.nombre,
        rolIcono: targetRole.icono,
        rolResponsabilidad: targetRole.responsabilidad,
        rolColor: targetRole.color,
      };
    });

    const nuevoPiloto = rotatedMembers[0];
    const nuevoCopiloto = rotatedMembers[1] || rotatedMembers.find((m) => m.rolId !== 'piloto');

    gameAudio.playPop();
    setWorkMode((prev) => ({
      ...prev,
      pilotoId: nuevoPiloto.alumnoId,
      pilotoNombre: nuevoPiloto.alumnoNombre,
      copilotoId: nuevoCopiloto?.alumnoId,
      copilotoNombre: nuevoCopiloto?.alumnoNombre,
      miembros: rotatedMembers,
    }));

    setTurnTimerSecs(0);
    setIsTurnTimerActive(false);
    setCoevaluacionCompletada(null);
  };

  // Función para arrancar una misión con rotación automática de roles (Requirement B)
  const iniciarMisionConRotacion = (misionTarget: MisionProgreso, targetIdx: number) => {
    // Lanzar a pantalla completa
    try {
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen().catch(() => {});
      }
    } catch {}

    gameAudio.playPop();
    setMisionIndex(targetIdx);
    setConsensoEquipoAprobado(false);

    if (workMode.modo !== 'individual') {
      const roles = getRolesPorModo(workMode.modo);
      const currentMembers = (workMode.miembros && workMode.miembros.length > 0)
        ? workMode.miembros
        : [
            {
              alumnoId: workMode.pilotoId,
              alumnoNombre: workMode.pilotoNombre,
              rolId: roles[0]?.id || 'piloto',
              rolNombre: roles[0]?.nombre || 'Piloto',
              rolIcono: roles[0]?.icono || '🚀',
              rolResponsabilidad: roles[0]?.responsabilidad || '',
            },
            ...(workMode.copilotoId ? [{
              alumnoId: workMode.copilotoId,
              alumnoNombre: workMode.copilotoNombre || 'Copiloto',
              rolId: roles[1]?.id || 'copiloto',
              rolNombre: roles[1]?.nombre || 'Copiloto',
              rolIcono: roles[1]?.icono || '🎧',
              rolResponsabilidad: roles[1]?.responsabilidad || '',
            }] : []),
          ];

      const total = currentMembers.length;
      // Rotación circular en función del nivel de la misión (1-45)
      const offset = (misionTarget.nivel - 1) % total;
      const miembrosRotados: MiembroEquipo[] = currentMembers.map((m, idx) => {
        const roleIndex = (idx + offset) % total;
        const targetRole = roles[roleIndex] || roles[0];
        return {
          ...m,
          rolId: targetRole.id,
          rolNombre: targetRole.nombre,
          rolIcono: targetRole.icono,
          rolResponsabilidad: targetRole.responsabilidad,
          rolColor: targetRole.color,
        };
      });

      const nuevoPiloto = miembrosRotados.find((m) => m.rolId === 'piloto') || miembrosRotados[0];
      const nuevoCopiloto = miembrosRotados.find((m) => m.rolId !== 'piloto');

      setWorkMode((prev) => ({
        ...prev,
        pilotoId: nuevoPiloto.alumnoId,
        pilotoNombre: nuevoPiloto.alumnoNombre,
        copilotoId: nuevoCopiloto?.alumnoId,
        copilotoNombre: nuevoCopiloto?.alumnoNombre,
        miembros: miembrosRotados,
      }));

      setTransitionMisionInfo({
        nivel: misionTarget.nivel,
        titulo: misionTarget.titulo,
        miembros: miembrosRotados,
      });

      setShowRoleTransitionModal(true);
      gameAudio.playFanfare();
      lanzarConfeti();
    } else {
      setModoLecturaActivo(true);
    }
  };

  const actualizarEnergiaYSemaforo = (delta: number, gradoSugerido?: Exclude<GradoSemaforo, null>) => {
    setEnergiaMision((prev) => {
      const next = Math.max(10, Math.min(100, prev + delta));
      const nextGrado: Exclude<GradoSemaforo, null> =
        gradoSugerido ||
        (next >= 82 ? 'Verde' : next >= 58 ? 'Amarillo' : next >= 32 ? 'Naranja' : 'Rojo');
      setGradoSemaforoActivo(nextGrado);
      if (next >= 82 && prev < 82) gameAudio.playLevelUp();
      return next;
    });
  };

  const handleStartRecording = async () => {
    try {
      setErrorMessage(null);
      setVoiceGuideFeedback(null);
      gameAudio.playMicStart();
      audioRecorderRef.current = new GestorGrabacionAudio();
      await audioRecorderRef.current.iniciar(
        (vol) => setVolumeLevel(vol),
        (bands) => setWaveBands(bands)
      );
      setIsRecording(true);
      setIsTurnTimerActive(true);
      setElapsedSeconds(0);
      timerIntervalRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      setErrorMessage('Por favor, permite el acceso al micrófono en tu navegador para grabar.');
    }
  };

  // Procesa el audio efímeramente en memoria con el personaje guía Lumi (RGPD-K: sin guardar audio ni enviar PII)
  const consultarGuiaVozLumi = async (resultado: GrabacionResultado) => {
    if (voiceAbortRef.current) voiceAbortRef.current.abort();
    const controller = new AbortController();
    voiceAbortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 11000);

    setVoiceGuideLoading(true);
    const nextAttempt = voiceAttempts + 1;
    setVoiceAttempts(nextAttempt);

    try {
      const response = await fetch('/api/voice-guide-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          expectedText: misionActiva.texto,
          audioBase64: resultado.audioBase64,
          audioMimeType: resultado.audioMimeType,
          transcript: resultado.transcript || '',
          playerAlias: playerIdentity.alias,
          grade: cursoActual,
          durationSeconds: resultado.duracionSegundos,
          attemptNumber: nextAttempt,
          currentStreak: combo,
        }),
      });

      if (!response.ok) throw new Error('Voice guide unavailable');
      const data = await response.json();
      const guide: VoiceGuideFeedback | undefined = data?.guide;
      if (guide) {
        setVoiceGuideFeedback(guide);
        const ev1: Exclude<GradoSemaforo, null> = guide.estadoSemaforo || 'Amarillo';
        setEvidenciasMision((prev) => [ev1, prev[1], prev[2]]);
        if (ev1 === 'Verde' || ev1 === 'Amarillo') {
          setCombo((c) => {
            const nextC = c + 1;
            setMaxComboAlcanzado((m) => Math.max(m, nextC));
            gameAudio.playCombo(nextC);
            return nextC;
          });
          setScore((s) => s + 60);
          actualizarEnergiaYSemaforo(guide.energiaDelta || 30, ev1);
        } else {
          setCombo(0);
          actualizarEnergiaYSemaforo(12, ev1);
        }
      }
    } catch {
      // Fallback instantáneo si hay latencia o sin red
      const fallbackEv1: Exclude<GradoSemaforo, null> =
        resultado.duracionSegundos >= 3 ? 'Amarillo' : 'Rojo';
      setEvidenciasMision((prev) => [fallbackEv1, prev[1], prev[2]]);
      setVoiceGuideFeedback({
        personaje: 'Lumi, el Búho Lector 🦉',
        estadoSemaforo: fallbackEv1,
        precisionEstimada: fallbackEv1 === 'Amarillo' ? 80 : 45,
        mensajeGuia:
          fallbackEv1 === 'Rojo'
            ? `¡Buen arranque, ${playerIdentity.alias}! Lee despacito la pista de Lumi y vuelve a intentarlo cuando quieras.`
            : `¡Genial, ${playerIdentity.alias}! Tu lectura tiene muy buen ritmo. ¡Ya tienes la Evidencia 1 cargada!`,
        palabrasBrillantes: palabrasDelTexto.slice(0, 3),
        necesitaRefuerzo: fallbackEv1 === 'Rojo',
        pistaAdaptativa: 'Fíjate en las pausas de las comas y pronuncia con claridad cada final de palabra.',
        palabraRetoRefuerzo: misionActiva.palabrasTaquitoscopio?.[0] || palabrasDelTexto[0] || 'aventura',
        energiaDelta: fallbackEv1 === 'Rojo' ? 12 : 28,
      });
      actualizarEnergiaYSemaforo(fallbackEv1 === 'Rojo' ? 12 : 28, fallbackEv1);
    } finally {
      clearTimeout(timeoutId);
      setVoiceGuideLoading(false);
      // Descartar referencia binaria de audio en memoria (privacidad efímera)
      setGrabacionResult((prev) =>
        prev ? { ...prev, audioBase64: '', audioBlob: new Blob([], { type: 'audio/wav' }) } : null
      );
    }
  };

  const handleStopRecording = async () => {
    if (!audioRecorderRef.current || !isRecording) return;
    try {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      gameAudio.playMicStop();
      const resultado = await audioRecorderRef.current.detener();
      setGrabacionResult(resultado);
      setIsRecording(false);
      setIsTurnTimerActive(false);
      setWaveBands(Array(16).fill(16));
      gameAudio.playSuccess();
      void consultarGuiaVozLumi(resultado);
    } catch {
      setIsRecording(false);
      setIsTurnTimerActive(false);
      setWaveBands(Array(16).fill(16));
    }
  };

  // Fase 2 (Evidencia 2): Responder al destello relámpago con dificultad adaptativa
  const handleSelectFlashOption = (selectedWord: string) => {
    const round = flashRounds[flashRoundIndex];
    if (!round) return;
    const rt = Date.now() - flashShownAtRef.current;
    if (rt > 0 && rt <= 120000) {
      reactionTimesMsRef.current = [...reactionTimesMsRef.current, rt];
    }
    const isCorrect = selectedWord.toLowerCase() === round.palabraObjetivo.toLowerCase();

    if (isCorrect) {
      const nextCombo = combo + 1;
      const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 2));
      const bonus = 30 * multiplier;
      setCombo(nextCombo);
      setMaxComboAlcanzado((m) => Math.max(m, nextCombo));
      setScore((s) => s + bonus);
      setFlashAciertos((a) => a + 1);
      setFlashPistaAdaptativa(null);
      setFlashFeedback({
        ok: true,
        msg: `¡Ojo de lince! +${bonus} pts (Combo x${multiplier})`,
      });
      gameAudio.playCombo(nextCombo);
      actualizarEnergiaYSemaforo(15);

      setTimeout(() => {
        setFlashFeedback(null);
        if (flashRoundIndex < flashRounds.length - 1) {
          setFlashRoundIndex((i) => i + 1);
        } else {
          // Calcular Evidencia 2
          const totalRondas = flashRounds.length;
          const pct = Math.round(((flashAciertos + 1) / Math.max(1, totalRondas + flashFallos)) * 100);
          const ev2 = porcentajeToGradoSemaforo(pct);
          setEvidenciasMision((prev) => [prev[0] || 'Amarillo', ev2, prev[2]]);
          gameAudio.playLevelUp();
          setFaseMision('preguntas');
        }
      }, 650);
    } else {
      // Dificultad adaptativa ante fallo (Rojo): ralentizar flash y dar pista silábica
      gameAudio.playError();
      setCombo(0);
      setFlashFallos((f) => f + 1);
      setTotalFallos((f) => f + 1);
      setFlashSpeedMs((ms) => Math.min(1600, ms + 300));
      setFlashVisible(true);
      const pistaSilaba = `${round.palabraObjetivo.slice(0, 2).toUpperCase()}${'·'.repeat(
        Math.max(2, round.palabraObjetivo.length - 2)
      )} (${round.palabraObjetivo.length} letras)`;
      setFlashPistaAdaptativa(
        `Pista adaptativa de Lumi: observa la palabra con calma (${pistaSilaba}) y vuelve a tocar la correcta.`
      );
      setFlashFeedback({
        ok: false,
        msg: '¡Sin problema! Lumi ha bajado la velocidad para que la veas mejor.',
      });
      actualizarEnergiaYSemaforo(-5, 'Naranja');
    }
  };

  // Extraer pista relevante del cuento si el niño falla una pregunta (Dificultad Adaptativa Fase 3)
  const obtenerPistaDelTexto = (enunciado: string): string => {
    const keywords = enunciado
      .toLowerCase()
      .replace(/[¿?¡!.,;:]/g, '')
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    const oraciones = (misionActiva?.texto || '').split(/(?<=[.!?])\s+/).filter(Boolean);
    const match = oraciones.find((or) =>
      keywords.some((kw) => or.toLowerCase().includes(kw))
    );
    return match || oraciones[0] || misionActiva.texto.slice(0, 140);
  };

  const handleSelectOpcion = (opcionIndex: number) => {
    if (respuestasSeleccionadas[preguntaPasoIndex] === undefined) {
      const rt = Date.now() - questionShownAtRef.current;
      if (rt > 0 && rt <= 120000) {
        reactionTimesMsRef.current = [...reactionTimesMsRef.current, rt];
      }
    }
    setRespuestasSeleccionadas((prev) => ({
      ...prev,
      [preguntaPasoIndex]: opcionIndex,
    }));
    const preguntaActual = misionActiva.preguntas[preguntaPasoIndex];
    if (preguntaActual) {
      const acertado = opcionIndex === preguntaActual.opcion_correcta_index;
      setEsRespuestaCorrectaFeedback(acertado);
      const yaHabiaFallado = preguntasFalladas.includes(preguntaPasoIndex);

      if (acertado) {
        setPistaAdaptativaPregunta(null);
        if (!yaHabiaFallado) {
          const nextCombo = combo + 1;
          const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 2));
          const gain = 50 * multiplier;
          setCombo(nextCombo);
          setMaxComboAlcanzado((m) => Math.max(m, nextCombo));
          setScore((s) => s + gain);
          gameAudio.playCombo(nextCombo);
          actualizarEnergiaYSemaforo(12);
        } else {
          gameAudio.playSuccess();
          setScore((s) => s + 20);
          actualizarEnergiaYSemaforo(8);
        }
      } else {
        // Fallo detectado: activar pista guiada adaptativa para evitar frustración
        gameAudio.playError();
        setCombo(0);
        setPistaAdaptativaPregunta(obtenerPistaDelTexto(preguntaActual.enunciado));
        actualizarEnergiaYSemaforo(-6, 'Naranja');

        if (!yaHabiaFallado) {
          setPreguntasFalladas((prev) => [...prev, preguntaPasoIndex]);
          setScore((s) => Math.max(0, s - 15));
          setTotalFallos((f) => f + 1);
          setPuntosRestados((p) => p + 15);

          const textoOpcionDada = preguntaActual.opciones[opcionIndex] || `Opción ${opcionIndex + 1}`;
          const textoOpcionCorrecta = preguntaActual.opciones[preguntaActual.opcion_correcta_index] || '';

          setDetalleFallos((prev) => [
            ...prev,
            {
              tipo: 'comprension_pregunta',
              enunciado: preguntaActual.enunciado,
              respuestaDada: textoOpcionDada,
              respuestaCorrecta: textoOpcionCorrecta,
              penalizacion: 15,
              timestamp: new Date().toISOString(),
            },
          ]);
        }
      }
    }
  };

  const handleSiguientePregunta = () => {
    setEsRespuestaCorrectaFeedback(null);
    setPistaAdaptativaPregunta(null);
    if (preguntaPasoIndex < (misionActiva?.preguntas?.length || 6) - 1) {
      gameAudio.playPop();
      setPreguntaPasoIndex((prev) => prev + 1);
    } else {
      // Fin del cuestionario: calcular Evidencia 3 y celebrar
      const totalQ = misionActiva?.preguntas?.length || 6;
      const aciertosLimpios = (misionActiva?.preguntas || []).filter(
        (p, idx) => respuestasSeleccionadas[idx] === p.opcion_correcta_index && !preguntasFalladas.includes(idx)
      ).length;
      const pctComp = Math.round((aciertosLimpios / Math.max(1, totalQ)) * 100);
      const ev3 = porcentajeToGradoSemaforo(pctComp);
      setEvidenciasMision((prev) => [
        prev[0] || (grabacionResult ? 'Verde' : 'Amarillo'),
        prev[1] || 'Amarillo',
        ev3,
      ]);
      actualizarEnergiaYSemaforo(25, ev3 === 'Verde' || aciertosLimpios >= 4 ? 'Verde' : ev3);
      setCuestionarioTerminado(true);
      gameAudio.playFanfare();
      lanzarConfeti();
    }
  };

  // Co-evaluación del Copiloto al Piloto
  const handleConfirmCoEvaluation = async (
    medalla: TipoMedallaCopiloto,
    palabrasAliento: string,
    logrosConquistados: string[],
    retosMejora: string[]
  ) => {
    setCoevaluacionCompletada({
      medalla,
      palabrasAliento,
      logros: logrosConquistados,
      retos: retosMejora,
    });
    setShowCoEvalModal(false);
    gameAudio.playFanfare();
    lanzarConfeti();

    // Guardar sesión colaborativa en el backend
    try {
      const duracionReal = elapsedSeconds || turnTimerSecs || 45;
      await fetch('/api/copilot-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pilotoId: workMode.pilotoId,
          pilotoNombre: workMode.pilotoNombre,
          copilotoId: workMode.copilotoId,
          copilotoNombre: workMode.copilotoNombre,
          curso: cursoActual,
          actividadTitulo: `Misión ${misionActiva.nivel}: ${misionActiva.titulo}`,
          duracionSegundos: duracionReal,
          tiempoLecturaPilotoSegundos: duracionReal,
          tiempoEscuchaCopilotoSegundos: duracionReal,
          puntosCooperacionOtorgados: 50,
          medallaOtorgada: medalla,
          palabrasAliento,
          logrosConquistados,
          retosMejora,
        }),
      });

      // Registrar puntos de cooperación para el copiloto en su historial de avances
      await fetch('/api/progress', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          alumnoId: workMode.copilotoId,
          alumnoNombre: workMode.copilotoNombre,
          curso: cursoActual,
          tipoSesion: 'evaluacion_oral',
          tituloActividad: `Co-piloto: Misión ${misionActiva.nivel}: ${misionActiva.titulo}`,
          modoTrabajo: 'copiloto',
          rolEnSesion: 'copiloto',
          copilotoNombre: workMode.pilotoNombre,
          tiempoEscuchaActivaSegundos: duracionReal,
          puntosCooperacionGanados: 50,
          medallaOtorgada: medalla,
          calificacionLomloe: 'Verde',
          observaciones: `Escucha activa y co-evaluación a ${workMode.pilotoNombre}. Medalla: ${medalla}.`,
        }),
      });
    } catch (e) {
      console.warn('Error guardando co-evaluación:', e);
    }
  };

  const handleAnalyzeReading = async (desdeCuestionario: boolean = true) => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    const duracionFinal =
      elapsedSeconds > 0
        ? elapsedSeconds
        : Math.round((misionActiva?.texto?.split(' ').length || 60) * 0.85);

    let aciertos = 0;
    let litAcertadas = 0, litTotales = 0;
    let infAcertadas = 0, infTotales = 0;
    let globAcertadas = 0, globTotales = 0;
    (misionActiva?.preguntas || []).forEach((p, idx) => {
      const esCorrecta = respuestasSeleccionadas[idx] === p.opcion_correcta_index;
      const fueFallada = preguntasFalladas.includes(idx);
      const limpio = esCorrecta && !fueFallada;
      if (limpio) aciertos++;
      if (p.tipo === 'literal') {
        litTotales++;
        if (limpio) litAcertadas++;
      } else if (p.tipo === 'inferencial') {
        infTotales++;
        if (limpio) infAcertadas++;
      } else {
        globTotales++;
        if (limpio) globAcertadas++;
      }
    });
    const desgloseComprension = {
      literalesAcertadas: litAcertadas,
      literalesTotales: litTotales,
      inferencialesAcertadas: infAcertadas,
      inferencialesTotales: infTotales,
      globalesAcertadas: globAcertadas,
      globalesTotales: globTotales,
    };
    const preguntasCorregidas = (misionActiva?.preguntas || []).filter(
      (p, idx) => respuestasSeleccionadas[idx] === p.opcion_correcta_index && preguntasFalladas.includes(idx)
    ).length;

    // En modo copiloto o docente, el alumno evaluado como lector activo es el piloto
    const alumnoNombre =
      workMode.pilotoNombre ||
      (isAlumno
        ? `${currentUser?.nombre} ${currentUser?.apellidos || ''}`.trim()
        : 'Lucas Mateo');
    const alumnoCurso = isAlumno ? currentUser?.curso || cursoActual : cursoActual;
    const alumnoEdad = cursoActual.startsWith('1') ? 6 : 7;

    // Transcripción observada construida a partir de incidencias marcadas o Web Speech Recognition
    let transcripcionParaEnviar = grabacionResult?.transcript || '';
    if (Object.keys(palabrasMarcadas).length > 0) {
      transcripcionParaEnviar = palabrasDelTexto
        .map((p, idx) => {
          const marca = palabrasMarcadas[idx];
          if (marca === 'omision') return '';
          if (marca === 'sustitucion') return `${p}_mod`;
          if (marca === 'vacilacion') return `${p}...`;
          return p;
        })
        .filter(Boolean)
        .join(' ');
    }

    try {
      const payload: any = {
        expectedText: misionActiva.texto,
        pupilName: alumnoNombre,
        studentName: alumnoNombre,
        pupilAge: alumnoEdad,
        studentAge: alumnoEdad,
        grade: alumnoCurso,
        studentGrade: alumnoCurso,
        question: '¿Qué ocurre en la historia?',
        comprehensionQuestion: '¿Qué ocurre en la historia?',
        studentAnswer: desdeCuestionario
          ? `Respuestas acertadas: ${aciertos} de ${misionActiva.preguntas.length}${
              preguntasCorregidas > 0 ? ` (${preguntasCorregidas} corregida${preguntasCorregidas > 1 ? 's' : ''} tras fallo previo)` : ''
            }.${workMode.modo === 'copiloto' ? ` Leído en modo Co-piloto junto a ${workMode.copilotoNombre}.` : ''}`
          : 'Lectura en voz alta analizada directamente con baremos oficiales de velocidad, prosodia y precisión fonológica.',
        readingDurationSeconds: duracionFinal,
        transcript: transcripcionParaEnviar,
        simulatedTranscript: transcripcionParaEnviar,
      };

      if (grabacionResult?.audioBase64) {
        payload.audioBase64 = grabacionResult.audioBase64;
        payload.audioMimeType = grabacionResult.audioMimeType;
      }

      const response = await fetch('/api/analyze-reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let evaluacionFinal: EvaluacionLecturaCompleta;
      if (response.ok) {
        const data = await response.json();
        evaluacionFinal = data.assessment;
      } else {
        throw new Error('Fallback local');
      }

      const gradoLomloeFinal = (evaluacionFinal.evaluacion_curricular || evaluacionFinal.evaluacion_lomloe)?.grado_adquisicion || 'Verde';
      const fallosTotales = totalFallos + (evaluacionFinal?.deteccion_errores?.conteo?.omisiones || 0) + (evaluacionFinal?.deteccion_errores?.conteo?.sustituciones || 0);

      // Determinamos los integrantes del equipo
      const miembrosEquipo: MiembroEquipo[] =
        workMode.modo !== 'individual' && workMode.miembros && workMode.miembros.length > 0
          ? workMode.miembros
          : [
              {
                alumnoId: workMode.pilotoId,
                alumnoNombre: workMode.pilotoNombre,
                rolId: 'piloto',
                rolNombre: 'Piloto',
                rolIcono: '🚀',
                rolResponsabilidad: 'Alumno en sesión.',
              },
              ...(workMode.copilotoId
                ? [
                    {
                      alumnoId: workMode.copilotoId,
                      alumnoNombre: workMode.copilotoNombre || 'Copiloto',
                      rolId: 'copiloto',
                      rolNombre: 'Copiloto',
                      rolIcono: '🎧',
                      rolResponsabilidad: 'Escucha activa y co-evaluación.',
                    },
                  ]
                : []),
            ];

      // Registrar las 3 evidencias de la misión en el cuaderno docente
      const ev1Final: Exclude<GradoSemaforo, null> =
        evidenciasMision[0] || (voiceGuideFeedback?.estadoSemaforo) || gradoLomloeFinal;
      const ev2Final: Exclude<GradoSemaforo, null> =
        evidenciasMision[1] || porcentajeToGradoSemaforo(Math.round((flashAciertos / Math.max(1, flashRounds.length)) * 100));
      const ev3Final: Exclude<GradoSemaforo, null> =
        evidenciasMision[2] || porcentajeToGradoSemaforo(Math.round((aciertos / Math.max(1, misionActiva.preguntas.length)) * 100));
      const tresEvidencias: [GradoSemaforo, GradoSemaforo, GradoSemaforo] = [ev1Final, ev2Final, ev3Final];
      setEvidenciasMision(tresEvidencias);
      if (onRegistrarTresEvidencias) {
        onRegistrarTresEvidencias(alumnoNombre, tresEvidencias);
      }

      // Registrar la misión superada con validación de integridad
      miembrosEquipo.forEach((m) => {
        const actuales = safeReadCompletedMissions(m.alumnoId, cursoActual);
        safeSaveCompletedMissions(m.alumnoId, cursoActual, [...actuales, misionActiva.nivel]);
      });

      setMisionesCompletadas((prev) =>
        prev.includes(misionActiva.nivel) ? prev : [...prev, misionActiva.nivel].sort((a, b) => a - b)
      );

      // Registrar sesión de cada miembro en backend
      try {
        const nombresEquipo = miembrosEquipo.map((m) => m.alumnoNombre);
        const puntosCoop =
          workMode.modo === 'cuarteto' ? 100 : workMode.modo === 'trio' ? 75 : workMode.modo === 'copiloto' ? 50 : 0;

        for (const m of miembrosEquipo) {
          const esLectorActivo = m.rolId === 'piloto' || m.rolId === 'locutor';
          await fetch('/api/progress', {
            method: 'POST',
            headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              alumnoId: m.alumnoId,
              alumnoNombre: m.alumnoNombre,
              curso: alumnoCurso,
              tipoSesion: 'evaluacion_oral',
              tituloActividad: `Misión ${misionActiva.nivel}: ${misionActiva.titulo}`,
              actividadId: misionActiva.id,
              pcpm: evaluacionFinal.velocidad_y_fluidez.pcpm,
              ppm: evaluacionFinal.velocidad_y_fluidez.ppm,
              precisionLectura: Math.round(
                ((evaluacionFinal.velocidad_y_fluidez.total_palabras_texto -
                  (evaluacionFinal.velocidad_y_fluidez.total_errores || 0)) /
                  (evaluacionFinal.velocidad_y_fluidez.total_palabras_texto || 1)) *
                  100
              ),
              puntuacionComprension: desdeCuestionario
                ? Math.round((aciertos / (misionActiva.preguntas.length || 1)) * 100)
                : evaluacionFinal.comprension_y_alertas.puntuacion_comprension * 10,
              preguntasAcertadas: aciertos,
              preguntasTotales: misionActiva.preguntas.length,
              desgloseComprension,
              tiemposReaccionMs: reactionTimesMsRef.current,
              preguntasCorregidas,
              totalFallos: fallosTotales,
              puntosRestadosPorFallos: puntosRestados,
              scoreFinal: score,
              detalleFallos: detalleFallos,
              tiempoEntrenadoSegundos: duracionFinal,
              tiempoLecturaActivaSegundos: esLectorActivo ? duracionFinal : 0,
              tiempoEscuchaActivaSegundos: !esLectorActivo ? duracionFinal : 0,
              modoTrabajo: workMode.modo,
              rolEnSesion: m.rolId,
              rolCooperativoNombre: m.rolNombre,
              miembrosEquipoNombres: nombresEquipo,
              puntosCooperacionGanados: puntosCoop,
              calificacionLomloe: gradoLomloeFinal,
              calificacionCurricular: gradoLomloeFinal,
              competenciaClaveSemaforo: 'Verde',
              consensoValidado: true,
              observaciones:
                workMode.modo !== 'individual'
                  ? `Misión cooperativa (${workMode.modo}). Rol: ${m.rolNombre} (${m.rolIcono}). 3 Evidencias: ${tresEvidencias.join('/')}.`
                  : `${evaluacionFinal.resumen_pedagogico}. 3 Evidencias: ${tresEvidencias.join('/')}.`,
            }),
          });
        }

        if (workMode.modo !== 'individual') {
          await fetch('/api/cooperative-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              modo: workMode.modo,
              curso: alumnoCurso,
              actividadTitulo: `Misión ${misionActiva.nivel}: ${misionActiva.titulo}`,
              misionNivel: misionActiva.nivel,
              duracionSegundos: duracionFinal,
              miembros: miembrosEquipo,
              calificacionSemaforo: gradoLomloeFinal,
              consensoValidado: true,
              puntosCooperacionOtorgados: puntosCoop,
              medallaOtorgada: 'medalla_cooperacion',
              evaluacionCompetenciasClave: {
                calificacionSemaforo: gradoLomloeFinal,
                cpsaaPuntuacion: 5,
                cclPuntuacion: 5,
                respetoTurnos: 5,
                dialogoConsenso: 5,
                resolucionColaborativa: 5,
                observaciones: `Equipo ${workMode.modo} (${miembrosEquipo.length} alumnos). Consenso y debate activo con roles Kagan / Aronson.`,
                fecha: new Date().toISOString().split('T')[0],
              },
            }),
          });
        }
      } catch (e) {
        console.warn('Error guardando progreso grupal:', e);
      }

      setEvaluacionCompletadaLocal(evaluacionFinal);
      if (isAlumno) {
        setFaseMision('victoria');
        gameAudio.playFanfare();
        lanzarConfeti();
      } else {
        onAssessmentCompleted(evaluacionFinal, {
          nombre: alumnoNombre,
          curso: alumnoCurso,
          edad: alumnoEdad,
          textoTitulo: misionActiva.titulo,
        });
      }
    } catch {
      const localAssessment = generarEvaluacionRespaldo(
        misionActiva.texto,
        misionActiva.texto,
        duracionFinal,
        alumnoCurso,
        'Comprensión general',
        `Aciertos en cuestionario: ${aciertos}/6`
      );

      const miembrosEquipo: MiembroEquipo[] =
        workMode.modo !== 'individual' && workMode.miembros && workMode.miembros.length > 0
          ? workMode.miembros
          : [
              {
                alumnoId: workMode.pilotoId,
                alumnoNombre: workMode.pilotoNombre,
                rolId: 'piloto',
                rolNombre: 'Piloto',
                rolIcono: '🚀',
                rolResponsabilidad: 'Alumno en sesión.',
              },
            ];

      const tresEvidenciasFallback: [GradoSemaforo, GradoSemaforo, GradoSemaforo] = [
        evidenciasMision[0] || 'Amarillo',
        evidenciasMision[1] || 'Amarillo',
        evidenciasMision[2] || 'Verde',
      ];
      setEvidenciasMision(tresEvidenciasFallback);
      if (onRegistrarTresEvidencias) {
        onRegistrarTresEvidencias(alumnoNombre, tresEvidenciasFallback);
      }

      miembrosEquipo.forEach((m) => {
        const actuales = safeReadCompletedMissions(m.alumnoId, cursoActual);
        safeSaveCompletedMissions(m.alumnoId, cursoActual, [...actuales, misionActiva.nivel]);
      });

      setMisionesCompletadas((prev) =>
        prev.includes(misionActiva.nivel) ? prev : [...prev, misionActiva.nivel].sort((a, b) => a - b)
      );

      try {
        const nombresEquipo = miembrosEquipo.map((m) => m.alumnoNombre);
        const puntosCoop =
          workMode.modo === 'cuarteto' ? 100 : workMode.modo === 'trio' ? 75 : workMode.modo === 'copiloto' ? 50 : 0;

        for (const m of miembrosEquipo) {
          fetch('/api/progress', {
            method: 'POST',
            headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              alumnoId: m.alumnoId,
              alumnoNombre: m.alumnoNombre,
              curso: alumnoCurso,
              tipoSesion: 'evaluacion_oral',
              tituloActividad: `Misión ${misionActiva.nivel}: ${misionActiva.titulo}`,
              actividadId: misionActiva.id,
              pcpm: localAssessment.velocidad_y_fluidez.pcpm,
              ppm: localAssessment.velocidad_y_fluidez.ppm,
              puntuacionComprension: Math.round((aciertos / (misionActiva.preguntas.length || 1)) * 100),
              preguntasAcertadas: aciertos,
              preguntasTotales: misionActiva.preguntas.length,
              desgloseComprension,
              tiemposReaccionMs: reactionTimesMsRef.current,
              totalFallos: totalFallos,
              puntosRestadosPorFallos: puntosRestados,
              scoreFinal: score,
              detalleFallos: detalleFallos,
              tiempoEntrenadoSegundos: duracionFinal,
              tiempoLecturaActivaSegundos: m.rolId === 'piloto' || m.rolId === 'locutor' ? duracionFinal : 0,
              tiempoEscuchaActivaSegundos: m.rolId !== 'piloto' && m.rolId !== 'locutor' ? duracionFinal : 0,
              modoTrabajo: workMode.modo,
              rolEnSesion: m.rolId,
              rolCooperativoNombre: m.rolNombre,
              miembrosEquipoNombres: nombresEquipo,
              puntosCooperacionGanados: puntosCoop,
              calificacionLomloe: 'Verde',
              calificacionCurricular: 'Verde',
              competenciaClaveSemaforo: 'Verde',
              consensoValidado: true,
            }),
          }).catch(() => {});
        }
      } catch {}

      setEvaluacionCompletadaLocal(localAssessment);
      if (isAlumno) {
        setFaseMision('victoria');
        gameAudio.playFanfare();
        lanzarConfeti();
      } else {
        onAssessmentCompleted(localAssessment, {
          nombre: alumnoNombre,
          curso: alumnoCurso,
          edad: alumnoEdad,
          textoTitulo: misionActiva.titulo,
        });
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Ilustración temática dinámica según el título o icono
  const getIlustracionGrande = (mision: MisionProgreso) => {
    const icon = mision.icono || '📖';
    return (
      <div className="relative inline-flex items-center justify-center">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-amber-200 via-orange-100 to-yellow-200 flex items-center justify-center text-5xl sm:text-6xl shadow-inner animate-pulse">
          {icon}
        </div>
        <div className="absolute -top-1 -right-1 text-2xl animate-bounce">✨</div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* SELECTOR DE MODALIDAD: INDIVIDUAL vs CO-PILOTO (2 ALUMNOS - 1 PANTALLA) */}
      <WorkModeSelector
        currentModeConfig={workMode}
        onModeConfigChange={setWorkMode}
        availableStudents={availableStudents}
        isTurnTimerActive={isTurnTimerActive}
        turnSecondsElapsed={turnTimerSecs}
        onOpenCoEvaluation={
          workMode.modo === 'copiloto' ? () => setShowCoEvalModal(true) : undefined
        }
        onCambioDeTurno={() => {
          setTurnTimerSecs(0);
          setIsTurnTimerActive(false);
          setCoevaluacionCompletada(null);
        }}
      />

      {/* ========================================================================= */}
      {/* VISTA 1: PANEL PROFE (Gestión por Aulas, Desbloqueo, Seguimiento y Medias)*/}
      {/* ========================================================================= */}
      {vistaActiva === 'docente' && !isAlumno ? (
        <div className="space-y-6">
          <TeacherActivityControlPanel
            modulo="evaluador"
            nombreModulo="Evaluador & Misiones"
            cursoActual={cursoActual}
            actividades={actividadesParaPanel}
            currentUser={currentUser || (availableStudents[0] as any)}
            availableClassrooms={availableClassrooms}
            activeAulaId={activeAulaId}
            onAulaChange={(aulaId) => {
              setActiveAulaId(aulaId);
              const cfg = getLocalClassroomConfig(aulaId, 'evaluador');
              setClassroomConfig(cfg);
            }}
            onConfigChange={(newCfg) => setClassroomConfig(newCfg)}
            onClose={() => setVistaActiva('alumno')}
          />

          {/* Tarjeta de Lectura Técnica para Profesor (Lanzar o Previsualizar) */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{misionActiva.icono}</span>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase">Previsualización rápida</span>
                  <h3 className="text-xl font-bold text-slate-900 font-['Fredoka']">
                    Misión {misionActiva.nivel}: {misionActiva.titulo}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={misionActiva?.nivel || 1}
                  onChange={(e) => {
                    const target = parseInt(e.target.value, 10);
                    const idx = misionesCurso.findIndex((m) => m.nivel === target);
                    if (idx !== -1) setMisionIndex(idx);
                  }}
                  className="bg-slate-900 text-white font-bold rounded-xl px-3.5 py-2 text-xs"
                >
                  {misionesCurso.map((m) => (
                    <option key={m.id} value={m.nivel}>
                      Misión {m.nivel}: {m.titulo}
                    </option>
                  ))}
                </select>

                {onIrATaquitoscopio && (
                  <button
                    onClick={() => onIrATaquitoscopio(misionActiva.palabrasTaquitoscopio)}
                    className="bg-indigo-50 text-indigo-700 font-bold px-3 py-1.5 rounded-xl text-xs border border-indigo-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Taquitoscopio ({misionActiva.palabrasTaquitoscopio.length})</span>
                  </button>
                )}
              </div>
            </div>

            <p className="font-['Fredoka'] text-xl leading-relaxed text-slate-800 bg-amber-50/60 p-6 rounded-2xl border border-amber-200">
              {misionActiva.texto}
            </p>

            <div className="flex justify-center py-2">
              <button
                onClick={() => {
                  setVistaActiva('alumno');
                  setModoLecturaActivo(true);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3 rounded-2xl flex items-center gap-2 text-sm shadow-md cursor-pointer"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Lanzar en Pantalla Inmersiva de Alumno</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* VISTA 2: MODO ALUMNO (VIDEOJUEGO TIPO DUOLINGO / KAHOOT INFANTIL)         */
        /* ========================================================================= */
        <div>
          {!modoLecturaActivo ? (
            /* ================================================================ */
            /* A. MAPA DE MISIONES E ISLAS GAMIFICADO (SIN SELECTORES TÉCNICOS) */
            /* ================================================================ */
            <div className="bg-gradient-to-b from-sky-400 via-indigo-500 to-purple-600 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
              {/* Nubes flotantes ilustradas */}
              <div className="absolute top-3 left-6 opacity-25 text-5xl select-none animate-pulse">☁️</div>
              <div className="absolute top-10 right-10 opacity-25 text-6xl select-none animate-pulse">☁️</div>
              <div className="absolute bottom-6 left-1/3 opacity-20 text-5xl select-none">✨</div>

              {/* Cabecera del Mapa */}
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 relative z-10 gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider text-amber-200">
                    <Trophy className="w-4 h-4 text-amber-300" />
                    <span>
                      {workMode.modo === 'cuarteto'
                        ? '¡Misiones en Cuarteto Cooperativo (PDI / Mesa)!'
                        : workMode.modo === 'trio'
                        ? '¡Misiones en Trío Cooperativo!'
                        : workMode.modo === 'copiloto'
                        ? '¡Misiones Cooperativas en Pareja!'
                        : '¡Camino de Aventuras de Lectura!'}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold font-['Fredoka'] tracking-tight mt-1">
                    {workMode.modo !== 'individual' ? (
                      <span className="flex items-center gap-2">
                        <span>
                          {workMode.modo === 'cuarteto'
                            ? `¡Equipo Cuarteto: ${workMode.pilotoNombre} y compañeros!`
                            : workMode.modo === 'trio'
                            ? `¡Trío de ${workMode.pilotoNombre}, ${workMode.copilotoNombre || 'detective'} y equipo!`
                            : `¡Nave de ${workMode.pilotoNombre} y ${workMode.copilotoNombre}!`}
                        </span>
                        <span>🤝🚀</span>
                      </span>
                    ) : currentUser?.nombre ? (
                      `¡Misiones de ${currentUser.nombre}!`
                    ) : (
                      '¡Elige tu Siguiente Reto!'
                    )}{' '}
                    🚀
                  </h2>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {workMode.modo !== 'individual' && (
                    <button
                      type="button"
                      onClick={handleSwapCopilotRoles}
                      className="bg-white/20 hover:bg-white/30 text-white font-extrabold px-3 py-2 rounded-2xl text-xs flex items-center gap-1.5 transition-all shadow-md backdrop-blur-md cursor-pointer"
                      title="Rotación circular de roles (Kagan)"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
                      <span>Rotar Roles</span>
                    </button>
                  )}
                  <div className="bg-amber-400 text-slate-950 font-black px-4 py-2 rounded-2xl text-xs sm:text-sm shadow-lg flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-slate-950" />
                    <span>
                      {misionesCompletadas.length} de {misionesCurso.length} Misiones
                    </span>
                  </div>
                </div>
              </div>

              {/* Banner Explicativo de Equipo Cooperativo para los Alumnos (Roles Kagan / Aronson) */}
              {workMode.modo !== 'individual' && (
                <div className="mb-6 p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-400 text-slate-950 flex items-center justify-center font-black text-xl shadow-md shrink-0">
                      🤝
                    </div>
                    <div>
                      <p className="font-extrabold text-sm text-amber-200 font-['Fredoka']">
                        {workMode.modo === 'cuarteto'
                          ? '¡Misión en Cuarteto Cooperativo (PDI / Mesa)!'
                          : workMode.modo === 'trio'
                          ? '¡Misión en Trío Cooperativo!'
                          : '¡Misión en Equipo de Co-pilotos!'}
                      </p>
                      <p className="text-white/90 text-xs">
                        {workMode.modo === 'cuarteto'
                          ? 'Un solo dispositivo compartido: El Piloto/Locutor lee y opera, el Rastreador investiga en el Cuaderno PDF, el Argumentador deduce y el Moderador gestiona el consenso.'
                          : workMode.modo === 'trio'
                          ? 'Un solo dispositivo: El Piloto opera la pantalla, el Detective usa la ficha impresa en papel y el Portavoz explica y verifica el acuerdo.'
                          : `${workMode.pilotoNombre} lee al micrófono y ${workMode.copilotoNombre} apoya y co-evalúa. ¡Todos ganan puntos de cooperación!`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                    {(workMode.miembros && workMode.miembros.length > 0
                      ? workMode.miembros
                      : [
                          { alumnoNombre: workMode.pilotoNombre, rolIcono: '🚀', rolNombre: 'Piloto' },
                          { alumnoNombre: workMode.copilotoNombre || 'Copiloto', rolIcono: '🎧', rolNombre: 'Copiloto' },
                        ]
                    ).map((m, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-xl bg-white/20 text-white font-black text-[11px] border border-white/30 flex items-center gap-1 shadow-2xs"
                      >
                        <span>{m.rolIcono}</span>
                        <span>{m.rolNombre}:</span>
                        <strong>{m.alumnoNombre}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Barra de Estadísticas y Modo LOMLOE / Aula */}
              <div className="flex items-center gap-2.5 flex-wrap mb-4 z-10 relative">
                <div className="px-3.5 py-1.5 rounded-2xl bg-white/20 backdrop-blur-md text-xs font-black flex items-center gap-1.5 border border-white/20 text-white">
                  <span>🪙</span>
                  <span>{score} Puntos</span>
                </div>
                {totalFallos > 0 && (
                  <div className="px-3.5 py-1.5 rounded-2xl bg-rose-500/90 text-white text-xs font-black flex items-center gap-1.5 border border-rose-300 shadow-sm animate-pulse">
                    <span>❌</span>
                    <span>{totalFallos} {totalFallos === 1 ? 'fallo' : 'fallos'} (-{puntosRestados} pts)</span>
                  </div>
                )}
                <div className="px-3 py-1.5 rounded-2xl bg-black/30 backdrop-blur-md text-xs font-bold text-amber-200 border border-white/10 flex items-center gap-1.5">
                  <span>{classroomConfig.modo === 'manual' ? '🔒' : '⚡'}</span>
                  <span>Modo: {classroomConfig.modo === 'manual' ? 'Asignado por Profe (Manual)' : 'Adaptativo por Retos'}</span>
                </div>
              </div>

              {/* Camino de Islas Gamificado */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 relative z-10">
                {misionesCurso.map((m, idx) => {
                  const estaCompletada = misionesCompletadas.includes(m.nivel);
                  const estaDesbloqueada = isActivityUnlockedForStudent({
                    activityLevel: m.nivel,
                    config: classroomConfig,
                    studentCompletedLevels: misionesCompletadas,
                    fronteraSecuencial,
                    isTeacher: !isAlumno,
                    supervisionOverride: false,
                  });
                  const esActual = m.nivel === fronteraSecuencial && estaDesbloqueada;

                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        if (estaDesbloqueada) {
                          iniciarMisionConRotacion(m, idx);
                        }
                      }}
                      disabled={!estaDesbloqueada}
                      className={`p-4 rounded-3xl border-4 text-left transition-all relative flex flex-col justify-between h-38 select-none ${
                        esActual
                          ? 'bg-amber-300 text-slate-950 border-white shadow-2xl scale-105 ring-4 ring-amber-400 animate-bounce cursor-pointer'
                          : estaCompletada
                          ? 'bg-emerald-500 text-white border-emerald-300 shadow-md hover:scale-102 cursor-pointer'
                          : estaDesbloqueada
                          ? 'bg-indigo-600 text-white border-indigo-400 shadow-md hover:scale-102 cursor-pointer'
                          : 'bg-black/35 text-white/40 border-white/10 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{m.icono}</span>
                        {estaCompletada ? (
                          <span className="bg-white text-emerald-800 text-[11px] font-black px-2 py-0.5 rounded-full shadow-xs">
                            ⭐⭐⭐
                          </span>
                        ) : esActual ? (
                          <span className="bg-slate-900 text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                            ¡Jugar!
                          </span>
                        ) : estaDesbloqueada ? (
                          <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Disponible
                          </span>
                        ) : (
                          <div className="flex items-center gap-1">
                            <Lock className="w-3.5 h-3.5 text-white/50" />
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-wider block opacity-80">
                            Misión {m.nivel}
                          </span>
                          {!estaDesbloqueada && classroomConfig.modo === 'manual' && (
                            <span className="text-[9px] bg-rose-950/60 text-rose-200 px-1 rounded">
                              Profe
                            </span>
                          )}
                        </div>
                        <h4 className="font-extrabold text-xs sm:text-sm font-['Fredoka'] line-clamp-2 leading-tight">
                          {m.titulo}
                        </h4>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ================================================================ */
            /* B. PANTALLA DE MISIÓN RESPONSIVE (SIN SCROLL EXCESIVO)            */
            /* ================================================================ */
            <div className="space-y-3">
              {/* HUD Gamificado: Semáforo de Energía + Racha/Combos + 3 Fases */}
              <EnergyTrafficLightBar
                energyPercent={energiaMision}
                grado={gradoSemaforoActivo}
                combo={combo}
                score={score}
                evidenciasCompletadas={evidenciasMision}
              />

              {faseMision === 'lectura' ? (
                /* FASE 1 (EVIDENCIA 1): RETO DE VOZ CON LUMI Y ONDAS DE SONIDO EFÍMERO */
                <div className="bg-amber-50/95 border-4 border-amber-200 rounded-3xl p-3 sm:p-6 shadow-xl flex flex-col justify-between min-h-[520px] space-y-3">
                  {/* Barra superior */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-200/80 pb-3 gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setModoLecturaActivo(false);
                        }}
                        className="min-h-[44px] bg-white hover:bg-slate-100 text-slate-800 font-extrabold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Mapa</span>
                      </button>
                      <div className="flex items-center gap-1.5 font-['Fredoka'] font-extrabold text-amber-950 text-base sm:text-lg">
                        <span className="text-xl">{misionActiva.icono}</span>
                        <span>Fase 1/3 • Reto de Voz: {misionActiva.titulo}</span>
                      </div>
                    </div>

                    {workMode.modo !== 'individual' && workMode.miembros && workMode.miembros.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {workMode.miembros.map((m, idx) => (
                          <div
                            key={idx}
                            className="font-black px-2.5 py-1 rounded-xl text-[11px] flex items-center gap-1 border bg-white text-slate-900 border-amber-300 shadow-2xs"
                          >
                            <span>{m.rolIcono || m.icono} {m.rolNombre || m.rol}:</span>
                            <strong>{m.alumnoNombre}</strong>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={handleSwapCopilotRoles}
                          className="min-h-[40px] bg-amber-200 hover:bg-amber-300 text-amber-950 font-black px-3 py-1 rounded-xl text-xs flex items-center gap-1 border border-amber-400 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Rotar</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Tarjeta del cuento */}
                  <div className="bg-white rounded-2xl p-4 sm:p-6 border-2 border-amber-200 shadow-inner flex-1 overflow-y-auto flex flex-col items-center justify-start text-center space-y-4">
                    <div className="flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-3 gap-y-1.5 font-['Fredoka'] text-lg sm:text-2xl md:text-3xl leading-relaxed text-slate-900 tracking-wide font-medium max-w-2xl mx-auto select-none">
                      {palabrasDelTexto.map((palabra, pIdx) => {
                        const errorTipo = palabrasMarcadas[pIdx];
                        const esBrillante = voiceGuideFeedback?.palabrasBrillantes?.some(
                          (b) => b.toLowerCase() === palabra.replace(/[.,;:¡!¿?«»"]/g, '').toLowerCase()
                        );
                        return (
                          <span
                            key={pIdx}
                            onClick={() => !isAlumno && handleTogglePalabraError(pIdx)}
                            className={`px-1.5 py-0.5 rounded-lg transition-all ${
                              !isAlumno ? 'cursor-pointer' : ''
                            } ${
                              errorTipo === 'sustitucion'
                                ? 'bg-orange-200 text-orange-950 font-black ring-2 ring-orange-400'
                                : errorTipo === 'omision'
                                ? 'bg-rose-200 text-rose-950 font-black line-through ring-2 ring-rose-400'
                                : errorTipo === 'vacilacion'
                                ? 'bg-amber-200 text-amber-950 font-black ring-2 ring-amber-400 underline'
                                : esBrillante
                                ? 'bg-emerald-100 text-emerald-950 ring-2 ring-emerald-400 font-bold'
                                : !isAlumno
                                ? 'hover:bg-amber-100/70'
                                : ''
                            }`}
                          >
                            {palabra}
                          </span>
                        );
                      })}
                    </div>

                    {/* Visualizador animado de ondas del micrófono en tiempo real */}
                    <VoiceWaveVisualizer
                      isActive={isRecording}
                      bands={waveBands}
                      volumeLevel={volumeLevel}
                      esSimulado={audioRecorderRef.current?.esSimulado}
                      elapsedSeconds={elapsedSeconds}
                    />

                    {/* Respuesta alentadora de Lumi, el Búho Lector + Pista adaptativa si hubo dificultad */}
                    {voiceGuideLoading && (
                      <div className="w-full p-3.5 rounded-2xl bg-indigo-50 border-2 border-indigo-200 text-indigo-900 text-sm font-black flex items-center justify-center gap-2 animate-pulse">
                        <Sparkles className="w-5 h-5 text-indigo-600" />
                        <span>Lumi, el Búho Lector, está escuchando tu lectura...</span>
                      </div>
                    )}

                    {voiceGuideFeedback && !voiceGuideLoading && (
                      <div
                        className={`w-full rounded-2xl p-4 border-2 text-left space-y-2 shadow-sm ${
                          voiceGuideFeedback.necesitaRefuerzo
                            ? 'bg-yellow-50 border-yellow-300 text-slate-900'
                            : 'bg-green-50 border-green-300 text-slate-900'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-black text-sm sm:text-base font-['Fredoka'] text-indigo-950">
                            {voiceGuideFeedback.personaje}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-xl text-xs font-black ${
                              voiceGuideFeedback.estadoSemaforo === 'Verde'
                                ? 'bg-green-700 text-white'
                                : voiceGuideFeedback.estadoSemaforo === 'Amarillo'
                                ? 'bg-green-300 text-slate-950'
                                : 'bg-yellow-400 text-slate-950'
                            }`}
                          >
                            Evidencia 1: {getSemaforoColorNombre(voiceGuideFeedback.estadoSemaforo)} ({voiceGuideFeedback.precisionEstimada}%)
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-800">{voiceGuideFeedback.mensajeGuia}</p>
                        <div className="bg-white/90 rounded-xl p-3 border border-amber-200 flex items-start gap-2 text-xs font-bold text-slate-800">
                          <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <p>{voiceGuideFeedback.pistaAdaptativa}</p>
                            {voiceGuideFeedback.necesitaRefuerzo && (
                              <p className="text-indigo-800 mt-1">
                                Palabra reto para practicar antes de reintentar:{' '}
                                <span className="bg-amber-200 px-2 py-0.5 rounded-lg font-black">
                                  {voiceGuideFeedback.palabraRetoRefuerzo}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Controles grandes >= 44px de Fase 1 */}
                  <div className="pt-2 border-t border-amber-200/80 flex flex-wrap items-center justify-center gap-3">
                    {isRecording ? (
                      <button
                        type="button"
                        onClick={handleStopRecording}
                        className="min-h-[52px] w-full sm:w-auto flex-1 max-w-md py-3 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black text-base flex items-center justify-center gap-2.5 shadow-xl cursor-pointer border-2 border-white"
                      >
                        <Square className="w-5 h-5 fill-white" />
                        <span>TERMINAR DE LEER ({formatTime(elapsedSeconds)})</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStartRecording}
                        className="min-h-[52px] w-full sm:w-auto flex-1 max-w-md py-3 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-black text-base flex items-center justify-center gap-2.5 shadow-xl cursor-pointer border-2 border-white"
                      >
                        <Mic className="w-5 h-5" />
                        <span>
                          {voiceGuideFeedback
                            ? 'REINTENTAR RETO DE VOZ'
                            : 'TOCA Y LEE EN VOZ ALTA'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        if (!evidenciasMision[0]) {
                          setEvidenciasMision((prev) => ['Amarillo', prev[1], prev[2]]);
                        }
                        setFaseMision('relampago');
                      }}
                      className="min-h-[52px] py-3 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm sm:text-base flex items-center gap-2 shadow-lg cursor-pointer"
                    >
                      <Zap className="w-5 h-5 text-amber-300" />
                      <span>Fase 2: Relámpago de Palabras</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>

                  {errorMessage && (
                    <p className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-xl text-center">
                      {errorMessage}
                    </p>
                  )}
                </div>
              ) : faseMision === 'relampago' ? (
                /* FASE 2 (EVIDENCIA 2): RELÁMPAGO DE PALABRAS CON RACHAS Y DIFICULTAD ADAPTATIVA */
                <div className="bg-indigo-950 border-4 border-cyan-400/60 rounded-3xl p-4 sm:p-7 text-white shadow-2xl flex flex-col justify-between min-h-[500px] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setFaseMision('lectura');
                      }}
                      className="min-h-[44px] bg-slate-800 hover:bg-slate-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Volver al Cuento</span>
                    </button>
                    <h3 className="font-['Fredoka'] text-lg sm:text-xl font-black text-cyan-300">
                      ⚡ Fase 2/3 • Relámpago Visual ({flashRoundIndex + 1}/{flashRounds.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setFlashVisible(true);
                        if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
                        flashTimerRef.current = setTimeout(() => setFlashVisible(false), flashSpeedMs + 250);
                      }}
                      className="min-h-[44px] bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                    >
                      👀 Ver destello otra vez ({flashSpeedMs}ms)
                    </button>
                  </div>

                  {/* Zona del destello */}
                  <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-3xl p-6 text-center min-h-[150px] flex flex-col items-center justify-center space-y-2">
                    {flashVisible ? (
                      <>
                        <span className="text-xs font-black uppercase tracking-widest text-cyan-300">
                          ¡Fija la mirada!
                        </span>
                        <p className="font-['Fredoka'] text-4xl sm:text-5xl font-black text-amber-300 tracking-wide">
                          {flashRounds[flashRoundIndex]?.palabraObjetivo}
                        </p>
                      </>
                    ) : (
                      <p className="font-['Fredoka'] text-xl sm:text-2xl font-bold text-slate-200">
                        ¿Qué palabra apareció en el destello? Toca la tarjeta correcta:
                      </p>
                    )}
                  </div>

                  {/* Pista adaptativa automática si hubo fallo */}
                  {flashPistaAdaptativa && (
                    <div className="bg-amber-400/15 border-2 border-amber-300 rounded-2xl p-3.5 text-amber-100 text-sm font-bold flex items-center gap-2.5">
                      <Lightbulb className="w-5 h-5 text-amber-300 shrink-0" />
                      <span>{flashPistaAdaptativa}</span>
                    </div>
                  )}

                  {flashFeedback && (
                    <div
                      className={`p-3 rounded-2xl text-sm font-black text-center border-2 ${
                        flashFeedback.ok
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/20 border-rose-400 text-rose-200'
                      }`}
                    >
                      {flashFeedback.msg}
                    </div>
                  )}

                  {/* Opciones táctiles grandes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(flashRounds[flashRoundIndex]?.opciones || []).map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectFlashOption(opt)}
                        className="min-h-[60px] p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 active:scale-95 border-b-4 border-indigo-900 text-white font-['Fredoka'] font-black text-xl sm:text-2xl shadow-lg cursor-pointer transition-transform"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : faseMision === 'preguntas' ? (
                /* FASE 3 (EVIDENCIA 3): DESAFÍO DE COMPRENSIÓN CON PISTA GUIADA ADAPTATIVA */
                <div className="bg-amber-50/95 border-4 border-amber-200 rounded-3xl p-3 sm:p-6 shadow-xl flex flex-col justify-between min-h-[520px] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-200/80 pb-3 gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setFaseMision('lectura')}
                        className="min-h-[44px] bg-white hover:bg-slate-100 text-slate-800 font-extrabold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 shadow-2xs cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Cuento</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMostrarModalPistaTexto(true)}
                        className="min-h-[44px] bg-amber-300 hover:bg-amber-400 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <span>📖</span>
                        <span>Ver Texto Pista</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-amber-200 text-xs font-black text-amber-950 shadow-2xs">
                      <span>
                        Fase 3/3 • Pregunta {preguntaPasoIndex + 1} de {misionActiva.preguntas.length}
                      </span>
                    </div>
                  </div>

                  {!cuestionarioTerminado ? (
                    <div className="bg-white rounded-2xl p-4 sm:p-6 border-3 border-indigo-200 shadow-md flex-1 flex flex-col justify-between space-y-4">
                      <p className="font-black text-slate-900 text-lg sm:text-2xl font-['Fredoka'] text-center">
                        {misionActiva.preguntas[preguntaPasoIndex]?.enunciado}
                      </p>

                      {/* Pista adaptativa automática cuando el alumno falla (estado Rojo) */}
                      {pistaAdaptativaPregunta && (
                        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs sm:text-sm font-bold text-amber-950">
                          <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-black block text-amber-900">
                              🦉 Pista guiada de Lumi para ayudarte a encontrar la respuesta:
                            </span>
                            <p className="italic text-slate-800 mt-0.5">"{pistaAdaptativaPregunta}"</p>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {misionActiva.preguntas[preguntaPasoIndex]?.opciones.map((opcion, oIdx) => {
                          const colores = [
                            'bg-blue-700 hover:bg-blue-600 border-blue-900',
                            'bg-amber-600 hover:bg-amber-500 border-amber-800',
                            'bg-emerald-700 hover:bg-emerald-600 border-emerald-900',
                            'bg-purple-700 hover:bg-purple-600 border-purple-900',
                          ];
                          const esSeleccionada = respuestasSeleccionadas[preguntaPasoIndex] === oIdx;

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handleSelectOpcion(oIdx)}
                              className={`min-h-[60px] p-4 rounded-2xl text-left text-white font-extrabold text-sm sm:text-base transition-all border-b-4 flex items-center gap-3 cursor-pointer ${
                                colores[oIdx % colores.length]
                              } ${
                                esSeleccionada
                                  ? 'ring-4 ring-slate-950 scale-[1.02] shadow-lg'
                                  : 'opacity-95 hover:opacity-100'
                              }`}
                            >
                              <span className="w-8 h-8 rounded-full bg-white/25 flex items-center justify-center font-black text-sm shrink-0">
                                {['A', 'B', 'C', 'D'][oIdx]}
                              </span>
                              <span className="font-['Fredoka'] leading-snug">{opcion}</span>
                            </button>
                          );
                        })}
                      </div>

                      {esRespuestaCorrectaFeedback !== null && (
                        <div
                          className={`p-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-between border-2 ${
                            esRespuestaCorrectaFeedback
                              ? 'bg-green-50 text-green-950 border-green-400'
                              : 'bg-yellow-50 text-yellow-950 border-yellow-400'
                          }`}
                        >
                          <span>
                            {esRespuestaCorrectaFeedback
                              ? '🎯 ¡Genial! Respuesta correcta, tu Semáforo de Energía sube.'
                              : '🛡️ ¡Casi! Revisa la pista de Lumi arriba y elige otra tarjeta.'}
                          </span>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={handleSiguientePregunta}
                          disabled={respuestasSeleccionadas[preguntaPasoIndex] === undefined}
                          className="min-h-[48px] bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-black px-6 py-2.5 rounded-2xl text-sm shadow-md flex items-center gap-2 cursor-pointer"
                        >
                          <span>
                            {preguntaPasoIndex === misionActiva.preguntas.length - 1
                              ? 'Completar Misión 🎉'
                              : 'Siguiente Pregunta'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-600 text-white rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl flex-1 flex flex-col justify-center">
                      <div className="text-5xl">🎉</div>
                      <h3 className="text-2xl sm:text-3xl font-black font-['Fredoka']">
                        ¡Las 3 Fases de la Misión Completadas!
                      </h3>
                      <p className="text-emerald-100 text-sm max-w-md mx-auto">
                        Has ganado {score} puntos y una racha máxima de {maxComboAlcanzado}. ¡Pulsa abajo para guardar tus estrellas!
                      </p>

                      {workMode.modo !== 'individual' && (
                        <div className="bg-white text-slate-900 rounded-2xl p-3.5 border-2 border-emerald-300 max-w-md mx-auto text-left shadow-lg">
                          <label className="flex items-start gap-3 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={consensoEquipoAprobado}
                              onChange={(e) => setConsensoEquipoAprobado(e.target.checked)}
                              className="w-5 h-5 mt-0.5 rounded text-emerald-600 cursor-pointer accent-emerald-600"
                            />
                            <span className="font-bold text-xs sm:text-sm text-emerald-950">
                              🤝 El equipo ha debatido y aprobado las respuestas juntos.
                            </span>
                          </label>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleAnalyzeReading(true)}
                        disabled={isAnalyzing || (workMode.modo !== 'individual' && !consensoEquipoAprobado)}
                        className="min-h-[54px] w-full max-w-md py-3.5 px-6 rounded-2xl font-black text-base sm:text-lg shadow-xl flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 cursor-pointer mx-auto"
                      >
                        <Sparkles className="w-5 h-5" />
                        <span>
                          {isAnalyzing ? 'Guardando estrellas...' : '¡CONSEGUIR ESTRELLA Y AVANZAR! ⭐'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* PANTALLA DE VICTORIA INFANTIL (SIN TABLAS NI FORMULARIOS DE DOCENTE) */
                <div className="bg-gradient-to-b from-emerald-600 via-teal-600 to-indigo-700 border-4 border-amber-300 rounded-3xl p-6 sm:p-10 text-white text-center shadow-2xl space-y-6">
                  <div className="text-6xl">🏆</div>
                  <div className="space-y-1">
                    <h3 className="text-3xl sm:text-4xl font-black font-['Fredoka'] text-amber-200">
                      ¡Misión {misionActiva.nivel} Conquistada!
                    </h3>
                    <p className="text-sm sm:text-base font-bold text-white/90">
                      ¡Enhorabuena, {playerIdentity.alias}! Has completado las 3 fases del reto lector.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
                    {['Evidencia 1: Voz', 'Evidencia 2: Relámpago', 'Evidencia 3: Comprensión'].map((label, idx) => (
                      <div key={idx} className="bg-white/15 border border-white/25 rounded-2xl p-3">
                        <p className="text-xs font-bold text-amber-200">{label}</p>
                        <p className="text-lg font-black font-['Fredoka'] mt-0.5">
                          {evidenciasMision[idx] || 'Verde'}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setModoLecturaActivo(false);
                      }}
                      title="Volver al Mapa de Misiones"
                      aria-label="Volver al Mapa de Misiones"
                      className="min-h-[50px] px-4 py-3 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer shadow-lg"
                    >
                      <ChevronLeft className="w-5 h-5 stroke-[3]" />
                    </button>
                    {misionIndex < misionesCurso.length - 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx = misionIndex + 1;
                          setMisionIndex(nextIdx);
                          setFaseMision('lectura');
                        }}
                        className="min-h-[50px] px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base cursor-pointer shadow-lg"
                      >
                        🚀 Siguiente Misión
                      </button>
                    )}
                    {!isAlumno && evaluacionCompletadaLocal && (
                      <button
                        type="button"
                        onClick={() =>
                          onAssessmentCompleted(evaluacionCompletadaLocal, {
                            nombre: workMode.pilotoNombre,
                            curso: cursoActual,
                            edad: 7,
                            textoTitulo: misionActiva.titulo,
                          })
                        }
                        className="min-h-[50px] px-5 py-3 rounded-2xl bg-slate-900 text-amber-300 font-black text-sm cursor-pointer"
                      >
                        📊 Ver Informe Clínico Docente
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal Pista: Ver Texto Completo durante el Cuestionario */}
      {mostrarModalPistaTexto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-amber-50 rounded-3xl max-w-lg w-full p-6 border-4 border-amber-300 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-amber-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{misionActiva.icono}</span>
                <h4 className="font-black text-amber-950 text-lg font-['Fredoka']">
                  Texto del Cuento: {misionActiva.titulo}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setMostrarModalPistaTexto(false)}
                className="p-1 rounded-full bg-white text-slate-500 hover:text-slate-800"
              >
                ✕
              </button>
            </div>
            <p className="font-['Fredoka'] text-lg sm:text-xl leading-relaxed text-slate-800 bg-white p-4 rounded-2xl border border-amber-200 max-h-60 overflow-y-auto">
              {misionActiva.texto}
            </p>
            <button
              type="button"
              onClick={() => setMostrarModalPistaTexto(false)}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shadow-xs"
            >
              ¡Entendido, volver a responder!
            </button>
          </div>
        </div>
      )}

      {/* Modal de Co-evaluación Interactiva para el Modo Co-piloto */}
      <CoEvaluationModal
        isOpen={showCoEvalModal}
        onClose={() => setShowCoEvalModal(false)}
        pilotoNombre={workMode.pilotoNombre}
        copilotoNombre={workMode.copilotoNombre || 'Copiloto'}
        onConfirmEvaluation={handleConfirmCoEvaluation}
      />

      {/* Modal para Imprimir Cuadernillo en PDF */}
      <PrintableBookletModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        cursoInicial={cursoActual}
        misionActivaId={misionActiva?.id}
        initialModoCopiloto={workMode.modo !== 'individual'}
      />

      {/* B. Pantalla de Transición: Asignación y Rotación Automática de Roles */}
      {showRoleTransitionModal && transitionMisionInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 border-4 border-amber-300 shadow-2xl space-y-5 animate-in zoom-in-95">
            {/* Cabecera */}
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black uppercase tracking-wider mb-1">
                <span>🔄 Metodología Cooperativa Kagan / Aronson</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black font-['Fredoka'] text-slate-900">
                Rotación de Roles de Equipo
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Misión {transitionMisionInfo.nivel}: <span className="font-bold text-slate-900">{transitionMisionInfo.titulo}</span>
              </p>
            </div>

            {/* Mensaje de rotación contextual */}
            <div className="bg-gradient-to-r from-amber-50 to-indigo-50 border border-amber-200 rounded-2xl p-4 text-center">
              <p className="text-sm font-extrabold text-slate-800 leading-snug font-['Fredoka']">
                {transitionMisionInfo.miembros.map((r, i) => (
                  <span key={i}>
                    {i > 0 && (i === transitionMisionInfo.miembros.length - 1 ? ' y ' : ', ')}
                    <span className="text-indigo-800 underline decoration-indigo-300">{r.alumnoNombre}</span> es{' '}
                    <strong className="text-slate-900">{r.rolNombre || r.rol} {r.rolIcono || r.icono}</strong>
                  </span>
                ))}
                .
              </p>
            </div>

            {/* Tarjetas de Responsabilidad por Rol */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto p-1">
              {transitionMisionInfo.miembros.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between ${
                    idx === 0
                      ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                      : idx === 1
                      ? 'bg-indigo-50/90 border-indigo-300 text-indigo-950'
                      : idx === 2
                      ? 'bg-amber-50/90 border-amber-300 text-amber-950'
                      : 'bg-rose-50/90 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-2xl">{m.rolIcono || m.icono}</span>
                    <div>
                      <h4 className="font-black text-sm font-['Fredoka'] leading-tight">{m.rolNombre || m.rol}</h4>
                      <p className="text-xs font-black opacity-80">{m.alumnoNombre}</p>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed font-semibold opacity-90 mt-1">
                    {m.rolResponsabilidad || m.responsabilidad}
                  </p>
                </div>
              ))}
            </div>

            {/* Aviso de Reducción de Pantallas */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <span className="text-base shrink-0">🌱</span>
              <p className="leading-tight">
                <strong>1 solo dispositivo por equipo:</strong> se potencia la interacción dialógica presencial, el debate con el Cuaderno PDF en papel y la co-responsabilidad activa.
              </p>
            </div>

            {/* Botón de inicio */}
            <button
              type="button"
              onClick={() => {
                gameAudio.playFanfare();
                setShowRoleTransitionModal(false);
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-emerald-600 hover:scale-102 active:scale-95 text-white font-black text-base shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer border-2 border-white"
            >
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>¡EMPEZAR MISIÓN EN EQUIPO! 🚀</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
