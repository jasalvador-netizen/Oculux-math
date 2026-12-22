import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Compass,
  Dices,
  Eye,
  FileText,
  HelpCircle,
  Lightbulb,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { normalizeCursoPrimaria, type ModuloMatematicasId } from '../data/math';
import { formatCursoLabel, useTranslation } from '../i18n';
import { type GradoSemaforo, type ModoTrabajo, type Usuario } from '../types/assessment';
import { getRolesPorModo } from './WorkModeSelector';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';
import {
  buildIngenioPuzzles,
  type IngenioGridLayout,
  type IngenioPuzzle,
  type IngenioSymmetrySpec,
} from '../utils/ingenioPuzzles';
import {
  ALL_MATH_MODULES,
  buildWorkbookQrCatalog,
  decodeWorkbookQrToken,
  encodeWorkbookQrToken,
  generateTwinWorkbookExercise,
  type WorkbookQrExerciseItem,
  type WorkbookQrPayload,
} from '../utils/workbookPrintBuilder';
import {
  buildAttachedWorkModel,
  findPaperWorksheetSessionByToken,
  type AttachedWorkModel,
} from '../data/math/workModels';
import { WorkModelStudentCard } from './math/WorkModelComponents';

function extractWorkModelIdFromRawInput(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return new URL(trimmed).searchParams.get('wm');
    }
    const match = trimmed.match(/[?&]wm=([^&#\s]+)/i);
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

export interface WorkbookAssistantSyncPayload {
  modId: ModuloMatematicasId;
  grado: Exclude<GradoSemaforo, null>;
  studentNames: string[];
  modoTrabajo: ModoTrabajo;
  scorePct: number;
}

export interface WorkbookQrAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialToken?: string | null;
  initialWorkModelId?: string | null;
  defaultCurso?: string;
  defaultModulo?: ModuloMatematicasId;
  defaultMissionNumber?: number;
  authorizedModules?: ModuloMatematicasId[];
  currentUser?: Usuario | null;
  availableStudents?: Usuario[];
  trimestreActual?: number;
  activeAulaId?: string;
  onSyncWorkbookResult?: (params: WorkbookAssistantSyncPayload) => void;
}

interface BarcodeDetectorLike {
  detect(source: ImageBitmapSource): Promise<Array<{ rawValue?: string }>>;
}

function normalizeAnswerCompare(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/,/g, '.')
    .replace(/\s+/g, ' ');
}

function answersMatch(studentRaw: string, expectedRaw: string): boolean {
  const s = normalizeAnswerCompare(studentRaw);
  const e = normalizeAnswerCompare(expectedRaw);
  if (!s) return false;
  if (s === e) return true;
  const eNum = e.match(/^-?\d+(?:\.\d+)?/);
  const sNum = s.match(/^-?\d+(?:\.\d+)?/);
  if (eNum && sNum && s === sNum[0] && e.startsWith(eNum[0])) {
    return Number(sNum[0]) === Number(eNum[0]);
  }
  if (e.includes('imposible') && s.includes('imposible')) return true;
  if (
    e.includes('posible') &&
    !e.includes('imposible') &&
    s.includes('posible') &&
    !s.includes('imposible')
  ) {
    return true;
  }
  return false;
}

function scoreToGrado(scorePct: number): Exclude<GradoSemaforo, null> {
  if (scorePct >= 90) return 'Verde';
  if (scorePct >= 70) return 'Amarillo';
  if (scorePct >= 50) return 'Naranja';
  return 'Rojo';
}

function mapModIdToCompEvidence(modId: ModuloMatematicasId): {
  compId: string;
  evIndex: number;
} {
  switch (modId) {
    case 'laboratorio_ideal':
      return { compId: 'lengua_ce3', evIndex: 0 };
    case 'salon_juegos':
      return { compId: 'lengua_ce3', evIndex: 1 };
    case 'flash_numerico':
      return { compId: 'lengua_ce6', evIndex: 0 };
    case 'detective_imposibles':
      return { compId: 'lengua_ce6', evIndex: 1 };
    case 'maestro_numero':
    default:
      return { compId: 'lengua_ce5', evIndex: 0 };
  }
}

const InteractiveSymmetryBoard: React.FC<{
  spec: IngenioSymmetrySpec;
  selectedPoints: [number, number][];
  showSolution: boolean;
  onTogglePoint: (pt: [number, number]) => void;
}> = ({ spec, selectedPoints, showSolution, onTogglePoint }) => {
  const step = spec.cols <= 7 ? 28 : 24;
  const padX = 18;
  const padY = 18;
  const w = (spec.cols - 1) * step + padX * 2;
  const h = (spec.rows - 1) * step + padY * 2;
  const ptX = (c: number) => padX + c * step;
  const ptY = (r: number) => padY + r * step;

  const isSelected = (c: number, r: number) =>
    selectedPoints.some(([sc, sr]) => sc === c && sr === r);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full max-w-[270px] h-auto mx-auto block select-none"
      role="img"
      aria-label="Dot grid symmetry board"
    >
      {Array.from({ length: spec.cols }).map((_, c) => (
        <line
          key={`vc-${c}`}
          x1={ptX(c)}
          y1={padY}
          x2={ptX(c)}
          y2={h - padY}
          stroke="#E2E8F0"
          strokeWidth="0.9"
        />
      ))}
      {Array.from({ length: spec.rows }).map((_, r) => (
        <line
          key={`hr-${r}`}
          x1={padX}
          y1={ptY(r)}
          x2={w - padX}
          y2={ptY(r)}
          stroke="#E2E8F0"
          strokeWidth="0.9"
        />
      ))}

      <line
        x1={ptX(spec.midCol)}
        y1={padY - 8}
        x2={ptX(spec.midCol)}
        y2={h - padY + 8}
        stroke="#DC2626"
        strokeWidth="2.2"
        strokeDasharray="4 3"
      />

      <polyline
        points={spec.leftVertices.map(([c, r]) => `${ptX(c)},${ptY(r)}`).join(' ')}
        fill="none"
        stroke="#0F172A"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {spec.leftVertices.map(([c, r], idx) => (
        <circle key={`lv-${idx}`} cx={ptX(c)} cy={ptY(r)} r="3.8" fill="#0F172A" />
      ))}

      {showSolution && (
        <>
          <polyline
            points={spec.rightVerticesExpected.map(([c, r]) => `${ptX(c)},${ptY(r)}`).join(' ')}
            fill="none"
            stroke="#059669"
            strokeWidth="2.4"
            strokeDasharray="4 2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {spec.rightVerticesExpected.map(([c, r], idx) => (
            <circle key={`sol-${idx}`} cx={ptX(c)} cy={ptY(r)} r="3.4" fill="#059669" />
          ))}
        </>
      )}

      {selectedPoints.length > 1 && (
        <polyline
          points={selectedPoints.map(([c, r]) => `${ptX(c)},${ptY(r)}`).join(' ')}
          fill="none"
          stroke="#2563EB"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {Array.from({ length: spec.rows }).map((_, r) =>
        Array.from({ length: spec.cols }).map((__, c) => {
          const isAxis = c === spec.midCol;
          const isRightInteractive = c >= spec.midCol;
          const active = isSelected(c, r);
          return (
            <g key={`dot-${c}-${r}`}>
              <circle
                cx={ptX(c)}
                cy={ptY(r)}
                r={active ? 5.2 : isAxis ? 2.6 : 2.3}
                fill={active ? '#2563EB' : isAxis ? '#DC2626' : '#64748B'}
              />
              {isRightInteractive && (
                <circle
                  cx={ptX(c)}
                  cy={ptY(r)}
                  r={11}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => onTogglePoint([c, r])}
                />
              )}
            </g>
          );
        })
      )}
    </svg>
  );
};

export const WorkbookQrAssistantModal: React.FC<WorkbookQrAssistantModalProps> = ({
  isOpen,
  onClose,
  initialToken,
  initialWorkModelId,
  defaultCurso = '2º Primaria',
  defaultModulo = 'maestro_numero',
  defaultMissionNumber = 1,
  authorizedModules = ALL_MATH_MODULES,
  currentUser,
  availableStudents = [],
  trimestreActual = 1,
  activeAulaId,
  onSyncWorkbookResult,
}) => {
  const { locale, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();

  const fallbackPayload = useMemo<WorkbookQrPayload>(() => {
    const auth = authorizedModules.length > 0 ? authorizedModules : [...ALL_MATH_MODULES];
    return {
      v: 1,
      c: normalizeCursoPrimaria(defaultCurso),
      sc: 'modulo',
      om: 'modules',
      m: auth.includes(defaultModulo) ? defaultModulo : auth[0],
      mn: defaultMissionNumber || 1,
      ex: 12,
      s: 7,
      ii: true,
      ic: 4,
      ip: 'workbook_end',
      auth,
    };
  }, [authorizedModules, defaultCurso, defaultModulo, defaultMissionNumber]);

  const [payload, setPayload] = useState<WorkbookQrPayload>(() => {
    if (initialToken) {
      const parsed = decodeWorkbookQrToken(initialToken);
      if (parsed) return parsed;
    }
    return fallbackPayload;
  });
  const [codeInput, setCodeInput] = useState<string>(() =>
    encodeWorkbookQrToken(
      (initialToken && decodeWorkbookQrToken(initialToken)) || fallbackPayload
    )
  );
  const [scannedWorkModelId, setScannedWorkModelId] = useState<string | null>(
    () => initialWorkModelId || extractWorkModelIdFromRawInput(initialToken)
  );
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeSuccessMsg, setCodeSuccessMsg] = useState<string | null>(null);

  // Camera QR scanner state & refs
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerStatus, setScannerStatus] = useState<'idle' | 'starting' | 'active' | 'error'>('idle');
  const [scannerError, setScannerError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCameraScanner = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => {
        try {
          tr.stop();
        } catch {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.srcObject = null;
      } catch {}
    }
    setScannerOpen(false);
    setScannerStatus('idle');
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopCameraScanner();
      return;
    }
    const next = (initialToken && decodeWorkbookQrToken(initialToken)) || fallbackPayload;
    setPayload(next);
    setCodeInput(encodeWorkbookQrToken(next));
    setScannedWorkModelId(initialWorkModelId || extractWorkModelIdFromRawInput(initialToken));
    setCodeError(null);
    setCodeSuccessMsg(null);
  }, [isOpen, initialToken, initialWorkModelId, fallbackPayload, stopCameraScanner]);

  useEffect(() => {
    return () => {
      stopCameraScanner();
    };
  }, [stopCameraScanner]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopCameraScanner();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, stopCameraScanner]);

  const catalog = useMemo(() => buildWorkbookQrCatalog(payload, locale), [payload, locale]);

  const attachedWorkModel = useMemo<AttachedWorkModel | null>(() => {
    const savedSession =
      findPaperWorksheetSessionByToken(catalog.token) ||
      findPaperWorksheetSessionByToken(codeInput);
    if (savedSession?.workModel) return savedSession.workModel;
    if (scannedWorkModelId) {
      return buildAttachedWorkModel({
        modelId: scannedWorkModelId,
        moduleId: payload.m,
      });
    }
    return null;
  }, [catalog.token, codeInput, scannedWorkModelId, payload.m]);

  const fallbackIngenioPuzzles = useMemo(
    () =>
      catalog.ingenioGroups.length > 0
        ? []
        : buildIngenioPuzzles({
            curso: payload.c,
            locale,
            count: 4,
            seed: payload.s + 909,
          }),
    [catalog.ingenioGroups.length, payload.c, payload.s, locale]
  );

  // Default to the numbered workbook activities when available so `?workbook=...` lands directly on 1, 2, 3...
  const [activeTab, setActiveTab] = useState<'missions' | 'ingenio'>(() =>
    catalog.missions.length > 0 ? 'missions' : 'ingenio'
  );

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(catalog.missions.length > 0 ? 'missions' : 'ingenio');
  }, [isOpen, catalog.token, catalog.missions.length]);

  // Rincón de Ingenio state
  const [selectedIngenioGroupIdx, setSelectedIngenioGroupIdx] = useState(0);
  const [selectedPuzzleIdx, setSelectedPuzzleIdx] = useState(0);
  const [showPuzzleHint, setShowPuzzleHint] = useState(false);
  const [showPuzzleSolution, setShowPuzzleSolution] = useState(false);
  const [cellAnswers, setCellAnswers] = useState<Record<string, string>>({});
  const [symmetryPoints, setSymmetryPoints] = useState<[number, number][]>([]);
  const [puzzleCheckResult, setPuzzleCheckResult] = useState<{
    ok: boolean;
    message: string;
    wrongKeys: string[];
  } | null>(null);

  // Mission activities state
  const [selectedMissionKey, setSelectedMissionKey] = useState<string>(
    () => catalog.missions[0]?.key || ''
  );
  const [selectedActivityNum, setSelectedActivityNum] = useState<number>(1);
  const [missionAnswerInput, setMissionAnswerInput] = useState<string>('');
  const [showMissionHint, setShowMissionHint] = useState<boolean>(false);
  const [showMissionAnswer, setShowMissionAnswer] = useState<boolean>(false);
  const [missionCheckState, setMissionCheckState] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [missionAttempts, setMissionAttempts] = useState<number>(0);

  // Per-exercise verification log across the loaded workbook
  const [verifiedMap, setVerifiedMap] = useState<
    Record<string, { ok: boolean; attempts: number }>
  >({});

  // Inline twin micro-challenge ("Practicar uno parecido")
  const [twinExercise, setTwinExercise] = useState<WorkbookQrExerciseItem | null>(null);
  const [twinSeedCounter, setTwinSeedCounter] = useState<number>(1);
  const [twinAnswerInput, setTwinAnswerInput] = useState<string>('');
  const [twinShowHint, setTwinShowHint] = useState<boolean>(false);
  const [twinShowAnswer, setTwinShowAnswer] = useState<boolean>(false);
  const [twinCheckState, setTwinCheckState] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [twinAttempts, setTwinAttempts] = useState<number>(0);

  // Cooperative mode (optional team pairing inside the Workbook Assistant without altering Modo Copiloto)
  const [showTeamPanel, setShowTeamPanel] = useState<boolean>(false);
  const [modoTrabajo, setModoTrabajo] = useState<ModoTrabajo>('individual');
  const [teamMemberNames, setTeamMemberNames] = useState<string[]>(() => {
    const baseName = currentUser
      ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
      : '';
    return baseName ? [baseName] : [];
  });
  const [customTeammateInput, setCustomTeammateInput] = useState<string>('');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    const baseName = `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim();
    if (!baseName) return;
    setTeamMemberNames((prev) => (prev.length === 0 ? [baseName] : prev));
  }, [currentUser]);

  useEffect(() => {
    setSelectedIngenioGroupIdx(0);
    setSelectedPuzzleIdx(0);
    if (catalog.missions.length > 0) {
      setSelectedMissionKey(catalog.missions[0].key);
    }
    setSelectedActivityNum(1);
    setVerifiedMap({});
    setSyncNotice(null);
  }, [catalog.token, catalog.missions]);

  const activeIngenioList: IngenioPuzzle[] = useMemo(() => {
    if (catalog.ingenioGroups.length > 0) {
      const grp = catalog.ingenioGroups[selectedIngenioGroupIdx] || catalog.ingenioGroups[0];
      return grp?.puzzles || [];
    }
    return fallbackIngenioPuzzles;
  }, [catalog.ingenioGroups, selectedIngenioGroupIdx, fallbackIngenioPuzzles]);

  const activePuzzle: IngenioPuzzle | undefined =
    activeIngenioList[selectedPuzzleIdx] || activeIngenioList[0];

  useEffect(() => {
    setShowPuzzleHint(false);
    setShowPuzzleSolution(false);
    setCellAnswers({});
    setSymmetryPoints([]);
    setPuzzleCheckResult(null);
  }, [activePuzzle?.id, catalog.token]);

  const activeMission = useMemo(
    () => catalog.missions.find((m) => m.key === selectedMissionKey) || catalog.missions[0],
    [catalog.missions, selectedMissionKey]
  );

  const activeEntry = useMemo(
    () =>
      activeMission?.answers.find((a) => a.exerciseNumber === selectedActivityNum) ||
      activeMission?.answers[0],
    [activeMission, selectedActivityNum]
  );

  useEffect(() => {
    setMissionAnswerInput('');
    setShowMissionHint(false);
    setShowMissionAnswer(false);
    setMissionCheckState('idle');
    setMissionAttempts(0);
    setTwinExercise(null);
    setTwinAnswerInput('');
    setTwinShowHint(false);
    setTwinShowAnswer(false);
    setTwinCheckState('idle');
    setTwinAttempts(0);
  }, [selectedMissionKey, selectedActivityNum]);

  const handleDecodedTokenFromQr = useCallback(
    (rawScanned: string) => {
      const parsed = decodeWorkbookQrToken(rawScanned);
      if (!parsed) return false;
      const canonical = encodeWorkbookQrToken(parsed);
      setPayload(parsed);
      setCodeInput(canonical);
      setScannedWorkModelId(extractWorkModelIdFromRawInput(rawScanned));
      setCodeError(null);
      setCodeSuccessMsg(
        pick({
          es: `Cuaderno ${canonical} vinculado correctamente.`,
          eu: `${canonical} koadernoa behar bezala lotu da.`,
          ca: `Quadern ${canonical} vinculat correctament.`,
          gl: `Caderno ${canonical} vinculado correctamente.`,
        })
      );
      stopCameraScanner();
      return true;
    },
    [pick, stopCameraScanner]
  );

  const startCameraScanner = async () => {
    setCodeError(null);
    setCodeSuccessMsg(null);
    setScannerError(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setScannerOpen(true);
      setScannerStatus('error');
      setScannerError(
        pick({
          es: 'Este navegador no permite acceso a la cámara. Introduce el código corto del cuaderno arriba.',
          eu: 'Nabigatzaile honek ez du kamerarako sarbiderik uzten. Sartu goian koadernoaren kode laburra.',
          ca: 'Aquest navegador no permet accedir a la càmera. Introdueix el codi curt del quadern a dalt.',
          gl: 'Este navegador non permite acceso á cámara. Introduce o código curto do caderno arriba.',
        })
      );
      return;
    }

    setScannerOpen(true);
    setScannerStatus('starting');

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        stopCameraScanner();
        return;
      }
      video.srcObject = stream;
      await video.play();
      setScannerStatus('active');

      const BarcodeDetectorCtor = (
        window as unknown as {
          BarcodeDetector?: new (opts?: { formats?: string[] }) => BarcodeDetectorLike;
        }
      ).BarcodeDetector;
      const detector = BarcodeDetectorCtor
        ? new BarcodeDetectorCtor({ formats: ['qr_code'] })
        : null;

      let lastScanMs = 0;
      const scanFrame = async (now: number) => {
        if (!streamRef.current || !videoRef.current) return;
        const vid = videoRef.current;
        if (now - lastScanMs >= 160 && vid.readyState >= 2 && vid.videoWidth > 0) {
          lastScanMs = now;
          try {
            if (detector) {
              const detected = await detector.detect(vid);
              for (const item of detected) {
                if (item.rawValue && handleDecodedTokenFromQr(item.rawValue)) {
                  return;
                }
              }
            }
          } catch {
            // Fall through to jsQR canvas decode
          }

          const canvas = canvasRef.current;
          if (canvas) {
            const w = Math.min(640, vid.videoWidth);
            const h = Math.round((vid.videoHeight / vid.videoWidth) * w);
            if (w > 0 && h > 0) {
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(vid, 0, 0, w, h);
                const imageData = ctx.getImageData(0, 0, w, h);
                const qr = jsQR(imageData.data, w, h, {
                  inversionAttempts: 'dontInvert',
                });
                if (qr?.data && handleDecodedTokenFromQr(qr.data)) {
                  return;
                }
              }
            }
          }
        }
        if (streamRef.current) {
          rafRef.current = window.requestAnimationFrame((t) => {
            void scanFrame(t);
          });
        }
      };

      rafRef.current = window.requestAnimationFrame((t) => {
        void scanFrame(t);
      });
    } catch {
      setScannerStatus('error');
      setScannerError(
        pick({
          es: 'No se pudo abrir la cámara (permiso denegado o cámara ocupada). Puedes escribir el código corto OCX-... arriba.',
          eu: 'Ezin izan da kamera ireki (baimena ukatua edo kamera okupatuta). Goian OCX-... kode laburra idatz dezakezu.',
          ca: 'No s’ha pogut obrir la càmera (permís denegat o càmera ocupada). Pots escriure el codi curt OCX-... a dalt.',
          gl: 'Non se puido abrir a cámara (permiso denegado ou cámara ocupada). Podes escribir o código curto OCX-... arriba.',
        })
      );
    }
  };

  const targetTeamSize =
    modoTrabajo === 'cuarteto' ? 4 : modoTrabajo === 'trio' ? 3 : modoTrabajo === 'copiloto' ? 2 : 1;

  const cooperativeRoles = getRolesPorModo(modoTrabajo, locale);

  const handleSelectMode = (nextModo: ModoTrabajo) => {
    setModoTrabajo(nextModo);
    const maxSize =
      nextModo === 'cuarteto' ? 4 : nextModo === 'trio' ? 3 : nextModo === 'copiloto' ? 2 : 1;
    setTeamMemberNames((prev) => {
      const baseName = currentUser
        ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
        : '';
      const clean = prev.length > 0 ? prev.slice(0, maxSize) : baseName ? [baseName] : [];
      return clean;
    });
  };

  const handleToggleTeamStudent = (studentFullName: string) => {
    const clean = studentFullName.trim();
    if (!clean) return;
    setTeamMemberNames((prev) => {
      if (prev.some((n) => n.toLowerCase() === clean.toLowerCase())) {
        return prev.filter((n) => n.toLowerCase() !== clean.toLowerCase());
      }
      if (prev.length >= targetTeamSize) {
        return [...prev.slice(0, targetTeamSize - 1), clean];
      }
      return [...prev, clean];
    });
  };

  const handleAddCustomTeammate = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customTeammateInput.trim();
    if (!clean) return;
    setTeamMemberNames((prev) => {
      if (prev.some((n) => n.toLowerCase() === clean.toLowerCase())) return prev;
      if (prev.length >= targetTeamSize) {
        return [...prev.slice(0, targetTeamSize - 1), clean];
      }
      return [...prev, clean];
    });
    setCustomTeammateInput('');
  };

  const handleLoadCode = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeSuccessMsg(null);
    const parsed = decodeWorkbookQrToken(codeInput);
    if (!parsed) {
      setCodeError(
        pick({
          es: 'Código no reconocido. Usa el código corto del cuaderno (ej. OCX-3M0F-492) o pega el enlace del QR.',
          eu: 'Kode ezezaguna. Erabili koadernoko kode laburra (adib. OCX-3M0F-492) edo itsatsi QR esteka.',
          ca: 'Codi no reconegut. Fes servir el codi curt del quadern (p. ex. OCX-3M0F-492) o enganxa l’enllaç del QR.',
          gl: 'Código non recoñecido. Usa o código curto do caderno (ex. OCX-3M0F-492) ou pega a ligazón do QR.',
        })
      );
      return;
    }
    const canonical = encodeWorkbookQrToken(parsed);
    setCodeError(null);
    setPayload(parsed);
    setCodeInput(canonical);
    setScannedWorkModelId(extractWorkModelIdFromRawInput(codeInput));
    setCodeSuccessMsg(
      pick({
        es: `Cuaderno ${canonical} cargado.`,
        eu: `${canonical} koadernoa kargatuta.`,
        ca: `Quadern ${canonical} carregat.`,
        gl: `Caderno ${canonical} cargado.`,
      })
    );
  };

  const handleCheckPuzzle = () => {
    if (!activePuzzle) return;
    const wrongKeys: string[] = [];
    let totalEditable = 0;

    if (activePuzzle.interactive.type === 'pyramid') {
      const { rows, solutionRows } = activePuzzle.interactive;
      rows.forEach((row, rIdx) => {
        row.forEach((val, cIdx) => {
          if (val === null) {
            totalEditable += 1;
            const k = `${rIdx}-${cIdx}`;
            const userVal = normalizeAnswerCompare(cellAnswers[k] || '');
            if (userVal !== String(solutionRows[rIdx][cIdx])) {
              wrongKeys.push(k);
            }
          }
        });
      });
    } else if (
      activePuzzle.interactive.type === 'magic_square' ||
      activePuzzle.interactive.type === 'sudoku' ||
      activePuzzle.interactive.type === 'kenken'
    ) {
      const gridSpec: IngenioGridLayout = activePuzzle.interactive;
      gridSpec.givens.forEach((row, rIdx) => {
        row.forEach((val, cIdx) => {
          if (val === null) {
            totalEditable += 1;
            const k = `${rIdx}-${cIdx}`;
            const userVal = normalizeAnswerCompare(cellAnswers[k] || '');
            const expectedVal = normalizeAnswerCompare(gridSpec.solution[rIdx][cIdx]);
            if (userVal !== expectedVal) {
              wrongKeys.push(k);
            }
          }
        });
      });
    } else if (activePuzzle.interactive.type === 'symbols') {
      activePuzzle.interactive.symbols.forEach((sym) => {
        totalEditable += 1;
        const userVal = normalizeAnswerCompare(cellAnswers[sym.key] || '');
        if (userVal !== String(sym.expected)) {
          wrongKeys.push(sym.key);
        }
      });
    } else if (activePuzzle.interactive.type === 'dice_digits') {
      const diceSpec = activePuzzle.interactive;
      const totalSlots = diceSpec.slotsPerSide * 2;
      const enteredDigits: number[] = [];
      const invalidKeys: string[] = [];

      for (let i = 0; i < totalSlots; i += 1) {
        const k = `dice-${i}`;
        const raw = (cellAnswers[k] || '').trim();
        const num = Number(raw);
        if (!/^[1-6]$/.test(raw) || !Number.isInteger(num)) {
          invalidKeys.push(k);
        } else {
          enteredDigits.push(num);
        }
      }

      if (invalidKeys.length > 0) {
        setPuzzleCheckResult({
          ok: false,
          wrongKeys: invalidKeys,
          message: pick({
            es: 'Rellena cada casilla con una cifra del 1 al 6 de los dados mostrados.',
            eu: 'Bete lauki bakoitza erakutsitako dadoetako 1etik 6rako zifra batekin.',
            ca: 'Omple cada casella amb una xifra de l’1 al 6 dels daus mostrats.',
            gl: 'Enche cada casa cunha cifra do 1 ao 6 dos dados mostrados.',
          }),
        });
        return;
      }

      const availableCounts = new Map<number, number>();
      diceSpec.dice.forEach((d) => availableCounts.set(d, (availableCounts.get(d) || 0) + 1));
      const overusedKeys: string[] = [];
      enteredDigits.forEach((d, idx) => {
        const rem = availableCounts.get(d) || 0;
        if (rem <= 0) {
          overusedKeys.push(`dice-${idx}`);
        } else {
          availableCounts.set(d, rem - 1);
        }
      });

      if (overusedKeys.length > 0) {
        setPuzzleCheckResult({
          ok: false,
          wrongKeys: overusedKeys,
          message: pick({
            es: `Debes usar exactamente los dados [${diceSpec.dice.join(', ')}] sin repetir ni añadir otros.`,
            eu: `Zehazki [${diceSpec.dice.join(', ')}] dadoak erabili behar dituzu.`,
            ca: `Has de fer servir exactament els daus [${diceSpec.dice.join(', ')}].`,
            gl: `Debes usar exactamente os dados [${diceSpec.dice.join(', ')}].`,
          }),
        });
        return;
      }

      const leftVal = Number(enteredDigits.slice(0, diceSpec.slotsPerSide).join(''));
      const rightVal = Number(enteredDigits.slice(diceSpec.slotsPerSide).join(''));
      const stuRes = diceSpec.op === '+' ? leftVal + rightVal : leftVal - rightVal;
      const isOptimal =
        diceSpec.goalKind === 'max_sum'
          ? stuRes === diceSpec.bestResult
          : Math.abs(stuRes - (diceSpec.targetValue ?? 0)) ===
            Math.abs(diceSpec.bestResult - (diceSpec.targetValue ?? 0));

      if (isOptimal) {
        setPuzzleCheckResult({
          ok: true,
          wrongKeys: [],
          message: pick({
            es: `¡Colocación óptima! ${leftVal} ${diceSpec.op} ${rightVal} = ${stuRes}.`,
            eu: `Kokapen bikaina! ${leftVal} ${diceSpec.op} ${rightVal} = ${stuRes}.`,
            ca: `Col·locació òptima! ${leftVal} ${diceSpec.op} ${rightVal} = ${stuRes}.`,
            gl: `Colocación óptima! ${leftVal} ${diceSpec.op} ${rightVal} = ${stuRes}.`,
          }),
        });
      } else {
        setPuzzleCheckResult({
          ok: false,
          wrongKeys: Array.from({ length: totalSlots }, (_, i) => `dice-${i}`),
          message:
            diceSpec.goalKind === 'max_sum'
              ? pick({
                  es: `Con esa colocación sumas ${stuRes}, pero aún puedes lograr un total mayor reordenando las cifras.`,
                  eu: `Horrela ${stuRes} lortzen duzu, baina zifrak berrantolatuta gehiago lor dezakezu.`,
                  ca: `Amb aquesta col·locació sumes ${stuRes}, però pots aconseguir un total més gran reordenant les xifres.`,
                  gl: `Con esa colocación sumas ${stuRes}, pero aínda podes lograr un total maior reordenando as cifras.`,
                })
              : pick({
                  es: `Tu resultado es ${stuRes}, pero existe una combinación aún más cercana a ${diceSpec.targetValue}.`,
                  eu: `Zure emaitza ${stuRes} da, baina bada ${diceSpec.targetValue} zenbakitik gertuago dagoen aukera bat.`,
                  ca: `El teu resultat és ${stuRes}, però hi ha una combinació encara més propera a ${diceSpec.targetValue}.`,
                  gl: `O teu resultado é ${stuRes}, pero hai unha combinación aínda máis próxima a ${diceSpec.targetValue}.`,
                }),
        });
      }
      return;
    } else if (activePuzzle.interactive.type === 'symmetry') {
      const symLayout = activePuzzle.interactive;
      const expectedSet = new Set(
        symLayout.spec.rightVerticesExpected
          .filter(([c]) => c !== symLayout.spec.midCol)
          .map(([c, r]) => `${c},${r}`)
      );
      const stuSet = new Set(
        symmetryPoints
          .filter(([c]) => c !== symLayout.spec.midCol)
          .map(([c, r]) => `${c},${r}`)
      );
      totalEditable = expectedSet.size;
      let missingOrExtra = 0;
      expectedSet.forEach((pt) => {
        if (!stuSet.has(pt)) missingOrExtra += 1;
      });
      stuSet.forEach((pt) => {
        if (!expectedSet.has(pt)) missingOrExtra += 1;
      });
      if (missingOrExtra === 0 && stuSet.size > 0) {
        setPuzzleCheckResult({
          ok: true,
          wrongKeys: [],
          message: pick({
            es: '¡Simetría perfecta! Todos los vértices reflejados coinciden con el eje.',
            eu: 'Simetria perfektua! Islatutako erpin guztiak ardatzarekin bat datoz.',
            ca: 'Simetria perfecta! Tots els vèrtexs reflectits coincideixen amb l’eix.',
            gl: 'Simetría perfecta! Todos os vértices reflectidos coinciden co eixo.',
          }),
        });
      } else {
        setPuzzleCheckResult({
          ok: false,
          wrongKeys: ['sym'],
          message: pick({
            es: 'Falta algún vértice o hay un punto desplazado. Pulsa «Pedir pista inicial» para contar la distancia al eje rojo.',
            eu: 'Erpinen bat falta da edo puntu bat lekuz kanpo dago. Sakatu «Eskatu hasierako pista» distantzia kontatzeko.',
            ca: 'Falta algun vèrtex o hi ha un punt desplaçat. Prem «Demana pista inicial» per comptar la distància a l’eix vermell.',
            gl: 'Falta algún vértice ou hai un punto desprazado. Preme «Pedir pista inicial» para contar a distancia ao eixo vermello.',
          }),
        });
      }
      return;
    }

    if (wrongKeys.length === 0 && totalEditable > 0) {
      setPuzzleCheckResult({
        ok: true,
        wrongKeys: [],
        message: pick({
          es: '¡Reto superado! Todas tus casillas coinciden con la solución.',
          eu: 'Erronka gaindituta! Lauki guztiak bat datoz emaitzarekin.',
          ca: 'Repte superat! Totes les caselles coincideixen amb la solució.',
          gl: 'Reto superado! Todas as casas coinciden coa solución.',
        }),
      });
    } else {
      setPuzzleCheckResult({
        ok: false,
        wrongKeys,
        message: pick({
          es: `Hay ${wrongKeys.length} casilla(s) por revisar (marcadas en rojo). Puedes pedir una pista inicial.`,
          eu: `${wrongKeys.length} lauki berrikusteko daude (gorriz markatuta). Hasierako pista eska dezakezu.`,
          ca: `Hi ha ${wrongKeys.length} casella(es) per revisar (marcades en vermell). Pots demanar una pista inicial.`,
          gl: `Hai ${wrongKeys.length} casa(s) por revisar (marcadas en vermello). Podes pedir unha pista inicial.`,
        }),
      });
    }
  };

  const handleToggleSymmetryPoint = (pt: [number, number]) => {
    setPuzzleCheckResult(null);
    setSymmetryPoints((prev) => {
      const idx = prev.findIndex(([c, r]) => c === pt[0] && r === pt[1]);
      if (idx >= 0) {
        return prev.filter((_, i) => i !== idx);
      }
      return [...prev, pt];
    });
  };

  const handleCheckMissionActivity = (overrideVal?: string) => {
    if (!activeEntry || !activeMission) return;
    const candidate = overrideVal !== undefined ? overrideVal : missionAnswerInput;
    if (overrideVal !== undefined) {
      setMissionAnswerInput(overrideVal);
    }
    if (!candidate.trim()) return;
    const nextAttempts = missionAttempts + 1;
    setMissionAttempts(nextAttempts);
    const ok = answersMatch(candidate, activeEntry.answer);
    setMissionCheckState(ok ? 'correct' : 'retry');

    const mapKey = `${activeMission.key}#${activeEntry.exerciseNumber}`;
    setVerifiedMap((prev) => ({
      ...prev,
      [mapKey]: {
        ok: ok || Boolean(prev[mapKey]?.ok),
        attempts: nextAttempts,
      },
    }));
  };

  const handleLaunchTwinExercise = () => {
    if (!activeMission || !activeEntry) return;
    const nextSeed = payload.s + twinSeedCounter * 73 + activeEntry.exerciseNumber * 29;
    setTwinSeedCounter((c) => c + 1);
    const generated = generateTwinWorkbookExercise({
      modId: activeMission.modId,
      curso: payload.c,
      missionNumber: activeMission.missionNumber,
      locale,
      exerciseIndex: activeEntry.exerciseNumber,
      attemptSeed: nextSeed,
      avoidStatement: twinExercise?.statement || activeEntry.statement,
    });
    if (generated) {
      setTwinExercise(generated);
      setTwinAnswerInput('');
      setTwinShowHint(false);
      setTwinShowAnswer(false);
      setTwinCheckState('idle');
      setTwinAttempts(0);
    }
  };

  const handleCheckTwinExercise = (overrideVal?: string) => {
    if (!twinExercise) return;
    const candidate = overrideVal !== undefined ? overrideVal : twinAnswerInput;
    if (overrideVal !== undefined) {
      setTwinAnswerInput(overrideVal);
    }
    if (!candidate.trim()) return;
    const nextAttempts = twinAttempts + 1;
    setTwinAttempts(nextAttempts);
    const ok = answersMatch(candidate, twinExercise.answer);
    setTwinCheckState(ok ? 'correct' : 'retry');
  };

  // Stats for active mission progress + gradebook sync
  const missionStats = useMemo(() => {
    if (!activeMission) return { total: 0, checked: 0, correct: 0, scorePct: 0 };
    const total = activeMission.answers.length;
    let checked = 0;
    let correct = 0;
    activeMission.answers.forEach((ans) => {
      const st = verifiedMap[`${activeMission.key}#${ans.exerciseNumber}`];
      if (st) {
        checked += 1;
        if (st.ok) correct += 1;
      }
    });
    const scorePct = checked > 0 ? Math.round((correct / checked) * 100) : 0;
    return { total, checked, correct, scorePct };
  }, [activeMission, verifiedMap]);

  if (!isOpen) return null;

  const handleSyncProgressToHub = () => {
    if (!activeMission || missionStats.checked === 0) return;
    const grado = scoreToGrado(missionStats.scorePct);
    const fallbackName = currentUser
      ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
      : bridge?.studentName || 'Alumno';
    const names =
      teamMemberNames.length > 0
        ? teamMemberNames
        : fallbackName
        ? [fallbackName]
        : ['Alumno'];

    if (onSyncWorkbookResult) {
      onSyncWorkbookResult({
        modId: activeMission.modId,
        grado,
        studentNames: names,
        modoTrabajo,
        scorePct: missionStats.scorePct,
      });
    } else if (bridge) {
      const { compId, evIndex } = mapModIdToCompEvidence(activeMission.modId);
      const aulaTarget = activeAulaId || currentUser?.aulaId || bridge.classId || 'aula_default';
      names.forEach((name, idx) => {
        const califs = Array.from({ length: Math.max(3, evIndex + 1) }, () => null as GradoSemaforo);
        califs[evIndex] = grado;
        void bridge.syncGradebookToHub({
          student: {
            id: idx === 0 && currentUser?.id ? currentUser.id : `wb_${Date.now()}_${idx}`,
            nombre: name,
            calificaciones: { [compId]: califs },
          },
          grade: payload.c,
          aulaId: aulaTarget,
          trimestre: trimestreActual,
        });
      });
    }

    setSyncNotice(
      pick({
        es: `Progreso guardado (${missionStats.correct}/${missionStats.checked} correctas · Nivel ${grado}) para ${names.join(', ')}.`,
        eu: `Aurrerapena gordeta (${missionStats.correct}/${missionStats.checked} zuzen · ${grado} maila): ${names.join(', ')}.`,
        ca: `Progrés desat (${missionStats.correct}/${missionStats.checked} correctes · Nivell ${grado}) per a ${names.join(', ')}.`,
        gl: `Progreso gardado (${missionStats.correct}/${missionStats.checked} correctas · Nivel ${grado}) para ${names.join(', ')}.`,
      })
    );
  };

  const isDetectiveActive =
    Boolean(activeEntry?.isDetective) || activeMission?.modId === 'detective_imposibles';
  const isDetectiveTwin =
    Boolean(twinExercise?.isDetective) || activeMission?.modId === 'detective_imposibles';

  return (
    <div
      className="fixed inset-0 z-[90] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-assistant-title"
      onClick={() => {
        stopCameraScanner();
        onClose();
      }}
    >
      <div
        className="bg-white text-slate-900 rounded-2xl border border-slate-200 max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[93vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="qr-assistant-title"
                className="text-sm sm:text-base font-extrabold text-slate-900 font-['Fredoka'] truncate"
              >
                {pick({
                  es: 'Asistente de Cuaderno Impreso',
                  eu: 'Inprimatutako Koadernoaren Laguntzailea',
                  ca: 'Assistent de Quadern Imprès',
                  gl: 'Asistente de Caderno Impreso',
                })}
              </h2>
              <p className="text-[11px] text-slate-600 truncate">
                {formatCursoLabel(payload.c, locale)} ·{' '}
                <span className="font-mono tabular-nums font-bold text-teal-800">
                  {catalog.token}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowTeamPanel((v) => !v)}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                modoTrabajo !== 'individual' || showTeamPanel
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                  : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>
                {modoTrabajo === 'individual'
                  ? pick({
                      es: 'Equipo (opcional)',
                      eu: 'Taldea (aukerakoa)',
                      ca: 'Equip (opcional)',
                      gl: 'Equipo (opcional)',
                    })
                  : pick({
                      es: `Equipo (${teamMemberNames.length || targetTeamSize})`,
                      eu: `Taldea (${teamMemberNames.length || targetTeamSize})`,
                      ca: `Equip (${teamMemberNames.length || targetTeamSize})`,
                      gl: `Equipo (${teamMemberNames.length || targetTeamSize})`,
                    })}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopCameraScanner();
                onClose();
              }}
              aria-label={pick({ es: 'Cerrar', eu: 'Itxi', ca: 'Tancar', gl: 'Pechar' })}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dual entry bar: Short workbook code + Camera QR scanner */}
        <form
          onSubmit={handleLoadCode}
          className="px-4 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center gap-2 shrink-0"
        >
          <label
            htmlFor="wb-qr-code-input"
            className="text-[11px] font-bold text-slate-700 uppercase tracking-wide shrink-0"
          >
            {pick({
              es: 'Código A4:',
              eu: 'A4 kodea:',
              ca: 'Codi A4:',
              gl: 'Código A4:',
            })}
          </label>
          <input
            id="wb-qr-code-input"
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value);
              setCodeError(null);
            }}
            placeholder="OCX-3M0F-492"
            className="flex-1 min-w-[165px] min-h-[40px] rounded-xl border border-slate-300 px-3 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {pick({
              es: 'Vincular código',
              eu: 'Lotu kodea',
              ca: 'Vincula codi',
              gl: 'Vincular código',
            })}
          </button>

          <button
            type="button"
            onClick={() => {
              if (scannerOpen) {
                stopCameraScanner();
              } else {
                void startCameraScanner();
              }
            }}
            className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              scannerOpen
                ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                : 'bg-teal-600 border-teal-700 hover:bg-teal-500 text-white'
            }`}
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>
              {scannerOpen
                ? pick({
                    es: 'Cerrar cámara',
                    eu: 'Itxi kamera',
                    ca: 'Tanca càmera',
                    gl: 'Pechar cámara',
                  })
                : pick({
                    es: 'Escanear QR del cuaderno',
                    eu: 'Eskaneatu koadernoaren QR',
                    ca: 'Escaneja el QR del quadern',
                    gl: 'Escanear QR do caderno',
                  })}
            </span>
          </button>

          {codeError && (
            <p className="w-full text-[11px] font-semibold text-rose-700 flex items-center gap-1.5 mt-0.5">
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{codeError}</span>
            </p>
          )}
          {codeSuccessMsg && (
            <p className="w-full text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{codeSuccessMsg}</span>
            </p>
          )}
        </form>

        {/* Live Camera QR Scanner Drawer */}
        {scannerOpen && (
          <div className="px-4 py-3 bg-slate-900 text-white border-b border-slate-800 shrink-0">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-full max-w-[260px] aspect-square rounded-xl overflow-hidden bg-slate-950 border border-slate-700 shrink-0 flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className={`w-full h-full object-cover ${
                    scannerStatus === 'active' ? 'opacity-100' : 'opacity-30'
                  }`}
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="pointer-events-none absolute inset-4 border-2 border-teal-400/80 rounded-lg" />
                {scannerStatus === 'starting' && (
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-200 bg-slate-950/60">
                    {pick({
                      es: 'Activando cámara…',
                      eu: 'Kamera aktibatzen…',
                      ca: 'Activant càmera…',
                      gl: 'Activando cámara…',
                    })}
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-extrabold text-teal-300">
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span>
                    {pick({
                      es: 'Enfoca el código QR de la esquina superior derecha del cuaderno A4',
                      eu: 'Fokatu A4 koadernoaren goiko eskuineko izkinako QR kodea',
                      ca: 'Enfoca el codi QR de la cantonada superior dreta del quadern A4',
                      gl: 'Enfoca o código QR da esquina superior dereita do caderno A4',
                    })}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {pick({
                    es: 'En cuanto se reconozca el QR, la cámara se detendrá automáticamente y abrirá los ejercicios numerados de tu cuaderno.',
                    eu: 'QR kodea ezagutu bezain laster, kamera automatikoki geldituko da eta zure koadernoko ariketak irekiko dira.',
                    ca: 'Quan es reconegui el QR, la càmera s’aturarà automàticament i obrirà els exercicis numerats del teu quadern.',
                    gl: 'En canto se recoñeza o QR, a cámara deterase automaticamente e abrirá os exercicios numerados do teu caderno.',
                  })}
                </p>
                {scannerError && (
                  <div className="rounded-xl border border-amber-400/50 bg-amber-950/60 px-3 py-2 text-amber-200 font-semibold flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <span>{scannerError}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Optional Cooperative Team Drawer inside Workbook Assistant */}
        {showTeamPanel && (
          <div className="px-4 py-3 bg-indigo-50/70 border-b border-indigo-200 space-y-3 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold text-indigo-950">
                  {pick({
                    es: 'Modo de trabajo en este cuaderno (Individual o Equipo)',
                    eu: 'Koaderno honetako lan-modua (Banaka edo Taldean)',
                    ca: 'Mode de treball en aquest quadern (Individual o Equip)',
                    gl: 'Modo de traballo neste caderno (Individual ou Equipo)',
                  })}
                </h3>
                <p className="text-[11px] text-indigo-800">
                  {pick({
                    es: 'Compatible con equipos cooperativos en el aula: al guardar, la calificación se registra para todos los integrantes.',
                    eu: 'Gelako talde kooperatiboekin bateragarria: gordetzean, kalifikazioa kide guztientzat erregistratzen da.',
                    ca: 'Compatible amb equips cooperatius a l’aula: en desar, la qualificació es registra per a tots els membres.',
                    gl: 'Compatible con equipos cooperativos na aula: ao gardar, a cualificación rexístrase para todos os integrantes.',
                  })}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'individual', label: pick({ es: 'Individual', eu: 'Banaka', ca: 'Individual', gl: 'Individual' }) },
                    { id: 'copiloto', label: pick({ es: 'Pareja (2)', eu: 'Bikotea (2)', ca: 'Parella (2)', gl: 'Parella (2)' }) },
                    { id: 'trio', label: pick({ es: 'Trío (3)', eu: 'Hirukotea (3)', ca: 'Trio (3)', gl: 'Trío (3)' }) },
                    { id: 'cuarteto', label: pick({ es: 'Cuarteto (4)', eu: 'Laukotea (4)', ca: 'Quartet (4)', gl: 'Cuarteto (4)' }) },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectMode(opt.id)}
                    className={`min-h-[36px] px-3 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                      modoTrabajo === opt.id
                        ? 'bg-indigo-700 text-white border-indigo-800'
                        : 'bg-white text-indigo-950 border-indigo-200 hover:bg-indigo-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {modoTrabajo !== 'individual' && (
              <div className="space-y-2.5">
                {availableStudents.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {availableStudents.slice(0, 18).map((stu) => {
                      const full = `${stu.nombre} ${stu.apellidos || ''}`.trim();
                      const active = teamMemberNames.some(
                        (n) => n.toLowerCase() === full.toLowerCase()
                      );
                      return (
                        <button
                          key={stu.id}
                          type="button"
                          onClick={() => handleToggleTeamStudent(full)}
                          className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                            active
                              ? 'bg-indigo-700 text-white border-indigo-800'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {full}
                        </button>
                      );
                    })}
                  </div>
                )}

                <form onSubmit={handleAddCustomTeammate} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={customTeammateInput}
                    onChange={(e) => setCustomTeammateInput(e.target.value)}
                    placeholder={pick({
                      es: 'Añadir nombre de compañero/a…',
                      eu: 'Gehitu taldekidearen izena…',
                      ca: 'Afegeix nom de company/a…',
                      gl: 'Engadir nome de compañeiro/a…',
                    })}
                    className="flex-1 min-w-[180px] min-h-[36px] rounded-xl border border-indigo-200 bg-white px-3 text-xs font-semibold text-slate-900"
                  />
                  <button
                    type="submit"
                    className="min-h-[36px] px-3 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {pick({ es: 'Añadir', eu: 'Gehitu', ca: 'Afegeix', gl: 'Engadir' })}
                  </button>
                </form>

                {cooperativeRoles.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {cooperativeRoles.map((role, idx) => (
                      <div
                        key={role.id}
                        className="rounded-xl border border-indigo-200 bg-white px-2.5 py-2 text-[11px]"
                      >
                        <div className="font-extrabold text-slate-900">
                          {role.icono} {role.nombre}
                        </div>
                        <div className="text-indigo-800 font-semibold truncate">
                          {teamMemberNames[idx] ||
                            pick({
                              es: 'Sin asignar',
                              eu: 'Esleitu gabe',
                              ca: 'Sense assignar',
                              gl: 'Sen asignar',
                            })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Section Tabs */}
        <div className="px-4 pt-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('missions')}
              className={`min-h-[40px] px-3.5 py-2 rounded-t-xl border border-b-0 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'missions'
                  ? 'bg-white border-slate-200 text-slate-900'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>
                {pick({
                  es: 'Actividades del Cuaderno',
                  eu: 'Koadernoko Ariketak',
                  ca: 'Activitats del Quadern',
                  gl: 'Actividades do Caderno',
                })}{' '}
                <span className="font-mono tabular-nums">({catalog.missions.length})</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ingenio')}
              className={`min-h-[40px] px-3.5 py-2 rounded-t-xl border border-b-0 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'ingenio'
                  ? 'bg-white border-slate-200 text-teal-800'
                  : 'bg-transparent border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Dices className="w-4 h-4 shrink-0" />
              <span>
                {pick({
                  es: 'Rincón de Ingenio',
                  eu: 'Asmamena Txokoa',
                  ca: 'Racó d’Enginy',
                  gl: 'Recanto de Enxeño',
                })}{' '}
                <span className="font-mono tabular-nums">({activeIngenioList.length})</span>
              </span>
            </button>
          </div>

          {activeTab === 'missions' && activeMission && missionStats.checked > 0 && (
            <div className="pb-1.5 flex items-center gap-2">
              <span className="text-[11px] font-mono tabular-nums font-bold text-slate-700">
                {missionStats.correct}/{missionStats.checked} ({missionStats.scorePct}%)
              </span>
              <button
                type="button"
                onClick={handleSyncProgressToHub}
                className="min-h-[34px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {pick({
                    es: 'Guardar en Cuaderno',
                    eu: 'Gorde koadernoan',
                    ca: 'Desa al quadern',
                    gl: 'Gardar no caderno',
                  })}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {syncNotice && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{syncNotice}</span>
            </div>
          )}

          {attachedWorkModel && <WorkModelStudentCard workModel={attachedWorkModel} compact />}

          {activeTab === 'missions' ? (
            <div className="space-y-4">
              {catalog.missions.length === 0 ? (
                <p className="text-sm text-slate-600">
                  {pick({
                    es: 'No hay misiones disponibles para este código.',
                    eu: 'Ez dago misiorik eskuragarri kode honetarako.',
                    ca: 'No hi ha missions disponibles per a aquest codi.',
                    gl: 'Non hai misións dispoñibles para este código.',
                  })}
                </p>
              ) : (
                <>
                  {catalog.missions.length > 1 && (
                    <div className="space-y-1">
                      <label
                        htmlFor="wb-qr-mission-sel"
                        className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide"
                      >
                        {pick({
                          es: 'Misión del cuaderno:',
                          eu: 'Koadernoko misioa:',
                          ca: 'Missió del quadern:',
                          gl: 'Misión do caderno:',
                        })}
                      </label>
                      <select
                        id="wb-qr-mission-sel"
                        value={selectedMissionKey}
                        onChange={(e) => {
                          setSelectedMissionKey(e.target.value);
                          setSelectedActivityNum(1);
                        }}
                        className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-900 cursor-pointer"
                      >
                        {catalog.missions.map((m) => (
                          <option key={m.key} value={m.key}>
                            {m.modTitle} · {m.missionNumber}. {m.missionTitle}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {activeMission && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
                      <div>
                        <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                          {activeMission.modTitle} · Misión {activeMission.missionNumber}
                        </div>
                        <h3 className="text-base font-extrabold text-slate-900 font-['Fredoka']">
                          {activeMission.missionTitle}
                        </h3>
                      </div>

                      {/* Numbered selector matching paper 1, 2, 3... */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                          {pick({
                            es: 'Número de ejercicio en tu hoja A4:',
                            eu: 'Zure A4 orriko ariketaren zenbakia:',
                            ca: 'Número d’exercici al teu full A4:',
                            gl: 'Número de exercicio na túa folla A4:',
                          })}
                        </div>
                        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                          {activeMission.answers.map((ans) => {
                            const status = verifiedMap[`${activeMission.key}#${ans.exerciseNumber}`];
                            const isSelected = selectedActivityNum === ans.exerciseNumber;
                            return (
                              <button
                                key={ans.exerciseNumber}
                                type="button"
                                onClick={() => setSelectedActivityNum(ans.exerciseNumber)}
                                className={`min-h-[40px] rounded-xl border font-mono tabular-nums text-xs font-extrabold cursor-pointer transition-colors relative ${
                                  isSelected
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : status?.ok
                                    ? 'bg-emerald-50 text-emerald-900 border-emerald-400 hover:bg-emerald-100'
                                    : status
                                    ? 'bg-amber-50 text-amber-900 border-amber-400 hover:bg-amber-100'
                                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                                }`}
                              >
                                {ans.exerciseNumber}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {activeEntry && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                          {/* Exercise header & action buttons */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-extrabold text-slate-900 font-mono tabular-nums">
                              {pick({
                                es: `Ejercicio ${activeEntry.exerciseNumber} de ${activeMission.answers.length}`,
                                eu: `${activeEntry.exerciseNumber}. ariketa (${activeMission.answers.length}tik)`,
                                ca: `Exercici ${activeEntry.exerciseNumber} de ${activeMission.answers.length}`,
                                gl: `Exercicio ${activeEntry.exerciseNumber} de ${activeMission.answers.length}`,
                              })}
                            </span>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setShowMissionHint((v) => !v)}
                                className="min-h-[40px] px-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Lightbulb className="w-4 h-4 text-amber-700 shrink-0" />
                                <span>
                                  {pick({
                                    es: 'Pista Visual',
                                    eu: 'Pista Bisuala',
                                    ca: 'Pista Visual',
                                    gl: 'Pista Visual',
                                  })}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={handleLaunchTwinExercise}
                                className="min-h-[40px] px-3 rounded-xl border border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <RefreshCw className="w-4 h-4 text-indigo-700 shrink-0" />
                                <span>
                                  {pick({
                                    es: 'Practicar uno parecido',
                                    eu: 'Antzeko bat praktikatu',
                                    ca: 'Practicar-ne un de semblant',
                                    gl: 'Practicar un parecido',
                                  })}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setShowMissionAnswer((v) => !v)}
                                className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <HelpCircle className="w-4 h-4 text-slate-600 shrink-0" />
                                <span>
                                  {showMissionAnswer
                                    ? pick({
                                        es: 'Ocultar solución',
                                        eu: 'Ezkutatu emaitza',
                                        ca: 'Amaga solució',
                                        gl: 'Ocultar solución',
                                      })
                                    : pick({
                                        es: 'Ver solución',
                                        eu: 'Ikusi emaitza',
                                        ca: 'Veure solució',
                                        gl: 'Ver solución',
                                      })}
                                </span>
                              </button>
                            </div>
                          </div>

                          {/* Paper exercise statement & SVG stimulus 1:1 */}
                          {(activeEntry.statement || activeEntry.stimulusHtml) && (
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
                              {activeEntry.title && (
                                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                  {activeEntry.title}
                                </div>
                              )}
                              {activeEntry.statement && (
                                <p className="text-sm font-bold text-slate-900 leading-relaxed">
                                  {activeEntry.statement}
                                </p>
                              )}
                              {activeEntry.stimulusHtml && (
                                <div
                                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 flex items-center justify-center overflow-x-auto [&_svg]:max-w-[260px] [&_svg]:h-auto"
                                  dangerouslySetInnerHTML={{ __html: activeEntry.stimulusHtml }}
                                />
                              )}
                            </div>
                          )}

                          {/* Non-spoiling Visual Hint */}
                          {showMissionHint && (
                            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2 text-xs text-amber-950">
                              <div className="font-extrabold flex items-center gap-1.5">
                                <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
                                <span>
                                  {activeEntry.visualHintCaption ||
                                    pick({
                                      es: 'Pista visual de apoyo (sin revelar el resultado)',
                                      eu: 'Laguntza bisuala (emaitza agerian utzi gabe)',
                                      ca: 'Pista visual de suport (sense revelar el resultat)',
                                      gl: 'Pista visual de apoio (sen revelar o resultado)',
                                    })}
                                </span>
                              </div>
                              {activeEntry.visualHintHtml && (
                                <div
                                  className="rounded-lg border border-amber-200 bg-white p-2.5 flex items-center justify-center overflow-x-auto [&_svg]:max-w-[300px] [&_svg]:h-auto"
                                  dangerouslySetInnerHTML={{ __html: activeEntry.visualHintHtml }}
                                />
                              )}
                              {activeEntry.explanation && (
                                <p className="text-amber-900 leading-relaxed">
                                  {activeEntry.explanation}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Answer check controls */}
                          {isDetectiveActive ? (
                            <div className="flex flex-wrap items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => handleCheckMissionActivity('POSIBLE')}
                                className="min-h-[42px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-extrabold text-slate-900 cursor-pointer whitespace-nowrap"
                              >
                                ☐ ES POSIBLE
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCheckMissionActivity('IMPOSIBLE')}
                                className="min-h-[42px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-extrabold text-slate-900 cursor-pointer whitespace-nowrap"
                              >
                                ☐ ES IMPOSIBLE
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={missionAnswerInput}
                                onChange={(e) => {
                                  setMissionAnswerInput(e.target.value);
                                  setMissionCheckState('idle');
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleCheckMissionActivity();
                                  }
                                }}
                                placeholder={pick({
                                  es: 'Escribe el resultado que anotaste en el papel…',
                                  eu: 'Idatzi paperean jarri duzun emaitza…',
                                  ca: 'Escriu el resultat que has anotat al paper…',
                                  gl: 'Escribe o resultado que anotaches no papel…',
                                })}
                                className="flex-1 min-w-[200px] min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                              />
                              <button
                                type="button"
                                onClick={() => handleCheckMissionActivity()}
                                className="min-h-[42px] px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>
                                  {pick({
                                    es: 'Comprobar respuesta',
                                    eu: 'Egiaztatu erantzuna',
                                    ca: 'Comprova resposta',
                                    gl: 'Comprobar resposta',
                                  })}
                                </span>
                              </button>
                            </div>
                          )}

                          {/* Dual-coded feedback */}
                          {missionCheckState === 'correct' && (
                            <div className="rounded-xl border border-emerald-400 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-950 flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                <span>
                                  {pick({
                                    es: '¡Correcto! Tu resultado en el papel coincide con la misión.',
                                    eu: 'Zuzena! Papereko emaitza bat dator misioarekin.',
                                    ca: 'Correcte! El teu resultat al paper coincideix amb la missió.',
                                    gl: 'Correcto! O teu resultado no papel coincide coa misión.',
                                  })}
                                </span>
                              </div>
                              {selectedActivityNum < activeMission.answers.length && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedActivityNum((n) => n + 1)}
                                  className="min-h-[34px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                                >
                                  {pick({
                                    es: `Ir al ejercicio ${selectedActivityNum + 1} →`,
                                    eu: `Joan ${selectedActivityNum + 1}. ariketara →`,
                                    ca: `Vés a l’exercici ${selectedActivityNum + 1} →`,
                                    gl: `Ir ao exercicio ${selectedActivityNum + 1} →`,
                                  })}
                                </button>
                              )}
                            </div>
                          )}

                          {missionCheckState === 'retry' && (
                            <div className="rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-950 flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                                <span>
                                  {missionAttempts === 1
                                    ? pick({
                                        es: '¡Casi! Revisa la pista visual e inténtalo de nuevo (2.º intento).',
                                        eu: 'Ia-ia! Begiratu pista bisuala eta saiatu berriro (2. saiakera).',
                                        ca: 'Gairebé! Revisa la pista visual i torna-ho a intentar (2n intent).',
                                        gl: 'Case! Revisa a pista visual e téntao de novo (2.º intento).',
                                      })
                                    : pick({
                                        es: `Intento ${missionAttempts}: todavía no coincide. Pulsa «Pista Visual» o practica uno parecido.`,
                                        eu: `${missionAttempts}. saiakera: oraindik ez dator bat. Sakatu «Pista Bisuala» edo praktikatu antzeko bat.`,
                                        ca: `Intent ${missionAttempts}: encara no coincideix. Prem «Pista Visual» o practica’n un de semblant.`,
                                        gl: `Intento ${missionAttempts}: aínda non coincide. Preme «Pista Visual» ou practica un parecido.`,
                                      })}
                                </span>
                              </div>
                              {!showMissionHint && (
                                <button
                                  type="button"
                                  onClick={() => setShowMissionHint(true)}
                                  className="min-h-[34px] px-3 rounded-lg border border-amber-400 bg-white hover:bg-amber-100 text-amber-950 text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                                >
                                  {pick({
                                    es: 'Abrir Pista Visual',
                                    eu: 'Ireki Pista Bisuala',
                                    ca: 'Obre Pista Visual',
                                    gl: 'Abrir Pista Visual',
                                  })}
                                </button>
                              )}
                            </div>
                          )}

                          {showMissionAnswer && (
                            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950">
                              <strong>
                                {pick({
                                  es: 'Solución verificada:',
                                  eu: 'Egiaztatutako emaitza:',
                                  ca: 'Solució verificada:',
                                  gl: 'Solución verificada:',
                                })}
                              </strong>{' '}
                              <span className="font-mono tabular-nums font-extrabold">
                                {activeEntry.answer}
                              </span>
                            </div>
                          )}

                          {/* Twin micro-challenge panel ("Practicar uno parecido") */}
                          {twinExercise && (
                            <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50/70 p-3.5 space-y-3 mt-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-950">
                                  <RefreshCw className="w-4 h-4 text-indigo-700 shrink-0" />
                                  <span>
                                    {pick({
                                      es: 'Micro-reto gemelo para practicar en pantalla',
                                      eu: 'Pantailan praktikatzeko antzeko mikro-erronka',
                                      ca: 'Microrepte bessó per practicar en pantalla',
                                      gl: 'Micro-reto xemelgo para practicar en pantalla',
                                    })}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setTwinShowHint((v) => !v)}
                                    className="min-h-[34px] px-2.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    💡 {pick({ es: 'Pista', eu: 'Pista', ca: 'Pista', gl: 'Pista' })}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setTwinShowAnswer((v) => !v)}
                                    className="min-h-[34px] px-2.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-100 text-indigo-900 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    {twinShowAnswer
                                      ? pick({ es: 'Ocultar', eu: 'Ezkutatu', ca: 'Amaga', gl: 'Ocultar' })
                                      : pick({ es: 'Solución', eu: 'Emaitza', ca: 'Solució', gl: 'Solución' })}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setTwinExercise(null)}
                                    aria-label={pick({ es: 'Cerrar reto parecido', eu: 'Itxi', ca: 'Tanca', gl: 'Pechar' })}
                                    className="min-h-[34px] min-w-[34px] rounded-lg border border-indigo-200 bg-white hover:bg-indigo-100 text-indigo-800 flex items-center justify-center cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {twinExercise.statement && (
                                <p className="text-sm font-bold text-slate-900 bg-white rounded-lg border border-indigo-200 px-3 py-2.5">
                                  {twinExercise.statement}
                                </p>
                              )}
                              {twinExercise.stimulusHtml && (
                                <div
                                  className="rounded-lg border border-indigo-200 bg-white p-2.5 flex items-center justify-center overflow-x-auto [&_svg]:max-w-[240px] [&_svg]:h-auto"
                                  dangerouslySetInnerHTML={{ __html: twinExercise.stimulusHtml }}
                                />
                              )}

                              {twinShowHint && (
                                <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 space-y-2 text-xs text-amber-950">
                                  {twinExercise.visualHintHtml && (
                                    <div
                                      className="rounded-md bg-white border border-amber-200 p-2 flex items-center justify-center [&_svg]:max-w-[280px] [&_svg]:h-auto"
                                      dangerouslySetInnerHTML={{ __html: twinExercise.visualHintHtml }}
                                    />
                                  )}
                                  {twinExercise.explanation && <p>{twinExercise.explanation}</p>}
                                </div>
                              )}

                              {isDetectiveTwin ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleCheckTwinExercise('POSIBLE')}
                                    className="min-h-[40px] px-3.5 rounded-xl border border-indigo-300 bg-white hover:bg-indigo-100 text-xs font-extrabold text-slate-900 cursor-pointer"
                                  >
                                    ☐ ES POSIBLE
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCheckTwinExercise('IMPOSIBLE')}
                                    className="min-h-[40px] px-3.5 rounded-xl border border-indigo-300 bg-white hover:bg-indigo-100 text-xs font-extrabold text-slate-900 cursor-pointer"
                                  >
                                    ☐ ES IMPOSIBLE
                                  </button>
                                </div>
                              ) : (
                                <div className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="text"
                                    value={twinAnswerInput}
                                    onChange={(e) => {
                                      setTwinAnswerInput(e.target.value);
                                      setTwinCheckState('idle');
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleCheckTwinExercise();
                                      }
                                    }}
                                    placeholder={pick({
                                      es: 'Tu respuesta para este reto parecido…',
                                      eu: 'Zure erantzuna antzeko erronka honetarako…',
                                      ca: 'La teva resposta per a aquest repte semblant…',
                                      gl: 'A túa resposta para este reto parecido…',
                                    })}
                                    className="flex-1 min-w-[180px] min-h-[40px] rounded-xl border border-indigo-300 bg-white px-3 text-sm font-mono font-bold text-slate-900"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleCheckTwinExercise()}
                                    className="min-h-[40px] px-3.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                                  >
                                    {pick({
                                      es: 'Comprobar',
                                      eu: 'Egiaztatu',
                                      ca: 'Comprova',
                                      gl: 'Comprobar',
                                    })}
                                  </button>
                                </div>
                              )}

                              {twinCheckState === 'correct' && (
                                <div className="rounded-lg border border-emerald-400 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 flex items-center justify-between gap-2 flex-wrap">
                                  <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                    {pick({
                                      es: '¡Genial! Ya dominas este tipo de ejercicio. Ahora puedes volver al papel.',
                                      eu: 'Primeran! Menderatu duzu ariketa mota hau. Orain paperera itzul zaitezke.',
                                      ca: 'Genial! Ja domines aquest tipus d’exercici. Ara pots tornar al paper.',
                                      gl: 'Xenial! Xa dominas este tipo de exercicio. Agora podes volver ao papel.',
                                    })}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleLaunchTwinExercise}
                                    className="min-h-[32px] px-2.5 rounded-lg bg-indigo-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                  >
                                    {pick({ es: 'Otro parecido', eu: 'Beste bat', ca: 'Un altre', gl: 'Outro parecido' })}
                                  </button>
                                </div>
                              )}

                              {twinCheckState === 'retry' && (
                                <div className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950 flex items-center gap-1.5">
                                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                                  <span>
                                    {pick({
                                      es: `Intento ${twinAttempts}: revisa los datos y vuelve a probar.`,
                                      eu: `${twinAttempts}. saiakera: berrikusi datuak eta saiatu berriro.`,
                                      ca: `Intent ${twinAttempts}: revisa les dades i torna-ho a provar.`,
                                      gl: `Intento ${twinAttempts}: revisa os datos e volve probar.`,
                                    })}
                                  </span>
                                </div>
                              )}

                              {twinShowAnswer && (
                                <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-950">
                                  <strong>{pick({ es: 'Solución:', eu: 'Emaitza:', ca: 'Solució:', gl: 'Solución:' })}</strong>{' '}
                                  <span className="font-mono tabular-nums font-extrabold">
                                    {twinExercise.answer}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {catalog.ingenioGroups.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                  {pick({
                    es: 'Este cuaderno no incluía bloque impreso de Rincón de Ingenio; te mostramos pasatiempos extra del mismo curso para practicar.',
                    eu: 'Koaderno honek ez zuen Asmamena Txokoa bloke inprimaturik; maila bereko joko osagarriak erakusten dizkizugu praktikatzeko.',
                    ca: 'Aquest quadern no incloïa bloc imprès de Racó d’Enginy; et mostrem passatemps extra del mateix curs per practicar.',
                    gl: 'Este caderno non incluía bloque impreso de Recanto de Enxeño; mostrámosche pasatempos extra do mesmo curso para practicar.',
                  })}
                </div>
              )}

              {catalog.ingenioGroups.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  {catalog.ingenioGroups.map((grp, idx) => (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => {
                        setSelectedIngenioGroupIdx(idx);
                        setSelectedPuzzleIdx(0);
                      }}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                        selectedIngenioGroupIdx === idx
                          ? 'bg-teal-700 text-white border-teal-800'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {grp.label}
                    </button>
                  ))}
                </div>
              )}

              <div
                className={`grid gap-2 ${
                  activeIngenioList.length === 3 || activeIngenioList.length >= 6
                    ? 'grid-cols-2 sm:grid-cols-3'
                    : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                {activeIngenioList.map((pz, idx) => (
                  <button
                    key={pz.id}
                    type="button"
                    onClick={() => setSelectedPuzzleIdx(idx)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      selectedPuzzleIdx === idx
                        ? 'bg-teal-50 border-teal-600 text-teal-950'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wide text-teal-700">
                      {idx + 1}. {pz.categoryLabel}
                    </div>
                    <div className="text-xs font-extrabold truncate">{pz.title}</div>
                  </button>
                ))}
              </div>

              {activePuzzle && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-teal-700">
                        {activePuzzle.categoryLabel} ·{' '}
                        <span className="font-mono tabular-nums">#{selectedPuzzleIdx + 1}</span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900 font-['Fredoka']">
                        {activePuzzle.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">{activePuzzle.instruction}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPuzzleHint((v) => !v)}
                        className="min-h-[40px] px-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-700" />
                        <span>
                          {pick({
                            es: 'Pedir pista inicial',
                            eu: 'Eskatu hasierako pista',
                            ca: 'Demana pista inicial',
                            gl: 'Pedir pista inicial',
                          })}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowPuzzleSolution((v) => !v)}
                        className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-4 h-4 text-slate-600" />
                        <span>
                          {showPuzzleSolution
                            ? pick({
                                es: 'Ocultar solución',
                                eu: 'Ezkutatu emaitza',
                                ca: 'Amaga solució',
                                gl: 'Ocultar solución',
                              })
                            : pick({
                                es: 'Ver solución',
                                eu: 'Ikusi emaitza',
                                ca: 'Veure solució',
                                gl: 'Ver solución',
                              })}
                        </span>
                      </button>
                    </div>
                  </div>

                  {showPuzzleHint && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>{activePuzzle.hint}</span>
                    </div>
                  )}

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    {activePuzzle.interactive.type === 'pyramid' && (
                      <div className="flex flex-col items-center gap-2">
                        {activePuzzle.interactive.rows.map((row, rIdx) => (
                          <div key={`pyr-r-${rIdx}`} className="flex items-center gap-2">
                            {row.map((val, cIdx) => {
                              const k = `${rIdx}-${cIdx}`;
                              const isWrong = puzzleCheckResult?.wrongKeys.includes(k);
                              if (val !== null) {
                                return (
                                  <div
                                    key={k}
                                    className="w-16 h-11 rounded-lg border-2 border-slate-800 bg-amber-100 font-mono tabular-nums font-extrabold text-base flex items-center justify-center text-slate-900"
                                  >
                                    {val}
                                  </div>
                                );
                              }
                              return (
                                <input
                                  key={k}
                                  type="text"
                                  inputMode="numeric"
                                  aria-label={`Brick ${rIdx + 1}-${cIdx + 1}`}
                                  value={cellAnswers[k] || ''}
                                  onChange={(e) => {
                                    setPuzzleCheckResult(null);
                                    setCellAnswers((prev) => ({ ...prev, [k]: e.target.value }));
                                  }}
                                  placeholder="?"
                                  className={`w-16 h-11 rounded-lg border-2 text-center font-mono tabular-nums font-extrabold text-base focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                                    isWrong
                                      ? 'border-rose-600 bg-rose-50 text-rose-900'
                                      : 'border-slate-400 bg-white text-slate-900'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    )}

                    {(activePuzzle.interactive.type === 'magic_square' ||
                      activePuzzle.interactive.type === 'sudoku' ||
                      activePuzzle.interactive.type === 'kenken') &&
                      (() => {
                        const gridSpec = activePuzzle.interactive;
                        const size = gridSpec.size;
                        const boxRows = gridSpec.boxRows || 0;
                        const boxCols = gridSpec.boxCols || 0;

                        const cellToCage = new Map<
                          string,
                          { id: number; label: string; isTopLeft: boolean }
                        >();
                        if (gridSpec.cages) {
                          gridSpec.cages.forEach((cg) => {
                            cg.cells.forEach(([r, c], idx) => {
                              cellToCage.set(`${r},${c}`, {
                                id: cg.id,
                                label: cg.label,
                                isTopLeft: idx === 0,
                              });
                            });
                          });
                        }

                        return (
                          <div className="space-y-2.5 flex flex-col items-center">
                            {gridSpec.targetSum && (
                              <div className="text-xs font-extrabold text-slate-800 font-mono tabular-nums">
                                {pick({
                                  es: `Suma mágica objetivo = ${gridSpec.targetSum}`,
                                  eu: `Helburuko batura magikoa = ${gridSpec.targetSum}`,
                                  ca: `Suma màgica objectiu = ${gridSpec.targetSum}`,
                                  gl: `Suma máxica obxectivo = ${gridSpec.targetSum}`,
                                })}
                              </div>
                            )}
                            <div
                              className="grid border-2 border-slate-900 bg-white"
                              style={{
                                gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                              }}
                            >
                              {gridSpec.givens.map((row, rIdx) =>
                                row.map((val, cIdx) => {
                                  const k = `${rIdx}-${cIdx}`;
                                  const isWrong = puzzleCheckResult?.wrongKeys.includes(k);
                                  const cageInfo = cellToCage.get(`${rIdx},${cIdx}`);
                                  const borderClasses: string[] = ['border-slate-300'];

                                  if (gridSpec.type === 'sudoku' && boxRows && boxCols) {
                                    if ((rIdx + 1) % boxRows === 0 && rIdx < size - 1) {
                                      borderClasses.push('border-b-2 border-b-slate-900');
                                    }
                                    if ((cIdx + 1) % boxCols === 0 && cIdx < size - 1) {
                                      borderClasses.push('border-r-2 border-r-slate-900');
                                    }
                                  } else if (gridSpec.type === 'kenken' && cageInfo) {
                                    const upId = cellToCage.get(`${rIdx - 1},${cIdx}`)?.id;
                                    const downId = cellToCage.get(`${rIdx + 1},${cIdx}`)?.id;
                                    const leftId = cellToCage.get(`${rIdx},${cIdx - 1}`)?.id;
                                    const rightId = cellToCage.get(`${rIdx},${cIdx + 1}`)?.id;
                                    if (rIdx > 0 && upId !== cageInfo.id) {
                                      borderClasses.push('border-t-2 border-t-slate-900');
                                    }
                                    if (rIdx < size - 1 && downId !== cageInfo.id) {
                                      borderClasses.push('border-b-2 border-b-slate-900');
                                    }
                                    if (cIdx > 0 && leftId !== cageInfo.id) {
                                      borderClasses.push('border-l-2 border-l-slate-900');
                                    }
                                    if (cIdx < size - 1 && rightId !== cageInfo.id) {
                                      borderClasses.push('border-r-2 border-r-slate-900');
                                    }
                                  }

                                  const cellSizeClass =
                                    size === 6
                                      ? 'w-11 h-11 text-sm'
                                      : 'w-13 h-13 sm:w-14 sm:h-14 text-base';

                                  return (
                                    <div
                                      key={k}
                                      className={`relative border ${borderClasses.join(' ')} ${cellSizeClass} flex items-center justify-center ${
                                        val !== null ? 'bg-slate-100' : 'bg-white'
                                      }`}
                                    >
                                      {cageInfo?.isTopLeft && (
                                        <span className="absolute top-0.5 left-1 text-[10px] font-mono font-extrabold text-slate-800 leading-none pointer-events-none">
                                          {cageInfo.label}
                                        </span>
                                      )}
                                      {val !== null ? (
                                        <span className="font-mono tabular-nums font-extrabold text-slate-900">
                                          {val}
                                        </span>
                                      ) : (
                                        <input
                                          type="text"
                                          inputMode="decimal"
                                          aria-label={`Row ${rIdx + 1} Col ${cIdx + 1}`}
                                          value={cellAnswers[k] || ''}
                                          onChange={(e) => {
                                            setPuzzleCheckResult(null);
                                            setCellAnswers((prev) => ({
                                              ...prev,
                                              [k]: e.target.value,
                                            }));
                                          }}
                                          className={`w-full h-full text-center font-mono tabular-nums font-extrabold focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-500 ${
                                            cageInfo?.isTopLeft ? 'pt-3' : ''
                                          } ${
                                            isWrong
                                              ? 'bg-rose-50 text-rose-800'
                                              : 'bg-transparent text-teal-800'
                                          }`}
                                        />
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      })()}

                    {activePuzzle.interactive.type === 'symbols' && (
                      <div className="space-y-4">
                        <div
                          className="max-w-[260px] mx-auto"
                          dangerouslySetInnerHTML={{ __html: activePuzzle.svgHtml }}
                        />
                        <div className="flex flex-wrap items-center justify-center gap-3">
                          {activePuzzle.interactive.symbols.map((sym) => {
                            const isWrong = puzzleCheckResult?.wrongKeys.includes(sym.key);
                            return (
                              <label
                                key={sym.key}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2"
                              >
                                <span className="text-lg font-extrabold text-slate-900">
                                  {sym.glyph} =
                                </span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={cellAnswers[sym.key] || ''}
                                  onChange={(e) => {
                                    setPuzzleCheckResult(null);
                                    setCellAnswers((prev) => ({
                                      ...prev,
                                      [sym.key]: e.target.value,
                                    }));
                                  }}
                                  placeholder="?"
                                  className={`w-16 h-10 rounded-lg border text-center font-mono tabular-nums font-extrabold text-base focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                                    isWrong
                                      ? 'border-rose-600 bg-rose-50 text-rose-900'
                                      : 'border-slate-300 bg-white text-slate-900'
                                  }`}
                                />
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {activePuzzle.interactive.type === 'dice_digits' && (() => {
                      const diceSpec = activePuzzle.interactive;
                      const slots = diceSpec.slotsPerSide;
                      const allFilled = Array.from({ length: slots * 2 }).every((_, idx) =>
                        /^[1-6]$/.test((cellAnswers[`dice-${idx}`] || '').trim())
                      );
                      const previewLeft = allFilled
                        ? Number(
                            Array.from({ length: slots }, (_, idx) =>
                              (cellAnswers[`dice-${idx}`] || '').trim()
                            ).join('')
                          )
                        : null;
                      const previewRight = allFilled
                        ? Number(
                            Array.from({ length: slots }, (_, idx) =>
                              (cellAnswers[`dice-${slots + idx}`] || '').trim()
                            ).join('')
                          )
                        : null;
                      const previewTotal =
                        previewLeft !== null && previewRight !== null
                          ? diceSpec.op === '+'
                            ? previewLeft + previewRight
                            : previewLeft - previewRight
                          : null;

                      return (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            {diceSpec.dice.map((d, dIdx) => (
                              <div
                                key={`die-chip-${dIdx}`}
                                className="w-10 h-10 rounded-xl border-2 border-slate-900 bg-white shadow-xs flex items-center justify-center font-mono tabular-nums text-lg font-extrabold text-slate-900"
                              >
                                {d}
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-center gap-1.5">
                            {Array.from({ length: slots }).map((_, idx) => {
                              const k = `dice-${idx}`;
                              const isWrong = puzzleCheckResult?.wrongKeys.includes(k);
                              return (
                                <input
                                  key={k}
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={1}
                                  aria-label={`Left digit ${idx + 1}`}
                                  value={cellAnswers[k] || ''}
                                  onChange={(e) => {
                                    setPuzzleCheckResult(null);
                                    const v = e.target.value.replace(/[^1-6]/g, '').slice(-1);
                                    setCellAnswers((prev) => ({ ...prev, [k]: v }));
                                  }}
                                  placeholder="?"
                                  className={`w-11 h-12 rounded-lg border-2 text-center font-mono tabular-nums font-extrabold text-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                                    isWrong
                                      ? 'border-rose-600 bg-rose-50 text-rose-900'
                                      : 'border-slate-700 bg-white text-slate-900'
                                  }`}
                                />
                              );
                            })}

                            <span className="px-1.5 font-mono text-xl font-extrabold text-slate-900">
                              {diceSpec.op}
                            </span>

                            {Array.from({ length: slots }).map((_, idx) => {
                              const k = `dice-${slots + idx}`;
                              const isWrong = puzzleCheckResult?.wrongKeys.includes(k);
                              return (
                                <input
                                  key={k}
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={1}
                                  aria-label={`Right digit ${idx + 1}`}
                                  value={cellAnswers[k] || ''}
                                  onChange={(e) => {
                                    setPuzzleCheckResult(null);
                                    const v = e.target.value.replace(/[^1-6]/g, '').slice(-1);
                                    setCellAnswers((prev) => ({ ...prev, [k]: v }));
                                  }}
                                  placeholder="?"
                                  className={`w-11 h-12 rounded-lg border-2 text-center font-mono tabular-nums font-extrabold text-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                                    isWrong
                                      ? 'border-rose-600 bg-rose-50 text-rose-900'
                                      : 'border-slate-700 bg-white text-slate-900'
                                  }`}
                                />
                              );
                            })}

                            <span className="px-1.5 font-mono text-xl font-extrabold text-slate-900">
                              =
                            </span>

                            <div className="min-w-[56px] h-12 px-2.5 rounded-lg border-2 border-dashed border-slate-500 bg-white flex items-center justify-center font-mono tabular-nums text-lg font-extrabold text-teal-800">
                              {previewTotal !== null ? previewTotal : '?'}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {activePuzzle.interactive.type === 'symmetry' && (
                      <div className="space-y-3">
                        <p className="text-xs text-center font-semibold text-slate-600">
                          {pick({
                            es: 'Haz clic en los puntos de la mitad derecha para marcar los vértices simétricos:',
                            eu: 'Egin klik eskuineko erdiko puntuetan erpin simetrikoak markatzeko:',
                            ca: 'Fes clic als punts de la meitat dreta per marcar els vèrtexs simètrics:',
                            gl: 'Fai clic nos puntos da metade dereita para marcar os vértices simétricos:',
                          })}
                        </p>
                        <InteractiveSymmetryBoard
                          spec={activePuzzle.interactive.spec}
                          selectedPoints={symmetryPoints}
                          showSolution={showPuzzleSolution}
                          onTogglePoint={handleToggleSymmetryPoint}
                        />
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => {
                              setSymmetryPoints([]);
                              setPuzzleCheckResult(null);
                            }}
                            className="min-h-[36px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>
                              {pick({
                                es: 'Borrar puntos',
                                eu: 'Garbitu puntuak',
                                ca: 'Esborra punts',
                                gl: 'Borrar puntos',
                              })}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleCheckPuzzle}
                      className="min-h-[42px] px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {pick({
                          es: 'Comprobar tablero',
                          eu: 'Egiaztatu taula',
                          ca: 'Comprova el tauler',
                          gl: 'Comprobar taboleiro',
                        })}
                      </span>
                    </button>

                    {puzzleCheckResult && (
                      <div
                        className={`flex-1 min-w-[220px] rounded-xl border px-3.5 py-2 text-xs font-bold flex items-center gap-2 ${
                          puzzleCheckResult.ok
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-rose-50 border-rose-300 text-rose-900'
                        }`}
                      >
                        {puzzleCheckResult.ok ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                        )}
                        <span>{puzzleCheckResult.message}</span>
                      </div>
                    )}
                  </div>

                  {showPuzzleSolution && (
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-950 space-y-1">
                      <div className="font-extrabold">
                        {pick({
                          es: 'Solución explicada:',
                          eu: 'Emaitza azaldua:',
                          ca: 'Solució explicada:',
                          gl: 'Solución explicada:',
                        })}
                      </div>
                      <div className="font-mono tabular-nums font-bold">
                        {activePuzzle.solutionSummary}
                      </div>
                      <div className="text-emerald-900">{activePuzzle.solutionDetail}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
