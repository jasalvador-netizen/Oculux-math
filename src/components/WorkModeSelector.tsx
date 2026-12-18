import React, { useState } from 'react';
import {
  Users,
  User,
  Clock,
  Award,
  RefreshCw,
  CheckCircle2,
  X,
  Shield,
  Layers,
  Gamepad2,
  EyeOff,
} from 'lucide-react';
import { useConsoleHeader } from '../context/ConsoleHeaderContext';
import {
  ModoTrabajo,
  TipoMedallaCopiloto,
  Usuario,
  MiembroEquipo,
  RolCooperativoDefinicion,
} from '../types/assessment';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { getActiveLocale, type SupportedLocale, useTranslation } from '../i18n';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';

// -------------------------------------------------------------
// Definiciones Oficiales de Roles Cooperativos (Kagan / Aronson)
// -------------------------------------------------------------
export const ROLES_TRIO: RolCooperativoDefinicion[] = [
  {
    id: 'piloto',
    nombre: 'Lector / Traductor',
    subtitulo: 'Enunciado y Control Digital',
    icono: '📖',
    color: '#059669',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
    textColor: 'text-emerald-900',
    responsabilidad: 'Lee el reto matemático, identifica qué pregunta la incógnita y traduce los datos a la ficha de papel sin fiarse de trucos de palabras clave.',
    dispositivo: 'digital',
  },
  {
    id: 'detective',
    nombre: 'Modelizador / Calculista',
    subtitulo: 'Esquema y Cálculo en Papel',
    icono: '📐',
    color: '#d97706',
    bgLight: 'bg-amber-50',
    borderColor: 'border-amber-300',
    textColor: 'text-amber-900',
    responsabilidad: 'Dibuja en la ficha el diagrama de barras o la recta numérica y ejecuta la estrategia de cálculo flexible.',
    dispositivo: 'papel_pdf',
  },
  {
    id: 'portavoz',
    nombre: 'Verificador',
    subtitulo: 'Estimación y Consenso',
    icono: '⚖️',
    color: '#7c3aed',
    bgLight: 'bg-purple-50',
    borderColor: 'border-purple-300',
    textColor: 'text-purple-900',
    responsabilidad: 'Comprueba unidades, descarta datos intrusos, valida que el resultado sea posible y confirma el consenso antes de enviar.',
    dispositivo: 'verbal_consenso',
  },
];

export const ROLES_CUARTETO: RolCooperativoDefinicion[] = [
  {
    id: 'piloto',
    nombre: 'Lector / Traductor',
    subtitulo: 'Comprensión y Control Digital',
    icono: '📖',
    color: '#059669',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
    textColor: 'text-emerald-900',
    responsabilidad: 'Lee el problema o instrucción, separa los datos reales de los intrusos y opera la interfaz digital por consenso.',
    dispositivo: 'digital',
  },
  {
    id: 'rastreador',
    nombre: 'Modelizador',
    subtitulo: 'Esquema Visual en Ficha de Papel',
    icono: '📐',
    color: '#2563eb',
    bgLight: 'bg-blue-50',
    borderColor: 'border-blue-300',
    textColor: 'text-blue-900',
    responsabilidad: 'Dibuja en la ficha impresa el modelo pictórico CPA (diagrama de barras, marcos del 10 o recta numérica vacía).',
    dispositivo: 'papel_pdf',
  },
  {
    id: 'argumentador',
    nombre: 'Calculista',
    subtitulo: 'Estrategia y Operaciones',
    icono: '🧮',
    color: '#e11d48',
    bgLight: 'bg-rose-50',
    borderColor: 'border-rose-300',
    textColor: 'text-rose-900',
    responsabilidad: 'Propone y realiza los cálculos flexibles en el papel (descomposiciones, canjes, tablas o fracciones).',
    dispositivo: 'verbal_consenso',
  },
  {
    id: 'moderador',
    nombre: 'Verificador',
    subtitulo: 'Sentido Crítico y Registro',
    icono: '⚖️',
    color: '#7c3aed',
    bgLight: 'bg-purple-50',
    borderColor: 'border-purple-300',
    textColor: 'text-purple-900',
    responsabilidad: 'Comprueba la operación inversa, revisa unidades y magnitudes para evitar imposibles y registra la partida en la Bitácora.',
    dispositivo: 'moderacion_tiempo',
  },
];

export const ROLES_PAREJA: RolCooperativoDefinicion[] = [
  {
    id: 'piloto',
    nombre: 'Lector / Modelizador',
    subtitulo: 'Enunciado, esquema y pantalla',
    icono: '🧭',
    color: '#059669',
    bgLight: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
    textColor: 'text-emerald-900',
    responsabilidad: 'Traduce el reto a esquema visual en la ficha de papel y maneja la pantalla.',
    dispositivo: 'digital',
  },
  {
    id: 'copiloto',
    nombre: 'Calculista / Verificador',
    subtitulo: 'Cálculo en papel y control',
    icono: '⚖️',
    color: '#4f46e5',
    bgLight: 'bg-indigo-50',
    borderColor: 'border-indigo-300',
    textColor: 'text-indigo-900',
    responsabilidad: 'Calcula en papel, vigila unidades/canjes y comprueba que la solución sea coherente antes de confirmar.',
    dispositivo: 'verbal_consenso',
  },
];

const ROLES_TRIO_LOCALIZED: Record<SupportedLocale, RolCooperativoDefinicion[]> = {
  es: ROLES_TRIO,
  eu: [
    { ...ROLES_TRIO[0], nombre: 'Irakurlea / Itzultzailea', subtitulo: 'Enuntziatua eta Kontrol Digitala', responsabilidad: 'Erronka matematikoa irakurtzen du, galdera identifikatzen du eta datuak paperezko fitxara eramaten ditu hitz gakoen tranparik gabe.' },
    { ...ROLES_TRIO[1], nombre: 'Modelizatzailea / Kalkulagailua', subtitulo: 'Eskema eta Kalkulua Paperean', responsabilidad: 'Paperezko fitxan barra-diagrama edo zenbaki-zuzena marrazten du eta kalkulu-estrategia malgua gauzatzen du.' },
    { ...ROLES_TRIO[2], nombre: 'Egiaztatzailea', subtitulo: 'Estimazioa eta Adostasuna', responsabilidad: 'Unitateak egiaztatzen ditu, datu soberakinak baztertzen ditu eta emaitza posiblea dela berresten du bidali aurretik.' },
  ],
  ca: [
    { ...ROLES_TRIO[0], nombre: 'Lector / Traductor', subtitulo: 'Enunciat i Control Digital', responsabilidad: 'Llegeix el repte matemàtic, identifica què demana la incògnita i tradueix les dades a la fitxa de paper.' },
    { ...ROLES_TRIO[1], nombre: 'Modelitzador / Calculista', subtitulo: 'Esquema i Càlcul en Paper', responsabilidad: 'Dibuixa el diagrama de barres o la recta numèrica i executa l’estratègia de càlcul flexible.' },
    { ...ROLES_TRIO[2], nombre: 'Verificador', subtitulo: 'Estimació i Consens', responsabilidad: 'Comprova unitats, descarta dades intruses, valida la coherència i confirma el consens.' },
  ],
  gl: [
    { ...ROLES_TRIO[0], nombre: 'Lector / Tradutor', subtitulo: 'Enunciado e Control Dixital', responsabilidad: 'Le o reto matemático, identifica a incógnita e traduce os datos á ficha de papel.' },
    { ...ROLES_TRIO[1], nombre: 'Modelizador / Calculista', subtitulo: 'Esquema e Cálculo en Papel', responsabilidad: 'Debuxa o diagrama de barras ou a recta numérica e executa o cálculo flexible.' },
    { ...ROLES_TRIO[2], nombre: 'Verificador', subtitulo: 'Estimación e Consenso', responsabilidad: 'Comproba unidades, descarta datos intrusos e valida o resultado antes de enviar.' },
  ],
};

const ROLES_CUARTETO_LOCALIZED: Record<SupportedLocale, RolCooperativoDefinicion[]> = {
  es: ROLES_CUARTETO,
  eu: [
    { ...ROLES_CUARTETO[0], nombre: 'Irakurlea / Itzultzailea', subtitulo: 'Ulermena eta Kontrol Digitala', responsabilidad: 'Problema irakurtzen du, datu erabilgarriak bereizten ditu eta pantaila gidatzen du adostasunez.' },
    { ...ROLES_CUARTETO[1], nombre: 'Modelizatzailea', subtitulo: 'CPA Eskema Paperean', responsabilidad: 'Inprimatutako fitxan CPA eredu piktorikoa (barrak, 10eko markoak edo zenbaki-zuzena) marrazten du.' },
    { ...ROLES_CUARTETO[2], nombre: 'Kalkulagailua', subtitulo: 'Estrategia eta Eragiketak', responsabilidad: 'Paperean kalkulu malguak egiten ditu (deskonposizioa, aldaketak, taulak edo zatikiak).' },
    { ...ROLES_CUARTETO[3], nombre: 'Egiaztatzailea', subtitulo: 'Zentzu Kritikoa eta Erregistroa', responsabilidad: 'Alderantzizko eragiketa eta unitateak egiaztatzen ditu eta partida Bitakoran erregistratzen du.' },
  ],
  ca: [
    { ...ROLES_CUARTETO[0], nombre: 'Lector / Traductor', subtitulo: 'Comprensió i Control Digital', responsabilidad: 'Llegeix el problema, separa les dades útils de les intruses i opera la interfície per consens.' },
    { ...ROLES_CUARTETO[1], nombre: 'Modelitzador', subtitulo: 'Esquema Visual en Fitxa', responsabilidad: 'Dibuixa el model pictòric CPA (diagrama de barres, marcs del 10 o recta numèrica).' },
    { ...ROLES_CUARTETO[2], nombre: 'Calculista', subtitulo: 'Estratègia i Operacions', responsabilidad: 'Realitza els càlculs flexibles en paper (descomposicions, canvis o fraccions).' },
    { ...ROLES_CUARTETO[3], nombre: 'Verificador', subtitulo: 'Sentit Crític i Registre', responsabilidad: 'Comprova l’operació inversa, revisa unitats i registra la partida a la Bitàcora.' },
  ],
  gl: [
    { ...ROLES_CUARTETO[0], nombre: 'Lector / Tradutor', subtitulo: 'Comprensión e Control Dixital', responsabilidad: 'Le o problema, separa os datos reais dos intrusos e manexa a pantalla por consenso.' },
    { ...ROLES_CUARTETO[1], nombre: 'Modelizador', subtitulo: 'Esquema Visual en Papel', responsabilidad: 'Debuxa o modelo pictórico CPA (barras, marcos do 10 ou recta numérica).' },
    { ...ROLES_CUARTETO[2], nombre: 'Calculista', subtitulo: 'Estratexia e Operacións', responsabilidad: 'Executa os cálculos flexibles en papel (descomposicións, trocos ou fraccións).' },
    { ...ROLES_CUARTETO[3], nombre: 'Verificador', subtitulo: 'Sentido Crítico e Rexistro', responsabilidad: 'Comproba a operación inversa, revisa unidades e rexistra a partida na Bitácora.' },
  ],
};

const ROLES_PAREJA_LOCALIZED: Record<SupportedLocale, RolCooperativoDefinicion[]> = {
  es: ROLES_PAREJA,
  eu: [
    { ...ROLES_PAREJA[0], nombre: 'Irakurlea / Modelizatzailea', subtitulo: 'Enuntziatua, eskema eta pantaila', responsabilidad: 'Erronka paperezko eskema bisualera itzultzen du eta pantaila kudeatzen du.' },
    { ...ROLES_PAREJA[1], nombre: 'Kalkulagailua / Egiaztatzailea', subtitulo: 'Kalkulua paperean eta kontrola', responsabilidad: 'Paperean kalkulatzen du, unitateak zaintzen ditu eta emaitza egiaztatzen du.' },
  ],
  ca: [
    { ...ROLES_PAREJA[0], nombre: 'Lector / Modelitzador', subtitulo: 'Enunciat, esquema i pantalla', responsabilidad: 'Tradueix el repte a esquema visual en paper i gestiona la pantalla.' },
    { ...ROLES_PAREJA[1], nombre: 'Calculista / Verificador', subtitulo: 'Càlcul en paper i control', responsabilidad: 'Calcula en paper, vigila unitats i comprova la coherència abans de confirmar.' },
  ],
  gl: [
    { ...ROLES_PAREJA[0], nombre: 'Lector / Modelizador', subtitulo: 'Enunciado, esquema e pantalla', responsabilidad: 'Traduce o reto a esquema visual en papel e manexa a pantalla.' },
    { ...ROLES_PAREJA[1], nombre: 'Calculista / Verificador', subtitulo: 'Cálculo en papel e control', responsabilidad: 'Calcula en papel, vixía unidades e comproba que a solución sexa coherente.' },
  ],
};

export function getRolesPorModo(
  modo: ModoTrabajo,
  locale: SupportedLocale = getActiveLocale()
): RolCooperativoDefinicion[] {
  if (modo === 'trio') return ROLES_TRIO_LOCALIZED[locale] || ROLES_TRIO;
  if (modo === 'cuarteto') return ROLES_CUARTETO_LOCALIZED[locale] || ROLES_CUARTETO;
  if (modo === 'copiloto') return ROLES_PAREJA_LOCALIZED[locale] || ROLES_PAREJA;
  return [];
}

export interface WorkModeConfig {
  modo: ModoTrabajo;
  pilotoId: string;
  pilotoNombre: string;
  copilotoId?: string;
  copilotoNombre?: string;
  miembros?: MiembroEquipo[];
  consensoValidado?: boolean;
}

interface WorkModeSelectorProps {
  currentModeConfig: WorkModeConfig;
  onModeConfigChange: (config: WorkModeConfig) => void;
  availableStudents: Usuario[];
  onCambioDeTurno?: () => void;
  isTurnTimerActive?: boolean;
  turnSecondsElapsed?: number;
  onOpenCoEvaluation?: () => void;
  hideStudentPii?: boolean;
}

export const WorkModeSelector: React.FC<WorkModeSelectorProps> = ({
  currentModeConfig,
  onModeConfigChange,
  availableStudents,
  onCambioDeTurno,
  isTurnTimerActive = false,
  turnSecondsElapsed = 0,
  onOpenCoEvaluation,
  hideStudentPii = false,
}) => {
  const { locale, t, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const [showTeamSetupModal, setShowTeamSetupModal] = useState<boolean>(false);
  const [modalTargetModo, setModalTargetModo] = useState<ModoTrabajo>('copiloto');
  const consoleCtx = useConsoleHeader();
  const [fallbackVisible, setFallbackVisible] = useState<boolean>(false);

  const isMenuVisible = consoleCtx ? consoleCtx.workModeVisible : fallbackVisible;
  const setMenuVisible = (next: boolean) => {
    if (consoleCtx) {
      consoleCtx.setWorkModeVisible(next);
    } else {
      setFallbackVisible(next);
    }
    gameAudio.playPop();
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Helper para construir la lista de miembros según el modo
  const getMiembrosActuales = (): MiembroEquipo[] => {
    if (currentModeConfig.miembros && currentModeConfig.miembros.length > 0) {
      return currentModeConfig.miembros;
    }
    const roles = getRolesPorModo(currentModeConfig.modo, locale);
    if (roles.length === 0) {
      return [
        {
          alumnoId: currentModeConfig.pilotoId,
          alumnoNombre: currentModeConfig.pilotoNombre,
          rolId: 'piloto',
          rolNombre: 'Piloto',
          rolIcono: '🚀',
          rolResponsabilidad: 'Alumno en sesión individual.',
        },
      ];
    }

    // Default auto-built members
    const members: MiembroEquipo[] = [
      {
        alumnoId: currentModeConfig.pilotoId,
        alumnoNombre: currentModeConfig.pilotoNombre,
        rolId: roles[0].id,
        rolNombre: roles[0].nombre,
        rolIcono: roles[0].icono,
        rolResponsabilidad: roles[0].responsabilidad,
        rolColor: roles[0].color,
      },
    ];

    const otherStudents = availableStudents.filter((s) => s.id !== currentModeConfig.pilotoId);

    const formatStudentDisplayName = (s: { nombre?: string; apellidos?: string }) => {
      const first = (s.nombre || 'Explorador').trim().split(/\s+/)[0] || 'Explorador';
      if (hideStudentPii) return first;
      return `${s.nombre || first} ${s.apellidos || ''}`.trim();
    };

    if (roles.length >= 2) {
      const cId = currentModeConfig.copilotoId || otherStudents[0]?.id || 'alum_2';
      const cName = currentModeConfig.copilotoNombre || (otherStudents[0] ? formatStudentDisplayName(otherStudents[0]) : 'Sofía');
      members.push({
        alumnoId: cId,
        alumnoNombre: cName,
        rolId: roles[1].id,
        rolNombre: roles[1].nombre,
        rolIcono: roles[1].icono,
        rolResponsabilidad: roles[1].responsabilidad,
        rolColor: roles[1].color,
      });
    }

    if (roles.length >= 3) {
      const s3 = otherStudents[1] || availableStudents[2] || { id: 'alum_3', nombre: 'Martín' };
      members.push({
        alumnoId: s3.id,
        alumnoNombre: formatStudentDisplayName(s3),
        rolId: roles[2].id,
        rolNombre: roles[2].nombre,
        rolIcono: roles[2].icono,
        rolResponsabilidad: roles[2].responsabilidad,
        rolColor: roles[2].color,
      });
    }

    if (roles.length >= 4) {
      const s4 = otherStudents[2] || availableStudents[3] || { id: 'alum_4', nombre: 'Elena' };
      members.push({
        alumnoId: s4.id,
        alumnoNombre: formatStudentDisplayName(s4),
        rolId: roles[3].id,
        rolNombre: roles[3].nombre,
        rolIcono: roles[3].icono,
        rolResponsabilidad: roles[3].responsabilidad,
        rolColor: roles[3].color,
      });
    }

    return members;
  };

  const miembrosActuales = getMiembrosActuales();

  // Seleccionar modalidad directamente
  const handleSelectModo = (nuevoModo: ModoTrabajo) => {
    if (nuevoModo === currentModeConfig.modo) return;

    if (nuevoModo === 'individual') {
      onModeConfigChange({
        modo: 'individual',
        pilotoId: currentModeConfig.pilotoId,
        pilotoNombre: currentModeConfig.pilotoNombre,
        miembros: [
          {
            alumnoId: currentModeConfig.pilotoId,
            alumnoNombre: currentModeConfig.pilotoNombre,
            rolId: 'piloto',
            rolNombre: 'Piloto',
            rolIcono: '🚀',
            rolResponsabilidad: 'Alumno en sesión individual.',
          },
        ],
      });
      gameAudio.playPop();
    } else {
      // Abrir modal de configuración de equipo para elegir a los integrantes
      setModalTargetModo(nuevoModo);
      setShowTeamSetupModal(true);
      gameAudio.playPop();
    }
  };

  // Rotación Cíclica de Roles (Kagan):
  // Rotación Cíclica de Roles (Kagan):
  // Desplaza a los alumnos una posición de manera que cada integrante asume el siguiente rol en cada clic
  const handleRotateRoles = () => {
    if (currentModeConfig.modo === 'individual') return;
    const roles = getRolesPorModo(currentModeConfig.modo, locale);
    if (roles.length < 2) return;

    const baseMembers = getMiembrosActuales();
    if (baseMembers.length < 2) return;

    // Desplazar cíclicamente los alumnos: el alumno en posición 0 pasa al final,
    // y el alumno en posición 1 pasa al frente como nuevo piloto
    const shifted = [...baseMembers.slice(1), baseMembers[0]];
    const newMembers: MiembroEquipo[] = shifted.map((m, idx) => {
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

    const nuevoPiloto = newMembers[0];
    const nuevoCopiloto = newMembers[1];

    gameAudio.playFanfare();
    lanzarConfeti();

    onModeConfigChange({
      ...currentModeConfig,
      pilotoId: nuevoPiloto.alumnoId,
      pilotoNombre: nuevoPiloto.alumnoNombre,
      copilotoId: nuevoCopiloto?.alumnoId,
      copilotoNombre: nuevoCopiloto?.alumnoNombre,
      miembros: newMembers,
    });

    if (onCambioDeTurno) onCambioDeTurno();
  };

  const isTeamMode = currentModeConfig.modo !== 'individual';

  const modeCards: {
    id: ModoTrabajo;
    code: string;
    label: string;
    subtitle: string;
    icon: React.ElementType;
    activeClass: string;
    badgeClass: string;
  }[] = [
    {
      id: 'individual',
      code: '1P',
      label: pick({ es: 'Individual', eu: 'Banakakoa', ca: 'Individual', gl: 'Individual' }),
      subtitle: pick({ es: '1 jugador · autónomo', eu: 'Jokalari 1 · autonomoa', ca: '1 jugador · autònom', gl: '1 xogador · autónomo' }),
      icon: User,
      activeClass: 'from-indigo-600 to-blue-700 border-indigo-300 shadow-indigo-500/30',
      badgeClass: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40',
    },
    {
      id: 'copiloto',
      code: '2P',
      label: pick({ es: 'Copiloto', eu: 'Kopilotua', ca: 'Copilot', gl: 'Copiloto' }),
      subtitle: pick({ es: '2 jugadores · pareja', eu: '2 jokalari · bikotea', ca: '2 jugadors · parella', gl: '2 xogadores · parella' }),
      icon: Users,
      activeClass: 'from-emerald-600 to-teal-700 border-emerald-300 shadow-emerald-500/30',
      badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    },
    {
      id: 'trio',
      code: '3P',
      label: pick({ es: 'Trío', eu: 'Hirukotea', ca: 'Trio', gl: 'Trío' }),
      subtitle: pick({ es: '3 jugadores · Kagan', eu: '3 jokalari · Kagan', ca: '3 jugadors · Kagan', gl: '3 xogadores · Kagan' }),
      icon: Layers,
      activeClass: 'from-amber-500 to-orange-600 border-amber-300 shadow-amber-500/30',
      badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    },
    {
      id: 'cuarteto',
      code: '4P',
      label: pick({ es: 'Cuarteto', eu: 'Laukotea', ca: 'Quartet', gl: 'Cuarteto' }),
      subtitle: pick({ es: '4 jugadores · PDI', eu: '4 jokalari · taldean', ca: '4 jugadors · equip', gl: '4 xogadores · equipo' }),
      icon: Shield,
      activeClass: 'from-violet-600 to-purple-700 border-violet-300 shadow-violet-500/30',
      badgeClass: 'bg-violet-500/20 text-violet-200 border-violet-400/40',
    },
  ];

  const visibleModeCards = bridge
    ? modeCards.filter((card) => bridge.isModeAllowed(card.id))
    : modeCards;
  const effectiveModeCards = visibleModeCards.length > 0 ? visibleModeCards : [modeCards[0]];

  React.useEffect(() => {
    if (!bridge || !bridge.isGoverned) return;
    if (!bridge.isModeAllowed(currentModeConfig.modo) && effectiveModeCards.length > 0) {
      const fallbackId = effectiveModeCards[0].id;
      onModeConfigChange({
        modo: fallbackId,
        pilotoId: currentModeConfig.pilotoId,
        pilotoNombre: currentModeConfig.pilotoNombre,
      });
    }
  }, [bridge, currentModeConfig.modo, currentModeConfig.pilotoId, currentModeConfig.pilotoNombre]);

  const activeModeMeta = effectiveModeCards.find((m) => m.id === currentModeConfig.modo) || effectiveModeCards[0];
  const setWorkModeMeta = consoleCtx?.setWorkModeMeta;

  React.useEffect(() => {
    if (!setWorkModeMeta) return;
    setWorkModeMeta({
      active: true,
      code: activeModeMeta.code,
      isTeam: isTeamMode,
    });
    return () => {
      setWorkModeMeta({ active: false, code: '1P', isTeam: false });
    };
  }, [setWorkModeMeta, activeModeMeta.code, isTeamMode]);

  return (
    <>
      {/* Si no hay cabecera de consola, botón discreto de respaldo */}
      {!consoleCtx && !isMenuVisible && (
        <div className="flex items-center justify-end mb-2">
          <button
            type="button"
            onClick={() => setMenuVisible(true)}
            title="Mostrar Modalidad de Aula"
            className="oculux-stage-option inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4 text-amber-500" />
            <span className="font-mono tabular-nums font-black">{activeModeMeta.code}</span>
          </button>
        </div>
      )}

      {/* PANEL VIDEOJUEGO: Solo se muestra cuando se habilita desde el botón del menú superior */}
      {isMenuVisible && (
        <div className="mb-4 oculux-stage-card p-4 sm:p-5 space-y-4 animate-in fade-in duration-150">
          {/* Cabecera del Selector Arcade */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black tracking-wide leading-tight">
                  {pick({ es: 'Modalidad de Aula', eu: 'Gelako Modalitatea', ca: 'Modalitat d’Aula', gl: 'Modalidade de Aula' })}
                </h3>
                <p className="text-[11px] font-medium" style={{ color: 'var(--stage-muted)' }}>
                  {pick({
                    es: '1 dispositivo por equipo · Elige jugadores y roles',
                    eu: 'Gailu 1 taldeko · Aukeratu jokalariak eta rolak',
                    ca: '1 dispositiu per equip · Tria jugadors i rols',
                    gl: '1 dispositivo por equipo · Escolle xogadores e roles',
                  })}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMenuVisible(false)}
              title={t('console.workModeHide')}
              className="oculux-stage-option inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>{t('common.close')}</span>
            </button>
          </div>

          {/* Parrilla Icónica filtrada por classPolicy.allowedModes */}
          <div className={`grid gap-2.5 ${effectiveModeCards.length <= 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {effectiveModeCards.map((card) => {
              const IconComp = card.icon;
              const isSelected = currentModeConfig.modo === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    handleSelectModo(card.id);
                    if (card.id === 'individual') {
                      setMenuVisible(false);
                    }
                  }}
                  className={`group rounded-2xl p-3 text-left transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[92px] ${
                    isSelected
                      ? `bg-gradient-to-br ${card.activeClass} border-2 border-b-4 text-white shadow-lg scale-[1.01]`
                      : 'oculux-stage-option'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-lg text-xs font-mono tabular-nums font-black ${
                        isSelected
                          ? 'bg-black/30 text-amber-300 border border-white/20'
                          : 'oculux-stage-subcard'
                      }`}
                    >
                      {card.code}
                    </span>
                    <IconComp
                      className={`w-5 h-5 shrink-0 ${
                        isSelected ? 'text-white' : 'opacity-70 group-hover:opacity-100'
                      }`}
                    />
                  </div>

                  <div className="mt-2">
                    <div className="text-sm font-black leading-tight flex items-center justify-between gap-1">
                      <span>{card.label}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-white shrink-0" />}
                    </div>
                    <div
                      className={`text-[11px] font-medium mt-0.5 truncate ${isSelected ? 'text-white/90' : ''}`}
                      style={!isSelected ? { color: 'var(--stage-muted)' } : undefined}
                    >
                      {card.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Escuadrón y Roles Activos en Modo Equipo */}
          {isTeamMode && (
            <div
              className="pt-3 border-t space-y-3"
              style={{ borderColor: 'var(--stage-border-subtle)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black tracking-wide">
                  {pick({
                    es: `Escuadrón activo (${miembrosActuales.length} jugadores)`,
                    eu: `Talde aktiboa (${miembrosActuales.length} jokalari)`,
                    ca: `Equip actiu (${miembrosActuales.length} jugadors)`,
                    gl: `Equipo activo (${miembrosActuales.length} xogadores)`,
                  })}
                </span>

                <div className="flex items-center gap-2 flex-nowrap overflow-x-auto touch-pan-x no-scrollbar max-w-full pb-0.5">
                  {isTurnTimerActive && (
                    <div className="oculux-stage-subcard inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono tabular-nums font-bold shrink-0 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{formatTimer(turnSecondsElapsed)}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleRotateRoles}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-4 active:translate-y-0.5 text-slate-950 font-black text-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span>{pick({ es: 'Rotar Roles', eu: 'Rolak Txandakatu', ca: 'Rotar Rols', gl: 'Rotar Roles' })}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setModalTargetModo(currentModeConfig.modo);
                      setShowTeamSetupModal(true);
                    }}
                    className="oculux-stage-option inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Users className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <span>{pick({ es: 'Editar Equipo', eu: 'Taldea Editatu', ca: 'Editar Equip', gl: 'Editar Equipo' })}</span>
                  </button>

                  {onOpenCoEvaluation && (
                    <button
                      type="button"
                      onClick={onOpenCoEvaluation}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-800 border-b-4 active:translate-y-0.5 text-white font-black text-xs transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      <span>{pick({ es: 'Co-evaluar', eu: 'Koebaluatu', ca: 'Coavaluar', gl: 'Coavaliar' })}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {miembrosActuales.map((miembro, idx) => {
                  const isPiloto = miembro.rolId === 'piloto' || miembro.rolId === 'locutor';
                  return (
                    <div
                      key={miembro.alumnoId || idx}
                      className={`p-2.5 rounded-xl border transition-all flex items-center gap-2.5 ${
                        isPiloto
                          ? 'bg-emerald-500/15 border-emerald-500/60'
                          : 'oculux-stage-subcard'
                      }`}
                    >
                      <span className="text-xl shrink-0">{miembro.rolIcono}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider truncate"
                            style={{ color: 'var(--stage-muted)' }}
                          >
                            {miembro.rolNombre}
                          </span>
                          {isPiloto && (
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-600 text-white shrink-0">
                              Control
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-xs truncate">
                          {miembro.alumnoNombre}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal de Configuración y Asignación de Integrantes del Equipo */}
      <TeamSetupModal
        isOpen={showTeamSetupModal}
        targetModo={modalTargetModo}
        onClose={() => setShowTeamSetupModal(false)}
        availableStudents={availableStudents}
        initialPilotoId={currentModeConfig.pilotoId}
        hideStudentPii={hideStudentPii}
        onConfirmTeam={(selectedMembers) => {
          const piloto = selectedMembers.find((m) => m.rolId === 'piloto') || selectedMembers[0];
          const copiloto = selectedMembers.find((m) => m.rolId !== 'piloto');

          onModeConfigChange({
            modo: modalTargetModo,
            pilotoId: piloto.alumnoId,
            pilotoNombre: piloto.alumnoNombre,
            copilotoId: copiloto?.alumnoId,
            copilotoNombre: copiloto?.alumnoNombre,
            miembros: selectedMembers,
          });

          setShowTeamSetupModal(false);
          setMenuVisible(false);
          gameAudio.playFanfare();
          lanzarConfeti();
        }}
      />
    </>
  );
};

// -------------------------------------------------------------
// Modal de Selección y Asignación de Alumnos al Equipo (2, 3 o 4)
// -------------------------------------------------------------
interface TeamSetupModalProps {
  isOpen: boolean;
  targetModo: ModoTrabajo;
  onClose: () => void;
  availableStudents: Usuario[];
  initialPilotoId: string;
  hideStudentPii?: boolean;
  onConfirmTeam: (members: MiembroEquipo[]) => void;
}

export const TeamSetupModal: React.FC<TeamSetupModalProps> = ({
  isOpen,
  targetModo,
  onClose,
  availableStudents,
  initialPilotoId,
  hideStudentPii = false,
  onConfirmTeam,
}) => {
  const { locale, t, pick } = useTranslation();
  const roles = getRolesPorModo(targetModo, locale);
  const totalNeeded = roles.length;

  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(() => {
    const list = [initialPilotoId];
    for (const s of availableStudents) {
      if (!list.includes(s.id) && list.length < totalNeeded) {
        list.push(s.id);
      }
    }
    return list;
  });

  if (!isOpen) return null;

  const toggleSelectStudent = (id: string) => {
    gameAudio.playPop();
    if (selectedStudentIds.includes(id)) {
      if (selectedStudentIds.length <= 1) return; // al menos 1
      setSelectedStudentIds((prev) => prev.filter((item) => item !== id));
    } else {
      if (selectedStudentIds.length < totalNeeded) {
        setSelectedStudentIds((prev) => [...prev, id]);
      } else {
        // Replace last
        setSelectedStudentIds((prev) => [...prev.slice(0, totalNeeded - 1), id]);
      }
    }
  };

  const handleConfirm = () => {
    const members: MiembroEquipo[] = [];
    for (let i = 0; i < totalNeeded; i++) {
      const studentId = selectedStudentIds[i] || availableStudents[i]?.id || `alum_${i + 1}`;
      const student = availableStudents.find((s) => s.id === studentId) || {
        id: studentId,
        nombre: `Alumno ${i + 1}`,
        apellidos: '',
      };
      const rol = roles[i];
      const first = (student.nombre || `Alumno ${i + 1}`).trim().split(/\s+/)[0];
      members.push({
        alumnoId: student.id,
        alumnoNombre: hideStudentPii ? first : `${student.nombre} ${student.apellidos || ''}`.trim(),
        rolId: rol.id,
        rolNombre: rol.nombre,
        rolIcono: rol.icono,
        rolResponsabilidad: rol.responsabilidad,
        rolColor: rol.color,
      });
    }

    onConfirmTeam(members);
  };

  const getModoTitle = () => {
    if (targetModo === 'copiloto') return pick({ es: 'Configurar Pareja (2 Alumnos)', eu: 'Bikotea Konfiguratu (2 ikasle)', ca: 'Configurar Parella (2 Alumnes)', gl: 'Configurar Parella (2 Alumnos)' });
    if (targetModo === 'trio') return pick({ es: 'Configurar Trío Cooperativo (3 Alumnos)', eu: 'Hirukotea Konfiguratu (3 ikasle)', ca: 'Configurar Trio Cooperatiu (3 Alumnes)', gl: 'Configurar Trío Cooperativo (3 Alumnos)' });
    if (targetModo === 'cuarteto') return pick({ es: 'Configurar Cuarteto Cooperativo (4 Alumnos)', eu: 'Laukotea Konfiguratu (4 ikasle)', ca: 'Configurar Quartet Cooperatiu (4 Alumnes)', gl: 'Configurar Cuarteto Cooperativo (4 Alumnos)' });
    return pick({ es: 'Configurar Equipo', eu: 'Taldea Konfiguratu', ca: 'Configurar Equip', gl: 'Configurar Equipo' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border-2 border-indigo-200 relative overflow-hidden space-y-5 my-4 max-h-[90vh] overflow-y-auto">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-amber-500 to-purple-600" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1">
          <div className="w-12 h-12 bg-gradient-to-tr from-emerald-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl mx-auto shadow-md mb-2">
            🤝
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-['Fredoka']">
            {getModoTitle()}
          </h3>
          <p className="text-xs text-slate-500">
            {pick({
              es: `Selecciona los ${totalNeeded} integrantes del equipo:`,
              eu: `Aukeratu taldeko ${totalNeeded} kideak:`,
              ca: `Selecciona els ${totalNeeded} membres de l’equip:`,
              gl: `Selecciona os ${totalNeeded} integrantes do equipo:`,
            })}
          </p>
        </div>

        {/* Roles que se asignarán */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
            {pick({
              es: `Distribución de Roles (${totalNeeded}):`,
              eu: `Rolen Banaketa (${totalNeeded}):`,
              ca: `Distribució de Rols (${totalNeeded}):`,
              gl: `Distribución de Roles (${totalNeeded}):`,
            })}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {roles.map((r) => (
              <div key={r.id} className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200 text-xs">
                <span className="text-xl">{r.icono}</span>
                <div>
                  <span className="font-extrabold text-slate-800 block text-xs">{r.nombre}</span>
                  <span className="text-[10px] text-slate-500 block leading-tight">{r.subtitulo}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lista de alumnos de la clase para seleccionar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-black text-slate-700">
            <span>{t('common.student')}:</span>
            <span className={`px-2.5 py-0.5 rounded-full ${
              selectedStudentIds.length === totalNeeded
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}>
              {selectedStudentIds.length} / {totalNeeded}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-1">
            {availableStudents.map((std) => {
              const isSelected = selectedStudentIds.includes(std.id);
              const orderIndex = selectedStudentIds.indexOf(std.id);
              return (
                <button
                  key={std.id}
                  type="button"
                  onClick={() => toggleSelectStudent(std.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                    isSelected
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm scale-102 font-bold'
                      : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="truncate">
                    <span className="font-black text-xs block truncate leading-tight">
                      {hideStudentPii ? `${std.avatar ? `${std.avatar} ` : ''}${std.nombre.trim().split(/\s+/)[0]}` : std.nombre}
                    </span>
                    <span className={`text-[10px] block truncate ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                      {hideStudentPii ? (std.curso || 'Compañero') : (std.apellidos || std.curso || 'Alumno')}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-white text-emerald-700 font-black text-xs flex items-center justify-center shrink-0">
                      {orderIndex + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            disabled={selectedStudentIds.length !== totalNeeded}
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white font-extrabold text-xs shadow-md shadow-emerald-200 hover:scale-101 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t('common.confirm')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// Modal de Co-evaluación interactiva de Equipo Cooperativo
// -------------------------------------------------------------
interface CoEvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  pilotoNombre: string;
  copilotoNombre: string;
  miembros?: MiembroEquipo[];
  onConfirmEvaluation: (
    medalla: TipoMedallaCopiloto,
    palabrasAliento: string,
    logrosConquistados: string[],
    retosMejora: string[]
  ) => void;
}

export const CoEvaluationModal: React.FC<CoEvaluationModalProps> = ({
  isOpen,
  onClose,
  pilotoNombre,
  copilotoNombre,
  miembros = [],
  onConfirmEvaluation,
}) => {
  const { t, pick } = useTranslation();
  const [medallaSeleccionada, setMedallaSeleccionada] = useState<TipoMedallaCopiloto>('medalla_cooperacion');
  const [palabrasAliento, setPalabrasAliento] = useState(() =>
    pick({
      es: '¡Gran trabajo en equipo! Hemos escuchado a todos y alcanzado un consenso brillante.',
      eu: 'Lan bikaina taldean! Denon iritzia entzun dugu eta adostasun bikaina lortu dugu.',
      ca: 'Gran treball en equip! Hem escoltat tothom i hem arribat a un consens brillant.',
      gl: 'Gran traballo en equipo! Escoitamos a todos e acadamos un consenso brillante.',
    })
  );

  const [logrosSeleccionados, setLogrosSeleccionados] = useState<string[]>([
    'Respeto de turnos',
    'Consenso en respuestas',
  ]);
  const [retosSeleccionados, setRetosSeleccionados] = useState<string[]>(['Dar más tiempo para opinar']);

  if (!isOpen) return null;

  const catalogoLogros = [
    { id: 'Respeto de turnos', icono: '⏳', label: pick({ es: 'Respeto de turnos', eu: 'Txandak errespetatzea', ca: 'Respecte de torns', gl: 'Respecto de quendas' }), desc: pick({ es: 'Cada miembro esperó su momento', eu: 'Kide bakoitzak bere txanda itxaron zuen', ca: 'Cada membre va esperar el seu torn', gl: 'Cada membro agardou a súa quenda' }) },
    { id: 'Consenso en respuestas', icono: '🤝', label: pick({ es: 'Consenso unánime', eu: 'Aho bateko adostasuna', ca: 'Consens unànime', gl: 'Consenso unánime' }), desc: pick({ es: 'Debatieron y aprobaron juntos', eu: 'Elkarrekin eztabaidatu eta erabaki zuten', ca: 'Van debatre i acordar plegats', gl: 'Debateron e aprobaron xuntos' }) },
    { id: 'Pistas bien buscadas', icono: '🔍', label: pick({ es: 'Pistas del Cuaderno', eu: 'Koadernoko pistak', ca: 'Pistes del Quadern', gl: 'Pistas do Caderno' }), desc: pick({ es: 'Usaron el papel con éxito', eu: 'Papera arrakastaz erabili zuten', ca: 'Van fer servir el paper amb èxit', gl: 'Usaron o papel con éxito' }) },
    { id: 'Argumentación clara', icono: '🗣️', label: pick({ es: 'Argumentación clara', eu: 'Argudio argiak', ca: 'Argumentació clara', gl: 'Argumentación clara' }), desc: pick({ es: 'Explicaron por qué era correcta', eu: 'Zergatik zen zuzena azaldu zuten', ca: 'Van explicar per què era correcta', gl: 'Explicaron por que era correcta' }) },
    { id: 'Gestión del tiempo', icono: '⏱️', label: pick({ es: 'Gestión del tiempo', eu: 'Denboraren kudeaketa', ca: 'Gestió del temps', gl: 'Xestión do tempo' }), desc: pick({ es: 'Ritmo adecuado sin prisas', eu: 'Erritmo egokia presarik gabe', ca: 'Ritme adequat sense presses', gl: 'Ritmo adecuado sen présas' }) },
    { id: 'Apoyo mutuo', icono: '💖', label: pick({ es: 'Apoyo mutuo', eu: 'Elkarrekiko laguntza', ca: 'Suport mutu', gl: 'Apoio mutuo' }), desc: pick({ es: 'Ánimo ante preguntas difíciles', eu: 'Adorea galdera zailetan', ca: 'Ànim davant preguntes difícils', gl: 'Ánimo ante preguntas difíciles' }) },
  ];

  const catalogoRetos = [
    { id: 'Dar más tiempo para opinar', icono: '👂', label: pick({ es: 'Escuchar a todos', eu: 'Denak entzun', ca: 'Escoltar tothom', gl: 'Escoitar a todos' }), desc: pick({ es: 'Preguntar antes de pulsar', eu: 'Sakatu aurretik galdetu', ca: 'Preguntar abans de prémer', gl: 'Preguntar antes de premer' }) },
    { id: 'Subrayar más en el papel', icono: '📝', label: pick({ es: 'Usar ficha en papel', eu: 'Paperezko fitxa erabili', ca: 'Usar la fitxa en paper', gl: 'Usar a ficha en papel' }), desc: pick({ es: 'Anotar datos y esquemas', eu: 'Datuak eta eskemak idatzi', ca: 'Anotar dades i esquemes', gl: 'Anotar datos e esquemas' }) },
    { id: 'Buscar contraejemplos', icono: '🧐', label: pick({ es: 'Revisar opciones', eu: 'Aukerak berrikusi', ca: 'Revisar opcions', gl: 'Revisar opcións' }), desc: pick({ es: 'Comprobar las demás opciones', eu: 'Beste aukerak egiaztatu', ca: 'Comprovar les altres opcions', gl: 'Comprobar as outras opcións' }) },
    { id: 'Modular volumen al hablar', icono: '🗣️', label: pick({ es: 'Tono adecuado', eu: 'Tonu egokia', ca: 'To adequat', gl: 'Ton adecuado' }), desc: pick({ es: 'Hablar en voz baja en equipo', eu: 'Taldean ahots apalean hitz egin', ca: 'Parlar en veu baixa en equip', gl: 'Falar en voz baixa en equipo' }) },
  ];

  const medallas: { id: TipoMedallaCopiloto; nombre: string; icono: string; desc: string; bg: string }[] = [
    {
      id: 'medalla_cooperacion',
      nombre: pick({ es: 'Gran Cooperación', eu: 'Lankidetza Bikaina', ca: 'Gran Cooperació', gl: 'Gran Cooperación' }),
      icono: '🤝',
      desc: pick({ es: 'Por dialogar y trabajar en equipo', eu: 'Elkarrizketan eta taldean aritzeagatik', ca: 'Per dialogar i treballar en equip', gl: 'Por dialogar e traballar en equipo' }),
      bg: 'bg-emerald-50 border-emerald-300 text-emerald-900',
    },
    {
      id: 'medalla_consenso',
      nombre: pick({ es: 'Consenso Dorado', eu: 'Urrezko Adostasuna', ca: 'Consens Daurat', gl: 'Consenso Dourado' }),
      icono: '⭐',
      desc: pick({ es: 'Todas las decisiones se tomaron juntos', eu: 'Erabaki guztiak elkarrekin hartu ziren', ca: 'Totes les decisions es van prendre junts', gl: 'Todas as decisións tomáronse xuntos' }),
      bg: 'bg-amber-50 border-amber-300 text-amber-900',
    },
    {
      id: 'medalla_esfuerzo',
      nombre: pick({ es: 'Medalla al Esfuerzo', eu: 'Ahaleginaren Domina', ca: 'Medalla a l’Esforç', gl: 'Medalla ao Esforzo' }),
      icono: '🌟',
      desc: pick({ es: 'Por no rendirse y mantener el foco', eu: 'Etsi gabe arreta mantentzeagatik', ca: 'Per no rendir-se i mantenir l’atenció', gl: 'Por non renderse e manter a atención' }),
      bg: 'bg-blue-50 border-blue-300 text-blue-900',
    },
    {
      id: 'medalla_detective',
      nombre: pick({ es: 'Equipo Detective', eu: 'Detektibe Taldea', ca: 'Equip Detectiu', gl: 'Equipo Detective' }),
      icono: '🎯',
      desc: pick({ es: 'Comprensión y deducción impecable', eu: 'Ulermen eta dedukzio bikaina', ca: 'Comprensió i deducció impecable', gl: 'Comprensión e dedución impecable' }),
      bg: 'bg-purple-50 border-purple-300 text-purple-900',
    },
  ];

  const frasesRapidas = pick({
    es: [
      '¡Gran trabajo en equipo! Hemos escuchado a todos y alcanzado un consenso brillante.',
      '¡El uso del cuaderno en papel y la pantalla fue súper sincronizado!',
      '¡Nos felicitamos por el respeto de los turnos y el buen ambiente de trabajo!',
      '¡Resolvimos el reto juntos demostrando verdadero espíritu de equipo!',
    ],
    eu: [
      'Lan bikaina taldean! Denon iritzia entzun dugu eta adostasun bikaina lortu dugu.',
      'Paperezko fitxa eta pantaila primeran sinkronizatu ditugu!',
      'Zorionak txandak errespetatzeagatik eta giro onagatik!',
      'Elkarrekin ebatzi dugu erronka benetako talde-espiritua erakutsiz!',
    ],
    ca: [
      'Gran treball en equip! Hem escoltat tothom i hem arribat a un consens brillant.',
      'L’ús de la fitxa en paper i la pantalla ha estat molt sincronitzat!',
      'Ens felicitem pel respecte dels torns i el bon ambient de treball!',
      'Hem resolt el repte plegats demostrant un veritable esperit d’equip!',
    ],
    gl: [
      'Gran traballo en equipo! Escoitamos a todos e acadamos un consenso brillante.',
      'O uso da ficha en papel e a pantalla foi súper sincronizado!',
      'Felicitámonos polo respecto das quendas e o bo ambiente de traballo!',
      'Resolvemos o reto xuntos demostrando verdadeiro espírito de equipo!',
    ],
  });

  const toggleLogro = (logro: string) => {
    setLogrosSeleccionados((prev: string[]) =>
      prev.includes(logro) ? prev.filter((l: string) => l !== logro) : [...prev, logro]
    );
  };

  const toggleReto = (reto: string) => {
    setRetosSeleccionados((prev: string[]) =>
      prev.includes(reto) ? prev.filter((r: string) => r !== reto) : [...prev, reto]
    );
  };

  const nombresGrupo = miembros.length > 0
    ? miembros.map((m) => m.alumnoNombre).join(', ')
    : `${pilotoNombre} / ${copilotoNombre}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-100 my-4 max-h-[90vh] overflow-y-auto">
        <div className="text-center mb-4">
          <div className="w-12 h-12 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl mx-auto shadow-md mb-2">
            🤝
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 font-['Fredoka']">
            {pick({ es: 'Rúbrica de Co-evaluación del Equipo', eu: 'Taldearen Koebaluazio Errubrika', ca: 'Rúbrica de Coavaluació de l’Equip', gl: 'Rúbrica de Coavaliación do Equipo' })}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            <strong>{nombresGrupo}</strong>
          </p>
        </div>

        {/* 1. LOGROS DEL EQUIPO */}
        <div className="mb-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>🌟</span> {pick({ es: 'Logros cooperativos', eu: 'Lorpen kooperatiboak', ca: 'Fites cooperatives', gl: 'Logros cooperativos' })}
            </span>
            <span className="text-[10px] text-emerald-700 font-bold bg-white px-2 py-0.5 rounded-full border border-emerald-200">
              {logrosSeleccionados.length}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {catalogoLogros.map((item) => {
              const active = logrosSeleccionados.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleLogro(item.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm scale-102 ring-2 ring-emerald-300'
                      : 'bg-white hover:bg-emerald-100/50 text-slate-700 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-lg">{item.icono}</span>
                    <span className="text-xs font-black leading-tight">{item.label}</span>
                  </div>
                  <span className={`text-[10px] leading-tight ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {item.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. RETOS DE MEJORA */}
        <div className="mb-4 bg-amber-50/70 border border-amber-200/90 rounded-2xl p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <span>🎯</span> {pick({ es: 'Próximo reto de equipo', eu: 'Taldearen hurrengo erronka', ca: 'Proper repte d’equip', gl: 'Próximo reto de equipo' })}
            </span>
            <span className="text-[10px] text-amber-800 font-bold bg-white px-2 py-0.5 rounded-full border border-amber-200">
              {retosSeleccionados.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {catalogoRetos.map((item) => {
              const active = retosSeleccionados.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleReto(item.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm scale-102 ring-2 ring-amber-300 font-bold'
                      : 'bg-white hover:bg-amber-100/50 text-slate-700 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-lg">{item.icono}</span>
                    <span className="text-xs font-black leading-tight">{item.label}</span>
                  </div>
                  <span className={`text-[10px] leading-tight ${active ? 'text-slate-900' : 'text-slate-500'}`}>
                    {item.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. MEDALLA DE EQUIPO */}
        <div className="mb-4">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            🏅 {pick({ es: 'Medalla de Honor para el Grupo:', eu: 'Taldearen Ohorezko Domina:', ca: 'Medalla d’Honor per al Grup:', gl: 'Medalla de Honra para o Grupo:' })}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {medallas.map((m) => {
              const isSelected = medallaSeleccionada === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMedallaSeleccionada(m.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? `${m.bg} ring-2 ring-indigo-500 shadow-xs scale-102`
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xl">{m.icono}</span>
                    <span className="text-xs font-black">{m.nombre}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight">{m.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. COMENTARIO FINAL */}
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            💬 {pick({ es: 'Felicitaciones y compromiso del equipo:', eu: 'Zorionak eta taldearen konpromisoa:', ca: 'Felicitacions i compromís de l’equip:', gl: 'Parabéns e compromiso do equipo:' })}
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {frasesRapidas.map((frase, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPalabrasAliento(frase)}
                className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-lg font-medium transition-all cursor-pointer"
              >
                {frase.slice(0, 32)}...
              </button>
            ))}
          </div>
          <textarea
            value={palabrasAliento}
            onChange={(e) => setPalabrasAliento(e.target.value)}
            rows={2}
            className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
          />
        </div>

        {/* ACCIONES */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmEvaluation(medallaSeleccionada, palabrasAliento, logrosSeleccionados, retosSeleccionados);
              onClose();
            }}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white font-extrabold text-xs shadow-md shadow-emerald-200 hover:scale-101 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t('common.confirm')} (+75 {t('common.points')})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
