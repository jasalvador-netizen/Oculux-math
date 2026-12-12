// src/data/detective/types.ts

export type GradoDificultad = '1º-2º Primaria' | '3º-4º Primaria' | '5º-6º Primaria';

export interface Fase1SearchData {
  misionEnunciado: string;
  contextoCaso: string;
  esVerdad: boolean; // Al menos 4 de 16 por curso son verdad
  fichasDisponibles: { id: string; texto: string; esOptima: boolean }[];
  palabrasClave?: { id: string; palabra: string; esOptima: boolean }[];
  filtrosDisponibles: { id: string; etiqueta: string; esOptimo: boolean }[];
  explicacionBusqueda: string;
}

export interface FuenteWebSimulada {
  id: string;
  nombreSitio: string;
  url: string;
  tipo: 'enciclopedia' | 'blog_clickbait' | 'desactualizada' | 'red_social' | 'institucional';
  autor: string;
  fecha: string;
  confiable: boolean;
  tituloArticulo: string;
  textoArticulo: string;
  fragmentoEvidencia: string; // El fragmento exacto que responde al caso para marcar/seleccionar
  pistasInspeccion: {
    autoríaValida: boolean;
    fechaActualizada: boolean;
    dominioSeguro: boolean;
    ausenciaSensacionalismo: boolean;
    observacionLupa: string;
  };
}

export interface Fase2SourceData {
  fuentes: FuenteWebSimulada[];
  instruccionLupa: string;
}

export interface Fase3ContrastData {
  fuenteA: {
    nombre: string;
    afirmacion: string;
    esFidedigna: boolean;
  };
  fuenteB: {
    nombre: string;
    afirmacion: string;
    esFidedigna: boolean;
  };
  preguntaContraste: string;
  veredictoCorrecto: 'VERIFICADO' | 'BULO';
  explicacionVeredicto: string;
}

export interface DetectiveExpediente {
  id: string; // ej. det-g1-m01
  curso: string; // '1º Primaria' ... '6º Primaria'
  gradoDificultad: GradoDificultad;
  numeroExpediente: number; // 1 a 16
  titulo: string;
  tematica: string;
  fase1: Fase1SearchData;
  fase2: Fase2SourceData;
  fase3: Fase3ContrastData;
  competenciaEspecificaDefault: string; // 'lengua_ce6'
}
