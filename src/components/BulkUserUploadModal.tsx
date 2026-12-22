import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertTriangle,
  Users,
  GraduationCap,
  School,
  Building,
  Sparkles,
  Check,
  FileText,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { Usuario, RolUsuario, Colegio, Aula } from '../types/assessment';
import { getOculuxAuthHeaders } from '../utils/authHeaders';

export type RolSubible = 'alumno' | 'profesor' | 'coordinador_etapa' | 'responsable_institucion';

interface BulkUserUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: Usuario;
  cursoActual?: string;
  colegios?: Colegio[];
  aulas?: Aula[];
  onImportSuccess?: (importedUsers: Usuario[], targetRole: RolSubible) => void;
}

interface ParsedUserRow {
  index: number;
  nombre: string;
  apellidos: string;
  email: string;
  curso?: string;
  grupo?: string;
  aulaId?: string;
  colegioId?: string;
  especialidad?: string;
  etapa?: string;
  cargo?: string;
  observaciones?: string;
  esValido: boolean;
  errores: string[];
}

// Plantillas oficiales predefinidas con codificación UTF-8
export const PLANTILLAS_CSV: Record<
  RolSubible,
  {
    titulo: string;
    subtitulo: string;
    rolRequeridoParaSubir: string[];
    nombreArchivo: string;
    columnas: string[];
    descripcionColumnas: { columna: string; requerida: boolean; detalle: string }[];
    contenidoCsvEjemplo: string;
  }
> = {
  alumno: {
    titulo: 'Alumnos / Estudiantes',
    subtitulo: 'Para maestros, tutores, coordinadores y administradores',
    rolRequeridoParaSubir: ['profesor', 'coordinador_etapa', 'responsable_institucion', 'super_admin', 'superadmin'],
    nombreArchivo: 'plantilla_alumnos_oculux.csv',
    columnas: ['nombre', 'apellidos', 'email', 'curso', 'grupo', 'observaciones_o_dua'],
    descripcionColumnas: [
      { columna: 'nombre', requerida: true, detalle: 'Nombre de pila del estudiante' },
      { columna: 'apellidos', requerida: false, detalle: 'Apellidos del alumno' },
      { columna: 'email', requerida: true, detalle: 'Correo educativo obligatorio para acceso con cuenta Google o Microsoft' },
      { columna: 'curso', requerida: false, detalle: 'Ej: 1º Primaria, 2º Primaria, 3º Primaria...' },
      { columna: 'grupo', requerida: false, detalle: 'Letra o grupo de clase (ej: A, B, C)' },
      { columna: 'observaciones_o_dua', requerida: false, detalle: 'Notas de atención a la diversidad o lectura' },
    ],
    contenidoCsvEjemplo: `nombre,apellidos,email,curso,grupo,observaciones_o_dua
Lucía,Gómez Navarro,lucia.gomez@alumno.colegio.es,2º Primaria,2ºA,Lectura autónoma fluida
Mateo,Fernández Silva,mateo.fernandez@alumno.colegio.es,2º Primaria,2ºA,Apoyo en consonantes trabadas (DUA)
Carla,Sánchez Ruiz,carla.sanchez@alumno.colegio.es,2º Primaria,2ºA,Gran comprensión oral
Hugo,Romero Prieto,hugo.romero@alumno.colegio.es,2º Primaria,2ºA,Refuerzo en velocidad lectora
Valeria,Díaz Morales,valeria.diaz@alumno.colegio.es,2º Primaria,2ºA,Excelente entonación y prosodia
Leo,Ibáñez Torres,leo.ibanez@alumno.colegio.es,2º Primaria,2ºA,Taquitoscopio adaptado Nivel 2
Martina,García Ramos,martina.garcia@alumno.colegio.es,2º Primaria,2ºA,Lectura expresiva destacada`,
  },
  profesor: {
    titulo: 'Profesores y Docentes',
    subtitulo: 'Para coordinadores de etapa, directores y administradores',
    rolRequeridoParaSubir: ['coordinador_etapa', 'responsable_institucion', 'super_admin', 'superadmin'],
    nombreArchivo: 'plantilla_profesores_oculux.csv',
    columnas: ['nombre', 'apellidos', 'email', 'especialidad', 'aula_asignada', 'colegio_id'],
    descripcionColumnas: [
      { columna: 'nombre', requerida: true, detalle: 'Nombre del docente' },
      { columna: 'apellidos', requerida: true, detalle: 'Apellidos del docente' },
      { columna: 'email', requerida: true, detalle: 'Correo institucional o corporativo' },
      { columna: 'especialidad', requerida: false, detalle: 'Ej: Primaria y Lectura, Pedagogía Terapéutica, AL' },
      { columna: 'aula_asignada', requerida: false, detalle: 'Identificador del aula o clase asignada (ej: aula_1)' },
      { columna: 'colegio_id', requerida: false, detalle: 'Identificador del centro educativo (ej: col_1)' },
    ],
    contenidoCsvEjemplo: `nombre,apellidos,email,especialidad,aula_asignada,colegio_id
Carmen,Ruiz Blanco,carmen.ruiz@colegio.es,Tutoría y Lengua Primaria,aula_1,col_1
Alberto,Sánchez Vega,alberto.sanchez@colegio.es,Pedagogía Terapéutica y Lectura,aula_2,col_1
Elena,Pérez Ramos,elena.perez@colegio.es,Audición y Lenguaje (AL),aula_3,col_1
Marcos,García Torres,marcos.garcia@colegio.es,Educación Primaria,aula_1,col_1`,
  },
  coordinador_etapa: {
    titulo: 'Coordinadores de Etapa',
    subtitulo: 'Para responsables de centro, directores y super administradores',
    rolRequeridoParaSubir: ['responsable_institucion', 'super_admin', 'superadmin'],
    nombreArchivo: 'plantilla_coordinadores_oculux.csv',
    columnas: ['nombre', 'apellidos', 'email', 'etapa', 'colegio_id'],
    descripcionColumnas: [
      { columna: 'nombre', requerida: true, detalle: 'Nombre del coordinador/a' },
      { columna: 'apellidos', requerida: true, detalle: 'Apellidos' },
      { columna: 'email', requerida: true, detalle: 'Correo oficial de jefatura/coordinación' },
      { columna: 'etapa', requerida: false, detalle: 'Ej: Educación Primaria, Primer Ciclo, etc.' },
      { columna: 'colegio_id', requerida: false, detalle: 'Código o ID del colegio asignado' },
    ],
    contenidoCsvEjemplo: `nombre,apellidos,email,etapa,colegio_id
Marta,Beltrán Castro,m.beltran@colegio.es,Educación Primaria,col_1
Javier,Ortega Marín,j.ortega@colegio.es,Educación Infantil y Primaria,col_1`,
  },
  responsable_institucion: {
    titulo: 'Responsables de Centro / Directores',
    subtitulo: 'Para super administradores de la red educativa',
    rolRequeridoParaSubir: ['super_admin', 'superadmin'],
    nombreArchivo: 'plantilla_responsables_centro_oculux.csv',
    columnas: ['nombre', 'apellidos', 'email', 'cargo', 'colegio_id'],
    descripcionColumnas: [
      { columna: 'nombre', requerida: true, detalle: 'Nombre del directivo' },
      { columna: 'apellidos', requerida: true, detalle: 'Apellidos' },
      { columna: 'email', requerida: true, detalle: 'Correo institucional oficial' },
      { columna: 'cargo', requerida: false, detalle: 'Ej: Dirección, Jefatura de Estudios, Secretaría' },
      { columna: 'colegio_id', requerida: false, detalle: 'Identificador del centro educativo' },
    ],
    contenidoCsvEjemplo: `nombre,apellidos,email,cargo,colegio_id
Fernando,Mendoza Soto,fernando.mendoza@rededucativa.es,Director General,col_1
Beatriz,Solís Ramos,beatriz.solis@rededucativa.es,Jefa de Estudios,col_1`,
  },
};

export const BulkUserUploadModal: React.FC<BulkUserUploadModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  cursoActual = '2º Primaria',
  colegios = [],
  aulas = [],
  onImportSuccess,
}) => {
  // Determinar roles que el usuario actual tiene permiso de subir
  const rolesPermitidos: RolSubible[] = (
    Object.keys(PLANTILLAS_CSV) as RolSubible[]
  ).filter((rolKey) => {
    const config = PLANTILLAS_CSV[rolKey];
    return config.rolRequeridoParaSubir.includes(currentUser.rol);
  });

  const [targetRole, setTargetRole] = useState<RolSubible>(
    rolesPermitidos[0] || 'alumno'
  );

  const [textoCsv, setTextoCsv] = useState<string>('');
  const [nombreArchivoCargado, setNombreArchivoCargado] = useState<string>('');
  const [filasParseadas, setFilasParseadas] = useState<ParsedUserRow[]>([]);
  const [cursoPredeterminado, setCursoPredeterminado] = useState<string>(cursoActual);
  const [aulaPredeterminada, setAulaPredeterminada] = useState<string>(
    aulas[0]?.id || ''
  );
  const [colegioPredeterminado, setColegioPredeterminado] = useState<string>(
    currentUser.colegioId || colegios[0]?.id || 'col_1'
  );
  const [sincronizarCuaderno, setSincronizarCuaderno] = useState<boolean>(true);

  // Estados de proceso
  const [procesando, setProcesando] = useState<boolean>(false);
  const [resultadoExitoso, setResultadoExitoso] = useState<{
    count: number;
    targetRole: RolSubible;
  } | null>(null);
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (aulas.length === 0) {
      if (aulaPredeterminada !== '') setAulaPredeterminada('');
    } else if (!aulas.some((a) => a.id === aulaPredeterminada)) {
      setAulaPredeterminada(aulas[0].id);
    }
  }, [aulas, aulaPredeterminada]);

  React.useEffect(() => {
    if (colegios.length === 0) {
      setColegioPredeterminado(currentUser.colegioId || '');
    } else if (!colegios.some((c) => c.id === colegioPredeterminado)) {
      const preferred =
        (currentUser.colegioId && colegios.find((c) => c.id === currentUser.colegioId)?.id) ||
        colegios[0].id;
      setColegioPredeterminado(preferred);
    }
  }, [colegios, colegioPredeterminado, currentUser.colegioId]);

  const isProfesorSinAulas = currentUser.rol === 'profesor' && aulas.length === 0;

  if (!isOpen) return null;

  // Descarga de la plantilla seleccionada
  const handleDescargarPlantilla = (rol: RolSubible) => {
    const plantilla = PLANTILLAS_CSV[rol];
    // Añadimos el Byte Order Mark (BOM) UTF-8 para compatibilidad absoluta con Microsoft Excel en español
    const blob = new Blob(['\uFEFF' + plantilla.contenidoCsvEjemplo], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', plantilla.nombreArchivo);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Parser robusto de CSV / TSV
  const parsearTextoCsv = (contenido: string, rol: RolSubible): ParsedUserRow[] => {
    if (!contenido.trim()) return [];

    const lineas = contenido
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lineas.length === 0) return [];

    // Detección automática del separador: coma, punto y coma o tabulación
    const primeraLinea = lineas[0];
    let separador = ',';
    if (primeraLinea.includes(';') && !primeraLinea.includes('\t')) {
      separador = ';';
    } else if (primeraLinea.includes('\t')) {
      separador = '\t';
    }

    // Función auxiliar para separar campos considerando comillas
    const dividirCampos = (linea: string): string[] => {
      const resultado: string[] = [];
      let campoActual = '';
      let enComillas = false;

      for (let i = 0; i < linea.length; i++) {
        const char = linea[i];
        if (char === '"') {
          enComillas = !enComillas;
        } else if (char === separador && !enComillas) {
          resultado.push(campoActual.trim().replace(/^"|"$/g, ''));
          campoActual = '';
        } else {
          campoActual += char;
        }
      }
      resultado.push(campoActual.trim().replace(/^"|"$/g, ''));
      return resultado;
    };

    // Identificar cabeceras
    const primeraFilaCampos = dividirCampos(primeraLinea).map((h) =>
      h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
    );

    const esCabecera =
      primeraFilaCampos.includes('nombre') ||
      primeraFilaCampos.includes('apellidos') ||
      primeraFilaCampos.includes('email');

    const filasDatos = esCabecera ? lineas.slice(1) : lineas;
    const mapaIndices: Record<string, number> = {};

    if (esCabecera) {
      primeraFilaCampos.forEach((col, idx) => {
        if (col.includes('nombre') && !col.includes('colegio')) mapaIndices['nombre'] = idx;
        else if (col.includes('apellido')) mapaIndices['apellidos'] = idx;
        else if (col.includes('mail') || col.includes('correo')) mapaIndices['email'] = idx;
        else if (col.includes('curso')) mapaIndices['curso'] = idx;
        else if (col.includes('grupo') || col.includes('letra') || col.includes('clase')) mapaIndices['grupo'] = idx;
        else if (col.includes('aula')) mapaIndices['aulaId'] = idx;
        else if (col.includes('colegio') || col.includes('centro')) mapaIndices['colegioId'] = idx;
        else if (col.includes('especialidad')) mapaIndices['especialidad'] = idx;
        else if (col.includes('etapa')) mapaIndices['etapa'] = idx;
        else if (col.includes('cargo')) mapaIndices['cargo'] = idx;
        else if (col.includes('observacion') || col.includes('dua')) mapaIndices['observaciones'] = idx;
      });
    }

    const resultado: ParsedUserRow[] = [];

    filasDatos.forEach((linea, index) => {
      const campos = dividirCampos(linea);
      if (campos.length === 0 || campos.every((c) => !c)) return;

      let nombre = '';
      let apellidos = '';
      let email = '';
      let curso = cursoPredeterminado;
      let grupo = '';
      let aulaId = aulaPredeterminada;
      let colegioId = colegioPredeterminado;
      let especialidad = '';
      let etapa = 'Educación Primaria';
      let cargo = '';
      let observaciones = '';

      if (esCabecera) {
        nombre = mapaIndices['nombre'] !== undefined ? campos[mapaIndices['nombre']] || '' : campos[0] || '';
        apellidos = mapaIndices['apellidos'] !== undefined ? campos[mapaIndices['apellidos']] || '' : campos[1] || '';
        email = mapaIndices['email'] !== undefined ? campos[mapaIndices['email']] || '' : '';
        if (mapaIndices['curso'] !== undefined && campos[mapaIndices['curso']]) curso = campos[mapaIndices['curso']];
        if (mapaIndices['grupo'] !== undefined && campos[mapaIndices['grupo']]) grupo = campos[mapaIndices['grupo']];
        if (mapaIndices['aulaId'] !== undefined && campos[mapaIndices['aulaId']]) aulaId = campos[mapaIndices['aulaId']];
        if (mapaIndices['colegioId'] !== undefined && campos[mapaIndices['colegioId']]) colegioId = campos[mapaIndices['colegioId']];
        if (mapaIndices['especialidad'] !== undefined && campos[mapaIndices['especialidad']]) especialidad = campos[mapaIndices['especialidad']];
        if (mapaIndices['etapa'] !== undefined && campos[mapaIndices['etapa']]) etapa = campos[mapaIndices['etapa']];
        if (mapaIndices['cargo'] !== undefined && campos[mapaIndices['cargo']]) cargo = campos[mapaIndices['cargo']];
        if (mapaIndices['observaciones'] !== undefined && campos[mapaIndices['observaciones']]) observaciones = campos[mapaIndices['observaciones']];
      } else {
        // Formato estándar por orden si no hay cabecera
        nombre = campos[0] || '';
        apellidos = campos[1] || '';
        email = campos[2] || '';
        if (rol === 'alumno') {
          curso = campos[3] || cursoPredeterminado;
          grupo = campos[4] || '';
          observaciones = campos[5] || '';
        } else if (rol === 'profesor') {
          especialidad = campos[3] || '';
          aulaId = campos[4] || aulaPredeterminada;
          colegioId = campos[5] || colegioPredeterminado;
        } else if (rol === 'coordinador_etapa') {
          etapa = campos[3] || 'Educación Primaria';
          colegioId = campos[4] || colegioPredeterminado;
        } else if (rol === 'responsable_institucion') {
          cargo = campos[3] || 'Dirección';
          colegioId = campos[4] || colegioPredeterminado;
        }
      }

      // Limpieza y validación
      nombre = nombre.trim();
      apellidos = apellidos.trim();
      email = email.trim();

      // Autogenerar email amigable si no viene indicado
      if (!email && nombre) {
        const cleanName = nombre.toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanApe = apellidos.toLowerCase().replace(/[^a-z0-9]/g, '');
        const subDominio = rol === 'alumno' ? 'alumno' : 'docente';
        email = `${cleanName}${cleanApe ? '.' + cleanApe : ''}@${subDominio}.oculux.es`;
      }

      const errores: string[] = [];
      if (!nombre) {
        errores.push('El campo Nombre es obligatorio.');
      }
      if (rol !== 'alumno' && !apellidos) {
        errores.push('Los apellidos son requeridos para docentes o coordinadores.');
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errores.push('El formato de correo electrónico no es válido.');
      }

      resultado.push({
        index: index + 1,
        nombre,
        apellidos,
        email,
        curso,
        grupo,
        aulaId,
        colegioId,
        especialidad,
        etapa,
        cargo,
        observaciones,
        esValido: errores.length === 0,
        errores,
      });
    });

    return resultado;
  };

  // Manejar cambio de texto o archivo
  const handleContenidoChange = (texto: string) => {
    setTextoCsv(texto);
    setErrorGlobal(null);
    const parsed = parsearTextoCsv(texto, targetRole);
    setFilasParseadas(parsed);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setNombreArchivoCargado(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      handleContenidoChange(text || '');
    };
    reader.readAsText(file, 'UTF-8');
  };

  // Cargar ejemplo predeterminado en el textarea
  const handleCargarEjemplo = () => {
    const plantilla = PLANTILLAS_CSV[targetRole];
    handleContenidoChange(plantilla.contenidoCsvEjemplo);
    setNombreArchivoCargado('ejemplo_' + plantilla.nombreArchivo);
  };

  // Confirmar e importar masivamente
  const handleConfirmarImportacion = async () => {
    const filasValidas = filasParseadas.filter((f) => f.esValido);
    if (filasValidas.length === 0) {
      setErrorGlobal('No hay filas válidas para importar. Por favor revisa el contenido.');
      return;
    }

    setProcesando(true);
    setErrorGlobal(null);

    try {
      const allowedAulaIds = new Set(aulas.map((a) => a.id));
      const allowedColegioIds = new Set(colegios.map((c) => c.id));
      const defaultCoordColId = currentUser.colegioId || colegios[0]?.id || colegioPredeterminado;
      const payloadUsers: Partial<Usuario>[] = filasValidas.map((fila) => {
        const resolvedAulaId =
          currentUser.rol === 'profesor'
            ? (fila.aulaId && allowedAulaIds.has(fila.aulaId) ? fila.aulaId : aulaPredeterminada)
            : currentUser.rol === 'coordinador_etapa'
            ? (fila.aulaId && allowedAulaIds.has(fila.aulaId)
                ? fila.aulaId
                : targetRole === 'alumno'
                ? aulaPredeterminada
                : undefined)
            : fila.aulaId || (targetRole === 'alumno' ? aulaPredeterminada : undefined);
        const resolvedColegioId =
          currentUser.rol === 'profesor'
            ? currentUser.colegioId || colegioPredeterminado
            : currentUser.rol === 'coordinador_etapa'
            ? (fila.colegioId && allowedColegioIds.has(fila.colegioId)
                ? fila.colegioId
                : defaultCoordColId)
            : fila.colegioId || colegioPredeterminado;
        return {
          nombre: fila.nombre,
          apellidos: fila.apellidos,
          email: fila.email,
          rol: targetRole as RolUsuario,
          curso: targetRole === 'alumno' ? fila.curso || cursoPredeterminado : undefined,
          colegioId: resolvedColegioId,
          aulaId: resolvedAulaId,
          activo: true,
          cursoMisionesAsignado: targetRole === 'alumno' ? fila.curso || cursoPredeterminado : undefined,
        };
      });

      // Llamada al endpoint backend /api/users/bulk
      const response = await fetch('/api/users/bulk', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ users: payloadUsers }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'Error en el servidor al importar usuarios.');
      }

      const resData = await response.json();
      const creados: Usuario[] = resData.users || [];

      // Sincronizar con el cuaderno si es alumno y la opción está activa
      if (targetRole === 'alumno' && sincronizarCuaderno) {
        try {
          const alumnosGuardadosRaw = localStorage.getItem('oculux_alumnos');
          const actuales = alumnosGuardadosRaw ? JSON.parse(alumnosGuardadosRaw) : [];
          
          const nuevosParaCuaderno = filasValidas.map((fila, idx) => ({
            id: creados[idx]?.id || `alum_csv_${Date.now()}_${idx}`,
            nombre: `${fila.nombre} ${fila.apellidos}`.trim(),
            calificaciones: {
              lengua_ce3: [null, null, null],
              lengua_ce2: [null, null, null],
            },
          }));

          const combinados = [...actuales, ...nuevosParaCuaderno];
          localStorage.setItem('oculux_alumnos', JSON.stringify(combinados));
        } catch (e) {
          console.warn('Error sincronizando con el cuaderno:', e);
        }
      }

      setResultadoExitoso({
        count: creados.length,
        targetRole,
      });

      if (onImportSuccess) {
        onImportSuccess(creados, targetRole);
      }
    } catch (err: any) {
      console.error('Error importando usuarios:', err);
      setErrorGlobal(err.message || 'Ocurrió un error inesperado al procesar la subida.');
    } finally {
      setProcesando(false);
    }
  };

  const filasValidasCount = filasParseadas.filter((f) => f.esValido).length;
  const filasConErrorCount = filasParseadas.length - filasValidasCount;
  const plantillaActiva = PLANTILLAS_CSV[targetRole];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/70 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white text-slate-900 rounded-3xl w-full max-w-4xl border border-slate-200 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* CABECERA */}
        <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 p-5 sm:p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner">
              <FileSpreadsheet className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-emerald-100 text-[11px] font-black uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Gestión Masiva Oculux</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black font-['Fredoka'] tracking-tight">
                Subida Masiva de Usuarios mediante CSV / Excel
              </h2>
              <p className="text-white/80 text-xs sm:text-sm mt-0.5">
                Importa en segundos listas completas con plantillas oficiales adaptadas a cada rol.
              </p>
            </div>
          </div>
        </div>

        {/* CONTENIDO PRINCIPAL */}
        <div className="p-4 sm:p-6 min-h-0 overflow-y-auto space-y-6 flex-1 text-slate-900">
          {resultadoExitoso ? (
            /* VISTA DE ÉXITO */
            <div className="text-center py-8 px-4 space-y-5 animate-in zoom-in-95 duration-200">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-black font-['Fredoka'] text-slate-900">
                  ¡Subida Masiva Completada con Éxito!
                </h3>
                <p className="text-slate-600 text-sm max-w-md mx-auto">
                  Se han dado de alta <strong className="text-emerald-700">{resultadoExitoso.count}</strong> nuevos{' '}
                  {PLANTILLAS_CSV[resultadoExitoso.targetRole].titulo.toLowerCase()} en el sistema Oculux.
                </p>
                {resultadoExitoso.targetRole === 'alumno' && sincronizarCuaderno && (
                  <p className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 py-1.5 px-3 rounded-xl max-w-sm mx-auto mt-2">
                    ✓ Sincronizados automáticamente con el Cuaderno de Calificación de clase.
                  </p>
                )}
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setResultadoExitoso(null);
                    setTextoCsv('');
                    setFilasParseadas([]);
                    setNombreArchivoCargado('');
                  }}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Subir Más Usuarios</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition-all shadow-md shadow-emerald-950/20 cursor-pointer"
                >
                  Continuar en la Aplicación
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* PASO 1: SELECCIÓN DEL ROL A SUBIR */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center">
                      1
                    </span>
                    <span>¿Qué tipo de usuarios deseas subir masivamente?</span>
                  </label>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Tu rol actual:{' '}
                    <strong className="text-emerald-700 capitalize">
                      {currentUser.rol.replace('_', ' ')}
                    </strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {(Object.keys(PLANTILLAS_CSV) as RolSubible[]).map((rolKey) => {
                    const item = PLANTILLAS_CSV[rolKey];
                    const tienePermiso = item.rolRequeridoParaSubir.includes(currentUser.rol);
                    const estaSeleccionado = targetRole === rolKey;

                    return (
                      <button
                        key={rolKey}
                        type="button"
                        disabled={!tienePermiso}
                        onClick={() => {
                          if (tienePermiso) {
                            setTargetRole(rolKey);
                            if (textoCsv) {
                              const parsed = parsearTextoCsv(textoCsv, rolKey);
                              setFilasParseadas(parsed);
                            }
                          }
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                          !tienePermiso
                            ? 'opacity-40 bg-slate-50 border-slate-200 cursor-not-allowed'
                            : estaSeleccionado
                            ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/30 shadow-xs cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${
                              estaSeleccionado
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {rolKey === 'alumno' && <Users className="w-4 h-4" />}
                            {rolKey === 'profesor' && <GraduationCap className="w-4 h-4" />}
                            {rolKey === 'coordinador_etapa' && <School className="w-4 h-4" />}
                            {rolKey === 'responsable_institucion' && <Building className="w-4 h-4" />}
                          </div>
                          {estaSeleccionado && (
                            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                              ✓
                            </span>
                          )}
                        </div>

                        <div className="mt-2.5">
                          <h4 className="font-extrabold text-xs text-slate-900 leading-tight">
                            {item.titulo}
                          </h4>
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">
                            {item.subtitulo}
                          </p>
                        </div>

                        {!tienePermiso && (
                          <span className="text-[9px] font-bold text-amber-700 bg-amber-50 rounded-md px-1.5 py-0.5 mt-2 inline-block">
                            Requiere rol superior
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PASO 2: DESCARGAR PLANTILLA Y PREPARAR CSV */}
              <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center">
                        2
                      </span>
                      <span>Descargar Plantilla Oficial para {plantillaActiva.titulo}</span>
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Descarga este archivo CSV pre-formateado con las columnas oficiales listas para rellenar en Excel o Google Sheets.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDescargarPlantilla(targetRole)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-sm shadow-emerald-950/20 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Descargar Plantilla CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCargarEjemplo}
                      className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      title="Rellena el cuadro de abajo con un ejemplo funcional para probar de inmediato"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Cargar Ejemplo</span>
                    </button>
                  </div>
                </div>

                {/* Explicación visual de columnas de la plantilla */}
                <div className="bg-white rounded-xl p-3 border border-slate-200">
                  <div className="text-[11px] font-extrabold text-slate-700 mb-1.5 flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span>Estructura de columnas del CSV ({plantillaActiva.nombreArchivo}):</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-[10px]">
                    {plantillaActiva.descripcionColumnas.map((col) => (
                      <div
                        key={col.columna}
                        className="bg-slate-50 rounded-lg p-2 border border-slate-100 flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <code className="font-mono font-bold text-slate-900 bg-slate-200/60 px-1 py-0.5 rounded text-[10px]">
                            {col.columna}
                          </code>
                          <span
                            className={`text-[8px] font-black uppercase px-1 py-0.2 rounded ${
                              col.requerida
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-200/80 text-slate-600'
                            }`}
                          >
                            {col.requerida ? 'Oblig.' : 'Opc.'}
                          </span>
                        </div>
                        <span className="text-slate-500 leading-tight">{col.detalle}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* PASO 3: SELECCIÓN O COPIADO DE DATOS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center">
                      3
                    </span>
                    <span>Subir archivo CSV o pegar texto directamente</span>
                  </label>

                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".csv,text/csv,text/plain"
                    className="hidden"
                    onChange={handleFileUpload}
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Examinar Archivo (.csv)</span>
                  </button>
                </div>

                {nombreArchivoCargado && (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-medium">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-600" />
                      <span>
                        Archivo cargado: <strong>{nombreArchivoCargado}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setNombreArchivoCargado('');
                        handleContenidoChange('');
                      }}
                      className="text-emerald-700 hover:text-emerald-900 font-bold underline cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                )}

                <div className="relative">
                  <textarea
                    rows={5}
                    value={textoCsv}
                    onChange={(e) => handleContenidoChange(e.target.value)}
                    placeholder={`Pega aquí el contenido de tu hoja de cálculo o archivo CSV...\nEjemplo:\nnombre,apellidos,email,curso,grupo\nLucía,Gómez Navarro,lucia.gomez@alumno.colegio.es,2º Primaria,2ºA`}
                    className="w-full font-mono text-xs p-3.5 border border-slate-300 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden bg-white text-slate-900 placeholder:text-slate-400"
                  />
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
                    <span>
                      Soporta separadores por coma (,), punto y coma (;) o tabulaciones de Excel (Ctrl+C / Ctrl+V).
                    </span>
                    <span>{filasParseadas.length} filas detectadas</span>
                  </div>
                </div>
              </div>

              {/* OPCIONES PREDETERMINADAS SI FALTAN CAMPOS */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {targetRole === 'alumno' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Curso predeterminado:
                    </label>
                    <select
                      value={cursoPredeterminado}
                      onChange={(e) => {
                        setCursoPredeterminado(e.target.value);
                        if (textoCsv) setFilasParseadas(parsearTextoCsv(textoCsv, targetRole));
                      }}
                      className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="1º Primaria">1º Primaria</option>
                      <option value="2º Primaria">2º Primaria</option>
                      <option value="3º Primaria">3º Primaria</option>
                      <option value="4º Primaria">4º Primaria</option>
                      <option value="5º Primaria">5º Primaria</option>
                      <option value="6º Primaria">6º Primaria</option>
                    </select>
                  </div>
                )}

                {isProfesorSinAulas && targetRole === 'alumno' ? (
                  <div className="sm:col-span-2 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-3 py-2 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>No tienes ninguna clase asignada todavía. Solicita a coordinación que te asigne un aula para poder importar alumnos.</span>
                  </div>
                ) : (targetRole === 'alumno' || targetRole === 'profesor') && aulas.length > 0 && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Aula / Clase por defecto:
                    </label>
                    <select
                      value={aulaPredeterminada}
                      onChange={(e) => {
                        setAulaPredeterminada(e.target.value);
                        if (textoCsv) setFilasParseadas(parsearTextoCsv(textoCsv, targetRole));
                      }}
                      className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-medium"
                    >
                      {aulas.map((aula) => (
                        <option key={aula.id} value={aula.id}>
                          {aula.nombre} ({aula.curso})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {targetRole === 'alumno' && (
                  <div className="sm:col-span-3 pt-1 border-t border-slate-200 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="sincro-cuaderno"
                      checked={sincronizarCuaderno}
                      onChange={(e) => setSincronizarCuaderno(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <label
                      htmlFor="sincro-cuaderno"
                      className="text-xs text-slate-700 font-semibold cursor-pointer"
                    >
                      Añadir automáticamente al <strong>Cuaderno de Calificación de clase actual</strong> para empezar a evaluar de inmediato.
                    </label>
                  </div>
                )}
              </div>

              {/* PASO 4: VISTA PREVIA Y VALIDACIÓN */}
              {filasParseadas.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center">
                        4
                      </span>
                      <h4 className="font-black text-xs uppercase tracking-wider text-slate-700">
                        Vista Previa de Importación ({filasParseadas.length} filas)
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="bg-emerald-100 text-emerald-800 font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>{filasValidasCount} Válidas</span>
                      </span>
                      {filasConErrorCount > 0 && (
                        <span className="bg-rose-100 text-rose-800 font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>{filasConErrorCount} Errores</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-2xl max-h-56">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-100 text-slate-700 sticky top-0 font-bold uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3">#</th>
                          <th className="py-2.5 px-3">Estado</th>
                          <th className="py-2.5 px-3">Nombre</th>
                          <th className="py-2.5 px-3">Apellidos</th>
                          <th className="py-2.5 px-3">Email Asignado</th>
                          {targetRole === 'alumno' && <th className="py-2.5 px-3">Curso</th>}
                          {targetRole === 'alumno' && <th className="py-2.5 px-3">Grupo</th>}
                          {targetRole === 'profesor' && <th className="py-2.5 px-3">Especialidad</th>}
                          <th className="py-2.5 px-3">Detalle / Notas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {filasParseadas.map((fila) => (
                          <tr
                            key={fila.index}
                            className={fila.esValido ? 'hover:bg-slate-50' : 'bg-rose-50/60'}
                          >
                            <td className="py-2 px-3 text-slate-400 font-mono text-[10px]">
                              {fila.index}
                            </td>
                            <td className="py-2 px-3">
                              {fila.esValido ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Correcto</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-rose-700 font-bold text-[11px]">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  <span>Error</span>
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 font-bold text-slate-900">
                              {fila.nombre || <em className="text-rose-500 font-normal">Faltante</em>}
                            </td>
                            <td className="py-2 px-3 text-slate-600">{fila.apellidos || '-'}</td>
                            <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                              {fila.email}
                            </td>
                            {targetRole === 'alumno' && (
                              <td className="py-2 px-3 text-slate-700">
                                <span className="bg-slate-200/60 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                  {fila.curso || cursoPredeterminado}
                                </span>
                              </td>
                            )}
                            {targetRole === 'alumno' && (
                              <td className="py-2 px-3 text-slate-700">{fila.grupo || '-'}</td>
                            )}
                            {targetRole === 'profesor' && (
                              <td className="py-2 px-3 text-slate-700">
                                {fila.especialidad || 'Primaria'}
                              </td>
                            )}
                            <td className="py-2 px-3 text-[11px]">
                              {fila.esValido ? (
                                <span className="text-slate-500">
                                  {fila.observaciones || 'Listo para registrar'}
                                </span>
                              ) : (
                                <span className="text-rose-600 font-bold">
                                  {fila.errores.join(' • ')}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* MENSAJE DE ERROR GLOBAL */}
              {errorGlobal && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorGlobal}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* PIE / ACCIONES */}
        {!resultadoExitoso && (
          <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 text-center sm:text-left">
              {filasValidasCount > 0 ? (
                <span>
                  Se registrarán <strong>{filasValidasCount}</strong> usuarios nuevos de tipo{' '}
                  <strong className="text-emerald-700">
                    {plantillaActiva.titulo.toLowerCase()}
                  </strong>
                  .
                </span>
              ) : (
                <span>Selecciona o pega datos para comenzar.</span>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                disabled={filasValidasCount === 0 || procesando || (isProfesorSinAulas && targetRole === 'alumno')}
                onClick={handleConfirmarImportacion}
                className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 shadow-md ${
                  filasValidasCount === 0 || procesando || (isProfesorSinAulas && targetRole === 'alumno')
                    ? 'opacity-40 bg-slate-400 text-white cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-950/20 cursor-pointer active:scale-95'
                }`}
              >
                {procesando ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Importando usuarios...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Importar {filasValidasCount > 0 ? `${filasValidasCount} ` : ''}Usuarios a Oculux</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
