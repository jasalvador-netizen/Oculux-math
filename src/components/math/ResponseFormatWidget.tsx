import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { ResponseFormatPayload } from '../../data/math/types';
import {
  evaluateResponseFormatAnswer,
  parseLocaleNumber,
  shuffleItemsDeterministic,
} from '../../utils/curriculumOverlayHelper';
import { gameAudio } from '../../utils/gameAudioAndEffects';

export interface ResponseFormatWidgetProps {
  responseFormat: ResponseFormatPayload;
  seed?: string;
  explanation?: string;
  answered?: boolean;
  disabled?: boolean;
  showFeedbackBanner?: boolean;
  compact?: boolean;
  onAnswer?: (isCorrect: boolean, summaryText?: string) => void;
  onReset?: () => void;
}

export const ResponseFormatWidget: React.FC<ResponseFormatWidgetProps> = ({
  responseFormat,
  seed = 'preview',
  explanation,
  answered: externalAnswered,
  disabled = false,
  showFeedbackBanner = false,
  compact = false,
  onAnswer,
  onReset,
}) => {
  const [internalAnswered, setInternalAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // multiple_choice state
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  // numeric_input state
  const [numericRaw, setNumericRaw] = useState('');
  const [numericError, setNumericError] = useState<string | null>(null);

  // boolean state
  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);

  // ordering state
  const canonicalOrderKey =
    responseFormat.format === 'ordering' ? responseFormat.items.join('||') : '';
  const initialShuffled = useMemo(() => {
    if (responseFormat.format !== 'ordering') return [];
    return shuffleItemsDeterministic(responseFormat.items, `${seed}_${canonicalOrderKey}`);
  }, [responseFormat.format, seed, canonicalOrderKey]);

  const [orderedItems, setOrderedItems] = useState<string[]>(initialShuffled);

  useEffect(() => {
    setInternalAnswered(false);
    setIsCorrect(null);
    setSelectedIdx(null);
    setNumericRaw('');
    setNumericError(null);
    setSelectedBool(null);
    setOrderedItems(initialShuffled);
  }, [responseFormat.format, seed, canonicalOrderKey, initialShuffled]);

  const answered = externalAnswered !== undefined ? externalAnswered : internalAnswered;
  const locked = disabled || answered;

  const commitAnswer = (ok: boolean, summaryText?: string) => {
    setInternalAnswered(true);
    setIsCorrect(ok);
    if (ok) {
      gameAudio.playSuccess();
    } else {
      gameAudio.playError();
    }
    onAnswer?.(ok, summaryText);
  };

  const handleReset = () => {
    gameAudio.playPop();
    setInternalAnswered(false);
    setIsCorrect(null);
    setSelectedIdx(null);
    setNumericRaw('');
    setNumericError(null);
    setSelectedBool(null);
    setOrderedItems(initialShuffled);
    onReset?.();
  };

  const handleMoveOrderItem = (idx: number, dir: 'up' | 'down') => {
    if (locked) return;
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= orderedItems.length) return;
    gameAudio.playPop();
    setOrderedItems((prev) => {
      const next = [...prev];
      const tmp = next[idx];
      next[idx] = next[target];
      next[target] = tmp;
      return next;
    });
  };

  const handleSubmitNumeric = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (locked || responseFormat.format !== 'numeric_input') return;
    const parsed = parseLocaleNumber(numericRaw);
    if (parsed === null) {
      setNumericError('Introduce un número válido antes de comprobar.');
      gameAudio.playPop();
      return;
    }
    setNumericError(null);
    const ok = evaluateResponseFormatAnswer(responseFormat, { numericRaw });
    commitAnswer(ok, numericRaw.trim());
  };

  const handleSubmitOrdering = () => {
    if (locked || responseFormat.format !== 'ordering') return;
    const ok = evaluateResponseFormatAnswer(responseFormat, { orderedItems });
    commitAnswer(ok, orderedItems.join(' → '));
  };

  const renderFeedback = () => {
    if (!showFeedbackBanner || !internalAnswered || isCorrect === null) return null;
    return (
      <div
        className="p-3.5 rounded-xl space-y-1.5 text-sm"
        style={{
          backgroundColor: 'var(--bg-card)',
          border: isCorrect
            ? '1.5px solid var(--secondary)'
            : '1.5px solid rgba(225, 29, 72, 0.5)',
        }}
      >
        <div className="flex items-center gap-2 font-extrabold">
          {isCorrect ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--secondary)' }} />
          ) : (
            <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
          )}
          <span>{isCorrect ? '¡Correcto!' : 'Revisa la respuesta con calma.'}</span>
        </div>
        {!isCorrect && responseFormat.format === 'numeric_input' && (
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Valor esperado: <strong>{responseFormat.exactValue}</strong>
            {responseFormat.unit ? ` ${responseFormat.unit}` : ''}
            {responseFormat.tolerance && responseFormat.tolerance > 0
              ? ` (±${responseFormat.tolerance})`
              : ''}
          </p>
        )}
        {!isCorrect && responseFormat.format === 'ordering' && (
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Orden correcto: <strong>{responseFormat.items.join(' → ')}</strong>
          </p>
        )}
        {explanation?.trim() && (
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {explanation.trim()}
          </p>
        )}
        <button
          type="button"
          onClick={handleReset}
          className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          style={{ color: 'var(--primary)' }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Volver a intentar
        </button>
      </div>
    );
  };

  if (responseFormat.format === 'multiple_choice') {
    return (
      <div className="space-y-2.5">
        {responseFormat.options.map((opt, idx) => {
          const optIsCorrect = idx === responseFormat.correctIndex;
          const pickedThis = selectedIdx === idx;
          let bg = 'var(--bg-card)';
          let border = '1px solid var(--border-card)';
          if (answered && optIsCorrect) {
            bg = 'color-mix(in srgb, var(--secondary) 16%, transparent)';
            border = '2px solid var(--secondary)';
          } else if (answered && pickedThis && !optIsCorrect) {
            bg = 'rgba(225, 29, 72, 0.14)';
            border = '2px solid #E11D48';
          }
          return (
            <button
              key={idx}
              type="button"
              disabled={locked}
              onClick={() => {
                if (locked) return;
                setSelectedIdx(idx);
                commitAnswer(optIsCorrect, opt);
              }}
              className={`w-full ${compact ? 'p-3' : 'p-3.5'} rounded-xl text-left text-sm font-bold flex items-center justify-between gap-3 transition cursor-pointer disabled:cursor-default`}
              style={{ backgroundColor: bg, border, color: 'var(--text-main)' }}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span
                  className="w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--text-muted) 14%, transparent)',
                    color: 'var(--text-main)',
                  }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-snug">{opt}</span>
              </span>
              {answered && optIsCorrect && (
                <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--secondary)' }} />
              )}
              {answered && pickedThis && !optIsCorrect && (
                <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
              )}
            </button>
          );
        })}
        {renderFeedback()}
      </div>
    );
  }

  if (responseFormat.format === 'numeric_input') {
    const tolText =
      typeof responseFormat.tolerance === 'number' && responseFormat.tolerance > 0
        ? `Tolerancia admitida: ±${responseFormat.tolerance}`
        : null;

    return (
      <div className="space-y-3">
        <form onSubmit={handleSubmitNumeric} className="space-y-2.5">
          <div className="flex items-stretch gap-2">
            <input
              type="text"
              inputMode="decimal"
              disabled={locked}
              value={numericRaw}
              onChange={(e) => {
                setNumericRaw(e.target.value);
                if (numericError) setNumericError(null);
              }}
              placeholder="Escribe el número..."
              className="flex-1 min-w-0 h-12 px-4 rounded-xl text-base sm:text-lg font-mono font-extrabold tabular-nums focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-main)',
                border:
                  answered && isCorrect === true
                    ? '2px solid var(--secondary)'
                    : answered && isCorrect === false
                    ? '2px solid #E11D48'
                    : '1.5px solid var(--border-card)',
              }}
            />
            {responseFormat.unit && (
              <span
                className="px-3.5 h-12 rounded-xl text-sm font-extrabold flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                  color: 'var(--primary)',
                  border: '1px solid color-mix(in srgb, var(--primary) 28%, transparent)',
                }}
              >
                {responseFormat.unit}
              </span>
            )}
          </div>
          {tolText && !answered && (
            <p className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
              {tolText}
            </p>
          )}
          {numericError && (
            <p className="text-xs font-bold text-rose-500">{numericError}</p>
          )}
          {!answered && (
            <button
              type="submit"
              disabled={locked}
              className="oculux-cycle-btn w-full h-11 px-4 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
              }}
            >
              <Check className="w-4 h-4" />
              Comprobar número
            </button>
          )}
        </form>
        {renderFeedback()}
      </div>
    );
  }

  if (responseFormat.format === 'boolean') {
    const choices: { value: boolean; label: string }[] = [
      { value: true, label: 'Verdadero' },
      { value: false, label: 'Falso' },
    ];
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {choices.map(({ value, label }) => {
            const isCorrectChoice = value === responseFormat.isTrue;
            const pickedThis = selectedBool === value;
            let bg = 'var(--bg-card)';
            let border = '1.5px solid var(--border-card)';
            let color = 'var(--text-main)';

            if (answered && isCorrectChoice) {
              bg = 'color-mix(in srgb, var(--secondary) 18%, transparent)';
              border = '2px solid var(--secondary)';
            } else if (answered && pickedThis && !isCorrectChoice) {
              bg = 'rgba(225, 29, 72, 0.16)';
              border = '2px solid #E11D48';
            }

            return (
              <button
                key={String(value)}
                type="button"
                disabled={locked}
                onClick={() => {
                  if (locked) return;
                  setSelectedBool(value);
                  commitAnswer(isCorrectChoice, label);
                }}
                className="oculux-cycle-btn min-h-[60px] px-4 py-3 text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:cursor-default"
                style={{ backgroundColor: bg, border, color }}
              >
                {answered && isCorrectChoice ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--secondary)' }} />
                ) : answered && pickedThis && !isCorrectChoice ? (
                  <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
                ) : null}
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        {renderFeedback()}
      </div>
    );
  }

  // ordering
  return (
    <div className="space-y-3">
      {responseFormat.directionLabel && (
        <div
          className="px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
            color: 'var(--primary)',
          }}
        >
          <span>Criterio: {responseFormat.directionLabel}</span>
        </div>
      )}

      <div className="space-y-2">
        {orderedItems.map((itemText, idx) => {
          const itemOk = answered && responseFormat.items[idx] === itemText;
          const itemBad = answered && responseFormat.items[idx] !== itemText;
          return (
            <div
              key={`${itemText}_${idx}`}
              className="flex items-center gap-2 p-2.5 sm:p-3 rounded-xl transition"
              style={{
                backgroundColor: itemOk
                  ? 'color-mix(in srgb, var(--secondary) 16%, transparent)'
                  : itemBad
                  ? 'rgba(225, 29, 72, 0.14)'
                  : 'var(--bg-card)',
                border: itemOk
                  ? '1.5px solid var(--secondary)'
                  : itemBad
                  ? '1.5px solid #E11D48'
                  : '1px solid var(--border-card)',
              }}
            >
              <span
                className="w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--text-muted) 14%, transparent)',
                  color: 'var(--text-main)',
                }}
              >
                {idx + 1}
              </span>
              <span
                className="flex-1 text-sm font-bold leading-snug"
                style={{ color: 'var(--text-main)' }}
              >
                {itemText}
              </span>
              {answered ? (
                itemOk ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--secondary)' }} />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
                )
              ) : (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={locked || idx === 0}
                    onClick={() => handleMoveOrderItem(idx, 'up')}
                    className="p-1.5 rounded-lg disabled:opacity-25 hover:bg-black/5 cursor-pointer"
                    aria-label="Subir elemento"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={locked || idx === orderedItems.length - 1}
                    onClick={() => handleMoveOrderItem(idx, 'down')}
                    className="p-1.5 rounded-lg disabled:opacity-25 hover:bg-black/5 cursor-pointer"
                    aria-label="Bajar elemento"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!answered && (
        <button
          type="button"
          disabled={locked}
          onClick={handleSubmitOrdering}
          className="oculux-cycle-btn w-full h-11 px-4 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          style={{
            backgroundColor: 'var(--primary)',
            color: '#FFFFFF',
          }}
        >
          <Check className="w-4 h-4" />
          Comprobar orden
        </button>
      )}
      {renderFeedback()}
    </div>
  );
};
