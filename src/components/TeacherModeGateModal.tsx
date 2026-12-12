import React, { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { Usuario } from '../types/assessment';
import { DEFAULT_TEACHER_GATE_PIN, verifyTeacherPin } from '../utils/gameStateGuard';
import { useTranslation } from '../i18n';

interface TeacherModeGateModalProps {
  isOpen: boolean;
  targetLabel: string;
  currentUser: Usuario | null;
  onClose: () => void;
  onUnlocked: () => void;
}

export const TeacherModeGateModal: React.FC<TeacherModeGateModalProps> = ({
  isOpen,
  targetLabel,
  currentUser,
  onClose,
  onUnlocked,
}) => {
  const { t, pick } = useTranslation();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyTeacherPin(pin, currentUser)) {
      setErrorMsg(null);
      setPin('');
      onUnlocked();
    } else {
      setErrorMsg(
        pick({
          es: 'Código PIN incorrecto. Verifica el PIN docente para continuar.',
          eu: 'PIN kodea okerra da. Egiaztatu irakaslearen PINa jarraitzeko.',
          ca: 'Codi PIN incorrecte. Verifica el PIN docent per continuar.',
          gl: 'Código PIN incorrecto. Verifica o PIN docente para continuar.',
        })
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border-4 border-indigo-200 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 font-['Fredoka']">
                {t('modals.teacherGateTitle')}
              </h3>
              <p className="text-xs text-slate-600 font-medium">
                {pick({
                  es: `Área privada de evaluación, rúbricas y exportación (${targetLabel}).`,
                  eu: `Ebaluazio, errubrika eta esportaziorako eremu pribatua (${targetLabel}).`,
                  ca: `Àrea privada d’avaluació, rúbriques i exportació (${targetLabel}).`,
                  gl: `Área privada de avaliación, rúbricas e exportación (${targetLabel}).`,
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="teacher-pin-input" className="text-xs font-black text-slate-700 block">
              {pick({
                es: 'Introduce el PIN de Docente',
                eu: 'Sartu Irakaslearen PINa',
                ca: 'Introdueix el PIN de Docent',
                gl: 'Introduce o PIN de Docente',
              })}
            </label>
            <input
              id="teacher-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={8}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setErrorMsg(null);
              }}
              placeholder={`PIN (${DEFAULT_TEACHER_GATE_PIN})`}
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-300 focus:border-indigo-500 focus:outline-none text-lg font-black tracking-widest text-center text-slate-900 bg-slate-50"
            />
            <p className="text-[11px] text-slate-500 text-center">
              {pick({
                es: 'PIN por defecto del aula:',
                eu: 'Gelako lehenetsitako PINa:',
                ca: 'PIN per defecte de l’aula:',
                gl: 'PIN por defecto da aula:',
              })}{' '}
              <strong className="font-mono">{DEFAULT_TEACHER_GATE_PIN}</strong>
              {currentUser?.codigoPin
                ? pick({
                    es: ` o tu PIN personal (${currentUser.codigoPin})`,
                    eu: ` edo zure PIN pertsonala (${currentUser.codigoPin})`,
                    ca: ` o el teu PIN personal (${currentUser.codigoPin})`,
                    gl: ` ou o teu PIN persoal (${currentUser.codigoPin})`,
                  })
                : ''}
              .
            </p>
          </div>

          {errorMsg && (
            <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl text-center">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
            >
              {pick({
                es: 'Seguir Jugando',
                eu: 'Jolasten Jarraitu',
                ca: 'Continuar Jugant',
                gl: 'Seguir Xogando',
              })}
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] py-2.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Entrar al Modo Docente',
                  eu: 'Sartu Irakasle Moduan',
                  ca: 'Entrar al Mode Docent',
                  gl: 'Entrar ao Modo Docente',
                })}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
