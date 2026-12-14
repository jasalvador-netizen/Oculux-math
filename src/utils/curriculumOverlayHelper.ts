import { useEffect, useState, useCallback } from 'react';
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
