import React, { useState } from 'react';
import {
  X,
  Compass,
  Check,
  BookOpen,
  Zap,
} from 'lucide-react';
import { Usuario } from '../types/assessment';
import { formatCursoLabel, useTranslation } from '../i18n';

interface StudentDuaSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Usuario | null;
  onSaveAdaptation: (
    studentId: string,
    adaptation: {
      cursoMisionesAsignado: string;
      nivelZpdPersonalizado: number;
      velocidadMsPersonalizada: number;
      modoAdaptativoZpdHabilitado: boolean;
      permitirSeleccionCurso: boolean;
    }
  ) => void;
}

const VELOCIDADES_ZPD: Record<number, number> = {
  1: 750,
  2: 500,
  3: 320,
  4: 200,
  5: 120,
};

export const StudentDuaSettingsModal: React.FC<StudentDuaSettingsModalProps> = ({
  isOpen,
  onClose,
  student,
  onSaveAdaptation,
}) => {
  const { t, pick, locale } = useTranslation();
  const [cursoMisiones, setCursoMisiones] = useState<string>(
    student?.cursoMisionesAsignado || student?.curso || '2º Primaria'
  );
  const [nivelZpd, setNivelZpd] = useState<number>(student?.nivelZpdPersonalizado || 2);
  const [velocidadMs, setVelocidadMs] = useState<number>(
    student?.velocidadMsPersonalizada || VELOCIDADES_ZPD[student?.nivelZpdPersonalizado || 2] || 220
  );
  const [modoAdaptativo, setModoAdaptativo] = useState<boolean>(
    student?.modoAdaptativoZpdHabilitado ?? true
  );
  const [permitirExploracion, setPermitirExploracion] = useState<boolean>(
    student?.permitirSeleccionCurso ?? false
  );
  const [guardadoExito, setGuardadoExito] = useState<boolean>(false);

  if (!isOpen || !student) return null;

  const handleNivelChange = (nuevoNivel: number) => {
    setNivelZpd(nuevoNivel);
    setVelocidadMs(VELOCIDADES_ZPD[nuevoNivel] || 200);
  };

  const handleGuardar = () => {
    onSaveAdaptation(student.id, {
      cursoMisionesAsignado: cursoMisiones,
      nivelZpdPersonalizado: nivelZpd,
      velocidadMsPersonalizada: velocidadMs,
      modoAdaptativoZpdHabilitado: modoAdaptativo,
      permitirSeleccionCurso: permitirExploracion,
    });
    setGuardadoExito(true);
    setTimeout(() => {
      setGuardadoExito(false);
      onClose();
    }, 1200);
  };

  const esCursoDiferente = cursoMisiones !== (student.curso || '2º Primaria');

  const zpdDescriptions: Record<number, string> = {
    1: pick({
      es: 'Nivel 1 (750 ms): Refuerzo inicial y exposición amplia para evitar saturación.',
      eu: '1. maila (750 ms): Hasierako indartzea eta esposizio zabala gainkarga saihesteko.',
      ca: 'Nivell 1 (750 ms): Reforç inicial i exposició àmplia per evitar saturació.',
      gl: 'Nivel 1 (750 ms): Reforzo inicial e exposición ampla para evitar saturación.',
    }),
    2: pick({
      es: 'Nivel 2 (500 ms): Ritmo base con andamiaje visual opcional.',
      eu: '2. maila (500 ms): Oinarrizko erritmoa aukerako laguntza bisualarekin.',
      ca: 'Nivell 2 (500 ms): Ritme base amb bastida visual opcional.',
      gl: 'Nivel 2 (500 ms): Ritmo base con andamiaxe visual opcional.',
    }),
    3: pick({
      es: 'Nivel 3 (320 ms): Ritmo estándar de automatización para Primaria.',
      eu: '3. maila (320 ms): Lehen Hezkuntzarako automatizazio-erritmo estandarra.',
      ca: 'Nivell 3 (320 ms): Ritme estàndard d’automatització per a Primària.',
      gl: 'Nivel 3 (320 ms): Ritmo estándar de automatización para Primaria.',
    }),
    4: pick({
      es: 'Nivel 4 (200 ms): Alta velocidad de subitización y cálculo mental.',
      eu: '4. maila (200 ms): Subitizazio eta buruzko kalkuluko abiadura handia.',
      ca: 'Nivell 4 (200 ms): Alta velocitat de subitització i càlcul mental.',
      gl: 'Nivel 4 (200 ms): Alta velocidade de subitización e cálculo mental.',
    }),
    5: pick({
      es: 'Nivel 5 (120 ms): Máxima agilidad numérica (Altas Capacidades).',
      eu: '5. maila (120 ms): Zenbaki-arintasun gorena (Gaitasun Handiak).',
      ca: 'Nivell 5 (120 ms): Màxima agilitat numèrica (Altes Capacitats).',
      gl: 'Nivel 5 (120 ms): Máxima axilidade numérica (Altas Capacidades).',
    }),
  };

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl max-w-xl w-full my-auto shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* CABECERA */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-6 flex items-start justify-between shrink-0">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-black uppercase tracking-wider border border-indigo-400/30">
              <Compass className="w-3.5 h-3.5 text-amber-300" />
              <span>{t('modals.duaSettingsTitle')}</span>
            </div>
            <h3 className="text-xl font-extrabold font-['Fredoka'] text-white">
              {student.nombre} {student.apellidos || ''}
            </h3>
            <p className="text-xs text-slate-300">
              {pick({
                es: 'Curso oficial de matrícula:',
                eu: 'Matrikulako ikasturte ofiziala:',
                ca: 'Curs oficial de matrícula:',
                gl: 'Curso oficial de matrícula:',
              })}{' '}
              <strong className="text-amber-300">
                {formatCursoLabel(student.curso || '2º Primaria', locale)}
              </strong>
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label={t('common.close')}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENIDO DE CONFIGURACIÓN */}
        <div className="p-6 space-y-5 text-xs text-slate-800 overflow-y-auto flex-1">
          <div className="bg-indigo-50/60 border border-indigo-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-700" />
                <h4 className="font-black text-xs uppercase tracking-wider text-indigo-950">
                  {pick({
                    es: '1. Itinerario Curricular de Misiones Asignado',
                    eu: '1. Esleitutako Misioen Ibilbide Kurrikularra',
                    ca: '1. Itinerari Curricular de Missions Assignat',
                    gl: '1. Itinerario Curricular de Misións Asignado',
                  })}
                </h4>
              </div>
              {esCursoDiferente && (
                <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full">
                  {pick({
                    es: 'Adaptación Curricular Activa',
                    eu: 'Curriculum Egokitzapena Aktibo',
                    ca: 'Adaptació Curricular Activa',
                    gl: 'Adaptación Curricular Activa',
                  })}
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              {pick({
                es: 'Permite a este alumno/a realizar misiones de cursos anteriores (refuerzo) o posteriores (enriquecimiento), adaptándose a su ritmo real.',
                eu: 'Ikasle honi aurreko ikasturteetako misioak (indartzea) edo hurrengoetakoak (aberastea) egiteko aukera ematen dio, bere erritmora egokituz.',
                ca: 'Permet a aquest alumne fer missions de cursos anteriors (reforç) o posteriors (enriquiment), adaptant-se al seu ritme real.',
                gl: 'Permítelle a este alumno/a realizar misións de cursos anteriores (reforzo) ou posteriores (enriquecemento), adaptándose ao seu ritmo real.',
              })}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map((c) => {
                const esMatricula = c === (student.curso || '2º Primaria');
                const esSeleccionado = c === cursoMisiones;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCursoMisiones(c)}
                    className={`p-2.5 rounded-xl border font-bold text-xs text-left transition-all cursor-pointer flex flex-col justify-between ${
                      esSeleccionado
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm ring-2 ring-indigo-300'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{formatCursoLabel(c, locale)}</span>
                    <span className={`text-[9px] font-normal ${esSeleccionado ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {esMatricula
                        ? pick({ es: 'Curso Matrícula', eu: 'Matrikula Maila', ca: 'Curs Matrícula', gl: 'Curso Matrícula' })
                        : pick({ es: 'Adaptación DUA', eu: 'IDU Egokitzapena', ca: 'Adaptació DUA', gl: 'Adaptación DUA' })}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-2.5 pt-1 text-slate-700 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={permitirExploracion}
                onChange={(e) => setPermitirExploracion(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
              />
              <span className="text-[11px]">
                {pick({
                  es: 'Permitir al alumno explorar libremente misiones de otros cursos desde su interfaz',
                  eu: 'Ikasleari bere interfazetik beste ikasturteetako misioak askatasunez arakatzeko baimena eman',
                  ca: 'Permetre a l’alumne explorar lliurement missions d’altres cursos des de la seva interfície',
                  gl: 'Permitir ao alumno explorar libremente misións doutros cursos desde a súa interface',
                })}
              </span>
            </label>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                <h4 className="font-black text-xs uppercase tracking-wider text-slate-900">
                  {pick({
                    es: '2. Calibración Manual ZPD para el Alumno',
                    eu: '2. Ikaslearentzako Eskuzko ZPD Kalibrazioa',
                    ca: '2. Calibració Manual ZPD per a l’Alumne',
                    gl: '2. Calibración Manual ZPD para o Alumno',
                  })}
                </h4>
              </div>
              <span className="text-[10px] text-slate-400">
                {pick({
                  es: 'Oculto para el alumno',
                  eu: 'Ikaslearentzat ezkutua',
                  ca: 'Ocult per a l’alumne',
                  gl: 'Oculto para o alumno',
                })}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-bold">
                <span className="text-slate-700">
                  {pick({
                    es: 'Nivel ZPD fijado por el docente:',
                    eu: 'Irakasleak ezarritako ZPD maila:',
                    ca: 'Nivell ZPD fixat pel docent:',
                    gl: 'Nivel ZPD fixado polo docente:',
                  })}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 font-black">
                  {pick({
                    es: `Nivel ${nivelZpd} de 5`,
                    eu: `${nivelZpd}/5 maila`,
                    ca: `Nivell ${nivelZpd} de 5`,
                    gl: `Nivel ${nivelZpd} de 5`,
                  })}{' '}
                  ({velocidadMs} ms)
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleNivelChange(lvl)}
                    className={`py-2 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                      nivelZpd === lvl
                        ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    N{lvl}
                  </button>
                ))}
              </div>

              <div className="text-[10px] text-slate-500 pt-0.5">{zpdDescriptions[nivelZpd]}</div>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between font-bold">
                <span className="text-slate-600">
                  {pick({
                    es: 'Velocidad del destello visual:',
                    eu: 'Ikusizko distiraren abiadura:',
                    ca: 'Velocitat del flaix visual:',
                    gl: 'Velocidade do escintileo visual:',
                  })}
                </span>
                <span className="font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md font-black">
                  {velocidadMs} ms
                </span>
              </div>
              <input
                type="range"
                min={75}
                max={1200}
                step={25}
                value={velocidadMs}
                onChange={(e) => setVelocidadMs(parseInt(e.target.value, 10))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block text-xs">
                  {pick({
                    es: 'Adaptación ZPD Automática durante el juego:',
                    eu: 'Jokoan zeharreko ZPD Egokitzapen Automatikoa:',
                    ca: 'Adaptació ZPD Automàtica durant el joc:',
                    gl: 'Adaptación ZPD Automática durante o xogo:',
                  })}
                </span>
                <span className="text-[10px] text-slate-500">
                  {pick({
                    es: 'Acelera 25ms tras aciertos o da andamiaje de +35ms si hay error',
                    eu: '25ms bizkortzen da asmatzeen ostean edo +35ms laguntza ematen du errorea badago',
                    ca: 'Accelera 25ms després d’encerts o dona suport de +35ms si hi ha error',
                    gl: 'Acelera 25ms tras acertos ou dá apoio de +35ms se hai erro',
                  })}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModoAdaptativo(!modoAdaptativo)}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                  modoAdaptativo
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    : 'bg-slate-200 text-slate-600 border-slate-300'
                }`}
              >
                {modoAdaptativo
                  ? `✓ ${pick({ es: 'Activada', eu: 'Aktibatua', ca: 'Activada', gl: 'Activada' })}`
                  : pick({ es: 'Fija Manual', eu: 'Eskuzkoa', ca: 'Fixa Manual', gl: 'Fixa Manual' })}
              </button>
            </div>
          </div>
        </div>

        {/* PIE DEL MODAL */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            {t('common.cancel')}
          </button>

          <button
            type="button"
            onClick={handleGuardar}
            disabled={guardadoExito}
            className={`px-6 py-2.5 rounded-xl font-black text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer ${
              guardadoExito
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {guardadoExito
                ? pick({
                    es: '¡Adaptación Guardada!',
                    eu: 'Egokitzapena Gordeta!',
                    ca: 'Adaptació Desada!',
                    gl: 'Adaptación Gardada!',
                  })
                : t('common.save')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
