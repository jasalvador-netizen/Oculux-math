import React, { useMemo, useState } from 'react';
import {
  Compass,
  X,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Users,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import {
  type CursoPrimaria,
  getMathModulesMeta,
  type ModuloMatematicasId,
  normalizeCursoPrimaria,
} from '../../data/math';
import {
  type DiagnosticChallengeItem,
  evaluateDiagnosticSession,
  generateDiagnosticChallenges,
} from '../../engine/DiagnosticEngine';
import { type DiagnosticResult, saveDiagnosticResult } from '../../utils/mathProgressStore';
import { formatCursoLabel, useTranslation } from '../../i18n';

interface BrujulaInicialModalProps {
  isOpen: boolean;
  onClose: () => void;
  curso: CursoPrimaria | string;
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  existingResult?: DiagnosticResult;
  onLaunchModule?: (modulo: ModuloMatematicasId, misionNumero: number) => void;
  onSaved?: (result: DiagnosticResult) => void;
}

export const BrujulaInicialModal: React.FC<BrujulaInicialModalProps> = ({
  isOpen,
  onClose,
  curso,
  alumnoId,
  alumnoNombre,
  existingResult,
  onLaunchModule,
  onSaved,
}) => {
  const { locale, pick, t } = useTranslation();
  const cursoNorm = normalizeCursoPrimaria(curso);
  const [seedKey, setSeedKey] = useState(0);
  const items: DiagnosticChallengeItem[] = useMemo(
    () => generateDiagnosticChallenges(cursoNorm, locale),
    [cursoNorm, locale, seedKey]
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [result, setResult] = useState<DiagnosticResult | null>(existingResult || null);
  const [showQuiz, setShowQuiz] = useState(!existingResult);

  if (!isOpen) return null;

  const currentItem = items[stepIdx];
  const isAnswered = selectedIdx !== null;
  const isCorrect = isAnswered && currentItem && selectedIdx === currentItem.correctaIndex;

  const handleRestart = () => {
    setSeedKey((k) => k + 1);
    setStepIdx(0);
    setSelectedIdx(null);
    setAnswers([]);
    setResult(null);
    setShowQuiz(true);
  };

  const handleChooseOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedIdx(idx);
  };

  const handleNext = () => {
    if (!currentItem || selectedIdx === null) return;
    const ok = selectedIdx === currentItem.correctaIndex;
    const nextAnswers = [...answers, ok];
    setAnswers(nextAnswers);
    setSelectedIdx(null);

    if (stepIdx + 1 < items.length) {
      setStepIdx((i) => i + 1);
    } else {
      const evaluated = evaluateDiagnosticSession(cursoNorm, items, nextAnswers, locale);
      saveDiagnosticResult({
        alumnoId,
        alumnoNombre,
        curso: cursoNorm,
        result: evaluated,
      });
      setResult(evaluated);
      setShowQuiz(false);
      onSaved?.(evaluated);
    }
  };

  const modulesMeta = getMathModulesMeta(locale);
  const recommendedMeta = result
    ? modulesMeta.find((m) => m.id === result.moduloRecomendado)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t('hub.diagnosticBannerTitle')}
    >
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black font-['Fredoka'] text-white">
                {t('hub.diagnosticBannerTitle')} · {formatCursoLabel(cursoNorm, locale)}
              </h3>
              <p className="text-xs text-slate-400">
                {pick({
                  es: 'Diagnóstico rápido transversal (10 retos) para ajustar tu punto de partida',
                  eu: 'Zeharkako diagnostiko azkarra (10 erronka) zure abiapuntua doitzeko',
                  ca: 'Diagnòstic ràpid transversal (10 reptes) per ajustar el teu punt de partida',
                  gl: 'Diagnóstico rápido transversal (10 retos) para axustar o teu punto de partida',
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            aria-label={t('common.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {showQuiz && currentItem ? (
            <>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-mono tabular-nums font-black text-amber-300">
                  {t('mastery.challengeCounter', { current: stepIdx + 1, total: items.length })}
                </span>
                <span className="font-bold text-cyan-300">{currentItem.pilarNombre}</span>
              </div>

              <div
                className="grid gap-1"
                style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
              >
                {items.map((it, idx) => {
                  let cls = 'bg-slate-800 border-slate-700';
                  if (idx < answers.length) {
                    cls = answers[idx]
                      ? 'bg-emerald-500 border-emerald-300'
                      : 'bg-rose-500 border-rose-300';
                  } else if (idx === stepIdx) {
                    cls = 'bg-amber-400 border-amber-200';
                  }
                  return <div key={it.id} className={`h-2 rounded-sm border ${cls}`} />;
                })}
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2">
                {currentItem.subtexto && (
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    {currentItem.subtexto}
                  </span>
                )}
                <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                  {currentItem.enunciado}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentItem.opciones.map((opt, idx) => {
                  let btnCls =
                    'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-100';
                  if (isAnswered) {
                    if (idx === currentItem.correctaIndex) {
                      btnCls = 'bg-emerald-950/60 border-emerald-400 text-emerald-200';
                    } else if (idx === selectedIdx) {
                      btnCls = 'bg-rose-950/60 border-rose-400 text-rose-200';
                    } else {
                      btnCls = 'bg-slate-900/60 border-slate-800 text-slate-500';
                    }
                  }
                  return (
                    <button
                      key={`${currentItem.id}-${idx}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleChooseOption(idx)}
                      className={`min-h-[48px] px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${btnCls}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && idx === currentItem.correctaIndex && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {isAnswered && idx === selectedIdx && idx !== currentItem.correctaIndex && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isCorrect
                      ? 'bg-emerald-950/35 border-emerald-500/40'
                      : 'bg-amber-950/35 border-amber-400/40'
                  }`}
                >
                  <div className="space-y-1">
                    <span
                      className={`text-xs font-black block ${
                        isCorrect ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {isCorrect
                        ? t('common.correct')
                        : pick({
                            es: 'Pista CPA registrada',
                            eu: 'CPA pista erregistratua',
                            ca: 'Pista CPA registrada',
                            gl: 'Pista CPA rexistrada',
                          })}
                    </span>
                    <p className="text-xs text-slate-200">{currentItem.explicacion}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <span>
                      {stepIdx + 1 < items.length
                        ? t('common.next')
                        : pick({
                            es: 'Ver Diagnóstico',
                            eu: 'Ikusi Diagnostikoa',
                            ca: 'Veure Diagnòstic',
                            gl: 'Ver Diagnóstico',
                          })}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : result ? (
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    {t('hub.diagnosticDoneBadge')}
                  </span>
                  <h4 className="text-xl font-black font-['Fredoka'] text-white">
                    {result.aciertos} / {result.total} ({result.porcentaje}%)
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300">{result.resumenAlumno}</p>
                </div>

                <div
                  className={`shrink-0 px-4 py-3 rounded-2xl border text-left space-y-0.5 ${
                    result.grupoSugerido === 'Preferente'
                      ? 'bg-amber-950/40 border-amber-400/50 text-amber-200'
                      : 'bg-emerald-950/40 border-emerald-400/50 text-emerald-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-black">
                    <Users className="w-3.5 h-3.5" />
                    <span>
                      {result.grupoSugerido === 'Preferente'
                        ? pick({
                            es: 'Grupo Preferente',
                            eu: 'Lehentasunezko Taldea',
                            ca: 'Grup Preferent',
                            gl: 'Grupo Preferente',
                          })
                        : pick({
                            es: 'Grupo Autónomo',
                            eu: 'Talde Autonomoa',
                            ca: 'Grup Autònom',
                            gl: 'Grupo Autónomo',
                          })}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono">
                    {result.nivelInicialSugerido === 1
                      ? t('mastery.modes.n1Short')
                      : t('mastery.modes.n2Short')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.pilares.map((pil) => (
                  <div
                    key={pil.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200">{pil.nombre}</span>
                      <span
                        className={`font-mono tabular-nums font-black ${
                          pil.porcentaje >= 70
                            ? 'text-emerald-300'
                            : pil.porcentaje >= 50
                            ? 'text-amber-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {pil.aciertos}/{pil.total} ({pil.porcentaje}%)
                      </span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-sm overflow-hidden">
                      <div
                        className={`h-full ${
                          pil.porcentaje >= 70
                            ? 'bg-emerald-400'
                            : pil.porcentaje >= 50
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                        }`}
                        style={{ width: `${pil.porcentaje}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('common.retry')}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {t('common.save')}
                  </button>
                  {onLaunchModule && recommendedMeta && (
                    <button
                      type="button"
                      onClick={() => {
                        onLaunchModule(result.moduloRecomendado, result.misionRecomendada);
                        onClose();
                      }}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {recommendedMeta.nombreCorto} (M{result.misionRecomendada})
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
