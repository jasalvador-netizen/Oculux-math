import React, { useEffect } from 'react';
import { ArrowRight, Check, Delete } from 'lucide-react';
import { useTranslation } from '../../i18n';

interface GimnasioKeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onNext?: () => void;
  onNavigate?: (dir: 'prev' | 'next') => void;
  answered: boolean;
  allowComma?: boolean;
  isDarkStage?: boolean;
  disabled?: boolean;
  isLastChallenge?: boolean;
  listenKeyboard?: boolean;
  /** 'auto' usa breakpoint md:; 'mobile' renderiza solo teclado 2x6; 'desktop' renderiza solo 3 cols + Comprobar */
  variant?: 'auto' | 'mobile' | 'desktop';
  /** Reduce ligeramente altura en escritorio cuando convive con el panel visual (h-10 vs h-11) */
  compactDesktop?: boolean;
}

export const GimnasioKeypad: React.FC<GimnasioKeypadProps> = ({
  onDigit,
  onBackspace,
  onSubmit,
  onNext,
  onNavigate,
  answered,
  allowComma = false,
  isDarkStage = false,
  disabled = false,
  isLastChallenge = false,
  listenKeyboard = false,
  variant = 'auto',
  compactDesktop = false,
}) => {
  const { pick } = useTranslation();

  useEffect(() => {
    if (!listenKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.isContentEditable)) return;

      if (answered) {
        if (e.key === 'Enter') {
          e.preventDefault();
          onNext?.();
        }
        return;
      }

      if (disabled) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        onDigit(e.key);
      } else if ((e.key === ',' || e.key === '.') && allowComma) {
        e.preventDefault();
        onDigit(',');
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        onBackspace();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate?.('prev');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate?.('next');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [allowComma, answered, disabled, listenKeyboard, onBackspace, onDigit, onNavigate, onNext, onSubmit]);

  const checkLabel = pick({
    es: 'Comprobar',
    eu: 'Egiaztatu',
    ca: 'Comprova',
    gl: 'Comprobar',
  });
  const clearLabel = pick({
    es: 'Borrar',
    eu: 'Ezabatu',
    ca: 'Esborra',
    gl: 'Borrar',
  });
  const nextLabel = isLastChallenge
    ? pick({ es: 'Ver resultado', eu: 'Ikusi emaitza', ca: 'Veure resultat', gl: 'Ver resultado' })
    : pick({ es: 'Siguiente reto', eu: 'Hurrengo erronka', ca: 'Següent repte', gl: 'Seguinte reto' });

  const keyBaseCls = isDarkStage
    ? 'bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border-slate-600 text-slate-100'
    : 'bg-white hover:bg-slate-50 active:bg-slate-100 border-slate-300 text-slate-900 shadow-xs';

  const delCls = isDarkStage
    ? 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/40 text-rose-200'
    : 'bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-800';

  if (answered) {
    return (
      <div className="w-full">
        <button
          type="button"
          onClick={onNext}
          className="w-full h-11 px-4 rounded-xl border border-b-2 bg-amber-400 hover:bg-amber-300 border-amber-600 text-slate-950 font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <span>{nextLabel}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    );
  }

  const desktopKeyHeight = compactDesktop ? 'h-10' : 'h-11';
  const showMobileBlock = variant === 'mobile' || variant === 'auto';
  const showDesktopBlock = variant === 'desktop' || variant === 'auto';

  const mobileWrapperCls = variant === 'auto' ? 'md:hidden space-y-1.5' : 'space-y-1.5';
  const desktopWrapperCls = variant === 'auto' ? 'hidden md:block space-y-2' : 'space-y-2';

  return (
    <div className="w-full select-none">
      {/* DISEÑO MÓVIL COMPACTO: 2 filas de 6 botones (h-11) */}
      {showMobileBlock && (
        <div className={mobileWrapperCls}>
          <div className="grid grid-cols-6 gap-1.5">
            {['1', '2', '3', '4', '5'].map((d) => (
              <button
                key={d}
                type="button"
                disabled={disabled}
                onClick={() => onDigit(d)}
                className={`h-11 rounded-xl border font-mono font-black text-base transition-transform active:scale-95 cursor-pointer ${keyBaseCls}`}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              disabled={disabled}
              onClick={onBackspace}
              aria-label={clearLabel}
              title={clearLabel}
              className={`h-11 rounded-xl border font-black text-xs flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${delCls}`}
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          <div className={allowComma ? 'grid grid-cols-7 gap-1' : 'grid grid-cols-6 gap-1.5'}>
            {['6', '7', '8', '9', '0'].map((d) => (
              <button
                key={d}
                type="button"
                disabled={disabled}
                onClick={() => onDigit(d)}
                className={`h-11 rounded-xl border font-mono font-black text-base transition-transform active:scale-95 cursor-pointer ${keyBaseCls}`}
              >
                {d}
              </button>
            ))}
            {allowComma && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onDigit(',')}
                aria-label="Coma decimal"
                className={`h-11 rounded-xl border font-mono font-black text-lg transition-transform active:scale-95 cursor-pointer ${keyBaseCls}`}
              >
                ,
              </button>
            )}
            <button
              type="button"
              disabled={disabled}
              onClick={onSubmit}
              aria-label={checkLabel}
              title={checkLabel}
              className="h-11 rounded-xl border border-b-2 bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white font-black text-sm flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
            >
              <Check className="w-5 h-5 stroke-[2.75]" />
            </button>
          </div>
        </div>
      )}

      {/* DISEÑO TABLET HORIZONTAL Y ESCRITORIO: 3 columnas (1-9, 0, Borrar) + Comprobar debajo */}
      {showDesktopBlock && (
        <div className={desktopWrapperCls}>
          <div className="grid grid-cols-3 gap-1.5">
            {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((d) => (
              <button
                key={d}
                type="button"
                disabled={disabled}
                onClick={() => onDigit(d)}
                className={`${desktopKeyHeight} rounded-xl border font-mono font-black text-base transition-transform active:scale-95 cursor-pointer ${keyBaseCls}`}
              >
                {d}
              </button>
            ))}

            {allowComma ? (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onDigit(',')}
                aria-label="Coma decimal"
                className={`${desktopKeyHeight} rounded-xl border font-mono font-black text-base transition-transform active:scale-95 cursor-pointer ${keyBaseCls}`}
              >
                ,
              </button>
            ) : (
              <div aria-hidden="true" />
            )}

            <button
              type="button"
              disabled={disabled}
              onClick={() => onDigit('0')}
              className={`${desktopKeyHeight} rounded-xl border font-mono font-black text-base transition-transform active:scale-95 cursor-pointer ${keyBaseCls}`}
            >
              0
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={onBackspace}
              aria-label={clearLabel}
              title={clearLabel}
              className={`${desktopKeyHeight} rounded-xl border font-black text-xs inline-flex items-center justify-center gap-1 transition-transform active:scale-95 cursor-pointer ${delCls}`}
            >
              <Delete className="w-4 h-4 shrink-0" />
              <span>{clearLabel}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={onSubmit}
            className={`w-full ${desktopKeyHeight} px-4 rounded-xl border border-b-2 bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white font-black text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer`}
          >
            <Check className="w-4 h-4 stroke-[2.75]" />
            <span>{checkLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
};
