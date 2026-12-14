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

export const GeometricShapeIcon: React.FC<{ text: string; className?: string }> = ({ text, className = 'w-5 h-5' }) => {
  const lower = text.toLowerCase();
  let hasGeo = false;
  let svgContent = <polygon points="20,4 36,32 4,32" />;
  let color = 'text-amber-400';

  if (lower.includes('triángulo rectángulo') || lower.includes('triangle rectangle')) {
    hasGeo = true;
    svgContent = <polygon points="4,4 4,36 36,36" />;
    color = 'text-amber-300';
  } else if (lower.includes('triángulo') || lower.includes('triangle') || lower.includes('hirukia')) {
    hasGeo = true;
    svgContent = <polygon points="20,4 36,34 4,34" />;
    color = 'text-amber-400';
  } else if (lower.includes('rectángulo') || lower.includes('rectangle') || lower.includes('laukizuzena')) {
    hasGeo = true;
    svgContent = <rect x="4" y="10" width="32" height="20" rx="2" />;
    color = 'text-cyan-400';
  } else if (lower.includes('cuadrado') || lower.includes('quadrat') || lower.includes('karratua')) {
    hasGeo = true;
    svgContent = <rect x="6" y="6" width="28" height="28" rx="2" />;
    color = 'text-blue-400';
  } else if (lower.includes('rombo') || lower.includes('rombe') || lower.includes('erronboa')) {
    hasGeo = true;
    svgContent = <polygon points="20,4 36,20 20,36 4,20" />;
    color = 'text-purple-400';
  } else if (lower.includes('pentágono') || lower.includes('pentàgon') || lower.includes('bostaldekoa')) {
    hasGeo = true;
    svgContent = <polygon points="20,4 36,15 30,34 10,34 4,15" />;
    color = 'text-emerald-400';
  } else if (lower.includes('hexágono') || lower.includes('hexàgon')) {
    hasGeo = true;
    svgContent = <polygon points="13,4 27,4 36,20 27,36 13,36 4,20" />;
    color = 'text-pink-400';
  } else if (lower.includes('trapecio') || lower.includes('trapezi') || lower.includes('trapezioa')) {
    hasGeo = true;
    svgContent = <polygon points="10,6 30,6 36,32 4,32" />;
    color = 'text-indigo-400';
  } else if (lower.includes('círculo') || lower.includes('cercle') || lower.includes('zirkulua')) {
    hasGeo = true;
    svgContent = <circle cx="20" cy="20" r="15" />;
    color = 'text-rose-400';
  }

  if (!hasGeo) return null;

  return (
    <svg viewBox="0 0 40 40" className={`${className} ${color} shrink-0 drop-shadow`} aria-hidden="true">
      {React.cloneElement(svgContent, {
        fill: 'currentColor',
        stroke: '#FFFFFF',
        strokeWidth: '2.5',
        strokeLinejoin: 'round',
      })}
    </svg>
  );
};

export const ClassifyOrderGame: React.FC<ClassifyOrderGameProps> = ({
  config,
  titulo,
  onComplete,
}) => {
  const { t, pick } = useTranslation();
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string[]>>({});
  const [checked, setChecked] = useState(false);
  const hasMultiContainer = (config.elementos || []).some(
    (el) => (el.contenedoresCorrectosIds?.length ?? 0) > 1
  );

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
        return hasMultiContainer
          ? pick({
              es: 'Una tarjeta puede ir en más de un contenedor (por ejemplo, en Tabla del 5 y Tabla del 10). Arrastra o selecciona y coloca en cada contenedor correspondiente.',
              eu: 'Txartel bat edukiontzi batean baino gehiagotan joan daiteke (adibidez, 5aren eta 10aren tauletan). Arrastatu edo hautatu eta kokatu dagokion edukiontzi bakoitzean.',
              ca: 'Una targeta pot anar a més d’un contenidor (per exemple, a Taula del 5 i Taula del 10). Arrossega o selecciona i col·loca a cada contenidor corresponent.',
              gl: 'Unha tarxeta pode ir en máis dun contedor (por exemplo, en Táboa do 5 e Táboa do 10). Arrastra ou selecciona e coloca en cada contedor correspondente.',
            })
          : pick({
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
    setAssignments((prev) => {
      const current = prev[elId] || [];
      if (!hasMultiContainer) {
        return { ...prev, [elId]: [containerId] };
      }
      if (current.includes(containerId)) return prev;
      return { ...prev, [elId]: [...current, containerId] };
    });
    setSelectedElementId(null);
  };

  const handleCheckClassify = () => {
    const elements = config.elementos || [];
    const allHaveAtLeastOne = elements.every((el) => (assignments[el.id]?.length ?? 0) > 0);
    if (!allHaveAtLeastOne) {
      gameAudio.playError();
      setFeedbackState({ kind: 'incompleteClassify' });
      return;
    }
    let ok = 0;
    elements.forEach((el) => {
      const expected = [...(el.contenedoresCorrectosIds?.length ? el.contenedoresCorrectosIds : [el.contenedorCorrectoId])].sort();
      const chosen = [...(assignments[el.id] || [])].sort();
      if (expected.length === chosen.length && expected.every((v, i) => v === chosen[i])) {
        ok++;
      }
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
    <div className="bg-slate-900 border border-teal-500/40 rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 text-white flex-1 min-h-0 h-full flex flex-col justify-between gap-2 sm:gap-4 shadow-xl">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-teal-300 block truncate">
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
          <h3 className="hidden sm:block text-xl font-black font-['Fredoka'] text-white truncate">{titulo}</h3>
        </div>
        <button
          type="button"
          onClick={initGame}
          className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] sm:text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
        </button>
      </div>

      {config.subtipo === 'clasificar_contenedores' ? (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 sm:gap-4">
          {/* Banco de tarjetas sin asignar */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-2.5 sm:p-4 shrink-0">
            <span className="text-[11px] sm:text-xs font-bold text-slate-400 block mb-1.5 sm:mb-2">
              {pick({
                es: 'Tarjetas por clasificar:',
                eu: 'Sailkatzeko txartelak:',
                ca: 'Targetes per classificar:',
                gl: 'Tarxetas por clasificar:',
              })}
            </span>
            <div className="flex flex-wrap gap-1.5 sm:gap-2.5">
              {(config.elementos || [])
                .filter((el) => hasMultiContainer || (assignments[el.id]?.length ?? 0) === 0)
                .map((el) => {
                  const isSel = selectedElementId === el.id;
                  const countPlaced = assignments[el.id]?.length ?? 0;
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
                      className={`min-h-[36px] sm:min-h-[44px] px-2.5 sm:px-4 py-1 sm:py-2 rounded-xl font-black text-xs sm:text-sm border-2 transition-all cursor-grab active:cursor-grabbing flex items-center gap-2 ${
                        isSel
                          ? 'bg-amber-400 border-white text-slate-950 scale-105'
                          : countPlaced > 0
                          ? 'bg-indigo-950/60 hover:bg-slate-700 border-indigo-400/60 text-indigo-100'
                          : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
                      }`}
                    >
                      <GeometricShapeIcon text={el.texto} className="w-5 h-5 sm:w-6 sm:h-6" />
                      <span>{el.texto}</span>
                      {hasMultiContainer && countPlaced > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/40 text-indigo-100">
                          {countPlaced}
                        </span>
                      )}
                    </button>
                  );
                })}
              {!hasMultiContainer &&
                (config.elementos || []).every((el) => (assignments[el.id]?.length ?? 0) > 0) && (
                <span className="text-[11px] sm:text-xs font-bold text-emerald-300">
                  {pick({
                    es: 'Todas las tarjetas colocadas. ¡Pulsa Comprobar!',
                    eu: 'Txartel guztiak kokatuta. Sakatu Egiaztatu!',
                    ca: 'Totes les targetes col·locades. Prem Comprovar!',
                    gl: 'Todas as tarxetas colocadas. Preme Comprobar!',
                  })}
                </span>
              )}
            </div>
          </div>

          {/* Contenedores */}
          <div
            className={`grid gap-2 sm:gap-3 flex-1 min-h-0 ${
              (config.contenedores?.length ?? 0) === 2
                ? 'grid-cols-2'
                : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {(config.contenedores || []).map((cont) => {
              const itemsHere = (config.elementos || []).filter((el) =>
                (assignments[el.id] || []).includes(cont.id)
              );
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
                  className={`min-h-[76px] sm:min-h-[150px] rounded-2xl p-2.5 sm:p-4 border-2 transition-all flex flex-col justify-between ${
                    selectedElementId
                      ? 'bg-slate-900 border-amber-400/70 hover:bg-slate-800 cursor-pointer'
                      : 'bg-slate-950/90 border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-black text-xs sm:text-sm text-teal-300">{cont.etiqueta}</div>
                    <div className="hidden sm:block text-[11px] text-slate-400 mt-0.5">{cont.descripcion}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5 sm:mt-3">
                    {itemsHere.map((item) => {
                      const expectedIds = item.contenedoresCorrectosIds?.length
                        ? item.contenedoresCorrectosIds
                        : [item.contenedorCorrectoId];
                      const chosenIds = assignments[item.id] || [];
                      const isOk =
                        expectedIds.includes(cont.id) &&
                        expectedIds.length === chosenIds.length &&
                        expectedIds.every((id) => chosenIds.includes(id));
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={checked}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (checked) return;
                            setAssignments((prev) => {
                              const nextList = (prev[item.id] || []).filter((cid) => cid !== cont.id);
                              const next = { ...prev };
                              if (nextList.length === 0) {
                                delete next[item.id];
                              } else {
                                next[item.id] = nextList;
                              }
                              return next;
                            });
                          }}
                          className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border cursor-pointer ${
                            checked
                              ? isOk
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                : 'bg-rose-500/20 border-rose-400 text-rose-200'
                              : 'bg-indigo-600/30 border-indigo-400/50 text-white hover:bg-rose-500/20'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <GeometricShapeIcon text={item.texto} className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span>{item.texto} {!checked && '×'}</span>
                          </span>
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
            className="w-full min-h-[42px] sm:min-h-[46px] rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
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
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 sm:gap-4">
          {/* Recta numérica interactiva */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3 sm:p-5 space-y-2.5 sm:space-y-4">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-black text-amber-300 tabular-nums gap-2">
              <span>
                ◀ {pick({ es: 'Menor', eu: 'Txikiena', ca: 'Menor', gl: 'Menor' })} ({config.etiquetaMin ?? config.rectaMin})
              </span>
              <span className="hidden sm:flex text-slate-400 font-semibold items-center gap-1">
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

            <div className="relative pt-1.5 sm:pt-3 pb-1">
              <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-emerald-400 to-amber-400 rounded-full" />
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5 mt-2.5 sm:mt-4">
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
                      className={`min-h-[50px] sm:min-h-[68px] p-2 sm:p-3 rounded-xl sm:rounded-2xl border-2 font-black text-sm sm:text-base font-mono tabular-nums transition-all flex flex-col items-center justify-center cursor-pointer ${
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
                        #{idx + 1}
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
            className="w-full min-h-[42px] sm:min-h-[46px] rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t('games.classify.checkOrder')}</span>
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-slate-200 bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 sm:px-4 sm:py-3 shrink-0">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span className="line-clamp-2">{renderFeedback()}</span>
      </div>
    </div>
  );
};
