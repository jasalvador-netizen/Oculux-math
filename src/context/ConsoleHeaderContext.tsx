import React, { createContext, useContext, useState, useRef, useEffect, useCallback, useId } from 'react';

interface WorkModeMeta {
  active: boolean;
  code: string;
  isTeam: boolean;
}

interface TeacherViewMeta {
  active: boolean;
  isTeacherView: boolean;
}

interface PrintMeta {
  active: boolean;
  tooltip?: string;
}

interface CustomActionMeta {
  active: boolean;
  label: string;
  tooltip?: string;
  isAlternate?: boolean;
  onClick?: () => void;
}

export type ExposureSpeedMode = 'curso' | 'reto' | 'apoyo_dua' | 'personalizado';

export interface SpeedControlMeta {
  active: boolean;
  mode: ExposureSpeedMode;
  effectiveMs: number;
  baseMs: number;
  customMs: number | null;
  isConfigOpen: boolean;
  onCycleMode?: () => void;
  onChangeCustomMs?: (ms: number) => void;
  onCloseConfig?: () => void;
}

interface ConsoleHeaderContextValue {
  workModeVisible: boolean;
  setWorkModeVisible: React.Dispatch<React.SetStateAction<boolean>>;
  toggleWorkModeVisible: () => void;
  workModeMeta: WorkModeMeta;
  setWorkModeMeta: React.Dispatch<React.SetStateAction<WorkModeMeta>>;
  teacherViewMeta: TeacherViewMeta;
  setTeacherViewMeta: React.Dispatch<React.SetStateAction<TeacherViewMeta>>;
  triggerTeacherViewToggle: () => void;
  teacherToggleHandlerRef: React.MutableRefObject<(() => void) | null>;
  teacherOwnerRef: React.MutableRefObject<string | null>;
  printMeta: PrintMeta;
  setPrintMeta: React.Dispatch<React.SetStateAction<PrintMeta>>;
  triggerPrint: () => void;
  printHandlerRef: React.MutableRefObject<(() => void) | null>;
  printOwnerRef: React.MutableRefObject<string | null>;
  customActionMeta: CustomActionMeta;
  setCustomActionMeta: React.Dispatch<React.SetStateAction<CustomActionMeta>>;
  customActionOwnerRef: React.MutableRefObject<string | null>;
  speedControlMeta: SpeedControlMeta;
  setSpeedControlMeta: React.Dispatch<React.SetStateAction<SpeedControlMeta>>;
  speedOwnerRef: React.MutableRefObject<string | null>;
  speedCycleHandlerRef: React.MutableRefObject<(() => void) | null>;
  speedCustomMsHandlerRef: React.MutableRefObject<((ms: number) => void) | null>;
  speedCloseConfigHandlerRef: React.MutableRefObject<(() => void) | null>;
  triggerSpeedCycle: () => void;
  triggerSpeedCustomMs: (ms: number) => void;
  triggerSpeedCloseConfig: () => void;
  fullscreenGame: boolean;
  setFullscreenGame: React.Dispatch<React.SetStateAction<boolean>>;
  fullscreenOwnerRef: React.MutableRefObject<string | null>;
}

const ConsoleHeaderContext = createContext<ConsoleHeaderContextValue | null>(null);

export const ConsoleHeaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Predeterminado en "oculto" para que la zona de juego esté limpia al entrar
  const [workModeVisible, setWorkModeVisible] = useState<boolean>(false);
  const [fullscreenGame, setFullscreenGame] = useState<boolean>(false);
  const fullscreenOwnerRef = useRef<string | null>(null);
  const [workModeMeta, setWorkModeMeta] = useState<WorkModeMeta>({
    active: false,
    code: '1P',
    isTeam: false,
  });
  const [teacherViewMeta, setTeacherViewMeta] = useState<TeacherViewMeta>({
    active: false,
    isTeacherView: false,
  });
  const [printMeta, setPrintMeta] = useState<PrintMeta>({
    active: false,
  });
  const [customActionMeta, setCustomActionMeta] = useState<CustomActionMeta>({
    active: false,
    label: '',
  });
  const [speedControlMeta, setSpeedControlMeta] = useState<SpeedControlMeta>({
    active: false,
    mode: 'curso',
    effectiveMs: 320,
    baseMs: 320,
    customMs: null,
    isConfigOpen: false,
  });

  const teacherToggleHandlerRef = useRef<(() => void) | null>(null);
  const teacherOwnerRef = useRef<string | null>(null);
  const printHandlerRef = useRef<(() => void) | null>(null);
  const printOwnerRef = useRef<string | null>(null);
  const customActionOwnerRef = useRef<string | null>(null);
  const speedOwnerRef = useRef<string | null>(null);
  const speedCycleHandlerRef = useRef<(() => void) | null>(null);
  const speedCustomMsHandlerRef = useRef<((ms: number) => void) | null>(null);
  const speedCloseConfigHandlerRef = useRef<(() => void) | null>(null);

  const toggleWorkModeVisible = useCallback(() => {
    setWorkModeVisible((prev) => !prev);
  }, []);

  const triggerTeacherViewToggle = useCallback(() => {
    teacherToggleHandlerRef.current?.();
  }, []);

  const triggerPrint = useCallback(() => {
    printHandlerRef.current?.();
  }, []);

  const triggerSpeedCycle = useCallback(() => {
    speedCycleHandlerRef.current?.();
  }, []);

  const triggerSpeedCustomMs = useCallback((ms: number) => {
    speedCustomMsHandlerRef.current?.(ms);
  }, []);

  const triggerSpeedCloseConfig = useCallback(() => {
    speedCloseConfigHandlerRef.current?.();
  }, []);

  return (
    <ConsoleHeaderContext.Provider
      value={{
        workModeVisible,
        setWorkModeVisible,
        toggleWorkModeVisible,
        workModeMeta,
        setWorkModeMeta,
        teacherViewMeta,
        setTeacherViewMeta,
        triggerTeacherViewToggle,
        teacherToggleHandlerRef,
        teacherOwnerRef,
        printMeta,
        setPrintMeta,
        triggerPrint,
        printHandlerRef,
        printOwnerRef,
        customActionMeta,
        setCustomActionMeta,
        customActionOwnerRef,
        speedControlMeta,
        setSpeedControlMeta,
        speedOwnerRef,
        speedCycleHandlerRef,
        speedCustomMsHandlerRef,
        speedCloseConfigHandlerRef,
        triggerSpeedCycle,
        triggerSpeedCustomMs,
        triggerSpeedCloseConfig,
        fullscreenGame,
        setFullscreenGame,
        fullscreenOwnerRef,
      }}
    >
      {children}
    </ConsoleHeaderContext.Provider>
  );
};

export function useConsoleHeader(): ConsoleHeaderContextValue | null {
  return useContext(ConsoleHeaderContext);
}

export function useConsoleFullscreen(active: boolean) {
  const ctx = useConsoleHeader();
  const ownerId = useId();
  const setFullscreenGame = ctx?.setFullscreenGame;
  const fullscreenOwnerRef = ctx?.fullscreenOwnerRef;

  useEffect(() => {
    if (!setFullscreenGame || !fullscreenOwnerRef) return;
    if (active) {
      fullscreenOwnerRef.current = ownerId;
      setFullscreenGame(true);
    } else if (fullscreenOwnerRef.current === ownerId) {
      fullscreenOwnerRef.current = null;
      setFullscreenGame(false);
    }
    return () => {
      if (fullscreenOwnerRef.current === ownerId) {
        fullscreenOwnerRef.current = null;
        setFullscreenGame(false);
      }
    };
  }, [active, ownerId, setFullscreenGame, fullscreenOwnerRef]);
}

interface RegisterConsoleControlsOptions {
  enabled?: boolean;
  canToggleTeacherView?: boolean;
  isTeacherView?: boolean;
  onToggleTeacherView?: () => void;
  canPrint?: boolean;
  printTooltip?: string;
  onOpenPrint?: () => void;
  customAction?: CustomActionMeta;
  speedControl?: SpeedControlMeta;
}

export function useRegisterConsoleControls({
  enabled = true,
  canToggleTeacherView = false,
  isTeacherView = false,
  onToggleTeacherView,
  canPrint = false,
  printTooltip,
  onOpenPrint,
  customAction,
  speedControl,
}: RegisterConsoleControlsOptions) {
  const ctx = useConsoleHeader();
  const ownerId = useId();

  const onToggleRef = useRef(onToggleTeacherView);
  onToggleRef.current = onToggleTeacherView;

  const onPrintRef = useRef(onOpenPrint);
  onPrintRef.current = onOpenPrint;

  const customActionRef = useRef(customAction);
  customActionRef.current = customAction;

  const speedControlRef = useRef(speedControl);
  speedControlRef.current = speedControl;

  const setTeacherViewMeta = ctx?.setTeacherViewMeta;
  const teacherOwnerRef = ctx?.teacherOwnerRef;
  const teacherToggleHandlerRef = ctx?.teacherToggleHandlerRef;
  const setPrintMeta = ctx?.setPrintMeta;
  const printOwnerRef = ctx?.printOwnerRef;
  const printHandlerRef = ctx?.printHandlerRef;
  const setCustomActionMeta = ctx?.setCustomActionMeta;
  const customActionOwnerRef = ctx?.customActionOwnerRef;
  const setSpeedControlMeta = ctx?.setSpeedControlMeta;
  const speedOwnerRef = ctx?.speedOwnerRef;
  const speedCycleHandlerRef = ctx?.speedCycleHandlerRef;
  const speedCustomMsHandlerRef = ctx?.speedCustomMsHandlerRef;
  const speedCloseConfigHandlerRef = ctx?.speedCloseConfigHandlerRef;

  useEffect(() => {
    if (!setTeacherViewMeta || !teacherOwnerRef || !teacherToggleHandlerRef || !enabled) return;
    teacherOwnerRef.current = ownerId;
    teacherToggleHandlerRef.current = () => onToggleRef.current?.();
    setTeacherViewMeta({
      active: Boolean(canToggleTeacherView),
      isTeacherView: Boolean(isTeacherView),
    });
    return () => {
      if (teacherOwnerRef.current === ownerId) {
        teacherOwnerRef.current = null;
        teacherToggleHandlerRef.current = null;
        setTeacherViewMeta({ active: false, isTeacherView: false });
      }
    };
  }, [
    setTeacherViewMeta,
    teacherOwnerRef,
    teacherToggleHandlerRef,
    ownerId,
    enabled,
    canToggleTeacherView,
    isTeacherView,
  ]);

  useEffect(() => {
    if (!setPrintMeta || !printOwnerRef || !printHandlerRef || !enabled) return;
    printOwnerRef.current = ownerId;
    printHandlerRef.current = () => onPrintRef.current?.();
    setPrintMeta({
      active: Boolean(canPrint),
      tooltip: printTooltip,
    });
    return () => {
      if (printOwnerRef.current === ownerId) {
        printOwnerRef.current = null;
        printHandlerRef.current = null;
        setPrintMeta({ active: false });
      }
    };
  }, [setPrintMeta, printOwnerRef, printHandlerRef, ownerId, enabled, canPrint, printTooltip]);

  useEffect(() => {
    if (!setCustomActionMeta || !customActionOwnerRef || !enabled || !customAction?.active) {
      if (setCustomActionMeta && customActionOwnerRef?.current === ownerId) {
        customActionOwnerRef.current = null;
        setCustomActionMeta({ active: false, label: '' });
      }
      return;
    }
    customActionOwnerRef.current = ownerId;
    setCustomActionMeta({
      active: true,
      label: customAction.label,
      tooltip: customAction.tooltip,
      isAlternate: customAction.isAlternate,
      onClick: () => customActionRef.current?.onClick?.(),
    });
    return () => {
      if (customActionOwnerRef.current === ownerId) {
        customActionOwnerRef.current = null;
        setCustomActionMeta({ active: false, label: '' });
      }
    };
  }, [setCustomActionMeta, customActionOwnerRef, ownerId, enabled, customAction?.active, customAction?.label, customAction?.tooltip, customAction?.isAlternate]);

  useEffect(() => {
    if (!setSpeedControlMeta || !speedOwnerRef || !speedCycleHandlerRef || !speedCustomMsHandlerRef || !speedCloseConfigHandlerRef || !enabled || !speedControl?.active) {
      if (setSpeedControlMeta && speedOwnerRef?.current === ownerId) {
        speedOwnerRef.current = null;
        if (speedCycleHandlerRef) speedCycleHandlerRef.current = null;
        if (speedCustomMsHandlerRef) speedCustomMsHandlerRef.current = null;
        if (speedCloseConfigHandlerRef) speedCloseConfigHandlerRef.current = null;
        setSpeedControlMeta({
          active: false,
          mode: 'curso',
          effectiveMs: 320,
          baseMs: 320,
          customMs: null,
          isConfigOpen: false,
        });
      }
      return;
    }
    speedOwnerRef.current = ownerId;
    speedCycleHandlerRef.current = () => speedControlRef.current?.onCycleMode?.();
    speedCustomMsHandlerRef.current = (ms: number) => speedControlRef.current?.onChangeCustomMs?.(ms);
    speedCloseConfigHandlerRef.current = () => speedControlRef.current?.onCloseConfig?.();
    setSpeedControlMeta({
      active: true,
      mode: speedControl.mode,
      effectiveMs: speedControl.effectiveMs,
      baseMs: speedControl.baseMs,
      customMs: speedControl.customMs,
      isConfigOpen: speedControl.isConfigOpen,
    });
    return () => {
      if (speedOwnerRef?.current === ownerId) {
        speedOwnerRef.current = null;
        if (speedCycleHandlerRef) speedCycleHandlerRef.current = null;
        if (speedCustomMsHandlerRef) speedCustomMsHandlerRef.current = null;
        if (speedCloseConfigHandlerRef) speedCloseConfigHandlerRef.current = null;
        setSpeedControlMeta?.({
          active: false,
          mode: 'curso',
          effectiveMs: 320,
          baseMs: 320,
          customMs: null,
          isConfigOpen: false,
        });
      }
    };
  }, [
    setSpeedControlMeta,
    speedOwnerRef,
    speedCycleHandlerRef,
    speedCustomMsHandlerRef,
    speedCloseConfigHandlerRef,
    ownerId,
    enabled,
    speedControl?.active,
    speedControl?.mode,
    speedControl?.effectiveMs,
    speedControl?.baseMs,
    speedControl?.customMs,
    speedControl?.isConfigOpen,
  ]);
}
