import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid,
  Box,
  Square,
  Triangle,
  Minus,
  Paintbrush,
  Eraser,
  Undo2,
  RotateCcw,
  Eye,
  EyeOff,
  Layers,
  Tag,
  Ruler,
} from 'lucide-react';
import { formatNumberLocale, useTranslation } from '../../i18n';
import { gameAudio } from '../../utils/gameAudioAndEffects';
import { CustomWorkbenchPromptBar } from './CustomWorkbenchPromptBar';

export interface GeometrySpaceWorkbenchProps {
  resetKey?: string | number;
  iconOnlyActions?: boolean;
  initialTab?: 'plano' | 'espacio';
  guidedPrompt?: string;
  guidedTarget?: number | string;
  guidedUnit?: string;
  guidedHint?: string;
}

type PlanTool = 'rect' | 'tri' | 'line' | 'paint' | 'erase';
type PlanUnit = 'u' | 'cm' | 'dm' | 'm';
type PlanScale = 1 | 50 | 100 | 200 | 500;
type TriVariant = 'rectangulo' | 'isosceles';
type SpaceMode = 'prisma' | 'voxels';
type SpaceUnit = 'cm' | 'dm' | 'm';

interface ShapePaletteItem {
  id: string;
  stroke: string;
  fill: string;
  chipBg: string;
}

const SHAPE_PALETTE: ShapePaletteItem[] = [
  { id: 'cyan', stroke: '#22d3ee', fill: 'rgba(34, 211, 238, 0.24)', chipBg: 'bg-cyan-400' },
  { id: 'amber', stroke: '#fbbf24', fill: 'rgba(251, 191, 36, 0.24)', chipBg: 'bg-amber-400' },
  { id: 'emerald', stroke: '#34d399', fill: 'rgba(52, 211, 153, 0.24)', chipBg: 'bg-emerald-400' },
  { id: 'rose', stroke: '#fb7185', fill: 'rgba(251, 113, 133, 0.24)', chipBg: 'bg-rose-400' },
  { id: 'violet', stroke: '#a78bfa', fill: 'rgba(167, 139, 250, 0.24)', chipBg: 'bg-violet-400' },
];

type PlanElement =
  | {
      kind: 'rect';
      id: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      colorIdx: number;
      label: string;
    }
  | {
      kind: 'tri';
      id: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      variant: TriVariant;
      colorIdx: number;
      label: string;
    }
  | {
      kind: 'line';
      id: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      colorIdx: number;
      label: string;
    };

interface DragDraft {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const GRID_PRESETS: Array<{ cols: number; rows: number; label: string }> = [
  { cols: 12, rows: 8, label: '12×8' },
  { cols: 16, rows: 10, label: '16×10' },
  { cols: 20, rows: 12, label: '20×12' },
];

const VOXEL_GRID = 6;
const VOXEL_MAX_H = 5;

function createEmptyVoxels(): number[][] {
  return Array.from({ length: VOXEL_GRID }, () => Array(VOXEL_GRID).fill(0));
}

export const GeometrySpaceWorkbench: React.FC<GeometrySpaceWorkbenchProps> = ({
  resetKey,
  iconOnlyActions = false,
  initialTab = 'plano',
  guidedPrompt,
  guidedTarget,
  guidedUnit,
  guidedHint,
}) => {
  const { locale, pick } = useTranslation();

  const [tab, setTab] = useState<'plano' | 'espacio'>(initialTab);

  // --- Estado Plano 2D ---
  const [gridPresetIdx, setGridPresetIdx] = useState<number>(1); // 16x10
  const [planTool, setPlanTool] = useState<PlanTool>('rect');
  const [triVariant, setTriVariant] = useState<TriVariant>('rectangulo');
  const [colorIdx, setColorIdx] = useState<number>(0);
  const [draftLabel, setDraftLabel] = useState<string>('');
  const [planUnit, setPlanUnit] = useState<PlanUnit>('m');
  const [planScale, setPlanScale] = useState<PlanScale>(1);
  const [elements, setElements] = useState<PlanElement[]>([]);
  const [paintedCells, setPaintedCells] = useState<Record<string, number>>({});
  const [nextElId, setNextElId] = useState<number>(1);
  const [selectedElId, setSelectedElId] = useState<number | null>(null);
  const [dragDraft, setDragDraft] = useState<DragDraft | null>(null);
  const [showMeasures, setShowMeasures] = useState<boolean>(false);
  const isPaintingRef = useRef<boolean>(false);

  // --- Estado Espacio 3D ---
  const [spaceMode, setSpaceMode] = useState<SpaceMode>('prisma');
  const [prismL, setPrismL] = useState<number>(4);
  const [prismW, setPrismW] = useState<number>(3);
  const [prismH, setPrismH] = useState<number>(2);
  const [spaceUnit, setSpaceUnit] = useState<SpaceUnit>('dm');
  const [explodeLayers, setExplodeLayers] = useState<boolean>(false);
  const [highlightLayer, setHighlightLayer] = useState<number | null>(null);
  const [voxels, setVoxels] = useState<number[][]>(createEmptyVoxels);
  const [voxelAction, setVoxelAction] = useState<'add' | 'remove'>('add');
  const [voxelColorIdx, setVoxelColorIdx] = useState<number>(0);
  const [rotateView, setRotateView] = useState<boolean>(false);
  const [showVolume, setShowVolume] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setTab(initialTab);
    setElements([]);
    setPaintedCells({});
    setNextElId(1);
    setSelectedElId(null);
    setDragDraft(null);
    setShowMeasures(false);
    setPrismL(4);
    setPrismW(3);
    setPrismH(2);
    setExplodeLayers(false);
    setHighlightLayer(null);
    setVoxels(createEmptyVoxels());
    setShowVolume(false);
  }, [resetKey, initialTab]);

  const { cols, rows } = GRID_PRESETS[gridPresetIdx];
  const padX = 28;
  const padY = 24;
  const plotW = 504;
  const plotH = 260;
  const cellSize = Math.min(plotW / cols, plotH / rows);
  const gridW = cols * cellSize;
  const gridH = rows * cellSize;
  const originX = padX + (plotW - gridW) / 2;
  const originY = padY + (plotH - gridH) / 2;
  const svgW = 560;
  const svgH = 308;

  const clientToSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) / rect.width) * svgW;
    const y = ((clientY - rect.top) / rect.height) * svgH;
    return { x, y };
  };

  const snapVertex = (clientX: number, clientY: number) => {
    const pt = clientToSvgPoint(clientX, clientY);
    if (!pt) return null;
    const gx = Math.max(0, Math.min(cols, Math.round((pt.x - originX) / cellSize)));
    const gy = Math.max(0, Math.min(rows, Math.round((pt.y - originY) / cellSize)));
    return { gx, gy };
  };

  const snapCell = (clientX: number, clientY: number) => {
    const pt = clientToSvgPoint(clientX, clientY);
    if (!pt) return null;
    const cx = Math.floor((pt.x - originX) / cellSize);
    const cy = Math.floor((pt.y - originY) / cellSize);
    if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) return null;
    return { cx, cy };
  };

  const paintCellAt = (cx: number, cy: number, eraseOnly: boolean) => {
    const key = `${cx},${cy}`;
    setPaintedCells((prev) => {
      if (eraseOnly) {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      if (prev[key] === colorIdx) return prev;
      return { ...prev, [key]: colorIdx };
    });
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (planTool === 'paint' || planTool === 'erase') {
      const cell = snapCell(e.clientX, e.clientY);
      if (!cell) return;
      isPaintingRef.current = true;
      gameAudio.playPop();
      if (planTool === 'paint') {
        paintCellAt(cell.cx, cell.cy, false);
      } else {
        paintCellAt(cell.cx, cell.cy, true);
      }
      return;
    }

    const v = snapVertex(e.clientX, e.clientY);
    if (!v) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragDraft({ x1: v.gx, y1: v.gy, x2: v.gx, y2: v.gy });
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((planTool === 'paint' || planTool === 'erase') && isPaintingRef.current) {
      const cell = snapCell(e.clientX, e.clientY);
      if (cell) {
        paintCellAt(cell.cx, cell.cy, planTool === 'erase');
      }
      return;
    }
    if (!dragDraft) return;
    const v = snapVertex(e.clientX, e.clientY);
    if (!v) return;
    if (v.gx !== dragDraft.x2 || v.gy !== dragDraft.y2) {
      setDragDraft((prev) => (prev ? { ...prev, x2: v.gx, y2: v.gy } : null));
    }
  };

  const commitDragDraft = () => {
    isPaintingRef.current = false;
    if (!dragDraft) return;
    const dx = Math.abs(dragDraft.x2 - dragDraft.x1);
    const dy = Math.abs(dragDraft.y2 - dragDraft.y1);

    if (planTool === 'rect' && dx >= 1 && dy >= 1) {
      const x1 = Math.min(dragDraft.x1, dragDraft.x2);
      const y1 = Math.min(dragDraft.y1, dragDraft.y2);
      const x2 = Math.max(dragDraft.x1, dragDraft.x2);
      const y2 = Math.max(dragDraft.y1, dragDraft.y2);
      const id = nextElId;
      gameAudio.playPop();
      setElements((prev) => [
        ...prev,
        { kind: 'rect', id, x1, y1, x2, y2, colorIdx, label: draftLabel.trim() },
      ]);
      setNextElId((n) => n + 1);
      setSelectedElId(id);
    } else if (planTool === 'tri' && dx >= 1 && dy >= 1) {
      const x1 = Math.min(dragDraft.x1, dragDraft.x2);
      const y1 = Math.min(dragDraft.y1, dragDraft.y2);
      const x2 = Math.max(dragDraft.x1, dragDraft.x2);
      const y2 = Math.max(dragDraft.y1, dragDraft.y2);
      const id = nextElId;
      gameAudio.playPop();
      setElements((prev) => [
        ...prev,
        {
          kind: 'tri',
          id,
          x1,
          y1,
          x2,
          y2,
          variant: triVariant,
          colorIdx,
          label: draftLabel.trim(),
        },
      ]);
      setNextElId((n) => n + 1);
      setSelectedElId(id);
    } else if (planTool === 'line' && (dx >= 1 || dy >= 1)) {
      const id = nextElId;
      gameAudio.playPop();
      setElements((prev) => [
        ...prev,
        {
          kind: 'line',
          id,
          x1: dragDraft.x1,
          y1: dragDraft.y1,
          x2: dragDraft.x2,
          y2: dragDraft.y2,
          colorIdx,
          label: draftLabel.trim(),
        },
      ]);
      setNextElId((n) => n + 1);
      setSelectedElId(id);
    }
    setDragDraft(null);
  };

  const handleElementClick = (e: React.MouseEvent, elId: number) => {
    if (planTool === 'erase') {
      e.stopPropagation();
      gameAudio.playPop();
      setElements((prev) => prev.filter((item) => item.id !== elId));
      if (selectedElId === elId) setSelectedElId(null);
    } else if (planTool !== 'paint') {
      e.stopPropagation();
      setSelectedElId(elId);
    }
  };

  const handleUndo = () => {
    if (tab === 'plano') {
      if (elements.length > 0) {
        gameAudio.playPop();
        setElements((prev) => prev.slice(0, -1));
      } else {
        const keys = Object.keys(paintedCells);
        if (keys.length > 0) {
          gameAudio.playPop();
          const next = { ...paintedCells };
          delete next[keys[keys.length - 1]];
          setPaintedCells(next);
        }
      }
    }
  };

  const handleReset = () => {
    gameAudio.playPop();
    if (tab === 'plano') {
      setElements([]);
      setPaintedCells({});
      setSelectedElId(null);
      setDragDraft(null);
      setShowMeasures(false);
    } else {
      if (spaceMode === 'prisma') {
        setPrismL(4);
        setPrismW(3);
        setPrismH(2);
        setExplodeLayers(false);
        setHighlightLayer(null);
      } else {
        setVoxels(createEmptyVoxels());
      }
      setShowVolume(false);
    }
  };

  const inspectedEl = useMemo(() => {
    if (elements.length === 0) return null;
    return elements.find((e) => e.id === selectedElId) || elements[elements.length - 1];
  }, [elements, selectedElId]);

  const paintedCount = Object.keys(paintedCells).length;

  const formatRealScale = (gridUnits: number) => {
    if (planScale === 1) return `${formatNumberLocale(gridUnits, locale)} ${planUnit}`;
    const realCm = gridUnits * planScale;
    const realM = realCm / 100;
    return `${formatNumberLocale(gridUnits, locale)} cm → ${formatNumberLocale(realM, locale, realM % 1 === 0 ? 0 : 2)} m`;
  };

  // --- Cálculos del espacio 3D isométrico ---
  const totalVoxels = useMemo(
    () => voxels.reduce((acc, row) => acc + row.reduce((rAcc, h) => rAcc + h, 0), 0),
    [voxels]
  );

  // Proyección isométrica compartida (x derecha-abajo, y izquierda-abajo, z arriba)
  const renderIsoCube = (
    gx: number,
    gy: number,
    gz: number,
    tileW: number,
    tileH: number,
    cubeH: number,
    originIsoX: number,
    originIsoY: number,
    colors: { top: string; left: string; right: string; stroke: string },
    onClick?: () => void,
    key?: string,
    opacity = 1
  ) => {
    const cx = originIsoX + (gx - gy) * (tileW / 2);
    const cy = originIsoY + (gx + gy) * (tileH / 2) - gz * cubeH;

    const topPts = `${cx},${cy - tileH / 2} ${cx + tileW / 2},${cy} ${cx},${cy + tileH / 2} ${cx - tileW / 2},${cy}`;
    const leftPts = `${cx - tileW / 2},${cy} ${cx},${cy + tileH / 2} ${cx},${cy + tileH / 2 + cubeH} ${cx - tileW / 2},${cy + cubeH}`;
    const rightPts = `${cx},${cy + tileH / 2} ${cx + tileW / 2},${cy} ${cx + tileW / 2},${cy + cubeH} ${cx},${cy + tileH / 2 + cubeH}`;

    return (
      <g
        key={key}
        opacity={opacity}
        onClick={onClick}
        className={onClick ? 'cursor-pointer hover:brightness-110 transition-all' : undefined}
      >
        <polygon points={leftPts} fill={colors.left} stroke={colors.stroke} strokeWidth={0.9} strokeLinejoin="round" />
        <polygon points={rightPts} fill={colors.right} stroke={colors.stroke} strokeWidth={0.9} strokeLinejoin="round" />
        <polygon points={topPts} fill={colors.top} stroke={colors.stroke} strokeWidth={0.9} strokeLinejoin="round" />
      </g>
    );
  };

  const tabPlanLabel = pick({
    es: 'Plano y Geometría 2D',
    eu: '2D Planoa eta Geometria',
    ca: 'Plànol i Geometria 2D',
    gl: 'Plano e Xeometría 2D',
  });
  const tabSpaceLabel = pick({
    es: 'Espacio y Volumen 3D',
    eu: '3D Espazioa eta Bolumena',
    ca: 'Espai i Volum 3D',
    gl: 'Espazo e Volume 3D',
  });
  const headerTitle = pick({
    es: 'Taller de Plano y Espacio',
    eu: 'Plano eta Espazio Tailerra',
    ca: 'Taller de Plànol i Espai',
    gl: 'Obradoiro de Plano e Espazo',
  });
  const eyeLabel =
    tab === 'plano'
      ? showMeasures
        ? pick({
            es: 'Ocultar cálculos',
            eu: 'Kalkuluak ezkutatu',
            ca: 'Amagar càlculs',
            gl: 'Ocultar cálculos',
          })
        : pick({
            es: 'Ver área y perímetro',
            eu: 'Azalera eta perimetroa',
            ca: 'Veure àrea i perímetre',
            gl: 'Ver área e perímetro',
          })
      : showVolume
      ? pick({
          es: 'Ocultar volumen',
          eu: 'Bolumena ezkutatu',
          ca: 'Amagar volum',
          gl: 'Ocultar volume',
        })
      : pick({
          es: 'Ver volumen',
          eu: 'Bolumena ikusi',
          ca: 'Veure volum',
          gl: 'Ver volume',
        });

  const undoLabel = pick({ es: 'Deshacer', eu: 'Desegin', ca: 'Desfer', gl: 'Desfacer' });
  const resetLabel = pick({ es: 'Vaciar', eu: 'Hustu', ca: 'Buidar', gl: 'Baleirar' });

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3.5">
      <CustomWorkbenchPromptBar
        tool="GeometrySpaceWorkbench"
        guidedPrompt={guidedPrompt}
        guidedTarget={guidedTarget}
        guidedUnit={guidedUnit}
        guidedHint={guidedHint}
      />
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-black text-emerald-300">{headerTitle}</span>
          <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setTab('plano');
              }}
              title={tabPlanLabel}
              aria-label={tabPlanLabel}
              className={`${
                iconOnlyActions ? 'p-1.5' : 'px-2.5 py-1 gap-1.5'
              } rounded-md text-[11px] font-bold inline-flex items-center justify-center cursor-pointer transition-colors ${
                tab === 'plano'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              {!iconOnlyActions && <span>{tabPlanLabel}</span>}
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setTab('espacio');
              }}
              title={tabSpaceLabel}
              aria-label={tabSpaceLabel}
              className={`${
                iconOnlyActions ? 'p-1.5' : 'px-2.5 py-1 gap-1.5'
              } rounded-md text-[11px] font-bold inline-flex items-center justify-center cursor-pointer transition-colors ${
                tab === 'espacio'
                  ? 'bg-violet-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              {!iconOnlyActions && <span>{tabSpaceLabel}</span>}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              gameAudio.playPop();
              if (tab === 'plano') {
                setShowMeasures((v) => !v);
              } else {
                setShowVolume((v) => !v);
              }
            }}
            title={eyeLabel}
            aria-label={eyeLabel}
            className={`${
              iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
            } rounded-lg text-[11px] font-bold border inline-flex items-center justify-center cursor-pointer transition-all ${
              (tab === 'plano' ? showMeasures : showVolume)
                ? 'bg-amber-400 border-amber-300 text-slate-950'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {(tab === 'plano' ? showMeasures : showVolume) ? (
              <EyeOff className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            ) : (
              <Eye className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            )}
            {!iconOnlyActions && <span>{eyeLabel}</span>}
          </button>

          {tab === 'plano' && (elements.length > 0 || paintedCount > 0) && (
            <button
              type="button"
              onClick={handleUndo}
              title={undoLabel}
              aria-label={undoLabel}
              className={`${
                iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
              } rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 inline-flex items-center justify-center cursor-pointer`}
            >
              <Undo2 className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
              {!iconOnlyActions && <span>{undoLabel}</span>}
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            title={resetLabel}
            aria-label={resetLabel}
            className={`${
              iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
            } rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center justify-center cursor-pointer`}
          >
            <RotateCcw className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            {!iconOnlyActions && <span>{resetLabel}</span>}
          </button>
        </div>
      </div>

      {tab === 'plano' ? (
        <>
          {/* Barra de herramientas de dibujo + Unidad + Escala */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 text-xs">
            {/* Selector de forma / herramienta */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-2 flex flex-wrap items-center gap-1.5">
              {(
                [
                  {
                    id: 'rect' as PlanTool,
                    icon: Square,
                    label: pick({ es: 'Sala / Rect.', eu: 'Gela / Laukiz.', ca: 'Sala / Rect.', gl: 'Sala / Rect.' }),
                  },
                  {
                    id: 'tri' as PlanTool,
                    icon: Triangle,
                    label: pick({ es: 'Triángulo', eu: 'Hirukia', ca: 'Triangle', gl: 'Triángulo' }),
                  },
                  {
                    id: 'line' as PlanTool,
                    icon: Minus,
                    label: pick({ es: 'Muro / Ruta', eu: 'Horma / Bidea', ca: 'Mur / Ruta', gl: 'Muro / Ruta' }),
                  },
                  {
                    id: 'paint' as PlanTool,
                    icon: Paintbrush,
                    label: pick({ es: 'Casillas', eu: 'Laukitxoak', ca: 'Caselles', gl: 'Casiñas' }),
                  },
                  {
                    id: 'erase' as PlanTool,
                    icon: Eraser,
                    label: pick({ es: 'Borrar', eu: 'Ezabatu', ca: 'Esborrar', gl: 'Borrar' }),
                  },
                ]
              ).map((toolItem) => {
                const Icon = toolItem.icon;
                const active = planTool === toolItem.id;
                return (
                  <button
                    key={toolItem.id}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setPlanTool(toolItem.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? toolItem.id === 'erase'
                          ? 'bg-rose-500 border-rose-300 text-white'
                          : 'bg-emerald-500 border-emerald-300 text-slate-950'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{toolItem.label}</span>
                  </button>
                );
              })}

              {planTool === 'tri' && (
                <div className="inline-flex items-center gap-1 pl-1 border-l border-slate-700">
                  {(['rectangulo', 'isosceles'] as const).map((tv) => (
                    <button
                      key={tv}
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setTriVariant(tv);
                      }}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                        triVariant === tv
                          ? 'bg-cyan-500 border-cyan-300 text-slate-950'
                          : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      {tv === 'rectangulo'
                        ? pick({ es: 'Rectángulo', eu: 'Zuzena', ca: 'Rectangle', gl: 'Rectángulo' })
                        : pick({ es: 'Isósceles', eu: 'Isoszelea', ca: 'Isòsceles', gl: 'Isóscele' })}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Color, etiqueta, unidad y escala */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {SHAPE_PALETTE.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setColorIdx(idx);
                    }}
                    aria-label={c.id}
                    className={`w-5 h-5 rounded-md ${c.chipBg} cursor-pointer transition-transform ${
                      colorIdx === idx ? 'ring-2 ring-white scale-110' : 'opacity-65 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1 flex-1 min-w-[110px]">
                <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  maxLength={14}
                  value={draftLabel}
                  onChange={(e) => setDraftLabel(e.target.value)}
                  placeholder={pick({
                    es: 'Etiqueta (ej. Patio)',
                    eu: 'Etiketa (ad. Patioa)',
                    ca: 'Etiqueta (ex. Pati)',
                    gl: 'Etiqueta (ex. Patio)',
                  })}
                  className="w-full h-7 px-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-[11px] font-semibold focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>
          </div>

          {/* Barra de cuadrícula, unidad y escala */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400">
                {pick({ es: 'Cuadrícula:', eu: 'Sarea:', ca: 'Graella:', gl: 'Grade:' })}
              </span>
              {GRID_PRESETS.map((gp, idx) => (
                <button
                  key={gp.label}
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setGridPresetIdx(idx);
                  }}
                  className={`px-2 py-0.5 rounded-md font-mono tabular-nums text-[11px] font-bold border cursor-pointer ${
                    gridPresetIdx === idx
                      ? 'bg-indigo-500 border-indigo-300 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                >
                  {gp.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                <Ruler className="w-3 h-3 text-slate-400" />
                {(['m', 'cm', 'dm', 'u'] as PlanUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setPlanUnit(u);
                      if (u !== 'cm') setPlanScale(1);
                    }}
                    className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-black border cursor-pointer ${
                      planUnit === u
                        ? 'bg-cyan-500 border-cyan-300 text-slate-950'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
                <span className="text-[10px] font-bold text-slate-400">
                  {pick({ es: 'Escala:', eu: 'Eskala:', ca: 'Escala:', gl: 'Escala:' })}
                </span>
                {([1, 50, 100, 200] as PlanScale[]).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setPlanScale(sc);
                      if (sc !== 1) setPlanUnit('cm');
                    }}
                    className={`px-1.5 py-0.5 rounded-md font-mono tabular-nums text-[10px] font-black border cursor-pointer ${
                      planScale === sc
                        ? 'bg-amber-400 border-amber-300 text-slate-950'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    1:{sc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lienzo SVG interactivo 2D */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-2">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${svgW} ${svgH}`}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={commitDragDraft}
              onPointerCancel={commitDragDraft}
              className="w-full h-64 sm:h-72 bg-slate-950 rounded-xl border border-slate-800 touch-none select-none cursor-crosshair"
              role="img"
              aria-label={tabPlanLabel}
            >
              {/* Fondo de cuadrícula */}
              <rect
                x={originX}
                y={originY}
                width={gridW}
                height={gridH}
                fill="#020617"
                stroke="#334155"
                strokeWidth={1.4}
              />

              {/* Casillas pintadas individualmente */}
              {Object.entries(paintedCells).map(([key, cIdx]) => {
                const [cxStr, cyStr] = key.split(',');
                const cx = Number(cxStr);
                const cy = Number(cyStr);
                if (cx >= cols || cy >= rows) return null;
                const pal = SHAPE_PALETTE[cIdx] || SHAPE_PALETTE[0];
                return (
                  <rect
                    key={`cell-${key}`}
                    x={originX + cx * cellSize + 0.5}
                    y={originY + cy * cellSize + 0.5}
                    width={cellSize - 1}
                    height={cellSize - 1}
                    fill={pal.fill}
                    stroke={pal.stroke}
                    strokeWidth={0.8}
                  />
                );
              })}

              {/* Líneas de cuadrícula y numeración de bordes */}
              {Array.from({ length: cols + 1 }).map((_, ix) => {
                const x = originX + ix * cellSize;
                const isMajor = ix % 5 === 0;
                return (
                  <g key={`vx-${ix}`}>
                    <line
                      x1={x}
                      y1={originY}
                      x2={x}
                      y2={originY + gridH}
                      stroke={isMajor ? '#334155' : '#1e293b'}
                      strokeWidth={isMajor ? 1.1 : 0.7}
                    />
                    {(ix % 2 === 0 || cols <= 12) && (
                      <text
                        x={x}
                        y={originY - 6}
                        textAnchor="middle"
                        fill="#64748b"
                        fontSize={8.5}
                        fontFamily="monospace"
                      >
                        {ix}
                      </text>
                    )}
                  </g>
                );
              })}

              {Array.from({ length: rows + 1 }).map((_, iy) => {
                const y = originY + iy * cellSize;
                const isMajor = iy % 5 === 0;
                return (
                  <g key={`hy-${iy}`}>
                    <line
                      x1={originX}
                      y1={y}
                      x2={originX + gridW}
                      y2={y}
                      stroke={isMajor ? '#334155' : '#1e293b'}
                      strokeWidth={isMajor ? 1.1 : 0.7}
                    />
                    {(iy % 2 === 0 || rows <= 8) && (
                      <text
                        x={originX - 8}
                        y={y + 3}
                        textAnchor="end"
                        fill="#64748b"
                        fontSize={8.5}
                        fontFamily="monospace"
                      >
                        {iy}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Elementos dibujados (rectángulos, triángulos, líneas) */}
              {elements.map((el) => {
                const pal = SHAPE_PALETTE[el.colorIdx] || SHAPE_PALETTE[0];
                const isSel = selectedElId === el.id;

                if (el.kind === 'rect') {
                  const rx = originX + el.x1 * cellSize;
                  const ry = originY + el.y1 * cellSize;
                  const wUnits = el.x2 - el.x1;
                  const hUnits = el.y2 - el.y1;
                  const rw = wUnits * cellSize;
                  const rh = hUnits * cellSize;
                  return (
                    <g
                      key={el.id}
                      onClick={(e) => handleElementClick(e, el.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={rx}
                        y={ry}
                        width={rw}
                        height={rh}
                        fill={pal.fill}
                        stroke={isSel ? '#ffffff' : pal.stroke}
                        strokeWidth={isSel ? 2.4 : 1.8}
                      />
                      {/* Cota base */}
                      <text
                        x={rx + rw / 2}
                        y={ry + rh + 12}
                        textAnchor="middle"
                        fill={pal.stroke}
                        fontSize={10}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {wUnits} {planUnit}
                      </text>
                      {/* Cota altura */}
                      <text
                        x={rx + rw + 6}
                        y={ry + rh / 2 + 3}
                        textAnchor="start"
                        fill={pal.stroke}
                        fontSize={10}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {hUnits} {planUnit}
                      </text>
                      {el.label && (
                        <text
                          x={rx + rw / 2}
                          y={ry + rh / 2 + 3}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize={10.5}
                          fontWeight="bold"
                        >
                          {el.label}
                        </text>
                      )}
                    </g>
                  );
                }

                if (el.kind === 'tri') {
                  const rx = originX + el.x1 * cellSize;
                  const ry = originY + el.y1 * cellSize;
                  const wUnits = el.x2 - el.x1;
                  const hUnits = el.y2 - el.y1;
                  const rw = wUnits * cellSize;
                  const rh = hUnits * cellSize;
                  const pts =
                    el.variant === 'rectangulo'
                      ? `${rx},${ry + rh} ${rx + rw},${ry + rh} ${rx},${ry}`
                      : `${rx},${ry + rh} ${rx + rw},${ry + rh} ${rx + rw / 2},${ry}`;
                  const heightX = el.variant === 'rectangulo' ? rx : rx + rw / 2;
                  return (
                    <g
                      key={el.id}
                      onClick={(e) => handleElementClick(e, el.id)}
                      className="cursor-pointer"
                    >
                      {/* Caja envolvente punteada para ver base × altura ÷ 2 */}
                      <rect
                        x={rx}
                        y={ry}
                        width={rw}
                        height={rh}
                        fill="none"
                        stroke={pal.stroke}
                        strokeOpacity={0.28}
                        strokeDasharray="3 3"
                        strokeWidth={1}
                      />
                      <polygon
                        points={pts}
                        fill={pal.fill}
                        stroke={isSel ? '#ffffff' : pal.stroke}
                        strokeWidth={isSel ? 2.4 : 1.8}
                        strokeLinejoin="round"
                      />
                      {el.variant === 'isosceles' && (
                        <line
                          x1={heightX}
                          y1={ry}
                          x2={heightX}
                          y2={ry + rh}
                          stroke={pal.stroke}
                          strokeDasharray="3 2"
                          strokeWidth={1.2}
                        />
                      )}
                      <text
                        x={rx + rw / 2}
                        y={ry + rh + 12}
                        textAnchor="middle"
                        fill={pal.stroke}
                        fontSize={10}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        b={wUnits} {planUnit}
                      </text>
                      <text
                        x={rx - 6}
                        y={ry + rh / 2 + 3}
                        textAnchor="end"
                        fill={pal.stroke}
                        fontSize={10}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        h={hUnits} {planUnit}
                      </text>
                      {el.label && (
                        <text
                          x={rx + rw / 2}
                          y={ry + rh * 0.68}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize={10}
                          fontWeight="bold"
                        >
                          {el.label}
                        </text>
                      )}
                    </g>
                  );
                }

                // Línea / ruta
                const lx1 = originX + el.x1 * cellSize;
                const ly1 = originY + el.y1 * cellSize;
                const lx2 = originX + el.x2 * cellSize;
                const ly2 = originY + el.y2 * cellSize;
                const lenUnits = Math.hypot(el.x2 - el.x1, el.y2 - el.y1);
                return (
                  <g
                    key={el.id}
                    onClick={(e) => handleElementClick(e, el.id)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={lx1}
                      y1={ly1}
                      x2={lx2}
                      y2={ly2}
                      stroke={isSel ? '#ffffff' : pal.stroke}
                      strokeWidth={isSel ? 3.5 : 2.6}
                      strokeLinecap="round"
                    />
                    <circle cx={lx1} cy={ly1} r={3.5} fill={pal.stroke} />
                    <circle cx={lx2} cy={ly2} r={3.5} fill={pal.stroke} />
                    <text
                      x={(lx1 + lx2) / 2}
                      y={(ly1 + ly2) / 2 - 6}
                      textAnchor="middle"
                      fill={pal.stroke}
                      fontSize={10}
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {el.label
                        ? `${el.label} (${formatNumberLocale(lenUnits, locale, lenUnits % 1 === 0 ? 0 : 1)} ${planUnit})`
                        : `${formatNumberLocale(lenUnits, locale, lenUnits % 1 === 0 ? 0 : 1)} ${planUnit}`}
                    </text>
                  </g>
                );
              })}

              {/* Previsualización al arrastrar */}
              {dragDraft && (() => {
                const pal = SHAPE_PALETTE[colorIdx] || SHAPE_PALETTE[0];
                const x1 = Math.min(dragDraft.x1, dragDraft.x2);
                const y1 = Math.min(dragDraft.y1, dragDraft.y2);
                const x2 = Math.max(dragDraft.x1, dragDraft.x2);
                const y2 = Math.max(dragDraft.y1, dragDraft.y2);
                const dx = x2 - x1;
                const dy = y2 - y1;
                const rx = originX + x1 * cellSize;
                const ry = originY + y1 * cellSize;
                const rw = dx * cellSize;
                const rh = dy * cellSize;

                if (planTool === 'line') {
                  const lx1 = originX + dragDraft.x1 * cellSize;
                  const ly1 = originY + dragDraft.y1 * cellSize;
                  const lx2 = originX + dragDraft.x2 * cellSize;
                  const ly2 = originY + dragDraft.y2 * cellSize;
                  const len = Math.hypot(dragDraft.x2 - dragDraft.x1, dragDraft.y2 - dragDraft.y1);
                  return (
                    <g>
                      <line
                        x1={lx1}
                        y1={ly1}
                        x2={lx2}
                        y2={ly2}
                        stroke={pal.stroke}
                        strokeDasharray="4 3"
                        strokeWidth={2.4}
                      />
                      <text
                        x={(lx1 + lx2) / 2}
                        y={(ly1 + ly2) / 2 - 8}
                        textAnchor="middle"
                        fill="#fde68a"
                        fontSize={10.5}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {formatNumberLocale(len, locale, len % 1 === 0 ? 0 : 1)} {planUnit}
                      </text>
                    </g>
                  );
                }

                if (planTool === 'tri' && dx > 0 && dy > 0) {
                  const pts =
                    triVariant === 'rectangulo'
                      ? `${rx},${ry + rh} ${rx + rw},${ry + rh} ${rx},${ry}`
                      : `${rx},${ry + rh} ${rx + rw},${ry + rh} ${rx + rw / 2},${ry}`;
                  return (
                    <g>
                      <polygon
                        points={pts}
                        fill={pal.fill}
                        stroke={pal.stroke}
                        strokeDasharray="4 3"
                        strokeWidth={2}
                      />
                      <text
                        x={rx + rw / 2}
                        y={ry + rh + 12}
                        textAnchor="middle"
                        fill="#fde68a"
                        fontSize={10}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {dx} × {dy} {planUnit}
                      </text>
                    </g>
                  );
                }

                return (
                  <g>
                    <rect
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      fill={pal.fill}
                      stroke={pal.stroke}
                      strokeDasharray="4 3"
                      strokeWidth={2}
                    />
                    {dx > 0 && dy > 0 && (
                      <text
                        x={rx + rw / 2}
                        y={ry + rh / 2 + 4}
                        textAnchor="middle"
                        fill="#fde68a"
                        fontSize={11}
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {dx} × {dy} {planUnit}
                      </text>
                    )}
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* Pie de medidas e inspección sin spoilers */}
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-slate-300 font-semibold">
              {!inspectedEl && paintedCount === 0
                ? pick({
                    es: 'Arrastra sobre la cuadrícula para trazar habitaciones, rectángulos, triángulos o muros.',
                    eu: 'Arrastatu sarearen gainean gelak, laukizuzenak, hirukiak edo hormak marrazteko.',
                    ca: 'Arrossega sobre la graella per traçar habitacions, rectangles, triangles o murs.',
                    gl: 'Arrastra sobre a grade para trazar habitacións, rectángulos, triángulos ou muros.',
                  })
                : inspectedEl
                ? (() => {
                    if (inspectedEl.kind === 'rect') {
                      const b = inspectedEl.x2 - inspectedEl.x1;
                      const h = inspectedEl.y2 - inspectedEl.y1;
                      const p = 2 * (b + h);
                      const a = b * h;
                      return (
                        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                          <span className="text-emerald-300 font-black">
                            {inspectedEl.label ? `${inspectedEl.label}: ` : ''}
                            {b} × {h} {planUnit}
                          </span>
                          {planScale !== 1 && (
                            <span className="text-cyan-300">
                              ({formatRealScale(b)} × {formatRealScale(h)})
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 text-amber-300 font-bold">
                            {pick({ es: 'Perímetro', eu: 'Perimetroa', ca: 'Perímetre', gl: 'Perímetro' })}:{' '}
                            {showMeasures ? `${formatNumberLocale(p, locale)} ${planUnit}` : '?'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 text-cyan-300 font-bold">
                            {pick({ es: 'Área', eu: 'Azalera', ca: 'Àrea', gl: 'Área' })}:{' '}
                            {showMeasures ? `${formatNumberLocale(a, locale)} ${planUnit}²` : '?'}
                          </span>
                        </div>
                      );
                    }
                    if (inspectedEl.kind === 'tri') {
                      const b = inspectedEl.x2 - inspectedEl.x1;
                      const h = inspectedEl.y2 - inspectedEl.y1;
                      const a = (b * h) / 2;
                      return (
                        <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                          <span className="text-emerald-300 font-black">
                            {inspectedEl.label ? `${inspectedEl.label}: ` : ''}
                            b={b} {planUnit}, h={h} {planUnit}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 text-cyan-300 font-bold">
                            {pick({ es: 'Área (b×h÷2)', eu: 'Azalera (b×h÷2)', ca: 'Àrea (b×h÷2)', gl: 'Área (b×h÷2)' })}:{' '}
                            {showMeasures
                              ? `${formatNumberLocale(a, locale, a % 1 === 0 ? 0 : 1)} ${planUnit}²`
                              : '?'}
                          </span>
                        </div>
                      );
                    }
                    const len = Math.hypot(inspectedEl.x2 - inspectedEl.x1, inspectedEl.y2 - inspectedEl.y1);
                    return (
                      <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                        <span className="text-emerald-300 font-black">
                          {inspectedEl.label ? `${inspectedEl.label}: ` : ''}
                          {formatNumberLocale(len, locale, len % 1 === 0 ? 0 : 1)} {planUnit}
                        </span>
                        {planScale !== 1 && (
                          <span className="text-amber-300 font-bold">
                            {showMeasures ? formatRealScale(Number(len.toFixed(2))) : `Real (1:${planScale}): ? m`}
                          </span>
                        )}
                      </div>
                    );
                  })()
                : null}
            </div>

            {paintedCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 text-cyan-300 font-mono tabular-nums font-bold">
                {pick({ es: 'Casillas pintadas', eu: 'Margotutakoak', ca: 'Caselles pintades', gl: 'Casiñas pintadas' })}:{' '}
                {showMeasures ? `${paintedCount} ${planUnit}²` : '?'}
              </span>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Controles Espacio y Volumen 3D */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs">
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setSpaceMode('prisma');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  spaceMode === 'prisma'
                    ? 'bg-violet-500 border-violet-300 text-white'
                    : 'bg-slate-950 border-slate-700 text-slate-300'
                }`}
              >
                {pick({ es: 'Prisma / Módulo 3D', eu: '3D Prisma / Modulua', ca: 'Prisma / Mòdul 3D', gl: 'Prisma / Módulo 3D' })}
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setSpaceMode('voxels');
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  spaceMode === 'voxels'
                    ? 'bg-violet-500 border-violet-300 text-white'
                    : 'bg-slate-950 border-slate-700 text-slate-300'
                }`}
              >
                {pick({ es: 'Construir con cubos', eu: 'Kuboekin eraiki', ca: 'Construir amb cubs', gl: 'Construír con cubos' })}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['dm', 'cm', 'm'] as SpaceUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setSpaceUnit(u);
                  }}
                  className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-black border cursor-pointer ${
                    spaceUnit === u
                      ? 'bg-cyan-500 border-cyan-300 text-slate-950'
                      : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                >
                  {u}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setRotateView((v) => !v);
                }}
                className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-950 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                {pick({ es: 'Girar vista', eu: 'Bira eman', ca: 'Girar vista', gl: 'Xirar vista' })}
              </button>
            </div>
          </div>

          {spaceMode === 'prisma' ? (
            <>
              {/* Dimensiones Largo × Ancho × Alto y capas */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {[
                  {
                    label: pick({ es: 'Largo', eu: 'Luzera', ca: 'Llarg', gl: 'Longo' }),
                    val: prismL,
                    set: setPrismL,
                    max: 8,
                    color: 'text-cyan-300',
                  },
                  {
                    label: pick({ es: 'Ancho', eu: 'Zabalera', ca: 'Ample', gl: 'Ancho' }),
                    val: prismW,
                    set: setPrismW,
                    max: 8,
                    color: 'text-emerald-300',
                  },
                  {
                    label: pick({ es: 'Alto (capas)', eu: 'Altuera (geruzak)', ca: 'Alt (capes)', gl: 'Alto (capas)' }),
                    val: prismH,
                    set: setPrismH,
                    max: 6,
                    color: 'text-amber-300',
                  },
                ].map((dim) => (
                  <div
                    key={dim.label}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-2 flex items-center justify-between gap-2"
                  >
                    <span className={`text-[11px] font-black ${dim.color}`}>{dim.label}:</span>
                    <div className="flex items-center gap-1 font-mono tabular-nums font-black">
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          dim.set((v) => Math.max(1, v - 1));
                        }}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-11 text-center text-white">
                        {dim.val} {spaceUnit}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          dim.set((v) => Math.min(dim.max, v + 1));
                        }}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Control de separación por capas */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setExplodeLayers((v) => !v);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                    explodeLayers
                      ? 'bg-amber-400 border-amber-300 text-slate-950'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {pick({
                      es: 'Separar por capas',
                      eu: 'Geruzaka banandu',
                      ca: 'Separar per capes',
                      gl: 'Separar por capas',
                    })}
                  </span>
                </button>

                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[10px] text-slate-400 font-bold">
                    {pick({ es: 'Resaltar capa:', eu: 'Geruza:', ca: 'Ressaltar capa:', gl: 'Resaltar capa:' })}
                  </span>
                  {Array.from({ length: prismH }).map((_, idx) => {
                    const layerNum = idx + 1;
                    return (
                      <button
                        key={layerNum}
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setHighlightLayer((cur) => (cur === idx ? null : idx));
                        }}
                        className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-black border cursor-pointer ${
                          highlightLayer === idx
                            ? 'bg-violet-500 border-violet-300 text-white'
                            : 'bg-slate-950 border-slate-700 text-slate-300'
                        }`}
                      >
                        {layerNum}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SVG Isométrico Prisma 3D */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2">
                {(() => {
                  const effL = rotateView ? prismW : prismL;
                  const effW = rotateView ? prismL : prismW;
                  const layerGap = explodeLayers ? 10 : 0;
                  const totalFoot = effL + effW;
                  const tileW = Math.min(34, Math.max(18, 360 / Math.max(4, totalFoot)));
                  const tileH = tileW * 0.52;
                  const cubeH = tileW * 0.56;
                  const maxStackH = prismH * cubeH + Math.max(0, prismH - 1) * layerGap;
                  const originIsoX = 280 + ((effW - effL) * tileW) / 4;
                  const originIsoY = Math.max(92, 165 - ((effL + effW) * tileH) / 4 + maxStackH * 0.25);

                  const cubes: React.ReactNode[] = [];
                  for (let gz = 0; gz < prismH; gz++) {
                    const zOffset = gz + (explodeLayers ? (gz * layerGap) / cubeH : 0);
                    const isDimmed = highlightLayer !== null && highlightLayer !== gz;
                    const layerPalette =
                      highlightLayer === gz
                        ? { top: '#fbbf24', left: '#d97706', right: '#b45309', stroke: '#fef3c7' }
                        : gz % 2 === 0
                        ? { top: '#38bdf8', left: '#0284c7', right: '#0369a1', stroke: '#0f172a' }
                        : { top: '#a78bfa', left: '#7c3aed', right: '#6d28d9', stroke: '#0f172a' };

                    for (let gy = 0; gy < effW; gy++) {
                      for (let gx = 0; gx < effL; gx++) {
                        cubes.push(
                          renderIsoCube(
                            gx,
                            gy,
                            zOffset,
                            tileW,
                            tileH,
                            cubeH,
                            originIsoX,
                            originIsoY,
                            layerPalette,
                            undefined,
                            `p-${gx}-${gy}-${gz}`,
                            isDimmed ? 0.28 : 1
                          )
                        );
                      }
                    }
                  }

                  return (
                    <svg
                      viewBox="0 0 560 270"
                      className="w-full h-60 sm:h-64 bg-slate-950 rounded-xl border border-slate-800"
                      role="img"
                      aria-label={tabSpaceLabel}
                    >
                      {cubes}
                      <text x={18} y={24} fill="#7dd3fc" fontSize={11} fontWeight="bold" fontFamily="monospace">
                        {effL} × {effW} × {prismH} {spaceUnit}
                      </text>
                      {spaceUnit === 'dm' && (
                        <text x={542} y={24} textAnchor="end" fill="#6ee7b7" fontSize={10.5} fontWeight="bold" fontFamily="monospace">
                          1 dm³ = 1 L
                        </text>
                      )}
                    </svg>
                  );
                })()}
              </div>
            </>
          ) : (
            <>
              {/* Modo Construir con Cubos 3D */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-slate-800 rounded-xl px-3 py-1.5 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setVoxelAction('add');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      voxelAction === 'add'
                        ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    + {pick({ es: 'Apilar cubo', eu: 'Kuboa gehitu', ca: 'Apilar cub', gl: 'Apilar cubo' })}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setVoxelAction('remove');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      voxelAction === 'remove'
                        ? 'bg-rose-500 border-rose-300 text-white'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    − {pick({ es: 'Quitar cubo', eu: 'Kuboa kendu', ca: 'Treure cub', gl: 'Quitar cubo' })}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {SHAPE_PALETTE.slice(0, 4).map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setVoxelColorIdx(idx);
                      }}
                      aria-label={c.id}
                      className={`w-5 h-5 rounded-md ${c.chipBg} cursor-pointer ${
                        voxelColorIdx === idx ? 'ring-2 ring-white scale-110' : 'opacity-65'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2">
                {(() => {
                  const tileW = 42;
                  const tileH = 22;
                  const cubeH = 22;
                  const originIsoX = 280;
                  const originIsoY = 115;

                  const paletteMap = [
                    { top: '#38bdf8', left: '#0284c7', right: '#0369a1', stroke: '#0f172a' },
                    { top: '#fbbf24', left: '#d97706', right: '#b45309', stroke: '#0f172a' },
                    { top: '#34d399', left: '#059669', right: '#047857', stroke: '#0f172a' },
                    { top: '#fb7185', left: '#e11d48', right: '#be123c', stroke: '#0f172a' },
                  ];
                  const activePal = paletteMap[voxelColorIdx] || paletteMap[0];

                  const toggleVoxel = (ix: number, iy: number) => {
                    gameAudio.playPop();
                    setVoxels((prev) =>
                      prev.map((row, rx) =>
                        rx === ix
                          ? row.map((h, ry) =>
                              ry === iy
                                ? voxelAction === 'add'
                                  ? Math.min(VOXEL_MAX_H, h + 1)
                                  : Math.max(0, h - 1)
                                : h
                            )
                          : row
                      )
                    );
                  };

                  const elems: React.ReactNode[] = [];
                  for (let sum = 0; sum <= (VOXEL_GRID - 1) * 2; sum++) {
                    for (let ix = 0; ix < VOXEL_GRID; ix++) {
                      const iy = sum - ix;
                      if (iy < 0 || iy >= VOXEL_GRID) continue;
                      const rx = rotateView ? VOXEL_GRID - 1 - iy : ix;
                      const ry = rotateView ? ix : iy;
                      const h = voxels[rx][ry];

                      // Loseta base clicable
                      const cx = originIsoX + (ix - iy) * (tileW / 2);
                      const cy = originIsoY + (ix + iy) * (tileH / 2);
                      const basePts = `${cx},${cy - tileH / 2} ${cx + tileW / 2},${cy} ${cx},${cy + tileH / 2} ${cx - tileW / 2},${cy}`;
                      elems.push(
                        <polygon
                          key={`base-${ix}-${iy}`}
                          points={basePts}
                          fill="#0f172a"
                          stroke="#334155"
                          strokeWidth={1}
                          className="cursor-pointer hover:fill-slate-800"
                          onClick={() => toggleVoxel(rx, ry)}
                        />
                      );

                      for (let gz = 0; gz < h; gz++) {
                        elems.push(
                          renderIsoCube(
                            ix,
                            iy,
                            gz,
                            tileW,
                            tileH,
                            cubeH,
                            originIsoX,
                            originIsoY,
                            activePal,
                            () => toggleVoxel(rx, ry),
                            `vx-${ix}-${iy}-${gz}`
                          )
                        );
                      }
                    }
                  }

                  return (
                    <svg
                      viewBox="0 0 560 270"
                      className="w-full h-60 sm:h-64 bg-slate-950 rounded-xl border border-slate-800"
                      role="img"
                      aria-label={tabSpaceLabel}
                    >
                      {elems}
                    </svg>
                  );
                })()}
              </div>
            </>
          )}

          {/* Pie de volumen 3D */}
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
            {spaceMode === 'prisma' ? (
              <>
                <span className="text-slate-300 font-semibold">
                  {pick({
                    es: `Base: ${prismL} × ${prismW} · Capas: ${prismH}`,
                    eu: `Oinarria: ${prismL} × ${prismW} · Geruzak: ${prismH}`,
                    ca: `Base: ${prismL} × ${prismW} · Capes: ${prismH}`,
                    gl: `Base: ${prismL} × ${prismW} · Capas: ${prismH}`,
                  })}
                </span>
                <div className="flex items-center gap-2 font-mono tabular-nums font-black">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-amber-400/40 text-amber-300">
                    {pick({ es: 'Volumen', eu: 'Bolumena', ca: 'Volum', gl: 'Volume' })}:{' '}
                    {showVolume
                      ? `${formatNumberLocale(prismL * prismW * prismH, locale)} ${spaceUnit}³`
                      : '?'}
                  </span>
                  {spaceUnit === 'dm' && showVolume && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                      = {formatNumberLocale(prismL * prismW * prismH, locale)} L
                    </span>
                  )}
                </div>
              </>
            ) : (
              <>
                <span className="text-slate-300 font-semibold">
                  {pick({
                    es: 'Toca la rejilla o los cubos para construir un volumen 3D.',
                    eu: 'Sakatu sarean edo kuboetan 3D bolumen bat eraikitzeko.',
                    ca: 'Toca la graella o els cubs per construir un volum 3D.',
                    gl: 'Toca a grade ou os cubos para construír un volume 3D.',
                  })}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-amber-400/40 text-amber-300 font-mono tabular-nums font-black">
                  {pick({ es: 'Cubos', eu: 'Kuboak', ca: 'Cubs', gl: 'Cubos' })}:{' '}
                  {showVolume ? `${totalVoxels} ${spaceUnit}³` : '?'}
                </span>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};
