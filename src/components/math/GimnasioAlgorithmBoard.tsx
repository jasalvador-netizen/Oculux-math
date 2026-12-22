import React from 'react';
import type {
  AlgorithmModel,
  PlaceColumnLabel,
  SpanishDivisionModel,
  VerticalAddSubModel,
  VerticalMultModel,
} from '../../utils/gimnasioAlgorithms';
import { formatEsNumber } from '../../engine/generators/sharedRandom';
import { useTranslation } from '../../i18n';

interface GimnasioAlgorithmBoardProps {
  model: AlgorithmModel;
  cells: Record<string, string>;
  errorCells: Record<string, boolean>;
  correctCells?: Record<string, boolean>;
  fractionInlineHint?: string | null;
  unlockedBorrowCols?: Record<string, boolean>;
  activeCellId: string | null;
  onSelectCell: (cellId: string) => void;
  answered: boolean;
  isDarkStage?: boolean;
  activeVisual?: boolean;
  decimalShifted?: boolean;
  andamiajePhase?: 'concreto' | 'pictorico' | 'abstracto';
}

const SINGLE_DIGIT_PREFIXES = ['res_', 'div_q_', 'div_s_', 'pv_'];

export function isSingleDigitCell(cellId: string): boolean {
  return SINGLE_DIGIT_PREFIXES.some((p) => cellId.startsWith(p)) || /^p\d+_/.test(cellId);
}

function getPartialRowInputRange(
  pr: VerticalMultModel['partialRows'][number],
  colCount: number
): { startCol: number; endCol: number } {
  const endCol = Math.max(-1, colCount - 1 - pr.shiftCols);
  if (typeof pr.inputBoxCount === 'number' && pr.inputBoxCount > 0) {
    return {
      startCol: Math.max(0, endCol - pr.inputBoxCount + 1),
      endCol,
    };
  }
  const firstNonEmpty = pr.expectedDigits.findIndex((d) => d !== '' && d !== '·');
  return {
    startCol: firstNonEmpty >= 0 ? firstNonEmpty : Math.max(0, endCol),
    endCol,
  };
}

function getMultResultStartCol(model: VerticalMultModel): number {
  if (model.isDecimal) return 0;
  const firstNonEmpty = model.expectedResult.findIndex((d) => d !== '');
  return firstNonEmpty >= 0 ? firstNonEmpty : Math.max(0, model.colLabels.length - 1);
}

export function getInitialActiveCellId(model: AlgorithmModel): string {
  switch (model.kind) {
    case 'vertical_add_sub': {
      for (let i = model.colLabels.length - 1; i >= 0; i -= 1) {
        if (model.colLabels[i] !== ',') return `res_${i}`;
      }
      return 'res_0';
    }
    case 'repeated_add':
      return 'rep_0';
    case 'vertical_mult': {
      if (model.isTwoDigitMultiplier && model.partialRows.length > 0) {
        const firstRow = model.partialRows[0];
        const { endCol } = getPartialRowInputRange(firstRow, model.colLabels.length);
        if (endCol >= 0) return `${firstRow.id}_${endCol}`;
      }
      for (let i = model.colLabels.length - 1; i >= 0; i -= 1) {
        if (model.colLabels[i] !== ',') return `res_${i}`;
      }
      return 'res_0';
    }
    case 'spanish_division':
      return 'div_q_0';
    case 'proof_division':
      return 'proof_prod';
    case 'place_value':
      return 'pv_0';
    case 'fraction_input':
      if (model.needsCommonDenominatorSteps) return 'frac_eq1_n';
      return model.needsTwoStepSimplification ? 'frac_raw_n' : 'frac_n';
    case 'hierarchy': {
      if (model.lines && model.lines.length > 0) {
        for (const line of model.lines) {
          const firstInput = line.tokens.find((t) => t.inputId);
          if (firstInput?.inputId) return firstInput.inputId;
        }
      }
      return 'jer_1';
    }
    case 'direct_numeric':
      return 'direct';
  }
}

export function getOrderedCellIds(model: AlgorithmModel, activeVisual: boolean): string[] {
  const ids: string[] = [];

  if (model.kind === 'vertical_add_sub') {
    // Orden natural de cálculo: derecha a izquierda en la fila de resultado
    for (let i = model.colLabels.length - 1; i >= 0; i -= 1) {
      if (model.colLabels[i] !== ',') ids.push(`res_${i}`);
    }
    return ids;
  }

  if (model.kind === 'repeated_add') {
    for (let g = 0; g < model.groups; g += 1) ids.push(`rep_${g}`);
    ids.push('rep_total');
    return ids;
  }

  if (model.kind === 'vertical_mult') {
    if (activeVisual && model.subAreas.length > 0) {
      model.subAreas.forEach((sa) => ids.push(`subarea_${sa.key}`));
    }
    if (model.isTwoDigitMultiplier) {
      model.partialRows.forEach((pr) => {
        const { startCol, endCol } = getPartialRowInputRange(pr, model.colLabels.length);
        for (let i = endCol; i >= startCol; i -= 1) {
          if (pr.expectedDigits[i] !== '·') ids.push(`${pr.id}_${i}`);
        }
      });
    }
    const resStartCol = getMultResultStartCol(model);
    for (let i = model.colLabels.length - 1; i >= resStartCol; i -= 1) {
      if (model.colLabels[i] !== ',') ids.push(`res_${i}`);
    }
    return ids;
  }

  if (model.kind === 'spanish_division') {
    model.quotientDigits.forEach((_, i) => ids.push(`div_q_${i}`));
    model.steps.forEach((st) => {
      for (let c = st.startCol; c <= st.endCol; c += 1) {
        ids.push(`div_s_${st.stepIndex}_${c}`);
      }
    });
    return ids;
  }

  if (model.kind === 'proof_division') return ['proof_prod', 'proof_d'];

  if (model.kind === 'place_value') {
    model.colLabels.forEach((lbl, i) => {
      if (lbl !== ',') ids.push(`pv_${i}`);
    });
    return ids;
  }

  if (model.kind === 'fraction_input') {
    if (model.needsCommonDenominatorSteps) {
      return model.needsTwoStepSimplification
        ? [
            'frac_eq1_n',
            'frac_eq1_d',
            'frac_eq2_n',
            'frac_eq2_d',
            'frac_raw_n',
            'frac_raw_d',
            'frac_n',
            'frac_d',
          ]
        : ['frac_eq1_n', 'frac_eq1_d', 'frac_eq2_n', 'frac_eq2_d', 'frac_n', 'frac_d'];
    }
    return model.needsTwoStepSimplification
      ? ['frac_raw_n', 'frac_raw_d', 'frac_n', 'frac_d']
      : ['frac_n', 'frac_d'];
  }
  if (model.kind === 'hierarchy') {
    if (model.lines && model.lines.length > 0) {
      const jerIds: string[] = [];
      model.lines.forEach((line) => {
        line.tokens.forEach((tok) => {
          if (tok.inputId) jerIds.push(tok.inputId);
        });
      });
      if (jerIds.length > 0) return jerIds;
    }
    return ['jer_1', 'jer_2'];
  }
  return ['direct'];
}

function columnHeaderColor(lbl: PlaceColumnLabel, isDarkStage: boolean): string {
  switch (lbl) {
    case 'CM':
      return isDarkStage ? 'bg-fuchsia-500/20 text-fuchsia-300' : 'bg-fuchsia-100 text-fuchsia-800';
    case 'DM':
      return isDarkStage ? 'bg-violet-500/20 text-violet-300' : 'bg-violet-100 text-violet-800';
    case 'UM':
      return isDarkStage ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-800';
    case 'C':
      return isDarkStage ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-800';
    case 'D':
      return isDarkStage ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-100 text-sky-800';
    case 'U':
      return isDarkStage ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-800';
    case ',':
      return 'text-rose-500 font-black';
    case 'd':
    case 'c':
      return isDarkStage ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-100 text-indigo-800';
  }
}

export const GimnasioAlgorithmBoard: React.FC<GimnasioAlgorithmBoardProps> = ({
  model,
  cells,
  errorCells,
  correctCells = {},
  fractionInlineHint = null,
  unlockedBorrowCols = {},
  activeCellId,
  onSelectCell,
  answered,
  isDarkStage = false,
  activeVisual = true,
  decimalShifted = false,
  andamiajePhase = 'concreto',
}) => {
  const { pick } = useTranslation();

  const cellClass = (
    cellId: string,
    size:
      | 'sm'
      | 'sm-xs'
      | 'carry'
      | 'carry-compact'
      | 'md'
      | 'md-compact'
      | 'md-xs'
      | 'frac-sm'
      | 'frac-md'
      | 'lg' = 'md',
    highlightCue = false
  ) => {
    const isActive = !answered && activeCellId === cellId;
    const isErr = Boolean(errorCells[cellId]);
    const isCorrect = Boolean(correctCells[cellId]);
    const sizeCls =
      size === 'sm-xs'
        ? 'w-6 h-6 sm:w-7 sm:h-7 text-[10px] sm:text-xs rounded-md sm:rounded-lg'
        : size === 'sm'
        ? 'w-7 h-7 text-xs rounded-lg'
        : size === 'carry-compact'
        ? 'min-w-[2rem] sm:min-w-[2.35rem] h-7 sm:h-8 px-0.5 sm:px-1 text-xs sm:text-sm rounded-md sm:rounded-lg'
        : size === 'carry'
        ? 'min-w-[2.5rem] h-8 px-1 text-sm sm:text-base rounded-lg'
        : size === 'md-xs'
        ? 'w-8 h-9 md:w-9 md:h-10 text-base md:text-lg rounded-lg md:rounded-xl'
        : size === 'md-compact'
        ? 'w-9 h-10 md:w-10 md:h-10 text-lg rounded-xl'
        : size === 'frac-sm'
        ? 'w-10 h-10 sm:w-12 sm:h-11 px-1 text-base sm:text-xl rounded-xl'
        : size === 'frac-md'
        ? 'w-11 h-10 sm:w-12 sm:h-11 px-1 text-base sm:text-xl rounded-xl'
        : size === 'lg'
        ? 'min-w-[80px] min-h-[44px] px-3 text-xl rounded-xl'
        : 'w-11 h-11 text-xl rounded-xl';

    if (isErr) {
      return `${sizeCls} border-2 font-mono font-black tabular-nums flex items-center justify-center transition-all cursor-pointer ${
        isDarkStage
          ? 'bg-rose-500/25 border-rose-400 text-rose-100 ring-2 ring-rose-500/30'
          : 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-400/40'
      }`;
    }
    if (isCorrect) {
      return `${sizeCls} border-2 font-mono font-black tabular-nums flex items-center justify-center transition-all cursor-pointer ${
        isDarkStage
          ? `bg-emerald-500/25 border-emerald-400 text-emerald-100 ${
              isActive ? 'ring-2 ring-amber-400/70' : 'ring-2 ring-emerald-500/30'
            }`
          : `bg-emerald-50 border-emerald-500 text-emerald-900 ${
              isActive ? 'ring-2 ring-amber-400/70' : 'ring-2 ring-emerald-400/35'
            }`
      }`;
    }
    if (isActive) {
      return `${sizeCls} border-2 font-mono font-black tabular-nums flex items-center justify-center transition-all cursor-pointer ${
        isDarkStage
          ? 'bg-amber-400/20 border-amber-400 text-amber-100 ring-2 ring-amber-400/40'
          : 'bg-amber-50 border-amber-500 text-slate-950 ring-2 ring-amber-400/40'
      }`;
    }
    if (highlightCue) {
      return `${sizeCls} border-2 font-mono font-black tabular-nums flex items-center justify-center transition-all cursor-pointer ${
        isDarkStage
          ? 'bg-amber-500/15 border-amber-400/75 text-amber-200 ring-1 ring-amber-400/35'
          : 'bg-amber-50/90 border-amber-400 text-amber-900 ring-1 ring-amber-300/60'
      }`;
    }
    return `${sizeCls} border-2 font-mono font-black tabular-nums flex items-center justify-center transition-all cursor-pointer ${
      isDarkStage
        ? 'bg-slate-900 border-slate-700 text-slate-100 hover:border-slate-500'
        : 'bg-white border-slate-300 text-slate-900 hover:border-slate-400'
    }`;
  };

  if (model.kind === 'vertical_add_sub') {
    return (
      <VerticalAddSubGrid
        model={model}
        cells={cells}
        onSelectCell={onSelectCell}
        answered={answered}
        isDarkStage={isDarkStage}
        andamiajePhase={andamiajePhase}
        unlockedBorrowCols={unlockedBorrowCols}
        cellClass={cellClass}
      />
    );
  }

  if (model.kind === 'vertical_mult') {
    return (
      <VerticalMultGrid
        model={model}
        cells={cells}
        onSelectCell={onSelectCell}
        answered={answered}
        isDarkStage={isDarkStage}
        andamiajePhase={andamiajePhase}
        cellClass={cellClass}
      />
    );
  }

  if (model.kind === 'spanish_division') {
    return (
      <SpanishDivisionGrid
        model={model}
        cells={cells}
        onSelectCell={onSelectCell}
        answered={answered}
        isDarkStage={isDarkStage}
        activeVisual={activeVisual}
        decimalShifted={decimalShifted}
        cellClass={cellClass}
      />
    );
  }

  if (model.kind === 'repeated_add') {
    return (
      <div className="space-y-2.5 text-center">
        <div className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--stage-muted)' }}>
          {pick({
            es: 'Suma de sumandos iguales',
            eu: 'Batugai berdinen batuketa',
            ca: 'Suma de sumands iguals',
            gl: 'Suma de sumandos iguais',
          })}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {Array.from({ length: model.groups }).map((_, gIdx) => (
            <React.Fragment key={gIdx}>
              {gIdx > 0 && <span className="text-base font-black">+</span>}
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell(`rep_${gIdx}`)}
                className={`${cellClass(`rep_${gIdx}`, 'md')} !w-12`}
              >
                {cells[`rep_${gIdx}`] || '·'}
              </button>
            </React.Fragment>
          ))}
          <span className="text-lg font-black px-1">=</span>
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell('rep_total')}
            className={`${cellClass('rep_total', 'lg')} !min-w-[68px]`}
          >
            {cells['rep_total'] || '?'}
          </button>
        </div>
      </div>
    );
  }

  if (model.kind === 'proof_division') {
    return (
      <div className="space-y-3 text-center">
        <div className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--stage-muted)' }}>
          D = d × c + r
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono font-black text-base sm:text-lg">
          <span>{model.divisor} × {model.quotient} =</span>
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell('proof_prod')}
            className={`${cellClass('proof_prod', 'lg')} !min-w-[78px]`}
          >
            {cells['proof_prod'] || '?'}
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono font-black text-base sm:text-lg">
          <span>+ {model.remainder} =</span>
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell('proof_d')}
            className={`${cellClass('proof_d', 'lg')} !min-w-[84px]`}
          >
            {cells['proof_d'] || 'D'}
          </button>
        </div>
      </div>
    );
  }

  if (model.kind === 'place_value') {
    return (
      <div className="space-y-2.5">
        <div className="text-xs font-black uppercase tracking-wider text-center" style={{ color: 'var(--stage-muted)' }}>
          {pick({
            es: 'Escribe cada cifra en su posición',
            eu: 'Idatzi zifra bakoitza bere posizioan',
            ca: 'Escriu cada xifra a la seva posició',
            gl: 'Escribe cada cifra na súa posición',
          })}
        </div>
        <div className="flex items-center justify-center gap-1.5">
          {model.colLabels.map((lbl, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className={`px-2 py-0.5 rounded text-[11px] font-black font-mono ${columnHeaderColor(lbl, isDarkStage)}`}>
                {lbl}
              </div>
              {lbl === ',' ? (
                <div className="w-4 h-11 flex items-center justify-center text-2xl font-black text-rose-500">,</div>
              ) : (
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => onSelectCell(`pv_${idx}`)}
                  className={cellClass(`pv_${idx}`, 'md')}
                >
                  {cells[`pv_${idx}`] || ''}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (model.kind === 'fraction_input') {
    if (model.needsCommonDenominatorSteps && model.formulaOperands) {
      const opSymbol = model.formulaOperands.op === '-' ? '−' : '+';
      const hasSimp = Boolean(model.needsTwoStepSimplification);
      const fracSize = hasSimp ? 'frac-sm' : 'frac-md';
      const barWidthCls = hasSimp ? 'w-10 sm:w-12' : 'w-11 sm:w-12';
      const resNId = hasSimp ? 'frac_raw_n' : 'frac_n';
      const resDId = hasSimp ? 'frac_raw_d' : 'frac_d';

      const renderFracBox = (
        nId: string,
        dId: string,
        nLabel: string,
        dLabel: string
      ) => (
        <div className="flex flex-col items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell(nId)}
            aria-label={nLabel}
            className={cellClass(nId, fracSize)}
          >
            {cells[nId] || <span className="opacity-30 text-sm">n</span>}
          </button>
          <div className={`${barWidthCls} h-1 rounded-full ${isDarkStage ? 'bg-slate-400' : 'bg-slate-800'}`} />
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell(dId)}
            aria-label={dLabel}
            className={cellClass(dId, fracSize)}
          >
            {cells[dId] || <span className="opacity-30 text-sm">d</span>}
          </button>
        </div>
      );

      return (
        <div className="flex flex-col items-center justify-center w-full py-0.5">
          <div className="flex flex-nowrap items-stretch justify-center gap-1 sm:gap-2 max-w-full">
            {/* Grupo 1: Fracciones equivalentes (denominador común) */}
            <div
              className={`flex flex-col items-center rounded-xl border px-1.5 py-1 sm:px-2.5 sm:py-1.5 ${
                isDarkStage
                  ? 'border-slate-700/75 bg-slate-800/40'
                  : 'border-slate-200 bg-slate-50/90'
              }`}
            >
              <div className="min-h-[24px] sm:min-h-[20px] flex items-center justify-center mb-1">
                <span
                  className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-center leading-tight max-w-[120px] sm:max-w-none"
                  style={{ color: 'var(--stage-muted)' }}
                >
                  {pick({
                    es: 'Fracciones equivalentes (denominador común)',
                    eu: 'Zatiki baliokideak (izendatzaile komuna)',
                    ca: 'Fraccions equivalents (denominador comú)',
                    gl: 'Fraccións equivalentes (denominador común)',
                  })}
                </span>
              </div>
              <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5">
                {renderFracBox(
                  'frac_eq1_n',
                  'frac_eq1_d',
                  'Numerador equivalente primera fracción',
                  'Denominador común primera fracción'
                )}
                <span
                  className="text-lg sm:text-2xl font-black font-mono select-none px-0.5"
                  style={{ color: 'var(--stage-muted)' }}
                >
                  {opSymbol}
                </span>
                {renderFracBox(
                  'frac_eq2_n',
                  'frac_eq2_d',
                  'Numerador equivalente segunda fracción',
                  'Denominador común segunda fracción'
                )}
              </div>
            </div>

            {/* Signo = alineado verticalmente */}
            <div className="flex flex-col items-center py-1 sm:py-1.5 shrink-0">
              <div className="min-h-[24px] sm:min-h-[20px] mb-1" />
              <div className="flex-1 flex items-center justify-center">
                <span
                  className="text-lg sm:text-2xl font-black font-mono select-none"
                  style={{ color: 'var(--stage-muted)' }}
                >
                  =
                </span>
              </div>
            </div>

            {/* Bloque Resultado */}
            <div className="flex flex-col items-center py-1 sm:py-1.5 shrink-0">
              <div className="min-h-[24px] sm:min-h-[20px] flex items-center justify-center mb-1">
                <span
                  className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider leading-tight"
                  style={{ color: 'var(--stage-muted)' }}
                >
                  {pick({
                    es: 'Resultado',
                    eu: 'Emaitza',
                    ca: 'Resultat',
                    gl: 'Resultado',
                  })}
                </span>
              </div>
              {renderFracBox(
                resNId,
                resDId,
                'Numerador del resultado',
                'Denominador del resultado'
              )}
            </div>

            {/* Opcional: Bloque Simplificada */}
            {hasSimp && (
              <>
                <div className="flex flex-col items-center py-1 sm:py-1.5 shrink-0">
                  <div className="min-h-[24px] sm:min-h-[20px] mb-1" />
                  <div className="flex-1 flex items-center justify-center">
                    <span
                      className="text-lg sm:text-2xl font-black font-mono select-none"
                      style={{ color: 'var(--stage-muted)' }}
                    >
                      =
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-center py-1 sm:py-1.5 shrink-0">
                  <div className="min-h-[24px] sm:min-h-[20px] flex items-center justify-center mb-1">
                    <span
                      className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider leading-tight"
                      style={{ color: 'var(--stage-muted)' }}
                    >
                      {pick({
                        es: 'Simplificada',
                        eu: 'Sinplifikatua',
                        ca: 'Simplificada',
                        gl: 'Simplificada',
                      })}
                    </span>
                  </div>
                  {renderFracBox(
                    'frac_n',
                    'frac_d',
                    'Numerador simplificado',
                    'Denominador simplificado'
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      );
    }

    if (model.needsTwoStepSimplification) {
      return (
        <div className="flex flex-col items-center gap-2.5 py-1 w-full">
          <div className="text-xs font-black uppercase tracking-wider text-center" style={{ color: 'var(--stage-muted)' }}>
            {pick({
              es: 'Escribe el resultado y simplifícalo',
              eu: 'Idatzi emaitza eta sinplifikatu',
              ca: 'Escriu el resultat i simplifica’l',
              gl: 'Escribe o resultado e simplifícao',
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
            {/* Bloque 1: Resultado directo */}
            <div className="flex flex-col items-center gap-1.5">
              <span
                className="text-[11px] font-black uppercase tracking-wider"
                style={{ color: 'var(--stage-muted)' }}
              >
                {pick({
                  es: 'Resultado',
                  eu: 'Emaitza',
                  ca: 'Resultat',
                  gl: 'Resultado',
                })}
              </span>
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell('frac_raw_n')}
                aria-label="Numerador del resultado directo"
                className={`${cellClass('frac_raw_n', 'lg')} !min-w-[68px] sm:!min-w-[78px]`}
              >
                {cells['frac_raw_n'] || <span className="opacity-35">n</span>}
              </button>
              <div className={`w-20 sm:w-22 h-1 rounded-full ${isDarkStage ? 'bg-slate-400' : 'bg-slate-800'}`} />
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell('frac_raw_d')}
                aria-label="Denominador del resultado directo"
                className={`${cellClass('frac_raw_d', 'lg')} !min-w-[68px] sm:!min-w-[78px]`}
              >
                {cells['frac_raw_d'] || <span className="opacity-35">d</span>}
              </button>
            </div>

            <span className="mt-5 text-2xl sm:text-3xl font-black font-mono select-none" style={{ color: 'var(--stage-muted)' }}>
              =
            </span>

            {/* Bloque 2: Fracción simplificada */}
            <div className="flex flex-col items-center gap-1.5">
              <span
                className="text-[11px] font-black uppercase tracking-wider"
                style={{ color: 'var(--stage-muted)' }}
              >
                {pick({
                  es: 'Simplificada',
                  eu: 'Sinplifikatua',
                  ca: 'Simplificada',
                  gl: 'Simplificada',
                })}
              </span>
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell('frac_n')}
                aria-label="Numerador simplificado"
                className={`${cellClass('frac_n', 'lg')} !min-w-[68px] sm:!min-w-[78px]`}
              >
                {cells['frac_n'] || <span className="opacity-35">n</span>}
              </button>
              <div className={`w-20 sm:w-22 h-1 rounded-full ${isDarkStage ? 'bg-slate-400' : 'bg-slate-800'}`} />
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell('frac_d')}
                aria-label="Denominador simplificado"
                className={`${cellClass('frac_d', 'lg')} !min-w-[68px] sm:!min-w-[78px]`}
              >
                {cells['frac_d'] || <span className="opacity-35">d</span>}
              </button>
            </div>

            {fractionInlineHint && (
              <div
                className={`mt-3 sm:mt-5 max-w-[230px] rounded-xl border px-3 py-2 text-xs font-bold leading-snug text-left ${
                  isDarkStage
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                {fractionInlineHint}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-2 py-1">
        <div className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--stage-muted)' }}>
          {pick({
            es: 'Escribe la fracción',
            eu: 'Idatzi zatikia',
            ca: 'Escriu la fracció',
            gl: 'Escribe a fracción',
          })}
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell('frac_n')}
            aria-label="Numerador"
            className={`${cellClass('frac_n', 'lg')} !min-w-[80px]`}
          >
            {cells['frac_n'] || 'n'}
          </button>
          <div className={`w-24 h-1 rounded-full ${isDarkStage ? 'bg-slate-400' : 'bg-slate-800'}`} />
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell('frac_d')}
            aria-label="Denominador"
            className={`${cellClass('frac_d', 'lg')} !min-w-[80px]`}
          >
            {cells['frac_d'] || 'd'}
          </button>
        </div>
      </div>
    );
  }

  if (model.kind === 'hierarchy') {
    if (model.lines && model.lines.length > 0) {
      return (
        <div className="w-full max-w-md mx-auto flex flex-col items-center gap-1.5 sm:gap-2 py-0.5 select-none">
          {/* Regla de jerarquía compacta */}
          <div
            className={`text-[10px] sm:text-[11px] font-black tracking-tight px-2.5 py-0.5 rounded-lg border text-center ${
              isDarkStage
                ? 'bg-slate-800/70 border-slate-700 text-amber-300'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {pick({
              es: '1.º Paréntesis ( ) → 2.º × / ÷ → 3.º + / −',
              eu: '1. Parentesiak ( ) → 2. × / ÷ → 3. + / −',
              ca: '1r Parèntesis ( ) → 2n × / ÷ → 3r + / −',
              gl: '1.º Parénteses ( ) → 2.º × / ÷ → 3.º + / −',
            })}
          </div>

          {/* Expresión original */}
          <div className="text-base sm:text-xl font-black font-mono tabular-nums tracking-tight text-center">
            {model.expression}
          </div>

          {/* Cascada paso a paso */}
          <div
            className={`w-full rounded-xl border px-2.5 py-1.5 sm:px-3 sm:py-2 space-y-1.5 ${
              isDarkStage
                ? 'bg-slate-900/60 border-slate-700/80'
                : 'bg-slate-50/90 border-slate-200'
            }`}
          >
            {model.lines.map((line) => {
              const isFinalLine = line.tokens.some((t) => t.inputId === 'jer_final');
              return (
                <div
                  key={line.id}
                  className={`flex items-center justify-between gap-2 ${
                    isFinalLine ? 'pt-1.5 border-t' : ''
                  }`}
                  style={isFinalLine ? { borderColor: 'var(--stage-border-subtle)' } : undefined}
                >
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-black font-mono shrink-0 min-w-[34px] text-center ${
                      isFinalLine
                        ? isDarkStage
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-emerald-100 text-emerald-800'
                        : isDarkStage
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {line.ruleLabel}
                  </span>

                  <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-1.5 flex-1 font-mono font-black text-sm sm:text-base tabular-nums">
                    {line.tokens.map((tok, tIdx) => {
                      if (tok.inputId) {
                        const isFinal = tok.inputId === 'jer_final';
                        return (
                          <button
                            key={tok.inputId}
                            type="button"
                            disabled={answered}
                            onClick={() => onSelectCell(tok.inputId!)}
                            aria-label={isFinal ? 'Resultado final' : `Paso ${line.ruleLabel}`}
                            className={`${cellClass(
                              tok.inputId,
                              isFinal ? 'md' : 'md-compact'
                            )} ${isFinal ? '!w-auto !min-w-[60px] sm:!min-w-[70px] !px-2.5' : '!w-auto !min-w-[46px] sm:!min-w-[54px] !px-2'}`}
                          >
                            {cells[tok.inputId] || <span className="opacity-35">?</span>}
                          </button>
                        );
                      }
                      return (
                        <span key={`${line.id}_t_${tIdx}`} className="select-none">
                          {tok.text}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[10px] font-bold text-center opacity-70" style={{ color: 'var(--stage-muted)' }}>
            {pick({
              es: 'Completa paso a paso o escribe solo el resultado final',
              eu: 'Osatu urratsez urrats edo idatzi azken emaitza bakarrik',
              ca: 'Completa pas a pas o escriu només el resultat final',
              gl: 'Completa paso a paso ou escribe só o resultado final',
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-black" style={{ color: 'var(--stage-muted)' }}>
            1.º {model.firstStepLabel} =
          </span>
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell('jer_1')}
            className={`${cellClass('jer_1', 'lg')} !min-w-[78px]`}
          >
            {cells['jer_1'] || '?'}
          </button>
        </div>
        <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t" style={{ borderColor: 'var(--stage-border-subtle)' }}>
          <span className="text-sm font-black font-mono">{model.expression} =</span>
          <button
            type="button"
            disabled={answered}
            onClick={() => onSelectCell('jer_2')}
            className={`${cellClass('jer_2', 'lg')} !min-w-[90px]`}
          >
            {cells['jer_2'] || '?'}
          </button>
        </div>
      </div>
    );
  }

  // direct_numeric
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-2">
      {model.equationPrefix && (
        <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-center">
          {model.equationPrefix}
        </div>
      )}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          disabled={answered}
          onClick={() => onSelectCell('direct')}
          className={`${cellClass('direct', 'lg')} !min-w-[130px] !min-h-[54px] !text-2xl`}
        >
          {cells['direct'] || <span className="opacity-35">?</span>}
        </button>
        {model.suffix && <span className="text-2xl font-black font-mono">{model.suffix}</span>}
      </div>
    </div>
  );
};

/* ============================================================================
 * SUBCOMPONENTE: ALGORITMO VERTICAL SUMA Y RESTA
 * ========================================================================== */
const VerticalAddSubGrid: React.FC<{
  model: VerticalAddSubModel;
  cells: Record<string, string>;
  onSelectCell: (cellId: string) => void;
  answered: boolean;
  isDarkStage: boolean;
  andamiajePhase: 'concreto' | 'pictorico' | 'abstracto';
  unlockedBorrowCols: Record<string, boolean>;
  cellClass: (
    cellId: string,
    size?: 'sm' | 'sm-xs' | 'carry' | 'carry-compact' | 'md' | 'md-compact' | 'md-xs' | 'lg',
    highlightCue?: boolean
  ) => string;
}> = ({ model, cells, onSelectCell, answered, isDarkStage, andamiajePhase, unlockedBorrowCols, cellClass }) => {
  const { pick } = useTranslation();
  const cols = model.colLabels.length;
  const isUltraCompact = cols >= 6;
  const isCompact = cols >= 5;
  const carrySize: 'carry' | 'carry-compact' = isCompact ? 'carry-compact' : 'carry';
  const resSize: 'md' | 'md-compact' | 'md-xs' = isUltraCompact
    ? 'md-xs'
    : isCompact
    ? 'md-compact'
    : 'md';
  const operatorColWidth = isUltraCompact ? '18px' : isCompact ? '20px' : '28px';
  const digitTextCls = isUltraCompact
    ? 'text-base sm:text-2xl'
    : isCompact
    ? 'text-lg sm:text-2xl'
    : 'text-xl sm:text-2xl';
  const headerCls = isCompact
    ? 'py-0.5 px-0.5 sm:px-1 text-[10px] sm:text-[11px] whitespace-nowrap'
    : 'py-0.5 px-1 text-[11px]';

  return (
    <div className="w-full max-w-full flex flex-col items-center gap-1.5 select-none">
      <div className="text-[11px] font-bold text-center" style={{ color: 'var(--stage-muted)' }}>
        {pick({
          es: 'Toca la casilla de llevada o resultado y escribe cifra a cifra',
          eu: 'Ukitu bururako edo emaitzaren laukia eta idatzi zifraz zifra',
          ca: 'Toca la casella de portar-ne o resultat i escriu xifra a xifra',
          gl: 'Toca a casa de levada ou resultado e escribe cifra a cifra',
        })}
      </div>

      <div
        className={`grid items-center justify-center max-w-full ${
          isCompact ? 'gap-0.5 sm:gap-1' : 'gap-1'
        }`}
        style={{
          gridTemplateColumns: isCompact
            ? `${operatorColWidth} repeat(${cols}, minmax(0, 1fr))`
            : `28px repeat(${cols}, minmax(0, auto))`,
        }}
      >
        {/* Cabeceras posicionales */}
        <div />
        {model.colLabels.map((lbl, i) => (
          <div
            key={`hdr_${i}`}
            className={`text-center rounded font-black font-mono ${headerCls} ${columnHeaderColor(
              lbl,
              isDarkStage
            )}`}
          >
            {lbl}
          </div>
        ))}

        {/* Fila de llevadas / canjes */}
        <div className="text-[10px] font-black opacity-50 text-right pr-0.5 sm:pr-1">
          {model.op === '+' ? '↑' : '⇄'}
        </div>
        {model.colLabels.map((lbl, i) => {
          if (lbl === ',') return <div key={`c_${i}`} />;
          const subSt = model.op === '−' ? model.subBorrowChain?.[i] : null;
          const typedCarry = cells[`carry_${i}`] || '';
          const autoResolvedVal =
            answered && model.op === '−' && !typedCarry
              ? subSt?.borrowedFromLeft
                ? subSt.effectiveTop
                : subSt?.lentToRight && subSt.reducedDigit !== null
                ? subSt.reducedDigit
                : null
              : null;
          const needsBorrowCue =
            model.op === '−'
              ? Boolean(subSt?.lentToRight || subSt?.borrowedFromLeft)
              : model.expectedCarries[i] !== null;
          const isUnlockedCue = Boolean(unlockedBorrowCols[lbl]);
          return (
            <div key={`c_${i}`} className="flex justify-center">
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell(`carry_${i}`)}
                aria-label={`Llevada ${lbl}`}
                className={cellClass(
                  `carry_${i}`,
                  carrySize,
                  !answered &&
                    !typedCarry &&
                    (isUnlockedCue || (andamiajePhase === 'concreto' && needsBorrowCue))
                )}
              >
                {typedCarry || (autoResolvedVal !== null ? <span className="opacity-55">{autoResolvedVal}</span> : '')}
              </button>
            </div>
          );
        })}

        {/* Operando A */}
        <div />
        {model.topDigits.map((d, i) => {
          const subSt = model.op === '−' ? model.subBorrowChain?.[i] : null;
          const hasBorrowNote = Boolean((cells[`carry_${i}`] || '').trim());
          const isCrossed =
            model.op === '−' &&
            d !== '' &&
            Boolean(subSt?.lentToRight || subSt?.borrowedFromLeft) &&
            (answered || hasBorrowNote);
          return (
            <div
              key={`t_${i}`}
              className={`relative text-center font-mono font-black tabular-nums py-0.5 ${digitTextCls} ${
                model.colLabels[i] === ',' ? 'text-rose-500 px-0.5' : ''
              }`}
            >
              <span className={isCrossed ? 'line-through decoration-rose-500 decoration-2 opacity-55' : ''}>
                {d || ''}
              </span>
            </div>
          );
        })}

        {/* Operando C (opcional: suma de 3 sumandos) */}
        {model.middleDigits && (
          <>
            <div className={`text-center font-black text-amber-500 ${isCompact ? 'text-base sm:text-xl' : 'text-lg sm:text-xl'}`}>
              +
            </div>
            {model.middleDigits.map((d, i) => (
              <div
                key={`m_${i}`}
                className={`text-center font-mono font-black tabular-nums ${model.middleDigits ? 'py-0' : 'py-0.5'} ${digitTextCls} ${
                  model.colLabels[i] === ',' ? 'text-rose-500 px-0.5' : ''
                }`}
              >
                {d || ''}
              </div>
            ))}
          </>
        )}

        {/* Operando B */}
        <div className={`text-center font-black text-amber-500 ${isCompact ? 'text-base sm:text-2xl' : 'text-xl sm:text-2xl'}`}>
          {model.op}
        </div>
        {model.bottomDigits.map((d, i) => (
          <div
            key={`b_${i}`}
            className={`text-center font-mono font-black tabular-nums py-0.5 ${digitTextCls} ${
              model.colLabels[i] === ',' ? 'text-rose-500 px-0.5' : ''
            }`}
          >
            {d || ''}
          </div>
        ))}

        {/* Línea horizontal del algoritmo */}
        <div className={`col-span-full h-0.5 my-0.5 rounded-full ${isDarkStage ? 'bg-slate-500' : 'bg-slate-800'}`} />

        {/* Fila de resultado editable */}
        <div className="text-right font-black text-sm opacity-50 pr-0.5 sm:pr-1">=</div>
        {model.colLabels.map((lbl, i) =>
          lbl === ',' ? (
            <div key={`r_${i}`} className="text-center text-2xl font-black text-rose-500 px-0.5">
              ,
            </div>
          ) : (
            <div key={`r_${i}`} className="flex justify-center">
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell(`res_${i}`)}
                aria-label={`Resultado ${lbl}`}
                className={cellClass(`res_${i}`, resSize)}
              >
                {cells[`res_${i}`] || ''}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * SUBCOMPONENTE: ALGORITMO VERTICAL MULTIPLICACIÓN (1 Y 2 CIFRAS + DECIMALES)
 * ========================================================================== */
const VerticalMultGrid: React.FC<{
  model: VerticalMultModel;
  cells: Record<string, string>;
  onSelectCell: (cellId: string) => void;
  answered: boolean;
  isDarkStage: boolean;
  andamiajePhase: 'concreto' | 'pictorico' | 'abstracto';
  cellClass: (
    cellId: string,
    size?: 'sm' | 'sm-xs' | 'md' | 'md-compact' | 'md-xs' | 'lg',
    highlightCue?: boolean
  ) => string;
}> = ({ model, cells, onSelectCell, answered, isDarkStage, andamiajePhase, cellClass }) => {
  const cols = model.colLabels.length;
  const isUltraCompact = cols >= 6;
  const isCompact = cols >= 5;
  const cellSizeVariant: 'md' | 'md-compact' | 'md-xs' = isUltraCompact
    ? 'md-xs'
    : isCompact
    ? 'md-compact'
    : 'md';
  const shiftBoxSizeCls = isUltraCompact
    ? 'w-8 h-9 md:w-9 md:h-10 rounded-lg md:rounded-xl text-sm md:text-base'
    : isCompact
    ? 'w-9 h-10 md:w-10 md:h-10 rounded-xl text-base'
    : 'w-11 h-11 rounded-xl text-base';
  const operatorColWidth = isUltraCompact ? '18px' : isCompact ? '20px' : '24px';
  const factorTextCls = isUltraCompact
    ? 'text-base md:text-xl'
    : isCompact
    ? 'text-lg md:text-2xl'
    : 'text-xl md:text-2xl';
  const headerCls = isCompact
    ? 'py-0.5 px-0.5 sm:px-1 text-[10px] sm:text-[11px] whitespace-nowrap'
    : 'py-0.5 px-1 text-[11px]';
  const resStartCol = getMultResultStartCol(model);

  return (
    <div className="w-full max-w-full flex flex-col items-center gap-1 select-none">
      <div
        className={`grid items-center justify-center max-w-full ${
          isCompact ? 'gap-0.5 sm:gap-1' : 'gap-1'
        }`}
        style={{ gridTemplateColumns: `${operatorColWidth} repeat(${cols}, minmax(0, auto))` }}
      >
        {/* Cabeceras posicionales */}
        <div />
        {model.colLabels.map((lbl, i) => (
          <div
            key={`mhdr_${i}`}
            className={`text-center rounded font-black font-mono ${headerCls} ${columnHeaderColor(
              lbl,
              isDarkStage
            )}`}
          >
            {lbl}
          </div>
        ))}

        {/* Llevadas solo en 1 cifra */}
        {!model.isTwoDigitMultiplier && (
          <>
            <div className="text-[10px] font-black opacity-50 text-right pr-0.5 sm:pr-1">↑</div>
            {model.colLabels.map((lbl, i) =>
              lbl === ',' ? (
                <div key={`mc_${i}`} />
              ) : (
                <div key={`mc_${i}`} className="flex justify-center">
                  <button
                    type="button"
                    disabled={answered}
                    onClick={() => onSelectCell(`carry_${i}`)}
                    aria-label={`Llevada ${lbl}`}
                    className={cellClass(
                      `carry_${i}`,
                      'sm',
                      andamiajePhase === 'concreto' &&
                        !answered &&
                        model.expectedCarries[i] !== null &&
                        !(cells[`carry_${i}`] || '')
                    )}
                  >
                    {cells[`carry_${i}`] || ''}
                  </button>
                </div>
              )
            )}
          </>
        )}

        {/* Factor A */}
        <div />
        {model.topDigits.map((d, i) => (
          <div
            key={`mt_${i}`}
            className={`text-center font-mono font-black tabular-nums ${factorTextCls} ${
              model.colLabels[i] === ',' ? 'text-rose-500' : ''
            }`}
          >
            {d || ''}
          </div>
        ))}

        {/* Factor B */}
        <div className={`text-center font-black text-amber-500 ${isCompact ? 'text-base sm:text-xl' : 'text-lg sm:text-xl'}`}>
          ×
        </div>
        {model.bottomDigits.map((d, i) => (
          <div key={`mb_${i}`} className={`text-center font-mono font-black tabular-nums ${factorTextCls}`}>
            {d || ''}
          </div>
        ))}

        <div className={`col-span-full h-0.5 my-0.5 rounded-full ${isDarkStage ? 'bg-slate-500' : 'bg-slate-800'}`} />

        {/* Filas de productos parciales para 2 o más cifras */}
        {model.isTwoDigitMultiplier &&
          model.partialRows.map((pr, rIdx) => {
            const { startCol, endCol } = getPartialRowInputRange(pr, cols);
            return (
              <React.Fragment key={pr.id}>
                <div className="text-center font-black text-xs opacity-60">
                  {rIdx === model.partialRows.length - 1 ? '+' : ''}
                </div>
                {model.colLabels.map((lbl, colIdx) => {
                  if (pr.expectedDigits[colIdx] === '·') {
                    return (
                      <div key={`${pr.id}_${colIdx}`} className="flex justify-center">
                        <div
                          title="Columna desplazada"
                          className={`${shiftBoxSizeCls} border border-dashed flex items-center justify-center font-mono font-black opacity-45 ${
                            isDarkStage ? 'border-slate-700 bg-slate-900/50' : 'border-slate-300 bg-slate-100'
                          }`}
                        >
                          ·
                        </div>
                      </div>
                    );
                  }
                  if (colIdx < startCol || colIdx > endCol) {
                    return <div key={`${pr.id}_${colIdx}`} />;
                  }
                  return (
                    <div key={`${pr.id}_${colIdx}`} className="flex justify-center">
                      <button
                        type="button"
                        disabled={answered}
                        onClick={() => onSelectCell(`${pr.id}_${colIdx}`)}
                        aria-label={`Producto parcial ${rIdx + 1} ${lbl}`}
                        className={cellClass(`${pr.id}_${colIdx}`, cellSizeVariant)}
                      >
                        {cells[`${pr.id}_${colIdx}`] || ''}
                      </button>
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}

        {model.isTwoDigitMultiplier && (
          <div className={`col-span-full h-0.5 my-0.5 rounded-full ${isDarkStage ? 'bg-slate-500' : 'bg-slate-800'}`} />
        )}

        {/* Resultado final */}
        <div className="text-right font-black text-sm opacity-50 pr-0.5 sm:pr-1">=</div>
        {model.colLabels.map((lbl, i) =>
          lbl === ',' ? (
            <div key={`mr_${i}`} className="text-center text-2xl font-black text-rose-500 px-0.5">
              ,
            </div>
          ) : i < resStartCol ? (
            <div key={`mr_${i}`} />
          ) : (
            <div key={`mr_${i}`} className="flex justify-center">
              <button
                type="button"
                disabled={answered}
                onClick={() => onSelectCell(`res_${i}`)}
                aria-label={`Resultado ${lbl}`}
                className={cellClass(`res_${i}`, cellSizeVariant)}
              >
                {cells[`res_${i}`] || ''}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * SUBCOMPONENTE: CAJITA ESPAÑOLA DE DIVISIÓN (DIVIDENDO | DIVISOR)
 * ========================================================================== */
const SpanishDivisionGrid: React.FC<{
  model: SpanishDivisionModel;
  cells: Record<string, string>;
  onSelectCell: (cellId: string) => void;
  answered: boolean;
  isDarkStage: boolean;
  activeVisual: boolean;
  decimalShifted: boolean;
  cellClass: (cellId: string, size?: 'sm' | 'md' | 'lg') => string;
}> = ({
  model,
  cells,
  onSelectCell,
  answered,
  isDarkStage,
  activeVisual,
  decimalShifted,
  cellClass,
}) => {
  const { pick } = useTranslation();
  const waitingForShift = Boolean(model.requiresDecimalShift && activeVisual && !decimalShifted);
  const displayDividendChars = waitingForShift && model.preShiftDividendText
    ? model.preShiftDividendText.split('')
    : model.dividendDigits;
  const dCols = displayDividendChars.length;
  const totalDivWidthCols = dCols + model.quotientDigits.length;
  const isDenseDiv = totalDivWidthCols >= 7;
  const divCellPx = isDenseDiv ? 30 : 36;
  const divBtnSizeCls = isDenseDiv
    ? '!w-[30px] !h-8 sm:!w-[34px] sm:!h-8 !text-sm sm:!text-base'
    : '!w-[36px] !h-8 sm:!h-9 !text-sm sm:!text-base';

  return (
    <div className="space-y-1 select-none w-full">
      {(model.transformedNote || model.preShiftNote) && (
        <div className="flex justify-center">
          <div className="text-center text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 tabular-nums">
            {waitingForShift ? `${model.preShiftNote}  →  ? ÷ ?` : model.transformedNote}
          </div>
        </div>
      )}

      {waitingForShift ? (
        <div
          className={`text-[11px] font-bold text-center px-2.5 py-1.5 rounded-lg border space-y-0.5 ${
            isDarkStage
              ? 'bg-sky-500/10 border-sky-500/35 text-sky-200'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <div>
            {pick({
              es: `Paso CPA: multiplica dividendo y divisor por ${model.shiftFactor || 10} para eliminar la coma del divisor.`,
              eu: `CPA urratsa: biderkatu zatikizuna eta zatitzailea ${model.shiftFactor || 10}ez zatitzaileko koma kentzeko.`,
              ca: `Pas CPA: multiplica dividend i divisor per ${model.shiftFactor || 10} per eliminar la coma del divisor.`,
              gl: `Paso CPA: multiplica dividendo e divisor por ${model.shiftFactor || 10} para eliminar a coma do divisor.`,
            })}
          </div>
          <div className="opacity-85">
            {pick({
              es: `Pulsa «× ${model.shiftFactor || 10} (quitar comas)» a la izquierda para transformar la división.`,
              eu: `Sakatu ezkerrean «× ${model.shiftFactor || 10} (komak kendu)» zatiketa prestatzeko.`,
              ca: `Prem «× ${model.shiftFactor || 10} (treure comes)» a l’esquerra per transformar la divisió.`,
              gl: `Preme «× ${model.shiftFactor || 10} (quitar comas)» á esquerda para transformar a división.`,
            })}
          </div>
        </div>
      ) : (
        <div className="text-[11px] font-bold text-center leading-tight" style={{ color: 'var(--stage-muted)' }}>
          {pick({
            es: 'Escribe las cifras del cociente (derecha) y los restos parciales bajo el dividendo:',
            eu: 'Idatzi zatidurako zifrak (eskuinean) eta hondar partzialak zatikizunaren azpian:',
            ca: 'Escriu les xifres del quocient (dreta) i els residus parcials sota el dividend:',
            gl: 'Escribe as cifras do cociente (dereita) e os restos parciais baixo o dividendo:',
          })}
        </div>
      )}

      <div
        className={`flex items-start justify-center gap-2 sm:gap-2.5 overflow-x-auto overflow-y-visible py-0.5 transition-opacity duration-200 ${
          waitingForShift ? 'opacity-45 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Lado izquierdo: Dividendo + filas de restos parciales */}
        <div className="space-y-1">
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${dCols}, ${divCellPx}px)` }}
          >
            {displayDividendChars.map((digit, i) => (
              <div
                key={`dd_${i}`}
                className={`h-7 sm:h-8 flex items-center justify-center font-mono font-black text-base sm:text-xl tabular-nums ${
                  digit === ',' ? 'text-rose-500' : ''
                }`}
              >
                {digit}
              </div>
            ))}
          </div>

          {!waitingForShift &&
            model.steps.map((st) => (
              <div
                key={`st_${st.stepIndex}`}
                className="grid gap-1 items-center"
                style={{ gridTemplateColumns: `repeat(${dCols}, ${divCellPx}px)` }}
              >
                {Array.from({ length: dCols }).map((_, c) => {
                  const inRange = c >= st.startCol && c <= st.endCol;
                  if (!inRange) return <div key={c} />;
                  const cellId = `div_s_${st.stepIndex}_${c}`;
                  return (
                    <button
                      key={c}
                      type="button"
                      disabled={answered}
                      onClick={() => onSelectCell(cellId)}
                      aria-label={st.isFinalStep ? 'Resto final' : `Resto parcial ${st.stepIndex + 1}`}
                      className={`${cellClass(cellId, 'md')} ${divBtnSizeCls} ${
                        st.isFinalStep ? 'ring-1 ring-amber-400/50' : ''
                      }`}
                    >
                      {cells[cellId] || ''}
                    </button>
                  );
                })}
              </div>
            ))}
        </div>

        {/* Cajita española: línea vertical + línea horizontal debajo del divisor */}
        <div
          className={`border-l-2 pl-2 sm:pl-2.5 flex flex-col gap-1 ${
            isDarkStage ? 'border-slate-400' : 'border-slate-800'
          }`}
        >
          <div
            className={`border-b-2 pb-0.5 px-1.5 sm:px-2 text-center font-mono font-black text-base sm:text-xl tabular-nums min-w-[52px] sm:min-w-[64px] ${
              isDarkStage ? 'border-slate-400' : 'border-slate-800'
            }`}
          >
            {waitingForShift && model.preShiftDivisorText
              ? model.preShiftDivisorText
              : formatEsNumber(model.divisor)}
          </div>

          {/* Casillas del cociente */}
          <div className="flex items-center justify-center gap-1 pt-0.5">
            {model.quotientDigits.map((_, qIdx) => (
              <button
                key={`q_${qIdx}`}
                type="button"
                disabled={answered || waitingForShift}
                onClick={() => onSelectCell(`div_q_${qIdx}`)}
                aria-label={`Cifra del cociente ${qIdx + 1}`}
                className={`${cellClass(`div_q_${qIdx}`, 'md')} ${divBtnSizeCls}`}
              >
                {waitingForShift ? '' : cells[`div_q_${qIdx}`] || ''}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
