import React, { useState } from 'react';
import {
  X,
  Printer,
  Award,
  Sparkles,
  BookOpen,
  Calendar,
  User,
  CheckCircle2,
  AlertCircle,
  FileText,
  FileSpreadsheet,
  ShieldAlert,
} from 'lucide-react';
import {
  GRADOS_SEMAFORO_CURRICULAR,
  COMPETENCIAS_CLAVE_CURRICULARES,
  AreaCurricular,
} from '../data/lomloeData';
import { GradoSemaforo, AlertaDificultadDocente } from '../types/assessment';
import { SemaforoDot, getSemaforoColorNombre } from './SemaforoDot';

interface AlumnoFila {
  id: string;
  nombre: string;
  calificaciones: Record<string, GradoSemaforo[]>;
}

interface StudentReportCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  alumno: AlumnoFila | null;
  area: AreaCurricular;
  cursoActual: string;
  claseNombre?: string;
  trimestreActual: number;
  ponderaciones: Record<string, number>;
  nombresEvidencias?: string[];
  numEvidenciasPorComp?: Record<string, number>;
  alertas?: AlertaDificultadDocente[];
}

export const StudentReportCardModal: React.FC<StudentReportCardModalProps> = ({
  isOpen,
  onClose,
  alumno,
  area,
  cursoActual,
  claseNombre,
  trimestreActual,
  ponderaciones,
  nombresEvidencias = ['Evidencia 1 (Prueba/Reto)', 'Evidencia 2 (Proyecto/Tarea)', 'Evidencia 3 (Observación/Cuaderno)'],
  numEvidenciasPorComp = {},
  alertas = [],
}) => {
  const [comentarioPersonalizado, setComentarioPersonalizado] = useState<string>('');

  if (!isOpen || !alumno) return null;

  const gradoANumero = (grado: GradoSemaforo): number | null => {
    if (!grado) return null;
    switch (grado) {
      case 'Rojo':
        return 3.5;
      case 'Naranja':
        return 5.5;
      case 'Amarillo':
        return 7.5;
      case 'Verde':
        return 9.5;
      default:
        return null;
    }
  };

  const numeroAGrado = (num: number): GradoSemaforo => {
    if (num < 5) return 'Rojo';
    if (num < 7) return 'Naranja';
    if (num < 9) return 'Amarillo';
    return 'Verde';
  };

  // Calcular medias por competencia
  const evaluacionesDetalle = area.competencias.map((comp) => {
    const rawCalifs = alumno.calificaciones[comp.id] || [];
    const totalSlots = Math.max(3, numEvidenciasPorComp[comp.id] ?? 3, rawCalifs.length);
    const califs = Array.from({ length: totalSlots }, (_, idx) => rawCalifs[idx] ?? null);
    const valores = califs.map(gradoANumero).filter((v): v is number => v !== null);
    const media = valores.length > 0 ? valores.reduce((a, b) => a + b, 0) / valores.length : null;
    const grado = media !== null ? numeroAGrado(media) : null;
    const peso = ponderaciones[comp.id] ?? comp.ponderacionSugerida;

    return {
      comp,
      califs,
      media,
      grado,
      peso,
    };
  });

  // Calcular nota final ponderada
  let sumaPonderada = 0;
  let pesoTotal = 0;
  evaluacionesDetalle.forEach((ev) => {
    if (ev.media !== null && ev.peso > 0) {
      sumaPonderada += ev.media * ev.peso;
      pesoTotal += ev.peso;
    }
  });

  const notaFinal = pesoTotal > 0 ? sumaPonderada / pesoTotal : null;
  const gradoFinal = notaFinal !== null ? numeroAGrado(notaFinal) : null;

  // Generar sugerencia de comentario pedagógico según notas
  const generarComentarioSugerido = () => {
    if (notaFinal === null) {
      return 'El alumno/a se encuentra en fase de evaluación continua durante este trimestre.';
    }
    if (notaFinal >= 9.0) {
      return `¡Excelente trabajo durante este ${trimestreActual}º Trimestre! ${alumno.nombre} muestra una adquisición plena y autónoma de las competencias del área de ${area.nombre}, destacando por su rigor, participación activa y cooperación con sus compañeros.`;
    }
    if (notaFinal >= 7.0) {
      return `Buen progreso a lo largo de este ${trimestreActual}º Trimestre. ${alumno.nombre} ha alcanzado un grado satisfactorio de adquisición en la mayoría de las competencias específicas de ${area.nombre}, mostrando interés continuo y afianzando sus aprendizajes día a día.`;
    }
    if (notaFinal >= 5.0) {
      return `${alumno.nombre} demuestra un grado de adquisición iniciado en ${area.nombre}. Conviene reforzar de forma guiada las competencias que presentan mayor dificultad, fomentando el hábito de trabajo diario y la constancia tanto en el aula como en casa.`;
    }
    return `${alumno.nombre} requiere un plan de apoyo y refuerzo individualizado en el área de ${area.nombre} para superar las dificultades detectadas en este ${trimestreActual}º Trimestre. Se aconseja estrecha coordinación entre la familia y el equipo docente.`;
  };

  const comentarioFinal = comentarioPersonalizado || generarComentarioSugerido();

  // Competencias clave abordadas en el área
  const competenciasClaveSet = new Set<string>();
  area.competencias.forEach((c) => {
    c.descriptores.forEach((d) => {
      const match = d.match(/^[A-Z]+/);
      if (match) competenciasClaveSet.add(match[0]);
    });
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white text-slate-900 w-full max-w-4xl rounded-3xl shadow-2xl flex flex-col my-auto max-h-[96vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:my-0 oculux-print-root">
        {/* BARRA SUPERIOR DE ACCIÓN (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-900 text-white px-4 sm:px-6 py-3.5 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-base font-['Fredoka']">
              Boletín Individual de Evaluación
            </h3>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
              {alumno.nombre}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Boletín / Guardar PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* CONTENIDO DEL BOLETÍN IMPRIMIBLE */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-8 print:p-0 print:overflow-visible text-slate-900 space-y-6">
          {/* CABECERA INSTITUCIONAL */}
          <div className="border-b-2 border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500">
                <span>INFORME DE EVALUACIÓN DE EDUCACIÓN PRIMARIA</span>
                <span>•</span>
                <span>EVALUACIÓN CONTINUA</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-950 font-['Fredoka']">
                Boletín de Competencias Específicas
              </h1>
              <p className="text-xs text-slate-600 font-bold">
                Área: <strong className="text-slate-900">{area.nombre}</strong> • {claseNombre ? `Clase: ${claseNombre} • ` : ''}{cursoActual} • {trimestreActual}º Trimestre
              </p>
            </div>

            {/* Cuadro resumen de la nota final */}
            {notaFinal !== null && (
              <div className="bg-slate-50 border-2 border-slate-800 rounded-2xl p-3 sm:p-4 text-center min-w-[140px] shadow-xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  Calificación Global
                </span>
                <div className="text-3xl font-black text-slate-950 font-['Fredoka'] my-0.5">
                  {notaFinal.toFixed(1)}
                </div>
                <span
                  className={`text-xs font-black px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 border ${
                    gradoFinal === 'Verde'
                      ? 'bg-green-100 text-green-950 border-green-400'
                      : gradoFinal === 'Amarillo'
                      ? 'bg-green-50 text-green-950 border-green-300'
                      : gradoFinal === 'Naranja'
                      ? 'bg-yellow-100 text-yellow-950 border-yellow-400'
                      : 'bg-red-100 text-red-900 border-red-300'
                  }`}
                >
                  <SemaforoDot grado={gradoFinal} size="xs" />
                  <span>
                    {gradoFinal === 'Verde'
                      ? 'Totalmente Adquirida'
                      : gradoFinal === 'Amarillo'
                      ? 'En Proceso'
                      : gradoFinal === 'Naranja'
                      ? 'Iniciado'
                      : 'No Iniciado'}
                  </span>
                </span>
              </div>
            )}
          </div>

          {/* FICHA DEL ALUMNO */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block font-bold uppercase text-[10px]">Alumno / Alumna:</span>
              <strong className="text-slate-900 text-sm font-bold">{alumno.nombre}</strong>
            </div>
            <div>
              <span className="text-slate-400 block font-bold uppercase text-[10px]">Clase y Curso:</span>
              <strong className="text-slate-800">{claseNombre ? `${claseNombre} (${cursoActual})` : `${cursoActual} (Educación Primaria)`}</strong>
            </div>
            <div>
              <span className="text-slate-400 block font-bold uppercase text-[10px]">Periodo Evaluado:</span>
              <strong className="text-slate-800">{trimestreActual}º Trimestre • Año Académico 2025/2026</strong>
            </div>
          </div>

          {/* TABLA DETALLADA DE COMPETENCIAS ESPECÍFICAS Y EVIDENCIAS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Desglose por Competencia Específica</span>
              </h3>
              <span className="text-xs text-slate-500 font-semibold">
                Ponderación Total: 100%
              </span>
            </div>

            <div className="border border-slate-300 rounded-2xl overflow-x-auto shadow-xs print:overflow-visible">
              <table className="w-full min-w-[580px] print:min-w-0 text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 text-[11px]">
                    <th className="p-3 w-16 text-center">Código</th>
                    <th className="p-3">Competencia Específica y Descriptores Clave</th>
                    <th className="p-3 text-center w-28">Evidencias</th>
                    <th className="p-3 text-center w-20">Peso (%)</th>
                    <th className="p-3 text-center w-24">Nivel Logrado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {evaluacionesDetalle.map((item) => (
                    <tr key={item.comp.id} className="hover:bg-slate-50/60">
                      {/* Código */}
                      <td className="p-3 font-black text-center align-top text-slate-900 bg-slate-50/50">
                        {item.comp.codigo}
                      </td>

                      {/* Nombre, descripción y descriptores */}
                      <td className="p-3 align-top space-y-1">
                        <strong className="text-slate-900 font-bold block">
                          {item.comp.nombre}
                        </strong>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
                          {item.comp.descripcion}
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {item.comp.descriptores.map((d, i) => (
                            <span
                              key={i}
                              className="px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded-sm text-[9px] font-bold"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Evidencias */}
                      <td className="p-3 align-top text-center">
                        <div className="flex flex-wrap items-center justify-center gap-1 max-w-[144px] mx-auto">
                          {item.califs.map((g, idx) => (
                            <span
                              key={idx}
                              title={`${nombresEvidencias[idx] || `Evidencia ${idx + 1}`}: ${g ? getSemaforoColorNombre(g) : 'Sin calificar'}`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold border ${
                                g === 'Verde'
                                  ? 'bg-green-700 text-white border-green-800'
                                  : g === 'Amarillo'
                                  ? 'bg-green-300 text-slate-950 border-green-400'
                                  : g === 'Naranja'
                                  ? 'bg-yellow-400 text-slate-950 border-yellow-500'
                                  : g === 'Rojo'
                                  ? 'bg-red-600 text-white border-red-700'
                                  : 'bg-slate-100 text-slate-400 border-dashed border-slate-300'
                              }`}
                            >
                              {g ? (
                                <SemaforoDot
                                  grado={g}
                                  size="xs"
                                  className={g === 'Verde' || g === 'Rojo' ? 'border-white/80' : ''}
                                />
                              ) : (
                                idx + 1
                              )}
                            </span>
                          ))}
                        </div>
                        {item.media !== null && (
                          <span className="text-[10px] text-slate-400 font-bold mt-1 block">
                            Media: {item.media.toFixed(1)}
                          </span>
                        )}
                      </td>

                      {/* Ponderación */}
                      <td className="p-3 align-top text-center font-bold text-slate-600">
                        {item.peso}%
                      </td>

                      {/* Grado Final de la Competencia */}
                      <td className="p-3 align-top text-center">
                        {item.grado ? (
                          <span
                            className={`px-2 py-0.5 rounded-full font-black text-[10px] inline-flex items-center gap-1 border ${
                              item.grado === 'Verde'
                                ? 'bg-green-100 text-green-950 border-green-400'
                                : item.grado === 'Amarillo'
                                ? 'bg-green-50 text-green-950 border-green-300'
                                : item.grado === 'Naranja'
                                ? 'bg-yellow-100 text-yellow-950 border-yellow-400'
                                : 'bg-red-100 text-red-900 border-red-300'
                            }`}
                          >
                            <SemaforoDot grado={item.grado} size="xs" />
                            <span>{getSemaforoColorNombre(item.grado)}</span>
                          </span>
                        ) : (
                          <span className="text-slate-300 text-xs">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* LEYENDA SEMAFÓRICA OFICIAL */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-extrabold text-slate-700">Escala de Adquisición Semafórica:</span>
            <div className="flex items-center gap-2.5 flex-wrap text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-green-950 bg-green-100 px-2.5 py-0.5 rounded-md border border-green-400">
                <SemaforoDot grado="Verde" size="xs" />
                <span>Totalmente Adquirida (9-10)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-green-950 bg-green-50 px-2.5 py-0.5 rounded-md border border-green-300">
                <SemaforoDot grado="Amarillo" size="xs" />
                <span>En Proceso (7-8)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-yellow-950 bg-yellow-100 px-2.5 py-0.5 rounded-md border border-yellow-400">
                <SemaforoDot grado="Naranja" size="xs" />
                <span>Iniciado (5-6)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-red-900 bg-red-50 px-2.5 py-0.5 rounded-md border border-red-300">
                <SemaforoDot grado="Rojo" size="xs" />
                <span>No Iniciado (1-4)</span>
              </span>
            </div>
          </div>

          {/* DIFICULTADES Y FOCOS DE REFUERZO DETECTADOS */}
          {alumno && (() => {
            const dificultadesAlumno = (alertas || []).filter(
              (a) =>
                a.alumnoNombre.toLowerCase().includes(alumno.nombre.toLowerCase()) ||
                alumno.nombre.toLowerCase().includes(a.alumnoNombre.toLowerCase())
            );
            if (dificultadesAlumno.length === 0) return null;
            return (
              <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-2">
                <h4 className="font-extrabold text-xs text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>Dificultades y Focos de Refuerzo Registrados ({dificultadesAlumno.length})</span>
                </h4>
                <div className="space-y-1.5">
                  {dificultadesAlumno.map((dif) => (
                    <div
                      key={dif.id}
                      className="bg-white p-3 rounded-xl border border-amber-200/80 text-xs text-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs"
                    >
                      <div>
                        <span className="font-extrabold text-slate-900">{dif.titulo}:</span>{' '}
                        <span className="text-slate-600">{dif.descripcion}</span>
                        {dif.sugerenciaDua && (
                          <p className="text-[11px] text-amber-800 mt-1 font-medium">
                            💡 <strong>Pauta de apoyo DUA:</strong> {dif.sugerenciaDua}
                          </p>
                        )}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 self-start sm:self-auto ${
                          dif.severidad === 'alta'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {dif.severidad === 'alta' ? 'Refuerzo prioritario' : 'Seguimiento'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* OBSERVACIONES PEDAGÓGICAS Y ORIENTACIÓN FAMILIAR */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Observaciones y Pautas Pedagógicas del Tutor/a</span>
              </h4>
              <span className="no-print text-[10px] text-slate-400">
                Puedes editar este comentario antes de imprimir
              </span>
            </div>

            <textarea
              rows={3}
              value={comentarioFinal}
              onChange={(e) => setComentarioPersonalizado(e.target.value)}
              className="w-full text-xs text-slate-900 bg-white p-3 rounded-xl border border-slate-300 font-medium leading-relaxed focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* SELLO Y FIRMAS */}
          <div className="pt-6 border-t border-slate-300 grid grid-cols-2 gap-8 text-center text-xs text-slate-600">
            <div>
              <p className="font-bold text-slate-800 mb-10">Firma del Maestro/a Tutor/a:</p>
              <div className="border-b border-dotted border-slate-400 w-48 mx-auto" />
            </div>
            <div>
              <p className="font-bold text-slate-800 mb-10">Firma de los Padres / Tutores Legales:</p>
              <div className="border-b border-dotted border-slate-400 w-48 mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
