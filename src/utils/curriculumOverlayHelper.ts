import { useEffect, useState, useCallback } from 'react';
import {
  resolveCicloForCurso,
  resolveManipulativeForOperation,
  type GimnasioCustomMissionParams,
  type GimnasioOperationType,
  type LocalizedGimnasioStep,
} from '../data/math/gimnasioCatalog';
import type {
  ActivityLanguagePatchesMap,
  ActivityLocalePatch,
  CursoPrimaria,
  CustomActivityItem,
  CustomActivityModule,
  CustomFlashPayload,
  CustomGimnasioPayload,
  CustomMaestroPayload,
  CustomManipulativosPayload,
  CustomOidoMaestroPayload,
  CustomSalonPayload,
  DetectiveImposiblesMision,
  FlashMision,
  LaboratorioIdealMision,
  LocalizedActivityContent,
  MaestroNumeroMision,
  OidoMatematicoMision,
  ResponseFormatPayload,
  ResponseFormatType,
  SalonMision,
  SupportedLang,
  TranslationStatus,
} from '../data/math/types';
import type { AttachedWorkModel } from '../data/math/workModels';

export type { ResponseFormatPayload, ResponseFormatType, AttachedWorkModel };
import { getOculuxAuthHeaders } from './authHeaders';
import {
  ActividadEleva,
  ActividadJuego,
  CurriculumProposal,
  PreguntaMultipleChoice,
  TipoHabilidadEleva,
} from '../types/assessment';
import { MisionProgreso } from '../data/misiones/types';
import {
  MisionTaquito,
  PalabraEstimulo,
  generarDistractoresPalabra,
} from '../data/taquitoscopioData';
import {
  ActividadEstrategiasLectura,
  PreguntaComprensionDiez,
  TipologiaTexto,
} from '../data/estrategias/types';

export const PROPOSALS_UPDATED_EVENT = 'oculux_curriculum_proposals_updated';

export function notifyCurriculumProposalsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROPOSALS_UPDATED_EVENT));
  }
}

export function normalizeCursoKey(curso: string | undefined): string {
  const str = (curso || '2º Primaria').trim();
  const match = str.match(/([1-6])/);
  return match ? `${match[1]}º Primaria` : '2º Primaria';
}

export function isProposalApproved(p: CurriculumProposal): boolean {
  return p.estado === 'aprobada_ia' || p.estado === 'aprobada';
}

export function parseProposalJsonSafe(jsonStr: string | undefined): Record<string, any> {
  if (!jsonStr) return {};
  try {
    const parsed = JSON.parse(jsonStr);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Hook ligero para que cualquier módulo de juego consuma en vivo
 * las propuestas aprobadas por IA o Admin y se actualice al instante.
 */
export function useApprovedCurriculumProposals(modulo?: CurriculumProposal['modulo']) {
  const [proposals, setProposals] = useState<CurriculumProposal[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/curriculum-proposals');
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success && Array.isArray(data.proposals)) {
        const approved = data.proposals.filter((p: CurriculumProposal) => {
          if (!isProposalApproved(p)) return false;
          if (modulo && p.modulo !== modulo) return false;
          return true;
        });
        setProposals(approved);
      }
    } catch {
      // Silencioso en caso de fallo de red transitorio
    } finally {
      setLoading(false);
    }
  }, [modulo]);

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener(PROPOSALS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(PROPOSALS_UPDATED_EVENT, handler);
  }, [refresh]);

  return { approvedProposals: proposals, loading, refresh };
}

export interface TaquitoWordEntry {
  palabra: string;
  distractores: [string, string, string];
  categoria?: PalabraEstimulo['categoria'];
  subgrupo?: string;
  dificultad?: 1 | 2 | 3 | 4 | 5;
  explicacion?: string;
}

function normalizeDistractors(palabra: string, raw?: any): [string, string, string] {
  const clean = Array.isArray(raw)
    ? raw.map((x) => String(x || '').trim()).filter((x) => x && x !== palabra)
    : [];
  const generated = generarDistractoresPalabra(palabra);
  const merged = [...clean];
  for (const g of generated) {
    if (merged.length >= 3) break;
    if (!merged.includes(g) && g !== palabra) merged.push(g);
  }
  while (merged.length < 3) {
    merged.push(`${palabra}${merged.length + 1}`);
  }
  return [merged[0], merged[1], merged[2]];
}

/**
 * Aplica propuestas aprobadas sobre las Misiones del Taquitoscopio y el Banco de Palabras.
 */
export function applyProposalsToTaquitoscopio(
  baseMissions: MisionTaquito[],
  baseBank: PalabraEstimulo[],
  curso: string,
  proposals: CurriculumProposal[]
): {
  misiones: MisionTaquito[];
  bancoPalabras: PalabraEstimulo[];
  modifiedMissionIds: Set<string>;
  createdMissionIds: Set<string>;
} {
  const cursoNorm = normalizeCursoKey(curso);
  const relevantes = [...proposals]
    .filter(
      (p) =>
        isProposalApproved(p) &&
        p.modulo === 'taquitoscopio' &&
        normalizeCursoKey(p.curso) === cursoNorm
    )
    .reverse(); // Orden cronológico ascendente (antiguas -> recientes)

  let misiones = baseMissions.map((m) => ({
    ...m,
    palabras: [...m.palabras],
    distractores: { ...m.distractores },
  }));

  let bancoPalabras = baseBank.map((w) => ({ ...w }));
  const modifiedMissionIds = new Set<string>();
  const createdMissionIds = new Set<string>();

  for (const prop of relevantes) {
    const payload = parseProposalJsonSafe(prop.datosActividadJson);
    const grupo = prop.grupoCategoria || payload.grupoCategoria || 'misiones_taquito';
    const originId = prop.actividadOrigenId || payload.actividadOrigenId || '';

    // 1) Banco Léxico por Categoría Fonológica
    if (grupo.startsWith('banco_') || originId.startsWith('banco_')) {
      const catKey = (
        grupo.startsWith('banco_') ? grupo.replace('banco_', '') : originId.replace('banco_', '').split('__')[0]
      ) as PalabraEstimulo['categoria'];

      const entries: TaquitoWordEntry[] = Array.isArray(payload.palabrasDetalle)
        ? payload.palabrasDetalle
        : Array.isArray(payload.palabras)
        ? payload.palabras.map((w: any) =>
            typeof w === 'string'
              ? { palabra: w, distractores: generarDistractoresPalabra(w) as [string, string, string] }
              : w
          )
        : [];

      if (prop.tipoAccion === 'eliminar') {
        bancoPalabras = bancoPalabras.filter(
          (item) => !(item.categoria === catKey && normalizeCursoKey(item.cursoRecomendado) === cursoNorm)
        );
      } else if (prop.tipoAccion === 'editar') {
        // Reemplazar palabras del curso+categoría por la lista editada
        const otras = bancoPalabras.filter(
          (item) => !(item.categoria === catKey && normalizeCursoKey(item.cursoRecomendado) === cursoNorm)
        );
        const nuevas: PalabraEstimulo[] = entries
          .filter((e) => String(e.palabra || '').trim())
          .map((e) => {
            const word = String(e.palabra).trim();
            return {
              palabra: word,
              categoria: (e.categoria || catKey || 'directas') as PalabraEstimulo['categoria'],
              subgrupo: e.subgrupo || 'personalizada',
              cursoRecomendado: cursoNorm,
              dificultad: (e.dificultad || (parseInt(cursoNorm.charAt(0), 10) as any) || 2) as 1 | 2 | 3 | 4 | 5,
              longitud: word.length,
              explicacion: e.explicacion || 'Editada por docente',
            };
          });
        bancoPalabras = [...otras, ...nuevas];
      } else {
        // Crear / Añadir palabras al banco de esta categoría
        for (const e of entries) {
          const word = String(e.palabra || '').trim();
          if (!word) continue;
          const idx = bancoPalabras.findIndex(
            (x) =>
              x.palabra.toLowerCase() === word.toLowerCase() &&
              normalizeCursoKey(x.cursoRecomendado) === cursoNorm
          );
          const item: PalabraEstimulo = {
            palabra: word,
            categoria: (e.categoria || catKey || 'directas') as PalabraEstimulo['categoria'],
            subgrupo: e.subgrupo || 'añadida_docente',
            cursoRecomendado: cursoNorm,
            dificultad: (e.dificultad || (parseInt(cursoNorm.charAt(0), 10) as any) || 2) as 1 | 2 | 3 | 4 | 5,
            longitud: word.length,
            explicacion: e.explicacion || `Añadida por ${prop.docenteNombre}`,
          };
          if (idx >= 0) {
            bancoPalabras[idx] = item;
          } else {
            bancoPalabras.push(item);
          }
        }
      }
      continue;
    }

    // 2) Misiones del Taquitoscopio (1..20 y nuevas creadas)
    if (prop.tipoAccion === 'eliminar' && originId) {
      misiones = misiones.filter((m) => m.id !== originId);
      continue;
    }

    const entries: TaquitoWordEntry[] = Array.isArray(payload.palabrasDetalle)
      ? payload.palabrasDetalle
      : Array.isArray(payload.palabras)
      ? payload.palabras.map((w: any) =>
          typeof w === 'string'
            ? { palabra: w, distractores: normalizeDistractors(w) }
            : { palabra: w.palabra || '', distractores: normalizeDistractors(w.palabra || '', w.distractores) }
        )
      : [];

    const palabrasClean = entries.map((e) => String(e.palabra || '').trim()).filter(Boolean);
    const distractoresMap: Record<string, string[]> = {};
    entries.forEach((e) => {
      const w = String(e.palabra || '').trim();
      if (w) distractoresMap[w] = normalizeDistractors(w, e.distractores);
    });

    const targetMissionId = originId || prop.subgrupoId || payload.misionDestinoId;
    const targetIdx = targetMissionId ? misiones.findIndex((m) => m.id === targetMissionId) : -1;

    if (prop.tipoAccion === 'editar' && targetIdx >= 0) {
      const prev = misiones[targetIdx];
      misiones[targetIdx] = {
        ...prev,
        titulo: prop.tituloActividad || prev.titulo,
        icono: payload.icono || prev.icono,
        velocidadSugeridaMs: Number(payload.velocidadSugeridaMs) || prev.velocidadSugeridaMs,
        descripcion: payload.descripcion || prev.descripcion,
        origenLectura: payload.origenLectura || prev.origenLectura,
        palabras: palabrasClean.length > 0 ? palabrasClean : prev.palabras,
        distractores: palabrasClean.length > 0 ? { ...prev.distractores, ...distractoresMap } : prev.distractores,
      };
      modifiedMissionIds.add(prev.id);
    } else if (prop.tipoAccion === 'crear' && targetIdx >= 0 && payload.modoInsercion === 'anadir_a_mision') {
      // Añadir palabras a una misión existente sin borrar las anteriores
      const prev = misiones[targetIdx];
      const mergedWords = [...prev.palabras];
      palabrasClean.forEach((w) => {
        if (!mergedWords.includes(w)) mergedWords.push(w);
      });
      misiones[targetIdx] = {
        ...prev,
        palabras: mergedWords,
        distractores: { ...prev.distractores, ...distractoresMap },
        velocidadSugeridaMs: Number(payload.velocidadSugeridaMs) || prev.velocidadSugeridaMs,
      };
      modifiedMissionIds.add(prev.id);
    } else if (prop.tipoAccion === 'crear') {
      const nextNivel = misiones.length > 0 ? Math.max(...misiones.map((m) => m.nivel)) + 1 : 1;
      const newId = prop.id;
      misiones.push({
        id: newId,
        nivel: nextNivel,
        curso: cursoNorm,
        titulo: prop.tituloActividad,
        origenLectura: payload.origenLectura || `Propuesta Docente · ${prop.docenteNombre}`,
        icono: payload.icono || '⚡',
        velocidadSugeridaMs: Number(payload.velocidadSugeridaMs) || 260,
        descripcion: payload.descripcion || prop.descripcionDetallada,
        palabras: palabrasClean.length > 0 ? palabrasClean : ['lectura', 'palabra', 'destello'],
        distractores: distractoresMap,
      });
      createdMissionIds.add(newId);
    }
  }

  return { misiones, bancoPalabras, modifiedMissionIds, createdMissionIds };
}

/**
 * Aplica propuestas aprobadas sobre las Misiones de Evaluación Oral (Evaluador).
 */
export function applyProposalsToMisionesEvaluador(
  baseMissions: MisionProgreso[],
  curso: string,
  proposals: CurriculumProposal[]
): MisionProgreso[] {
  const cursoNorm = normalizeCursoKey(curso);
  const relevantes = [...proposals]
    .filter(
      (p) =>
        isProposalApproved(p) &&
        p.modulo === 'evaluador' &&
        normalizeCursoKey(p.curso) === cursoNorm
    )
    .reverse();

  let list = baseMissions.map((m) => ({
    ...m,
    preguntas: [...m.preguntas],
    palabrasTaquitoscopio: [...m.palabrasTaquitoscopio],
  }));

  for (const prop of relevantes) {
    const payload = parseProposalJsonSafe(prop.datosActividadJson);
    const originId = prop.actividadOrigenId || payload.actividadOrigenId;

    if (prop.tipoAccion === 'eliminar' && originId) {
      list = list.filter((m) => m.id !== originId);
      continue;
    }

    const mappedPreguntas: PreguntaMultipleChoice[] = Array.isArray(payload.preguntas)
      ? payload.preguntas.map((q: any, idx: number) => ({
          id: q.id || `q_${prop.id}_${idx}`,
          tipo: q.tipo || 'literal',
          enunciado: String(q.enunciado || ''),
          opciones: Array.isArray(q.opciones) ? q.opciones : ['', '', '', ''],
          opcion_correcta_index:
            typeof q.correctaIndex === 'number'
              ? q.correctaIndex
              : typeof q.opcion_correcta_index === 'number'
              ? q.opcion_correcta_index
              : 0,
          retroalimentacion: q.retroalimentacion || prop.descripcionDetallada,
        }))
      : [];

    const etapaNum = Number(String(prop.grupoCategoria || payload.etapa || '1').replace(/\D/g, '')) || 1;
    const texto = String(payload.textoBase || payload.texto || '');

    if (prop.tipoAccion === 'editar' && originId) {
      const idx = list.findIndex((m) => m.id === originId);
      if (idx >= 0) {
        const prev = list[idx];
        list[idx] = {
          ...prev,
          titulo: prop.tituloActividad || prev.titulo,
          subtitulo: payload.subtitulo || prev.subtitulo,
          icono: payload.icono || prev.icono,
          focoHabilidad: payload.focoHabilidad || prev.focoHabilidad,
          texto: texto || prev.texto,
          preguntas: mappedPreguntas.length > 0 ? mappedPreguntas : prev.preguntas,
          palabrasTaquitoscopio:
            Array.isArray(payload.palabrasTaquitoscopio) && payload.palabrasTaquitoscopio.length > 0
              ? payload.palabrasTaquitoscopio
              : prev.palabrasTaquitoscopio,
          etapa: prop.grupoCategoria ? etapaNum : prev.etapa,
          palabrasTotal: (texto || prev.texto).split(/\s+/).filter(Boolean).length,
        };
      }
    } else if (prop.tipoAccion === 'crear') {
      const maxNivel = list.length > 0 ? Math.max(...list.map((m) => m.nivel)) : 0;
      list.push({
        id: prop.id,
        nivel: maxNivel + 1,
        titulo: prop.tituloActividad,
        subtitulo: payload.subtitulo || `Creada por ${prop.docenteNombre}`,
        icono: payload.icono || '📖',
        focoHabilidad: payload.focoHabilidad || 'Fluidez y comprensión lectora',
        texto: texto || prop.descripcionDetallada,
        preguntas: mappedPreguntas,
        palabrasTaquitoscopio: Array.isArray(payload.palabrasTaquitoscopio)
          ? payload.palabrasTaquitoscopio
          : texto
              .replace(/[.,;¡!¿?]/g, '')
              .split(/\s+/)
              .filter((w) => w.length >= 4)
              .slice(0, 8),
        etapa: etapaNum,
        palabrasTotal: (texto || prop.descripcionDetallada).split(/\s+/).filter(Boolean).length,
      });
    }
  }

  return list;
}

/**
 * Aplica propuestas aprobadas sobre las Actividades de Estrategias Lectoras.
 */
export function applyProposalsToEstrategias(
  baseActivities: ActividadEstrategiasLectura[],
  curso: string,
  proposals: CurriculumProposal[]
): ActividadEstrategiasLectura[] {
  const cursoNorm = normalizeCursoKey(curso);
  const relevantes = [...proposals]
    .filter(
      (p) =>
        isProposalApproved(p) &&
        p.modulo === 'estrategias' &&
        normalizeCursoKey(p.curso) === cursoNorm
    )
    .reverse();

  let list = baseActivities.map((a) => ({ ...a }));

  for (const prop of relevantes) {
    const payload = parseProposalJsonSafe(prop.datosActividadJson);
    const originId = prop.actividadOrigenId || payload.actividadOrigenId;

    if (prop.tipoAccion === 'eliminar' && originId) {
      list = list.filter((a) => a.id !== originId);
      continue;
    }

    if (prop.tipoAccion === 'editar' && originId) {
      const idx = list.findIndex((a) => a.id === originId);
      if (idx >= 0) {
        const prev = list[idx];
        const updated: ActividadEstrategiasLectura = {
          ...prev,
          titulo: prop.tituloActividad || prev.titulo,
          minijuegos: {
            semantica: { ...prev.minijuegos.semantica },
            agilidadOcular: { ...prev.minijuegos.agilidadOcular },
            ortografiaVocabulario: { ...prev.minijuegos.ortografiaVocabulario },
          },
        };

        if (prop.tipologia === 'cuestionario_lectura' || payload.textoBase) {
          if (payload.textoBase) {
            updated.textoCompleto = String(payload.textoBase);
            updated.totalPalabras = updated.textoCompleto.split(/\s+/).filter(Boolean).length;
          }
          if (Array.isArray(payload.preguntas) && payload.preguntas.length > 0) {
            updated.preguntasDiez = payload.preguntas.map((q: any, qIdx: number) => ({
              id: q.id || `q_${prop.id}_${qIdx}`,
              tipo: q.tipo || 'literal',
              numero: qIdx + 1,
              enunciado: String(q.enunciado || ''),
              opciones: (Array.isArray(q.opciones) ? q.opciones : ['', '', '', '']) as [string, string, string, string],
              opcionCorrectaIndex:
                typeof q.correctaIndex === 'number'
                  ? q.correctaIndex
                  : typeof q.opcionCorrectaIndex === 'number'
                  ? q.opcionCorrectaIndex
                  : 0,
              explicacion: q.explicacion || prop.descripcionDetallada,
            }));
          }
        }

        if (prop.tipologia === 'emparejamiento' && Array.isArray(payload.pares)) {
          updated.minijuegos.semantica.parejas = payload.pares
            .filter((pr: any) => pr.elementoA && pr.elementoB)
            .map((pr: any) => ({ palabra: String(pr.elementoA), definicion: String(pr.elementoB) }));
        }

        if (prop.tipologia === 'cuadricula_palabras' && Array.isArray(payload.palabras)) {
          const invertidas = payload.palabras
            .filter((w: any) => w.palabra)
            .map((w: any) => {
              const limpia = String(w.palabra).trim();
              const inv = w.invertida
                ? limpia.split('').reverse().join('').toUpperCase()
                : limpia.toUpperCase();
              return { invertida: inv, correcta: limpia, pista: String(w.pista || 'Localiza la palabra') };
            });
          if (invertidas.length > 0) {
            updated.minijuegos.agilidadOcular.palabrasAlReves = invertidas;
            if (updated.minijuegos.agilidadOcular.sopaLetras) {
              updated.minijuegos.agilidadOcular.sopaLetras = {
                ...updated.minijuegos.agilidadOcular.sopaLetras,
                palabrasOcultas: payload.palabras.map((w: any) => String(w.palabra).toUpperCase()),
              };
            }
          }
        }

        if (prop.tipologia === 'completar_huecos' && payload.textoHuecos) {
          const frases = String(payload.textoHuecos)
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          const sols: string[] = Array.isArray(payload.soluciones) ? payload.soluciones : [];
          updated.minijuegos.ortografiaVocabulario.ejerciciosHuecos = frases.map((frase, i) => ({
            fraseConHueco: frase,
            opciones: [sols[i] || sols[0] || 'b', 'v'].filter((v, vi, a) => a.indexOf(v) === vi),
            opcionCorrecta: sols[i] || sols[0] || '',
            palabraCompleta: frase.replace('___', sols[i] || sols[0] || ''),
            explicacionRegla: prop.descripcionDetallada,
          }));
        }

        list[idx] = updated;
      }
      continue;
    }

    if (prop.tipoAccion === 'crear') {
      const tipoTxt = (prop.grupoCategoria || payload.tipologiaTexto || 'lineal_narrativo') as TipologiaTexto;
      const isNoLineal = tipoTxt.startsWith('no_lineal');
      const textoBase = String(payload.textoBase || payload.textoHuecos || prop.descripcionDetallada);

      const preguntas: PreguntaComprensionDiez[] = Array.isArray(payload.preguntas)
        ? payload.preguntas.map((q: any, qIdx: number) => ({
            id: `prop_q_${prop.id}_${qIdx}`,
            tipo: q.tipo || 'literal',
            numero: qIdx + 1,
            enunciado: String(q.enunciado || ''),
            opciones: (Array.isArray(q.opciones) ? q.opciones : ['', '', '', '']) as [string, string, string, string],
            opcionCorrectaIndex: typeof q.correctaIndex === 'number' ? q.correctaIndex : 0,
            explicacion: q.explicacion || prop.descripcionDetallada,
          }))
        : [];

      const pares = Array.isArray(payload.pares)
        ? payload.pares.map((pr: any) => ({ palabra: String(pr.elementoA || ''), definicion: String(pr.elementoB || '') }))
        : [];

      const palabrasGrilla = Array.isArray(payload.palabras) ? payload.palabras : [];

      list.push({
        id: prop.id,
        numero: list.length + 1,
        curso: cursoNorm,
        titulo: prop.tituloActividad,
        tipologia: tipoTxt,
        categoriaTipologia: isNoLineal ? 'no_lineal' : 'lineal',
        obraReferencia: 'Propuesta Docente Colaborativa',
        autor: prop.docenteNombre,
        textoCompleto: textoBase,
        totalPalabras: textoBase.split(/\s+/).filter(Boolean).length,
        preguntasDiez: preguntas,
        minijuegos: {
          semantica: {
            tipo: 'emparejar_significados',
            titulo: 'Semántica y Vocabulario',
            instrucciones: 'Empareja y relaciona los conceptos del texto.',
            parejas: pares,
          },
          agilidadOcular: {
            tipo: palabrasGrilla.some((w: any) => w.invertida) ? 'palabras_al_reves' : 'sopa_letras',
            titulo: 'Agilidad Ocular',
            instrucciones: 'Localiza las palabras clave.',
            palabrasAlReves: palabrasGrilla.map((w: any) => ({
              invertida: w.invertida
                ? String(w.palabra || '').split('').reverse().join('').toUpperCase()
                : String(w.palabra || '').toUpperCase(),
              correcta: String(w.palabra || ''),
              pista: String(w.pista || ''),
            })),
            sopaLetras: {
              filas: 10,
              columnas: 10,
              matriz: [['A']],
              palabrasOcultas: palabrasGrilla.map((w: any) => String(w.palabra || '').toUpperCase()).filter(Boolean),
              tematica: prop.tituloActividad,
            },
          },
          ortografiaVocabulario: {
            tipo: 'completar_regla_ortografica',
            titulo: 'Ortografía en Contexto',
            instrucciones: 'Completa los huecos con la grafía correcta.',
            reglaExplicada: prop.descripcionDetallada,
          },
        },
      });
    }
  }

  return list;
}

/**
 * Aplica propuestas aprobadas sobre actividades ELEVA.
 */
export function applyProposalsToEleva(
  baseActivities: ActividadEleva[],
  curso: string,
  habilidad: TipoHabilidadEleva,
  proposals: CurriculumProposal[]
): ActividadEleva[] {
  const cursoNorm = normalizeCursoKey(curso);
  const relevantes = [...proposals]
    .filter(
      (p) =>
        isProposalApproved(p) &&
        p.modulo === 'eleva' &&
        normalizeCursoKey(p.curso) === cursoNorm
    )
    .reverse();

  let list = baseActivities.map((a) => ({ ...a }));

  for (const prop of relevantes) {
    const payload = parseProposalJsonSafe(prop.datosActividadJson);
    const originId = prop.actividadOrigenId || payload.actividadOrigenId;
    const targetHabilidad = (prop.grupoCategoria || payload.habilidad || habilidad) as TipoHabilidadEleva;

    if (prop.tipoAccion === 'eliminar' && originId) {
      list = list.filter((a) => a.id !== originId);
      continue;
    }

    if (prop.tipoAccion === 'editar' && originId) {
      const idx = list.findIndex((a) => a.id === originId);
      if (idx >= 0) {
        const prev = list[idx];
        const next: ActividadEleva = {
          ...prev,
          titulo: prop.tituloActividad || prev.titulo,
        };
        if (prev.habilidad === 'anticipacion_ocular' && payload.textoHuecos) {
          const lineas = String(payload.textoHuecos).split('\n').filter((l) => l.trim());
          const sols: string[] = Array.isArray(payload.soluciones) ? payload.soluciones : [];
          next.textoConHuecos = lineas.map((ln, i) => {
            const parts = ln.split('___');
            const sol = sols[i] || prev.textoConHuecos?.[i]?.palabraCorrecta || 'palabra';
            return {
              segmentoInicial: (parts[0] || '').trim(),
              huecoIndice: i,
              palabraCorrecta: sol,
              opciones: prev.textoConHuecos?.[i]?.opciones || [sol, 'otra', 'opción'],
              segmentoContinuacion: (parts[1] || '').trim(),
            };
          });
        } else if (prev.habilidad === 'articulacion_diccion' && Array.isArray(payload.clasificacion)) {
          const lineasItem = payload.clasificacion.find((c: any) => c.categoria?.toLowerCase().includes('línea')) || payload.clasificacion[0];
          if (lineasItem?.itemsStr) {
            next.ejercicioArticulacion = {
              tipo: prev.ejercicioArticulacion?.tipo || 'trabalenguas',
              lineas: String(lineasItem.itemsStr).split('|').map((s) => s.trim()).filter(Boolean),
              fonemasFoco: prev.ejercicioArticulacion?.fonemasFoco || ['/r/', '/tr/'],
              consejoArticulacion: payload.parametrosMision || prev.ejercicioArticulacion?.consejoArticulacion || prop.descripcionDetallada,
            };
          }
        } else if (prev.habilidad === 'respiracion_entonacion') {
          next.ejercicioModulacion = {
            fragmento: payload.parametrosMision || payload.textoBase || prev.ejercicioModulacion?.fragmento || '',
            guiaPausas: payload.condicionVictoria || prev.ejercicioModulacion?.guiaPausas || '',
            signosFoco: prev.ejercicioModulacion?.signosFoco || ['¿?', '¡!'],
            consejoProsodia: prop.descripcionDetallada,
          };
        }
        list[idx] = next;
      }
      continue;
    }

    if (prop.tipoAccion === 'crear' && targetHabilidad === habilidad) {
      const nextNum = list.length + 1;
      const baseCreated: ActividadEleva = {
        id: prop.id,
        curso: cursoNorm,
        habilidad: targetHabilidad,
        numeroActividad: nextNum,
        titulo: prop.tituloActividad,
        obraReferencia: `Propuesta · ${prop.docenteNombre}`,
        nivelDificultad: (payload.nivelDificultad as any) || 'Consolidación',
      };

      if (targetHabilidad === 'anticipacion_ocular') {
        const lineas = String(payload.textoHuecos || prop.descripcionDetallada).split('\n').filter(Boolean);
        const sols: string[] = Array.isArray(payload.soluciones) ? payload.soluciones : ['sol'];
        baseCreated.textoConHuecos = lineas.map((ln, i) => {
          const parts = ln.split('___');
          const sol = sols[i] || sols[0] || 'palabra';
          return {
            segmentoInicial: (parts[0] || ln).trim(),
            huecoIndice: i,
            palabraCorrecta: sol,
            opciones: [sol, 'camino', 'nube'],
            segmentoContinuacion: (parts[1] || '').trim(),
          };
        });
      } else if (targetHabilidad === 'lexico_sustitucion') {
        baseCreated.textoParaSustitucion = {
          textoCompleto: payload.textoBase || prop.descripcionDetallada,
          palabrasMarcadas: Array.isArray(payload.pares)
            ? payload.pares.map((pr: any) => ({
                palabraOriginal: pr.elementoA || 'rápido',
                tipo: 'sinonimo',
                opciones: [pr.elementoB || 'veloz', 'lento', 'pesado'],
                opcionCorrecta: pr.elementoB || 'veloz',
                explicacion: prop.descripcionDetallada,
              }))
            : [],
        };
      } else if (targetHabilidad === 'articulacion_diccion') {
        baseCreated.ejercicioArticulacion = {
          tipo: 'trabalenguas',
          lineas: String(payload.parametrosMision || prop.descripcionDetallada).split('\n').filter(Boolean),
          fonemasFoco: ['/r/', '/l/'],
          consejoArticulacion: payload.condicionVictoria || prop.descripcionDetallada,
        };
      } else {
        baseCreated.ejercicioModulacion = {
          fragmento: payload.parametrosMision || payload.textoBase || prop.descripcionDetallada,
          guiaPausas: payload.condicionVictoria || 'Pausa breve en comas (,) y descansa en los puntos (.).',
          signosFoco: ['¿?', '¡!', ','],
          consejoProsodia: prop.descripcionDetallada,
        };
      }
      list.push(baseCreated);
    }
  }

  return list;
}

/**
 * Aplica propuestas aprobadas sobre un Subcontenido de Subo de Nivel.
 */
export function applyProposalsToSuboDeNivel(
  basePracticar: ActividadJuego[],
  baseMejorar: ActividadJuego[],
  curso: string,
  subcontenidoId: string,
  proposals: CurriculumProposal[]
): { practicar: ActividadJuego[]; mejorar: ActividadJuego[] } {
  const cursoNorm = normalizeCursoKey(curso);
  const relevantes = [...proposals]
    .filter(
      (p) =>
        isProposalApproved(p) &&
        p.modulo === 'subo_nivel' &&
        normalizeCursoKey(p.curso) === cursoNorm
    )
    .reverse();

  let practicar = [...basePracticar];
  let mejorar = [...baseMejorar];

  for (const prop of relevantes) {
    if (
      prop.tipologia === 'teoria_subcontenido' ||
      (prop.actividadOrigenId && prop.actividadOrigenId.startsWith('teoria__')) ||
      (prop.subgrupoId && prop.subgrupoId.endsWith('::teoria'))
    ) {
      continue;
    }
    const payload = parseProposalJsonSafe(prop.datosActividadJson);
    const targetSub = prop.subgrupoId || payload.subcontenidoId || '';
    const matchesSub =
      targetSub === subcontenidoId ||
      targetSub.startsWith(`${subcontenidoId}::`) ||
      (!targetSub && prop.tipoAccion === 'crear');

    if (!matchesSub && !prop.actividadOrigenId) continue;

    const modo: 'practicar' | 'mejorar' = targetSub.endsWith('::mejorar') || payload.modo === 'mejorar'
      ? 'mejorar'
      : 'practicar';

    if (prop.tipoAccion === 'eliminar' && prop.actividadOrigenId) {
      practicar = practicar.filter((a) => a.id !== prop.actividadOrigenId);
      mejorar = mejorar.filter((a) => a.id !== prop.actividadOrigenId);
      continue;
    }

    const toActividadJuego = (): ActividadJuego | null => {
      if (prop.tipologia === 'cuestionario_lectura' && Array.isArray(payload.preguntas) && payload.preguntas[0]) {
        const q = payload.preguntas[0];
        return {
          id: prop.actividadOrigenId || prop.id,
          modo,
          mecanica: 'opcion_multiple',
          pregunta: q.enunciado || prop.tituloActividad,
          opciones: Array.isArray(q.opciones) ? q.opciones.filter(Boolean) : ['Opción A', 'Opción B'],
          respuestaCorrecta: typeof q.correctaIndex === 'number' ? q.correctaIndex : 0,
          explicacion: prop.descripcionDetallada,
        };
      }
      if (prop.tipologia === 'emparejamiento' && Array.isArray(payload.pares)) {
        return {
          id: prop.actividadOrigenId || prop.id,
          modo,
          mecanica: 'parejas_semanticas',
          pregunta: prop.tituloActividad,
          opciones: payload.pares.map((pr: any) => `${pr.elementoA} - ${pr.elementoB}`),
          respuestaCorrecta: 0,
          explicacion: prop.descripcionDetallada,
        };
      }
      if (prop.tipologia === 'completar_huecos' && payload.textoHuecos) {
        const sols = Array.isArray(payload.soluciones) ? payload.soluciones : [];
        return {
          id: prop.actividadOrigenId || prop.id,
          modo,
          mecanica: 'completar_hueco',
          pregunta: String(payload.textoHuecos),
          opciones: sols.length > 0 ? sols : ['opción'],
          respuestaCorrecta: 0,
          explicacion: prop.descripcionDetallada,
        };
      }
      if (prop.tipologia === 'clasificacion_ordenacion' && Array.isArray(payload.clasificacion) && payload.clasificacion[0]) {
        const items = String(payload.clasificacion[0].itemsStr || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        return {
          id: prop.actividadOrigenId || prop.id,
          modo,
          mecanica: 'arrastrar_ordenar',
          pregunta: prop.tituloActividad,
          itemsParaOrdenar: items,
          respuestaCorrecta: items,
          explicacion: prop.descripcionDetallada,
        };
      }
      if (prop.tipologia === 'taquitoscopio_palabras' && Array.isArray(payload.palabrasDetalle) && payload.palabrasDetalle[0]) {
        const w = payload.palabrasDetalle[0];
        const opts = [w.palabra, ...(w.distractores || generarDistractoresPalabra(w.palabra))].slice(0, 4);
        return {
          id: prop.actividadOrigenId || prop.id,
          modo,
          mecanica: 'taquitoscopio',
          pregunta: `¿Qué palabra apareció en el destello? (${prop.tituloActividad})`,
          palabraFlash: w.palabra,
          palabraFlashMs: Number(payload.velocidadSugeridaMs) || 260,
          opciones: opts,
          respuestaCorrecta: 0,
          explicacion: prop.descripcionDetallada,
        };
      }
      return {
        id: prop.actividadOrigenId || prop.id,
        modo,
        mecanica: 'opcion_multiple',
        pregunta: payload.parametrosMision || prop.tituloActividad,
        opciones: [payload.condicionVictoria || 'Respuesta correcta', 'Alternativa 1', 'Alternativa 2'],
        respuestaCorrecta: 0,
        explicacion: prop.descripcionDetallada,
      };
    };

    const act = toActividadJuego();
    if (!act) continue;

    if (prop.tipoAccion === 'editar' && prop.actividadOrigenId) {
      const idxP = practicar.findIndex((a) => a.id === prop.actividadOrigenId);
      const idxM = mejorar.findIndex((a) => a.id === prop.actividadOrigenId);
      if (idxP >= 0) practicar[idxP] = { ...practicar[idxP], ...act, modo: 'practicar' };
      else if (idxM >= 0) mejorar[idxM] = { ...mejorar[idxM], ...act, modo: 'mejorar' };
    } else if (prop.tipoAccion === 'crear' && targetSub.startsWith(subcontenidoId)) {
      if (modo === 'mejorar') mejorar.push(act);
      else practicar.push(act);
    }
  }

  return { practicar, mejorar };
}

// ============================================================================
// OVERLAY ESTRUCTURADO DE PREGUNTA COMPLETA (OCULUX MATH)
// Soporta title, prompt, options[], correctIndex, hint y explanation
// ============================================================================

export interface MathQuestionOverlayPatch {
  activityId?: string;
  title?: string;
  prompt?: string;
  options?: string[];
  correctIndex?: number;
  responseFormat?: ResponseFormatPayload;
  hint?: string;
  explanation?: string;
  dificultad?: 'inicial' | 'intermedio' | 'avanzado';
  locale?: 'es' | 'ca' | 'eu' | 'gl';
  notasPedagogicas?: string;
  workModel?: AttachedWorkModel | null;
  isCustomNew?: boolean;
}

export function normalizeAttachedWorkModel(raw: any): AttachedWorkModel | null | undefined {
  if (raw === null) return null;
  if (!raw || typeof raw !== 'object') return undefined;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : '';
  const label = typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : '';
  const teacherNote =
    typeof raw.teacherNote === 'string' && raw.teacherNote.trim() ? raw.teacherNote.trim() : undefined;
  if (!id && !teacherNote) return undefined;
  const modRaw = typeof raw.moduleId === 'string' ? raw.moduleId : 'gimnasio';
  const moduleId: AttachedWorkModel['moduleId'] =
    modRaw === 'oido_maestro' || modRaw === 'maestro_numero' || modRaw === 'ideal'
      ? modRaw
      : 'gimnasio';
  const steps = Array.isArray(raw.steps)
    ? raw.steps.map((s: unknown) => String(s ?? '').trim()).filter(Boolean)
    : [];
  if (id === 'libre' && !teacherNote) return null;
  return {
    id: id || 'libre',
    moduleId,
    category: typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : undefined,
    label: label || 'Esquema personalizado',
    steps,
    ...(teacherNote ? { teacherNote } : {}),
  };
}

const LOCAL_RESPONSE_FORMAT_KEY = 'oculux_local_response_formats_v1';

export function saveLocalProposalBackup(proposalId: string, payload: Record<string, any>): void {
  if (typeof window === 'undefined' || !proposalId) return;
  try {
    const raw = localStorage.getItem(LOCAL_RESPONSE_FORMAT_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (map && typeof map === 'object') {
      map[proposalId] = { ...payload, savedAt: new Date().toISOString() };
      localStorage.setItem(LOCAL_RESPONSE_FORMAT_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function parseLocaleNumber(raw: string | number | undefined | null): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function normalizeResponseFormatPayload(raw: any): ResponseFormatPayload | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const fmt = raw.format;

  if (fmt === 'numeric_input') {
    const exactValue = parseLocaleNumber(
      raw.exactValue ?? raw.correctNumericAnswer ?? raw.value
    );
    if (exactValue === null) return undefined;
    const rawTol = parseLocaleNumber(raw.tolerance);
    const tolerance = rawTol !== null && rawTol >= 0 ? rawTol : undefined;
    const unit = typeof raw.unit === 'string' && raw.unit.trim() ? raw.unit.trim() : undefined;
    return {
      format: 'numeric_input',
      exactValue,
      ...(tolerance !== undefined ? { tolerance } : {}),
      ...(unit ? { unit } : {}),
    };
  }

  if (fmt === 'boolean') {
    if (typeof raw.isTrue === 'boolean') {
      return { format: 'boolean', isTrue: raw.isTrue };
    }
    if (typeof raw.correctBoolean === 'boolean') {
      return { format: 'boolean', isTrue: raw.correctBoolean };
    }
    return undefined;
  }

  if (fmt === 'ordering') {
    const rawItems = Array.isArray(raw.items)
      ? raw.items
      : Array.isArray(raw.orderingItems)
      ? raw.orderingItems
      : [];
    const items = rawItems.map((it: unknown) => String(it ?? '').trim()).filter(Boolean);
    if (items.length < 2) return undefined;
    const directionLabel =
      typeof raw.directionLabel === 'string' && raw.directionLabel.trim()
        ? raw.directionLabel.trim()
        : typeof raw.orderingDirection === 'string' && raw.orderingDirection.trim()
        ? raw.orderingDirection.trim()
        : undefined;
    return {
      format: 'ordering',
      items,
      ...(directionLabel ? { directionLabel } : {}),
    };
  }

  if (fmt === 'multiple_choice') {
    const rawOpts = Array.isArray(raw.options)
      ? raw.options
      : Array.isArray(raw.opciones)
      ? raw.opciones
      : [];
    const options = rawOpts.map((o: unknown) => String(o ?? '').trim()).filter(Boolean);
    if (options.length < 2) return undefined;
    const rawIdx = typeof raw.correctIndex === 'number' ? raw.correctIndex : 0;
    const correctIndex = rawIdx >= 0 && rawIdx < options.length ? rawIdx : 0;
    return { format: 'multiple_choice', options, correctIndex };
  }

  return undefined;
}

export function evaluateResponseFormatAnswer(
  responseFormat: ResponseFormatPayload,
  answer: {
    selectedIndex?: number | null;
    numericRaw?: string;
    booleanValue?: boolean | null;
    orderedItems?: string[];
  }
): boolean {
  switch (responseFormat.format) {
    case 'multiple_choice':
      return answer.selectedIndex === responseFormat.correctIndex;
    case 'numeric_input': {
      const num = parseLocaleNumber(answer.numericRaw);
      if (num === null) return false;
      const tol =
        typeof responseFormat.tolerance === 'number' && responseFormat.tolerance >= 0
          ? responseFormat.tolerance
          : 0;
      return Math.abs(num - responseFormat.exactValue) <= Math.max(tol, 1e-9);
    }
    case 'boolean':
      return typeof answer.booleanValue === 'boolean' && answer.booleanValue === responseFormat.isTrue;
    case 'ordering': {
      const candidate = answer.orderedItems;
      if (!Array.isArray(candidate) || candidate.length !== responseFormat.items.length) {
        return false;
      }
      return responseFormat.items.every((expected, idx) => candidate[idx] === expected);
    }
  }
}

export function shuffleItemsDeterministic<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    hash ^= i * 37;
    hash = Math.imul(hash, 16777619);
    const j = Math.abs(hash) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  // Ensure ordering preview/challenge doesn't accidentally start already solved when >= 2 unique items
  const allSame = arr.every((val, idx) => val === items[idx]);
  if (allSame && new Set(items).size > 1) {
    const tmp = arr[0];
    arr[0] = arr[arr.length - 1];
    arr[arr.length - 1] = tmp;
  }
  return arr;
}

export function extractMathOverlayPatch(
  proposal: CurriculumProposal | null | undefined
): MathQuestionOverlayPatch | null {
  if (!proposal) return null;
  const payload = parseProposalJsonSafe(proposal.datosActividadJson);

  const title =
    typeof payload.title === 'string' && payload.title.trim()
      ? payload.title.trim()
      : proposal.tituloActividad?.trim() || undefined;

  const prompt =
    typeof payload.prompt === 'string' && payload.prompt.trim()
      ? payload.prompt.trim()
      : typeof payload.enunciado === 'string' && payload.enunciado.trim()
      ? payload.enunciado.trim()
      : undefined;

  let options: string[] | undefined;
  if (Array.isArray(payload.options)) {
    const cleaned = payload.options.map((o: unknown) => String(o ?? '').trim()).filter(Boolean);
    if (cleaned.length >= 2) options = cleaned;
  } else if (Array.isArray(payload.opciones)) {
    const cleaned = payload.opciones.map((o: unknown) => String(o ?? '').trim()).filter(Boolean);
    if (cleaned.length >= 2) options = cleaned;
  }

  const rawCorrect =
    typeof payload.correctIndex === 'number'
      ? payload.correctIndex
      : typeof payload.correctaIndex === 'number'
      ? payload.correctaIndex
      : undefined;

  const correctIndex =
    options && options.length >= 2
      ? typeof rawCorrect === 'number' && rawCorrect >= 0 && rawCorrect < options.length
        ? rawCorrect
        : 0
      : undefined;

  const hint =
    typeof payload.hint === 'string' && payload.hint.trim()
      ? payload.hint.trim()
      : Array.isArray(payload.pistas) && payload.pistas.length > 0 && String(payload.pistas[0] || '').trim()
      ? String(payload.pistas[0]).trim()
      : typeof payload.hintLevel1 === 'string' && payload.hintLevel1.trim()
      ? payload.hintLevel1.trim()
      : undefined;

  const explanation =
    typeof payload.explanation === 'string' && payload.explanation.trim()
      ? payload.explanation.trim()
      : typeof payload.explicacion === 'string' && payload.explicacion.trim()
      ? payload.explicacion.trim()
      : typeof payload.notasPedagogicas === 'string' && payload.notasPedagogicas.trim()
      ? payload.notasPedagogicas.trim()
      : proposal.descripcionDetallada?.trim() || undefined;

  const diffRaw = payload.dificultad || payload.level;
  const dificultad: MathQuestionOverlayPatch['dificultad'] =
    diffRaw === 'inicial' || diffRaw === 'aprendiz'
      ? 'inicial'
      : diffRaw === 'avanzado' || diffRaw === 'experto' || diffRaw === 'maestro'
      ? 'avanzado'
      : diffRaw === 'intermedio' || diffRaw === 'explorador'
      ? 'intermedio'
      : undefined;

  const localeRaw = payload.locale;
  const locale: MathQuestionOverlayPatch['locale'] =
    localeRaw === 'es' || localeRaw === 'ca' || localeRaw === 'eu' || localeRaw === 'gl'
      ? localeRaw
      : undefined;

  const responseFormat =
    normalizeResponseFormatPayload(payload.responseFormat) ||
    normalizeResponseFormatPayload(payload) ||
    (options && options.length >= 2
      ? {
          format: 'multiple_choice' as const,
          options,
          correctIndex: correctIndex ?? 0,
        }
      : undefined);

  return {
    activityId: proposal.actividadOrigenId || proposal.id,
    title,
    prompt,
    options,
    correctIndex,
    responseFormat,
    hint,
    explanation,
    dificultad,
    locale,
    notasPedagogicas:
      typeof payload.notasPedagogicas === 'string'
        ? payload.notasPedagogicas.trim()
        : proposal.descripcionDetallada?.trim() || undefined,
    workModel: normalizeAttachedWorkModel(payload.workModel),
    isCustomNew: proposal.tipoAccion === 'crear',
  };
}

function normalizeSupportedLangClient(lang?: string): SupportedLang {
  if (lang === 'ca' || lang === 'eu' || lang === 'gl') return lang;
  return 'es';
}

function getLatestApprovedPatchMap(
  proposals: CurriculumProposal[],
  curso: string,
  allowedModules: string[],
  currentLang: SupportedLang = 'es'
): Map<string, { prop: CurriculumProposal; patch: MathQuestionOverlayPatch }> {
  const cursoKey = normalizeCursoKey(curso);
  const map = new Map<string, { prop: CurriculumProposal; patch: MathQuestionOverlayPatch }>();

  const sorted = proposals
    .filter(
      (p) =>
        isProposalApproved(p) &&
        allowedModules.includes(p.modulo) &&
        normalizeCursoKey(p.curso) === cursoKey
    )
    .sort((a, b) => (a.fechaCreacion || '').localeCompare(b.fechaCreacion || ''));

  for (const prop of sorted) {
    const patch = extractMathOverlayPatch(prop);
    if (!patch) continue;
    const patchLocale: SupportedLang = patch.locale || 'es';
    if (patchLocale !== currentLang) continue;
    const key = prop.actividadOrigenId || prop.id;
    map.set(key, { prop, patch });
  }
  return map;
}

function resolveIsolatedActivityPatch(
  activityPatches: ActivityLanguagePatchesMap | undefined,
  candidateIds: string[],
  currentLang: SupportedLang
): ActivityLocalePatch | null {
  if (!activityPatches) return null;
  for (const id of candidateIds) {
    const perLang = activityPatches[id];
    if (perLang && perLang[currentLang]) {
      return perLang[currentLang] || null;
    }
  }
  return null;
}

function localePatchToOverlay(
  activityId: string,
  lp: ActivityLocalePatch,
  currentLang: SupportedLang
): MathQuestionOverlayPatch {
  return {
    activityId,
    title: lp.title,
    prompt: lp.prompt,
    options: lp.options,
    correctIndex: lp.correctIndex,
    responseFormat: lp.responseFormat,
    hint: lp.hint,
    explanation: lp.explanation,
    dificultad: lp.dificultad,
    locale: currentLang,
    notasPedagogicas: lp.notasPedagogicas,
    workModel: normalizeAttachedWorkModel(lp.workModel),
  };
}

/**
 * Aplica parches aprobados y parches aislados por idioma a las misiones de Oído Maestro Matemático.
 */
export function applyMathOverlaysToOidoMissions<
  T extends {
    id: string;
    curso: any;
    numero: number;
    titulo: string;
    tematica: string;
    guionAudio: string;
    pistasBlocNotas: string[];
    preguntas: Array<{
      id: string;
      enunciado: string;
      opciones: string[];
      correctaIndex: number;
      explicacion: string;
      errorSiFalla: any;
    }>;
    overlayPatch?: MathQuestionOverlayPatch;
  },
>(
  baseMissions: T[],
  curso: string,
  proposals: CurriculumProposal[],
  activityPatches?: ActivityLanguagePatchesMap,
  currentLang: SupportedLang = 'es'
): T[] {
  const patchMap = getLatestApprovedPatchMap(proposals, curso, ['oido_maestro'], currentLang);

  const updated = baseMissions.map((m) => {
    const isolated = resolveIsolatedActivityPatch(activityPatches, [`oido_${m.id}`, m.id], currentLang);
    const entry = patchMap.get(`oido_${m.id}`) || patchMap.get(m.id);
    const patch: MathQuestionOverlayPatch | undefined = isolated
      ? { ...(entry?.patch || {}), ...localePatchToOverlay(m.id, isolated, currentLang) }
      : entry?.patch;
    if (!patch) return m;
    const nextPreguntas = m.preguntas.map((q, idx) => {
      if (idx !== 0) return q;
      return {
        ...q,
        enunciado: patch.prompt || q.enunciado,
        opciones: patch.options && patch.options.length >= 2 ? [...patch.options] : q.opciones,
        correctaIndex:
          patch.options && patch.options.length >= 2 && typeof patch.correctIndex === 'number'
            ? patch.correctIndex
            : q.correctaIndex,
        explicacion: patch.explanation || q.explicacion,
      };
    });
    return {
      ...m,
      titulo: patch.title || m.titulo,
      guionAudio: patch.prompt || m.guionAudio,
      pistasBlocNotas: patch.hint ? [patch.hint, ...m.pistasBlocNotas.filter((p) => p !== patch.hint)] : m.pistasBlocNotas,
      preguntas: nextPreguntas,
      overlayPatch: patch,
      workModel: patch.workModel !== undefined ? patch.workModel : (m as any).workModel,
    };
  });

  // Append newly created custom Oído Maestro missions for this language
  let extraNum = baseMissions.length;
  patchMap.forEach(({ prop, patch }) => {
    if (prop.tipoAccion !== 'crear' || !patch.prompt) return;
    extraNum += 1;
    const opts = patch.options && patch.options.length >= 2 ? patch.options : ['Opción A', 'Opción B'];
    const cIdx = typeof patch.correctIndex === 'number' ? patch.correctIndex : 0;
    updated.push({
      ...(baseMissions[0] || ({} as T)),
      id: `custom_oido_${prop.id}`,
      curso: normalizeCursoKey(curso) as any,
      numero: extraNum,
      titulo: patch.title || prop.tituloActividad || `Reto docente ${extraNum}`,
      tematica: 'Actividad personalizada',
      guionAudio: patch.prompt,
      pistasBlocNotas: patch.hint ? [patch.hint] : [],
      preguntas: [
        {
          id: `custom_oq_${prop.id}`,
          enunciado: patch.prompt,
          opciones: [...opts],
          correctaIndex: cIdx,
          explicacion: patch.explanation || prop.descripcionDetallada || '¡Respuesta correcta!',
          errorSiFalla: 'datos_intrusos',
        },
      ],
      overlayPatch: { ...patch, isCustomNew: true },
      workModel: patch.workModel ?? null,
    });
  });

  return updated;
}

/**
 * Aplica parches aislados por idioma y propuestas aprobadas a Maestro del Número.
 */
export function applyMathOverlaysToMaestroMissions<
  T extends {
    id: string;
    curso: any;
    numero: number;
    titulo: string;
    capsulaCpa: any;
    retos: Array<{
      id: string;
      enunciado: string;
      opciones: string[];
      correctaIndex: number;
      explicacion: string;
      errorSiFalla: any;
    }>;
    overlayPatch?: MathQuestionOverlayPatch;
  },
>(
  baseMissions: T[],
  curso: string,
  proposals: CurriculumProposal[],
  activityPatches?: ActivityLanguagePatchesMap,
  currentLang: SupportedLang = 'es'
): T[] {
  const patchMap = getLatestApprovedPatchMap(proposals, curso, ['curriculo_maestro'], currentLang);

  const updated = baseMissions.map((m) => {
    const isolated = resolveIsolatedActivityPatch(activityPatches, [`maestro_${m.id}`, m.id], currentLang);
    const entry = patchMap.get(`maestro_${m.id}`) || patchMap.get(m.id);
    const patch: MathQuestionOverlayPatch | undefined = isolated
      ? { ...(entry?.patch || {}), ...localePatchToOverlay(m.id, isolated, currentLang) }
      : entry?.patch;
    if (!patch) return m;
    const nextRetos = m.retos.map((r, idx) => {
      if (idx !== 0) return r;
      return {
        ...r,
        enunciado: patch.prompt || r.enunciado,
        opciones: patch.options && patch.options.length >= 2 ? [...patch.options] : r.opciones,
        correctaIndex:
          patch.options && patch.options.length >= 2 && typeof patch.correctIndex === 'number'
            ? patch.correctIndex
            : r.correctaIndex,
        explicacion: patch.explanation || r.explicacion,
      };
    });
    return {
      ...m,
      titulo: patch.title || m.titulo,
      capsulaCpa: patch.hint ? { ...m.capsulaCpa, ideaClave: patch.hint } : m.capsulaCpa,
      retos: nextRetos,
      overlayPatch: patch,
      workModel: patch.workModel !== undefined ? patch.workModel : (m as any).workModel,
    };
  });

  let extraNum = baseMissions.length;
  patchMap.forEach(({ prop, patch }) => {
    if (prop.tipoAccion !== 'crear' || !patch.prompt) return;
    if (prop.grupoCategoria && prop.grupoCategoria !== 'maestro_numero') return;
    extraNum += 1;
    const opts = patch.options && patch.options.length >= 2 ? patch.options : ['Opción A', 'Opción B'];
    const cIdx = typeof patch.correctIndex === 'number' ? patch.correctIndex : 0;
    const baseTemplate = baseMissions[0];
    if (!baseTemplate) return;
    updated.push({
      ...baseTemplate,
      id: `custom_maestro_${prop.id}`,
      curso: normalizeCursoKey(curso) as any,
      numero: extraNum,
      titulo: patch.title || prop.tituloActividad || `Actividad docente ${extraNum}`,
      capsulaCpa: patch.hint
        ? { ...baseTemplate.capsulaCpa, ideaClave: patch.hint }
        : baseTemplate.capsulaCpa,
      retos: [
        {
          id: `custom_mr_${prop.id}`,
          enunciado: patch.prompt,
          opciones: [...opts],
          correctaIndex: cIdx,
          explicacion: patch.explanation || prop.descripcionDetallada || '¡Bien resuelto!',
          errorSiFalla: 'valor_posicional',
        },
      ],
      overlayPatch: { ...patch, isCustomNew: true },
      workModel: patch.workModel ?? null,
    });
  });

  return updated;
}

/**
 * Aplica parches aislados por idioma y propuestas aprobadas a Flash Numérico.
 */
export function applyMathOverlaysToFlashMissions<
  T extends {
    id: string;
    curso: any;
    numero: number;
    titulo: string;
    objetivoCurricular: string;
    items: Array<{
      id: string;
      tipo: any;
      consigna: string;
      opciones: string[];
      correctaIndex: number;
      explicacion: string;
    }>;
    overlayPatch?: MathQuestionOverlayPatch;
  },
>(
  baseMissions: T[],
  curso: string,
  proposals: CurriculumProposal[],
  activityPatches?: ActivityLanguagePatchesMap,
  currentLang: SupportedLang = 'es'
): T[] {
  const patchMap = getLatestApprovedPatchMap(proposals, curso, ['curriculo_maestro'], currentLang);

  return baseMissions.map((m) => {
    const isolated = resolveIsolatedActivityPatch(activityPatches, [`flash_${m.id}`, m.id], currentLang);
    const entry = patchMap.get(`flash_${m.id}`) || patchMap.get(m.id);
    const patch: MathQuestionOverlayPatch | undefined = isolated
      ? { ...(entry?.patch || {}), ...localePatchToOverlay(m.id, isolated, currentLang) }
      : entry?.patch;
    if (!patch) return m;
    const nextItems = m.items.map((it, idx) => {
      if (idx !== 0) return it;
      return {
        ...it,
        consigna: patch.prompt || it.consigna,
        opciones: patch.options && patch.options.length >= 2 ? [...patch.options] : it.opciones,
        correctaIndex:
          patch.options && patch.options.length >= 2 && typeof patch.correctIndex === 'number'
            ? patch.correctIndex
            : it.correctaIndex,
        explicacion: patch.explanation || it.explicacion,
      };
    });
    return {
      ...m,
      titulo: patch.title || m.titulo,
      objetivoCurricular: patch.hint || m.objetivoCurricular,
      items: nextItems,
      overlayPatch: patch,
    };
  });
}

/**
 * Aplica parches aislados por idioma y propuestas aprobadas a Salón de Juegos.
 */
export function applyMathOverlaysToSalonMissions<
  T extends {
    id: string;
    titulo: string;
    subtitulo: string;
    objetivoCurricular: string;
    reglaCopiloto: string;
    overlayPatch?: MathQuestionOverlayPatch;
  },
>(
  baseMissions: T[],
  curso: string,
  proposals: CurriculumProposal[] = [],
  activityPatches?: ActivityLanguagePatchesMap,
  currentLang: SupportedLang = 'es'
): T[] {
  const patchMap = getLatestApprovedPatchMap(proposals, curso, ['juegos_logica'], currentLang);

  return baseMissions.map((m) => {
    const isolated = resolveIsolatedActivityPatch(activityPatches, [`salon_${m.id}`, m.id], currentLang);
    const entry = patchMap.get(`salon_${m.id}`) || patchMap.get(m.id);
    const patch: MathQuestionOverlayPatch | undefined = isolated
      ? { ...(entry?.patch || {}), ...localePatchToOverlay(m.id, isolated, currentLang) }
      : entry?.patch;
    if (!patch) return m;
    return {
      ...m,
      titulo: patch.title || m.titulo,
      subtitulo: isolated?.description || patch.prompt || m.subtitulo,
      objetivoCurricular: patch.prompt || m.objetivoCurricular,
      reglaCopiloto: patch.hint || patch.explanation || m.reglaCopiloto,
      overlayPatch: patch,
    };
  });
}

/**
 * Aplica parches aislados por idioma y propuestas aprobadas a Detective de Imposibles (Manipulativos CPA).
 */
export function applyMathOverlaysToDetectiveMissions<
  T extends {
    id: string;
    curso: any;
    numero: number;
    titulo: string;
    textoCaso: string;
    justificacionOpciones: string[];
    justificacionCorrectaIndex: number;
    explicacionExperta: string;
    overlayPatch?: MathQuestionOverlayPatch;
  },
>(
  baseMissions: T[],
  curso: string,
  proposals: CurriculumProposal[],
  activityPatches?: ActivityLanguagePatchesMap,
  currentLang: SupportedLang = 'es'
): T[] {
  const patchMap = getLatestApprovedPatchMap(proposals, curso, ['manipulativos_cpa'], currentLang);

  return baseMissions.map((m) => {
    const isolated = resolveIsolatedActivityPatch(activityPatches, [`detective_${m.id}`, m.id], currentLang);
    const entry = patchMap.get(`detective_${m.id}`) || patchMap.get(m.id);
    const patch: MathQuestionOverlayPatch | undefined = isolated
      ? { ...(entry?.patch || {}), ...localePatchToOverlay(m.id, isolated, currentLang) }
      : entry?.patch;
    if (!patch) return m;
    return {
      ...m,
      titulo: patch.title || m.titulo,
      textoCaso: patch.prompt || m.textoCaso,
      justificacionOpciones:
        patch.options && patch.options.length >= 2 ? [...patch.options] : m.justificacionOpciones,
      justificacionCorrectaIndex:
        patch.options && patch.options.length >= 2 && typeof patch.correctIndex === 'number'
          ? patch.correctIndex
          : m.justificacionCorrectaIndex,
      explicacionExperta: patch.explanation || m.explicacionExperta,
      overlayPatch: patch,
    };
  });
}

/**
 * Aplica parches aislados por idioma y propuestas aprobadas a Laboratorio IDEAL.
 */
export function applyMathOverlaysToIdealMissions<
  T extends {
    id: string;
    titulo: string;
    enunciado: string;
    operacionOpciones: string[];
    operacionCorrectaIndex: number;
    alertaPalabraClave?: string;
    overlayPatch?: MathQuestionOverlayPatch;
  },
>(
  baseMissions: T[],
  curso: string,
  proposals: CurriculumProposal[],
  activityPatches?: ActivityLanguagePatchesMap,
  currentLang: SupportedLang = 'es'
): T[] {
  const patchMap = getLatestApprovedPatchMap(proposals, curso, ['curriculo_maestro'], currentLang);

  return baseMissions.map((m) => {
    const isolated = resolveIsolatedActivityPatch(activityPatches, [`ideal_${m.id}`, m.id], currentLang);
    const entry = patchMap.get(`ideal_${m.id}`) || patchMap.get(m.id);
    const patch: MathQuestionOverlayPatch | undefined = isolated
      ? { ...(entry?.patch || {}), ...localePatchToOverlay(m.id, isolated, currentLang) }
      : entry?.patch;
    if (!patch) return m;
    return {
      ...m,
      titulo: patch.title || m.titulo,
      enunciado: patch.prompt || m.enunciado,
      operacionOpciones:
        patch.options && patch.options.length >= 2 ? [...patch.options] : m.operacionOpciones,
      operacionCorrectaIndex:
        patch.options && patch.options.length >= 2 && typeof patch.correctIndex === 'number'
          ? patch.correctIndex
          : m.operacionCorrectaIndex,
      alertaPalabraClave: patch.hint || m.alertaPalabraClave,
      overlayPatch: patch,
      workModel: patch.workModel !== undefined ? patch.workModel : (m as any).workModel,
    };
  });
}

/**
 * Aplica parches aislados por idioma y propuestas aprobadas a los 8 escalones del Gimnasio Adaptativo.
 */
export function applyMathOverlaysToGimnasioSteps(
  baseSteps: LocalizedGimnasioStep[],
  curso: string,
  proposals: CurriculumProposal[],
  activityPatches?: ActivityLanguagePatchesMap,
  currentLang: SupportedLang = 'es'
): LocalizedGimnasioStep[] {
  const patchMap = getLatestApprovedPatchMap(proposals, curso, ['gimnasio'], currentLang);

  const patchedBase = baseSteps.map((s) => {
    const isolated = resolveIsolatedActivityPatch(activityPatches, [`gim_${s.id}`, s.id], currentLang);
    const entry = patchMap.get(`gim_${s.id}`) || patchMap.get(s.id);
    const patch: MathQuestionOverlayPatch | undefined = isolated
      ? { ...(entry?.patch || {}), ...localePatchToOverlay(s.id, isolated, currentLang) }
      : entry?.patch;
    if (!patch) return s;
    return {
      ...s,
      titulo: patch.title || s.titulo,
      subtitulo: isolated?.description || patch.prompt || s.subtitulo,
      pistaCpa: patch.hint || s.pistaCpa,
      workModel: patch.workModel !== undefined ? patch.workModel : s.workModel,
    };
  });

  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const ciclo = resolveCicloForCurso(cursoNorm);
  const existingProposalIds = new Set(
    patchedBase.map((s) => s.sourceProposalId).filter(Boolean) as string[]
  );
  const existingTitles = new Set(
    patchedBase.map((s) => `${s.id}::${s.titulo.trim().toLowerCase()}`)
  );
  let nextEscalon = patchedBase.length;

  patchMap.forEach(({ prop, patch }) => {
    if (prop.tipoAccion !== 'crear') return;
    if (existingProposalIds.has(prop.id)) return;
    const raw = parseProposalJsonSafe(prop.datosActividadJson);
    const cp = raw?.customParams;
    if (!cp || typeof cp !== 'object') return;

    const opRaw = String(cp.operation || 'division');
    const operation: GimnasioOperationType =
      opRaw === 'suma' || opRaw === 'resta' || opRaw === 'multiplicacion' || opRaw === 'division'
        ? opRaw
        : 'division';

    const dec = (n: unknown): 0 | 1 | 2 => (n === 2 ? 2 : n === 1 ? 1 : 0);
    const customParams: GimnasioCustomMissionParams = {
      operation,
      dividendRange: [
        Number(cp.dividendRange?.[0]) || 10,
        Number(cp.dividendRange?.[1]) || 99,
      ],
      divisorRange: [
        Number(cp.divisorRange?.[0]) || 1,
        Number(cp.divisorRange?.[1]) || 10,
      ],
      dividendDecimals: dec(cp.dividendDecimals),
      divisorDecimals: dec(cp.divisorDecimals),
      roundTo: dec(cp.roundTo),
    };

    const missionTitle = (patch.title || prop.tituloActividad || 'Misión personalizada').trim();
    const customId =
      typeof raw.customMissionId === 'string' && raw.customMissionId.trim()
        ? raw.customMissionId.trim()
        : `gim_custom_${prop.id}`;
    const dedupeKey = `${customId}::${missionTitle.toLowerCase()}`;
    if (existingTitles.has(dedupeKey) || patchedBase.some((s) => s.id === customId)) return;

    nextEscalon += 1;
    existingProposalIds.add(prop.id);
    existingTitles.add(dedupeKey);

    patchedBase.push({
      id: customId,
      curso: cursoNorm,
      escalon: nextEscalon,
      ciclo,
      manipulativo: resolveManipulativeForOperation(
        operation,
        customParams.dividendDecimals,
        customParams.divisorDecimals
      ),
      topicIcon: operation === 'division' && (customParams.dividendDecimals > 0 || customParams.divisorDecimals > 0)
        ? 'lightning'
        : operation === 'division'
        ? 'sort'
        : operation === 'multiplicacion'
        ? 'geometry'
        : 'blocks',
      competenciaLomloe: `CE.MAT.2 · ${operation === 'division' ? 'División' : operation === 'multiplicacion' ? 'Multiplicación' : operation === 'resta' ? 'Resta' : 'Suma'} parametrizada`,
      titulo: missionTitle,
      subtitulo:
        patch.prompt ||
        raw.descripcion ||
        prop.descripcionDetallada ||
        'Práctica personalizada creada por el profesor.',
      pistaCpa:
        patch.hint ||
        (customParams.divisorDecimals > 0 || customParams.dividendDecimals > 0
          ? 'Multiplica dividendo y divisor por 10 o 100 para eliminar la coma del divisor.'
          : 'Resuelve paso a paso cuidando el valor posicional.'),
      isCustomMission: true,
      customParams,
      sourceProposalId: prop.id,
      workModel: patch.workModel ?? normalizeAttachedWorkModel(raw.workModel) ?? null,
    });
  });

  return patchedBase;
}

// ============================================================================
// PARCHES AISLADOS POR IDIOMA (activityPatches[activityId][lang])
// Persistencia: data/db.json vía /api/activity-patches + caché localStorage
// ============================================================================

export const ACTIVITY_PATCHES_STORAGE_KEY = 'oculux_activity_patches_v1';
export const ACTIVITY_PATCHES_UPDATED_EVENT = 'oculux_activity_patches_updated';

export function notifyActivityPatchesUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ACTIVITY_PATCHES_UPDATED_EVENT));
  }
}

export function loadLocalActivityPatches(): ActivityLanguagePatchesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ACTIVITY_PATCHES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLocalActivityPatches(patches: ActivityLanguagePatchesMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVITY_PATCHES_STORAGE_KEY, JSON.stringify(patches));
  } catch {
    // Ignore storage errors
  }
}

export async function fetchActivityPatches(): Promise<ActivityLanguagePatchesMap> {
  try {
    const res = await fetch('/api/activity-patches');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.success && data.patches && typeof data.patches === 'object') {
      saveLocalActivityPatches(data.patches);
      return data.patches as ActivityLanguagePatchesMap;
    }
  } catch {
    // Offline cache fallback
  }
  return loadLocalActivityPatches();
}

export async function saveActivityPatchRemote(
  activityId: string,
  lang: SupportedLang,
  patch: ActivityLocalePatch
): Promise<{ success: boolean; patches: ActivityLanguagePatchesMap; error?: string }> {
  const localCurrent = loadLocalActivityPatches();
  const nextLocal: ActivityLanguagePatchesMap = {
    ...localCurrent,
    [activityId]: {
      ...(localCurrent[activityId] || {}),
      [lang]: { ...patch, updatedAt: new Date().toISOString() },
    },
  };
  try {
    const res = await fetch(
      `/api/activity-patches/${encodeURIComponent(activityId)}/${encodeURIComponent(lang)}`,
      {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(patch),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        patches: localCurrent,
        error: data?.error || `HTTP ${res.status}`,
      };
    }
    const finalPatches = (data?.patches || nextLocal) as ActivityLanguagePatchesMap;
    saveLocalActivityPatches(finalPatches);
    notifyActivityPatchesUpdated();
    return { success: true, patches: finalPatches };
  } catch (err: any) {
    saveLocalActivityPatches(nextLocal);
    notifyActivityPatchesUpdated();
    return { success: true, patches: nextLocal, error: err?.message };
  }
}

export async function deleteActivityPatchRemote(
  activityId: string,
  lang: SupportedLang
): Promise<{ success: boolean; patches: ActivityLanguagePatchesMap; error?: string }> {
  const localCurrent = loadLocalActivityPatches();
  const copy = { ...localCurrent };
  if (copy[activityId]) {
    const inner = { ...copy[activityId] };
    delete inner[lang];
    if (Object.keys(inner).length === 0) {
      delete copy[activityId];
    } else {
      copy[activityId] = inner;
    }
  }
  try {
    const res = await fetch(
      `/api/activity-patches/${encodeURIComponent(activityId)}/${encodeURIComponent(lang)}`,
      {
        method: 'DELETE',
        headers: getOculuxAuthHeaders(),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        patches: localCurrent,
        error: data?.error || `HTTP ${res.status}`,
      };
    }
    const finalPatches = (data?.patches || copy) as ActivityLanguagePatchesMap;
    saveLocalActivityPatches(finalPatches);
    notifyActivityPatchesUpdated();
    return { success: true, patches: finalPatches };
  } catch {
    saveLocalActivityPatches(copy);
    notifyActivityPatchesUpdated();
    return { success: true, patches: copy };
  }
}

export function useActivityPatches() {
  const [activityPatches, setActivityPatches] = useState<ActivityLanguagePatchesMap>(() =>
    loadLocalActivityPatches()
  );
  const [loading, setLoading] = useState<boolean>(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const patches = await fetchActivityPatches();
      setActivityPatches(patches);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const handler = () => {
      refresh();
    };
    window.addEventListener(ACTIVITY_PATCHES_UPDATED_EVENT, handler);
    return () => window.removeEventListener(ACTIVITY_PATCHES_UPDATED_EVENT, handler);
  }, [refresh]);

  return { activityPatches, loading, refresh };
}

export async function saveCustomActivityTranslationRemote(
  activityId: string,
  lang: SupportedLang,
  content: LocalizedActivityContent,
  status: 'draft' | 'published'
): Promise<{ success: boolean; activity?: CustomActivityItem; error?: string }> {
  try {
    const res = await fetch(
      `/api/custom-activities/${encodeURIComponent(activityId)}/translations/${encodeURIComponent(lang)}`,
      {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ content, status }),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: data?.error || `HTTP ${res.status}` };
    }
    if (data?.activity) {
      upsertLocalCustomActivity(data.activity);
      notifyCustomActivitiesUpdated();
      return { success: true, activity: data.activity };
    }
    return { success: false, error: 'Respuesta inesperada del servidor.' };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Error de conexión al guardar traducción.' };
  }
}

export async function requestAiBridgeDraft(params: {
  sourceLang: SupportedLang;
  targetLang: SupportedLang;
  grade?: number;
  module?: string;
  sourceContent: LocalizedActivityContent;
}): Promise<{ success: boolean; draft?: LocalizedActivityContent; error?: string }> {
  try {
    const res = await fetch('/api/translate-draft', {
      method: 'POST',
      headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.draft) {
      return {
        success: false,
        error: data?.error || `No se pudo generar el borrador IA (HTTP ${res.status}).`,
      };
    }
    return {
      success: true,
      draft: {
        ...data.draft,
        aiSuggested: true,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Error de conexión al solicitar borrador IA.',
    };
  }
}

export function normalizeCustomActivityClient(item: CustomActivityItem): CustomActivityItem {
  const refLang = normalizeSupportedLangClient(item.referenceLanguage || item.language);
  const scope: 'school' | 'global' = item.scope === 'global' ? 'global' : 'school';
  const langs: SupportedLang[] = ['es', 'ca', 'eu', 'gl'];
  const rawEnabled = Array.isArray(item.enabledLanguages)
    ? Array.from(new Set(item.enabledLanguages.filter((l): l is SupportedLang => langs.includes(l))))
    : [refLang];
  if (!rawEnabled.includes(refLang)) rawEnabled.unshift(refLang);
  const existingStatus = item.translationStatus || ({} as Partial<Record<SupportedLang, TranslationStatus>>);
  const existingTranslations = item.translations || {};
  const status: Record<SupportedLang, TranslationStatus> = {
    es: existingStatus.es || 'missing',
    ca: existingStatus.ca || 'missing',
    eu: existingStatus.eu || 'missing',
    gl: existingStatus.gl || 'missing',
  };
  status[refLang] = 'published';
  for (const l of langs) {
    if (l !== refLang && existingTranslations[l] && status[l] === 'missing') {
      status[l] = rawEnabled.includes(l) ? 'published' : 'draft';
    }
    if (status[l] === 'published' && !rawEnabled.includes(l)) {
      rawEnabled.push(l);
    }
  }
  return {
    ...item,
    language: refLang,
    referenceLanguage: refLang,
    scope,
    enabledLanguages: rawEnabled,
    translationStatus: status,
    translations: existingTranslations,
  };
}

/**
 * Resuelve la versión localizada de una CustomActivityItem para `currentLang`.
 * Si `enabledLanguages` no incluye `currentLang`, devuelve `null` (sin fallback al idioma de referencia).
 */
export function resolveCustomActivityForLanguage(
  rawItem: CustomActivityItem,
  currentLang: SupportedLang = 'es',
  options?: { includeAllLanguages?: boolean }
): CustomActivityItem | null {
  const act = normalizeCustomActivityClient(rawItem);
  const refLang = act.referenceLanguage || act.language || 'es';
  const enabled = act.enabledLanguages || [refLang];
  if (!options?.includeAllLanguages && !enabled.includes(currentLang)) {
    return null;
  }
  if (currentLang === refLang) {
    return act;
  }
  const tr = act.translations?.[currentLang];
  if (!tr) {
    // Si el admin pide includeAllLanguages (p.ej. panel de control), devuelve base sin romper
    return options?.includeAllLanguages ? act : null;
  }
  const payload = { ...(act.payload as any) };
  if (tr.prompt !== undefined) payload.prompt = tr.prompt;
  if (Array.isArray(tr.options) && tr.options.length > 0) payload.options = [...tr.options];
  if (Array.isArray(tr.orderingItems) && tr.orderingItems.length > 0) payload.orderingItems = [...tr.orderingItems];
  if (tr.orderingDirection !== undefined) payload.orderingDirection = tr.orderingDirection;
  if (tr.unit !== undefined) payload.unit = tr.unit;
  if (tr.hint !== undefined) payload.hint = tr.hint;
  if (tr.explanation !== undefined) payload.explanation = tr.explanation;
  if (tr.ttsText !== undefined) payload.ttsText = tr.ttsText;
  if (Array.isArray(tr.setLabels) && tr.setLabels.length === 2) {
    payload.setLabels = [tr.setLabels[0], tr.setLabels[1]];
  }
  if (Array.isArray(tr.questions) && Array.isArray(payload.questions)) {
    payload.questions = payload.questions.map((origQ: any, idx: number) => {
      const tq = tr.questions?.[idx];
      if (!tq) return origQ;
      return {
        ...origQ,
        prompt: tq.prompt || origQ.prompt,
        options: Array.isArray(tq.options) && tq.options.length >= 2 ? tq.options : origQ.options,
        explanation: tq.explanation ?? origQ.explanation,
      };
    });
  }
  if (payload.responseFormat && typeof payload.responseFormat === 'object') {
    const rf = { ...payload.responseFormat };
    if (rf.format === 'multiple_choice' && Array.isArray(tr.options) && tr.options.length >= 2) {
      rf.options = [...tr.options];
    } else if (rf.format === 'ordering' && Array.isArray(tr.orderingItems) && tr.orderingItems.length >= 2) {
      rf.items = [...tr.orderingItems];
      if (tr.orderingDirection !== undefined) rf.directionLabel = tr.orderingDirection;
    } else if (rf.format === 'numeric_input' && tr.unit !== undefined) {
      rf.unit = tr.unit;
    }
    payload.responseFormat = rf;
  }

  return {
    ...act,
    title: tr.title || act.title,
    description: tr.description ?? act.description,
    payload,
  };
}

// ============================================================================
// SISTEMA UNIFICADO DE ACTIVIDADES PERSONALIZADAS (CustomActivityItem)
// Persistencia: data/db.json vía /api/custom-activities + caché localStorage
// ============================================================================

export const CUSTOM_ACTIVITIES_STORAGE_KEY = 'oculux_custom_activities_v1';
export const CUSTOM_ACTIVITIES_UPDATED_EVENT = 'oculux_custom_activities_updated';
export const CUSTOM_ACTIVITY_BADGE_LABEL = 'Creada por tu profe';

export function notifyCustomActivitiesUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CUSTOM_ACTIVITIES_UPDATED_EVENT));
  }
}

export function getGradeNumberFromCurso(curso: string | undefined): 1 | 2 | 3 | 4 | 5 | 6 {
  const m = String(curso || '2º Primaria').match(/([1-6])/);
  const n = m ? parseInt(m[1], 10) : 2;
  return Math.max(1, Math.min(6, n)) as 1 | 2 | 3 | 4 | 5 | 6;
}

export function loadLocalCustomActivities(): CustomActivityItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_ACTIVITIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalCustomActivities(items: CustomActivityItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_ACTIVITIES_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function upsertLocalCustomActivity(item: CustomActivityItem): CustomActivityItem[] {
  const current = loadLocalCustomActivities();
  const idx = current.findIndex((a) => a.id === item.id);
  const next = idx >= 0 ? current.map((a, i) => (i === idx ? item : a)) : [item, ...current];
  saveLocalCustomActivities(next);
  return next;
}

export function removeLocalCustomActivity(id: string): CustomActivityItem[] {
  const next = loadLocalCustomActivities().filter((a) => a.id !== id);
  saveLocalCustomActivities(next);
  return next;
}

export async function fetchCustomActivities(filter?: {
  module?: CustomActivityModule;
  grade?: number;
  activeOnly?: boolean;
}): Promise<CustomActivityItem[]> {
  try {
    const qs = new URLSearchParams();
    if (filter?.module) qs.set('module', filter.module);
    if (typeof filter?.grade === 'number') qs.set('grade', String(filter.grade));
    if (filter?.activeOnly) qs.set('activeOnly', 'true');
    const url = qs.toString() ? `/api/custom-activities?${qs.toString()}` : '/api/custom-activities';
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.success && Array.isArray(data.activities)) {
      // Only overwrite full local cache when fetching unfiltered list
      if (!filter?.module && !filter?.grade && !filter?.activeOnly) {
        saveLocalCustomActivities(data.activities);
      } else {
        const current = loadLocalCustomActivities();
        const byId = new Map<string, CustomActivityItem>(current.map((a) => [a.id, a]));
        data.activities.forEach((a: CustomActivityItem) => byId.set(a.id, a));
        saveLocalCustomActivities(Array.from(byId.values()));
      }
      return data.activities as CustomActivityItem[];
    }
  } catch {
    // Fallback to localStorage cache when offline
  }
  const local = loadLocalCustomActivities();
  return local.filter((a) => {
    if (filter?.module && a.module !== filter.module) return false;
    if (typeof filter?.grade === 'number' && a.grade !== filter.grade) return false;
    if (filter?.activeOnly && a.isActive === false) return false;
    return true;
  });
}

export async function createCustomActivityRemote(
  input: Omit<CustomActivityItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'> & {
    id?: string;
    createdBy?: string;
  }
): Promise<{ activity: CustomActivityItem; persistedRemote: boolean }> {
  const localId =
    input.id && /^[a-zA-Z0-9_-]{3,80}$/.test(input.id)
      ? input.id
      : `ca_${input.module}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const nowIso = new Date().toISOString();
  const fallbackRecord: CustomActivityItem = {
    ...input,
    id: localId,
    createdBy: input.createdBy || 'docente_local',
    createdAt: nowIso,
    updatedAt: nowIso,
    isActive: input.isActive !== false,
  };

  try {
    const res = await fetch('/api/custom-activities', {
      method: 'POST',
      headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ ...input, id: localId }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.success && data.activity) {
        upsertLocalCustomActivity(data.activity);
        notifyCustomActivitiesUpdated();
        return { activity: data.activity, persistedRemote: true };
      }
    }
  } catch {
    // Offline fallback below
  }

  upsertLocalCustomActivity(fallbackRecord);
  notifyCustomActivitiesUpdated();
  return { activity: fallbackRecord, persistedRemote: false };
}

export async function updateCustomActivityRemote(
  id: string,
  patch: Partial<Omit<CustomActivityItem, 'id' | 'createdAt' | 'createdBy'>>
): Promise<{ activity: CustomActivityItem | null; persistedRemote: boolean }> {
  try {
    const res = await fetch(`/api/custom-activities/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.success && data.activity) {
        upsertLocalCustomActivity(data.activity);
        notifyCustomActivitiesUpdated();
        return { activity: data.activity, persistedRemote: true };
      }
    }
  } catch {
    // Offline fallback below
  }

  const current = loadLocalCustomActivities();
  const found = current.find((a) => a.id === id);
  if (!found) return { activity: null, persistedRemote: false };
  const updated: CustomActivityItem = {
    ...found,
    ...patch,
    id: found.id,
    createdBy: found.createdBy,
    createdAt: found.createdAt,
    updatedAt: new Date().toISOString(),
  };
  upsertLocalCustomActivity(updated);
  notifyCustomActivitiesUpdated();
  return { activity: updated, persistedRemote: false };
}

export async function deleteCustomActivityRemote(
  id: string
): Promise<{ deleted: boolean; persistedRemote: boolean }> {
  let persistedRemote = false;
  try {
    const res = await fetch(`/api/custom-activities/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getOculuxAuthHeaders(),
    });
    if (res.ok) {
      persistedRemote = true;
    }
  } catch {
    // Offline fallback below
  }
  removeLocalCustomActivity(id);
  notifyCustomActivitiesUpdated();
  return { deleted: true, persistedRemote };
}

export function useCustomActivities(
  module?: CustomActivityModule,
  grade?: number,
  activeOnly = true
) {
  const [customActivities, setCustomActivities] = useState<CustomActivityItem[]>(() =>
    loadLocalCustomActivities().filter((a) => {
      if (module && a.module !== module) return false;
      if (typeof grade === 'number' && a.grade !== grade) return false;
      if (activeOnly && a.isActive === false) return false;
      return true;
    })
  );
  const [loading, setLoading] = useState<boolean>(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCustomActivities({ module, grade, activeOnly });
      setCustomActivities(list);
    } finally {
      setLoading(false);
    }
  }, [module, grade, activeOnly]);

  useEffect(() => {
    refresh();
    const handler = () => {
      refresh();
    };
    window.addEventListener(CUSTOM_ACTIVITIES_UPDATED_EVENT, handler);
    return () => window.removeEventListener(CUSTOM_ACTIVITIES_UPDATED_EVENT, handler);
  }, [refresh]);

  return { customActivities, loading, refresh };
}

function decPlace(n: unknown): 0 | 1 | 2 {
  return n === 2 ? 2 : n === 1 ? 1 : 0;
}

export interface MergeCustomActivitiesOptions {
  currentLang?: SupportedLang;
  includeAllLanguages?: boolean;
}

const CUSTOM_BADGE_BY_LANG: Record<SupportedLang, string> = {
  es: 'Creada por tu profe',
  ca: 'Creada pel teu profe',
  eu: 'Zure irakasleak sortua',
  gl: 'Creada polo teu profe',
};

const BOOLEAN_LABELS_BY_LANG: Record<SupportedLang, [string, string]> = {
  es: ['Verdadero', 'Falso'],
  ca: ['Vertader', 'Fals'],
  eu: ['Egia', 'Gezurra'],
  gl: ['Verdadeiro', 'Falso'],
};

/**
 * Fusiona misiones personalizadas de Gimnasio (`module === 'gimnasio'`) con el catálogo base.
 */
export function mergeCustomActivitiesIntoGimnasioSteps(
  baseSteps: LocalizedGimnasioStep[],
  curso: string,
  customActivities: CustomActivityItem[],
  options?: MergeCustomActivitiesOptions
): LocalizedGimnasioStep[] {
  const currentLang = normalizeSupportedLangClient(options?.currentLang);
  const badgeLabel = CUSTOM_BADGE_BY_LANG[currentLang] || CUSTOM_ACTIVITY_BADGE_LABEL;
  const gradeNum = getGradeNumberFromCurso(curso);
  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const ciclo = resolveCicloForCurso(cursoNorm);
  const matching = customActivities
    .filter((a) => a.isActive !== false && a.module === 'gimnasio' && a.grade === gradeNum)
    .map((a) => resolveCustomActivityForLanguage(a, currentLang, options))
    .filter((a): a is CustomActivityItem => a !== null);
  if (matching.length === 0) return baseSteps;

  const existingIds = new Set(baseSteps.map((s) => s.id));
  const out = [...baseSteps];
  let nextEscalon = out.length;

  matching.forEach((act) => {
    if (existingIds.has(act.id)) return;
    const p = (act.payload || {}) as CustomGimnasioPayload;
    const op: GimnasioOperationType =
      p.operation === 'suma' ||
      p.operation === 'resta' ||
      p.operation === 'multiplicacion' ||
      p.operation === 'division'
        ? p.operation
        : 'division';
    const customParams: GimnasioCustomMissionParams = {
      operation: op,
      dividendRange: [
        Number(p.operandARange?.[0]) || 10,
        Number(p.operandARange?.[1]) || 99,
      ],
      divisorRange: [
        Number(p.operandBRange?.[0]) || 1,
        Number(p.operandBRange?.[1]) || 10,
      ],
      dividendDecimals: decPlace(p.dividendDecimals),
      divisorDecimals: decPlace(p.divisorDecimals),
      roundTo: decPlace(p.roundTo),
    };
    nextEscalon += 1;
    existingIds.add(act.id);
    out.push({
      id: act.id,
      curso: cursoNorm,
      escalon: nextEscalon,
      ciclo,
      manipulativo: resolveManipulativeForOperation(
        op,
        customParams.dividendDecimals,
        customParams.divisorDecimals
      ),
      topicIcon:
        op === 'division' && (customParams.dividendDecimals > 0 || customParams.divisorDecimals > 0)
          ? 'lightning'
          : op === 'division'
          ? 'sort'
          : op === 'multiplicacion'
          ? 'geometry'
          : 'blocks',
      competenciaLomloe: `CE.MAT.2 · ${badgeLabel}`,
      titulo: act.title,
      subtitulo: act.description || 'Práctica personalizada creada por tu profe.',
      pistaCpa:
        p.hint ||
        (customParams.divisorDecimals > 0 || customParams.dividendDecimals > 0
          ? 'Multiplica dividendo y divisor por 10 o 100 para eliminar la coma del divisor.'
          : 'Resuelve paso a paso cuidando el valor posicional.'),
      isCustomMission: true,
      customParams,
      sourceProposalId: act.id,
      workModel: normalizeAttachedWorkModel(act.workModel ?? p.workModel) ?? null,
    });
  });

  return out;
}

/**
 * Fusiona actividades de Maestro del Número (`module === 'maestro'`).
 */
export function mergeCustomActivitiesIntoMaestroMissions(
  baseMissions: MaestroNumeroMision[],
  curso: string,
  customActivities: CustomActivityItem[],
  options?: MergeCustomActivitiesOptions
): MaestroNumeroMision[] {
  const currentLang = normalizeSupportedLangClient(options?.currentLang);
  const badgeLabel = CUSTOM_BADGE_BY_LANG[currentLang] || CUSTOM_ACTIVITY_BADGE_LABEL;
  const boolLabels = BOOLEAN_LABELS_BY_LANG[currentLang] || BOOLEAN_LABELS_BY_LANG.es;
  const gradeNum = getGradeNumberFromCurso(curso);
  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const matching = customActivities
    .filter((a) => {
      if (a.isActive === false || a.module !== 'maestro' || a.grade !== gradeNum) return false;
      const p = a.payload as CustomMaestroPayload;
      return !p?.targetSubmodule || p.targetSubmodule === 'maestro';
    })
    .map((a) => resolveCustomActivityForLanguage(a, currentLang, options))
    .filter((a): a is CustomActivityItem => a !== null);
  if (matching.length === 0) return baseMissions;

  const template = baseMissions[0];
  if (!template) return baseMissions;

  const out = [...baseMissions];
  let nextNum = out.length;

  matching.forEach((act) => {
    if (out.some((m) => m.customActivityId === act.id || m.id === act.id)) return;
    const p = (act.payload || {}) as CustomMaestroPayload;
    const fmt = p.format || 'multiple_choice';
    let opciones: string[] = [];
    let correctaIndex = 0;

    if (fmt === 'boolean') {
      opciones = [...boolLabels];
      correctaIndex = p.correctBoolean === false ? 1 : 0;
    } else if (fmt === 'numeric_input') {
      const target = Number.isFinite(Number(p.correctNumericAnswer))
        ? Number(p.correctNumericAnswer)
        : 10;
      opciones = [String(target), String(target + 1), String(Math.max(0, target - 1))];
      correctaIndex = 0;
    } else if (fmt === 'ordering') {
      const items = Array.isArray(p.orderingItems)
        ? p.orderingItems.map((it) => String(it || '').trim()).filter(Boolean)
        : [];
      opciones = items.length >= 2 ? items : ['Paso 1', 'Paso 2'];
      correctaIndex = 0;
    } else {
      const cleaned = Array.isArray(p.options)
        ? p.options.map((o) => String(o || '').trim()).filter(Boolean)
        : [];
      opciones = cleaned.length >= 2 ? cleaned : ['Opción A', 'Opción B'];
      correctaIndex =
        typeof p.correctIndex === 'number' && p.correctIndex >= 0 && p.correctIndex < opciones.length
          ? p.correctIndex
          : 0;
    }

    const customResponseFormat: ResponseFormatPayload | undefined =
      p.responseFormat ||
      normalizeResponseFormatPayload(
        fmt === 'numeric_input'
          ? {
              format: 'numeric_input',
              exactValue: p.correctNumericAnswer,
              tolerance: p.tolerance,
              unit: p.unit,
            }
          : fmt === 'boolean'
          ? { format: 'boolean', isTrue: p.correctBoolean !== false }
          : fmt === 'ordering'
          ? {
              format: 'ordering',
              items: p.orderingItems || opciones,
              directionLabel: p.orderingDirection,
            }
          : { format: 'multiple_choice', options: opciones, correctIndex: correctaIndex }
      );

    nextNum += 1;
    out.push({
      ...template,
      id: `custom_maestro_${act.id}`,
      curso: cursoNorm,
      numero: nextNum,
      titulo: act.title,
      bloqueCurricular: 'Cálculo Flexible',
      capsulaCpa: {
        ...template.capsulaCpa,
        titulo: act.title,
        ideaClave: p.hint || act.description || badgeLabel,
        consignaExploracion: p.prompt || act.description,
      },
      retos: [
        {
          id: `cm_r_${act.id}`,
          enunciado: p.prompt || act.description || act.title,
          opciones,
          correctaIndex,
          explicacion: p.explanation || act.description || '¡Buen trabajo!',
          errorSiFalla: 'valor_posicional',
        },
      ],
      isCustomActivity: true,
      customBadge: badgeLabel,
      customActivityId: act.id,
      customAnswerFormat: fmt,
      customResponseFormat,
      customCorrectNumeric: p.correctNumericAnswer,
      customNumericTolerance: p.tolerance,
      customNumericUnit: p.unit,
      customCorrectBoolean: p.correctBoolean,
      customOrderingItems: p.orderingItems,
      customOrderingDirection: p.orderingDirection,
      customHint: p.hint,
      workModel: normalizeAttachedWorkModel(act.workModel ?? p.workModel) ?? null,
      overlayPatch: {
        activityId: act.id,
        title: act.title,
        prompt: p.prompt || act.description,
        options: opciones,
        correctIndex: correctaIndex,
        responseFormat: customResponseFormat,
        hint: p.hint,
        explanation: p.explanation || act.description,
        workModel: normalizeAttachedWorkModel(act.workModel ?? p.workModel) ?? null,
        isCustomNew: true,
      },
    });
  });

  return out;
}

/**
 * Fusiona actividades de Problemas / Laboratorio IDEAL (`module === 'maestro'`).
 */
export function mergeCustomActivitiesIntoIdealMissions(
  baseMissions: LaboratorioIdealMision[],
  curso: string,
  customActivities: CustomActivityItem[],
  options?: MergeCustomActivitiesOptions
): LaboratorioIdealMision[] {
  const currentLang = normalizeSupportedLangClient(options?.currentLang);
  const badgeLabel = CUSTOM_BADGE_BY_LANG[currentLang] || CUSTOM_ACTIVITY_BADGE_LABEL;
  const boolLabels = BOOLEAN_LABELS_BY_LANG[currentLang] || BOOLEAN_LABELS_BY_LANG.es;
  const gradeNum = getGradeNumberFromCurso(curso);
  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const matching = customActivities
    .filter((a) => {
      if (a.isActive === false || a.module !== 'maestro' || a.grade !== gradeNum) return false;
      const p = a.payload as CustomMaestroPayload;
      return !p?.targetSubmodule || p.targetSubmodule === 'ideal';
    })
    .map((a) => resolveCustomActivityForLanguage(a, currentLang, options))
    .filter((a): a is CustomActivityItem => a !== null);
  if (matching.length === 0) return baseMissions;

  const template = baseMissions[0];
  if (!template) return baseMissions;

  const out = [...baseMissions];
  let nextNum = out.length;

  matching.forEach((act) => {
    if (out.some((m) => m.customActivityId === act.id || m.id === act.id)) return;
    const p = (act.payload || {}) as CustomMaestroPayload;
    const fmt = p.format || 'multiple_choice';
    let opciones: string[] = [];
    let correctaIndex = 0;

    if (fmt === 'boolean') {
      opciones = [...boolLabels];
      correctaIndex = p.correctBoolean === false ? 1 : 0;
    } else if (fmt === 'numeric_input') {
      const target = Number.isFinite(Number(p.correctNumericAnswer))
        ? Number(p.correctNumericAnswer)
        : 10;
      opciones = [String(target), String(target + 2), String(Math.max(0, target - 1))];
      correctaIndex = 0;
    } else if (fmt === 'ordering') {
      const items = Array.isArray(p.orderingItems)
        ? p.orderingItems.map((it) => String(it || '').trim()).filter(Boolean)
        : [];
      opciones = items.length >= 2 ? items : ['Paso 1', 'Paso 2'];
      correctaIndex = 0;
    } else {
      const cleaned = Array.isArray(p.options)
        ? p.options.map((o) => String(o || '').trim()).filter(Boolean)
        : [];
      opciones = cleaned.length >= 2 ? cleaned : ['Opción A', 'Opción B'];
      correctaIndex =
        typeof p.correctIndex === 'number' && p.correctIndex >= 0 && p.correctIndex < opciones.length
          ? p.correctIndex
          : 0;
    }

    const customResponseFormat: ResponseFormatPayload | undefined =
      p.responseFormat ||
      normalizeResponseFormatPayload(
        fmt === 'numeric_input'
          ? {
              format: 'numeric_input',
              exactValue: p.correctNumericAnswer,
              tolerance: p.tolerance,
              unit: p.unit,
            }
          : fmt === 'boolean'
          ? { format: 'boolean', isTrue: p.correctBoolean !== false }
          : fmt === 'ordering'
          ? {
              format: 'ordering',
              items: p.orderingItems || opciones,
              directionLabel: p.orderingDirection,
            }
          : { format: 'multiple_choice', options: opciones, correctIndex: correctaIndex }
      );

    nextNum += 1;
    out.push({
      ...template,
      id: `custom_ideal_${act.id}`,
      curso: cursoNorm,
      numero: nextNum,
      titulo: act.title,
      contexto: act.description || badgeLabel,
      teaser: act.description || p.prompt,
      enunciado: p.prompt || act.description || act.title,
      alertaPalabraClave: p.hint || p.explanation,
      operacionOpciones: opciones,
      operacionCorrectaIndex: correctaIndex,
      resultadoNumerico:
        fmt === 'numeric_input' && Number.isFinite(Number(p.correctNumericAnswer))
          ? Number(p.correctNumericAnswer)
          : template.resultadoNumerico,
      isCustomActivity: true,
      customBadge: badgeLabel,
      customActivityId: act.id,
      customAnswerFormat: fmt,
      customResponseFormat,
      customCorrectNumeric: p.correctNumericAnswer,
      customNumericTolerance: p.tolerance,
      customNumericUnit: p.unit,
      customCorrectBoolean: p.correctBoolean,
      customOrderingItems: p.orderingItems,
      customOrderingDirection: p.orderingDirection,
      customHint: p.hint,
      customExplanation: p.explanation,
      workModel: normalizeAttachedWorkModel(act.workModel ?? p.workModel) ?? null,
      overlayPatch: {
        activityId: act.id,
        title: act.title,
        prompt: p.prompt || act.description,
        options: opciones,
        correctIndex: correctaIndex,
        responseFormat: customResponseFormat,
        hint: p.hint,
        explanation: p.explanation || act.description,
        workModel: normalizeAttachedWorkModel(act.workModel ?? p.workModel) ?? null,
        isCustomNew: true,
      },
    });
  });

  return out;
}

/**
 * Fusiona retos personalizados de Cálculo Flash (`module === 'flash'`).
 */
export function mergeCustomActivitiesIntoFlashMissions(
  baseMissions: FlashMision[],
  curso: string,
  customActivities: CustomActivityItem[],
  options?: MergeCustomActivitiesOptions
): FlashMision[] {
  const currentLang = normalizeSupportedLangClient(options?.currentLang);
  const badgeLabel = CUSTOM_BADGE_BY_LANG[currentLang] || CUSTOM_ACTIVITY_BADGE_LABEL;
  const gradeNum = getGradeNumberFromCurso(curso);
  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const matching = customActivities
    .filter((a) => a.isActive !== false && a.module === 'flash' && a.grade === gradeNum)
    .map((a) => resolveCustomActivityForLanguage(a, currentLang, options))
    .filter((a): a is CustomActivityItem => a !== null);
  if (matching.length === 0) return baseMissions;

  const out = [...baseMissions];
  let nextNum = out.length;

  matching.forEach((act) => {
    if (out.some((m) => m.customActivityId === act.id || m.id === act.id)) return;
    const p = (act.payload || {}) as CustomFlashPayload;
    const cfg: CustomFlashPayload = {
      operation: p.operation || 'suma',
      minVal: Number.isFinite(Number(p.minVal)) ? Number(p.minVal) : 1,
      maxVal: Number.isFinite(Number(p.maxVal)) ? Number(p.maxVal) : 20,
      allowDecimals: Boolean(p.allowDecimals),
      decimalPlaces: p.decimalPlaces === 2 ? 2 : 1,
      timeLimitSec: Math.max(1, Math.min(15, Number(p.timeLimitSec) || 3)),
      totalQuestions: Math.max(2, Math.min(20, Math.round(Number(p.totalQuestions) || 5))),
      hint: p.hint,
    };
    const opSymbol =
      cfg.operation === 'suma'
        ? '+'
        : cfg.operation === 'resta'
        ? '−'
        : cfg.operation === 'multiplicacion'
        ? '×'
        : '÷';
    nextNum += 1;
    out.push({
      id: `custom_flash_${act.id}`,
      curso: cursoNorm,
      numero: nextNum,
      titulo: act.title,
      categoria: 'calculo_relampago',
      tipoPredominante: 'dobles_mitades',
      exposicionDefaultMs: Math.round(cfg.timeLimitSec * 1000),
      objetivoCurricular:
        act.description ||
        `${opSymbol} entre ${cfg.minVal} y ${cfg.maxVal}${cfg.allowDecimals ? ' (decimales)' : ''} · ${cfg.totalQuestions} preguntas`,
      items: [
        {
          id: `cf_item_${act.id}`,
          tipo: 'dobles_mitades',
          consigna: `Calcula rápido (${cfg.timeLimitSec} s):`,
          expresionFlash: `${cfg.minVal} ${opSymbol} ${Math.max(1, Math.min(cfg.maxVal, 5))}`,
          opciones: ['10', '12', '8', '15'],
          correctaIndex: 0,
          explicacion: cfg.hint || act.description || 'Cálculo rápido personalizado por tu profe.',
        },
      ],
      isCustomActivity: true,
      customBadge: badgeLabel,
      customActivityId: act.id,
      customFlashConfig: cfg,
    });
  });

  return out;
}

/**
 * Fusiona retos personalizados de Juegos de Salón y Lógica (`module === 'salon'`).
 */
export function mergeCustomActivitiesIntoSalonMissions(
  baseMissions: SalonMision[],
  curso: string,
  customActivities: CustomActivityItem[],
  options?: MergeCustomActivitiesOptions
): SalonMision[] {
  const currentLang = normalizeSupportedLangClient(options?.currentLang);
  const badgeLabel = CUSTOM_BADGE_BY_LANG[currentLang] || CUSTOM_ACTIVITY_BADGE_LABEL;
  const gradeNum = getGradeNumberFromCurso(curso);
  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const matching = customActivities
    .filter((a) => a.isActive !== false && a.module === 'salon' && a.grade === gradeNum)
    .map((a) => resolveCustomActivityForLanguage(a, currentLang, options))
    .filter((a): a is CustomActivityItem => a !== null);
  if (matching.length === 0) return baseMissions;

  const out = [...baseMissions];
  let nextNum = out.length;

  matching.forEach((act) => {
    if (out.some((m) => m.customActivityId === act.id || m.id === act.id)) return;
    const p = (act.payload || {}) as CustomSalonPayload;
    const template = p.template || 'cartas_el99';
    nextNum += 1;

    if (template === 'sudoku_magico') {
      const targetSum = Number(p.targetSumOrLimit) || 15;
      const baseGrid =
        p.gridSize === 4
          ? {
              variante: 'sudoku_4x4' as const,
              tableroInicial: [
                [1, null, 3, 4],
                [3, 4, null, 2],
                [null, 1, 4, 3],
                [4, 3, 2, null],
              ],
              solucion: [
                [1, 2, 3, 4],
                [3, 4, 1, 2],
                [2, 1, 4, 3],
                [4, 3, 2, 1],
              ],
              pistaVisual: p.hint || 'Completa sin repetir números en filas ni columnas.',
            }
          : {
              variante: 'cuadrado_magico_3x3' as const,
              sumaObjetivo: targetSum,
              tableroInicial: [
                [2, null, 6],
                [9, 5, null],
                [null, 3, 8],
              ],
              solucion: [
                [2, 7, 6],
                [9, 5, 1],
                [4, 3, 8],
              ],
              pistaVisual: p.hint || `Cada fila, columna y diagonal debe sumar ${targetSum}.`,
            };
      out.push({
        id: `custom_salon_${act.id}`,
        curso: cursoNorm,
        numero: nextNum,
        titulo: act.title,
        subtitulo: p.prompt || act.description || 'Reto lógico creado por tu profe.',
        mecanica: 'sudoku_magico',
        objetivoCurricular: act.description || p.prompt,
        reglaCopiloto: p.hint || 'Piensa antes de mover y comprueba filas y columnas.',
        sudokuMagico: baseGrid,
        isCustomActivity: true,
        customBadge: badgeLabel,
        customActivityId: act.id,
        customPrompt: p.prompt,
      });
    } else if (template === 'venn_carroll') {
      const labelA = p.setLabels?.[0]?.trim() || 'Grupo A';
      const labelB = p.setLabels?.[1]?.trim() || 'Grupo B';
      out.push({
        id: `custom_salon_${act.id}`,
        curso: cursoNorm,
        numero: nextNum,
        titulo: act.title,
        subtitulo: p.prompt || act.description || `Clasifica entre ${labelA} y ${labelB}.`,
        mecanica: 'clasificacion_orden',
        objetivoCurricular: act.description || p.prompt,
        reglaCopiloto: p.hint || 'Comprueba las propiedades de cada elemento antes de ubicarlo.',
        clasificacionOrden: {
          subtipo: 'clasificar_contenedores',
          contenedores: [
            { id: 'c_a', etiqueta: labelA, descripcion: `${labelA}` },
            { id: 'c_b', etiqueta: labelB, descripcion: `${labelB}` },
          ],
          elementos: [
            { id: 'e1', texto: '12', valor: 12, contenedorCorrectoId: 'c_a' },
            { id: 'e2', texto: '7', valor: 7, contenedorCorrectoId: 'c_b' },
            { id: 'e3', texto: '20', valor: 20, contenedorCorrectoId: 'c_a' },
            { id: 'e4', texto: '9', valor: 9, contenedorCorrectoId: 'c_b' },
          ],
        },
        isCustomActivity: true,
        customBadge: badgeLabel,
        customActivityId: act.id,
        customPrompt: p.prompt,
      });
    } else {
      const metaLimite = Math.max(10, Math.min(199, Number(p.targetSumOrLimit) || 99));
      out.push({
        id: `custom_salon_${act.id}`,
        curso: cursoNorm,
        numero: nextNum,
        titulo: act.title,
        subtitulo: p.prompt || act.description || `Alcanza ${metaLimite} sin pasarte.`,
        mecanica: 'el_99',
        objetivoCurricular: act.description || p.prompt,
        reglaCopiloto: p.hint || `Controla la suma acumulada para no superar ${metaLimite}.`,
        el99: {
          metaLimite,
          rondasParaGanar: 2,
          modoAvanzado: gradeNum >= 5 ? 'negativos' : 'naturales',
          cartasEspeciales: ['+10', '-10', 'invertir', 'pasar'],
        },
        isCustomActivity: true,
        customBadge: badgeLabel,
        customActivityId: act.id,
        customPrompt: p.prompt,
      });
    }
  });

  return out;
}

/**
 * Fusiona retos personalizados de Manipulativos CPA (`module === 'manipulativos'`) en DetectiveMainView.
 */
export function mergeCustomActivitiesIntoDetectiveMissions(
  baseMissions: DetectiveImposiblesMision[],
  curso: string,
  customActivities: CustomActivityItem[],
  options?: MergeCustomActivitiesOptions
): DetectiveImposiblesMision[] {
  const currentLang = normalizeSupportedLangClient(options?.currentLang);
  const badgeLabel = CUSTOM_BADGE_BY_LANG[currentLang] || CUSTOM_ACTIVITY_BADGE_LABEL;
  const gradeNum = getGradeNumberFromCurso(curso);
  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const matching = customActivities
    .filter((a) => a.isActive !== false && a.module === 'manipulativos' && a.grade === gradeNum)
    .map((a) => resolveCustomActivityForLanguage(a, currentLang, options))
    .filter((a): a is CustomActivityItem => a !== null);
  if (matching.length === 0) return baseMissions;

  const out = [...baseMissions];
  let nextNum = out.length;

  matching.forEach((act) => {
    if (out.some((m) => m.customActivityId === act.id || m.id === act.id)) return;
    const p = (act.payload || {}) as CustomManipulativosPayload;
    const tool = p.tool || 'Base10Workbench';
    const targetText =
      p.targetValue !== undefined && String(p.targetValue).trim()
        ? `${p.targetValue}${p.unit ? ` ${p.unit}` : ''}`
        : 'Objetivo guiado';
    nextNum += 1;
    out.push({
      id: `custom_cpa_${act.id}`,
      curso: cursoNorm,
      numero: nextNum,
      titulo: act.title,
      tipoCaso: 'problema_resuelto',
      textoCaso: p.prompt || act.description || act.title,
      herramientaRecomendada:
        tool === 'NumberLineWorkbench' ? 'conversor_unidades' : 'comprobador_magnitudes',
      datosParaHerramienta: {
        referenciaReal: targetText,
        valorOriginal: Number.isFinite(Number(p.targetValue)) ? Number(p.targetValue) : undefined,
        unidadOriginal: p.unit,
      },
      esPosible: true,
      justificacionOpciones: [
        `${targetText} (${tool.replace('Workbench', '')})`,
        'No se puede representar con esta herramienta',
        'Faltan datos para empezar',
      ],
      justificacionCorrectaIndex: 0,
      explicacionExperta:
        p.explanation || p.hint || `Construye ${targetText} paso a paso en la mesa interactiva.`,
      errorAsociado: 'valor_posicional',
      isCustomActivity: true,
      customBadge: badgeLabel,
      customActivityId: act.id,
      customWorkbenchTool: tool,
      customTargetValue: p.targetValue,
      customUnit: p.unit,
      customHint: p.hint,
    });
  });

  return out;
}

/**
 * Fusiona retos personalizados de Oído Maestro (`module === 'oido_maestro'`).
 */
export function mergeCustomActivitiesIntoOidoMissions(
  baseMissions: OidoMatematicoMision[],
  curso: string,
  customActivities: CustomActivityItem[],
  options?: MergeCustomActivitiesOptions
): OidoMatematicoMision[] {
  const currentLang = normalizeSupportedLangClient(options?.currentLang);
  const badgeLabel = CUSTOM_BADGE_BY_LANG[currentLang] || CUSTOM_ACTIVITY_BADGE_LABEL;
  const gradeNum = getGradeNumberFromCurso(curso);
  const cursoNorm = normalizeCursoKey(curso) as CursoPrimaria;
  const matching = customActivities
    .filter((a) => a.isActive !== false && a.module === 'oido_maestro' && a.grade === gradeNum)
    .map((a) => resolveCustomActivityForLanguage(a, currentLang, options))
    .filter((a): a is CustomActivityItem => a !== null);
  if (matching.length === 0) return baseMissions;

  const out = [...baseMissions];
  let nextNum = out.length;

  matching.forEach((act) => {
    if (out.some((m) => m.customActivityId === act.id || m.id === act.id)) return;
    const p = (act.payload || {}) as CustomOidoMaestroPayload;
    const questions = Array.isArray(p.questions) && p.questions.length > 0 ? p.questions : [];
    const mappedQuestions =
      questions.length > 0
        ? questions.map((q, idx) => {
            const opts = Array.isArray(q.options)
              ? q.options.map((o) => String(o || '').trim()).filter(Boolean)
              : [];
            const safeOpts = opts.length >= 2 ? opts : ['Opción A', 'Opción B'];
            const cIdx =
              typeof q.correctIndex === 'number' &&
              q.correctIndex >= 0 &&
              q.correctIndex < safeOpts.length
                ? q.correctIndex
                : 0;
            return {
              id: `coq_${act.id}_${idx}`,
              enunciado: q.prompt || act.title,
              opciones: safeOpts,
              correctaIndex: cIdx,
              explicacion: q.explanation || act.description || '¡Respuesta correcta!',
              errorSiFalla: 'datos_intrusos' as const,
            };
          })
        : [
            {
              id: `coq_${act.id}_0`,
              enunciado: act.description || act.title,
              opciones: ['Opción A', 'Opción B'],
              correctaIndex: 0,
              explicacion: '¡Respuesta correcta!',
              errorSiFalla: 'datos_intrusos' as const,
            },
          ];

    nextNum += 1;
    out.push({
      id: `custom_oido_${act.id}`,
      curso: cursoNorm,
      numero: nextNum,
      titulo: act.title,
      tematica: badgeLabel,
      guionAudio: p.ttsText || act.description || act.title,
      pistasBlocNotas: p.hint ? [p.hint] : ['Anota los datos clave mientras escuchas'],
      preguntas: mappedQuestions,
      isCustomActivity: true,
      customBadge: badgeLabel,
      customActivityId: act.id,
      workModel: normalizeAttachedWorkModel(act.workModel ?? p.workModel) ?? null,
    });
  });

  return out;
}



