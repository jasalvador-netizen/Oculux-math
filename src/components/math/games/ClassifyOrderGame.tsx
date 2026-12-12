import React, { useState, useEffect } from 'react';
import { CheckCircle2, RotateCcw, ArrowLeftRight, Sparkles } from 'lucide-react';
import type { ClasificacionOrdenConfig, ErrorConceptualTipo } from '../../../data/math/types';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { useTranslation } from '../../../i18n';

interface ClassifyOrderGameProps {
  config: ClasificacionOrdenConfig;
  titulo: string;
  onComplete: (result: { aciertos: number; total: number; errores: ErrorConceptualTipo[] }) => void;
}

type ClassifyFeedbackState =
  | { kind: 'introClassify' }
  | { kind: 'introOrder' }
  | { kind: 'incompleteClassify' }
  | { kind: 'perfectClassify'; ok: number; total: number }
  | { kind: 'partialClassify'; ok: number; total: number }
  | { kind: 'perfectOrder'; ok: number; total: number }
  | { kind: 'partialOrder'; ok: number; total: number };

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ClassifyOrderGame: React.FC<ClassifyOrderGameProps> = ({
  config,
  titulo,
  onComplete,
}) => {
  const { t, pick } = useTranslation();
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const [orderedList, setOrderedList] = useState<
    { id: string; etiqueta: string; valorNumerico: number }[]
  >([]);
  const [swapFirstIdx, setSwapFirstIdx] = useState<number | null>(null);

  const [feedbackState, setFeedbackState] = useState<ClassifyFeedbackState>({
    kind: config.subtipo === 'clasificar_contenedores' ? 'introClassify' : 'introOrder',
  });

  const renderFeedback = (): string => {
    switch (feedbackState.kind) {
      case 'introClassify':
        return pick({
          es: 'Arrastra cada tarjeta a su contenedor o selecciona una tarjeta y pulsa el contenedor.',
          eu: 'Arrastatu txartel bakoitza bere edukiontzira edo hautatu txartel bat eta sakatu edukiontzia.',
          ca: 'Arrossega cada targeta al seu contenidor o selecciona una targeta i prem el contenidor.',
          gl: 'Arrastra cada tarxeta ao seu contedor ou selecciona unha tarxeta e preme o contedor.',
        });
      case 'introOrder':
        return pick({
          es: 'Ordena los elementos de MENOR (izquierda) a MAYOR (derecha) tocando dos tarjetas para intercambiarlas.',
          eu: 'Ordenatu elementuak TXIKIETIK (ezkerrean) HANDIAGORA (eskuinean) bi txartel ukituz trukatzeko.',
          ca: 'Ordena els elements de MENOR (esquerra) a MAJOR (dreta) tocant dues targetes per intercanviar-les.',
          gl: 'Ordena os elementos de MENOR (esquerda) a MAIOR (dereita) tocando dúas tarxetas para intercambialas.',
        });
      case 'incompleteClassify':
        return pick({
          es: 'Clasifica todas las tarjetas en los contenedores antes de comprobar.',
          eu: 'Sailkatu txartel guztiak edukiontzietan egiaztatu aurretik.',
          ca: 'Classifica totes les targetes als contenidors abans de comprovar.',
          gl: 'Clasifica todas as tarxetas nos contedores antes de comprobar.',
        });
      case 'perfectClassify':
        return pick({
          es: `¡Clasificación perfecta (${feedbackState.ok}/${feedbackState.total})!`,
          eu: `Sailkapen bikaina (${feedbackState.ok}/${feedbackState.total})!`,
          ca: `Classificació perfecta (${feedbackState.ok}/${feedbackState.total})!`,
          gl: `Clasificación perfecta (${feedbackState.ok}/${feedbackState.total})!`,
        });
      case 'partialClassify':
        return pick({
          es: `Has acertado ${feedbackState.ok} de ${feedbackState.total}. Revisa las tarjetas marcadas en rojo.`,
          eu: `${feedbackState.ok}/${feedbackState.total} asmatu dituzu. Berrikusi gorriz markatutako txartelak.`,
          ca: `Has encertat ${feedbackState.ok} de ${feedbackState.total}. Revisa les targetes marcades en vermell.`,
          gl: `Acertaches ${feedbackState.ok} de ${feedbackState.total}. Revisa as tarxetas marcadas en vermello.`,
        });
      case 'perfectOrder':
        return pick({
          es: `¡Recta numérica ordenada a la perfección (${feedbackState.ok}/${feedbackState.total})!`,
          eu: `Zenbaki-zuzena ezin hobeto ordenatuta (${feedbackState.ok}/${feedbackState.total})!`,
          ca: `Recta numèrica ordenada a la perfecció (${feedbackState.ok}/${feedbackState.total})!`,
          gl: `Recta numérica ordenada á perfección (${feedbackState.ok}/${feedbackState.total})!`,
        });
      case 'partialOrder':
        return pick({
          es: `Has colocado ${feedbackState.ok} de ${feedbackState.total} en su posición exacta. Observa los valores en rojo.`,
          eu: `${feedbackState.ok}/${feedbackState.total} jarri dituzu posizio egokian. Begiratu gorriz dauden balioak.`,
          ca: `Has col·locat ${feedbackState.ok} de ${feedbackState.total} a la seva posició exacta. Observa els valors en vermell.`,
          gl: `Colocaches ${feedbackState.ok} de ${feedbackState.total} na súa posición exacta. Observa os valores en vermello.`,
        });
    }
  };

  const initGame = () => {
    setChecked(false);
    setSelectedElementId(null);
    setAssignments({});
    setSwapFirstIdx(null);
    if (config.subtipo === 'clasificar_contenedores') {
      setFeedbackState({ kind: 'introClassify' });
    } else {
      const shuffled = shuffleArray(config.elementosOrdenar || []);
      setOrderedList(shuffled);
      setFeedbackState({ kind: 'introOrder' });
    }
  };

  useEffect(() => {
    initGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titulo, config]);

  const handleAssignToContainer = (elId: string, containerId: string) => {
    if (checked) return;
    gameAudio.playPop();
    setAssignments((prev) => ({ ...prev, [elId]: containerId }));
    setSelectedElementId(null);
  };

  const handleCheckClassify = () => {
    const elements = config.elementos || [];
    if (Object.keys(assignments).length < elements.length) {
      gameAudio.playError();
      setFeedbackState({ kind: 'incompleteClassify' });
      return;
    }
    let ok = 0;
    elements.forEach((el) => {
      if (assignments[el.id] === el.contenedorCorrectoId) ok++;
    });
    setChecked(true);
    if (ok === elements.length) {
      gameAudio.playSuccess();
      lanzarConfeti();
      setFeedbackState({ kind: 'perfectClassify', ok, total: elements.length });
    } else {
      gameAudio.playError();
      setFeedbackState({ kind: 'partialClassify', ok, total: elements.length });
    }
    onComplete({
      aciertos: ok,
      total: Math.max(1, elements.length),
      errores: ok < elements.length ? ['estimacion'] : [],
    });
  };

  const handleTapSlot = (idx: number) => {
    if (checked) return;
    gameAudio.playPop();
    if (swapFirstIdx === null) {
      setSwapFirstIdx(idx);
    } else if (swapFirstIdx === idx) {
      setSwapFirstIdx(null);
    } else {
      setOrderedList((prev) => {
        const next = [...prev];
        [next[swapFirstIdx], next[idx]] = [next[idx], next[swapFirstIdx]];
        return next;
      });
      setSwapFirstIdx(null);
    }
  };

  const handleCheckOrder = () => {
    const expected = [...(config.elementosOrdenar || [])].sort(
      (a, b) => a.valorNumerico - b.valorNumerico
    );
    let ok = 0;
    orderedList.forEach((item, idx) => {
      if (item.id === expected[idx]?.id) ok++;
    });
    setChecked(true);
    if (ok === expected.length) {
      gameAudio.playSuccess();
      lanzarConfeti();
      setFeedbackState({ kind: 'perfectOrder', ok, total: expected.length });
    } else {
      gameAudio.playError();
      setFeedbackState({ kind: 'partialOrder', ok, total: expected.length });
    }
    onComplete({
      aciertos: ok,
      total: Math.max(1, expected.length),
      errores: ok < expected.length ? ['valor_posicional'] : [],
    });
  };

  return (
    <div className="bg-slate-900 border border-teal-500/40 rounded-3xl p-5 sm:p-6 text-white space-y-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-teal-300">
            {config.subtipo === 'clasificar_contenedores'
              ? pick({
                  es: 'Clasificación en Contenedores',
                  eu: 'Edukiontzietan sailkatzea',
                  ca: 'Classificació en contenidors',
                  gl: 'Clasificación en contedores',
                })
              : pick({
                  es: 'Ordenación en la Recta Numérica',
                  eu: 'Zenbaki-zuzenean ordenatzea',
                  ca: 'Ordenació a la recta numèrica',
                  gl: 'Ordenación na recta numérica',
                })}
          </span>
          <h3 className="text-xl font-black font-['Fredoka'] text-white">{titulo}</h3>
        </div>
        <button
          type="button"
          onClick={initGame}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
        </button>
      </div>

      {config.subtipo === 'clasificar_contenedores' ? (
        <div className="space-y-5">
          {/* Banco de tarjetas sin asignar */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
            <span className="text-xs font-bold text-slate-400 block mb-2.5">
              {pick({
                es: 'Tarjetas por clasificar:',
                eu: 'Sailkatzeko txartelak:',
                ca: 'Targetes per classificar:',
                gl: 'Tarxetas por clasificar:',
              })}
            </span>
            <div className="flex flex-wrap gap-2.5">
              {(config.elementos || [])
                .filter((el) => !assignments[el.id])
                .map((el) => {
                  const isSel = selectedElementId === el.id;
                  return (
                    <button
                      key={el.id}
                      type="button"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', el.id)}
                      onClick={() => {
                        gameAudio.playPop();
                        setSelectedElementId(isSel ? null : el.id);
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded-xl font-black text-sm border-2 transition-all cursor-grab active:cursor-grabbing ${
                        isSel
                          ? 'bg-amber-400 border-white text-slate-950 scale-105'
                          : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
                      }`}
                    >
                      {el.texto}
                    </button>
                  );
                })}
              {(config.elementos || []).every((el) => Boolean(assignments[el.id])) && (
                <span className="text-xs font-bold text-emerald-300">
                  {pick({
                    es: 'Todas las tarjetas están dentro de los contenedores. ¡Pulsa Comprobar!',
                    eu: 'Txartel guztiak edukiontzien barruan daude. Sakatu Egiaztatu!',
                    ca: 'Totes les targetes són dins dels contenidors. Prem Comprovar!',
                    gl: 'Todas as tarxetas están dentro dos contedores. Preme Comprobar!',
                  })}
                </span>
              )}
            </div>
          </div>

          {/* Contenedores */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(config.contenedores || []).map((cont) => {
              const itemsHere = (config.elementos || []).filter((el) => assignments[el.id] === cont.id);
              return (
                <div
                  key={cont.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const elId = e.dataTransfer.getData('text/plain');
                    if (elId) handleAssignToContainer(elId, cont.id);
                  }}
                  onClick={() => {
                    if (selectedElementId) handleAssignToContainer(selectedElementId, cont.id);
                  }}
                  className={`min-h-[160px] rounded-2xl p-4 border-2 transition-all flex flex-col justify-between ${
                    selectedElementId
                      ? 'bg-slate-900 border-amber-400/70 hover:bg-slate-800 cursor-pointer'
                      : 'bg-slate-950/90 border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-black text-sm text-teal-300">{cont.etiqueta}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{cont.descripcion}</div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {itemsHere.map((item) => {
                      const isOk = item.contenedorCorrectoId === cont.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={checked}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (checked) return;
                            setAssignments((prev) => {
                              const next = { ...prev };
                              delete next[item.id];
                              return next;
                            });
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                            checked
                              ? isOk
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                : 'bg-rose-500/20 border-rose-400 text-rose-200'
                              : 'bg-indigo-600/30 border-indigo-400/50 text-white hover:bg-rose-500/20'
                          }`}
                        >
                          {item.texto} {!checked && '×'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={checked}
            onClick={handleCheckClassify}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {pick({
                es: 'Comprobar Clasificación',
                eu: 'Sailkapena Egiaztatu',
                ca: 'Comprovar Classificació',
                gl: 'Comprobar Clasificación',
              })}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Recta numérica interactiva */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-black text-amber-300 tabular-nums">
              <span>
                ◀ {pick({ es: 'Menor', eu: 'Txikiena', ca: 'Menor', gl: 'Menor' })} ({config.etiquetaMin ?? config.rectaMin})
              </span>
              <span className="text-slate-400 font-semibold flex items-center gap-1">
                <ArrowLeftRight className="w-3.5 h-3.5" />{' '}
                {pick({
                  es: 'Toca dos fichas para intercambiar su posición',
                  eu: 'Ukitu bi fitxa posizioa trukatzeko',
                  ca: 'Toca dues fitxes per intercanviar la posició',
                  gl: 'Toca dúas fichas para intercambiar a súa posición',
                })}
              </span>
              <span>
                {pick({ es: 'Mayor', eu: 'Handiena', ca: 'Major', gl: 'Maior' })} ({config.etiquetaMax ?? config.rectaMax}) ▶
              </span>
            </div>

            <div className="relative pt-4 pb-2">
              <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-emerald-400 to-amber-400 rounded-full" />
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-4">
                {orderedList.map((item, idx) => {
                  const expected = [...(config.elementosOrdenar || [])].sort(
                    (a, b) => a.valorNumerico - b.valorNumerico
                  );
                  const isOk = checked && expected[idx]?.id === item.id;
                  const isSelected = swapFirstIdx === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={checked}
                      onClick={() => handleTapSlot(idx)}
                      className={`min-h-[68px] p-3 rounded-2xl border-2 font-black text-base font-mono tabular-nums transition-all flex flex-col items-center justify-center cursor-pointer ${
                        checked
                          ? isOk
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-rose-500/20 border-rose-400 text-rose-200'
                          : isSelected
                          ? 'bg-amber-400 border-white text-slate-950 scale-105 shadow-lg'
                          : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-slate-400 mb-0.5">
                        {pick({
                          es: `Posición ${idx + 1}`,
                          eu: `${idx + 1}. posizioa`,
                          ca: `Posició ${idx + 1}`,
                          gl: `Posición ${idx + 1}`,
                        })}
                      </span>
                      <span>{item.etiqueta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={checked}
            onClick={handleCheckOrder}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t('games.classify.checkOrder')}</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span>{renderFeedback()}</span>
      </div>
    </div>
  );
};
