import React, { useState, useEffect } from 'react';
import { X, BookOpen, Sparkles, Info } from 'lucide-react';
import {
  CompetenciaEspecifica,
  COMPETENCIAS_CLAVE_CURRICULARES,
  AreaCurricular,
} from '../data/lomloeData';
import { SemaforoDot } from './SemaforoDot';

interface LomloeRubricModalProps {
  isOpen: boolean;
  onClose: () => void;
  competencia: CompetenciaEspecifica | null;
  area: AreaCurricular;
}

export const LomloeRubricModal: React.FC<LomloeRubricModalProps> = ({
  isOpen,
  onClose,
  competencia,
  area,
}) => {
  const [selectedId, setSelectedId] = useState<string>(competencia?.id || area.competencias[0]?.id || '');

  useEffect(() => {
    if (competencia?.id) {
      setSelectedId(competencia.id);
    }
  }, [competencia?.id]);

  if (!isOpen || !competencia) return null;

  const activeComp =
    area.competencias.find((c) => c.id === selectedId) || competencia;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5">
      <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Cabecera */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider">
                Rúbrica · Indicadores de logro
              </span>
              <span className="text-xs text-slate-300 font-semibold">{activeComp.codigo}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold font-['Fredoka'] text-white">
              {activeComp.codigo}: {activeComp.nombre}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed pt-0.5">
              {activeComp.descripcion}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar rúbrica"
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selector rápido entre competencias del área */}
        <div className="px-4 sm:px-5 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {area.competencias.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                c.id === activeComp.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {c.codigo}
            </button>
          ))}
        </div>

        {/* Contenido */}
        <div className="p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-4 text-slate-900">
          {/* Diferencia clara con la Checklist */}
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-indigo-950">
            <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              <strong>Rúbrica vs. Checklist:</strong> aquí se describen los{' '}
              <strong>indicadores de logro explicados</strong> para cada nivel de calidad. Para ir marcando ítems concretos día a día durante el trimestre (<em>Aún NO → ¡SÍ!</em>), usa la <strong>Checklist</strong>.
            </span>
          </div>

          {/* Descriptores de Competencias Clave */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Competencias Clave asociadas</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeComp.descriptores.map((desc) => {
                const prefix = desc.replace(/[0-9]/g, '');
                const claveInfo = COMPETENCIAS_CLAVE_CURRICULARES[prefix];
                return (
                  <span
                    key={desc}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border bg-white border-slate-200 text-xs"
                  >
                    <strong className="text-indigo-700">{desc}</strong>
                    {claveInfo && (
                      <span className="text-slate-600 text-[11px]">· {claveInfo.nombre}</span>
                    )}
                  </span>
                );
              })}
            </div>
          </div>

          {/* 4 niveles explicados */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Indicadores de logro explicados por nivel</span>
              </h4>
              <span className="text-[11px] text-slate-500 font-semibold tabular-nums">
                Peso sugerido: {activeComp.ponderacionSugerida}%
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="p-3.5 rounded-2xl border bg-green-100/80 border-green-400 flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-green-700 text-white flex items-center justify-center shrink-0">
                  <SemaforoDot grado="Verde" size="md" className="border-white" />
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-xs font-black text-green-950 uppercase">
                      Totalmente Adquirida
                    </strong>
                    <span className="bg-green-200 text-green-950 text-[10px] font-black px-2 py-0.5 rounded-md tabular-nums">
                      9 - 10
                    </span>
                  </div>
                  <p className="text-xs text-green-950 leading-relaxed">
                    {activeComp.rubrica?.verde ||
                      'Desempeño autónomo, riguroso y creativo que supera las expectativas del curso.'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border bg-green-50/90 border-green-300 flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-green-300 text-slate-950 flex items-center justify-center shrink-0">
                  <SemaforoDot grado="Amarillo" size="md" />
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-xs font-black text-green-950 uppercase">
                      En Proceso
                    </strong>
                    <span className="bg-green-200 text-green-950 text-[10px] font-black px-2 py-0.5 rounded-md tabular-nums">
                      7 - 8
                    </span>
                  </div>
                  <p className="text-xs text-green-950 leading-relaxed">
                    {activeComp.rubrica?.amarillo ||
                      'Alcanza el grado de adquisición esperado para su edad con destreza y regularidad.'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border bg-yellow-50/90 border-yellow-300 flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center shrink-0">
                  <SemaforoDot grado="Naranja" size="md" />
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-xs font-black text-yellow-950 uppercase">
                      Iniciado
                    </strong>
                    <span className="bg-yellow-200 text-yellow-950 text-[10px] font-black px-2 py-0.5 rounded-md tabular-nums">
                      5 - 6
                    </span>
                  </div>
                  <p className="text-xs text-yellow-950 leading-relaxed">
                    {activeComp.rubrica?.naranja ||
                      'Demuestra los aprendizajes básicos pero requiere andamiaje y supervisión periódica.'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl border bg-red-50/90 border-red-200 flex items-start gap-3">
                <span className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <SemaforoDot grado="Rojo" size="md" className="border-white" />
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <strong className="text-xs font-black text-red-950 uppercase">
                      No Iniciado
                    </strong>
                    <span className="bg-red-200/80 text-red-950 text-[10px] font-black px-2 py-0.5 rounded-md tabular-nums">
                      1 - 4
                    </span>
                  </div>
                  <p className="text-xs text-red-950 leading-relaxed">
                    {activeComp.rubrica?.rojo ||
                      'Dificultades evidentes para alcanzar los criterios; precisa un plan de refuerzo prioritario.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pie */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Real Decreto 157/2022 · Educación Primaria</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
