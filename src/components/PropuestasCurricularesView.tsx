import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  Send,
  BookOpen,
  Shield,
  Layers,
  FileText,
  AlertCircle,
  Cpu,
  RefreshCw,
  Edit3,
  Trash2,
  GitCompare,
  CheckSquare,
  Search,
  Zap,
  Wand2,
  Gamepad2,
  FolderOpen,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { Usuario, CurriculumProposal, ProposalStatus } from '../types/assessment';
import { isSuperAdminEmail } from '../config/superAdmins';
import {
  CATEGORIAS_BANCO_TAQUITO,
  ConsoleActivityItem,
  MODULOS_CONSOLA,
  ModuloJuegoId,
  TIPOLOGIAS_REGISTRO,
  getCatalogoActividadesModulo,
  getGruposPorModulo,
} from '../utils/curriculumCatalogRegistry';
import {
  TaquitoWordEntry,
  isProposalApproved,
  notifyCurriculumProposalsUpdated,
  parseProposalJsonSafe,
} from '../utils/curriculumOverlayHelper';
import { generarDistractoresPalabra, PalabraEstimulo } from '../data/taquitoscopioData';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { getOculuxAuthHeaders } from '../utils/authHeaders';
import { useTranslation } from '../i18n/I18nContext';
import { formatCursoLabel } from '../i18n/mathGlossary';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';

interface PropuestasCurricularesViewProps {
  currentUser: Usuario;
  onUpdateUser?: (updated: Usuario) => void;
}

const CURSOS_DISPONIBLES = [
  '1º Primaria',
  '2º Primaria',
  '3º Primaria',
  '4º Primaria',
  '5º Primaria',
  '6º Primaria',
];

const ICONOS_TAQUITO_RAPIDOS = ['⚡', '🐉', '🚀', '🔮', '🎯', '🌟', '🦉', '🧩', '📚', '🏆', '🎈', '🌊'];

export const PropuestasCurricularesView: React.FC<PropuestasCurricularesViewProps> = ({
  currentUser,
}) => {
  const { locale, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const [proposals, setProposals] = useState<CurriculumProposal[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Sub-pestaña interna
  const [subTab, setSubTab] = useState<'nueva' | 'mis_propuestas' | 'supervision'>('nueva');

  // Contexto de Consola Visual
  const [modulo, setModulo] = useState<ModuloJuegoId>('taquitoscopio');
  const [curso, setCurso] = useState<string>('2º Primaria');
  const [grupoFiltro, setGrupoFiltro] = useState<string>('todos');
  const [busqueda, setBusqueda] = useState<string>('');

  // Estado de la propuesta en edición
  const [tipoAccion, setTipoAccion] = useState<'crear' | 'editar' | 'eliminar'>('editar');
  const [actividadSeleccionadaId, setActividadSeleccionadaId] = useState<string>('');
  const [grupoCategoriaDestino, setGrupoCategoriaDestino] = useState<string>('misiones_taquito');
  const [subgrupoDestino, setSubgrupoDestino] = useState<string>('');
  const [tipologia, setTipologia] = useState<string>('taquitoscopio_palabras');
  const [tituloActividad, setTituloActividad] = useState('');
  const [descripcionDetallada, setDescripcionDetallada] = useState('');
  const [datosOriginalesJson, setDatosOriginalesJson] = useState('');

  // Campos dinámicos por tipología
  // 1. Cuestionario / Lectura
  const [cuestionarioTexto, setCuestionarioTexto] = useState('');
  const [preguntasList, setPreguntasList] = useState<
    { enunciado: string; opciones: [string, string, string, string]; correctaIndex: number }[]
  >([{ enunciado: '', opciones: ['', '', '', ''], correctaIndex: 0 }]);

  // 2. Cuadrícula de palabras / Invertidas
  const [palabrasGrilla, setPalabrasGrilla] = useState<
    { palabra: string; pista: string; invertida: boolean }[]
  >([{ palabra: '', pista: '', invertida: false }]);

  // 3. Emparejamiento
  const [paresList, setParesList] = useState<{ elementoA: string; elementoB: string }[]>([
    { elementoA: '', elementoB: '' },
  ]);

  // 4. Clasificación / Ordenación
  const [categoriasList, setCategoriasList] = useState<{ categoria: string; itemsStr: string }[]>([
    { categoria: '', itemsStr: '' },
  ]);

  // 5. Completar Huecos
  const [textoHuecos, setTextoHuecos] = useState('');
  const [solucionesHuecos, setSolucionesHuecos] = useState('');

  // 6. Minijuego de Misión
  const [parametrosMision, setParametrosMision] = useState('');
  const [condicionVictoria, setCondicionVictoria] = useState('');

  // 7. Taquitoscopio Léxico (Palabras + Distractores + Velocidad + Categoría)
  const [taquitoTargetType, setTaquitoTargetType] = useState<'mision' | 'banco'>('mision');
  const [taquitoMisionDestinoId, setTaquitoMisionDestinoId] = useState<string>('');
  const [taquitoModoInsercion, setTaquitoModoInsercion] = useState<'nueva_mision' | 'anadir_a_mision'>('nueva_mision');
  const [taquitoCategoriaFonologica, setTaquitoCategoriaFonologica] = useState<PalabraEstimulo['categoria'] | 'todas'>('directas');
  const [taquitoVelocidadMs, setTaquitoVelocidadMs] = useState<number>(280);
  const [taquitoIcono, setTaquitoIcono] = useState<string>('⚡');
  const [taquitoOrigenLectura, setTaquitoOrigenLectura] = useState<string>('');
  const [taquitoPalabrasDetalle, setTaquitoPalabrasDetalle] = useState<TaquitoWordEntry[]>([]);
  const [taquitoLoteRapido, setTaquitoLoteRapido] = useState<string>('');

  // 8. Teoría Infantil de Subo de Nivel
  const [teoriaConcepto, setTeoriaConcepto] = useState('');
  const [teoriaEjemplo, setTeoriaEjemplo] = useState('');
  const [teoriaConsejo, setTeoriaConsejo] = useState('');

  // 9. Lógica Visual y Conjuntos (Venn, Mindmap, Carroll)
  const [logicLevel, setLogicLevel] = useState<'aprendiz' | 'explorador' | 'experto' | 'maestro'>('explorador');
  const [logicPrompt, setLogicPrompt] = useState('');
  const [logicHint1, setLogicHint1] = useState('');
  const [logicHint2, setLogicHint2] = useState('');
  const [vennVariant, setVennVariant] = useState<'single' | 'disjoint' | 'intersect_2' | 'subset' | 'intersect_3'>('intersect_2');
  const [vennSetALabel, setVennSetALabel] = useState('Múltiplos de 2');
  const [vennSetBLabel, setVennSetBLabel] = useState('Múltiplos de 5');
  const [vennSetCLabel, setVennSetCLabel] = useState('');
  const [vennOutsideLabel, setVennOutsideLabel] = useState('Fuera');
  const [vennItemsList, setVennItemsList] = useState<{ label: string; targetRegion: string; hintText: string }[]>([
    { label: '10', targetRegion: 'AB', hintText: '' },
    { label: '4', targetRegion: 'A', hintText: '' },
    { label: '15', targetRegion: 'B', hintText: '' },
    { label: '7', targetRegion: 'OUT', hintText: '' },
  ]);
  const [mindmapCentralLabel, setMindmapCentralLabel] = useState('Clasificación');
  const [mindmapBranchesList, setMindmapBranchesList] = useState<
    { connectorLabel: string; nodeLabel: string; slotAnswer: string; clue: string }[]
  >([
    { connectorLabel: 'tiene', nodeLabel: 'Rama 1', slotAnswer: 'Ejemplo 1', clue: '' },
    { connectorLabel: 'tiene', nodeLabel: 'Rama 2', slotAnswer: 'Ejemplo 2', clue: '' },
  ]);
  const [carrollRow0, setCarrollRow0] = useState('Número Par');
  const [carrollRow1, setCarrollRow1] = useState('Número Impar');
  const [carrollCol0, setCarrollCol0] = useState('Múltiplo de 3');
  const [carrollCol1, setCarrollCol1] = useState('No múltiplo de 3');
  const [carrollItemsList, setCarrollItemsList] = useState<
    { label: string; targetCell: 'r0c0' | 'r0c1' | 'r1c0' | 'r1c1' }[]
  >([
    { label: '6', targetCell: 'r0c0' },
    { label: '4', targetCell: 'r0c1' },
    { label: '9', targetCell: 'r1c0' },
    { label: '5', targetCell: 'r1c1' },
  ]);

  // Modal de comparativa Antes / Después para administradores
  const [propuestaSeleccionadaParaRevisar, setPropuestaSeleccionadaParaRevisar] =
    useState<CurriculumProposal | null>(null);

  const isSuperAdmin =
    currentUser.rol === 'super_admin' ||
    currentUser.rol === 'superadmin' ||
    isSuperAdminEmail(currentUser.email) ||
    currentUser.rol === 'responsable_institucion' ||
    currentUser.rol === 'coordinador_etapa';
  const isColaboradorHabilitado = bridge?.isGoverned
    ? bridge.canAccessProposals(currentUser)
    : currentUser.esColaborador || currentUser.permitirProponerMejoras || isSuperAdmin;

  useEffect(() => {
    fetchProposals();
  }, [currentUser.id]);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/curriculum-proposals');
      const data = await res.json();
      if (data.success) {
        setProposals(data.proposals || []);
      }
    } catch (e) {
      console.error('Error fetching proposals:', e);
    } finally {
      setLoading(false);
    }
  };

  const approvedProposals = useMemo(
    () => proposals.filter((p) => isProposalApproved(p)),
    [proposals]
  );

  // Grupos reales del módulo + curso activo
  const gruposModulo = useMemo(() => getGruposPorModulo(modulo, curso), [modulo, curso]);

  // Catálogo real de actividades para la consola visual
  const catalogoActividades = useMemo(
    () => getCatalogoActividadesModulo(modulo, curso, approvedProposals),
    [modulo, curso, approvedProposals]
  );

  const actividadesFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return catalogoActividades.filter((item) => {
      if (grupoFiltro !== 'todos' && item.grupoId !== grupoFiltro) return false;
      if (!q) return true;
      return (
        item.titulo.toLowerCase().includes(q) ||
        item.subtitulo.toLowerCase().includes(q) ||
        item.grupoNombre.toLowerCase().includes(q) ||
        String(item.numero).includes(q)
      );
    });
  }, [catalogoActividades, grupoFiltro, busqueda]);

  const selectedConsoleItem = useMemo(
    () => catalogoActividades.find((a) => a.id === actividadSeleccionadaId) || null,
    [catalogoActividades, actividadSeleccionadaId]
  );

  const moduloMeta = useMemo(
    () => MODULOS_CONSOLA.find((m) => m.id === modulo) || MODULOS_CONSOLA[0],
    [modulo]
  );

  const applyPreloadedPayload = (item: ConsoleActivityItem, overrideTipologia?: string) => {
    const pre = item.preload(overrideTipologia);
    setTituloActividad(pre.tituloActividad);
    setTipologia(pre.tipologia);
    setGrupoCategoriaDestino(pre.grupoCategoria);
    setSubgrupoDestino(pre.subgrupoId || '');
    setDatosOriginalesJson(pre.datosOriginalesJson);

    setCuestionarioTexto(pre.cuestionarioTexto);
    setPreguntasList(
      pre.preguntasList.length > 0
        ? pre.preguntasList
        : [{ enunciado: '', opciones: ['', '', '', ''], correctaIndex: 0 }]
    );
    setPalabrasGrilla(
      pre.palabrasGrilla.length > 0
        ? pre.palabrasGrilla
        : [{ palabra: '', pista: '', invertida: false }]
    );
    setParesList(
      pre.paresList.length > 0 ? pre.paresList : [{ elementoA: '', elementoB: '' }]
    );
    setCategoriasList(
      pre.categoriasList.length > 0
        ? pre.categoriasList
        : [{ categoria: '', itemsStr: '' }]
    );
    setTextoHuecos(pre.textoHuecos);
    setSolucionesHuecos(pre.solucionesHuecos);
    setParametrosMision(pre.parametrosMision);
    setCondicionVictoria(pre.condicionVictoria);

    setTaquitoTargetType(pre.taquitoConfig.targetType);
    setTaquitoMisionDestinoId(pre.taquitoConfig.misionDestinoId || item.id);
    setTaquitoCategoriaFonologica(pre.taquitoConfig.categoriaFonologica);
    setTaquitoVelocidadMs(pre.taquitoConfig.velocidadSugeridaMs);
    setTaquitoIcono(pre.taquitoConfig.icono);
    setTaquitoOrigenLectura(pre.taquitoConfig.origenLectura);
    setTaquitoPalabrasDetalle(pre.taquitoConfig.palabrasDetalle);

    setTeoriaConcepto(pre.teoriaConfig?.concepto || '');
    setTeoriaEjemplo(pre.teoriaConfig?.ejemplo || '');
    setTeoriaConsejo(pre.teoriaConfig?.consejo || '');

    if (pre.logicVisualConfig) {
      const lc = pre.logicVisualConfig;
      setLogicLevel(lc.level);
      setLogicPrompt(lc.prompt);
      setLogicHint1(lc.hintLevel1);
      setLogicHint2(lc.hintLevel2);
      if (lc.vennVariant) {
        const v = lc.vennVariant;
        setVennVariant(
          v === 'discover_label' || v === 'cardinality' ? 'intersect_2' : v
        );
      }
      setVennSetALabel(lc.vennSetALabel || '');
      setVennSetBLabel(lc.vennSetBLabel || '');
      setVennSetCLabel(lc.vennSetCLabel || '');
      setVennOutsideLabel(lc.vennOutsideLabel || 'Fuera');
      setVennItemsList(
        lc.vennItems && lc.vennItems.length > 0
          ? lc.vennItems
          : [{ label: '', targetRegion: 'A', hintText: '' }]
      );
      setMindmapCentralLabel(lc.mindmapCentralLabel || '');
      setMindmapBranchesList(
        lc.mindmapBranches && lc.mindmapBranches.length > 0
          ? lc.mindmapBranches
          : [
              { connectorLabel: '', nodeLabel: '', slotAnswer: '', clue: '' },
              { connectorLabel: '', nodeLabel: '', slotAnswer: '', clue: '' },
            ]
      );
      setCarrollRow0(lc.carrollRow0 || '');
      setCarrollRow1(lc.carrollRow1 || '');
      setCarrollCol0(lc.carrollCol0 || '');
      setCarrollCol1(lc.carrollCol1 || '');
      setCarrollItemsList(
        lc.carrollItems && lc.carrollItems.length > 0
          ? lc.carrollItems
          : [{ label: '', targetCell: 'r0c0' }]
      );
    }
  };

  // Al cambiar módulo o curso, resetear filtros y precargar primera actividad automáticamente para que la consola sea inmediata
  useEffect(() => {
    setGrupoFiltro('todos');
    setBusqueda('');
    const groups = getGruposPorModulo(modulo, curso);
    const firstGroup = groups[0];
    setGrupoCategoriaDestino(firstGroup?.id || '');
    setSubgrupoDestino(firstGroup?.subgrupos?.[0]?.id || '');

    const cat = getCatalogoActividadesModulo(modulo, curso, approvedProposals);
    if (cat.length > 0) {
      setActividadSeleccionadaId(cat[0].id);
      if (tipoAccion !== 'crear') {
        applyPreloadedPayload(cat[0]);
      } else {
        const modInfo = MODULOS_CONSOLA.find((m) => m.id === modulo);
        setTipologia(modInfo?.tipologiaPorDefecto || 'cuestionario_lectura');
      }
    } else {
      setActividadSeleccionadaId('');
    }
  }, [modulo, curso]);

  // Cambiar a modo "Crear Nueva" con campos limpios pero conservando el grupo/categoría destino
  const iniciarCreacionEnGrupo = (grupoIdPreset?: string, subgrupoIdPreset?: string) => {
    gameAudio.playPop();
    setTipoAccion('crear');
    setActividadSeleccionadaId('');
    setDatosOriginalesJson('');
    setTituloActividad('');
    setDescripcionDetallada('');

    const targetGrupo = grupoIdPreset || gruposModulo[0]?.id || '';
    setGrupoCategoriaDestino(targetGrupo);
    const grpObj = gruposModulo.find((g) => g.id === targetGrupo);
    const defaultSub =
      subgrupoIdPreset ||
      grpObj?.subgrupos?.find((sg) => !sg.id.endsWith('::teoria'))?.id ||
      grpObj?.subgrupos?.[0]?.id ||
      '';
    setSubgrupoDestino(defaultSub);

    const nextTipologia =
      modulo === 'logica_conjuntos'
        ? targetGrupo === 'mindmap'
          ? 'mindmap_logica'
          : targetGrupo === 'carroll'
          ? 'carroll_logica'
          : 'venn_logica'
        : defaultSub.endsWith('::teoria')
        ? 'teoria_subcontenido'
        : moduloMeta.tipologiaPorDefecto;
    setTipologia(nextTipologia);
    setCuestionarioTexto('');
    setPreguntasList([{ enunciado: '', opciones: ['', '', '', ''], correctaIndex: 0 }]);
    setPalabrasGrilla([{ palabra: '', pista: '', invertida: false }]);
    setParesList([{ elementoA: '', elementoB: '' }]);
    setCategoriasList([{ categoria: '', itemsStr: '' }]);
    setTextoHuecos('');
    setSolucionesHuecos('');
    setParametrosMision('');
    setCondicionVictoria('');
    setTeoriaConcepto('');
    setTeoriaEjemplo('');
    setTeoriaConsejo('');
    setLogicPrompt('');
    setLogicHint1('');
    setLogicHint2('');

    if (modulo === 'taquitoscopio') {
      const isBanco = targetGrupo.startsWith('banco_');
      setTaquitoTargetType(isBanco ? 'banco' : 'mision');
      setTaquitoModoInsercion('nueva_mision');
      setTaquitoCategoriaFonologica(
        isBanco ? (targetGrupo.replace('banco_', '') as PalabraEstimulo['categoria']) : 'directas'
      );
      setTaquitoVelocidadMs(curso.startsWith('1') ? 400 : curso.startsWith('2') ? 280 : 220);
      setTaquitoIcono('⚡');
      setTaquitoOrigenLectura('Creación Docente');
      setTaquitoPalabrasDetalle([
        {
          palabra: '',
          distractores: ['', '', ''],
          explicacion: '',
        },
      ]);
    }
  };

  const handleSeleccionarActividadConsola = (
    item: ConsoleActivityItem,
    accionForzada?: 'editar' | 'eliminar'
  ) => {
    gameAudio.playPop();
    const nuevaAccion = accionForzada || (tipoAccion === 'crear' ? 'editar' : tipoAccion);
    setTipoAccion(nuevaAccion);
    setActividadSeleccionadaId(item.id);
    applyPreloadedPayload(item);
    setDescripcionDetallada(
      nuevaAccion === 'eliminar'
        ? `Solicitud de retirada de "${item.titulo}" para depurar el catálogo de ${curso}.`
        : ''
    );
  };

  // Añadir lote rápido de palabras al Taquitoscopio con distractores autogenerados
  const handleAnadirLoteTaquito = () => {
    const rawWords = taquitoLoteRapido
      .split(/[\n,;]+/)
      .map((w) => w.trim())
      .filter(Boolean);
    if (rawWords.length === 0) return;

    gameAudio.playSuccess();
    const nuevas: TaquitoWordEntry[] = rawWords.map((w) => {
      const gen = generarDistractoresPalabra(w);
      return {
        palabra: w,
        distractores: [gen[0], gen[1], gen[2]],
        categoria: taquitoCategoriaFonologica === 'todas' ? 'directas' : taquitoCategoriaFonologica,
        subgrupo: 'añadida_docente',
        explicacion: '',
      };
    });

    setTaquitoPalabrasDetalle((prev) => {
      const cleanPrev = prev.filter((x) => x.palabra.trim() !== '');
      return [...cleanPrev, ...nuevas];
    });
    setTaquitoLoteRapido('');
  };

  // Construir el JSON de la actividad según la tipología seleccionada
  const construirDatosActividadJson = () => {
    switch (tipologia) {
      case 'taquitoscopio_palabras':
        return JSON.stringify(
          {
            targetType: taquitoTargetType,
            modoInsercion: tipoAccion === 'crear' ? taquitoModoInsercion : 'reemplazar',
            misionDestinoId:
              tipoAccion === 'crear' && taquitoModoInsercion === 'anadir_a_mision'
                ? taquitoMisionDestinoId
                : actividadSeleccionadaId || undefined,
            categoriaFonologica: taquitoCategoriaFonologica,
            velocidadSugeridaMs: taquitoVelocidadMs,
            icono: taquitoIcono,
            origenLectura: taquitoOrigenLectura,
            descripcion: descripcionDetallada,
            palabras: taquitoPalabrasDetalle.map((w) => w.palabra.trim()).filter(Boolean),
            palabrasDetalle: taquitoPalabrasDetalle
              .filter((w) => w.palabra.trim() !== '')
              .map((w) => ({
                ...w,
                palabra: w.palabra.trim(),
                distractores:
                  w.distractores.every((d) => d.trim() !== '')
                    ? w.distractores
                    : (generarDistractoresPalabra(w.palabra.trim()) as [string, string, string]),
              })),
          },
          null,
          2
        );
      case 'cuestionario_lectura':
        return JSON.stringify({ textoBase: cuestionarioTexto, preguntas: preguntasList }, null, 2);
      case 'cuadricula_palabras':
        return JSON.stringify({ palabras: palabrasGrilla }, null, 2);
      case 'emparejamiento':
        return JSON.stringify({ pares: paresList }, null, 2);
      case 'clasificacion_ordenacion':
        return JSON.stringify({ clasificacion: categoriasList }, null, 2);
      case 'completar_huecos':
        return JSON.stringify(
          { textoHuecos, soluciones: solucionesHuecos.split(',').map((s) => s.trim()).filter(Boolean) },
          null,
          2
        );
      case 'teoria_subcontenido':
        return JSON.stringify(
          {
            subcontenidoId: (subgrupoDestino || '').split('::')[0] || '',
            concepto: teoriaConcepto.trim(),
            ejemplo: teoriaEjemplo.trim(),
            consejo: teoriaConsejo.trim(),
          },
          null,
          2
        );
      case 'venn_logica': {
        const sets = [
          { id: 'A', label: vennSetALabel.trim(), ruleDesc: vennSetALabel.trim(), color: '#2563EB' },
          ...(vennVariant !== 'single' && vennSetBLabel.trim()
            ? [{ id: 'B', label: vennSetBLabel.trim(), ruleDesc: vennSetBLabel.trim(), color: '#10B981' }]
            : []),
          ...(vennVariant === 'intersect_3' && vennSetCLabel.trim()
            ? [{ id: 'C', label: vennSetCLabel.trim(), ruleDesc: vennSetCLabel.trim(), color: '#84CC16' }]
            : []),
        ];
        return JSON.stringify(
          {
            level: logicLevel,
            variant: vennVariant,
            prompt: logicPrompt.trim() || tituloActividad.trim(),
            outsideLabel: vennOutsideLabel.trim() || 'Fuera',
            sets,
            items: vennItemsList
              .filter((x) => x.label.trim() !== '')
              .map((x, idx) => ({
                id: `vi_${idx}`,
                label: x.label.trim(),
                targetRegion: x.targetRegion,
                hintText: x.hintText.trim(),
              })),
            hintLevel1: logicHint1.trim() || 'Revisa las reglas de cada aro.',
            hintLevel2: logicHint2.trim() || 'Comprueba si cumple más de una condición a la vez.',
          },
          null,
          2
        );
      }
      case 'mindmap_logica': {
        const cleanBranches = mindmapBranchesList.filter(
          (b) => b.nodeLabel.trim() !== '' && b.slotAnswer.trim() !== ''
        );
        return JSON.stringify(
          {
            level: logicLevel,
            prompt: logicPrompt.trim() || tituloActividad.trim(),
            centralLabel: mindmapCentralLabel.trim(),
            centralIcon: '🧠',
            branches: cleanBranches.map((b, idx) => ({
              id: `mb_${idx}`,
              connectorLabel: b.connectorLabel.trim(),
              nodeLabel: b.nodeLabel.trim(),
              correctTokenId: `tok_${idx}`,
              clue: b.clue.trim(),
            })),
            tokens: cleanBranches.map((b, idx) => ({
              id: `tok_${idx}`,
              label: b.slotAnswer.trim(),
              explanation: b.clue.trim() || `Pertenece a la rama ${b.nodeLabel.trim()}.`,
            })),
            hintLevel1: logicHint1.trim() || 'Lee el conector que parte del centro.',
            hintLevel2: logicHint2.trim() || 'Relaciona cada rama con su ejemplo o propiedad.',
          },
          null,
          2
        );
      }
      case 'carroll_logica':
        return JSON.stringify(
          {
            level: logicLevel,
            prompt: logicPrompt.trim() || tituloActividad.trim(),
            row0: carrollRow0.trim(),
            row1: carrollRow1.trim(),
            col0: carrollCol0.trim(),
            col1: carrollCol1.trim(),
            items: carrollItemsList
              .filter((it) => it.label.trim() !== '')
              .map((it, idx) => ({
                id: `ci_${idx}`,
                label: it.label.trim(),
                targetCell: it.targetCell,
              })),
            hintLevel1: logicHint1.trim() || 'Comprueba fila y columna simultáneamente.',
            hintLevel2: logicHint2.trim() || 'Cada casilla cruza un criterio horizontal y otro vertical.',
          },
          null,
          2
        );
      case 'minijuego_mision':
      default:
        return JSON.stringify({ parametrosMision, condicionVictoria }, null, 2);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tituloActividad.trim()) {
      setErrorMsg(
        pick({
          es: 'El título de la actividad o modificación es obligatorio.',
          eu: 'Jardueraren edo aldaketaren izenburua derrigorrezkoa da.',
          ca: "El títol de l'activitat o modificació és obligatori.",
          gl: 'O título da actividade ou modificación é obrigatorio.',
        })
      );
      return;
    }
    if (!descripcionDetallada.trim()) {
      setErrorMsg(
        pick({
          es: 'La justificación pedagógica detallada es obligatoria.',
          eu: 'Justifikazio pedagogiko xehatua derrigorrezkoa da.',
          ca: 'La justificació pedagògica detallada és obligatòria.',
          gl: 'A xustificación pedagóxica detallada é obrigatoria.',
        })
      );
      return;
    }
    if (tipologia === 'taquitoscopio_palabras' && tipoAccion !== 'eliminar') {
      const validWords = taquitoPalabrasDetalle.filter((w) => w.palabra.trim() !== '');
      if (validWords.length === 0) {
        setErrorMsg(
          pick({
            es: 'Añade al menos una palabra válida para el Flash visual.',
            eu: 'Gehitu gutxienez baliozko hitz bat Flash bisualerako.',
            ca: 'Afegeix almenys una paraula vàlida per al Flaix visual.',
            gl: 'Engade polo menos unha palabra válida para o Flash visual.',
          })
        );
        return;
      }
    }
    if (tipologia === 'teoria_subcontenido' && tipoAccion !== 'eliminar') {
      if (!teoriaConcepto.trim() || !teoriaEjemplo.trim()) {
        setErrorMsg(
          pick({
            es: 'Completa la explicación y el ejemplo práctico de la teoría.',
            eu: 'Osatu teoriaren azalpena eta adibide praktikoa.',
            ca: "Completa l'explicació i l'exemple pràctic de la teoria.",
            gl: 'Completa a explicación e o exemplo práctico da teoría.',
          })
        );
        return;
      }
    }
    if (tipologia === 'venn_logica' && tipoAccion !== 'eliminar') {
      if (!vennSetALabel.trim() || vennItemsList.filter((i) => i.label.trim()).length === 0) {
        setErrorMsg('Define la etiqueta del Conjunto A y al menos un elemento clasificable.');
        return;
      }
    }
    if (tipologia === 'mindmap_logica' && tipoAccion !== 'eliminar') {
      const validB = mindmapBranchesList.filter((b) => b.nodeLabel.trim() && b.slotAnswer.trim());
      if (!mindmapCentralLabel.trim() || validB.length < 2) {
        setErrorMsg('El Mapa Mental requiere nodo central y al menos 2 ramas completas.');
        return;
      }
    }
    if (tipologia === 'carroll_logica' && tipoAccion !== 'eliminar') {
      if (
        !carrollRow0.trim() ||
        !carrollRow1.trim() ||
        !carrollCol0.trim() ||
        !carrollCol1.trim() ||
        carrollItemsList.filter((i) => i.label.trim()).length < 2
      ) {
        setErrorMsg('Completa las 4 cabeceras de fila/columna y al menos 2 elementos para la tabla de Carroll.');
        return;
      }
    }

    try {
      setSubmitting(true);
      setErrorMsg('');
      setSuccessMsg('');

      const datosActividadJson = construirDatosActividadJson();
      const origenIdFinal =
        tipoAccion !== 'crear'
          ? actividadSeleccionadaId
          : modulo === 'taquitoscopio' && taquitoModoInsercion === 'anadir_a_mision'
          ? taquitoMisionDestinoId
          : undefined;

      const proposalBody = {
        docenteId: currentUser.id,
        docenteNombre: `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim(),
        colegioId: currentUser.colegioId,
        curso,
        modulo,
        tipoAccion,
        tipologia,
        actividadOrigenId: origenIdFinal,
        grupoCategoria: grupoCategoriaDestino,
        subgrupoId: subgrupoDestino || undefined,
        tituloActividad: tituloActividad.trim(),
        descripcionDetallada: descripcionDetallada.trim(),
        datosActividadJson,
        datosOriginalesJson: tipoAccion !== 'crear' ? datosOriginalesJson : undefined,
      };

      let data: { success?: boolean; proposal?: CurriculumProposal; error?: string };
      if (bridge?.isGoverned) {
        data = await bridge.submitProposalToHub(proposalBody);
      } else {
        const res = await fetch('/api/curriculum-proposals', {
          method: 'POST',
          headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(proposalBody),
        });
        data = await res.json();
      }

      if (data.success && data.proposal) {
        const createdProposal = data.proposal;
        const estadoFinal = createdProposal.estado;
        if (estadoFinal === 'aprobada_ia') {
          setSuccessMsg(
            pick({
              es: 'Propuesta validada por IA y aplicada al instante. Ya está jugable en el módulo correspondiente.',
              eu: 'Proposamena IAk baliozkotu eta berehala aplikatu da. Jada jokagarri dago dagokion moduluan.',
              ca: 'Proposta validada per IA i aplicada a l’instant. Ja es pot jugar al mòdul corresponent.',
              gl: 'Proposta validada por IA e aplicada ao instante. Xa está xogable no módulo correspondente.',
            })
          );
          gameAudio.playSuccess();
        } else {
          setSuccessMsg(
            bridge?.mode === 'portal'
              ? pick({
                  es: 'Propuesta enviada al Portal Universo Oculux para su revisión curricular.',
                  eu: 'Proposamena Oculux Unibertsoa Atarira bidali da berrikusteko.',
                  ca: 'Proposta enviada al Portal Univers Oculux per a la seva revisió.',
                  gl: 'Proposta enviada ao Portal Universo Oculux para a súa revisión.',
                })
              : pick({
                  es: 'Propuesta enviada y registrada como "Pendiente de revisión" para supervisión administrativa.',
                  eu: 'Proposamena bidali da eta "Berrikusteko zain" gisa erregistratu da administrazio-ikuskapenerako.',
                  ca: 'Proposta enviada i registrada com a "Pendent de revisió" per a supervisió administrativa.',
                  gl: 'Proposta enviada e rexistrada como "Pendente de revisión" para supervisión administrativa.',
                })
          );
          gameAudio.playPop();
        }
        setProposals((prev) => [
          createdProposal,
          ...prev.filter((p) => p.id !== createdProposal.id),
        ]);
        if (bridge?.mode !== 'portal') {
          await fetchProposals();
        }
        notifyCurriculumProposalsUpdated();
        setTimeout(() => setSuccessMsg(''), 6000);
      } else {
        setErrorMsg(
          data.error ||
            pick({
              es: 'Error al enviar la propuesta.',
              eu: 'Errorea proposamena bidaltzean.',
              ca: 'Error en enviar la proposta.',
              gl: 'Erro ao enviar a proposta.',
            })
        );
      }
    } catch (err: any) {
      setErrorMsg(
        pick({
          es: 'Error de conexión: ',
          eu: 'Konexio-errorea: ',
          ca: 'Error de connexió: ',
          gl: 'Erro de conexión: ',
        }) + err.message
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewProposal = async (id: string, nuevoEstado: ProposalStatus, observaciones?: string) => {
    try {
      const res = await fetch(`/api/curriculum-proposals/${id}`, {
        method: 'PATCH',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          estado: nuevoEstado,
          observaciones: observaciones || 'Revisado por administración',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(
          pick({
            es: 'Propuesta procesada correctamente.',
            eu: 'Proposamena behar bezala prozesatu da.',
            ca: 'Proposta processada correctament.',
            gl: 'Proposta procesada correctamente.',
          })
        );
        await fetchProposals();
        notifyCurriculumProposalsUpdated();
        setPropuestaSeleccionadaParaRevisar(null);
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err: any) {
      setErrorMsg(
        pick({
          es: 'Error al revisar propuesta: ',
          eu: 'Errorea proposamena berrikustean: ',
          ca: 'Error en revisar la proposta: ',
          gl: 'Erro ao revisar a proposta: ',
        }) + err.message
      );
    }
  };

  const getStatusChip = (estado: ProposalStatus) => {
    switch (estado) {
      case 'aprobada_ia':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5" />{' '}
            {pick({ es: 'Aprobada por IA', eu: 'IAk onartua', ca: 'Aprovada per IA', gl: 'Aprobada por IA' })}
          </span>
        );
      case 'aprobada':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-bold whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" />{' '}
            {pick({ es: 'Aprobada por Admin', eu: 'Adminak onartua', ca: 'Aprovada per Admin', gl: 'Aprobada por Admin' })}
          </span>
        );
      case 'pendiente_revision':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />{' '}
            {pick({ es: 'Pendiente de revisión', eu: 'Berrikusteko zain', ca: 'Pendent de revisió', gl: 'Pendente de revisión' })}
          </span>
        );
      case 'rechazada':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-bold whitespace-nowrap">
            <XCircle className="w-3.5 h-3.5" />{' '}
            {pick({ es: 'Rechazada', eu: 'Baztertua', ca: 'Rebutjada', gl: 'Rexeitada' })}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-700 text-slate-200 text-xs font-bold whitespace-nowrap">
            <Clock className="w-3.5 h-3.5" />{' '}
            {pick({ es: 'Analizando', eu: 'Aztertzen', ca: 'Analitzant', gl: 'Analizando' })}
          </span>
        );
    }
  };

  const pendientesSupervision = proposals.filter(
    (p) => p.estado === 'pendiente_revision' || p.estado === 'pendiente_ia'
  );

  // Resumen visual legible para Comparativa Antes / Después
  const renderDiffResumen = (prop: CurriculumProposal) => {
    const before = parseProposalJsonSafe(prop.datosOriginalesJson);
    const after = parseProposalJsonSafe(prop.datosActividadJson);

    if (prop.tipologia === 'taquitoscopio_palabras') {
      const beforeWords: string[] = Array.isArray(before.palabras)
        ? before.palabras.map((x: any) => (typeof x === 'string' ? x : x.palabra))
        : [];
      const afterWords: string[] = Array.isArray(after.palabras) ? after.palabras : [];
      const added = afterWords.filter((w) => !beforeWords.includes(w));
      const removed = beforeWords.filter((w) => !afterWords.includes(w));

      return (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 space-y-2">
              <div className="font-bold text-rose-300">
                {pick({ es: 'Antes', eu: 'Lehen', ca: 'Abans', gl: 'Antes' })} ({beforeWords.length}{' '}
                {pick({ es: 'palabras', eu: 'hitz', ca: 'paraules', gl: 'palabras' })} · {before.velocidadSugeridaMs || '-'} ms)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {beforeWords.length === 0 ? (
                  <span className="text-slate-400 italic">
                    {pick({ es: 'Actividad nueva', eu: 'Jarduera berria', ca: 'Activitat nova', gl: 'Actividade nova' })}
                  </span>
                ) : (
                  beforeWords.map((w, i) => (
                    <span
                      key={i}
                      className={`px-2 py-0.5 rounded-md font-mono text-[11px] ${
                        removed.includes(w)
                          ? 'bg-rose-500/25 text-rose-200 line-through border border-rose-400/40'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {w}
                    </span>
                  ))
                )}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/30 space-y-2">
              <div className="font-bold text-emerald-300">
                {pick({ es: 'Después', eu: 'Ondoren', ca: 'Després', gl: 'Despois' })} ({afterWords.length}{' '}
                {pick({ es: 'palabras', eu: 'hitz', ca: 'paraules', gl: 'palabras' })} · {after.velocidadSugeridaMs || '-'} ms)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {afterWords.map((w, i) => (
                  <span
                    key={i}
                    className={`px-2 py-0.5 rounded-md font-mono text-[11px] ${
                      added.includes(w)
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50 font-bold'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {added.includes(w) ? `+ ${w}` : w}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (prop.tipologia === 'teoria_subcontenido') {
      const lblExpl = pick({ es: 'Explicación:', eu: 'Azalpena:', ca: 'Explicació:', gl: 'Explicación:' });
      const lblEj = pick({ es: 'Ejemplo:', eu: 'Adibidea:', ca: 'Exemple:', gl: 'Exemplo:' });
      const lblCons = pick({ es: 'Consejo:', eu: 'Aholkua:', ca: 'Consell:', gl: 'Consello:' });
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 space-y-2">
            <div className="font-bold text-rose-300">
              {pick({
                es: 'Antes (Teoría original)',
                eu: 'Lehen (Jatorrizko teoria)',
                ca: 'Abans (Teoria original)',
                gl: 'Antes (Teoría orixinal)',
              })}
            </div>
            <p className="text-slate-300">
              <strong className="text-slate-200">{lblExpl}</strong> {before.concepto || '-'}
            </p>
            <p className="text-slate-300">
              <strong className="text-slate-200">{lblEj}</strong> {before.ejemplo || '-'}
            </p>
            <p className="text-slate-300">
              <strong className="text-slate-200">{lblCons}</strong> {before.consejo || '-'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-emerald-500/30 space-y-2">
            <div className="font-bold text-emerald-300">
              {pick({
                es: 'Después (Teoría propuesta)',
                eu: 'Ondoren (Proposatutako teoria)',
                ca: 'Després (Teoria proposada)',
                gl: 'Despois (Teoría proposta)',
              })}
            </div>
            <p className="text-emerald-100">
              <strong className="text-emerald-300">{lblExpl}</strong> {after.concepto || '-'}
            </p>
            <p className="text-emerald-100">
              <strong className="text-emerald-300">{lblEj}</strong> {after.ejemplo || '-'}
            </p>
            <p className="text-emerald-100">
              <strong className="text-emerald-300">{lblCons}</strong> {after.consejo || '-'}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl space-y-1.5">
          <span className="text-xs font-bold text-rose-300 block">
            {pick({
              es: 'Versión Original (Antes)',
              eu: 'Jatorrizko bertsioa (Lehen)',
              ca: 'Versió original (Abans)',
              gl: 'Versión orixinal (Antes)',
            })}
          </span>
          <pre className="text-[11px] font-mono text-slate-300 bg-slate-950 p-2.5 rounded-lg overflow-x-auto max-h-44">
            {prop.datosOriginalesJson ||
              pick({
                es: '(Actividad nueva sin versión previa)',
                eu: '(Aurreko bertsiorik gabeko jarduera berria)',
                ca: '(Activitat nova sense versió prèvia)',
                gl: '(Actividade nova sen versión previa)',
              })}
          </pre>
        </div>
        <div className="p-3 bg-slate-900 border border-emerald-500/30 rounded-xl space-y-1.5">
          <span className="text-xs font-bold text-emerald-300 block">
            {pick({
              es: 'Propuesta (Después)',
              eu: 'Proposamena (Ondoren)',
              ca: 'Proposta (Després)',
              gl: 'Proposta (Despois)',
            })}
          </span>
          <pre className="text-[11px] font-mono text-emerald-200 bg-slate-950 p-2.5 rounded-lg overflow-x-auto max-h-44">
            {prop.datosActividadJson}
          </pre>
        </div>
      </div>
    );
  };

  // Misiones disponibles para el selector "Añadir palabras a misión existente" en Taquitoscopio
  const misionesTaquitoDisponibles = useMemo(() => {
    if (modulo !== 'taquitoscopio') return [];
    return catalogoActividades.filter((c) => c.grupoId === 'misiones_taquito');
  }, [modulo, catalogoActividades]);

  // Grupo seleccionado objeto (para Subo de Nivel subgrupos)
  const grupoDestinoObj = useMemo(
    () => gruposModulo.find((g) => g.id === grupoCategoriaDestino),
    [gruposModulo, grupoCategoriaDestino]
  );

  // Tipologías permitidas para el editor en modo Crear o Editar
  const tipologiasDisponiblesEditor = useMemo(() => {
    if (tipoAccion !== 'crear' && selectedConsoleItem) {
      return TIPOLOGIAS_REGISTRO.filter((t) => selectedConsoleItem.tipologiasDisponibles.includes(t.id));
    }
    return TIPOLOGIAS_REGISTRO.filter((t) => t.modulosCompatibles.includes(modulo));
  }, [tipoAccion, selectedConsoleItem, modulo]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-5 py-5 space-y-5 text-slate-100">
      {/* BARRA SUPERIOR DE CONSOLA DE PROPUESTAS */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 rounded-3xl p-5 border-2 border-indigo-500/40 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center text-2xl shadow-lg shrink-0">
            <Gamepad2 className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {pick({
                es: 'Consola de Edición Curricular',
                eu: 'Curriculum Edizio Kontsola',
                ca: "Consola d'Edició Curricular",
                gl: 'Consola de Edición Curricular',
              })}
            </p>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight font-['Fredoka'] text-white">
              {pick({
                es: 'Propuestas de Mejora y Contenidos Interactivos',
                eu: 'Hobekuntza Proposamenak eta Eduki Interaktiboak',
                ca: 'Propostes de Millora i Continguts Interactius',
                gl: 'Propostas de Mellora e Contidos Interactivos',
              })}
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              {pick({
                es: 'Explora las actividades reales en consola, modifica textos o parámetros, o crea nuevas misiones por grupo.',
                eu: 'Arakatu kontsolako benetako jarduerak, aldatu testuak edo parametroak, edo sortu misio berriak taldeka.',
                ca: 'Explora les activitats reals en consola, modifica textos o paràmetres, o crea noves missions per grup.',
                gl: 'Explora as actividades reais na consola, modifica textos ou parámetros, ou crea novas misións por grupo.',
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-1.5 flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">
              {pick({ es: 'Curso:', eu: 'Maila:', ca: 'Curs:', gl: 'Curso:' })}
            </span>
            <select
              value={curso}
              onChange={(e) => {
                gameAudio.playPop();
                setCurso(e.target.value);
              }}
              className="bg-transparent text-amber-300 font-black text-xs focus:outline-none cursor-pointer"
            >
              {CURSOS_DISPONIBLES.map((c) => (
                <option key={c} value={c} className="bg-slate-900 text-white">
                  {formatCursoLabel(c, locale)}
                </option>
              ))}
            </select>
          </div>

          <div className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-bold flex items-center gap-2 whitespace-nowrap">
            <span>{isColaboradorHabilitado ? '⭐' : '🔒'}</span>
            <span className={isColaboradorHabilitado ? 'text-emerald-300' : 'text-amber-300'}>
              {isColaboradorHabilitado
                ? pick({
                    es: 'Edición Habilitada',
                    eu: 'Edizioa Gaituta',
                    ca: 'Edició Habilitada',
                    gl: 'Edición Habilitada',
                  })
                : pick({
                    es: 'Solo Lectura',
                    eu: 'Irakurtzeko Soilik',
                    ca: 'Només Lectura',
                    gl: 'Só Lectura',
                  })}
            </span>
          </div>
        </div>
      </div>

      {/* ALERTAS DE ESTADO */}
      {successMsg && (
        <div className="bg-emerald-950/90 border border-emerald-400/50 text-emerald-100 p-4 rounded-2xl shadow-lg flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="font-bold text-xs sm:text-sm">{successMsg}</p>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-950/90 border border-rose-400/50 text-rose-100 p-4 rounded-2xl shadow-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <p className="font-bold text-xs sm:text-sm">{errorMsg}</p>
        </div>
      )}

      {!isColaboradorHabilitado && !isSuperAdmin ? (
        <div className="bg-slate-900/90 rounded-3xl p-10 text-center shadow-xl border border-slate-700 space-y-4 max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-amber-500/15 border border-amber-400/30 rounded-2xl flex items-center justify-center mx-auto text-amber-300">
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white font-['Fredoka']">
            {pick({
              es: 'Módulo Protegido por Permisos',
              eu: 'Baimenez Babestutako Modulua',
              ca: 'Mòdul Protegit per Permisos',
              gl: 'Módulo Protexido por Permisos',
            })}
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            {pick({
              es: 'Para proponer mejoras en los juegos, el Super Administrador debe activar el interruptor «Permitir proponer mejoras» en tu perfil docente.',
              eu: 'Jokoetan hobekuntzak proposatzeko, Super Administratzaileak «Hobekuntzak proposatzea baimendu» etengailua aktibatu behar du zure irakasle-profilean.',
              ca: 'Per proposar millores als jocs, el Superadministrador ha d’activar l’interruptor «Permetre proposar millores» al teu perfil docent.',
              gl: 'Para propoñer melloras nos xogos, o Superadministrador debe activar o interruptor «Permitir propoñer melloras» no teu perfil docente.',
            })}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* NAVEGACIÓN DE SUBPESTAÑAS */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950/80 p-2 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => setSubTab('nueva')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                subTab === 'nueva'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Consola de Actividades y Propuestas',
                  eu: 'Jardueren eta Proposamenen Kontsola',
                  ca: "Consola d'Activitats i Propostes",
                  gl: 'Consola de Actividades e Propostas',
                })}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('mis_propuestas')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                subTab === 'mis_propuestas'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span className="tabular-nums">
                {pick({
                  es: 'Historial y Bandeja',
                  eu: 'Historia eta Erretilua',
                  ca: 'Historial i Safata',
                  gl: 'Historial e Bandexa',
                })}{' '}
                ({proposals.length})
              </span>
            </button>

            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setSubTab('supervision')}
                className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                  subTab === 'supervision'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <GitCompare className="w-4 h-4" />
                <span className="tabular-nums">
                  {pick({
                    es: 'Supervisión Admin',
                    eu: 'Admin Ikuskapena',
                    ca: 'Supervisió Admin',
                    gl: 'Supervisión Admin',
                  })}{' '}
                  ({pendientesSupervision.length})
                </span>
              </button>
            )}
          </div>

          {/* ========================================================================= */}
          {/* VISTA 1: CONSOLA ARCADE + EDITOR DINÁMICO INTUITIVO                       */}
          {/* ========================================================================= */}
          {subTab === 'nueva' && (
            <div className="space-y-5">
              {/* SELECTOR DE MÓDULO EN FORMATO CARTUCHOS ARCADE */}
              <div className="bg-slate-950/90 rounded-3xl p-4 border-2 border-indigo-500/30 shadow-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-indigo-300">
                      {pick({
                        es: 'Paso 1 · Elige la Consola del Juego',
                        eu: '1. urratsa · Aukeratu Jokoaren Kontsola',
                        ca: 'Pas 1 · Tria la Consola del Joc',
                        gl: 'Paso 1 · Elixe a Consola do Xogo',
                      })}{' '}
                      ({formatCursoLabel(curso, locale)})
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {catalogoActividades.length}{' '}
                    {pick({
                      es: 'elementos cargados en',
                      eu: 'elementu kargatuta hemen:',
                      ca: 'elements carregats a',
                      gl: 'elementos cargados en',
                    })}{' '}
                    {moduloMeta.nombre}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {MODULOS_CONSOLA.map((m) => {
                    const activo = m.id === modulo;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setModulo(m.id);
                        }}
                        className={`rounded-2xl p-3 text-left transition-all cursor-pointer border-2 flex flex-col justify-between min-h-[92px] ${
                          activo
                            ? `bg-gradient-to-b ${m.gradiente} text-white ${m.bordeActivo} ring-2 shadow-lg`
                            : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 hover:border-slate-500 text-slate-300 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-2xl">{m.icono}</span>
                          <span className="text-[10px] font-mono font-black uppercase opacity-80">
                            {activo
                              ? pick({ es: 'ACTIVO', eu: 'AKTIBO', ca: 'ACTIU', gl: 'ACTIVO' })
                              : pick({ es: 'ABRIR', eu: 'IREKI', ca: 'OBRIR', gl: 'ABRIR' })}
                          </span>
                        </div>
                        <div className="mt-2">
                          <div className="text-xs sm:text-sm font-black font-['Fredoka'] truncate">
                            {m.nombre}
                          </div>
                          <div className="text-[11px] opacity-80 truncate">{m.arcadeTitle}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CUERPO PRINCIPAL DE 2 ZONAS: EXPLORADOR CONSOLA (IZQ) + EDITOR INTUITIVO (DER) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* ZONA IZQUIERDA: CONSOLA VISUAL DE ACTIVIDADES */}
                <div className="lg:col-span-5 bg-slate-950/95 rounded-3xl p-4 sm:p-5 border-2 border-slate-800 shadow-2xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-black text-white font-['Fredoka'] flex items-center gap-2">
                        <span>{moduloMeta.icono}</span>
                        <span>
                          {pick({
                            es: 'Actividades en Consola',
                            eu: 'Jarduerak Kontsolan',
                            ca: 'Activitats en Consola',
                            gl: 'Actividades na Consola',
                          })}
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        {pick({
                          es: 'Toca cualquier tarjeta para cargarla en el editor.',
                          eu: 'Ukitu edozein txartel editorean kargatzeko.',
                          ca: "Toca qualsevol targeta per carregar-la a l'editor.",
                          gl: 'Toca calquera tarxeta para cargala no editor.',
                        })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        iniciarCreacionEnGrupo(
                          grupoFiltro !== 'todos' ? grupoFiltro : gruposModulo[0]?.id
                        )
                      }
                      className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      <span>
                        {pick({
                          es: 'Nueva Actividad',
                          eu: 'Jarduera Berria',
                          ca: 'Nova Activitat',
                          gl: 'Nova Actividade',
                        })}
                      </span>
                    </button>
                  </div>

                  {/* Buscador */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      placeholder={pick({
                        es: 'Buscar misión, tema, palabra o categoría...',
                        eu: 'Bilatu misioa, gaia, hitza edo kategoria...',
                        ca: 'Cerca missió, tema, paraula o categoria...',
                        gl: 'Buscar misión, tema, palabra ou categoría...',
                      })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  {/* Filtros por Grupo / Misión / Categoría */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      {pick({
                        es: 'Filtrar por Grupo / Categoría',
                        eu: 'Iragazi Taldearen / Kategoriaren arabera',
                        ca: 'Filtra per Grup / Categoria',
                        gl: 'Filtrar por Grupo / Categoría',
                      })}
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                      <button
                        type="button"
                        onClick={() => setGrupoFiltro('todos')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                          grupoFiltro === 'todos'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        {pick({ es: 'Todas', eu: 'Guztiak', ca: 'Totes', gl: 'Todas' })} ({catalogoActividades.length})
                      </button>
                      {gruposModulo.map((g) => {
                        const count = catalogoActividades.filter((a) => a.grupoId === g.id).length;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setGrupoFiltro(g.id)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center gap-1 whitespace-nowrap ${
                              grupoFiltro === g.id
                                ? 'bg-amber-400 text-slate-950 font-black'
                                : 'bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800'
                            }`}
                          >
                            <span>{g.icono}</span>
                            <span className="truncate max-w-[160px]">{g.nombre}</span>
                            <span className="opacity-75 tabular-nums">({count})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Parrilla de Tarjetas de Consola */}
                  <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                    {actividadesFiltradas.length === 0 ? (
                      <div className="p-8 text-center rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
                        <FolderOpen className="w-8 h-8 text-slate-500 mx-auto" />
                        <p className="text-xs font-bold text-slate-400">
                          {pick({
                            es: 'No hay actividades que coincidan con el filtro actual.',
                            eu: 'Ez dago uneko iragazkiarekin bat datorren jarduerarik.',
                            ca: "No hi ha activitats que coincideixin amb el filtre actual.",
                            gl: 'Non hai actividades que coincidan co filtro actual.',
                          })}
                        </p>
                      </div>
                    ) : (
                      actividadesFiltradas.map((item) => {
                        const isSelected =
                          tipoAccion !== 'crear' && actividadSeleccionadaId === item.id;
                        return (
                          <div
                            key={item.id}
                            onClick={() => handleSeleccionarActividadConsola(item, 'editar')}
                            className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                              isSelected
                                ? 'bg-gradient-to-r from-indigo-900/90 to-slate-900 border-amber-400 ring-2 ring-amber-400/40 shadow-lg'
                                : 'bg-slate-900/90 hover:bg-slate-800/90 border-slate-800 hover:border-slate-600'
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0 font-['Fredoka'] ${
                                  isSelected
                                    ? 'bg-amber-400 text-slate-950 font-black'
                                    : 'bg-slate-800 text-white'
                                }`}
                              >
                                <span className="text-base leading-none">{item.icono}</span>
                                <span className="text-[9px] font-mono tabular-nums mt-0.5">
                                  #{item.numero}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                                    {item.titulo}
                                  </h3>
                                  {item.esPersonalizada && (
                                    <span className="text-[10px] font-bold text-emerald-300 shrink-0">
                                      ★ {pick({ es: 'Editada', eu: 'Editatua', ca: 'Editada', gl: 'Editada' })}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                  {item.grupoNombre} · <span className="tabular-nums">{item.badgeMeta}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSeleccionarActividadConsola(item, 'editar');
                                }}
                                title={pick({
                                  es: 'Cargar para modificar',
                                  eu: 'Kargatu aldatzeko',
                                  ca: 'Carrega per modificar',
                                  gl: 'Cargar para modificar',
                                })}
                                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-amber-400 text-slate-950'
                                    : 'bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white'
                                }`}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSeleccionarActividadConsola(item, 'eliminar');
                                }}
                                title={pick({
                                  es: 'Solicitar eliminación',
                                  eu: 'Ezabatzea eskatu',
                                  ca: 'Sol·licita eliminació',
                                  gl: 'Solicitar eliminación',
                                })}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* ZONA DERECHA: EDITOR DINÁMICO PRECARGADO / CREACIÓN */}
                <form
                  onSubmit={handleSubmitProposal}
                  className="lg:col-span-7 bg-slate-950/95 rounded-3xl p-5 sm:p-6 border-2 border-indigo-500/30 shadow-2xl space-y-5"
                >
                  {/* Cabecera + Selector de Acción */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block">
                        {pick({
                          es: 'Paso 2 · Editor de Contenido',
                          eu: '2. urratsa · Eduki Editorea',
                          ca: 'Pas 2 · Editor de Contingut',
                          gl: 'Paso 2 · Editor de Contido',
                        })}
                      </span>
                      <h2 className="text-lg font-black text-white font-['Fredoka']">
                        {tipoAccion === 'crear'
                          ? `${pick({ es: 'Crear en', eu: 'Sortu hemen:', ca: 'Crea a', gl: 'Crear en' })} ${moduloMeta.nombre}`
                          : tipoAccion === 'editar'
                          ? `${pick({ es: 'Modificar:', eu: 'Aldatu:', ca: 'Modifica:', gl: 'Modificar:' })} ${
                              selectedConsoleItem?.titulo ||
                              tituloActividad ||
                              pick({
                                es: 'Selecciona una tarjeta',
                                eu: 'Hautatu txartel bat',
                                ca: 'Selecciona una targeta',
                                gl: 'Selecciona unha tarxeta',
                              })
                            }`
                          : `${pick({ es: 'Solicitar Baja:', eu: 'Baja eskatu:', ca: 'Sol·licita Baixa:', gl: 'Solicitar Baixa:' })} ${selectedConsoleItem?.titulo || tituloActividad}`}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-700 self-start">
                      <button
                        type="button"
                        onClick={() => iniciarCreacionEnGrupo(grupoCategoriaDestino)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-colors whitespace-nowrap ${
                          tipoAccion === 'crear'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {pick({ es: '+ Crear', eu: '+ Sortu', ca: '+ Crea', gl: '+ Crear' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedConsoleItem) {
                            handleSeleccionarActividadConsola(selectedConsoleItem, 'editar');
                          } else if (catalogoActividades[0]) {
                            handleSeleccionarActividadConsola(catalogoActividades[0], 'editar');
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-colors whitespace-nowrap ${
                          tipoAccion === 'editar'
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {pick({ es: 'Editar', eu: 'Editatu', ca: 'Edita', gl: 'Editar' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedConsoleItem) {
                            handleSeleccionarActividadConsola(selectedConsoleItem, 'eliminar');
                          } else if (catalogoActividades[0]) {
                            handleSeleccionarActividadConsola(catalogoActividades[0], 'eliminar');
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-colors whitespace-nowrap ${
                          tipoAccion === 'eliminar'
                            ? 'bg-rose-600 text-white'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {pick({ es: 'Eliminar', eu: 'Ezabatu', ca: 'Elimina', gl: 'Eliminar' })}
                      </button>
                    </div>
                  </div>

                  {/* SELECTOR DE MISIÓN / GRUPO / CATEGORÍA DESTINO (OBLIGATORIO AL CREAR, VISIBLE AL EDITAR) */}
                  <div className="p-4 rounded-2xl bg-slate-900 border border-indigo-500/30 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-indigo-200 mb-1.5">
                          {pick({
                            es: 'Misión / Grupo / Categoría destino *',
                            eu: 'Helburuko Misioa / Taldea / Kategoria *',
                            ca: 'Missió / Grup / Categoria destí *',
                            gl: 'Misión / Grupo / Categoría destino *',
                          })}
                        </label>
                        <select
                          value={grupoCategoriaDestino}
                          onChange={(e) => {
                            const val = e.target.value;
                            setGrupoCategoriaDestino(val);
                            const grp = gruposModulo.find((g) => g.id === val);
                            setSubgrupoDestino(grp?.subgrupos?.[0]?.id || '');
                            if (modulo === 'taquitoscopio') {
                              const isBanco = val.startsWith('banco_');
                              setTaquitoTargetType(isBanco ? 'banco' : 'mision');
                              if (isBanco) {
                                setTaquitoCategoriaFonologica(
                                  val.replace('banco_', '') as PalabraEstimulo['categoria']
                                );
                              }
                            }
                          }}
                          className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                        >
                          {gruposModulo.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.icono} {g.nombre}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Subgrupo / Subcontenido en Subo de Nivel o Modo de inserción en Taquitoscopio */}
                      {modulo === 'subo_nivel' && grupoDestinoObj?.subgrupos && (
                        <div>
                          <label className="block text-xs font-bold text-indigo-200 mb-1.5">
                            {pick({
                              es: 'Subcontenido y Modalidad *',
                              eu: 'Azpiedukia eta Modalitatea *',
                              ca: 'Subcontingut i Modalitat *',
                              gl: 'Subcontido e Modalidade *',
                            })}
                          </label>
                          <select
                            value={subgrupoDestino}
                            onChange={(e) => {
                              const nextSub = e.target.value;
                              setSubgrupoDestino(nextSub);
                              if (nextSub.endsWith('::teoria')) {
                                setTipologia('teoria_subcontenido');
                              } else if (tipologia === 'teoria_subcontenido') {
                                setTipologia('cuestionario_lectura');
                              }
                            }}
                            className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                          >
                            {grupoDestinoObj.subgrupos.map((sg) => (
                              <option key={sg.id} value={sg.id}>
                                {sg.nombre}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {modulo === 'taquitoscopio' &&
                        tipoAccion === 'crear' &&
                        !grupoCategoriaDestino.startsWith('banco_') && (
                          <div>
                            <label className="block text-xs font-bold text-indigo-200 mb-1.5">
                              {pick({
                                es: 'Modo de incorporación',
                                eu: 'Txertatzeko modua',
                                ca: "Mode d'incorporació",
                                gl: 'Modo de incorporación',
                              })}
                            </label>
                            <select
                              value={taquitoModoInsercion}
                              onChange={(e) => {
                                const mode = e.target.value as 'nueva_mision' | 'anadir_a_mision';
                                setTaquitoModoInsercion(mode);
                                if (mode === 'anadir_a_mision' && misionesTaquitoDisponibles[0]) {
                                  setTaquitoMisionDestinoId(misionesTaquitoDisponibles[0].id);
                                  if (!tituloActividad) {
                                    setTituloActividad(
                                      `Ampliación · ${misionesTaquitoDisponibles[0].titulo}`
                                    );
                                  }
                                }
                              }}
                              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                            >
                              <option value="nueva_mision">
                                {pick({
                                  es: 'Crear nueva Misión completa',
                                  eu: 'Sortu misio oso berria',
                                  ca: 'Crea nova Missió completa',
                                  gl: 'Crear nova Misión completa',
                                })}
                              </option>
                              <option value="anadir_a_mision">
                                {pick({
                                  es: 'Añadir elementos a una Misión existente',
                                  eu: 'Gehitu elementuak lehendik dagoen misio batera',
                                  ca: 'Afegeix elements a una Missió existent',
                                  gl: 'Engadir elementos a unha Misión existente',
                                })}
                              </option>
                            </select>
                          </div>
                        )}

                      {!(modulo === 'subo_nivel' && grupoDestinoObj?.subgrupos) &&
                        !(
                          modulo === 'taquitoscopio' &&
                          tipoAccion === 'crear' &&
                          !grupoCategoriaDestino.startsWith('banco_')
                        ) && (
                          <div>
                            <label className="block text-xs font-bold text-indigo-200 mb-1.5">
                              {pick({
                                es: 'Tipología / Capa de Juego',
                                eu: 'Tipologia / Joko Geruza',
                                ca: 'Tipologia / Capa de Joc',
                                gl: 'Tipoloxía / Capa de Xogo',
                              })}
                            </label>
                            <select
                              value={tipologia}
                              onChange={(e) => {
                                const nuevaTip = e.target.value;
                                setTipologia(nuevaTip);
                                if (tipoAccion !== 'crear' && selectedConsoleItem) {
                                  applyPreloadedPayload(selectedConsoleItem, nuevaTip);
                                }
                              }}
                              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-400"
                            >
                              {tipologiasDisponiblesEditor.map((tp) => (
                                <option key={tp.id} value={tp.id}>
                                  {tp.icono} {tp.nombre}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                    </div>

                    {/* Si eligió añadir elementos a una misión existente */}
                    {modulo === 'taquitoscopio' &&
                      tipoAccion === 'crear' &&
                      taquitoModoInsercion === 'anadir_a_mision' && (
                        <div>
                          <label className="block text-xs font-bold text-amber-300 mb-1.5">
                            {pick({
                              es: 'Selecciona la Misión de destino:',
                              eu: 'Hautatu helburuko misioa:',
                              ca: 'Selecciona la Missió de destí:',
                              gl: 'Selecciona a Misión de destino:',
                            })}
                          </label>
                          <select
                            value={taquitoMisionDestinoId}
                            onChange={(e) => {
                              setTaquitoMisionDestinoId(e.target.value);
                              const m = misionesTaquitoDisponibles.find((x) => x.id === e.target.value);
                              if (m) setTituloActividad(`Ampliación · ${m.titulo}`);
                            }}
                            className="w-full px-3 py-2 bg-slate-950 border border-amber-400/50 rounded-xl text-xs font-bold text-white"
                          >
                            {misionesTaquitoDisponibles.map((m) => (
                              <option key={m.id} value={m.id}>
                                {pick({ es: 'Misión', eu: 'Misioa', ca: 'Missió', gl: 'Misión' })} {m.numero}: {m.titulo} ({m.badgeMeta})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                    {/* Pestañas rápidas de capa para Estrategias al editar */}
                    {modulo === 'estrategias' && tipoAccion === 'editar' && selectedConsoleItem && (
                      <div className="pt-2 border-t border-slate-800 space-y-1.5">
                        <span className="text-[11px] font-bold text-slate-400 block">
                          {pick({
                            es: 'Capa de la misión que estás modificando (se precarga automáticamente):',
                            eu: 'Aldatzen ari zaren misioaren geruza (automatikoki aurrekargatzen da):',
                            ca: 'Capa de la missió que estàs modificant (es precarrega automàticament):',
                            gl: 'Capa da misión que estás modificando (precárgase automaticamente):',
                          })}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            {
                              id: 'cuestionario_lectura',
                              label: pick({
                                es: '📖 Situación y Cuestionario',
                                eu: '📖 Egoera eta Galdetegia',
                                ca: '📖 Situació i Qüestionari',
                                gl: '📖 Situación e Cuestionario',
                              }),
                            },
                            {
                              id: 'emparejamiento',
                              label: pick({
                                es: '🔗 Parejas de Conceptos',
                                eu: '🔗 Kontzeptu Bikoteak',
                                ca: '🔗 Parelles de Conceptes',
                                gl: '🔗 Parellas de Conceptos',
                              }),
                            },
                            {
                              id: 'cuadricula_palabras',
                              label: pick({
                                es: '🔍 Panel de Claves',
                                eu: '🔍 Gakoen Panela',
                                ca: '🔍 Panell de Claus',
                                gl: '🔍 Panel de Claves',
                              }),
                            },
                            {
                              id: 'completar_huecos',
                              label: pick({
                                es: '✏️ Completar (Huecos)',
                                eu: '✏️ Osatu (Hutsuneak)',
                                ca: '✏️ Completa (Buits)',
                                gl: '✏️ Completar (Ocos)',
                              }),
                            },
                          ].map((capa) => (
                            <button
                              key={capa.id}
                              type="button"
                              onClick={() => applyPreloadedPayload(selectedConsoleItem, capa.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                                tipologia === capa.id
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-950 text-slate-300 border border-slate-700 hover:bg-slate-800'
                              }`}
                            >
                              {capa.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* TÍTULO Y JUSTIFICACIÓN PEDAGÓGICA */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        {pick({
                          es: 'Título de la Actividad / Propuesta *',
                          eu: 'Jardueraren / Proposamenaren izenburua *',
                          ca: "Títol de l'Activitat / Proposta *",
                          gl: 'Título da Actividade / Proposta *',
                        })}
                      </label>
                      <input
                        type="text"
                        value={tituloActividad}
                        onChange={(e) => setTituloActividad(e.target.value)}
                        placeholder={pick({
                          es: 'Ej. Amigos del 100 con descomposición',
                          eu: 'Adib. 100aren lagunak deskonposizioarekin',
                          ca: 'Ex. Amics del 100 amb descomposició',
                          gl: 'Ex. Amigos do 100 con descomposición',
                        })}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        {pick({
                          es: 'Justificación Pedagógica (Obligatorio) *',
                          eu: 'Justifikazio Pedagogikoa (Derrigorrezkoa) *',
                          ca: 'Justificació Pedagògica (Obligatori) *',
                          gl: 'Xustificación Pedagóxica (Obrigatorio) *',
                        })}
                      </label>
                      <input
                        type="text"
                        value={descripcionDetallada}
                        onChange={(e) => setDescripcionDetallada(e.target.value)}
                        placeholder={pick({
                          es: 'Ej. Refuerza la estrategia heurística y competencia clave del trimestre...',
                          eu: 'Adib. Hiruhilekoko estrategia heuristikoa eta oinarrizko konpetentzia indartzen ditu...',
                          ca: 'Ex. Reforça l’estratègia heurística i competència clau del trimestre...',
                          gl: 'Ex. Reforza a estratexia heurística e competencia clave do trimestre...',
                        })}
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  {/* AVISO SI ES ELIMINAR */}
                  {tipoAccion === 'eliminar' ? (
                    <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-100 space-y-1.5">
                      <p className="font-black text-rose-300">
                        {pick({
                          es: 'Solicitud de baja supervisada por Administración',
                          eu: 'Administrazioak ikuskatutako baja-eskaera',
                          ca: "Sol·licitud de baixa supervisada per Administració",
                          gl: 'Solicitude de baixa supervisada por Administración',
                        })}
                      </p>
                      <p>
                        {pick({
                          es: 'Por seguridad curricular, las solicitudes de eliminación pasan a «Pendiente de revisión» para confirmación del coordinador antes de retirarse de la consola.',
                          eu: 'Segurtasun kurrikularragatik, ezabatzeko eskaerak «Berrikusteko zain» egoerara igarotzen dira, koordinatzaileak berretsi arte.',
                          ca: 'Per seguretat curricular, les sol·licituds d’eliminació passen a «Pendent de revisió» per a confirmació abans de retirar-se.',
                          gl: 'Por seguridade curricular, as solicitudes de eliminación pasan a «Pendente de revisión» para confirmación antes de retirarse.',
                        })}
                      </p>
                    </div>
                  ) : (
                    /* ========================================================================= */
                    /* EDITORES ESPECÍFICOS POR TIPOLOGÍA DE JUEGO                               */
                    /* ========================================================================= */
                    <div className="p-4 sm:p-5 bg-slate-900/90 border border-slate-700 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-black text-white text-sm flex items-center gap-2">
                          <FileText className="w-4 h-4 text-amber-300" />
                          <span>
                            {TIPOLOGIAS_REGISTRO.find((t) => t.id === tipologia)?.nombre || tipologia}
                          </span>
                        </h3>
                        {tipoAccion === 'editar' && selectedConsoleItem && (
                          <span className="text-[11px] font-bold text-emerald-300">
                            {pick({
                              es: 'Precargada desde',
                              eu: 'Hemendik aurrekargatua:',
                              ca: 'Precarregada des de',
                              gl: 'Precargada desde',
                            })}{' '}
                            #{selectedConsoleItem.numero}
                          </span>
                        )}
                      </div>

                      {/* 0. TAQUITOSCOPIO LÉXICO (AÑADIR / MODIFICAR PALABRAS Y VELOCIDAD) */}
                      {tipologia === 'taquitoscopio_palabras' && (
                        <div className="space-y-4">
                          {/* Parámetros visuales de la misión / banco */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Icono de Misión
                              </label>
                              <div className="flex flex-wrap gap-1">
                                {ICONOS_TAQUITO_RAPIDOS.slice(0, 8).map((ic) => (
                                  <button
                                    key={ic}
                                    type="button"
                                    onClick={() => setTaquitoIcono(ic)}
                                    className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center cursor-pointer ${
                                      taquitoIcono === ic
                                        ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300'
                                        : 'bg-slate-800 hover:bg-slate-700'
                                    }`}
                                  >
                                    {ic}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-400 mb-1 tabular-nums">
                                Velocidad de destello: <span className="text-amber-300">{taquitoVelocidadMs} ms</span>
                              </label>
                              <input
                                type="range"
                                min={80}
                                max={600}
                                step={10}
                                value={taquitoVelocidadMs}
                                onChange={(e) => setTaquitoVelocidadMs(Number(e.target.value))}
                                className="w-full accent-amber-400 cursor-pointer"
                              />
                              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                                <span>80ms rápido</span>
                                <span>600ms pausa</span>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Categoría Fonológica
                              </label>
                              <select
                                value={taquitoCategoriaFonologica}
                                onChange={(e) => setTaquitoCategoriaFonologica(e.target.value as any)}
                                className="w-full px-2.5 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-white"
                              >
                                <option value="todas">Mixta / Misión Completa</option>
                                {CATEGORIAS_BANCO_TAQUITO.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.icono} {c.id}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Barra rápida para añadir varias palabras nuevas */}
                          <div className="bg-indigo-950/50 border border-indigo-500/40 rounded-xl p-3.5 space-y-2">
                            <label className="block text-xs font-black text-indigo-200 flex items-center gap-1.5">
                              <Wand2 className="w-4 h-4 text-amber-300" />
                              <span>Añadir nuevas palabras (se generan sus 3 distractores visuales automáticamente)</span>
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={taquitoLoteRapido}
                                onChange={(e) => setTaquitoLoteRapido(e.target.value)}
                                placeholder="Escribe palabras separadas por comas (ej. brújula, cráter, planeta, estrella)"
                                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                              />
                              <button
                                type="button"
                                onClick={handleAnadirLoteTaquito}
                                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <Plus className="w-4 h-4 stroke-[3]" />
                                <span>Añadir palabras</span>
                              </button>
                            </div>
                          </div>

                          {/* Listado editable de todas las palabras cargadas */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-300 tabular-nums">
                                Palabras en esta unidad ({taquitoPalabrasDetalle.length}):
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setTaquitoPalabrasDetalle([
                                    ...taquitoPalabrasDetalle,
                                    { palabra: '', distractores: ['', '', ''], explicacion: '' },
                                  ])
                                }
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                + Fila vacía
                              </button>
                            </div>

                            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                              {taquitoPalabrasDetalle.map((entry, idx) => (
                                <div
                                  key={idx}
                                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2"
                                >
                                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                                    <span className="text-[11px] font-mono text-slate-500 w-6 shrink-0 tabular-nums">
                                      #{idx + 1}
                                    </span>
                                    <input
                                      type="text"
                                      value={entry.palabra}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        const copy = [...taquitoPalabrasDetalle];
                                        copy[idx] = { ...copy[idx], palabra: val };
                                        setTaquitoPalabrasDetalle(copy);
                                      }}
                                      placeholder="Palabra objetivo"
                                      className="w-full sm:w-44 px-3 py-1.5 bg-slate-900 border border-indigo-500/40 rounded-lg text-xs font-black text-amber-300 focus:outline-none focus:border-amber-400"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!entry.palabra.trim()) return;
                                        const gen = generarDistractoresPalabra(entry.palabra.trim());
                                        const copy = [...taquitoPalabrasDetalle];
                                        copy[idx] = {
                                          ...copy[idx],
                                          distractores: [gen[0], gen[1], gen[2]],
                                        };
                                        setTaquitoPalabrasDetalle(copy);
                                      }}
                                      title="Regenerar 3 distractores visuales"
                                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-indigo-600 text-slate-200 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                                    >
                                      ↻ Distractores
                                    </button>
                                    <div className="grid grid-cols-3 gap-1.5 flex-1">
                                      {[0, 1, 2].map((dIdx) => (
                                        <input
                                          key={dIdx}
                                          type="text"
                                          value={entry.distractores[dIdx] || ''}
                                          onChange={(e) => {
                                            const copy = [...taquitoPalabrasDetalle];
                                            const nextD = [...copy[idx].distractores] as [string, string, string];
                                            nextD[dIdx] = e.target.value;
                                            copy[idx] = { ...copy[idx], distractores: nextD };
                                            setTaquitoPalabrasDetalle(copy);
                                          }}
                                          placeholder={`Distractor ${dIdx + 1}`}
                                          className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-[11px] text-slate-200 focus:outline-none focus:border-indigo-400"
                                        />
                                      ))}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setTaquitoPalabrasDetalle(
                                          taquitoPalabrasDetalle.filter((_, i) => i !== idx)
                                        )
                                      }
                                      className="p-1.5 text-rose-400 hover:bg-rose-500/20 rounded-lg cursor-pointer shrink-0"
                                      title="Quitar palabra"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 1. Cuestionario / Lectura */}
                      {tipologia === 'cuestionario_lectura' && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Texto Base / Lectura
                            </label>
                            <textarea
                              rows={4}
                              value={cuestionarioTexto}
                              onChange={(e) => setCuestionarioTexto(e.target.value)}
                              placeholder="Escribe o edita el texto completo de lectura..."
                              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs font-medium text-slate-100 focus:outline-none focus:border-indigo-400"
                            />
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-300 tabular-nums">
                                Preguntas de Comprensión ({preguntasList.length}):
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setPreguntasList([
                                    ...preguntasList,
                                    { enunciado: '', opciones: ['', '', '', ''], correctaIndex: 0 },
                                  ])
                                }
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                + Añadir Pregunta
                              </button>
                            </div>
                            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                              {preguntasList.map((p, idx) => (
                                <div
                                  key={idx}
                                  className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2"
                                >
                                  <div className="flex gap-2">
                                    <span className="text-xs font-mono text-amber-300 pt-1.5 tabular-nums">
                                      P{idx + 1}
                                    </span>
                                    <input
                                      type="text"
                                      value={p.enunciado}
                                      onChange={(e) => {
                                        const copy = [...preguntasList];
                                        copy[idx].enunciado = e.target.value;
                                        setPreguntasList(copy);
                                      }}
                                      placeholder={`Enunciado de la pregunta ${idx + 1}`}
                                      className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-white"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreguntasList(preguntasList.filter((_, i) => i !== idx))
                                      }
                                      className="text-rose-400 px-2 text-xs font-bold hover:bg-rose-500/20 rounded-lg cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6">
                                    {p.opciones.map((opt, optIdx) => (
                                      <div key={optIdx} className="flex items-center gap-2">
                                        <input
                                          type="radio"
                                          name={`correcta_${idx}`}
                                          checked={p.correctaIndex === optIdx}
                                          onChange={() => {
                                            const copy = [...preguntasList];
                                            copy[idx].correctaIndex = optIdx;
                                            setPreguntasList(copy);
                                          }}
                                          className="accent-emerald-400 cursor-pointer"
                                          title="Marcar como respuesta correcta"
                                        />
                                        <input
                                          type="text"
                                          value={opt}
                                          onChange={(e) => {
                                            const copy = [...preguntasList];
                                            copy[idx].opciones[optIdx] = e.target.value;
                                            setPreguntasList(copy);
                                          }}
                                          placeholder={`Opción ${optIdx + 1}`}
                                          className={`w-full px-2.5 py-1.5 rounded-lg text-xs border ${
                                            p.correctaIndex === optIdx
                                              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200 font-bold'
                                              : 'bg-slate-900 border-slate-700 text-slate-200'
                                          }`}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 2. Cuadrículas de palabras (Sopas / Crucigramas / Invertidas) */}
                      {tipologia === 'cuadricula_palabras' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-300">
                              Listado de Palabras, Pistas y Orientación:
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setPalabrasGrilla([
                                  ...palabrasGrilla,
                                  { palabra: '', pista: '', invertida: false },
                                ])
                              }
                              className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              + Añadir Palabra
                            </button>
                          </div>
                          {palabrasGrilla.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl"
                            >
                              <input
                                type="text"
                                value={item.palabra}
                                onChange={(e) => {
                                  const copy = [...palabrasGrilla];
                                  copy[idx].palabra = e.target.value;
                                  setPalabrasGrilla(copy);
                                }}
                                placeholder="Palabra (ej. DRAGÓN)"
                                className="w-full sm:w-1/3 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold uppercase text-amber-300"
                              />
                              <input
                                type="text"
                                value={item.pista}
                                onChange={(e) => {
                                  const copy = [...palabrasGrilla];
                                  copy[idx].pista = e.target.value;
                                  setPalabrasGrilla(copy);
                                }}
                                placeholder="Pista opcional"
                                className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200"
                              />
                              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 cursor-pointer whitespace-nowrap">
                                <input
                                  type="checkbox"
                                  checked={item.invertida}
                                  onChange={(e) => {
                                    const copy = [...palabrasGrilla];
                                    copy[idx].invertida = e.target.checked;
                                    setPalabrasGrilla(copy);
                                  }}
                                  className="accent-amber-400"
                                />
                                <span>Invertida / Del revés</span>
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  setPalabrasGrilla(palabrasGrilla.filter((_, i) => i !== idx))
                                }
                                className="text-rose-400 px-2 text-xs font-bold hover:bg-rose-500/20 rounded-lg cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 3. Emparejamiento */}
                      {tipologia === 'emparejamiento' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-300">
                              Pares de Elementos (A ⟷ B):
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setParesList([...paresList, { elementoA: '', elementoB: '' }])
                              }
                              className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              + Añadir Par
                            </button>
                          </div>
                          {paresList.map((par, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl"
                            >
                              <input
                                type="text"
                                value={par.elementoA}
                                onChange={(e) => {
                                  const copy = [...paresList];
                                  copy[idx].elementoA = e.target.value;
                                  setParesList(copy);
                                }}
                                placeholder="Elemento A"
                                className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-bold"
                              />
                              <span className="font-bold text-amber-400">⟷</span>
                              <input
                                type="text"
                                value={par.elementoB}
                                onChange={(e) => {
                                  const copy = [...paresList];
                                  copy[idx].elementoB = e.target.value;
                                  setParesList(copy);
                                }}
                                placeholder="Elemento B"
                                className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-emerald-300"
                              />
                              <button
                                type="button"
                                onClick={() => setParesList(paresList.filter((_, i) => i !== idx))}
                                className="text-rose-400 px-2 text-xs font-bold hover:bg-rose-500/20 rounded-lg cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 4. Clasificación / Ordenación */}
                      {tipologia === 'clasificacion_ordenacion' && (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-300">
                              Categorías, Líneas o Ítems Ordenados:
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setCategoriasList([
                                  ...categoriasList,
                                  { categoria: '', itemsStr: '' },
                                ])
                              }
                              className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              + Añadir Fila
                            </button>
                          </div>
                          {categoriasList.map((cat, idx) => (
                            <div
                              key={idx}
                              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 bg-slate-950 border border-slate-800 rounded-xl"
                            >
                              <input
                                type="text"
                                value={cat.categoria}
                                onChange={(e) => {
                                  const copy = [...categoriasList];
                                  copy[idx].categoria = e.target.value;
                                  setCategoriasList(copy);
                                }}
                                placeholder="Categoría / Bloque"
                                className="sm:w-1/3 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-amber-300"
                              />
                              <input
                                type="text"
                                value={cat.itemsStr}
                                onChange={(e) => {
                                  const copy = [...categoriasList];
                                  copy[idx].itemsStr = e.target.value;
                                  setCategoriasList(copy);
                                }}
                                placeholder="Ítems separados por comas o |"
                                className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setCategoriasList(categoriasList.filter((_, i) => i !== idx))
                                }
                                className="text-rose-400 px-2 text-xs font-bold hover:bg-rose-500/20 rounded-lg cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* 5. Completar Huecos */}
                      {tipologia === 'completar_huecos' && (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Frases con marcadores ___ (una por línea)
                            </label>
                            <textarea
                              rows={4}
                              value={textoHuecos}
                              onChange={(e) => setTextoHuecos(e.target.value)}
                              placeholder="El dragón ___ por encima de las nubes."
                              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Soluciones en orden (separadas por comas)
                            </label>
                            <input
                              type="text"
                              value={solucionesHuecos}
                              onChange={(e) => setSolucionesHuecos(e.target.value)}
                              placeholder="Ej. vuela, bosque"
                              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-emerald-300 font-bold"
                            />
                          </div>
                        </div>
                      )}

                      {/* 6. Minijuego de Misión */}
                      {tipologia === 'minijuego_mision' && (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Fragmento / Parámetros Específicos de la Misión
                            </label>
                            <textarea
                              rows={3}
                              value={parametrosMision}
                              onChange={(e) => setParametrosMision(e.target.value)}
                              placeholder="Texto de modulación, trabalenguas o parámetros técnicos del reto..."
                              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Guía de Pausas / Condición de Victoria
                            </label>
                            <input
                              type="text"
                              value={condicionVictoria}
                              onChange={(e) => setCondicionVictoria(e.target.value)}
                              placeholder="Ej. Pausa en comas y puntos; acierto superior al 80%"
                              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-amber-300"
                            />
                          </div>
                        </div>
                      )}

                      {/* 7. Teoría Infantil del Subcontenido (Subo de Nivel) */}
                      {tipologia === 'teoria_subcontenido' && (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-bold text-amber-300 mb-1">
                              📖 Explicación / Concepto para Niños *
                            </label>
                            <textarea
                              rows={3}
                              value={teoriaConcepto}
                              onChange={(e) => setTeoriaConcepto(e.target.value)}
                              placeholder="Explica el contenido con frases cortas y sencillas adaptadas a niños..."
                              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-indigo-300 mb-1">
                              ✨ Ejemplo Práctico *
                            </label>
                            <textarea
                              rows={2}
                              value={teoriaEjemplo}
                              onChange={(e) => setTeoriaEjemplo(e.target.value)}
                              placeholder="Ej. Antes de P y B va M: cam-pa-na, tam-bor."
                              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-indigo-100 focus:outline-none focus:border-indigo-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-emerald-300 mb-1">
                              💡 Truco / Consejo para Recordar
                            </label>
                            <input
                              type="text"
                              value={teoriaConsejo}
                              onChange={(e) => setTeoriaConsejo(e.target.value)}
                              placeholder="Ej. Fíjate en la letra siguiente: si es P o B, usa siempre M."
                              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-emerald-200 focus:outline-none focus:border-emerald-400"
                            />
                          </div>
                        </div>
                      )}

                      {/* 8. Lógica Visual y Conjuntos: Diagrama de Venn */}
                      {tipologia === 'venn_logica' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-300 mb-1">
                                Nivel de Dificultad
                              </label>
                              <select
                                value={logicLevel}
                                onChange={(e) => setLogicLevel(e.target.value as any)}
                                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white"
                              >
                                <option value="aprendiz">Aprendiz (Nivel 1)</option>
                                <option value="explorador">Explorador (Nivel 2)</option>
                                <option value="experto">Experto (Nivel 3)</option>
                                <option value="maestro">Maestro (Nivel 4)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-300 mb-1">
                                Estructura del Diagrama de Venn
                              </label>
                              <select
                                value={vennVariant}
                                onChange={(e) => setVennVariant(e.target.value as any)}
                                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white"
                              >
                                <option value="single">1 Conjunto (Dentro / Fuera)</option>
                                <option value="disjoint">2 Conjuntos Separados</option>
                                <option value="intersect_2">2 Conjuntos con Intersección</option>
                                <option value="subset">Inclusión (Subconjunto B dentro de A)</option>
                                <option value="intersect_3">3 Conjuntos Secantes</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Consigna para el alumno
                            </label>
                            <input
                              type="text"
                              value={logicPrompt}
                              onChange={(e) => setLogicPrompt(e.target.value)}
                              placeholder="Ej. Clasifica cada número según sea múltiplo de 2 y/o de 5."
                              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={vennSetALabel}
                              onChange={(e) => setVennSetALabel(e.target.value)}
                              placeholder="Etiqueta Conjunto A"
                              className="px-3 py-2 bg-slate-950 border border-sky-500/40 rounded-xl text-xs font-bold text-sky-200"
                            />
                            {vennVariant !== 'single' && (
                              <input
                                type="text"
                                value={vennSetBLabel}
                                onChange={(e) => setVennSetBLabel(e.target.value)}
                                placeholder="Etiqueta Conjunto B"
                                className="px-3 py-2 bg-slate-950 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-200"
                              />
                            )}
                            {vennVariant === 'intersect_3' && (
                              <input
                                type="text"
                                value={vennSetCLabel}
                                onChange={(e) => setVennSetCLabel(e.target.value)}
                                placeholder="Etiqueta Conjunto C"
                                className="px-3 py-2 bg-slate-950 border border-lime-500/40 rounded-xl text-xs font-bold text-lime-200"
                              />
                            )}
                            <input
                              type="text"
                              value={vennOutsideLabel}
                              onChange={(e) => setVennOutsideLabel(e.target.value)}
                              placeholder="Etiqueta Exterior (Fuera)"
                              className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-300"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-300">
                                Elementos y Zona Correcta:
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setVennItemsList([
                                    ...vennItemsList,
                                    { label: '', targetRegion: 'A', hintText: '' },
                                  ])
                                }
                                className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                              >
                                + Añadir Elemento
                              </button>
                            </div>
                            {vennItemsList.map((it, idx) => (
                              <div key={idx} className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
                                <input
                                  type="text"
                                  value={it.label}
                                  onChange={(e) => {
                                    const copy = [...vennItemsList];
                                    copy[idx].label = e.target.value;
                                    setVennItemsList(copy);
                                  }}
                                  placeholder="Elemento (ej. 10 o Triángulo)"
                                  className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white font-bold"
                                />
                                <select
                                  value={it.targetRegion}
                                  onChange={(e) => {
                                    const copy = [...vennItemsList];
                                    copy[idx].targetRegion = e.target.value;
                                    setVennItemsList(copy);
                                  }}
                                  className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-bold text-amber-300"
                                >
                                  <option value="A">Solo A</option>
                                  {vennVariant !== 'single' && <option value="B">Solo B</option>}
                                  {(vennVariant === 'intersect_2' || vennVariant === 'intersect_3') && (
                                    <option value="AB">Intersección A ∩ B</option>
                                  )}
                                  {vennVariant === 'intersect_3' && (
                                    <>
                                      <option value="C">Solo C</option>
                                      <option value="AC">A ∩ C</option>
                                      <option value="BC">B ∩ C</option>
                                      <option value="ABC">Triple A ∩ B ∩ C</option>
                                    </>
                                  )}
                                  <option value="OUT">Fuera (OUT)</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setVennItemsList(vennItemsList.filter((_, i) => i !== idx))
                                  }
                                  className="text-rose-400 px-2 text-xs font-bold hover:bg-rose-500/20 rounded-lg cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={logicHint1}
                              onChange={(e) => setLogicHint1(e.target.value)}
                              placeholder="Pista 1 (nivel conceptual)"
                              className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200"
                            />
                            <input
                              type="text"
                              value={logicHint2}
                              onChange={(e) => setLogicHint2(e.target.value)}
                              placeholder="Pista 2 (enfoque específico)"
                              className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200"
                            />
                          </div>
                        </div>
                      )}

                      {/* 9. Lógica Visual y Conjuntos: Mapa Mental / Conceptual */}
                      {tipologia === 'mindmap_logica' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-300 mb-1">
                                Nivel de Dificultad
                              </label>
                              <select
                                value={logicLevel}
                                onChange={(e) => setLogicLevel(e.target.value as any)}
                                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white"
                              >
                                <option value="aprendiz">Aprendiz (Nivel 1)</option>
                                <option value="explorador">Explorador (Nivel 2)</option>
                                <option value="experto">Experto (Nivel 3)</option>
                                <option value="maestro">Maestro (Nivel 4)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-300 mb-1">
                                Nodo Central del Mapa
                              </label>
                              <input
                                type="text"
                                value={mindmapCentralLabel}
                                onChange={(e) => setMindmapCentralLabel(e.target.value)}
                                placeholder="Ej. Triángulos según sus lados"
                                className="w-full px-3 py-2 bg-slate-950 border border-indigo-500/40 rounded-xl text-xs font-bold text-white"
                              />
                            </div>
                          </div>

                          <input
                            type="text"
                            value={logicPrompt}
                            onChange={(e) => setLogicPrompt(e.target.value)}
                            placeholder="Consigna para el alumno..."
                            className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                          />

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-300">
                                Ramas y Fichas Respuesta:
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMindmapBranchesList([
                                    ...mindmapBranchesList,
                                    { connectorLabel: '', nodeLabel: '', slotAnswer: '', clue: '' },
                                  ])
                                }
                                className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                              >
                                + Añadir Rama
                              </button>
                            </div>
                            {mindmapBranchesList.map((br, idx) => (
                              <div
                                key={idx}
                                className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
                              >
                                <input
                                  type="text"
                                  value={br.connectorLabel}
                                  onChange={(e) => {
                                    const copy = [...mindmapBranchesList];
                                    copy[idx].connectorLabel = e.target.value;
                                    setMindmapBranchesList(copy);
                                  }}
                                  placeholder="Conector (ej. todo / 3 lados)"
                                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300"
                                />
                                <input
                                  type="text"
                                  value={br.nodeLabel}
                                  onChange={(e) => {
                                    const copy = [...mindmapBranchesList];
                                    copy[idx].nodeLabel = e.target.value;
                                    setMindmapBranchesList(copy);
                                  }}
                                  placeholder="Rama (ej. Equilátero)"
                                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-bold text-amber-300"
                                />
                                <input
                                  type="text"
                                  value={br.slotAnswer}
                                  onChange={(e) => {
                                    const copy = [...mindmapBranchesList];
                                    copy[idx].slotAnswer = e.target.value;
                                    setMindmapBranchesList(copy);
                                  }}
                                  placeholder="Ficha correcta"
                                  className="px-2.5 py-1.5 bg-slate-900 border border-emerald-500/40 rounded-lg text-xs font-bold text-emerald-300"
                                />
                                <div className="flex gap-1.5 items-center">
                                  <input
                                    type="text"
                                    value={br.clue}
                                    onChange={(e) => {
                                      const copy = [...mindmapBranchesList];
                                      copy[idx].clue = e.target.value;
                                      setMindmapBranchesList(copy);
                                    }}
                                    placeholder="Pista atributo"
                                    className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMindmapBranchesList(
                                        mindmapBranchesList.filter((_, i) => i !== idx)
                                      )
                                    }
                                    className="text-rose-400 px-2 text-xs font-bold cursor-pointer"
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 10. Lógica Visual y Conjuntos: Diagrama de Carroll */}
                      {tipologia === 'carroll_logica' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-300 mb-1">
                                Nivel de Dificultad
                              </label>
                              <select
                                value={logicLevel}
                                onChange={(e) => setLogicLevel(e.target.value as any)}
                                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white"
                              >
                                <option value="aprendiz">Aprendiz (Nivel 1)</option>
                                <option value="explorador">Explorador (Nivel 2)</option>
                                <option value="experto">Experto (Nivel 3)</option>
                                <option value="maestro">Maestro (Nivel 4)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-300 mb-1">
                                Consigna para el alumno
                              </label>
                              <input
                                type="text"
                                value={logicPrompt}
                                onChange={(e) => setLogicPrompt(e.target.value)}
                                placeholder="Ej. Clasifica cada número mirando su fila y columna."
                                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={carrollRow0}
                              onChange={(e) => setCarrollRow0(e.target.value)}
                              placeholder="Fila 1 (arriba)"
                              className="px-3 py-2 bg-slate-950 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-200"
                            />
                            <input
                              type="text"
                              value={carrollRow1}
                              onChange={(e) => setCarrollRow1(e.target.value)}
                              placeholder="Fila 2 (abajo)"
                              className="px-3 py-2 bg-slate-950 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-200"
                            />
                            <input
                              type="text"
                              value={carrollCol0}
                              onChange={(e) => setCarrollCol0(e.target.value)}
                              placeholder="Columna 1 (izq.)"
                              className="px-3 py-2 bg-slate-950 border border-sky-500/40 rounded-xl text-xs font-bold text-sky-200"
                            />
                            <input
                              type="text"
                              value={carrollCol1}
                              onChange={(e) => setCarrollCol1(e.target.value)}
                              placeholder="Columna 2 (der.)"
                              className="px-3 py-2 bg-slate-950 border border-sky-500/40 rounded-xl text-xs font-bold text-sky-200"
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-300">
                                Elementos y Celda Correcta (2×2):
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setCarrollItemsList([
                                    ...carrollItemsList,
                                    { label: '', targetCell: 'r0c0' },
                                  ])
                                }
                                className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                              >
                                + Añadir Elemento
                              </button>
                            </div>
                            {carrollItemsList.map((it, idx) => (
                              <div key={idx} className="flex gap-2 items-center">
                                <input
                                  type="text"
                                  value={it.label}
                                  onChange={(e) => {
                                    const copy = [...carrollItemsList];
                                    copy[idx].label = e.target.value;
                                    setCarrollItemsList(copy);
                                  }}
                                  placeholder="Elemento (ej. 12 o 3/4)"
                                  className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white font-bold"
                                />
                                <select
                                  value={it.targetCell}
                                  onChange={(e) => {
                                    const copy = [...carrollItemsList];
                                    copy[idx].targetCell = e.target.value as any;
                                    setCarrollItemsList(copy);
                                  }}
                                  className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-bold text-amber-300"
                                >
                                  <option value="r0c0">Fila 1 · Col 1</option>
                                  <option value="r0c1">Fila 1 · Col 2</option>
                                  <option value="r1c0">Fila 2 · Col 1</option>
                                  <option value="r1c1">Fila 2 · Col 2</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCarrollItemsList(carrollItemsList.filter((_, i) => i !== idx))
                                  }
                                  className="text-rose-400 px-2 text-xs font-bold cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 rounded-2xl font-black text-sm shadow-xl transition flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>
                          {pick({
                            es: 'Auditando y aplicando en consola...',
                            eu: 'Ikuskatzen eta kontsolan aplikatzen...',
                            ca: 'Auditant i aplicant en consola...',
                            gl: 'Auditando e aplicando na consola...',
                          })}
                        </span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>
                          {tipoAccion === 'crear'
                            ? pick({
                                es: 'Enviar Nueva Actividad',
                                eu: 'Bidali Jarduera Berria',
                                ca: 'Envia Nova Activitat',
                                gl: 'Enviar Nova Actividade',
                              })
                            : tipoAccion === 'editar'
                            ? pick({
                                es: 'Guardar Modificación',
                                eu: 'Gorde Aldaketa',
                                ca: 'Desa Modificació',
                                gl: 'Gardar Modificación',
                              })
                            : pick({
                                es: 'Enviar Solicitud de Baja',
                                eu: 'Bidali Baja Eskaera',
                                ca: 'Envia Sol·licitud de Baixa',
                                gl: 'Enviar Solicitude de Baixa',
                              })}
                        </span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* VISTA 2: HISTORIAL Y BANDEJA DE PROPUESTAS                                */}
          {/* ========================================================================= */}
          {subTab === 'mis_propuestas' && (
            <div className="bg-slate-950/95 rounded-3xl p-6 border-2 border-slate-800 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-black text-white font-['Fredoka']">
                    {pick({
                      es: 'Historial de Propuestas Curriculares',
                      eu: 'Curriculum Proposamenen Historia',
                      ca: 'Historial de Propostes Curriculars',
                      gl: 'Historial de Propostas Curriculares',
                    })}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {pick({
                      es: 'Las propuestas aprobadas por IA o Admin ya están activas en los módulos de juego.',
                      eu: 'IAk edo Adminak onartutako proposamenak jada aktibo daude joko-moduluetan.',
                      ca: 'Les propostes aprovades per IA o Admin ja estan actives als mòduls de joc.',
                      gl: 'As propostas aprobadas por IA ou Admin xa están activas nos módulos de xogo.',
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchProposals}
                  className="p-2.5 bg-slate-900 border border-slate-700 text-slate-200 rounded-xl hover:bg-slate-800 transition cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {proposals.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
                  <p className="text-slate-400 font-bold text-sm">
                    {pick({
                      es: 'No hay propuestas registradas todavía.',
                      eu: 'Oraindik ez dago erregistratutako proposamenik.',
                      ca: 'Encara no hi ha propostes registrades.',
                      gl: 'Aínda non hai propostas rexistradas.',
                    })}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {proposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-black uppercase text-amber-300">{prop.modulo}</span>
                          <span className="text-slate-500">·</span>
                          <span className="font-bold text-slate-200">{formatCursoLabel(prop.curso, locale)}</span>
                          <span className="text-slate-500">·</span>
                          <span className="font-bold uppercase text-indigo-300">{prop.tipoAccion}</span>
                          {prop.grupoCategoria && (
                            <>
                              <span className="text-slate-500">·</span>
                              <span className="text-slate-300">{prop.grupoCategoria}</span>
                            </>
                          )}
                        </div>
                        <div>{getStatusChip(prop.estado)}</div>
                      </div>

                      <h3 className="text-base font-black text-white">{prop.tituloActividad}</h3>
                      <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                        <strong className="text-slate-100">
                          {pick({ es: 'Justificación:', eu: 'Justifikazioa:', ca: 'Justificació:', gl: 'Xustificación:' })}
                        </strong>{' '}
                        {prop.descripcionDetallada}
                      </p>

                      {prop.analisisIa && (
                        <div className="bg-indigo-950/60 p-3.5 rounded-xl border border-indigo-500/30 space-y-1">
                          <div className="flex items-center justify-between text-xs font-bold text-indigo-200">
                            <span className="flex items-center gap-1.5">
                              <Cpu className="w-4 h-4 text-indigo-400" />{' '}
                              {pick({ es: 'Auditoría', eu: 'Ikuskaritza', ca: 'Auditoria', gl: 'Auditoría' })}
                            </span>
                            <span className="tabular-nums">
                              {pick({ es: 'Coherencia:', eu: 'Koherentzia:', ca: 'Coherència:', gl: 'Coherencia:' })}{' '}
                              {prop.analisisIa.coherenciaPedagogica}%
                            </span>
                          </div>
                          <p className="text-xs text-indigo-100 leading-relaxed">
                            {prop.analisisIa.razonamiento}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                        <span>
                          {pick({ es: 'Autor:', eu: 'Egilea:', ca: 'Autor:', gl: 'Autor:' })}{' '}
                          <strong className="text-slate-200">{prop.docenteNombre}</strong> ·{' '}
                          <span className="tabular-nums">{prop.fechaCreacion}</span>
                        </span>
                        {isSuperAdmin &&
                          (prop.estado === 'pendiente_revision' || prop.estado === 'pendiente_ia') && (
                            <button
                              type="button"
                              onClick={() => setPropuestaSeleccionadaParaRevisar(prop)}
                              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <GitCompare className="w-3.5 h-3.5" />
                              <span>
                                {pick({
                                  es: 'Supervisar / Comparativa',
                                  eu: 'Ikuskatu / Konparazioa',
                                  ca: 'Supervisar / Comparativa',
                                  gl: 'Supervisar / Comparativa',
                                })}
                              </span>
                            </button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* VISTA 3: PANEL DE SUPERVISIÓN ADMIN CON COMPARATIVA ANTES / DESPUÉS       */}
          {/* ========================================================================= */}
          {subTab === 'supervision' && isSuperAdmin && (
            <div className="bg-slate-950/95 rounded-3xl p-6 border-2 border-slate-800 shadow-2xl space-y-5">
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-black text-white font-['Fredoka'] flex items-center gap-2">
                  <span>🛡️</span>
                  <span>
                    {pick({
                      es: 'Supervisión Admin y Comparativa (Antes / Después)',
                      eu: 'Admin Ikuskapena eta Konparazioa (Lehen / Ondoren)',
                      ca: 'Supervisió Admin i Comparativa (Abans / Després)',
                      gl: 'Supervisión Admin e Comparativa (Antes / Despois)',
                    })}
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  {pick({
                    es: 'Revisa cambios pendientes con la comparativa visual exacta, informe y aplica o rechaza.',
                    eu: 'Berrikusi zain dauden aldaketak ikusizko konparazio zehatzarekin, eta aplikatu edo baztertu.',
                    ca: 'Revisa canvis pendents amb la comparativa visual exacta i aplica o rebutja.',
                    gl: 'Revisa cambios pendentes coa comparativa visual exacta e aplica ou rexeita.',
                  })}
                </p>
              </div>

              {pendientesSupervision.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <CheckSquare className="w-12 h-12 text-emerald-400 mx-auto" />
                  <p className="text-slate-200 font-bold text-sm">
                    {pick({
                      es: 'No hay propuestas pendientes de revisión.',
                      eu: 'Ez dago berrikusteko zain dagoen proposamenik.',
                      ca: 'No hi ha propostes pendents de revisió.',
                      gl: 'Non hai propostas pendentes de revisión.',
                    })}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendientesSupervision.map((prop) => (
                    <div
                      key={prop.id}
                      className="p-5 bg-slate-900 border border-amber-500/30 rounded-2xl space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-black uppercase text-amber-300">
                            {prop.modulo} · {prop.tipoAccion}
                          </span>
                          <span className="text-slate-500">·</span>
                          <span className="font-bold text-slate-200">{formatCursoLabel(prop.curso, locale)}</span>
                          {prop.grupoCategoria && (
                            <>
                              <span className="text-slate-500">·</span>
                              <span className="text-indigo-300">{prop.grupoCategoria}</span>
                            </>
                          )}
                        </div>
                        {getStatusChip(prop.estado)}
                      </div>

                      <h3 className="text-base font-black text-white">{prop.tituloActividad}</h3>
                      <p className="text-xs text-slate-300">
                        <strong className="text-white">
                          {pick({ es: 'Docente', eu: 'Irakaslea', ca: 'Docent', gl: 'Docente' })} ({prop.docenteNombre}):
                        </strong>{' '}
                        {prop.descripcionDetallada}
                      </p>

                      {renderDiffResumen(prop)}

                      {prop.analisisIa && (
                        <div className="bg-indigo-950/60 p-3.5 rounded-xl border border-indigo-500/30 space-y-1">
                          <span className="text-xs font-bold text-indigo-200 block">
                            {pick({
                              es: 'Informe de Auditoría',
                              eu: 'Ikuskaritza Txostena',
                              ca: "Informe d'Auditoria",
                              gl: 'Informe de Auditoría',
                            })}{' '}
                            ({pick({ es: 'Coherencia:', eu: 'Koherentzia:', ca: 'Coherència:', gl: 'Coherencia:' })}{' '}
                            {prop.analisisIa.coherenciaPedagogica}%)
                          </span>
                          <p className="text-xs text-indigo-100 leading-relaxed">
                            {prop.analisisIa.razonamiento}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleReviewProposal(
                              prop.id,
                              'rechazada',
                              'Rechazado por administración tras revisión.'
                            )
                          }
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap"
                        >
                          ✕ {pick({ es: 'Rechazar', eu: 'Baztertu', ca: 'Rebutja', gl: 'Rexeitar' })}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleReviewProposal(
                              prop.id,
                              'aprobada',
                              'Aprobado por administración tras revisión.'
                            )
                          }
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black transition cursor-pointer whitespace-nowrap"
                        >
                          ✓{' '}
                          {pick({
                            es: 'Aprobar y Aplicar en Consola',
                            eu: 'Onartu eta Kontsolan Aplikatu',
                            ca: 'Aprova i Aplica en Consola',
                            gl: 'Aprobar e Aplicar na Consola',
                          })}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODAL DE SUPERVISIÓN INDIVIDUAL */}
      {propuestaSeleccionadaParaRevisar && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-indigo-500/40 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white font-['Fredoka']">
                {pick({ es: 'Supervisión:', eu: 'Ikuskapena:', ca: 'Supervisió:', gl: 'Supervisión:' })}{' '}
                {propuestaSeleccionadaParaRevisar.tituloActividad}
              </h3>
              <button
                type="button"
                onClick={() => setPropuestaSeleccionadaParaRevisar(null)}
                className="text-slate-400 hover:text-white font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <p>
                <strong className="text-white">
                  {pick({ es: 'Autor:', eu: 'Egilea:', ca: 'Autor:', gl: 'Autor:' })}
                </strong>{' '}
                {propuestaSeleccionadaParaRevisar.docenteNombre}
              </p>
              <p>
                <strong className="text-white">
                  {pick({ es: 'Justificación:', eu: 'Justifikazioa:', ca: 'Justificació:', gl: 'Xustificación:' })}
                </strong>{' '}
                {propuestaSeleccionadaParaRevisar.descripcionDetallada}
              </p>
              {renderDiffResumen(propuestaSeleccionadaParaRevisar)}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() =>
                  handleReviewProposal(propuestaSeleccionadaParaRevisar.id, 'rechazada', 'Rechazado')
                }
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-black text-xs cursor-pointer whitespace-nowrap"
              >
                {pick({ es: 'Rechazar', eu: 'Baztertu', ca: 'Rebutja', gl: 'Rexeitar' })}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleReviewProposal(propuestaSeleccionadaParaRevisar.id, 'aprobada', 'Aprobado')
                }
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-black text-xs cursor-pointer whitespace-nowrap"
              >
                {pick({
                  es: 'Aprobar y Aplicar',
                  eu: 'Onartu eta Aplikatu',
                  ca: 'Aprova i Aplica',
                  gl: 'Aprobar e Aplicar',
                })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
