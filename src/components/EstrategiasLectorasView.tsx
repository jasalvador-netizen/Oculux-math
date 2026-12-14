import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  Star,
  Lock,
  Image as ImageIcon,
  Blocks,
  MoveHorizontal,
  Grid,
  Home,
  School,
  Users,
  Sparkles,
  Play,
  Backpack,
  CircleDot,
  Apple,
  Shell,
  Bus,
  Gamepad2,
  BookOpen,
  Cake,
  Sprout,
  Scissors,
  ShoppingCart,
  PartyPopper,
  Trophy,
  Medal,
  PawPrint,
  CupSoda,
  Tractor,
  Ticket,
  Clapperboard,
  ShoppingBasket,
  Bot,
  Pizza,
  Tent,
  Music,
  Bike,
  FlaskConical,
  Tag,
  Triangle,
  Package,
  BookMarked,
  FlaskRound,
  Waves,
  Newspaper,
  Crown,
  TrainFront,
  CloudSun,
  Fish,
  Recycle,
  Plane,
  Telescope,
} from 'lucide-react';
import { useConsoleFullscreen, useRegisterConsoleControls } from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import { Base10Workbench } from './math/Base10Workbench';
import { NumberLineWorkbench } from './math/NumberLineWorkbench';
import { GeometrySpaceWorkbench } from './math/GeometrySpaceWorkbench';
import { ProblemDrawingSelector, DrawingOptionItem } from './math/ProblemDrawingSelector';
import {
  MasteryProgressBar,
  AdaptiveScaffoldPanel,
  CpaErrorScaffoldCard,
  MasterySummaryCard,
} from './math/MasterySessionUI';
import {
  ChallengeArenaShell,
  InlineVisualHintCard,
  useCycle3KeyboardShortcuts,
  useStageTheme,
} from './math/ChallengeArenaShell';
import {
  getIdealMissions,
  normalizeCursoPrimaria,
  LaboratorioIdealMision,
  EsquemaVisualTipo,
  ErrorConceptualTipo,
  IdealEntornoTipo,
  IdealNivelEtiqueta,
  IdealThemeIconKey,
} from '../data/math';
import {
  getMasterySettings,
  getMissionMasteryStatus,
  getStudentMathProgress,
  isMissionUnlocked,
  normalizeStudentKey,
  recordMathMissionResult,
  subscribeToMasterySettings,
} from '../utils/mathProgressStore';
import {
  advanceMissionQueue,
  createMissionSession,
  getMissionMasterySummary,
  requestMissionVisualHint,
  submitMissionAnswer,
  type MissionSessionState,
} from '../engine/MissionEngine';
import {
  createIdealChallengeGenerator,
  type IdealChallengePayload,
} from '../engine/ChallengeGenerator';
import { shuffleOptionsWithIndex } from '../utils/mathOptionShuffler';
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { formatCursoLabel, formatNumberLocale, getMathGlossary, useTranslation } from '../i18n';
import type { Usuario, Aula, GradoSemaforo, ModuloAlumnoId } from '../types/assessment';

interface EstrategiasLectorasViewProps {
  cursoActual: string;
  currentUser: Usuario;
  availableStudents?: Usuario[];
  availableClassrooms?: Aula[];
  allowedStudentModules?: ModuloAlumnoId[];
  allowedCourses?: string[];
  schoolName?: string;
  classroomName?: string;
  onGuardarProgreso?: (resultado: any) => void;
  onRegistrarEvidenciaEstrategias?: (
    alumnoNombre: string,
    grado: GradoSemaforo,
    detalle?: string
  ) => void;
}

const IdealSchemaSvg: React.FC<{
  tipo: EsquemaVisualTipo;
  etiquetas: LaboratorioIdealMision['esquemaEtiquetas'];
}> = ({ tipo, etiquetas }) => {
  const { pick } = useTranslation();

  if (tipo === 'barras_parte_todo') {
    return (
      <svg viewBox="0 0 280 95" className="w-full h-22 bg-slate-950 rounded-xl border border-slate-800 p-1">
        <rect x={16} y={14} width={248} height={26} rx={6} fill="#312e81" stroke="#818cf8" strokeWidth={1.5} />
        <text x={140} y={31} textAnchor="middle" fill="#e0e7ff" fontSize={10} fontWeight="bold">
          {etiquetas.total || pick({ es: 'Total', eu: 'Guztira', ca: 'Total', gl: 'Total' })}
        </text>
        <rect x={16} y={48} width={120} height={30} rx={6} fill="#065f46" stroke="#34d399" strokeWidth={1.5} />
        <text x={76} y={67} textAnchor="middle" fill="#d1fae5" fontSize={9.5} fontWeight="bold">
          {etiquetas.parteA || pick({ es: 'Parte A', eu: 'A zatia', ca: 'Part A', gl: 'Parte A' })}
        </text>
        <rect x={142} y={48} width={122} height={30} rx={6} fill="#78350f" stroke="#fbbf24" strokeWidth={1.5} />
        <text x={203} y={67} textAnchor="middle" fill="#fef3c7" fontSize={9.5} fontWeight="bold">
          {etiquetas.parteB || pick({ es: 'Parte B', eu: 'B zatia', ca: 'Part B', gl: 'Parte B' })}
        </text>
      </svg>
    );
  }

  if (tipo === 'barras_comparacion') {
    return (
      <svg viewBox="0 0 280 95" className="w-full h-22 bg-slate-950 rounded-xl border border-slate-800 p-1">
        <rect x={16} y={14} width={220} height={24} rx={6} fill="#1e3a8a" stroke="#60a5fa" strokeWidth={1.5} />
        <text x={126} y={30} textAnchor="middle" fill="#dbeafe" fontSize={9.5} fontWeight="bold">
          {etiquetas.parteA || pick({ es: 'Cantidad Mayor', eu: 'Kopuru Handiagoa', ca: 'Quantitat Major', gl: 'Cantidade Maior' })}
        </text>
        <rect x={16} y={46} width={145} height={24} rx={6} fill="#065f46" stroke="#34d399" strokeWidth={1.5} />
        <text x={88} y={62} textAnchor="middle" fill="#d1fae5" fontSize={9.5} fontWeight="bold">
          {etiquetas.parteB || pick({ es: 'Cantidad Menor', eu: 'Kopuru Txikiagoa', ca: 'Quantitat Menor', gl: 'Cantidade Menor' })}
        </text>
        <line x1={164} y1={58} x2={234} y2={58} stroke="#fbbf24" strokeWidth={2} strokeDasharray="3 2" />
        <text x={199} y={82} textAnchor="middle" fill="#fde68a" fontSize={9} fontWeight="bold">
          {etiquetas.total || pick({ es: 'Diferencia', eu: 'Aldea', ca: 'Diferència', gl: 'Diferenza' })}
        </text>
      </svg>
    );
  }

  if (tipo === 'barras_grupos_iguales') {
    const rawCount = etiquetas.gruposCount;
    const isDynamic = typeof rawCount === 'number' && rawCount >= 2;
    const count = isDynamic ? Math.min(12, Math.round(rawCount)) : 4;
    const genericGroupLabel = pick({
      es: '1 grupo',
      eu: 'Talde 1',
      ca: '1 grup',
      gl: '1 grupo',
    });
    const boxLabel = isDynamic ? etiquetas.parteB || genericGroupLabel : genericGroupLabel;

    const rows = count <= 5 ? 1 : 2;
    const cols = rows === 1 ? count : Math.ceil(count / 2);
    const gapX = cols >= 5 ? 4 : 5;
    const gapY = 5;
    const boxW = (248 - (cols - 1) * gapX) / cols;
    const boxH = rows === 1 ? 42 : 25;
    const startY = rows === 1 ? 40 : 37;

    const words = boxLabel.includes(' ') && boxW < 62 ? boxLabel.split(' ') : null;
    const line1 = words ? words[0] : boxLabel;
    const line2 = words ? words.slice(1).join(' ') : null;

    return (
      <svg viewBox="0 0 280 95" className="w-full h-22 bg-slate-950 rounded-xl border border-slate-800 p-1">
        <rect x={16} y={10} width={248} height={22} rx={6} fill="#312e81" stroke="#818cf8" strokeWidth={1.5} />
        <text x={140} y={25} textAnchor="middle" fill="#e0e7ff" fontSize={9.5} fontWeight="bold">
          {etiquetas.total || pick({ es: 'Total de grupos', eu: 'Talde guztiak', ca: 'Total de grups', gl: 'Total de grupos' })}
        </text>
        {Array.from({ length: count }).map((_, idx) => {
          const row = rows === 1 ? 0 : Math.floor(idx / cols);
          const col = rows === 1 ? idx : idx % cols;
          const itemsInThisRow = rows === 1 ? count : row === 0 ? cols : count - cols;
          const rowW = itemsInThisRow * boxW + (itemsInThisRow - 1) * gapX;
          const rowStartX = 16 + (248 - rowW) / 2;
          const bx = rowStartX + col * (boxW + gapX);
          const by = startY + row * (boxH + gapY);
          const cx = bx + boxW / 2;
          const primaryFontSize = rows === 1 ? (cols >= 5 ? 8.5 : 9) : cols >= 5 ? 8 : 8.5;
          const secondaryFontSize = rows === 1 ? 7.5 : 6.8;

          return (
            <g key={idx}>
              <rect
                x={bx}
                y={by}
                width={boxW}
                height={boxH}
                rx={5}
                fill="#4c1d95"
                stroke="#c084fc"
                strokeWidth={1.5}
              />
              {line2 ? (
                <>
                  <text
                    x={cx}
                    y={by + (rows === 1 ? 18 : 11)}
                    textAnchor="middle"
                    fill="#f3e8ff"
                    fontSize={primaryFontSize}
                    fontWeight="bold"
                  >
                    {line1}
                  </text>
                  <text
                    x={cx}
                    y={by + (rows === 1 ? 30 : 20)}
                    textAnchor="middle"
                    fill="#e9d5ff"
                    fontSize={secondaryFontSize}
                    fontWeight="bold"
                  >
                    {line2}
                  </text>
                </>
              ) : (
                <text
                  x={cx}
                  y={by + boxH / 2 + 3}
                  textAnchor="middle"
                  fill="#f3e8ff"
                  fontSize={primaryFontSize}
                  fontWeight="bold"
                >
                  {line1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 95" className="w-full h-22 bg-slate-950 rounded-xl border border-slate-800 p-1">
      <line x1={22} y1={66} x2={258} y2={66} stroke="#94a3b8" strokeWidth={2.5} />
      <circle cx={42} cy={66} r={5} fill="#38bdf8" />
      <circle cx={145} cy={66} r={5} fill="#fbbf24" />
      <circle cx={238} cy={66} r={5} fill="#34d399" />
      <path d="M 42 61 Q 93 18 145 61" fill="none" stroke="#38bdf8" strokeWidth={2} />
      <path d="M 145 61 Q 191 18 238 61" fill="none" stroke="#34d399" strokeWidth={2} strokeDasharray="4 2" />
      <text x={93} y={28} textAnchor="middle" fill="#7dd3fc" fontSize={9.5} fontWeight="bold">
        {etiquetas.salto || pick({ es: 'Salto', eu: 'Jauzia', ca: 'Salt', gl: 'Salto' })}
      </text>
      <text x={42} y={84} textAnchor="middle" fill="#cbd5e1" fontSize={8.5}>
        {etiquetas.parteA || pick({ es: 'Inicio', eu: 'Hasiera', ca: 'Inici', gl: 'Inicio' })}
      </text>
      <text x={238} y={84} textAnchor="middle" fill="#6ee7b7" fontSize={8.5}>
        {etiquetas.total || pick({ es: 'Meta', eu: 'Helmuga', ca: 'Meta', gl: 'Meta' })}
      </text>
    </svg>
  );
};

const THEME_ICON_VISUALS: Record<
  IdealThemeIconKey,
  { Icon: React.ComponentType<{ className?: string }>; accent: string; glow: string }
> = {
  backpack: { Icon: Backpack, accent: 'text-amber-300', glow: 'from-amber-500/20 to-orange-500/10' },
  marbles: { Icon: CircleDot, accent: 'text-sky-300', glow: 'from-sky-500/20 to-indigo-500/10' },
  apple: { Icon: Apple, accent: 'text-rose-300', glow: 'from-rose-500/20 to-emerald-500/10' },
  shell: { Icon: Shell, accent: 'text-amber-200', glow: 'from-amber-400/20 to-cyan-500/10' },
  bus: { Icon: Bus, accent: 'text-yellow-300', glow: 'from-yellow-500/20 to-amber-500/10' },
  toy: { Icon: Gamepad2, accent: 'text-violet-300', glow: 'from-violet-500/20 to-fuchsia-500/10' },
  book: { Icon: BookOpen, accent: 'text-cyan-300', glow: 'from-cyan-500/20 to-blue-500/10' },
  cake: { Icon: Cake, accent: 'text-pink-300', glow: 'from-pink-500/20 to-amber-500/10' },
  garden: { Icon: Sprout, accent: 'text-emerald-300', glow: 'from-emerald-500/20 to-lime-500/10' },
  craft: { Icon: Scissors, accent: 'text-fuchsia-300', glow: 'from-fuchsia-500/20 to-rose-500/10' },
  cart: { Icon: ShoppingCart, accent: 'text-teal-300', glow: 'from-teal-500/20 to-cyan-500/10' },
  party: { Icon: PartyPopper, accent: 'text-amber-300', glow: 'from-amber-500/20 to-pink-500/10' },
  soccer: { Icon: Trophy, accent: 'text-emerald-300', glow: 'from-emerald-500/20 to-sky-500/10' },
  medal: { Icon: Medal, accent: 'text-amber-300', glow: 'from-amber-400/20 to-yellow-500/10' },
  origami: { Icon: Sparkles, accent: 'text-indigo-300', glow: 'from-indigo-500/20 to-cyan-500/10' },
  zoo: { Icon: PawPrint, accent: 'text-orange-300', glow: 'from-orange-500/20 to-amber-500/10' },
  juice: { Icon: CupSoda, accent: 'text-orange-300', glow: 'from-orange-500/20 to-rose-500/10' },
  farm: { Icon: Tractor, accent: 'text-lime-300', glow: 'from-lime-500/20 to-emerald-500/10' },
  fair: { Icon: Ticket, accent: 'text-rose-300', glow: 'from-rose-500/20 to-amber-500/10' },
  cinema: { Icon: Clapperboard, accent: 'text-indigo-300', glow: 'from-indigo-500/20 to-purple-500/10' },
  basket: { Icon: ShoppingBasket, accent: 'text-amber-300', glow: 'from-amber-500/20 to-lime-500/10' },
  robot: { Icon: Bot, accent: 'text-cyan-300', glow: 'from-cyan-500/20 to-indigo-500/10' },
  pizza: { Icon: Pizza, accent: 'text-orange-300', glow: 'from-orange-500/20 to-red-500/10' },
  tent: { Icon: Tent, accent: 'text-emerald-300', glow: 'from-emerald-500/20 to-teal-500/10' },
  music: { Icon: Music, accent: 'text-fuchsia-300', glow: 'from-fuchsia-500/20 to-indigo-500/10' },
  bike: { Icon: Bike, accent: 'text-sky-300', glow: 'from-sky-500/20 to-emerald-500/10' },
  science: { Icon: FlaskConical, accent: 'text-teal-300', glow: 'from-teal-500/20 to-cyan-500/10' },
  blueprint: { Icon: Compass, accent: 'text-sky-300', glow: 'from-sky-500/20 to-blue-500/10' },
  trophy: { Icon: Trophy, accent: 'text-yellow-300', glow: 'from-yellow-500/20 to-amber-500/10' },
  compass: { Icon: Compass, accent: 'text-emerald-300', glow: 'from-emerald-500/20 to-sky-500/10' },
  sale: { Icon: Tag, accent: 'text-rose-300', glow: 'from-rose-500/20 to-orange-500/10' },
  triangle: { Icon: Triangle, accent: 'text-indigo-300', glow: 'from-indigo-500/20 to-cyan-500/10' },
  box: { Icon: Package, accent: 'text-amber-300', glow: 'from-amber-500/20 to-yellow-500/10' },
  comic: { Icon: BookMarked, accent: 'text-pink-300', glow: 'from-pink-500/20 to-indigo-500/10' },
  bottle: { Icon: FlaskRound, accent: 'text-cyan-300', glow: 'from-cyan-500/20 to-teal-500/10' },
  swim: { Icon: Waves, accent: 'text-sky-300', glow: 'from-sky-500/20 to-cyan-500/10' },
  newspaper: { Icon: Newspaper, accent: 'text-slate-200', glow: 'from-slate-500/20 to-indigo-500/10' },
  chess: { Icon: Crown, accent: 'text-amber-300', glow: 'from-amber-500/20 to-purple-500/10' },
  train: { Icon: TrainFront, accent: 'text-emerald-300', glow: 'from-emerald-500/20 to-cyan-500/10' },
  weather: { Icon: CloudSun, accent: 'text-amber-200', glow: 'from-amber-400/20 to-sky-500/10' },
  fish: { Icon: Fish, accent: 'text-cyan-300', glow: 'from-cyan-500/20 to-blue-500/10' },
  recycle: { Icon: Recycle, accent: 'text-emerald-300', glow: 'from-emerald-500/20 to-green-500/10' },
  plane: { Icon: Plane, accent: 'text-sky-300', glow: 'from-sky-500/20 to-indigo-500/10' },
  telescope: { Icon: Telescope, accent: 'text-indigo-300', glow: 'from-indigo-500/20 to-violet-500/10' },
};

const IdealThemeIllustration: React.FC<{
  iconKey?: IdealThemeIconKey;
  size?: 'sm' | 'md';
}> = ({ iconKey = 'compass', size = 'md' }) => {
  const visual = THEME_ICON_VISUALS[iconKey] || THEME_ICON_VISUALS.compass;
  const Icon = visual.Icon;
  const boxClass = size === 'sm' ? 'w-11 h-11 rounded-xl' : 'w-14 h-14 rounded-2xl';
  const iconClass = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';

  return (
    <div
      className={`${boxClass} shrink-0 relative overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center`}
      aria-hidden="true"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${visual.glow}`} />
      <svg viewBox="0 0 56 56" className="absolute inset-0 w-full h-full opacity-35">
        <circle cx={10} cy={10} r={2} fill="#94a3b8" />
        <circle cx={46} cy={46} r={2.5} fill="#818cf8" />
        <path d="M 8 44 Q 28 36 48 12" fill="none" stroke="#334155" strokeWidth={1.2} strokeDasharray="3 3" />
      </svg>
      <Icon className={`${iconClass} relative ${visual.accent}`} />
    </div>
  );
};

export const EstrategiasLectorasView: React.FC<EstrategiasLectorasViewProps> = ({
  cursoActual,
  currentUser,
  availableStudents = [],
  allowedStudentModules,
  allowedCourses,
  schoolName,
  classroomName,
  onRegistrarEvidenciaEstrategias,
}) => {
  const { locale, t, pick } = useTranslation();
  const glossary = useMemo(() => getMathGlossary(locale), [locale]);
  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser.curso);
  const isDocente = currentUser.rol !== 'alumno';
  const studentKey = normalizeStudentKey(currentUser.id, currentUser.nombre);

  const esquemasOpciones: { tipo: EsquemaVisualTipo; nombre: string; desc: string }[] = useMemo(
    () => [
      {
        tipo: 'barras_parte_todo',
        nombre: pick({
          es: 'Diagrama Parte - Todo',
          eu: 'Zatia - Osoa diagrama',
          ca: 'Diagrama Part - Tot',
          gl: 'Diagrama Parte - Todo',
        }),
        desc: pick({
          es: 'Las partes se juntan o se quitan respecto a un total.',
          eu: 'Zatiak elkartu edo kendu egiten dira guztizkoarekiko.',
          ca: 'Les parts s’ajunten o es treuen respecte a un total.',
          gl: 'As partes xúntanse ou quítanse respecto dun total.',
        }),
      },
      {
        tipo: 'barras_comparacion',
        nombre: pick({
          es: 'Diagrama de Comparación',
          eu: 'Konparazio diagrama',
          ca: 'Diagrama de Comparació',
          gl: 'Diagrama de Comparación',
        }),
        desc: pick({
          es: 'Dos barras muestran la diferencia entre dos cantidades.',
          eu: 'Bi barrak bi kopururen arteko aldea erakusten dute.',
          ca: 'Dues barres mostren la diferència entre dues quantitats.',
          gl: 'Dúas barras mostran a diferenza entre dúas cantidades.',
        }),
      },
      {
        tipo: 'barras_grupos_iguales',
        nombre: pick({
          es: 'Grupos Iguales',
          eu: 'Talde Berdinak',
          ca: 'Grups Iguals',
          gl: 'Grupos Iguais',
        }),
        desc: pick({
          es: 'Porciones idénticas repetidas o repartidas.',
          eu: 'Zati berdinak errepikatuta edo banatuta.',
          ca: 'Porcions idèntiques repetides o repartides.',
          gl: 'Porcións idénticas repetidas ou repartidas.',
        }),
      },
      {
        tipo: 'recta_numerica_vacia',
        nombre: pick({
          es: 'Recta Numérica (Saltos)',
          eu: 'Zenbaki-zuzena (Jauziak)',
          ca: 'Recta Numèrica (Salts)',
          gl: 'Recta Numérica (Saltos)',
        }),
        desc: pick({
          es: 'Avance o retroceso por saltos desde un inicio.',
          eu: 'Hasiera batetik aurrera edo atzera jauzika egitea.',
          ca: 'Avanç o retrocés per salts des d’un inici.',
          gl: 'Avance ou retroceso por saltos desde un inicio.',
        }),
      },
    ],
    [pick]
  );

  const misiones = useMemo(() => getIdealMissions(cursoNorm, locale), [cursoNorm, locale]);
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(1);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [vista, setVista] = useState<'mapa' | 'taller'>('mapa');

  const [masterySettings, setMasterySettings] = useState(() => getMasterySettings(cursoNorm));
  useEffect(() => {
    setMasterySettings(getMasterySettings(cursoNorm));
    return subscribeToMasterySettings(() => setMasterySettings(getMasterySettings(cursoNorm)));
  }, [cursoNorm]);

  const [session, setSession] = useState<MissionSessionState<IdealChallengePayload> | null>(null);

  // Selecciones del reto IDEAL activo
  const [selectedDataChips, setSelectedDataChips] = useState<string[]>([]);
  const [datoFaltanteIdx, setDatoFaltanteIdx] = useState<number | null>(null);
  const [selectedDrawing, setSelectedDrawing] = useState<{ option: DrawingOptionItem; isCorrect: boolean } | null>(null);
  const [selectedEsquema, setSelectedEsquema] = useState<EsquemaVisualTipo | null>(null);
  const [operacionIdx, setOperacionIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const [vistaDocente, setVistaDocente] = useState<boolean>(false);
  const [activeHelperTool, setActiveHelperTool] = useState<'none' | 'base10' | 'recta' | 'geometria'>('none');
  const [idealStep, setIdealStep] = useState<'datos' | 'dibujo' | 'esquema' | 'operacion'>('datos');
  const [visualHintManual, setVisualHintManual] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [progressTick, setProgressTick] = useState<number>(0);
  const startTimeRef = useRef<number>(Date.now());
  const recordedRef = useRef<boolean>(false);

  const { activeCycle, isDarkStage } = useStageTheme(cursoNorm);
  const inExecution = vista === 'taller' && !(vistaDocente && isDocente);
  useConsoleFullscreen(inExecution);

  const [workModeConfig, setWorkModeConfig] = useState<WorkModeConfig>(() => ({
    modo: 'individual',
    pilotoId: currentUser.id,
    pilotoNombre: getPublicStudentAlias(currentUser),
  }));

  const studentProgress = useMemo(
    () => getStudentMathProgress(studentKey, cursoNorm),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [studentKey, cursoNorm, progressTick]
  );

  const activeMission: LaboratorioIdealMision = useMemo(
    () => misiones.find((m) => m.numero === selectedMissionNum) || misiones[0],
    [misiones, selectedMissionNum]
  );

  const activeGenerator = useMemo(
    () => createIdealChallengeGenerator(activeMission),
    [activeMission]
  );

  const currentEntry = session && !session.completed ? session.queue[session.currentIndex] : null;
  const activeProblem: LaboratorioIdealMision = currentEntry?.challenge.payload.problema || activeMission;
  const hasDrawingStep = Boolean(activeProblem.dibujoEscenaId);
  const seedBase = `${studentKey}_${activeMission.id}_${currentEntry?.entryId || 'p'}_${attemptCount}`;

  const mixedDataChips = useMemo(() => {
    const all = [...activeProblem.datosReales, ...activeProblem.datosIntrusos];
    return shuffleOptionsWithIndex(all, 0, `${seedBase}_chips`).options;
  }, [activeProblem, seedBase]);

  const shuffledDatoFaltante = useMemo(() => {
    if (!activeProblem.faltaDato || !activeProblem.datoFaltanteOpciones) return null;
    return shuffleOptionsWithIndex(
      activeProblem.datoFaltanteOpciones,
      activeProblem.datoFaltanteCorrectoIndex ?? 0,
      `${seedBase}_df`
    );
  }, [activeProblem, seedBase]);

  const shuffledEsquemas = useMemo(() => {
    const correctIdx = Math.max(
      0,
      esquemasOpciones.findIndex((e) => e.tipo === activeProblem.esquemaCorrecto)
    );
    return shuffleOptionsWithIndex(esquemasOpciones, correctIdx, `${seedBase}_esq`).options;
  }, [activeProblem, esquemasOpciones, seedBase]);

  const shuffledOperacion = useMemo(
    () =>
      shuffleOptionsWithIndex(
        activeProblem.operacionOpciones,
        activeProblem.operacionCorrectaIndex,
        `${seedBase}_op`
      ),
    [activeProblem, seedBase]
  );

  useRegisterConsoleControls({
    canToggleTeacherView: isDocente,
    isTeacherView: vistaDocente,
    onToggleTeacherView: () => setVistaDocente((v) => !v),
    canPrint: true,
    printTooltip: pick({
      es: 'Imprimir plantilla IDEAL para resolver en papel',
      eu: 'Inprimatu IDEAL txantiloia paperean ebazteko',
      ca: 'Imprimir plantilla IDEAL per resoldre en paper',
      gl: 'Imprimir modelo IDEAL para resolver en papel',
    }),
    onOpenPrint: () => setShowPrintModal(true),
  });

  const resetInputs = () => {
    setSelectedDataChips([]);
    setDatoFaltanteIdx(null);
    setSelectedDrawing(null);
    setSelectedEsquema(null);
    setOperacionIdx(null);
    setIdealStep('datos');
    setVisualHintManual(false);
    setSubmitted(false);
    setValidationMsg(null);
  };

  const launchSession = (m: LaboratorioIdealMision, focusErrors?: ErrorConceptualTipo[]) => {
    gameAudio.playPop();
    const settings = getMasterySettings(cursoNorm);
    const gen = createIdealChallengeGenerator(m);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    setSelectedMissionNum(m.numero);
    setSession(
      createMissionSession(gen, {
        retosPorMision: settings.retosPorMision,
        porcentajeMinimoDesbloqueo: settings.porcentajeMinimoDesbloqueo,
        focusErrors,
        seedOffset: nextAttempt * 23,
      })
    );
    setVista('taller');
    resetInputs();
    recordedRef.current = false;
    startTimeRef.current = Date.now();
  };

  const handleRequestHint = () => {
    setSession((prev) => (prev ? requestMissionVisualHint(prev) : prev));
  };

  const isVisualHintOpen = Boolean(
    session &&
      !session.completed &&
      (visualHintManual ||
        session.adaptive.scaffoldingLevel === 1 ||
        session.adaptive.currentHintUsed)
  );

  const handleToggleVisualHint = () => {
    if (!session || session.completed) return;
    if (!session.adaptive.currentHintUsed && session.adaptive.scaffoldingLevel !== 1 && !submitted) {
      handleRequestHint();
    }
    setVisualHintManual((v) => !v);
  };

  const toggleChip = (chip: string) => {
    if (submitted) return;
    gameAudio.playPop();
    setValidationMsg(null);
    setSelectedDataChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleSubmitIdealChallenge = () => {
    if (!session || !currentEntry || submitted) return;

    if (activeProblem.faltaDato && shuffledDatoFaltante && datoFaltanteIdx === null) {
      setIdealStep('datos');
      setValidationMsg(
        pick({
          es: 'Detecta primero qué dato falta en este enunciado.',
          eu: 'Detektatu lehenik zer datu falta den enuntziatu honetan.',
          ca: 'Detecta primer quina dada falta en aquest enunciat.',
          gl: 'Detecta primeiro que dato falta neste enunciado.',
        })
      );
      return;
    }
    if (hasDrawingStep && !selectedDrawing) {
      setIdealStep('dibujo');
      setValidationMsg(
        pick({
          es: 'Señala primero el dibujo correcto del problema.',
          eu: 'Seinalatu lehenik problemaren marrazki egokia.',
          ca: 'Assenyala primer el dibuix correcte del problema.',
          gl: 'Sinala primeiro o debuxo correcto do problema.',
        })
      );
      return;
    }
    if (selectedEsquema === null) {
      setIdealStep('esquema');
      setValidationMsg(
        pick({
          es: 'Elige el esquema visual CPA para modelar el problema.',
          eu: 'Aukeratu CPA ikus-eskema problema modelatzeko.',
          ca: 'Tria l’esquema visual CPA per modelar el problema.',
          gl: 'Elixe o esquema visual CPA para modelar o problema.',
        })
      );
      return;
    }
    if (operacionIdx === null) {
      setIdealStep('operacion');
      setValidationMsg(
        pick({
          es: 'Elige la operación y resultado para resolver el reto.',
          eu: 'Aukeratu eragiketa eta emaitza erronka ebazteko.',
          ca: 'Tria l’operació i el resultat per resoldre el repte.',
          gl: 'Elixe a operación e resultado para resolver o reto.',
        })
      );
      return;
    }

    const pickedIntruders = selectedDataChips.filter((c) =>
      activeProblem.datosIntrusos.includes(c)
    );
    const missingReals = activeProblem.datosReales.filter(
      (c) => !selectedDataChips.includes(c)
    );
    const chipsOk = pickedIntruders.length === 0 && missingReals.length === 0;
    const faltaOk =
      !activeProblem.faltaDato ||
      !shuffledDatoFaltante ||
      datoFaltanteIdx === shuffledDatoFaltante.correctIndex;
    const drawingOk = !hasDrawingStep || Boolean(selectedDrawing?.isCorrect);
    const esquemaOk = selectedEsquema === activeProblem.esquemaCorrecto;
    const opOk = operacionIdx === shuffledOperacion.correctIndex;

    const allOk = chipsOk && faltaOk && drawingOk && esquemaOk && opOk;

    let detectedErr: ErrorConceptualTipo = activeProblem.errorAsociado;
    const failReasons: string[] = [];
    if (pickedIntruders.length > 0) {
      detectedErr = 'datos_intrusos';
      failReasons.push(
        pick({
          es: `Incluiste un dato intruso (${pickedIntruders[0]}).`,
          eu: `Datu arrotz bat sartu duzu (${pickedIntruders[0]}).`,
          ca: `Has inclòs una dada intrusa (${pickedIntruders[0]}).`,
          gl: `Incluíches un dato intruso (${pickedIntruders[0]}).`,
        })
      );
    } else if (missingReals.length > 0) {
      detectedErr = 'datos_faltantes';
      failReasons.push(
        pick({
          es: 'Faltaron datos reales por marcar.',
          eu: 'Benetako datu batzuk markatzea falta izan da.',
          ca: 'Han faltat dades reals per marcar.',
          gl: 'Faltaron datos reais por marcar.',
        })
      );
    }
    if (!faltaOk) {
      detectedErr = 'datos_faltantes';
      failReasons.push(
        `${pick({
          es: 'Dato faltante real:',
          eu: 'Benetan falta den datua:',
          ca: 'Dada que falta real:',
          gl: 'Dato que falta real:',
        })} ${activeProblem.datoFaltanteDescripcion}`
      );
    }
    if (!drawingOk) {
      failReasons.push(
        pick({
          es: 'El dibujo seleccionado no coincide con la historia del problema.',
          eu: 'Hautatutako marrazkia ez dator bat problemaren istorioarekin.',
          ca: 'El dibuix seleccionat no coincideix amb la història del problema.',
          gl: 'O debuxo seleccionado non coincide coa historia do problema.',
        })
      );
    }
    if (!esquemaOk) {
      detectedErr = 'palabra_clave';
      const rightName =
        esquemasOpciones.find((e) => e.tipo === activeProblem.esquemaCorrecto)?.nombre || '';
      failReasons.push(
        pick({
          es: `El esquema adecuado era ${rightName}.`,
          eu: `Eskema egokia hau zen: ${rightName}.`,
          ca: `L’esquema adequat era ${rightName}.`,
          gl: `O esquema axeitado era ${rightName}.`,
        })
      );
    }
    if (!opOk) {
      failReasons.push(
        `${pick({
          es: 'Operación correcta:',
          eu: 'Eragiketa zuzena:',
          ca: 'Operació correcta:',
          gl: 'Operación correcta:',
        })} ${activeProblem.operacionOpciones[activeProblem.operacionCorrectaIndex]}.`
      );
    }

    const resFormatted = `${formatNumberLocale(activeProblem.resultadoNumerico, locale)} ${activeProblem.unidadResultado}`.trim();
    setValidationMsg(
      allOk
        ? pick({
            es: `¡Excelente análisis IDEAL! Resultado: ${resFormatted}.`,
            eu: `IDEAL analisi bikaina! Emaitza: ${resFormatted}.`,
            ca: `Excel·lent anàlisi IDEAL! Resultat: ${resFormatted}.`,
            gl: `Excelente análise IDEAL! Resultado: ${resFormatted}.`,
          })
        : `${failReasons.join(' ')} ${activeProblem.alertaPalabraClave || ''}`
    );
    setSubmitted(true);

    if (allOk) {
      gameAudio.playSuccess();
    } else {
      gameAudio.playError();
    }

    setSession((prev) =>
      prev ? submitMissionAnswer(prev, activeGenerator, allOk, detectedErr) : prev
    );
  };

  const handleNextChallenge = () => {
    if (!session) return;
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);
    resetInputs();

    if (nextState.completed && !recordedRef.current) {
      recordedRef.current = true;
      const summary = getMissionMasterySummary(nextState);
      const duracionSegundos = Math.max(15, Math.round((Date.now() - startTimeRef.current) / 1000));

      recordMathMissionResult({
        alumnoId: currentUser.id,
        alumnoNombre: getPublicStudentAlias(currentUser),
        colegioId: currentUser.colegioId,
        aulaId: currentUser.aulaId,
        curso: cursoNorm,
        modulo: 'laboratorio_ideal',
        misionNumero: activeMission.numero,
        tituloMision: activeMission.titulo,
        modo: workModeConfig.modo === 'individual' ? 'individual' : 'copiloto',
        aciertos: summary.totalCorrect,
        total: Math.max(1, summary.totalAttempts),
        duracionSegundos,
        erroresConceptuales: summary.errorsDetected,
        erroresSinCorregir: summary.uncorrectedErrors,
        estadoDominio: summary.estadoDominio,
        adaptiveBreakdown: summary.adaptiveBreakdown,
        adaptiveGrading: summary.adaptiveGrading,
        fastMasteryEarned: summary.fastMasteryEarned,
        stuckInLevel1: summary.stuckInLevel1,
      });
      setProgressTick((tick) => tick + 1);

      if (onRegistrarEvidenciaEstrategias) {
        const grado: GradoSemaforo = summary.mastered
          ? 'Verde'
          : summary.accuracyPct >= 60
          ? 'Amarillo'
          : 'Naranja';
        onRegistrarEvidenciaEstrategias(
          `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim(),
          grado,
          activeMission.titulo
        );
      }

      if (summary.mastered) {
        gameAudio.playFanfare();
        lanzarConfeti();
      }
    }
  };

  const summary = session?.completed ? getMissionMasterySummary(session) : null;
  const nextMissionObj = misiones.find((m) => m.numero === activeMission.numero + 1);

  useCycle3KeyboardShortcuts({
    enabled: Boolean(
      inExecution &&
        session &&
        !session.completed &&
        activeCycle === 3 &&
        (idealStep === 'operacion' || submitted)
    ),
    optionCount: shuffledOperacion.options.length,
    answered: submitted,
    onSelectOption: (idx) => {
      if (idealStep !== 'operacion' || submitted) return;
      gameAudio.playPop();
      setOperacionIdx(idx);
      setValidationMsg(null);
    },
    onNext: handleNextChallenge,
  });

  if (inExecution) {
    const idealStepsList: {
      id: 'datos' | 'dibujo' | 'esquema' | 'operacion';
      label: string;
      done: boolean;
    }[] = [
      {
        id: 'datos',
        label: pick({ es: '1. Datos', eu: '1. Datuak', ca: '1. Dades', gl: '1. Datos' }),
        done:
          selectedDataChips.length > 0 &&
          (!activeProblem.faltaDato || datoFaltanteIdx !== null),
      },
      ...(hasDrawingStep
        ? [
            {
              id: 'dibujo' as const,
              label: pick({ es: 'Dibujo', eu: 'Marrazkia', ca: 'Dibuix', gl: 'Debuxo' }),
              done: Boolean(selectedDrawing),
            },
          ]
        : []),
      {
        id: 'esquema',
        label: pick({ es: '2. Esquema', eu: '2. Eskema', ca: '2. Esquema', gl: '2. Esquema' }),
        done: selectedEsquema !== null,
      },
      {
        id: 'operacion',
        label: pick({ es: '3. Operación', eu: '3. Eragiketa', ca: '3. Operació', gl: '3. Operación' }),
        done: operacionIdx !== null,
      },
    ];

    const currentStepIdx = Math.max(
      0,
      idealStepsList.findIndex((st) => st.id === idealStep)
    );
    const hasNextStep = currentStepIdx < idealStepsList.length - 1;
    const scaffoldKind = currentEntry?.challenge.cpaScaffold?.kind;
    const templateId = currentEntry?.challenge.templateId || '';
    const smartLineMode: 'saltos' | 'fracciones' =
      scaffoldKind === 'fraccion' || templateId.includes('frac') ? 'fracciones' : 'saltos';
    const smartGeoTab: 'plano' | 'espacio' =
      templateId.includes('volumen') || activeProblem.unidadResultado === 'dm³'
        ? 'espacio'
        : 'plano';

    return (
      <>
        <ChallengeArenaShell
          curso={cursoNorm}
          backLabel={pick({ es: 'Misiones', eu: 'Misioak', ca: 'Missions', gl: 'Misións' })}
          onBack={() => setVista('mapa')}
          session={session}
          extraHudLeft={
            <span
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold truncate max-w-[200px]"
              style={{ color: 'var(--stage-text)' }}
            >
              <span>
                M{activeMission.numero} · {activeMission.titulo}
              </span>
            </span>
          }
          hasVisualHint={Boolean(
            session && !session.completed && currentEntry?.challenge.cpaScaffold
          )}
          isVisualHintOpen={isVisualHintOpen}
          onToggleVisualHint={handleToggleVisualHint}
        >
          {session && !session.completed && currentEntry ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-4 flex-1 min-h-0">
              {/* ZONA IZQUIERDA: Planteamiento + Herramientas + Apoyo visual */}
              <div className="md:col-span-5 oculux-stage-card p-3 sm:p-4 flex flex-col justify-between gap-2.5 min-h-0 overflow-y-auto">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <IdealThemeIllustration iconKey={activeProblem.themeIcon} size="sm" />
                    <div className="min-w-0">
                      <span
                        className="text-[11px] font-black uppercase tracking-wider block"
                        style={{ color: 'var(--stage-accent)' }}
                      >
                        {currentEntry.isRetry
                          ? pick({
                              es: 'Refuerzo (nuevos datos)',
                              eu: 'Errefortzua (datu berriak)',
                              ca: 'Reforç (noves dades)',
                              gl: 'Reforzo (novos datos)',
                            })
                          : `${t('common.mission')} ${activeMission.numero}/12 · #${
                              session.currentIndex + 1
                            }`}
                      </span>
                      <span
                        className="text-xs font-bold truncate block"
                        style={{ color: 'var(--stage-muted)' }}
                      >
                        {activeMission.contexto}
                      </span>
                    </div>
                  </div>

                  <p
                    className="font-extrabold leading-snug"
                    style={{ fontSize: 'clamp(0.95rem, 1.55vw, 1.2rem)' }}
                  >
                    {activeProblem.enunciado}
                  </p>

                  {/* Herramientas manipulativas opcionales compactas */}
                  <div className="space-y-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setActiveHelperTool((v) => (v === 'base10' ? 'none' : 'base10'));
                        }}
                        className={`oculux-stage-option min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                          activeHelperTool === 'base10'
                            ? 'ring-2 ring-sky-500 border-sky-500'
                            : ''
                        }`}
                      >
                        <Blocks className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                        <span>{t('mastery.tools.base10')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setActiveHelperTool((v) => (v === 'recta' ? 'none' : 'recta'));
                        }}
                        className={`oculux-stage-option min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                          activeHelperTool === 'recta'
                            ? 'ring-2 ring-indigo-500 border-indigo-500'
                            : ''
                        }`}
                      >
                        <MoveHorizontal className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>{glossary.rectaOperaciones.rectaNumerica}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setActiveHelperTool((v) => (v === 'geometria' ? 'none' : 'geometria'));
                        }}
                        className={`oculux-stage-option min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                          activeHelperTool === 'geometria'
                            ? 'ring-2 ring-emerald-500 border-emerald-500'
                            : ''
                        }`}
                      >
                        <Grid className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{t('mastery.tools.geometrySpace')}</span>
                      </button>
                    </div>

                    {activeHelperTool !== 'none' && (
                      <div className="rounded-xl bg-slate-950 p-2 border border-slate-800 text-white">
                        {activeHelperTool === 'base10' && (
                          <Base10Workbench resetKey={seedBase} />
                        )}
                        {activeHelperTool === 'recta' && (
                          <NumberLineWorkbench
                            resetKey={seedBase}
                            initialMode={smartLineMode}
                          />
                        )}
                        {activeHelperTool === 'geometria' && (
                          <GeometrySpaceWorkbench
                            resetKey={seedBase}
                            initialTab={smartGeoTab}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <InlineVisualHintCard
                  open={isVisualHintOpen}
                  scaffold={currentEntry.challenge.cpaScaffold}
                  onClose={() => setVisualHintManual(false)}
                />
              </div>

              {/* ZONA DERECHA: Pasos IDEAL interactivos + Comprobación / Feedback */}
              <div className="md:col-span-7 oculux-stage-card p-3 sm:p-4 flex flex-col justify-between gap-2.5 min-h-0">
                {/* Selector de pasos compacto */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {idealStepsList.map((st) => {
                    const isActive = idealStep === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setIdealStep(st.id);
                        }}
                        className={`oculux-stage-option min-h-[34px] px-3 py-1 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                          isActive
                            ? 'ring-2 ring-sky-500 border-sky-500 bg-sky-500/15'
                            : st.done
                            ? 'border-emerald-500/70 bg-emerald-500/10'
                            : ''
                        }`}
                      >
                        {st.done && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        )}
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Cuerpo del paso activo */}
                <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-3 flex flex-col justify-center">
                  {idealStep === 'datos' && (
                    <div className="space-y-3">
                      <div
                        className="text-xs font-black uppercase tracking-wider"
                        style={{ color: 'var(--stage-accent)' }}
                      >
                        1.{' '}
                        {pick({
                          es: 'Identifica los datos REALES (descarta los intrusos)',
                          eu: 'Identifikatu BENETAKO datuak (baztertu arrotzak)',
                          ca: 'Identifica les dades REALS (descarta les intruses)',
                          gl: 'Identifica os datos REAIS (descarta os intrusos)',
                        })}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {mixedDataChips.map((chip) => {
                          const active = selectedDataChips.includes(chip);
                          return (
                            <button
                              key={chip}
                              type="button"
                              disabled={submitted}
                              onClick={() => toggleChip(chip)}
                              className={`oculux-stage-option min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
                                active
                                  ? 'bg-sky-500/20 border-sky-500 ring-2 ring-sky-500'
                                  : ''
                              }`}
                            >
                              {chip}
                            </button>
                          );
                        })}
                      </div>

                      {activeProblem.faltaDato && shuffledDatoFaltante && (
                        <div className="pt-2 border-t border-slate-400/30 space-y-2">
                          <span className="text-xs font-black text-rose-500 block">
                            {pick({
                              es: '¡Atención! Falta un dato para calcular. ¿Cuál falta?',
                              eu: 'Adi! Datu bat falta da kalkulatzeko. Zein falta da?',
                              ca: 'Atenció! Falta una dada per calcular. Quina falta?',
                              gl: 'Atención! Falta un dato para calcular. Cal falta?',
                            })}
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {shuffledDatoFaltante.options.map((opt, idx) => (
                              <button
                                key={idx}
                                type="button"
                                disabled={submitted}
                                onClick={() => {
                                  gameAudio.playPop();
                                  setDatoFaltanteIdx(idx);
                                  setValidationMsg(null);
                                }}
                                className={`oculux-stage-option min-h-[42px] px-3 py-2 rounded-xl text-left text-xs font-bold cursor-pointer ${
                                  datoFaltanteIdx === idx
                                    ? 'bg-rose-500/20 border-rose-500 ring-2 ring-rose-500'
                                    : ''
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {idealStep === 'dibujo' && hasDrawingStep && activeProblem.dibujoEscenaId && (
                    <div className="space-y-2.5">
                      <div
                        className="flex items-center gap-2 text-xs font-black uppercase"
                        style={{ color: 'var(--stage-accent)' }}
                      >
                        <ImageIcon className="w-4 h-4 shrink-0" />
                        <span>{t('ideal.chooseDrawing')}</span>
                      </div>
                      <div className="rounded-2xl bg-slate-950 p-2.5 border border-slate-800 text-white">
                        <ProblemDrawingSelector
                          sceneId={activeProblem.dibujoEscenaId}
                          params={activeProblem.dibujoParams}
                          seedKey={seedBase}
                          selectedId={selectedDrawing?.option.id || null}
                          onSelect={(option, isCorrect) => {
                            gameAudio.playPop();
                            setSelectedDrawing({ option, isCorrect });
                            setValidationMsg(null);
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {idealStep === 'esquema' && (
                    <div className="space-y-2.5">
                      <div
                        className="text-xs font-black uppercase tracking-wider"
                        style={{ color: 'var(--stage-accent)' }}
                      >
                        2.{' '}
                        {pick({
                          es: 'Elige el Esquema Visual CPA',
                          eu: 'Aukeratu CPA Ikus-eskema',
                          ca: 'Tria l’Esquema Visual CPA',
                          gl: 'Elixe o Esquema Visual CPA',
                        })}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {shuffledEsquemas.map((esq) => {
                          const active = selectedEsquema === esq.tipo;
                          return (
                            <button
                              key={esq.tipo}
                              type="button"
                              disabled={submitted}
                              onClick={() => {
                                gameAudio.playPop();
                                setSelectedEsquema(esq.tipo);
                                setValidationMsg(null);
                              }}
                              className={`oculux-stage-option text-left rounded-2xl p-2.5 space-y-1.5 cursor-pointer ${
                                active
                                  ? 'bg-indigo-500/15 border-indigo-500 ring-2 ring-indigo-500'
                                  : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold">{esq.nombre}</span>
                                {active && (
                                  <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
                                )}
                              </div>
                              <IdealSchemaSvg
                                tipo={esq.tipo}
                                etiquetas={activeProblem.esquemaEtiquetas}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {idealStep === 'operacion' && (
                    <div className="space-y-3">
                      <div
                        className="text-xs font-black uppercase tracking-wider"
                        style={{ color: 'var(--stage-accent)' }}
                      >
                        3.{' '}
                        {pick({
                          es: 'Selecciona la operación y resultado exacto',
                          eu: 'Hautatu eragiketa eta emaitza zehatza',
                          ca: 'Selecciona l’operació i el resultat exacte',
                          gl: 'Selecciona a operación e resultado exacto',
                        })}
                      </div>
                      <div className="grid grid-cols-1 gap-2.5">
                        {shuffledOperacion.options.map((op, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={submitted}
                            onClick={() => {
                              gameAudio.playPop();
                              setOperacionIdx(idx);
                              setValidationMsg(null);
                            }}
                            className={`oculux-stage-option min-h-[48px] px-4 py-2.5 rounded-2xl text-left text-sm sm:text-base font-mono font-black tabular-nums cursor-pointer flex items-center justify-between gap-2 ${
                              operacionIdx === idx
                                ? 'bg-emerald-500/20 border-emerald-500 ring-2 ring-emerald-500'
                                : ''
                            }`}
                          >
                            <span>{op}</span>
                            {activeCycle === 3 && (
                              <span
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-current opacity-60 shrink-0"
                                aria-hidden="true"
                              >
                                {idx + 1}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Pie de acción / validación / feedback */}
                <div className="space-y-2 shrink-0">
                  {!submitted && validationMsg && (
                    <div className="oculux-error-shake p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/60 text-xs font-bold text-rose-500 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{validationMsg}</span>
                    </div>
                  )}

                  {!submitted ? (
                    <div className="flex items-center justify-between gap-2">
                      {hasNextStep ? (
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setIdealStep(idealStepsList[currentStepIdx + 1].id);
                          }}
                          className="oculux-stage-option min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                        >
                          {pick({
                            es: 'Siguiente paso →',
                            eu: 'Hurrengo urratsa →',
                            ca: 'Següent pas →',
                            gl: 'Seguinte paso →',
                          })}
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={handleSubmitIdealChallenge}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-4 active:translate-y-0.5 text-slate-950 text-xs sm:text-sm font-black cursor-pointer ml-auto transition-transform"
                      >
                        {pick({
                          es: 'Comprobar Problema IDEAL',
                          eu: 'IDEAL Problema Egiaztatu',
                          ca: 'Comprovar Problema IDEAL',
                          gl: 'Comprobar Problema IDEAL',
                        })}
                      </button>
                    </div>
                  ) : (
                    <CpaErrorScaffoldCard
                      compact
                      isCorrect={Boolean(session.lastAnswerCorrect)}
                      explanation={validationMsg || currentEntry.challenge.explicacionCpa}
                      scaffold={currentEntry.challenge.cpaScaffold}
                      requeuedVariant={session.lastRequeuedVariant}
                      onNext={handleNextChallenge}
                      nextLabel={
                        session.currentIndex + 1 < session.queue.length
                          ? pick({
                              es: 'Siguiente problema',
                              eu: 'Hurrengo problema',
                              ca: 'Següent problema',
                              gl: 'Seguinte problema',
                            })
                          : pick({
                              es: 'Ver balance IDEAL',
                              eu: 'Ikusi IDEAL balantzea',
                              ca: 'Veure balanç IDEAL',
                              gl: 'Ver balance IDEAL',
                            })
                      }
                    />
                  )}
                </div>
              </div>
            </div>
          ) : (
            summary && (
              <MasterySummaryCard
                summary={summary}
                tituloMision={activeMission.titulo}
                hasNextMission={Boolean(nextMissionObj)}
                onPracticeFocused={(errs) => launchSession(activeMission, errs)}
                onReplayFresh={() => launchSession(activeMission)}
                onNextMission={
                  nextMissionObj ? () => launchSession(nextMissionObj) : undefined
                }
                onBackToMap={() => setVista('mapa')}
              />
            )
          )}
        </ChallengeArenaShell>

        <CoEvaluationModal
          isOpen={showCoEvalModal}
          onClose={() => setShowCoEvalModal(false)}
          pilotoNombre={workModeConfig.pilotoNombre}
          copilotoNombre={
            workModeConfig.copilotoNombre ||
            pick({ es: 'Copiloto', eu: 'Kopilotua', ca: 'Copilot', gl: 'Copiloto' })
          }
          miembros={workModeConfig.miembros}
          onConfirmEvaluation={() => {
            gameAudio.playFanfare();
          }}
        />
      </>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <WorkModeSelector
        currentModeConfig={workModeConfig}
        onModeConfigChange={setWorkModeConfig}
        availableStudents={availableStudents}
        hideStudentPii={currentUser.rol === 'alumno'}
        onOpenCoEvaluation={() => setShowCoEvalModal(true)}
      />

      {vistaDocente && isDocente && (
        <MathTeacherPanel cursoInicial={cursoNorm} availableStudents={availableStudents} />
      )}

      {vista === 'mapa' ? (
        <div className="space-y-5">
          <div className="oculux-stage-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div
                  className={`inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider ${
                    isDarkStage ? 'text-indigo-300' : 'text-indigo-700'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>
                    {pick({
                      es: `Laboratorio IDEAL · ${formatCursoLabel(cursoNorm, locale)}`,
                      eu: `IDEAL Laborategia · ${formatCursoLabel(cursoNorm, locale)}`,
                      ca: `Laboratori IDEAL · ${formatCursoLabel(cursoNorm, locale)}`,
                      gl: `Laboratorio IDEAL · ${formatCursoLabel(cursoNorm, locale)}`,
                    })}
                  </span>
                </div>
                <h2 className="text-xl sm:text-3xl font-black">
                  {pick({
                    es: '¡Elige tu Aventura Matemática!',
                    eu: 'Aukeratu zure Matematika-Abentura!',
                    ca: 'Tria la teva Aventura Matemàtica!',
                    gl: 'Elixe a túa Aventura Matemática!',
                  })}
                </h2>
              </div>
              <div className="oculux-stage-subcard rounded-2xl px-4 py-3 text-right">
                <span
                  className="text-[11px] font-bold block"
                  style={{ color: 'var(--stage-muted)' }}
                >
                  {pick({ es: 'Misiones superadas', eu: 'Gainditutako misioak', ca: 'Missions superades', gl: 'Misións superadas' })}
                </span>
                <span
                  className={`text-2xl font-black font-mono tabular-nums ${
                    isDarkStage ? 'text-indigo-300' : 'text-indigo-700'
                  }`}
                >
                  {studentProgress.completedByModule.laboratorio_ideal.length} / 12
                </span>
              </div>
            </div>

            <div
              className="pt-3 border-t flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] font-bold"
              style={{ borderColor: 'var(--stage-border-subtle)' }}
            >
              <span className={isDarkStage ? 'text-emerald-300' : 'text-emerald-700'}>
                {pick({ es: 'M1 · Repaso del curso anterior', eu: 'M1 · Aurreko ikasturtearen errepasoa', ca: 'M1 · Repàs del curs anterior', gl: 'M1 · Repaso do curso anterior' })}
              </span>
              <span className={isDarkStage ? 'text-sky-300' : 'text-sky-700'}>
                {pick({ es: 'M2–M4 · Nivel inicial', eu: 'M2–M4 · Hasierako maila', ca: 'M2–M4 · Nivell inicial', gl: 'M2–M4 · Nivel inicial' })}
              </span>
              <span className={isDarkStage ? 'text-amber-300' : 'text-amber-700'}>
                {pick({ es: 'M5–M8 · Nivel intermedio', eu: 'M5–M8 · Tarteko maila', ca: 'M5–M8 · Nivell intermedi', gl: 'M5–M8 · Nivel intermedio' })}
              </span>
              <span className={isDarkStage ? 'text-rose-300' : 'text-rose-700'}>
                {pick({ es: 'M9–M12 · Desafío avanzado', eu: 'M9–M12 · Erronka aurreratua', ca: 'M9–M12 · Repte avançat', gl: 'M9–M12 · Desafío avanzado' })}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {misiones.map((m) => {
              const mKey = `laboratorio_ideal_${m.numero}`;
              const stars = studentProgress.starsByMissionKey[mKey] || 0;
              const status = getMissionMasteryStatus(studentProgress, 'laboratorio_ideal', m.numero);
              const unlocked = isMissionUnlocked(studentProgress, 'laboratorio_ideal', m.numero, isDocente);

              const entorno: IdealEntornoTipo = m.entorno || 'colegio';
              const EntornoIcon = entorno === 'familia' ? Home : entorno === 'social' ? Users : School;
              const entornoText =
                entorno === 'familia'
                  ? pick({ es: 'En familia', eu: 'Familian', ca: 'En família', gl: 'En familia' })
                  : entorno === 'social'
                  ? pick({ es: 'Con amigos', eu: 'Lagunekin', ca: 'Amb amics', gl: 'Con amigos' })
                  : pick({ es: 'En el cole', eu: 'Eskolan', ca: 'A l’escola', gl: 'No cole' });

              const nivel: IdealNivelEtiqueta =
                m.nivelEtiqueta ||
                (m.numero <= 1 ? 'repaso' : m.numero <= 4 ? 'inicial' : m.numero <= 8 ? 'intermedio' : 'avanzado');
              const nivelText =
                nivel === 'repaso'
                  ? pick({ es: 'Repaso', eu: 'Errepasoa', ca: 'Repàs', gl: 'Repaso' })
                  : nivel === 'inicial'
                  ? pick({ es: 'Inicial', eu: 'Hasiera', ca: 'Inicial', gl: 'Inicial' })
                  : nivel === 'intermedio'
                  ? pick({ es: 'Intermedio', eu: 'Tartekoa', ca: 'Intermedi', gl: 'Intermedio' })
                  : pick({ es: 'Avanzado', eu: 'Aurreratua', ca: 'Avançat', gl: 'Avanzado' });
              const nivelTextClass =
                nivel === 'repaso'
                  ? isDarkStage
                    ? 'text-emerald-300'
                    : 'text-emerald-700'
                  : nivel === 'inicial'
                  ? isDarkStage
                    ? 'text-sky-300'
                    : 'text-sky-700'
                  : nivel === 'intermedio'
                  ? isDarkStage
                    ? 'text-amber-300'
                    : 'text-amber-700'
                  : isDarkStage
                  ? 'text-rose-300'
                  : 'text-rose-700';

              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && launchSession(m)}
                  style={{ borderRadius: 'var(--stage-radius)' }}
                  className={`group text-left p-4 flex flex-col justify-between gap-3.5 ${
                    !unlocked
                      ? 'oculux-stage-subcard opacity-60 cursor-not-allowed'
                      : status === 'dominada'
                      ? 'oculux-stage-option !border-amber-400 cursor-pointer'
                      : status === 'en_progreso'
                      ? 'oculux-stage-option !border-cyan-500 cursor-pointer'
                      : 'oculux-stage-option cursor-pointer'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <IdealThemeIllustration iconKey={m.themeIcon} />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                          <span
                            className="inline-flex items-center gap-1 truncate"
                            style={{ color: 'var(--stage-muted)' }}
                          >
                            <EntornoIcon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isDarkStage ? 'text-indigo-300' : 'text-indigo-600'
                              }`}
                            />
                            <span className="truncate">{entornoText}</span>
                          </span>
                          <span
                            className="font-mono font-black tabular-nums shrink-0"
                            style={{ color: 'var(--stage-muted)' }}
                          >
                            M{m.numero}
                          </span>
                        </div>
                        <div className={`text-[11px] font-black uppercase tracking-wide ${nivelTextClass}`}>
                          {nivelText} · {m.contexto}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h3
                        className={`text-base font-black transition-colors leading-snug ${
                          isDarkStage ? 'group-hover:text-amber-200' : 'group-hover:text-indigo-700'
                        }`}
                      >
                        {m.titulo}
                      </h3>
                      <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--stage-muted)' }}>
                        {m.teaser || m.enunciado}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between pt-3 border-t"
                    style={{ borderColor: 'var(--stage-border-subtle)' }}
                  >
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : isDarkStage
                              ? 'text-slate-700'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    {!unlocked ? (
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-bold"
                        style={{ color: 'var(--stage-muted)' }}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {pick({
                            es: `Supera M${m.numero - 1}`,
                            eu: `Gainditu M${m.numero - 1}`,
                            ca: `Supera M${m.numero - 1}`,
                            gl: `Supera M${m.numero - 1}`,
                          })}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-b-2 text-xs font-black transition-colors ${
                          status === 'dominada'
                            ? 'bg-amber-400 border-amber-600 text-slate-950'
                            : 'bg-indigo-600 group-hover:bg-indigo-500 border-indigo-800 text-white'
                        }`}
                      >
                        {status === 'dominada' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{pick({ es: '¡Superada!', eu: 'Gaindituta!', ca: 'Superada!', gl: 'Superada!' })}</span>
                          </>
                        ) : status === 'en_progreso' ? (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>{pick({ es: 'Continuar', eu: 'Jarraitu', ca: 'Continuar', gl: 'Continuar' })}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{pick({ es: '¡Aventura!', eu: 'Abentura!', ca: 'Aventura!', gl: 'Aventura!' })}</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-indigo-500/40 rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <button
              type="button"
              onClick={() => setVista('mapa')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Misiones',
                  eu: 'Misioak',
                  ca: 'Missions',
                  gl: 'Misións',
                })}
              </span>
            </button>
            <div className="flex items-center gap-3 text-left sm:text-center">
              <IdealThemeIllustration iconKey={activeMission.themeIcon} size="sm" />
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-indigo-300 block">
                  {t('common.mission')} {activeMission.numero} / 12 · {activeMission.contexto}
                </span>
                <h3 className="text-lg font-black font-['Fredoka'] text-white">
                  {activeMission.titulo}
                </h3>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-300 tabular-nums">
              {pick({ es: 'Meta', eu: 'Helburua', ca: 'Meta', gl: 'Meta' })}{' '}
              {masterySettings.porcentajeMinimoDesbloqueo}%
            </span>
          </div>

          {session && <MasteryProgressBar session={session} />}

          {session && !session.completed && currentEntry ? (
            <div className="space-y-5">
              {/* Enunciado */}
              <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-2">
                <div className="text-[11px] font-black uppercase text-amber-300">
                  {currentEntry.isRetry
                    ? pick({
                        es: 'Problema de Refuerzo (nuevos datos, misma estructura)',
                        eu: 'Indartze-problema (datu berriak, egitura bera)',
                        ca: 'Problema de Reforç (noves dades, mateixa estructura)',
                        gl: 'Problema de Reforzo (novos datos, mesma estrutura)',
                      })
                    : pick({
                        es: `Situación Problemática #${session.currentIndex + 1}`,
                        eu: `#${session.currentIndex + 1} Egoera Problematikoa`,
                        ca: `Situació Problemàtica #${session.currentIndex + 1}`,
                        gl: `Situación Problemática #${session.currentIndex + 1}`,
                      })}
                </div>
                <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
                  {activeProblem.enunciado}
                </p>
              </div>

              <AdaptiveScaffoldPanel
                session={session}
                scaffold={currentEntry.challenge.cpaScaffold}
                onRequestHint={!submitted ? handleRequestHint : undefined}
              />

              {/* Herramientas manipulativas opcionales: Bloques Base 10, Recta numérica y Plano/Espacio */}
              {(() => {
                const scaffoldKind = currentEntry?.challenge.cpaScaffold?.kind;
                const templateId = currentEntry?.challenge.templateId || '';
                const smartLineMode: 'saltos' | 'fracciones' =
                  scaffoldKind === 'fraccion' || templateId.includes('frac')
                    ? 'fracciones'
                    : 'saltos';
                const smartGeoTab: 'plano' | 'espacio' =
                  templateId.includes('volumen') || activeProblem.unidadResultado === 'dm³'
                    ? 'espacio'
                    : 'plano';

                return (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setActiveHelperTool((v) => (v === 'base10' ? 'none' : 'base10'));
                          }}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-black border inline-flex items-center gap-2 cursor-pointer transition-all ${
                            activeHelperTool === 'base10'
                              ? 'bg-cyan-500 border-cyan-300 text-slate-950 shadow'
                              : 'bg-slate-900 border-slate-700 text-cyan-300 hover:bg-slate-800'
                          }`}
                        >
                          <Blocks className="w-4 h-4" />
                          <span>{t('mastery.tools.base10')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setActiveHelperTool((v) => (v === 'recta' ? 'none' : 'recta'));
                          }}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-black border inline-flex items-center gap-2 cursor-pointer transition-all ${
                            activeHelperTool === 'recta'
                              ? 'bg-indigo-500 border-indigo-300 text-white shadow'
                              : 'bg-slate-900 border-slate-700 text-indigo-300 hover:bg-slate-800'
                          }`}
                        >
                          <MoveHorizontal className="w-4 h-4" />
                          <span>{glossary.rectaOperaciones.rectaNumerica}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setActiveHelperTool((v) => (v === 'geometria' ? 'none' : 'geometria'));
                          }}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-black border inline-flex items-center gap-2 cursor-pointer transition-all ${
                            activeHelperTool === 'geometria'
                              ? 'bg-emerald-500 border-emerald-300 text-slate-950 shadow'
                              : 'bg-slate-900 border-slate-700 text-emerald-300 hover:bg-slate-800'
                          }`}
                        >
                          <Grid className="w-4 h-4" />
                          <span>{t('mastery.tools.geometrySpace')}</span>
                        </button>
                      </div>
                      <span className="text-[11px] text-slate-400 font-semibold">
                        {t('mastery.selfToolHint')}
                      </span>
                    </div>
                    {activeHelperTool === 'base10' && (
                      <Base10Workbench resetKey={seedBase} />
                    )}
                    {activeHelperTool === 'recta' && (
                      <NumberLineWorkbench resetKey={seedBase} initialMode={smartLineMode} />
                    )}
                    {activeHelperTool === 'geometria' && (
                      <GeometrySpaceWorkbench resetKey={seedBase} initialTab={smartGeoTab} />
                    )}
                  </div>
                );
              })()}

              {/* Paso I: Chips de datos reales vs intrusos */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-cyan-300">
                  1.{' '}
                  {pick({
                    es: 'Identifica los datos REALES (descarta los datos intrusos)',
                    eu: 'Identifikatu BENETAKO datuak (baztertu datu arrotzak)',
                    ca: 'Identifica les dades REALS (descarta les dades intruses)',
                    gl: 'Identifica os datos REAIS (descarta os datos intrusos)',
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  {mixedDataChips.map((chip) => {
                    const active = selectedDataChips.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        disabled={submitted}
                        onClick={() => toggleChip(chip)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border-2 cursor-pointer transition-all ${
                          active
                            ? 'bg-cyan-500 border-cyan-200 text-slate-950'
                            : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>

                {activeProblem.faltaDato && shuffledDatoFaltante && (
                  <div className="pt-2 border-t border-slate-800 space-y-2">
                    <span className="text-xs font-black text-rose-300 block">
                      {pick({
                        es: '¡Atención! Falta un dato para calcular. ¿Cuál falta?',
                        eu: 'Adi! Datu bat falta da kalkulatzeko. Zein falta da?',
                        ca: 'Atenció! Falta una dada per calcular. Quina falta?',
                        gl: 'Atención! Falta un dato para calcular. Cal falta?',
                      })}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {shuffledDatoFaltante.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={submitted}
                          onClick={() => {
                            gameAudio.playPop();
                            setDatoFaltanteIdx(idx);
                            setValidationMsg(null);
                          }}
                          className={`min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                            datoFaltanteIdx === idx
                              ? 'bg-rose-600 border-rose-300 text-white'
                              : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Dibujo para 1º-3º cuando exista escena */}
              {hasDrawingStep && activeProblem.dibujoEscenaId && (
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black uppercase text-amber-300">
                    <ImageIcon className="w-4 h-4" />
                    <span>{t('ideal.chooseDrawing')}</span>
                  </div>
                  <ProblemDrawingSelector
                    sceneId={activeProblem.dibujoEscenaId}
                    params={activeProblem.dibujoParams}
                    seedKey={seedBase}
                    selectedId={selectedDrawing?.option.id || null}
                    onSelect={(option, isCorrect) => {
                      gameAudio.playPop();
                      setSelectedDrawing({ option, isCorrect });
                      setValidationMsg(null);
                    }}
                  />
                </div>
              )}

              {/* Paso E: Esquema CPA */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-indigo-300">
                  2.{' '}
                  {pick({
                    es: 'Elige el Esquema Visual CPA que modela el problema',
                    eu: 'Aukeratu problema modelatzen duen CPA Ikus-eskema',
                    ca: 'Tria l’Esquema Visual CPA que modela el problema',
                    gl: 'Elixe o Esquema Visual CPA que modela o problema',
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {shuffledEsquemas.map((esq) => {
                    const active = selectedEsquema === esq.tipo;
                    return (
                      <button
                        key={esq.tipo}
                        type="button"
                        disabled={submitted}
                        onClick={() => {
                          gameAudio.playPop();
                          setSelectedEsquema(esq.tipo);
                          setValidationMsg(null);
                        }}
                        className={`text-left rounded-2xl p-3 border-2 space-y-2 cursor-pointer transition-all ${
                          active
                            ? 'bg-indigo-950/60 border-indigo-400'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-white">{esq.nombre}</span>
                          {active && <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0" />}
                        </div>
                        <IdealSchemaSvg
                          tipo={esq.tipo}
                          etiquetas={activeProblem.esquemaEtiquetas}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paso A: Operación */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300">
                  3.{' '}
                  {pick({
                    es: 'Selecciona la operación y resultado exacto',
                    eu: 'Hautatu eragiketa eta emaitza zehatza',
                    ca: 'Selecciona l’operació i el resultat exacte',
                    gl: 'Selecciona a operación e resultado exacto',
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {shuffledOperacion.options.map((op, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={submitted}
                      onClick={() => {
                        gameAudio.playPop();
                        setOperacionIdx(idx);
                        setValidationMsg(null);
                      }}
                      className={`min-h-[48px] p-3.5 rounded-xl border-2 text-left text-xs sm:text-sm font-mono font-black tabular-nums cursor-pointer ${
                        operacionIdx === idx
                          ? 'bg-emerald-600 border-emerald-300 text-white'
                          : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>

              {!submitted && validationMsg && (
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-400/50 text-xs font-bold text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{validationMsg}</span>
                </div>
              )}

              {!submitted ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSubmitIdealChallenge}
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
                  >
                    {pick({
                      es: 'Comprobar Problema IDEAL',
                      eu: 'IDEAL Problema Egiaztatu',
                      ca: 'Comprovar Problema IDEAL',
                      gl: 'Comprobar Problema IDEAL',
                    })}
                  </button>
                </div>
              ) : (
                <CpaErrorScaffoldCard
                  isCorrect={Boolean(session.lastAnswerCorrect)}
                  explanation={validationMsg || currentEntry.challenge.explicacionCpa}
                  scaffold={currentEntry.challenge.cpaScaffold}
                  requeuedVariant={session.lastRequeuedVariant}
                  onNext={handleNextChallenge}
                  nextLabel={
                    session.currentIndex + 1 < session.queue.length
                      ? pick({
                          es: 'Siguiente problema',
                          eu: 'Hurrengo problema',
                          ca: 'Següent problema',
                          gl: 'Seguinte problema',
                        })
                      : pick({
                          es: 'Ver balance IDEAL',
                          eu: 'Ikusi IDEAL balantzea',
                          ca: 'Veure balanç IDEAL',
                          gl: 'Ver balance IDEAL',
                        })
                  }
                />
              )}
            </div>
          ) : (
            summary && (
              <MasterySummaryCard
                summary={summary}
                tituloMision={activeMission.titulo}
                hasNextMission={Boolean(nextMissionObj)}
                onPracticeFocused={(errs) => launchSession(activeMission, errs)}
                onReplayFresh={() => launchSession(activeMission)}
                onNextMission={
                  nextMissionObj ? () => launchSession(nextMissionObj) : undefined
                }
                onBackToMap={() => setVista('mapa')}
              />
            )
          )}
        </div>
      )}

      <WorkbookPrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        cursoActual={cursoNorm}
        defaultModulo="laboratorio_ideal"
        defaultMissionNumber={activeMission.numero}
        currentUser={currentUser}
        allowedStudentModules={allowedStudentModules}
        allowedCourses={allowedCourses}
        schoolName={schoolName}
        classroomName={classroomName}
      />

      <CoEvaluationModal
        isOpen={showCoEvalModal}
        onClose={() => setShowCoEvalModal(false)}
        pilotoNombre={workModeConfig.pilotoNombre}
        copilotoNombre={
          workModeConfig.copilotoNombre ||
          pick({ es: 'Copiloto', eu: 'Kopilotua', ca: 'Copilot', gl: 'Copiloto' })
        }
        miembros={workModeConfig.miembros}
        onConfirmEvaluation={() => {
          gameAudio.playFanfare();
        }}
      />
    </div>
  );
};
