import { ActividadEleva, InfoHabilidadEleva, TipoHabilidadEleva } from '../types/assessment';
import { ACTIVIDADES_CURSO_1 } from './eleva/curso1';
import { ACTIVIDADES_CURSO_2 } from './eleva/curso2';
import { ACTIVIDADES_CURSO_3 } from './eleva/curso3';
import { ACTIVIDADES_CURSO_4 } from './eleva/curso4';
import { ACTIVIDADES_CURSO_5 } from './eleva/curso5';
import { ACTIVIDADES_CURSO_6 } from './eleva/curso6';

export const HABILIDADES_ELEVA_INFO: Record<TipoHabilidadEleva, InfoHabilidadEleva> = {
  anticipacion_ocular: {
    id: 'anticipacion_ocular',
    nombre: 'Anticipación Ocular',
    subtitulo: 'Salto visual y predicción léxica en tiempo real',
    icono: '👁️',
    color: '#0284c7',
    bgGradient: 'from-sky-500 to-blue-600',
    descripcion: 'Entrena a los ojos para anticipar la palabra que encaja sintáctica y semánticamente antes de fijar la vista.',
    instruccionVoz: 'Lee con la vista y pulsa la palabra que completa el espacio en blanco antes de que el tren de lectura avance.',
  },
  lexico_sustitucion: {
    id: 'lexico_sustitucion',
    nombre: 'Léxico y Sustitución Semántica',
    subtitulo: 'Riqueza léxica, sinónimos y antónimos contextuales',
    icono: '📚',
    color: '#8b5cf6',
    bgGradient: 'from-violet-500 to-purple-600',
    descripcion: 'Sustituye en tiempo real palabras marcadas en el texto por sinónimos precisos o antónimos según el contexto literario.',
    instruccionVoz: 'Observa la palabra destacada y selecciona el mejor sustituto semántico sin perder el hilo de la historia.',
  },
  articulacion_diccion: {
    id: 'articulacion_diccion',
    nombre: 'Articulación y Dicción',
    subtitulo: 'Gimnasia articulatoria, trabalenguas y pirámides',
    icono: '🎙️',
    color: '#f59e0b',
    bgGradient: 'from-amber-500 to-orange-600',
    descripcion: 'Automatización del aparato fonador mediante trabalenguas tradicionales, retahílas rítmicas y pirámides silábicas progresivas.',
    instruccionVoz: 'Graba tu voz leyendo a ritmo constante. Cuida la claridad de cada consonante sin atropellar las palabras.',
  },
  respiracion_entonacion: {
    id: 'respiracion_entonacion',
    nombre: 'Respiración, Entonación y Modulación',
    subtitulo: 'Prosodia, modulación expresiva y respeto de signos',
    icono: '🎭',
    color: '#10b981',
    bgGradient: 'from-emerald-500 to-teal-600',
    descripcion: 'Dominio de las pausas en puntos y comas, así como la elevación o descenso del tono en preguntas y exclamaciones.',
    instruccionVoz: 'Inhala suavemente, haz pausas en las comas y puntos, y dale vida a la voz en cada signo de interrogación o exclamación.',
  },
};

// --------------------------------------------------------------------------------------
// BANCO ELEVA: 15 actividades de cada tipo por curso (60 actividades por curso, 360 totales)
// --------------------------------------------------------------------------------------
export const BANCO_ELEVA_POR_CURSO: Record<string, ActividadEleva[]> = {
  '1º Primaria': ACTIVIDADES_CURSO_1,
  '2º Primaria': ACTIVIDADES_CURSO_2,
  '3º Primaria': ACTIVIDADES_CURSO_3,
  '4º Primaria': ACTIVIDADES_CURSO_4,
  '5º Primaria': ACTIVIDADES_CURSO_5,
  '6º Primaria': ACTIVIDADES_CURSO_6,
};

export function getActividadesEleva(curso: string, habilidad?: TipoHabilidadEleva): ActividadEleva[] {
  // Búsqueda normalizada por si el nombre de curso viene con o sin "de"
  const cursoClave = curso.includes('1')
    ? '1º Primaria'
    : curso.includes('2')
    ? '2º Primaria'
    : curso.includes('3')
    ? '3º Primaria'
    : curso.includes('4')
    ? '4º Primaria'
    : curso.includes('5')
    ? '5º Primaria'
    : curso.includes('6')
    ? '6º Primaria'
    : '2º Primaria';

  const lista = BANCO_ELEVA_POR_CURSO[cursoClave] || BANCO_ELEVA_POR_CURSO['2º Primaria'] || [];
  if (habilidad) {
    return lista.filter((a) => a.habilidad === habilidad);
  }
  return lista;
}
