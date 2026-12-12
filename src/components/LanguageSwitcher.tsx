import React from 'react';
import { Globe } from 'lucide-react';
import {
  LOCALE_NATIVE_NAMES,
  LOCALE_SHORT_LABELS,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  useTranslation,
} from '../i18n';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'light',
  compact = false,
}) => {
  const { locale, setLocale, t } = useTranslation();

  const containerCls =
    variant === 'dark'
      ? 'bg-slate-900/90 border border-slate-700/90 text-slate-300'
      : 'bg-slate-100 border border-slate-200 text-slate-600';

  return (
    <div
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-xl whitespace-nowrap shrink-0 ${containerCls}`}
      role="group"
      aria-label={t('locale.selectorAria')}
    >
      {!compact && (
        <Globe
          className={`w-3.5 h-3.5 ml-1.5 mr-0.5 shrink-0 ${
            variant === 'dark' ? 'text-slate-400' : 'text-slate-500'
          }`}
          aria-hidden="true"
        />
      )}
      {SUPPORTED_LOCALES.map((loc: SupportedLocale) => {
        const active = locale === loc;
        const activeCls =
          variant === 'dark'
            ? 'bg-amber-400 text-slate-950 shadow-xs'
            : 'bg-indigo-600 text-white shadow-xs';
        const idleCls =
          variant === 'dark'
            ? 'text-slate-300 hover:text-white hover:bg-slate-800'
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/70';

        return (
          <button
            key={loc}
            type="button"
            onClick={() => setLocale(loc)}
            aria-pressed={active}
            title={LOCALE_NATIVE_NAMES[loc]}
            className={`px-2 py-1 rounded-lg text-[11px] font-black tracking-tight transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              active ? activeCls : idleCls
            }`}
          >
            {LOCALE_SHORT_LABELS[loc]}
          </button>
        );
      })}
    </div>
  );
};
