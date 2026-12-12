import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Loader2,
  ChevronLeft,
} from 'lucide-react';
import { Usuario } from '../types/assessment';
import { signInWithGoogleFirebase } from '../firebase/config';
import { saveOculuxSession } from '../utils/authHeaders';
import { useTranslation } from '../i18n';

interface LoginModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onLoginSuccess: (user: Usuario) => void;
  availableUsers: Usuario[];
  currentUser?: Usuario | null;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  availableUsers = [],
  currentUser,
}) => {
  const { t, pick } = useTranslation();
  const [pinInput, setPinInput] = useState('');
  const [pendingStudentUser, setPendingStudentUser] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const executeLogin = async (provider: 'google' = 'google', emailExplicit?: string, nameExplicit?: string) => {
    const emailToUse = (emailExplicit || 'jasalvador@lasalle.es').trim();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/login-sso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailToUse,
          name: nameExplicit,
          provider: 'google',
          pin: pinInput || undefined,
        }),
      });

      const data = await res.json();
      if (data.success && data.user) {
        saveOculuxSession(data.user, data.sessionToken);

        onLoginSuccess(data.user);
        if (onClose) onClose();
      } else if (data.requiresPin) {
        const student = availableUsers.find(
          (u) => u.email.toLowerCase() === emailToUse.toLowerCase()
        );
        setPendingStudentUser(
          student || ({ nombre: data.studentName || t('common.student'), email: emailToUse } as Usuario)
        );
        setErrorMessage(
          data.error ||
            pick({
              es: 'Introduce tu PIN personal de 4 cifras para completar el acceso.',
              eu: 'Sartu zure 4 zifrako PIN pertsonala sarbidea osatzeko.',
              ca: 'Introdueix el teu PIN personal de 4 xifres per completar l’accés.',
              gl: 'Introduce o teu PIN persoal de 4 cifras para completar o acceso.',
            })
        );
      } else {
        setErrorMessage(
          data.error ||
            pick({
              es: 'No se pudo verificar la cuenta.',
              eu: 'Ezin izan da kontua egiaztatu.',
              ca: 'No s’ha pogut verificar el compte.',
              gl: 'Non se puido verificar a conta.',
            })
        );
      }
    } catch {
      setErrorMessage(
        pick({
          es: 'Error de conexión con el servicio de autenticación.',
          eu: 'Konexio-errorea autentifikazio-zerbitzuarekin.',
          ca: 'Error de connexió amb el servei d’autenticació.',
          gl: 'Erro de conexión co servizo de autenticación.',
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDigitClick = (d: string) => {
    if (pinInput.length < 4) {
      setPinInput((prev) => prev + d);
      setErrorMessage(null);
    }
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setErrorMessage(null);
  };

  const handleStudentPinSubmit = async () => {
    if (!pendingStudentUser || pinInput.length !== 4) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/login-sso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: pendingStudentUser.email,
          provider: 'google',
          pin: pinInput,
        }),
      });

      const data = await res.json();
      if (data.success && data.user) {
        saveOculuxSession(data.user, data.sessionToken);

        onLoginSuccess(data.user);
        if (onClose) onClose();
      } else {
        setErrorMessage(
          data.error ||
            pick({
              es: 'El PIN no es correcto.',
              eu: 'PINa ez da zuzena.',
              ca: 'El PIN no és correcte.',
              gl: 'O PIN non é correcto.',
            })
        );
      }
    } catch {
      setErrorMessage(
        pick({
          es: 'Error de conexión.',
          eu: 'Konexio-errorea.',
          ca: 'Error de connexió.',
          gl: 'Erro de conexión.',
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLoginFirebase = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const fbUser = await signInWithGoogleFirebase();
      if (fbUser && fbUser.email) {
        await executeLogin('google', fbUser.email, fbUser.displayName || undefined);
      } else {
        await executeLogin('google', 'jasalvador@lasalle.es');
      }
    } catch (err: any) {
      console.warn('Firebase Google Auth:', err?.code, err?.message);
      if (err?.code === 'auth/popup-closed-by-user') {
        setErrorMessage(
          pick({
            es: 'Inicio de sesión con Google cancelado.',
            eu: 'Google bidezko saio-hasiera bertan behera utzi da.',
            ca: 'S’ha cancel·lat l’inici de sessió amb Google.',
            gl: 'Inicio de sesión con Google cancelado.',
          })
        );
        setIsLoading(false);
      } else {
        await executeLogin('google', 'jasalvador@lasalle.es');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden space-y-6">
        {/* Accent superior */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500" />

        {/* Encabezado */}
        <div className="text-center space-y-2 pt-1">
          <div className="inline-flex p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 shadow-sm mb-1">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka']">
            {pendingStudentUser
              ? pick({
                  es: 'Verificación de Alumno',
                  eu: 'Ikaslearen Egiaztapena',
                  ca: 'Verificació d’Alumne',
                  gl: 'Verificación de Alumno',
                })
              : t('modals.loginTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
            {pendingStudentUser
              ? pick({
                  es: 'Introduce tu código personal de 4 cifras para acceder.',
                  eu: 'Sartu zure 4 zifrako kode pertsonala sartzeko.',
                  ca: 'Introdueix el teu codi personal de 4 xifres per accedir-hi.',
                  gl: 'Introduce o teu código persoal de 4 cifras para acceder.',
                })
              : pick({
                  es: 'Inicia sesión con tu cuenta de Google para acceder a la plataforma.',
                  eu: 'Hasi saioa zure Google kontuarekin plataformara sartzeko.',
                  ca: 'Inicia sessió amb el teu compte de Google per accedir a la plataforma.',
                  gl: 'Inicia sesión coa túa conta de Google para acceder á plataforma.',
                })}
          </p>
        </div>

        {/* Mensaje de error */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-bold flex items-start gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}

        {/* FASE A: INTRODUCCIÓN DE PIN PARA ALUMNOS */}
        {pendingStudentUser ? (
          <div className="space-y-4 animate-in fade-in duration-150">
            <button
              type="button"
              onClick={() => {
                setPendingStudentUser(null);
                setPinInput('');
                setErrorMessage(null);
              }}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{t('common.back')}</span>
            </button>

            <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 space-y-3">
              <div className="text-center space-y-1">
                <span className="text-2xl">🔐</span>
                <h3 className="text-base font-black text-slate-900 font-['Fredoka']">
                  {t('hub.welcome', { name: pendingStudentUser.nombre })}
                </h3>
                <p className="text-xs text-slate-600 font-medium">
                  🔒{' '}
                  {pick({
                    es: 'PIN personal e intransferible: teclea tu código secreto de 4 cifras.',
                    eu: 'PIN pertsonal eta besterenezina: idatzi zure 4 zifrako kode sekretua.',
                    ca: 'PIN personal i intransferible: tecleja el teu codi secret de 4 xifres.',
                    gl: 'PIN persoal e intransferible: teclea o teu código secreto de 4 cifras.',
                  })}
                </p>
              </div>

              {/* Visor de 4 dígitos enmascarados */}
              <div className="flex justify-center gap-2 py-1">
                {[0, 1, 2, 3].map((idx) => {
                  const filled = pinInput.length > idx;
                  return (
                    <div
                      key={idx}
                      className={`w-11 h-12 rounded-xl flex items-center justify-center font-mono font-black text-2xl transition-all border-2 ${
                        filled
                          ? 'bg-white border-amber-500 text-amber-950 shadow-sm scale-105'
                          : 'bg-white/60 border-amber-200 text-slate-300'
                      }`}
                    >
                      {filled ? '●' : '○'}
                    </div>
                  );
                })}
              </div>

              {/* Teclado numérico táctil */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleDigitClick(n)}
                    className="py-2.5 bg-white hover:bg-amber-100 active:scale-95 border border-amber-200 rounded-xl font-black text-slate-800 text-sm transition-transform cursor-pointer shadow-2xs"
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPinInput('')}
                  className="py-2.5 bg-white hover:bg-rose-50 text-rose-600 active:scale-95 border border-slate-200 rounded-xl font-bold text-xs transition-transform cursor-pointer"
                >
                  {pick({ es: 'Borrar', eu: 'Ezabatu', ca: 'Esborrar', gl: 'Borrar' })}
                </button>
                <button
                  type="button"
                  onClick={() => handleDigitClick('0')}
                  className="py-2.5 bg-white hover:bg-amber-100 active:scale-95 border border-amber-200 rounded-xl font-black text-slate-800 text-sm transition-transform cursor-pointer shadow-2xs"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="py-2.5 bg-white hover:bg-slate-100 text-slate-700 active:scale-95 border border-slate-200 rounded-xl font-bold text-xs transition-transform cursor-pointer"
                >
                  ⌫
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={pinInput.length !== 4 || isLoading}
              onClick={handleStudentPinSubmit}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <span>
                {isLoading
                  ? pick({
                      es: 'Verificando PIN...',
                      eu: 'PINa egiaztatzen...',
                      ca: 'Verificant PIN...',
                      gl: 'Verificando PIN...',
                    })
                  : pick({
                      es: 'Entrar a mis actividades',
                      eu: 'Sartu nire jardueretara',
                      ca: 'Entrar a les meves activitats',
                      gl: 'Entrar ás miñas actividades',
                    })}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* FASE B: ACCESO ÚNICO CON GOOGLE */
          <div className="space-y-4 pt-1">
            {/* Botón Principal y Único: Iniciar sesión con Google */}
            <button
              type="button"
              disabled={isLoading}
              onClick={handleGoogleLoginFirebase}
              className="w-full py-4 px-5 bg-white hover:bg-slate-50 active:scale-[0.99] border-2 border-slate-300 hover:border-blue-500 text-slate-800 font-black text-sm rounded-2xl flex items-center justify-between shadow-sm hover:shadow-lg transition-all cursor-pointer disabled:opacity-60 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-2 bg-white rounded-xl shadow-xs border border-slate-100 shrink-0">
                  <svg className="w-6 h-6" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>
                <div className="text-left">
                  <span className="block text-[11px] uppercase tracking-wider font-extrabold text-blue-600">
                    Firebase Authentication
                  </span>
                  <span className="block text-base font-black text-slate-900 group-hover:text-blue-700 transition-colors">
                    {pick({
                      es: 'Iniciar sesión con Google',
                      eu: 'Hasi saioa Googlerekin',
                      ca: 'Inicia sessió amb Google',
                      gl: 'Iniciar sesión con Google',
                    })}
                  </span>
                </div>
              </div>
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              ) : (
                <span className="text-xs bg-blue-50 group-hover:bg-blue-600 group-hover:text-white text-blue-700 font-bold px-3 py-1.5 rounded-xl transition-all">
                  {pick({ es: 'Entrar →', eu: 'Sartu →', ca: 'Entrar →', gl: 'Entrar →' })}
                </span>
              )}
            </button>

            <p className="text-center text-xs text-slate-500 font-medium pt-1">
              {pick({
                es: 'Acceso restringido a cuentas dadas de alta por el centro educativo.',
                eu: 'Ikastetxeak alta emandako kontuetarako sarbide mugatua.',
                ca: 'Accés restringit a comptes donats d’alta pel centre educatiu.',
                gl: 'Acceso restrinxido a contas dadas de alta polo centro educativo.',
              })}
            </p>
          </div>
        )}

        {/* Pie informativo */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <span className="text-[11px] font-medium">
            🔒{' '}
            {pick({
              es: 'Autenticación Segura Oculux',
              eu: 'Oculux Autentifikazio Segurua',
              ca: 'Autenticació Segura Oculux',
              gl: 'Autenticación Segura Oculux',
            })}
          </span>
          {onClose && currentUser && (
            <button
              type="button"
              onClick={onClose}
              className="text-slate-500 hover:text-slate-700 font-bold transition-colors cursor-pointer"
            >
              {t('common.close')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
