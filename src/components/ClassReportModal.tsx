import React from 'react';
import {
  X,
  Printer,
  Award,
  Users,
  FileSpreadsheet,
  Download,
  BookOpen,
} from 'lucide-react';
import {
  AreaCurricular,
} from '../data/lomloeData';
import { GradoSemaforo } from '../types/assessment';
import { SemaforoDot } from './SemaforoDot';

interface AlumnoFila {
  id: string;
  nombre: string;
  calificaciones: Record<string, GradoSemaforo[]>;
}

interface ClassReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  alumnos: AlumnoFila[];
  area: AreaCurricular;
  cursoActual: string;
  claseNombre?: string;
  trimestreActual: number;
  ponderaciones: Record<string, number>;
  numEvidenciasPorComp?: Record<string, number>;
  onExportarCSV: () => void;
}

export const ClassReportModal: React.FC<ClassReportModalProps> = ({
  isOpen,
  onClose,
  alumnos,
  area,
  cursoActual,
  claseNombre,
  trimestreActual,
  ponderaciones,
  numEvidenciasPorComp = {},
  onExportarCSV,
}) => {
  if (!isOpen) return null;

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

  const calcularMediaCompetencia = (alumno: AlumnoFila, compId: string) => {
    const califs = alumno.calificaciones[compId];
    if (!califs) return { media: null, grado: null };
    const limit = Math.max(3, numEvidenciasPorComp[compId] ?? califs.length);
    const valores = califs.slice(0, limit).map(gradoANumero).filter((v): v is number => v !== null);
    if (valores.length === 0) return { media: null, grado: null };
    const suma = valores.reduce((a, b) => a + b, 0);
    const media = suma / valores.length;
    return { media, grado: numeroAGrado(media) };
  };

  const calcularNotaFinalAlumno = (alumno: AlumnoFila) => {
    let sumaPonderada = 0;
    let pesoTotalAplicado = 0;
    area.competencias.forEach((comp) => {
      const { media } = calcularMediaCompetencia(alumno, comp.id);
      const peso = ponderaciones[comp.id] || 0;
      if (media !== null && peso > 0) {
        sumaPonderada += media * peso;
        pesoTotalAplicado += peso;
      }
    });
    if (pesoTotalAplicado === 0) return { notaFinal: null, gradoFinal: null };
    const notaFinal = sumaPonderada / pesoTotalAplicado;
    return { notaFinal, gradoFinal: numeroAGrado(notaFinal) };
  };

  // Estadísticas globales de la clase
  let totalVerdes = 0;
  let totalAmarillos = 0;
  let totalNaranjas = 0;
  let totalRojos = 0;
  let sumaNotas = 0;
  let evaluados = 0;

  alumnos.forEach((al) => {
    const { notaFinal, gradoFinal } = calcularNotaFinalAlumno(al);
    if (notaFinal !== null && gradoFinal) {
      evaluados++;
      sumaNotas += notaFinal;
      if (gradoFinal === 'Verde') totalVerdes++;
      else if (gradoFinal === 'Amarillo') totalAmarillos++;
      else if (gradoFinal === 'Naranja') totalNaranjas++;
      else if (gradoFinal === 'Rojo') totalRojos++;
    }
  });

  const mediaClase = evaluados > 0 ? sumaNotas / evaluados : null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white text-slate-900 w-full max-w-6xl rounded-3xl shadow-2xl flex flex-col my-auto max-h-[96vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:my-0 oculux-print-root">
        {/* BARRA SUPERIOR (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-900 text-white px-4 sm:px-6 py-3.5 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h3 className="font-extrabold text-base font-['Fredoka']">
              Acta Oficial de Calificaciones del Grupo
            </h3>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
              {claseNombre ? `${claseNombre} (${cursoActual})` : cursoActual} • {alumnos.length} Alumnos
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onExportarCSV}
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>CSV / Excel</span>
            </button>
            <button
              onClick={() => window.print()}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Acta Oficial / Guardar PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* CONTENIDO DEL ACTA IMPRIMIBLE */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-8 print:p-0 print:overflow-visible text-slate-900 space-y-6">
          {/* CABECERA */}
          <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                ACTA DE SESIÓN DE EVALUACIÓN CONTINUA • EDUCACIÓN PRIMARIA
              </span>
              <h1 className="text-2xl font-black text-slate-950 font-['Fredoka'] mt-0.5">
                Registro Global de Calificaciones del Aula{claseNombre ? ` · ${claseNombre}` : ''}
              </h1>
              <p className="text-xs text-slate-600 font-bold mt-1">
                Área: <strong>{area.nombre}</strong> • {claseNombre ? `Clase: ${claseNombre} • ` : ''}{cursoActual} • {trimestreActual}º Trimestre • Año Académico 2025/2026
              </p>
            </div>

            {/* Resumen numérico */}
            <div className="bg-slate-50 border border-slate-300 rounded-2xl p-3 text-center min-w-[200px]">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                Media del Aula
              </span>
              <div className="text-2xl font-black text-slate-950 font-['Fredoka']">
                {mediaClase !== null ? mediaClase.toFixed(1) : '-'} / 10
              </div>
              <div className="flex justify-center gap-2.5 text-[10px] font-bold mt-1">
                <span className="inline-flex items-center gap-1 text-green-900"><SemaforoDot grado="Verde" size="xs" /> {totalVerdes}</span>
                <span className="inline-flex items-center gap-1 text-green-800"><SemaforoDot grado="Amarillo" size="xs" /> {totalAmarillos}</span>
                <span className="inline-flex items-center gap-1 text-yellow-900"><SemaforoDot grado="Naranja" size="xs" /> {totalNaranjas}</span>
                <span className="inline-flex items-center gap-1 text-red-800"><SemaforoDot grado="Rojo" size="xs" /> {totalRojos}</span>
              </div>
            </div>
          </div>

          {/* TABLA COMPLETA DE CALIFICACIONES DE LA CLASE */}
          <div className="border border-slate-300 rounded-2xl overflow-x-auto shadow-xs print:overflow-visible">
            <table className="w-full min-w-[680px] print:min-w-0 text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold text-[11px]">
                  <th className="p-2.5 w-8 text-center">Nº</th>
                  <th className="p-2.5 w-48">Apellidos y Nombre</th>
                  {area.competencias.map((c) => (
                    <th key={c.id} className="p-2 text-center border-l border-slate-200">
                      <div className="font-black text-slate-900">{c.codigo}</div>
                      <div className="text-[9px] text-slate-400 font-normal">
                        ({ponderaciones[c.id] ?? c.ponderacionSugerida}%)
                      </div>
                    </th>
                  ))}
                  <th className="p-2.5 text-center border-l-2 border-slate-300 bg-slate-200/50 w-28">
                    Nota Final ({trimestreActual}º T)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium text-slate-700">
                {alumnos.map((alumno, idx) => {
                  const { notaFinal, gradoFinal } = calcularNotaFinalAlumno(alumno);
                  return (
                    <tr key={alumno.id} className="hover:bg-slate-50">
                      <td className="p-2 text-center text-slate-400 font-bold">{idx + 1}</td>
                      <td className="p-2 font-bold text-slate-900">{alumno.nombre}</td>

                      {area.competencias.map((comp) => {
                        const { media, grado } = calcularMediaCompetencia(alumno, comp.id);
                        return (
                          <td key={comp.id} className="p-1.5 text-center border-l border-slate-200">
                            {grado ? (
                              <div className="flex flex-col items-center">
                                <span
                                  className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold border ${
                                    grado === 'Verde'
                                      ? 'bg-green-700 text-white border-green-800'
                                      : grado === 'Amarillo'
                                      ? 'bg-green-300 text-slate-950 border-green-400'
                                      : grado === 'Naranja'
                                      ? 'bg-yellow-400 text-slate-950 border-yellow-500'
                                      : 'bg-red-600 text-white border-red-700'
                                  }`}
                                >
                                  <SemaforoDot
                                    grado={grado}
                                    size="xs"
                                    className={grado === 'Verde' || grado === 'Rojo' ? 'border-white/80' : ''}
                                  />
                                </span>
                                {media !== null && (
                                  <span className="text-[9px] text-slate-500 font-semibold mt-0.5">
                                    {media.toFixed(1)}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-300 text-[10px]">-</span>
                            )}
                          </td>
                        );
                      })}

                      <td className="p-2 text-center border-l-2 border-slate-300 bg-slate-50/50 font-bold">
                        {notaFinal !== null ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-black inline-block border ${
                              gradoFinal === 'Verde'
                                ? 'bg-green-100 text-green-950 border-green-400'
                                : gradoFinal === 'Amarillo'
                                ? 'bg-green-50 text-green-950 border-green-300'
                                : gradoFinal === 'Naranja'
                                ? 'bg-yellow-100 text-yellow-950 border-yellow-400'
                                : 'bg-red-100 text-red-900 border-red-300'
                            }`}
                          >
                            {notaFinal.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* DILIGENCIA Y FIRMA DE LA EVALUACIÓN */}
          <div className="pt-6 border-t border-slate-300 grid grid-cols-2 gap-8 text-center text-xs text-slate-600">
            <div>
              <p className="font-bold text-slate-800 mb-8">El/La Maestro/a Especialista / Tutor/a:</p>
              <div className="border-b border-dotted border-slate-400 w-52 mx-auto" />
            </div>
            <div>
              <p className="font-bold text-slate-800 mb-8">Vº Bº Jefatura de Estudios / Dirección:</p>
              <div className="border-b border-dotted border-slate-400 w-52 mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
