import React, { useState } from 'react';
import { Copy, Check, Download, FileCode, Sparkles } from 'lucide-react';
import { EvaluacionLecturaCompleta } from '../types/assessment';
import { useTranslation } from '../i18n/I18nContext';

interface JsonInspectorViewProps {
  evaluacionActual: EvaluacionLecturaCompleta | null;
  onEjecutarEvaluacionEjemplo: () => void;
}

export const JsonInspectorView: React.FC<JsonInspectorViewProps> = ({
  evaluacionActual,
  onEjecutarEvaluacionEjemplo,
}) => {
  const { pick } = useTranslation();
  const [copiado, setCopiado] = useState<boolean>(false);

  const emptyMessage = pick({
    es: "Aún no se ha realizado ninguna evaluación. Pulsa en 'Cargar Ejemplo de Alumno' o completa una actividad en la consola principal.",
    eu: "Oraindik ez da ebaluaziorik egin. Sakatu 'Kargatu ikaslearen adibidea' edo osatu jarduera bat kontsola nagusian.",
    ca: "Encara no s'ha realitzat cap avaluació. Prem 'Carrega exemple d'alumne' o completa una activitat a la consola principal.",
    gl: "Aínda non se realizou ningunha avaliación. Preme 'Cargar exemplo de alumno' ou completa unha actividade na consola principal.",
  });

  const jsonString = evaluacionActual
    ? JSON.stringify(evaluacionActual, null, 2)
    : JSON.stringify({ mensaje: emptyMessage }, null, 2);

  const handleCopiar = () => {
    navigator.clipboard.writeText(jsonString);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const handleDescargar = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evaluacion_pedagogica_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-800">
              {pick({
                es: 'Esquema JSON Estricto del Evaluador Pedagógico',
                eu: 'Ebaluatzaile Pedagogikoaren JSON Eskema Hertsia',
                ca: "Esquema JSON Estricte de l'Avaluador Pedagògic",
                gl: 'Esquema JSON Estrito do Avaliador Pedagóxico',
              })}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {pick({
              es: 'Objeto JSON puro estricto generado por el motor pedagógico de Oculux conforme al currículo oficial.',
              eu: 'Oculuxen motor pedagogikoak oinarrizko curriculumaren arabera sortutako JSON objektu purua.',
              ca: 'Objecte JSON pur estricte generat pel motor pedagògic d’Oculux conforme al currículum oficial.',
              gl: 'Obxecto JSON puro estrito xerado polo motor pedagóxico de Oculux conforme ao currículo oficial.',
            })}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!evaluacionActual && (
            <button
              onClick={onEjecutarEvaluacionEjemplo}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>
                {pick({
                  es: 'Cargar Ejemplo de Alumno',
                  eu: 'Kargatu ikaslearen adibidea',
                  ca: "Carrega exemple d'alumne",
                  gl: 'Cargar exemplo de alumno',
                })}
              </span>
            </button>
          )}

          <button
            onClick={handleCopiar}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center gap-1.5 shadow-2xs"
          >
            {copiado ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{pick({ es: '¡Copiado!', eu: 'Kopiatuta!', ca: 'Copiat!', gl: 'Copiado!' })}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                <span>{pick({ es: 'Copiar JSON', eu: 'Kopiatu JSON', ca: 'Copia JSON', gl: 'Copiar JSON' })}</span>
              </>
            )}
          </button>

          <button
            onClick={handleDescargar}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-black text-white flex items-center gap-1.5 shadow-2xs"
          >
            <Download className="w-4 h-4" />
            <span>{pick({ es: 'Descargar .json', eu: 'Deskargatu .json', ca: 'Descarrega .json', gl: 'Descargar .json' })}</span>
          </button>
        </div>
      </div>

      {/* Visor de código */}
      <div className="bg-slate-950 text-emerald-400 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto shadow-inner leading-relaxed">
        <pre>{jsonString}</pre>
      </div>
    </div>
  );
};
