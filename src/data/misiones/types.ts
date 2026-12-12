import { PreguntaMultipleChoice } from '../../types/assessment';

export interface MisionProgreso {
  id: string;
  nivel: number;
  titulo: string;
  subtitulo: string;
  icono: string;
  focoHabilidad: string;
  texto: string;
  preguntas: PreguntaMultipleChoice[];
  palabrasTaquitoscopio: string[];
  etapa?: number; // 1 to 5
  palabrasTotal?: number;
}

export interface EtapaMision {
  numero: number;
  nombre: string;
  rangoNiveles: string; // ej. "Misiones 1 - 9"
  minNivel: number;
  maxNivel: number;
  descripcion: string;
  color: string;
}

export const ETAPAS_PROGRESIVAS: EtapaMision[] = [
  {
    numero: 1,
    nombre: 'Etapa 1: Despertar Lector',
    rangoNiveles: 'Misiones 1 - 9',
    minNivel: 1,
    maxNivel: 9,
    descripcion: 'Iniciación con fonemas directos, oraciones breves y comprensión inmediata.',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    numero: 2,
    nombre: 'Etapa 2: Exploradores de Sílabas',
    rangoNiveles: 'Misiones 10 - 18',
    minNivel: 10,
    maxNivel: 18,
    descripcion: 'Automatización de consonantes trabadas, entonación y rimas divertidas.',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    numero: 3,
    nombre: 'Etapa 3: Navegantes de la Fluidez',
    rangoNiveles: 'Misiones 19 - 27',
    minNivel: 19,
    maxNivel: 27,
    descripcion: 'Puntuación expresiva, subordinadas sencillas y ampliación de vocabulario.',
    color: 'from-indigo-500 to-violet-600',
  },
  {
    numero: 4,
    nombre: 'Etapa 4: Detectives del Texto',
    rangoNiveles: 'Misiones 28 - 36',
    minNivel: 28,
    maxNivel: 36,
    descripcion: 'Comprensión inferencial, deducción de causas y textos divulgativos.',
    color: 'from-amber-500 to-orange-600',
  },
  {
    numero: 5,
    nombre: 'Etapa 5: Maestros de la Comprensión',
    rangoNiveles: 'Misiones 37 - 45',
    minNivel: 37,
    maxNivel: 45,
    descripcion: 'Lectura crítica, reflexión ética, léxico complejo y preparación al siguiente nivel.',
    color: 'from-purple-500 to-pink-600',
  },
];
