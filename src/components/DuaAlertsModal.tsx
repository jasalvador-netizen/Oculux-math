import React, { useState } from 'react';
import {
  X,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Compass,
  AlertTriangle,
  Sparkles,
  Filter,
  Zap,
} from 'lucide-react';
import { AlertaDificultadDocente } from '../types/assessment';
import { formatCursoLabel, useTranslation } from '../i18n';

interface DuaAlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alertas: AlertaDificultadDocente[];
  onMarcarAtendida: (alertaId: string, atendida: boolean) => void;
  onAbrirAjustesDuaAlumno: (alumnoId: string) => void;
  onAplicarSugerenciaDirecta?: (alerta: AlertaDificultadDocente) => void;
}

export const DuaAlertsModal: React.FC<DuaAlertsModalProps> = ({
  isOpen,
  onClose,
  alertas,
  onMarcarAtendida,
  onAbrirAjustesDuaAlumno,
  onAplicarSugerenciaDirecta,
}) => {
  const { t, pick, locale } = useTranslation();
  const [filtroEstado, setFiltroEstado] = useState<'pendientes' | 'todas' | 'atendidas'>('pendientes');

  if (!isOpen) return null;

  const alertasFiltradas = alertas.filter((a) => {
    if (filtroEstado === 'pendientes') return !a.atendida;
    if (filtroEstado === 'atendidas') return a.atendida;
    return true;
  });

  const countPendientes = alertas.filter((a) => !a.atendida).length;

  const getSeverityStyle = (sev: 'alta' | 'media' | 'informativa') => {
    switch (sev) {
      case 'alta':
        return 'bg-rose-50 border-rose-300 text-rose-950';
      case 'media':
        return 'bg-amber-50 border-amber-300 text-amber-950';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-950';
    }
  };

  const getSeverityBadge = (sev: 'alta' | 'media' | 'informativa') => {
    switch (sev) {
      case 'alta':
        return 'bg-rose-600 text-white';
      case 'media':
        return 'bg-amber-500 text-slate-950';
      default:
        return 'bg-blue-600 text-white';
    }
  };

  const getSeverityLabel = (sev: 'alta' | 'media' | 'informativa') => {
    if (sev === 'alta') return pick({ es: 'alta', eu: 'handia', ca: 'alta', gl: 'alta' });
    if (sev === 'media') return pick({ es: 'media', eu: 'ertaina', ca: 'mitjana', gl: 'media' });
    return pick({ es: 'informativa', eu: 'informatiboa', ca: 'informativa', gl: 'informativa' });
  };

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* CABECERA */}
        <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white p-5 sm:p-6 flex items-start justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-rose-500/30 text-rose-200 text-xs font-black uppercase tracking-wider border border-rose-400/30">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>
                {pick({
                  es: 'Detección Temprana de Dificultades • Marco DUA',
                  eu: 'Zailtasunen Detekzio Goiztiarra • IDU Esparrua',
                  ca: 'Detecció Primerenca de Dificultats • Marc DUA',
                  gl: 'Detección Temperá de Dificultades • Marco DUA',
                })}
              </span>
            </div>
            <h3 className="text-xl font-extrabold font-['Fredoka'] text-white">
              {t('modals.alertsTitle')}
            </h3>
            <p className="text-xs text-slate-300">
              {pick({
                es: 'El sistema monitoriza en tiempo real el progreso de tu alumnado para detectar dificultades conceptuales, ritmo o bloqueos.',
                eu: 'Sistemak denbora errealean jarraitzen du ikasleen aurrerapena, zailtasun kontzeptualak, erritmoa edo blokeoak antzemateko.',
                ca: 'El sistema monitoritza en temps real el progrés de l’alumnat per detectar dificultats conceptuals, ritme o bloquejos.',
                gl: 'O sistema monitoriza en tempo real o progreso do alumnado para detectar dificultades conceptuais, ritmo ou bloqueos.',
              })}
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

        {/* BARRA DE FILTROS */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-bold text-slate-600">
              {pick({ es: 'Estado:', eu: 'Egoera:', ca: 'Estat:', gl: 'Estado:' })}
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => setFiltroEstado('pendientes')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  filtroEstado === 'pendientes'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {pick({ es: 'Pendientes', eu: 'Zain', ca: 'Pendents', gl: 'Pendentes' })} ({countPendientes})
              </button>
              <button
                onClick={() => setFiltroEstado('todas')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  filtroEstado === 'todas'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {pick({ es: 'Todas', eu: 'Guztiak', ca: 'Totes', gl: 'Todas' })} ({alertas.length})
              </button>
              <button
                onClick={() => setFiltroEstado('atendidas')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  filtroEstado === 'atendidas'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {pick({ es: 'Atendidas', eu: 'Artatuak', ca: 'Ateses', gl: 'Atendidas' })} ({alertas.length - countPendientes})
              </button>
            </div>
          </div>

          <span className="text-[11px] text-slate-400 hidden sm:inline">
            {pick({
              es: 'Orientaciones individualizadas según DUA',
              eu: 'IDUaren araberako orientazio indibidualizatuak',
              ca: 'Orientacions individualitzades segons DUA',
              gl: 'Orientacións individualizadas segundo DUA',
            })}
          </span>
        </div>

        {/* LISTADO DE ALERTAS */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {alertasFiltradas.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <h4 className="font-extrabold text-sm text-slate-800">
                {pick({
                  es: '¡No hay alertas pendientes en este momento!',
                  eu: 'Ez dago arreta zain dagoen alertarik une honetan!',
                  ca: 'No hi ha alertes pendents en aquest moment!',
                  gl: 'Non hai alertas pendentes neste momento!',
                })}
              </h4>
              <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto">
                {pick({
                  es: 'Todo tu alumnado evoluciona dentro de los baremos esperados o las dificultades previas ya han sido atendidas.',
                  eu: 'Zure ikasle guztiek espero zen baremoen barruan aurrera egiten dute edo aurreko zailtasunak jada artatu dira.',
                  ca: 'Tot l’alumnat evoluciona dins dels barems esperats o les dificultats prèvies ja han estat ateses.',
                  gl: 'Todo o alumnado evoluciona dentro dos baremos esperados ou as dificultades previas xa foron atendidas.',
                })}
              </p>
            </div>
          ) : (
            alertasFiltradas.map((alerta) => (
              <div
                key={alerta.id}
                className={`p-4 sm:p-5 rounded-2xl border-2 transition-all space-y-3 ${getSeverityStyle(
                  alerta.severidad
                )} ${alerta.atendida ? 'opacity-60 bg-slate-50 border-slate-200' : 'shadow-xs'}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-black/10 pb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${getSeverityBadge(
                        alerta.severidad
                      )}`}
                    >
                      {pick({ es: 'Prioridad', eu: 'Lehentasuna', ca: 'Prioritat', gl: 'Prioridade' })}{' '}
                      {getSeverityLabel(alerta.severidad)}
                    </span>
                    <strong className="text-slate-900 font-extrabold text-sm">
                      {alerta.alumnoNombre}
                    </strong>
                    <span className="text-[10px] text-slate-500">
                      ({formatCursoLabel(alerta.curso, locale)})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <Clock className="w-3 h-3" />
                    <span>{alerta.fecha}</span>
                    {alerta.atendida && (
                      <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.2 rounded-full">
                        ✓ {pick({ es: 'Atendida', eu: 'Artatua', ca: 'Atesa', gl: 'Atendida' })}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-black text-xs text-slate-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{alerta.titulo}</span>
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {alerta.descripcion}
                  </p>
                </div>

                <div className="bg-white/90 border border-black/10 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-900">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>
                      {pick({
                        es: 'Propuesta de Adaptación DUA:',
                        eu: 'IDU Egokitzapen Proposamena:',
                        ca: 'Proposta d’Adaptació DUA:',
                        gl: 'Proposta de Adaptación DUA:',
                      })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed font-semibold">
                    {alerta.sugerenciaDua}
                  </p>
                  {(alerta.cursoSugerido || alerta.nivelZpdSugerido) && (
                    <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-bold">
                      {alerta.cursoSugerido && (
                        <span className="bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded-md">
                          {pick({
                            es: 'Itinerario sugerido:',
                            eu: 'Ibilbide gomendatua:',
                            ca: 'Itinerari suggerit:',
                            gl: 'Itinerario suxerido:',
                          })}{' '}
                          {formatCursoLabel(alerta.cursoSugerido, locale)}
                        </span>
                      )}
                      {alerta.nivelZpdSugerido && (
                        <span className="bg-purple-100 text-purple-900 px-2 py-0.5 rounded-md">
                          {pick({
                            es: 'ZPD sugerida: Nivel',
                            eu: 'ZPD gomendatua: Maila',
                            ca: 'ZPD suggerida: Nivell',
                            gl: 'ZPD suxerida: Nivel',
                          })}{' '}
                          {alerta.nivelZpdSugerido}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        onAbrirAjustesDuaAlumno(alerta.alumnoId);
                        onClose();
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>
                        {pick({
                          es: `Configurar DUA y ZPD de ${alerta.alumnoNombre.split(' ')[0]}`,
                          eu: `Konfiguratu ${alerta.alumnoNombre.split(' ')[0]}(r)en IDU eta ZPD`,
                          ca: `Configurar DUA i ZPD de ${alerta.alumnoNombre.split(' ')[0]}`,
                          gl: `Configurar DUA e ZPD de ${alerta.alumnoNombre.split(' ')[0]}`,
                        })}
                      </span>
                    </button>

                    {onAplicarSugerenciaDirecta && (alerta.cursoSugerido || alerta.nivelZpdSugerido) && (
                      <button
                        type="button"
                        onClick={() => onAplicarSugerenciaDirecta(alerta)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-[11px] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>
                          {pick({
                            es: 'Aplicar adaptación sugerida',
                            eu: 'Aplikatu gomendatutako egokitzapena',
                            ca: 'Aplicar adaptació suggerida',
                            gl: 'Aplicar adaptación suxerida',
                          })}
                        </span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onMarcarAtendida(alerta.id, !alerta.atendida)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      alerta.atendida
                        ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        : 'bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-300'
                    }`}
                  >
                    {alerta.atendida
                      ? pick({
                          es: 'Reabrir alerta',
                          eu: 'Berriz ireki alerta',
                          ca: 'Reobrir alerta',
                          gl: 'Reabrir alerta',
                        })
                      : `✓ ${pick({
                          es: 'Marcar como Atendida',
                          eu: 'Markatu artatutzat',
                          ca: 'Marcar com a atesa',
                          gl: 'Marcar como atendida',
                        })}`}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* PIE */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            {pick({
              es: 'Diseño Universal para el Aprendizaje (DUA) • Educación Primaria',
              eu: 'Ikaskuntzarako Diseinu Unibertsala (IDU) • Lehen Hezkuntza',
              ca: 'Disseny Universal per a l’Aprenentatge (DUA) • Educació Primària',
              gl: 'Deseño Universal para a Aprendizaxe (DUA) • Educación Primaria',
            })}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 cursor-pointer"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};
