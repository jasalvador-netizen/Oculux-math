// src/utils/estrategiasMinijuegosHelper.ts
// Banco curricular LOMLOE para garantizar que TODOS los minijuegos tengan AL MENOS 10 ejercicios

export interface SilabaPalabra {
  silabas: string[];
  palabraCompleta: string;
  pista: string;
}

export interface ParejaSemantica {
  palabra: string;
  definicion: string;
}

export interface PalabraInvertida {
  invertida: string;
  correcta: string;
  pista: string;
}

export interface EjercicioHuecoOrtografia {
  fraseConHueco: string;
  opciones: string[];
  opcionCorrecta: string;
  palabraCompleta: string;
  explicacionRegla: string;
}

export interface CasoHomofona {
  contextoFrase: string;
  pareja: [string, string];
  opcionCorrecta: string;
  significadoCorrecta?: string;
  explicacion?: string;
}

export interface ItemSinonimoAntonimo {
  tipo: 'sinonimo' | 'antonimo';
  palabraBase: string;
  opciones: string[];
  opcionCorrecta: string;
  explicacion: string;
}

export interface SopaLetrasConfigMin {
  filas?: number;
  columnas?: number;
  tematica: string;
  palabrasOcultas: string[];
  matriz: string[][];
}

/**
 * Baraja las sílabas asegurando que NUNCA queden en su orden original (anti-spoiler)
 */
export function desordenarSilabasGarantizado(silabas: string[], palabraCompleta: string): string[] {
  if (silabas.length <= 1) return [...silabas];

  const objetivoNormalizado = palabraCompleta.replace(/[\s-]/g, '').toUpperCase();
  let resultado = [...silabas];

  for (let intento = 0; intento < 40; intento++) {
    // Fisher-Yates
    for (let i = resultado.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [resultado[i], resultado[j]] = [resultado[j], resultado[i]];
    }

    if (resultado.join('').toUpperCase() !== objetivoNormalizado) {
      return resultado;
    }
  }

  // Si por casualidad matemática sigue igual, rotar o invertir
  resultado.reverse();
  if (resultado.join('').toUpperCase() === objetivoNormalizado && resultado.length >= 2) {
    [resultado[0], resultado[1]] = [resultado[1], resultado[0]];
  }

  return resultado;
}

/**
 * Baraja un array de definiciones asegurando que no queden en la misma posición relativa
 */
export function barajarDefiniciones(parejas: ParejaSemantica[]): ParejaSemantica[] {
  if (parejas.length <= 1) return [...parejas];
  const copia = [...parejas];

  for (let intento = 0; intento < 40; intento++) {
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    if (copia.every((el, idx) => el.palabra !== parejas[idx].palabra)) {
      return copia;
    }
  }

  // Fallback garantizado sin puntos fijos: reparar cualquier coincidencia restante
  for (let i = 0; i < copia.length; i++) {
    if (copia[i].palabra === parejas[i].palabra) {
      const swapIdx = (i + 1) % copia.length;
      [copia[i], copia[swapIdx]] = [copia[swapIdx], copia[i]];
    }
  }
  if (copia.some((el, idx) => el.palabra === parejas[idx].palabra)) {
    return [...parejas.slice(1), parejas[0]];
  }

  return copia;
}

// =========================================================================
// BANCOS CURRICULARES EXTENDIDOS (Mínimo 15 ítems por curso)
// =========================================================================

export const BANCO_SILABAS_POR_CURSO: Record<string, SilabaPalabra[]> = {
  '1º Primaria': [
    { silabas: ['HA', 'RI', 'NA'], palabraCompleta: 'HARINA', pista: 'Polvo blanco para hacer pan' },
    { silabas: ['PE', 'LU', 'SO'], palabraCompleta: 'PELUSO', pista: 'Nombre del gatito de pelaje blanco' },
    { silabas: ['TOR', 'TU', 'GA'], palabraCompleta: 'TORTUGA', pista: 'Reptil de caparazón duro y paso lento' },
    { silabas: ['CAM', 'PA', 'NA'], palabraCompleta: 'CAMPANA', pista: 'Instrumento de bronce que repica' },
    { silabas: ['MO', 'CHI', 'LA'], palabraCompleta: 'MOCHILA', pista: 'Bolsa para llevar libros a la escuela' },
    { silabas: ['MA', 'RI', 'PO', 'SA'], palabraCompleta: 'MARIPOSA', pista: 'Insecto volador de alas vistosas' },
    { silabas: ['PI', 'ZA', 'RRA'], palabraCompleta: 'PIZARRA', pista: 'Superficie de clase para escribir con tiza' },
    { silabas: ['CO', 'RA', 'ZÓN'], palabraCompleta: 'CORAZÓN', pista: 'Órgano vital que late en el pecho' },
    { silabas: ['PLA', 'TA', 'NO'], palabraCompleta: 'PLÁTANO', pista: 'Fruta amarilla rica en potasio' },
    { silabas: ['MA', 'LE', 'TA'], palabraCompleta: 'MALETA', pista: 'Equipaje con asa para viajes' },
    { silabas: ['JA', 'BÓN'], palabraCompleta: 'JABÓN', pista: 'Pastilla para lavar manos con espuma' },
    { silabas: ['LI', 'MÓN'], palabraCompleta: 'LIMÓN', pista: 'Cítrico amarillo de sabor ácido' },
    { silabas: ['CO', 'NE', 'JO'], palabraCompleta: 'CONEJO', pista: 'Mamífero de orejas largas que come zanahorias' },
    { silabas: ['VE', 'LA'], palabraCompleta: 'VELA', pista: 'Cera con mecha que da luz en la oscuridad' },
    { silabas: ['ES', 'PADA'], palabraCompleta: 'ESPADA', pista: 'Arma de caballero de metal brillante' },
  ],
  '2º Primaria': [
    { silabas: ['CAR', 'PEN', 'TA'], palabraCompleta: 'CARPETA', pista: 'Funda para guardar dibujos y fichas' },
    { silabas: ['CAS', 'CA', 'BEL'], palabraCompleta: 'CASCABEL', pista: 'Esfera metálica con bolita sonora' },
    { silabas: ['ES', 'TRE', 'LLA'], palabraCompleta: 'ESTRELLA', pista: 'Astro que brilla en el firmamento' },
    { silabas: ['CHO', 'CO', 'LA', 'TE'], palabraCompleta: 'CHOCOLATE', pista: 'Alimento dulce elaborado con cacao' },
    { silabas: ['FAN', 'TA', 'SÍ', 'A'], palabraCompleta: 'FANTASÍA', pista: 'Poder de la imaginación creadora' },
    { silabas: ['ES', 'ME', 'RAL', 'DA'], palabraCompleta: 'ESMERALDA', pista: 'Piedra preciosa de color verde brillante' },
    { silabas: ['PRIN', 'CE', 'SA'], palabraCompleta: 'PRINCESA', pista: 'Hija de reyes en los cuentos clásicos' },
    { silabas: ['TI', 'JE', 'RAS'], palabraCompleta: 'TIJERAS', pista: 'Herramienta de dos hojas para cortar papel' },
    { silabas: ['GOL', 'FO', 'TE'], palabraCompleta: 'GOLONDRINA', pista: 'Pájaro viajero de cola bifurcada' },
    { silabas: ['LA', 'BER', 'IN', 'TO'], palabraCompleta: 'LABERINTO', pista: 'Lugar formado por calles difíciles de salir' },
    { silabas: ['PA', 'RA', 'GUAS'], palabraCompleta: 'PARAGUAS', pista: 'Objeto plegable para protegerse de la lluvia' },
    { silabas: ['CUEN', 'TIS', 'TA'], palabraCompleta: 'CUENTISTA', pista: 'Persona que narra historias fantásticas' },
    { silabas: ['CAR', 'TE', 'RO'], palabraCompleta: 'CARTERO', pista: 'Trabajador que reparte cartas y paquetes' },
    { silabas: ['SEM', 'BRA', 'DO'], palabraCompleta: 'SEMBRADO', pista: 'Tierra cultivada con espigas de trigo' },
    { silabas: ['VEN', 'TA', 'NA'], palabraCompleta: 'VENTANA', pista: 'Abertura en la pared para iluminar la sala' },
  ],
  '3º Primaria': [
    { silabas: ['CRU', 'CI', 'GRA', 'MA'], palabraCompleta: 'CRUCIGRAMA', pista: 'Pasatiempo de palabras cruzadas' },
    { silabas: ['HO', 'RI', 'ZON', 'TE'], palabraCompleta: 'HORIZONTE', pista: 'Línea donde parece unirse el cielo y la tierra' },
    { silabas: ['EX', 'PLO', 'RA', 'DOR'], palabraCompleta: 'EXPLORADOR', pista: 'Persona que viaja a descubrir nuevas tierras' },
    { silabas: ['NA', 'VE', 'GAN', 'TE'], palabraCompleta: 'NAVEGANTE', pista: 'Tripulante que viaja en veleros por el mar' },
    { silabas: ['A', 'VEN', 'TU', 'RA'], palabraCompleta: 'AVENTURA', pista: 'Suceso emocionante lleno de desafíos' },
    { silabas: ['MI', 'CROS', 'CO', 'PIO'], palabraCompleta: 'MICROSCOPIO', pista: 'Instrumento óptico para ver seres diminutos' },
    { silabas: ['CA', 'TA', 'LE', 'JO'], palabraCompleta: 'CATALEJO', pista: 'Telescopio extensible usado por piratas y marinos' },
    { silabas: ['BI', 'TÁ', 'CO', 'RA'], palabraCompleta: 'BITÁCORA', pista: 'Diario náutico con las notas del viaje' },
    { silabas: ['CONstelación'], palabraCompleta: 'CONSTELACIÓN', pista: 'Figura de estrellas en el cielo nocturno' },
    { silabas: ['AR', 'CHI', 'PIÉ', 'LA', 'GO'], palabraCompleta: 'ARCHIPIÉLAGO', pista: 'Conjunto de islas agrupadas en el mar' },
    { silabas: ['TER', 'MÓ', 'ME', 'TRO'], palabraCompleta: 'TERMÓMETRO', pista: 'Instrumento que mide la temperatura ambiente' },
    { silabas: ['MA', 'RA', 'TO', 'NES'], palabraCompleta: 'MARATONES', pista: 'Carreras de larga distancia de atletismo' },
    { silabas: ['PA', 'SO', 'DO', 'BLE'], palabraCompleta: 'PASODOBLE', pista: 'Baile tradicional festivo español' },
    { silabas: ['CAL', 'CU', 'LA', 'DO', 'RA'], palabraCompleta: 'CALCULADORA', pista: 'Dispositivo electrónico para operaciones aritméticas' },
    { silabas: ['CORDILLERA'], palabraCompleta: 'CORDILLERA', pista: 'Cadena montañosa continua y elevada' },
  ],
  '4º Primaria': [
    { silabas: ['CON', 'STE', 'LA', 'CIÓN'], palabraCompleta: 'CONSTELACIÓN', pista: 'Grupo de estrellas con figura imaginaria' },
    { silabas: ['FO', 'TO', 'SÍN', 'TE', 'SIS'], palabraCompleta: 'FOTOSÍNTESIS', pista: 'Proceso vegetal para transformar luz en glucosa' },
    { silabas: ['GEO', 'GRA', 'FÍ', 'A'], palabraCompleta: 'GEOGRAFÍA', pista: 'Ciencia que describe y cartografía la Tierra' },
    { silabas: ['RE', 'LA', 'TI', 'VI', 'DAD'], palabraCompleta: 'RELATIVIDAD', pista: 'Teoría física formulada por Albert Einstein' },
    { silabas: ['AR', 'QUE', 'O', 'LO', 'GÍ', 'A'], palabraCompleta: 'ARQUEOLOGÍA', pista: 'Estudio de civilizaciones antiguas por sus restos' },
    { silabas: ['PA', 'LEON', 'TO', 'LÓ', 'GI', 'CO'], palabraCompleta: 'PALEONTOLÓGICO', pista: 'Relativo a fósiles y seres de eras remotas' },
    { silabas: ['PLA', 'NE', 'TA', 'RIO'], palabraCompleta: 'PLANETARIO', pista: 'Edificio con bóveda para contemplar los astros' },
    { silabas: ['ME', 'TEO', 'RI', 'TO'], palabraCompleta: 'METEORITO', pista: 'Cuerpo rocoso procedente del espacio exterior' },
    { silabas: ['TER', 'MO', 'DI', 'NÁ', 'MI', 'CA'], palabraCompleta: 'TERMODINÁMICA', pista: 'Rama de la física que estudia el calor y la energía' },
    { silabas: ['CLOROFILA'], palabraCompleta: 'CLOROFILA', pista: 'Pigmento verde que capta la luz solar en las hojas' },
    { silabas: ['HE', 'LI', 'CÓP', 'TE', 'RO'], palabraCompleta: 'HELICÓPTERO', pista: 'Aeronave propulsada por hélices superiores' },
    { silabas: ['IN', 'VER', 'NA', 'DE', 'RO'], palabraCompleta: 'INVERNADERO', pista: 'Recinto cerrado para proteger plantas delicadas' },
    { silabas: ['DE', 'MOCRA', 'CIA'], palabraCompleta: 'DEMOCRACIA', pista: 'Sistema de gobierno donde la ciudadanía elige representantes' },
    { silabas: ['SUB', 'MA', 'RI', 'NO'], palabraCompleta: 'SUBMARINO', pista: 'Nave capaz de sumergirse y navegar bajo el agua' },
    { silabas: ['CIVILIZACIÓN'], palabraCompleta: 'CIVILIZACIÓN', pista: 'Conjunto de costumbres, saberes e instituciones de un pueblo' },
  ],
  '5º Primaria': [
    { silabas: ['BIO', 'DI', 'VER', 'SI', 'DAD'], palabraCompleta: 'BIODIVERSIDAD', pista: 'Variedad de formas vivas en un ecosistema' },
    { silabas: ['ME', 'TA', 'MOR', 'FO', 'SIS'], palabraCompleta: 'METAMORFOSIS', pista: 'Transformación biológica de larva a adulto' },
    { silabas: ['SO', 'STE', 'NI', 'BI', 'LI', 'DAD'], palabraCompleta: 'SOSTENIBILIDAD', pista: 'Uso racional de recursos sin agotar el planeta' },
    { silabas: ['CO', 'MU', 'NI', 'CA', 'CIÓN'], palabraCompleta: 'COMUNICACIÓN', pista: 'Transmisión de información entre emisor y receptor' },
    { silabas: ['HI', 'DRO', 'E', 'LÉC', 'TRI', 'CA'], palabraCompleta: 'HIDROELÉCTRICA', pista: 'Energía generada aprovechando el flujo de agua' },
    { silabas: ['DES', 'CAR', 'BO', 'NI', 'ZA', 'CIÓN'], palabraCompleta: 'DESCARBONIZACIÓN', pista: 'Reducción progresiva de emisiones contaminantes' },
    { silabas: ['RE', 'SI', 'LIEN', 'CIA'], palabraCompleta: 'RESILIENCIA', pista: 'Capacidad de adaptación y superación de dificultades' },
    { silabas: ['SIM', 'BIO', 'SIS'], palabraCompleta: 'SIMBIOSIS', pista: 'Asociación de beneficio mutuo entre dos seres vivos' },
    { silabas: ['E', 'LEC', 'TRO', 'MAG', 'NE', 'TIS', 'MO'], palabraCompleta: 'ELECTROMAGNETISMO', pista: 'Interacción entre campos magnéticos y corrientes eléctricas' },
    { silabas: ['ECOSISTÉMICO'], palabraCompleta: 'ECOSISTÉMICO', pista: 'Relativo al equilibrio dinámico del hábitat natural' },
    { silabas: ['CI', 'BER', 'SE', 'GU', 'RI', 'DAD'], palabraCompleta: 'CIBERSEGURIDAD', pista: 'Protección de sistemas informáticos frente a intrusos' },
    { silabas: ['TER', 'MO', 'SOLAR'], palabraCompleta: 'TERMOSOLAR', pista: 'Aprovechamiento térmico de la radiación del sol' },
    { silabas: ['PA', 'TRI', 'MO', 'NIO'], palabraCompleta: 'PATRIMONIO', pista: 'Bienes culturales e históricos heredados' },
    { silabas: ['IN', 'TRO', 'SPEC', 'CIÓN'], palabraCompleta: 'INTROSPECCIÓN', pista: 'Observación reflexiva de los propios pensamientos' },
    { silabas: ['BIO', 'ES', 'FE', 'RA'], palabraCompleta: 'BIOSFERA', pista: 'Zona de la Tierra donde prospera la vida' },
  ],
  '6º Primaria': [
    { silabas: ['CON', 'STI', 'TU', 'CIO', 'NAL'], palabraCompleta: 'CONSTITUCIONAL', pista: 'Conforme a la ley suprema del Estado democrático' },
    { silabas: ['PAR', 'LA', 'MEN', 'TA', 'RIS', 'MO'], palabraCompleta: 'PARLAMENTARISMO', pista: 'Sistema donde el poder reside en la cámara legislativa' },
    { silabas: ['TE', 'LE', 'ME', 'TRÍ', 'A'], palabraCompleta: 'TELEMETRÍA', pista: 'Medición remota de magnitudes físicas espaciales' },
    { silabas: ['BIO', 'TEC', 'NO', 'LO', 'GÍ', 'A'], palabraCompleta: 'BIOTECNOLOGÍA', pista: 'Aplicación biológica e industrial en genética y medicina' },
    { silabas: ['DE', 'MO', 'CRÁ', 'TI', 'CA'], palabraCompleta: 'DEMOCRÁTICA', pista: 'Forma de gobierno basada en la voluntad ciudadana' },
    { silabas: ['IN', 'MUN', 'O', 'LO', 'GÍ', 'A'], palabraCompleta: 'INMUNOLOGÍA', pista: 'Estudio médico de las defensas celulares del cuerpo' },
    { silabas: ['JU', 'RIS', 'PRU', 'DEN', 'CIA'], palabraCompleta: 'JURISPRUDENCIA', pista: 'Conjunto de sentencias y doctrina de los tribunales' },
    { silabas: ['HE', 'RI', 'TA', 'GE'], palabraCompleta: 'UNIVERSALIDAD', pista: 'Cualidad de lo que es común a todos los seres humanos' },
    { silabas: ['GEO', 'PO', 'LÍ', 'TI', 'CA'], palabraCompleta: 'GEOPOLÍTICA', pista: 'Estudio de la influencia geográfica en las relaciones de poder' },
    { silabas: ['TRANS', 'CUL', 'TU', 'RAL'], palabraCompleta: 'TRANSCULTURAL', pista: 'Intercambio armónico y enriquecedor entre culturas' },
    { silabas: ['DES', 'CEN', 'TRA', 'LI', 'ZA', 'CIÓN'], palabraCompleta: 'DESCENTRALIZACIÓN', pista: 'Transferencia de competencias a administraciones locales' },
    { silabas: ['SO', 'BE', 'RA', 'NÍ', 'A'], palabraCompleta: 'SOBERANÍA', pista: 'Poder político supremo que reside en la ciudadanía' },
    { silabas: ['EN', 'CI', 'CLO', 'PÉ', 'DI', 'CO'], palabraCompleta: 'ENCICLOPÉDICO', pista: 'Saber amplio que abarca todos los campos de la ciencia' },
    { silabas: ['PLA', 'NET', 'O', 'LO', 'GÍ', 'A'], palabraCompleta: 'PLANETOLOGÍA', pista: 'Estudio científico de los cuerpos del sistema solar' },
    { silabas: ['E', 'QUI', 'VA', 'LEN', 'CIA'], palabraCompleta: 'EQUIVALENCIA', pista: 'Igualdad de valor, función o significado' },
  ],
};

export const BANCO_SEMANTICA_POR_CURSO: Record<string, ParejaSemantica[]> = {
  '1º Primaria': [
    { palabra: 'Madriguera', definicion: 'Cueva donde viven topos y conejos protegidos' },
    { palabra: 'Cascabel', definicion: 'Esfera metálica con bolita que suena con el movimiento' },
    { palabra: 'Esmeralda', definicion: 'Piedra preciosa de color verde brillante' },
    { palabra: 'Ronronear', definicion: 'Sonido suave que hacen los gatos cuando están a gusto' },
    { palabra: 'Prado', definicion: 'Terreno llano cubierto de hierba verde y flores silvestres' },
    { palabra: 'Galería', definicion: 'Túnel subterráneo excavado en la tierra' },
    { palabra: 'Linterna', definicion: 'Aparato portátil que emite luz en la oscuridad' },
    { palabra: 'Semilla', definicion: 'Grano que al plantarse en la tierra germina en planta' },
    { palabra: 'Cojín', definicion: 'Almohadón mullido para descansar en el sofá' },
    { palabra: 'Cerezo', definicion: 'Árbol frutal de madera noble que da cerezas rojas' },
    { palabra: 'Lombriz', definicion: 'Gusano de tierra que airea el suelo de las huertas' },
    { palabra: 'Roble', definicion: 'Árbol corpulento y fuerte de hojas lobuladas' },
    { palabra: 'Collar', definicion: 'Tira que se coloca alrededor del cuello de una mascota' },
    { palabra: 'Estanque', definicion: 'Balsa de agua donde nadan patos y ranas' },
    { palabra: 'Pasto', definicion: 'Hierba verde fresca que sirve de alimento al ganado' },
  ],
  '2º Primaria': [
    { palabra: 'Anticipación', definicion: 'Adelantarse mentalmente a lo que va a ocurrir' },
    { palabra: 'Destreza', definicion: 'Habilidad y agilidad para realizar una tarea con maestría' },
    { palabra: 'Fauna', definicion: 'Conjunto de animales propios de una región natural' },
    { palabra: 'Flora', definicion: 'Conjunto de especies vegetales y árboles de un lugar' },
    { palabra: 'Hábitat', definicion: 'Lugar con condiciones ideales para que viva una especie' },
    { palabra: 'Relieve', definicion: 'Formas y alturas de la superficie terrestre (valles, cumbres)' },
    { palabra: 'Nevera', definicion: 'Electrodoméstico que conserva alimentos fríos' },
    { palabra: 'Yogur', definicion: 'Producto lácteo fermentado cremoso y saludable' },
    { palabra: 'Aceite', definicion: 'Líquido graso comestible obtenido de las aceitunas' },
    { palabra: 'Legumbre', definicion: 'Semilla comestible de vaina como lentejas o garbanzos' },
    { palabra: 'Fruta', definicion: 'Producto dulce comestible de plantas y árboles' },
    { palabra: 'Mercado', definicion: 'Lugar donde se compran y venden alimentos frescos' },
    { palabra: 'Verdura', definicion: 'Hortaliza cultivada en huertas rica en vitaminas' },
    { palabra: 'Despensa', definicion: 'Habitación o mueble para almacenar víveres' },
    { palabra: 'Fresco', definicion: 'Alimento recién cosechado que conserva sus propiedades' },
  ],
  '3º Primaria': [
    { palabra: 'Bitácora', definicion: 'Libro donde los marinos anotan el rumbo y las incidencias' },
    { palabra: 'Catalejo', definicion: 'Aparato óptico extensible para ver a larga distancia' },
    { palabra: 'Compás', definicion: 'Instrumento náutico con aguja imantada que señala el norte' },
    { palabra: 'Estela', definicion: 'Rastro de espuma blanca que deja un barco en el agua' },
    { palabra: 'Archipiélago', definicion: 'Conjunto agrupado de islas en una zona del océano' },
    { palabra: 'Arrecife', definicion: 'Estructura submarina de coral habitada por peces exóticos' },
    { palabra: 'Marea', definicion: 'Movimiento periódico de ascenso y descenso de las aguas del mar' },
    { palabra: 'Timonel', definicion: 'Persona encargada de gobernar el timón de una embarcación' },
    { palabra: 'Constelación', definicion: 'Conjunto de estrellas que forman una figura imaginaria' },
    { palabra: 'Acantilado', definicion: 'Costa rocosa cortada casi verticalmente sobre el mar' },
    { palabra: 'Naufragio', definicion: 'Hundimiento o pérdida de una embarcación en el agua' },
    { palabra: 'Ancla', definicion: 'Instrumento pesado de hierro que sujeta el barco al fondo' },
    { palabra: 'Rumbo', definicion: 'Dirección trazada que sigue un navío en su travesía' },
    { palabra: 'Bahía', definicion: 'Entrada de mar en la costa de menor extensión que un golfo' },
    { palabra: 'Sonda', definicion: 'Aparato para medir la profundidad de las aguas marítimas' },
  ],
  '4º Primaria': [
    { palabra: 'Atmósfera', definicion: 'Capa gaseosa protectora que envuelve la Tierra' },
    { palabra: 'Ecosistema', definicion: 'Comunidad biológica interactuando con su entorno físico' },
    { palabra: 'Sedimento', definicion: 'Materia sólida depositada en el fondo de ríos y lagos' },
    { palabra: 'Vulnerabilidad', definicion: 'Susceptibilidad a sufrir daños por agentes externos' },
    { palabra: 'Condensación', definicion: 'Cambio de estado físico de gas a líquido al enfriarse' },
    { palabra: 'Fósil', definicion: 'Resto mineralizado de un organismo que vivió en el pasado' },
    { palabra: 'Erosión', definicion: 'Desgaste de suelos y rocas por la acción del viento y lluvia' },
    { palabra: 'Biodegradable', definicion: 'Material que puede descomponerse por acción biológica natural' },
    { palabra: 'Capilaridad', definicion: 'Propiedad por la que los líquidos ascienden por tubos muy finos' },
    { palabra: 'Magnitud', definicion: 'Propiedad física que puede medirse numéricamente' },
    { palabra: 'Fotosíntesis', definicion: 'Proceso químico de las plantas para producir savia elaborada' },
    { palabra: 'Órbita', definicion: 'Trayectoria curva descrita por un planeta alrededor del sol' },
    { palabra: 'Evaporación', definicion: 'Paso del agua líquida a vapor por efecto del calor' },
    { palabra: 'Clorofila', definicion: 'Pigmento fotosensible vegetal que aporta el color verde' },
    { palabra: 'Sedimentario', definicion: 'Tipo de roca formada por acumulación de detritos orgánicos' },
  ],
  '5º Primaria': [
    { palabra: 'Fotosíntesis', definicion: 'Reacción bioquímica que convierte luz solar y CO2 en biomasa' },
    { palabra: 'Invernadero', definicion: 'Efecto térmico que retiene calor en la atmósfera planetaria' },
    { palabra: 'Descarbonización', definicion: 'Transición hacia fuentes de energía sin emisiones de CO2' },
    { palabra: 'Renovable', definicion: 'Energía inagotable obtenida de recursos naturales limpios' },
    { palabra: 'Resiliencia', definicion: 'Capacidad de un sistema ecológico para superar perturbaciones' },
    { palabra: 'Simbiosis', definicion: 'Asociación íntima y mutuamente beneficiosa entre dos especies' },
    { palabra: 'Termodinámica', definicion: 'Estudio de las transferencias de calor, trabajo y energía' },
    { palabra: 'Biocapacidad', definicion: 'Capacidad de un ecosistema para generar recursos biológicos útiles' },
    { palabra: 'Eutrofización', definicion: 'Enriquecimiento excesivo de nutrientes en aguas que agota el oxígeno' },
    { palabra: 'Compostaje', definicion: 'Transformación biológica de residuos orgánicos en abono fértil' },
    { palabra: 'Genoma', definicion: 'Secuencia completa del ADN de un ser vivo' },
    { palabra: 'Fotovoltaico', definicion: 'Dispositivo semiconductor que genera electricidad a partir de luz' },
    { palabra: 'Biocenosis', definicion: 'Conjunto de seres vivos que habitan un biotopo determinado' },
    { palabra: 'Antropogénico', definicion: 'Originado o causado por la actividad directa de los seres humanos' },
    { palabra: 'Microplásticos', definicion: 'Partículas sintéticas diminutas altamente contaminantes en los mares' },
  ],
  '6º Primaria': [
    { palabra: 'Soberanía', definicion: 'Autoridad suprema del poder político que reside en el pueblo' },
    { palabra: 'Jurisdicción', definicion: 'Poder legal para juzgar y aplicar las leyes vigentes' },
    { palabra: 'Telemetría', definicion: 'Sistema automatizado de transmisión remota de datos técnicos' },
    { palabra: 'Inviolabilidad', definicion: 'Garantía jurídica de inmunidad frente a detención arbitraria' },
    { palabra: 'Equidad', definicion: 'Criterio de justicia distributiva adaptado a cada necesidad' },
    { palabra: 'Consenso', definicion: 'Acuerdo adoptado por consentimiento de todas las partes' },
    { palabra: 'Constitución', definicion: 'Ley suprema que fundamenta el ordenamiento democrático del Estado' },
    { palabra: 'Sufragio', definicion: 'Derecho cívico de voto para participar en elecciones públicas' },
    { palabra: 'Pluralismo', definicion: 'Reconocimiento y coexistencia de ideas y partidos diversos' },
    { palabra: 'Bicameral', definicion: 'Parlamento integrado por dos cámaras legislativas' },
    { palabra: 'Habeas corpus', definicion: 'Procedimiento judicial protector ante arrestos ilegales' },
    { palabra: 'Ratificación', definicion: 'Confirmación formal de un tratado internacional o ley' },
    { palabra: 'Tribunal', definicion: 'Órgano jurisdiccional colegiado que administra justicia' },
    { palabra: 'Descentralización', definicion: 'Reparto de competencias entre administraciones autonómicas y locales' },
    { palabra: 'Estado social', definicion: 'Modelo estatal que garantiza servicios públicos esenciales para todos' },
  ],
};

const rawInvertidas: Record<string, { correcta: string; pista: string }[]> = {
  '1º Primaria': [
    { correcta: 'TOPO', pista: 'Mamífero subterráneo que cava galerías' },
    { correcta: 'LUZ', pista: 'Claridad que emite el sol o una bombilla' },
    { correcta: 'PRADO', pista: 'Hierba verde en el campo' },
    { correcta: 'GATO', pista: 'Felino doméstico que ronronea' },
    { correcta: 'RUSO', pista: 'Relativo a Rusia' },
    { correcta: 'BOLA', pista: 'Objeto esférico de juego' },
    { correcta: 'CASA', pista: 'Hogar donde vive una familia' },
    { correcta: 'LUNA', pista: 'Satélite que alumbra de noche' },
    { correcta: 'PINO', pista: 'Árbol verde de acículas y piñas' },
    { correcta: 'PERRO', pista: 'Fiel amigo de cuatro patas' },
    { correcta: 'SOPA', pista: 'Plato caliente de caldo y fideos' },
    { correcta: 'VERDE', pista: 'Color de las hojas en primavera' },
    { correcta: 'CABLE', pista: 'Hilo conductor de corriente' },
    { correcta: 'PATO', pista: 'Ave acuática que nada en la charca' },
    { correcta: 'PANA', pista: 'Tela gruesa aterciopelada' },
  ],
  '2º Primaria': [
    { correcta: 'ESTRELLA', pista: 'Astro que titila en la noche' },
    { correcta: 'ARBOLES', pista: 'Vegetales leñosos de gran copa' },
    { correcta: 'CATALEJO', pista: 'Telescopio de mano usado por marineros' },
    { correcta: 'CAMPANA', pista: 'Toldo o tienda de campaña' },
    { correcta: 'CAMINO', pista: 'Senda por donde se transita a pie' },
    { correcta: 'BRUJA', pista: 'Personaje de cuento clásico con escoba' },
    { correcta: 'NEVERA', pista: 'Aparato que guarda alimentos frescos' },
    { correcta: 'YOGUR', pista: 'Postre lácteo cremoso' },
    { correcta: 'HUEVOS', pista: 'Alimento rico en proteínas de gallina' },
    { correcta: 'HARINA', pista: 'Polvo de trigo para hornear' },
    { correcta: 'LECHUGA', pista: 'Hortaliza de hojas verdes para ensalada' },
    { correcta: 'ACEITE', pista: 'Oro líquido obtenido de la aceituna' },
    { correcta: 'TOMATE', pista: 'Fruto rojo indispensable en ensaladas' },
    { correcta: 'FRUTA', pista: 'Alimento dulce recién cogido del árbol' },
    { correcta: 'VERDURA', pista: 'Plantas cultivadas en huertos saludables' },
  ],
  '3º Primaria': [
    { correcta: 'NAVEGANTE', pista: 'Marinero que surca los mares' },
    { correcta: 'BITACORA', pista: 'Diario de a bordo con anotaciones' },
    { correcta: 'AVENTURA', pista: 'Viaje apasionante lleno de retos' },
    { correcta: 'ARCHIPIELAGO', pista: 'Conjunto de islas agrupadas' },
    { correcta: 'ZAPATERA', pista: 'Mueble para guardar calzado' },
    { correcta: 'LITERATURA', pista: 'Arte de la expresión escrita' },
    { correcta: 'COMPAS', pista: 'Instrumento con aguja magnética náutica' },
    { correcta: 'ESTELA', pista: 'Rastro blanco de espuma tras el barco' },
    { correcta: 'ARRECIFE', pista: 'Barrera de coral con fauna marina' },
    { correcta: 'ANCLA', pista: 'Pieza de hierro que fondea la nave' },
    { correcta: 'TIMONEL', pista: 'Persona que guía el timón náutico' },
    { correcta: 'MAREA', pista: 'Subida y bajada de las aguas del mar' },
    { correcta: 'SONDA', pista: 'Medidor de la profundidad del mar' },
    { correcta: 'RUMBO', pista: 'Dirección calculada para llegar a puerto' },
    { correcta: 'ACANTILADO', pista: 'Pared rocosa empinada sobre las olas' },
  ],
  '4º Primaria': [
    { correcta: 'ATMOSFERA', pista: 'Manto de gases que envuelve la Tierra' },
    { correcta: 'ECOSISTEMA', pista: 'Comunidad viva interactuando con su medio' },
    { correcta: 'FOSIL', pista: 'Huella biológica petrificada en roca' },
    { correcta: 'HIDROGRAFIA', pista: 'Estudio de las cuencas fluviales' },
    { correcta: 'PRECIPITACION', pista: 'Caída de lluvia, nieve o granizo' },
    { correcta: 'TEMPERATURA', pista: 'Grado térmico de los cuerpos' },
    { correcta: 'EROSION', pista: 'Desgaste del terreno por agua y viento' },
    { correcta: 'SEDIMENTO', pista: 'Materia que se asienta en fondos fluviales' },
    { correcta: 'EVAPORACION', pista: 'Paso físico del líquido al estado gaseoso' },
    { correcta: 'ORBITA', pista: 'Camino elíptico de un planeta en el cosmos' },
    { correcta: 'CLOROFILA', pista: 'Sustancia vegetal verde de fotosíntesis' },
    { correcta: 'PLANETARIO', pista: 'Cúpula para proyectar constelaciones' },
    { correcta: 'METEORITO', pista: 'Fragmento rocoso caído del espacio' },
    { correcta: 'BIODEGRADABLE', pista: 'Material que la naturaleza descompone' },
    { correcta: 'SUBMARINO', pista: 'Nave capaz de sumergirse a fondo' },
  ],
  '5º Primaria': [
    { correcta: 'FOTOSINTESIS', pista: 'Fijación de carbono vegetal y luz' },
    { correcta: 'RENOVABLE', pista: 'Energía limpia e inagotable' },
    { correcta: 'BIODIVERSIDAD', pista: 'Riqueza de especies en un ecosistema' },
    { correcta: 'INVERNADERO', pista: 'Efecto de retención térmica planetaria' },
    { correcta: 'RESILIENCIA', pista: 'Superación adaptativa ante perturbaciones' },
    { correcta: 'SIMBIOSIS', pista: 'Cooperación vital entre especies distintas' },
    { correcta: 'DESCARBONIZACION', pista: 'Abandono de los combustibles fósiles' },
    { correcta: 'BIOSFERA', pista: 'Capa terrestre que alberga la vida' },
    { correcta: 'GENOMA', pista: 'Conjunto completo del ADN de un ser' },
    { correcta: 'BIOCENOSIS', pista: 'Comunidad viva de un biotopo' },
    { correcta: 'COMPOSTAJE', pista: 'Degradación aerobia de restos orgánicos' },
    { correcta: 'ANTROPOGENICO', pista: 'Producido por la actividad humana' },
    { correcta: 'TERMODINAMICA', pista: 'Leyes físicas de calor y energía' },
    { correcta: 'FOTOVOLTAICO', pista: 'Conversión directa de luz en electrones' },
    { correcta: 'BIOCAPACIDAD', pista: 'Potencial biológico de un ecosistema' },
  ],
  '6º Primaria': [
    { correcta: 'SOBERANIA', pista: 'Poder popular constituyente que reside en el pueblo' },
    { correcta: 'JURISDICCION', pista: 'Ámbito de potestad judicial para juzgar' },
    { correcta: 'TELEMETRIA', pista: 'Medición física remota a distancia' },
    { correcta: 'EQUIDAD', pista: 'Justicia proporcional adaptada al caso' },
    { correcta: 'CONSENSO', pista: 'Pacto unánime acordado entre partes' },
    { correcta: 'GOBERNANTE', pista: 'Quien ostenta el mandato político' },
    { correcta: 'CONSTITUCION', pista: 'Carta magna y norma suprema del Estado' },
    { correcta: 'SUFRAGIO', pista: 'Derecho fundamental a emitir el voto libre' },
    { correcta: 'PLURALISMO', pista: 'Convivencia de distintas opciones sociales' },
    { correcta: 'BICAMERAL', pista: 'Parlamento con Congreso y Senado' },
    { correcta: 'RATIFICACION', pista: 'Validación solemne de un tratado de ley' },
    { correcta: 'TRIBUNAL', pista: 'Juzgado colegiado que emite sentencias' },
    { correcta: 'INVIOLABILIDAD', pista: 'Protección legal contra detención injusta' },
    { correcta: 'COMUNICACION', pista: 'Proceso de diálogo e intercambio mutuo' },
    { correcta: 'UNIVERSALIDAD', pista: 'Condición de validez para toda la humanidad' },
  ],
};

export const BANCO_INVERTIDAS_POR_CURSO: Record<string, PalabraInvertida[]> = Object.fromEntries(
  Object.entries(rawInvertidas).map(([curso, list]) => [
    curso,
    list.map((item) => ({
      ...item,
      invertida: item.correcta.split('').reverse().join(''),
    })),
  ])
);

export const BANCO_HUECOS_POR_CURSO: Record<string, EjercicioHuecoOrtografia[]> = {
  '1º Primaria': [
    { fraseConHueco: 'El topo Simón descansó bajo el ___erezo verde.', opciones: ['c', 'z'], opcionCorrecta: 'c', palabraCompleta: 'cerezo', explicacionRegla: 'Delante de "e" e "i" se escribe C para el sonido suave.' },
    { fraseConHueco: 'Vio pasar una lombri___ ágil y sonriente.', opciones: ['z', 'c'], opcionCorrecta: 'z', palabraCompleta: 'lombriz', explicacionRegla: 'Al final de palabra con sonido Z se escribe la letra Z.' },
    { fraseConHueco: 'El gatito Peluso subió al ___ofá mullido.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'sofá', explicacionRegla: 'Palabra con sonido sibilante "so-" que se escribe con S.' },
    { fraseConHueco: 'La mariposa voló hacia el ___ielo azul.', opciones: ['c', 'z'], opcionCorrecta: 'c', palabraCompleta: 'cielo', explicacionRegla: 'Delante de "i" se escribe C (cielo, circo).' },
    { fraseConHueco: 'El pe___ nada rápido en el río limpio.', opciones: ['z', 's'], opcionCorrecta: 'z', palabraCompleta: 'pez', explicacionRegla: 'El sustantivo pez termina en Z (en plural peces con C).' },
    { fraseConHueco: 'La ra___a verde saltó sobre la piedra lisa.', opciones: ['n', 'm'], opcionCorrecta: 'n', palabraCompleta: 'rana', explicacionRegla: 'Palabra común "rana" con fonema alveolar n.' },
    { fraseConHueco: 'Tomás cogió una man___ana madura del árbol.', opciones: ['z', 'c'], opcionCorrecta: 'z', palabraCompleta: 'manzana', explicacionRegla: 'Se escribe con Z delante de "a" (manzana, zapatilla).' },
    { fraseConHueco: 'En el jardín plantamos una ___anahoria dulce.', opciones: ['z', 'c'], opcionCorrecta: 'z', palabraCompleta: 'zanahoria', explicacionRegla: 'Zanahoria comienza con Z delante de "a".' },
    { fraseConHueco: 'El caracol camina muy despa___io por la hoja.', opciones: ['c', 'z'], opcionCorrecta: 'c', palabraCompleta: 'despacio', explicacionRegla: 'La terminación -acio / -ecio se escribe habitualmente con C.' },
    { fraseConHueco: 'El perro corre con su pe___ota colorada.', opciones: ['l', 'll'], opcionCorrecta: 'l', palabraCompleta: 'pelota', explicacionRegla: 'Pelota se escribe con L simple.' },
    { fraseConHueco: 'La oveja da una suave ___ana blanca.', opciones: ['l', 'll'], opcionCorrecta: 'l', palabraCompleta: 'lana', explicacionRegla: 'Lana se escribe con L simple.' },
    { fraseConHueco: 'El ratoncito come un trozo de que___o rico.', opciones: ['s', 'z'], opcionCorrecta: 's', palabraCompleta: 'queso', explicacionRegla: 'Queso se escribe con S.' },
    { fraseConHueco: 'La casita tiene una bonita chi___enea de ladrillo.', opciones: ['m', 'n'], opcionCorrecta: 'm', palabraCompleta: 'chimenea', explicacionRegla: 'Chimenea lleva m intervocálica.' },
    { fraseConHueco: 'En el bosque vimos un ___orro veloz.', opciones: ['z', 'c'], opcionCorrecta: 'z', palabraCompleta: 'zorro', explicacionRegla: 'Zorro se escribe con Z delante de "o".' },
    { fraseConHueco: 'Por la mañana sale un ___ol radiante.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'sol', explicacionRegla: 'Sol se escribe con S inicial.' },
  ],
  '2º Primaria': [
    { fraseConHueco: 'El explorador abrió la ___uerta con cuidado.', opciones: ['p', 'b'], opcionCorrecta: 'p', palabraCompleta: 'puerta', explicacionRegla: 'Puerta comienza con la oclusiva sorda P.' },
    { fraseConHueco: 'El gato Peluso duerme una ___iesta tranquila.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'siesta', explicacionRegla: 'Siesta se escribe con S inicial.' },
    { fraseConHueco: 'Compramos una barra de pan en la pa___adería.', opciones: ['n', 'm'], opcionCorrecta: 'n', palabraCompleta: 'panadería', explicacionRegla: 'Familia léxica de pan: panadería con n.' },
    { fraseConHueco: 'El pájaro cantor vuela con sus dos a___as extendidas.', opciones: ['l', 'll'], opcionCorrecta: 'l', palabraCompleta: 'alas', explicacionRegla: 'Alas lleva L simple.' },
    { fraseConHueco: 'En la nevera guardamos la leche y el yo___ur.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'yogur', explicacionRegla: 'Yogur se escribe con G para el sonido suave delante de u.' },
    { fraseConHueco: 'El caballo trota por el cam___o verde.', opciones: ['p', 'b'], opcionCorrecta: 'p', palabraCompleta: 'campo', explicacionRegla: 'Regla de oro: Antes de P y B siempre se escribe M (campo).' },
    { fraseConHueco: 'La som___ra de la encina nos cobija del calor.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'sombra', explicacionRegla: 'Antes de R y L se escribe siempre B (sombra, blanco).' },
    { fraseConHueco: 'El cam___anario del pueblo toca las doce campanadas.', opciones: ['p', 'v'], opcionCorrecta: 'p', palabraCompleta: 'campanario', explicacionRegla: 'Antes de P siempre se escribe M (campanario).' },
    { fraseConHueco: 'Guardamos los lápices en el es___uche de tela.', opciones: ['t', 'd'], opcionCorrecta: 't', palabraCompleta: 'estuche', explicacionRegla: 'Estuche con T.' },
    { fraseConHueco: 'Mi hermano pequeño dibujó un dra___ón con alas.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'dragón', explicacionRegla: 'Sonido suave delante de o se escribe con G (dragón).' },
    { fraseConHueco: 'El paya___o hizo reír a todos en el circo.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'payaso', explicacionRegla: 'Payaso se escribe con S.' },
    { fraseConHueco: 'En invierno cae la nie___e sobre los tejados.', opciones: ['v', 'b'], opcionCorrecta: 'v', palabraCompleta: 'nieve', explicacionRegla: 'Nieve se escribe con V.' },
    { fraseConHueco: 'El maestro felicitó a la cla___e por el buen trabajo.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'clase', explicacionRegla: 'Clase se escribe con S.' },
    { fraseConHueco: 'Cortamos el dibujo con las ti___eras escolares.', opciones: ['j', 'g'], opcionCorrecta: 'j', palabraCompleta: 'tijeras', explicacionRegla: 'Tijeras se escribe con J.' },
    { fraseConHueco: 'El barco echó el an___la en el puerto.', opciones: ['c', 'k'], opcionCorrecta: 'c', palabraCompleta: 'ancla', explicacionRegla: 'Ancla se escribe con C antes de consonante.' },
  ],
  '3º Primaria': [
    { fraseConHueco: 'El marinero consultó la ___itácora de navegación.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'bitácora', explicacionRegla: 'Bitácora se escribe con B.' },
    { fraseConHueco: 'Observó las estrellas con su cata___ejo dorado.', opciones: ['l', 'll'], opcionCorrecta: 'l', palabraCompleta: 'catalejo', explicacionRegla: 'Catalejo con L simple.' },
    { fraseConHueco: 'El barco dejó una estela ___lanca en el mar.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'blanca', explicacionRegla: 'Delante de consonante L siempre se escribe B (blanca, cable).' },
    { fraseConHueco: 'El arquero disparó con gran pre___isión a la diana.', opciones: ['c', 's'], opcionCorrecta: 'c', palabraCompleta: 'precisión', explicacionRegla: 'Precisión: primera sílaba con C (pre-ci-).' },
    { fraseConHueco: 'La cam___ana de la torre repicó con fuerza.', opciones: ['p', 'b'], opcionCorrecta: 'p', palabraCompleta: 'campana', explicacionRegla: 'Regla MP: antes de P se escribe M (campana).' },
    { fraseConHueco: 'El bom___ero apagó el fuego con rapidez.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'bombero', explicacionRegla: 'Regla MB: antes de B siempre M (bombero).' },
    { fraseConHueco: 'El niño comió un ___uevo frito con tostadas.', opciones: ['h', ''], opcionCorrecta: 'h', palabraCompleta: 'huevo', explicacionRegla: 'Las palabras que empiezan por los diptongos ue-, ie- llevan H (huevo, hielo).' },
    { fraseConHueco: 'En el suelo del bosque creció la ___ierba fresca.', opciones: ['h', ''], opcionCorrecta: 'h', palabraCompleta: 'hierba', explicacionRegla: 'Palabras que inician por ie- llevan H (hierba, hierro).' },
    { fraseConHueco: 'El ca___allo trotó velozmente por la pradera.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'caballo', explicacionRegla: 'Caballo se escribe con B y con LL.' },
    { fraseConHueco: 'El rayo ilumi___ó la noche de tormenta.', opciones: ['n', 'm'], opcionCorrecta: 'n', palabraCompleta: 'iluminó', explicacionRegla: 'Verbo iluminar con n intervocálica.' },
    { fraseConHueco: 'La tripulación superó el desa___ío con valentía.', opciones: ['f', 'v'], opcionCorrecta: 'f', palabraCompleta: 'desafío', explicacionRegla: 'Desafío se escribe con F y tilde en la í.' },
    { fraseConHueco: 'El com___ás señalaba exactamente hacia el norte.', opciones: ['p', 'b'], opcionCorrecta: 'p', palabraCompleta: 'compás', explicacionRegla: 'Regla MP: compás con M antes de P.' },
    { fraseConHueco: 'Hicieron una fo___ata en la orilla de la playa.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'fogata', explicacionRegla: 'Sonido suave delante de "a" se escribe con G (fogata).' },
    { fraseConHueco: 'El cartero entregó una carta ur___ente al alcalde.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'urgente', explicacionRegla: 'Las palabras que contienen el grupo gen se escriben con G (urgente).' },
    { fraseConHueco: 'Los científicos recogieron una mues___ra de agua.', opciones: ['t', 'd'], opcionCorrecta: 't', palabraCompleta: 'muestra', explicacionRegla: 'Muestra con T.' },
  ],
  '4º Primaria': [
    { fraseConHueco: 'El botánico descubrió una especie ve___etal desconocida.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'vegetal', explicacionRegla: 'Palabras con grupo "gen/get" de origen latino se escriben con G (vegetal).' },
    { fraseConHueco: 'El científico reali___ó mediciones muy rigurosas.', opciones: ['z', 'c'], opcionCorrecta: 'z', palabraCompleta: 'realizó', explicacionRegla: 'Pretérito perfecto del verbo realizar (con z delante de o).' },
    { fraseConHueco: 'La atmósfe___a protege a la Tierra de radiaciones.', opciones: ['r', 'rr'], opcionCorrecta: 'r', palabraCompleta: 'atmósfera', explicacionRegla: 'R suave intervocálica se escribe con una sola R.' },
    { fraseConHueco: 'Los alumnos cantá___amos el himno de la escuela.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'cantábamos', explicacionRegla: 'Las terminaciones del pretérito imperfecto en -aba, -ábamos siempre se escriben con B.' },
    { fraseConHueco: 'El vehículo posee una gran esta___ilidad en curva.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'estabilidad', explicacionRegla: 'Las palabras terminadas en -bilidad se escriben con B (estabilidad, amabilidad).' },
    { fraseConHueco: 'Demostró ser una persona muy com___asiva y bondadosa.', opciones: ['p', 'b'], opcionCorrecta: 'p', palabraCompleta: 'compasiva', explicacionRegla: 'Adjetivo terminado en -ivo/-iva con V; antes de P va M (compasiva).' },
    { fraseConHueco: 'La acti___idad del volcán disminuyó progresivamente.', opciones: ['v', 'b'], opcionCorrecta: 'v', palabraCompleta: 'actividad', explicacionRegla: 'Actividad de la familia activo (con V).' },
    { fraseConHueco: 'El arqueólogo halló una inscripció___ milenaria.', opciones: ['n', 'm'], opcionCorrecta: 'n', palabraCompleta: 'inscripción', explicacionRegla: 'Terminación -ción con n.' },
    { fraseConHueco: 'La con___elación de Orión brilla con gran nitidez.', opciones: ['st', 't'], opcionCorrecta: 'st', palabraCompleta: 'constelación', explicacionRegla: 'Constelación con prefijo con- y grupo st.' },
    { fraseConHueco: 'El río su___ió de nivel por el deshielo de primavera.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'subió', explicacionRegla: 'Subir y sus formas verbales se escriben con B.' },
    { fraseConHueco: 'La máquina de vapor fue una gran in___ención industrial.', opciones: ['v', 'b'], opcionCorrecta: 'v', palabraCompleta: 'invención', explicacionRegla: 'Delante de V se escribe N (invención, invierno).' },
    { fraseConHueco: 'El águila voló so___re el cañón rocoso.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'sobre', explicacionRegla: 'Sobre con B antes de R.' },
    { fraseConHueco: 'La ener___ía solar es limpia y no produce humos.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'energía', explicacionRegla: 'Energía se escribe con G.' },
    { fraseConHueco: 'El profesor ex___licó el ciclo del agua con claridad.', opciones: ['p', 'b'], opcionCorrecta: 'p', palabraCompleta: 'explicó', explicacionRegla: 'Explicar con grupo pl.' },
    { fraseConHueco: 'El mapa repre___enta las cuencas fluviales de España.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'representa', explicacionRegla: 'Representar con S.' },
  ],
  '5º Primaria': [
    { fraseConHueco: 'La bio___iversidad del parque nacional está protegida.', opciones: ['d', 't'], opcionCorrecta: 'd', palabraCompleta: 'biodiversidad', explicacionRegla: 'Biodiversidad proviene de bio- y diversidad con D.' },
    { fraseConHueco: 'La fotosínte___is genera oxígeno vital para la atmósfera.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'fotosíntesis', explicacionRegla: 'Fotosíntesis lleva S en todas sus sílabas sibilantes.' },
    { fraseConHueco: 'El comité debatió con gran efi___acia y respeto.', opciones: ['c', 's'], opcionCorrecta: 'c', palabraCompleta: 'eficacia', explicacionRegla: 'Las terminaciones -acia / -icia se escriben con C (eficacia).' },
    { fraseConHueco: 'El panel fotovoltai___o produce electricidad limpia.', opciones: ['c', 'qu'], opcionCorrecta: 'c', palabraCompleta: 'fotovoltaico', explicacionRegla: 'Terminación -ico se escribe con C delante de o.' },
    { fraseConHueco: 'El gobierno fo___entó el uso del transporte público.', opciones: ['m', 'n'], opcionCorrecta: 'm', palabraCompleta: 'fomentó', explicacionRegla: 'Fomentar lleva m intervocálica.' },
    { fraseConHueco: 'El agua del acuífero es un recurso reno___able.', opciones: ['v', 'b'], opcionCorrecta: 'v', palabraCompleta: 'renovable', explicacionRegla: 'Renovable lleva V en reno- y B en la terminación -able.' },
    { fraseConHueco: 'El biólogo anali___ó el genoma de la planta autóctona.', opciones: ['z', 'c'], opcionCorrecta: 'z', palabraCompleta: 'analizó', explicacionRegla: 'Verbo analizar: pretérito con Z (analizó).' },
    { fraseConHueco: 'La oruga expe___imentó una asombrosa metamorfosis.', opciones: ['r', 'rr'], opcionCorrecta: 'r', palabraCompleta: 'experimentó', explicacionRegla: 'Grupo peri con R simple suave.' },
    { fraseConHueco: 'Hubo una reunión ur___ente para proteger el humedal.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'urgente', explicacionRegla: 'Palabras con terminación -gente se escriben con G (urgente).' },
    { fraseConHueco: 'El director di___igió el ensayo general de la orquesta.', opciones: ['r', 'rr'], opcionCorrecta: 'r', palabraCompleta: 'dirigió', explicacionRegla: 'Verbo dirigir con r simple suave.' },
    { fraseConHueco: 'El bosque autóctono posee una alta resi___iencia.', opciones: ['l', 'll'], opcionCorrecta: 'l', palabraCompleta: 'resiliencia', explicacionRegla: 'Resiliencia con L simple.' },
    { fraseConHueco: 'La sim___iosis beneficia a las dos especies asociadas.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'simbiosis', explicacionRegla: 'Antes de B siempre se escribe M (simbiosis).' },
    { fraseConHueco: 'El reciclaje evita la conta___inación del subsuelo.', opciones: ['m', 'n'], opcionCorrecta: 'm', palabraCompleta: 'contaminación', explicacionRegla: 'Contaminación lleva m antes de i.' },
    { fraseConHueco: 'Las centrales eólicas aprove___an la fuerza del viento.', opciones: ['ch', 'c'], opcionCorrecta: 'ch', palabraCompleta: 'aprovechan', explicacionRegla: 'Aprovechar con dígrafo ch.' },
    { fraseConHueco: 'El informe reco___e propuestas ecológicas pioneras.', opciones: ['g', 'j'], opcionCorrecta: 'g', palabraCompleta: 'recoge', explicacionRegla: 'Verbos terminados en -ger/-gir se escriben con G (recoge).' },
  ],
  '6º Primaria': [
    { fraseConHueco: 'El texto constitu___ional garantiza la separación de poderes.', opciones: ['c', 's'], opcionCorrecta: 'c', palabraCompleta: 'constitucional', explicacionRegla: 'Constitucional deriva de constitución con C.' },
    { fraseConHueco: 'Los jueces dictaron una senten___ia justa y motivada.', opciones: ['c', 's'], opcionCorrecta: 'c', palabraCompleta: 'sentencia', explicacionRegla: 'Terminación -encia se escribe con C (sentencia, prudencia).' },
    { fraseConHueco: 'El parlamento aprobó la ley por amplio con___enso.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'consenso', explicacionRegla: 'Consenso se escribe con dos eses (con-sen-so).' },
    { fraseConHueco: 'El magistrado actuó con total im___arcialidad.', opciones: ['p', 'b'], opcionCorrecta: 'p', palabraCompleta: 'imparcialidad', explicacionRegla: 'Regla MP: ante P se escribe M (imparcialidad).' },
    { fraseConHueco: 'La soberanía nacional re___ide en el pueblo español.', opciones: ['s', 'c'], opcionCorrecta: 's', palabraCompleta: 'reside', explicacionRegla: 'Verbo residir con S.' },
    { fraseConHueco: 'El tribunal tiene jurisdi___ión en todo el territorio.', opciones: ['cc', 'c'], opcionCorrecta: 'cc', palabraCompleta: 'jurisdicción', explicacionRegla: 'Grupo culto -cción derivado de dicción/jurisdicción.' },
    { fraseConHueco: 'El presidente anun___ió medidas contra el fraude.', opciones: ['ci', 'zi'], opcionCorrecta: 'ci', palabraCompleta: 'anunció', explicacionRegla: 'Delante de i se escribe C (anunció).' },
    { fraseConHueco: 'Los ciudadanos e___ercen libremente su derecho al voto.', opciones: ['j', 'g'], opcionCorrecta: 'j', palabraCompleta: 'ejercen', explicacionRegla: 'Verbo ejercer con J.' },
    { fraseConHueco: 'La telemetría permi___e calibrar la sonda en el espacio.', opciones: ['t', 'd'], opcionCorrecta: 't', palabraCompleta: 'permite', explicacionRegla: 'Permite del verbo permitir con T.' },
    { fraseConHueco: 'El debate parlamentario transcurrió con gran e___itación.', opciones: ['xc', 'c'], opcionCorrecta: 'xc', palabraCompleta: 'excitación', explicacionRegla: 'Grupo culto -xc- (excitación, excelente).' },
    { fraseConHueco: 'El tratado interna___ional fue firmado en Ginebra.', opciones: ['c', 's'], opcionCorrecta: 'c', palabraCompleta: 'internacional', explicacionRegla: 'Terminación -cional con C.' },
    { fraseConHueco: 'El derecho de reunión es un derecho funda___ental.', opciones: ['m', 'n'], opcionCorrecta: 'm', palabraCompleta: 'fundamental', explicacionRegla: 'Fundamental con m antes de e.' },
    { fraseConHueco: 'El juez ga___antizó la tutela judicial efectiva.', opciones: ['r', 'rr'], opcionCorrecta: 'r', palabraCompleta: 'garantizó', explicacionRegla: 'Garantizar con R simple suave.' },
    { fraseConHueco: 'La bio___ecnología abre nuevos campos en medicina.', opciones: ['t', 'd'], opcionCorrecta: 't', palabraCompleta: 'biotecnología', explicacionRegla: 'Biotecnología proviene de técnica/tecnología con T.' },
    { fraseConHueco: 'El consenso demo___rático fortaleció la paz civil.', opciones: ['c', 'k'], opcionCorrecta: 'c', palabraCompleta: 'democrático', explicacionRegla: 'Democrático con C delante de r.' },
  ],
};

export const BANCO_HOMOFONAS_POR_CURSO: Record<string, CasoHomofona[]> = {
  '1º Primaria': [
    { contextoFrase: 'Cuando llego a clase digo «___» a mis compañeros.', pareja: ['hola', 'ola'], opcionCorrecta: 'hola', explicacion: '«Hola» con H es el saludo cordial; «ola» sin H es la onda del mar.' },
    { contextoFrase: 'Una gran ___ rompió suavemente en la orilla de la playa.', pareja: ['ola', 'hola'], opcionCorrecta: 'ola', explicacion: '«Ola» sin H es el movimiento del agua marina.' },
    { contextoFrase: 'El fontanero arregló el ___ de plástico del lavabo.', pareja: ['tubo', 'tuvo'], opcionCorrecta: 'tubo', explicacion: '«Tubo» con B es una pieza cilíndrica hueca; «tuvo» con V es del verbo tener.' },
    { contextoFrase: 'El gato Peluso ___ mucha suerte de tener un hogar.', pareja: ['tuvo', 'tubo'], opcionCorrecta: 'tuvo', explicacion: '«Tuvo» con V es la forma del verbo tener en pasado.' },
    { contextoFrase: 'La ___ pastaba tranquila en el prado verde.', pareja: ['vaca', 'baca'], opcionCorrecta: 'vaca', explicacion: '«Vaca» con V es el mamífero que da leche; «baca» con B es el portaequipajes del coche.' },
    { contextoFrase: 'Colocamos las maletas pesadas en la ___ del coche.', pareja: ['baca', 'vaca'], opcionCorrecta: 'baca', explicacion: '«Baca» con B es el soporte de equipaje sobre el coche.' },
    { contextoFrase: 'El jardín de flores es muy ___ y colorido.', pareja: ['bello', 'vello'], opcionCorrecta: 'bello', explicacion: '«Bello» con B significa hermoso; «vello» con V es el pelo fino corporal.' },
    { contextoFrase: 'El gatito tiene un suave ___ en las orejas.', pareja: ['vello', 'bello'], opcionCorrecta: 'vello', explicacion: '«Vello» con V es el pelito corto del cuerpo.' },
    { contextoFrase: 'Los domingos vamos a ___ la pelota en el parque.', pareja: ['botar', 'votar'], opcionCorrecta: 'botar', explicacion: '«Botar» con B es dar botes a una pelota o tirar un objeto.' },
    { contextoFrase: 'Los mayores van al colegio a ___ en las elecciones.', pareja: ['votar', 'botar'], opcionCorrecta: 'votar', explicacion: '«Votar» con V es emitir el voto democrático.' },
    { contextoFrase: 'Caminamos juntos ___ la fuente del parque.', pareja: ['hasta', 'asta'], opcionCorrecta: 'hasta', explicacion: '«Hasta» con H es la preposición que marca un límite de lugar.' },
    { contextoFrase: 'La bandera ondea en lo alto del ___ metálica.', pareja: ['asta', 'hasta'], opcionCorrecta: 'asta', explicacion: '«Asta» sin H es el palo o mástil donde se sujeta una bandera.' },
  ],
  '2º Primaria': [
    { contextoFrase: 'Yo siempre ___ los papeles sucios a la papelera.', pareja: ['echo', 'hecho'], opcionCorrecta: 'echo', explicacion: '«Echo» sin H es del verbo echar (tirar); «hecho» con H es del verbo hacer.' },
    { contextoFrase: 'El alumno ha ___ todos los ejercicios de lectura.', pareja: ['hecho', 'echo'], opcionCorrecta: 'hecho', explicacion: '«Hecho» con H es el participio del verbo hacer.' },
    { contextoFrase: 'El agua pasa por un ___ de cobre muy resistente.', pareja: ['tubo', 'tuvo'], opcionCorrecta: 'tubo', explicacion: '«Tubo» con B es el cilindro conductor hueco.' },
    { contextoFrase: 'El maestro ___ paciencia y nos explicó la regla.', pareja: ['tuvo', 'tubo'], opcionCorrecta: 'tuvo', explicacion: '«Tuvo» con V es del verbo tener.' },
    { contextoFrase: '¡Qué paisaje tan ___ se ve desde la cumbre!', pareja: ['bello', 'vello'], opcionCorrecta: 'bello', explicacion: '«Bello» con B es sinónimo de hermoso.' },
    { contextoFrase: 'Acarició el suave ___ del lomo del conejito.', pareja: ['vello', 'bello'], opcionCorrecta: 'vello', explicacion: '«Vello» con V es el pelo suave animal.' },
    { contextoFrase: 'Subimos las bicicletas a la ___ del vehículo.', pareja: ['baca', 'vaca'], opcionCorrecta: 'baca', explicacion: '«Baca» con B es el soporte portaequipaje.' },
    { contextoFrase: 'La ___ muge alegremente en el cercado.', pareja: ['vaca', 'baca'], opcionCorrecta: 'vaca', explicacion: '«Vaca» con V es el animal rumiante lechero.' },
    { contextoFrase: 'Vamos ___ si encontramos la solución del enigma.', pareja: ['a ver', 'haber'], opcionCorrecta: 'a ver', explicacion: '«A ver» (separado) expresa curiosidad o comprobación ocular.' },
    { contextoFrase: 'Tiene que ___ una salida en este laberinto.', pareja: ['haber', 'a ver'], opcionCorrecta: 'haber', explicacion: '«Haber» con H y B es el verbo auxiliar impersonal de existencia.' },
    { contextoFrase: 'El explorador caminó ___ llegar a la orilla del lago.', pareja: ['hasta', 'asta'], opcionCorrecta: 'hasta', explicacion: '«Hasta» con H indica término de recorrido.' },
    { contextoFrase: 'El ciervo perdió un ___ en la batalla del bosque.', pareja: ['asta', 'hasta'], opcionCorrecta: 'asta', explicacion: '«Asta» sin H es el cuerno del animal.' },
  ],
  '3º Primaria': [
    { contextoFrase: 'Voy ___ si terminaron de imprimir los mapas.', pareja: ['a ver', 'haber'], opcionCorrecta: 'a ver', explicacion: '«A ver» (dos palabras) equivale a mirar o inspeccionar.' },
    { contextoFrase: 'Debe ___ más de cien barcos en el puerto.', pareja: ['haber', 'a ver'], opcionCorrecta: 'haber', explicacion: '«Haber» como infinitivo impersonal de existencia.' },
    { contextoFrase: 'El náufrago se ___ en la playa tras la tormenta.', pareja: ['halló', 'alló'], opcionCorrecta: 'halló', explicacion: '«Halló» con H es del verbo hallar (encontrar).' },
    { contextoFrase: 'El niño se ___ al ver que todos le escuchaban.', pareja: ['calló', 'cayó'], opcionCorrecta: 'calló', explicacion: '«Calló» con LL es del verbo callar (guardar silencio).' },
    { contextoFrase: 'La manzana madura se ___ del árbol al suelo.', pareja: ['cayó', 'calló'], opcionCorrecta: 'cayó', explicacion: '«Cayó» con Y es del verbo caer.' },
    { contextoFrase: 'Espero que ___ a la fiesta de fin de curso.', pareja: ['vengas', 'bengas'], opcionCorrecta: 'vengas', explicacion: '«Vengas» con V es del verbo venir.' },
    { contextoFrase: 'El jardinero podó la ___ de madera del huerto.', pareja: ['valla', 'vaya'], opcionCorrecta: 'valla', explicacion: '«Valla» con LL es una cerca o cerramiento protector.' },
    { contextoFrase: 'Espero que te ___ muy bien en las pruebas.', pareja: ['vaya', 'valla'], opcionCorrecta: 'vaya', explicacion: '«Vaya» con Y es forma del verbo ir.' },
    { contextoFrase: 'La ___ silvestre es un fruto rojo comestible.', pareja: ['baya', 'valla'], opcionCorrecta: 'baya', explicacion: '«Baya» con B e Y es un tipo de fruto carnoso.' },
    { contextoFrase: 'La planta absorbe la ___ bruta por sus raíces.', pareja: ['savia', 'sabia'], opcionCorrecta: 'savia', explicacion: '«Savia» con V es el líquido nutricio vegetal.' },
    { contextoFrase: 'La lechuza es un animal de mirada ___ y tranquila.', pareja: ['sabia', 'savia'], opcionCorrecta: 'sabia', explicacion: '«Sabia» con B significa que posee sabiduría y prudencia.' },
    { contextoFrase: 'El cocinero va a ___ las verduras al vapor.', pareja: ['cocer', 'coser'], opcionCorrecta: 'cocer', explicacion: '«Cocer» con C es cocinar alimentos; «coser» con S es unir telas con hilo.' },
  ],
  '4º Primaria': [
    { contextoFrase: 'La abuela va a ___ el dobladillo del pantalón con hilo.', pareja: ['coser', 'cocer'], opcionCorrecta: 'coser', explicacion: '«Coser» con S es unir con aguja e hilo.' },
    { contextoFrase: 'Puso el puchero a ___ a fuego lento durante dos horas.', pareja: ['cocer', 'coser'], opcionCorrecta: 'cocer', explicacion: '«Cocer» con C significa someter a ebullición.' },
    { contextoFrase: 'El sabio no quiso ___ el secreto arqueológico.', pareja: ['revelar', 'rebelar'], opcionCorrecta: 'revelar', explicacion: '«Revelar» con V es descubrir o manifestar lo oculto.' },
    { contextoFrase: 'El pueblo se quiso ___ pacíficamente contra la injusticia.', pareja: ['rebelar', 'revelar'], opcionCorrecta: 'rebelar', explicacion: '«Rebelar» con B es oponer resistencia o alzarse.' },
    { contextoFrase: 'La música emitida por el altavoz tiene una ___ sonora amplia.', pareja: ['onda', 'honda'], opcionCorrecta: 'onda', explicacion: '«Onda» sin H es la vibración que se propaga; «honda» con H significa profunda.' },
    { contextoFrase: 'El buzo descendió a una sima muy ___ del océano.', pareja: ['honda', 'onda'], opcionCorrecta: 'honda', explicacion: '«Honda» con H es el femenino de hondo (profundo).' },
    { contextoFrase: 'El noble heredó el título de ___ de Montalván.', pareja: ['barón', 'varón'], opcionCorrecta: 'barón', explicacion: '«Barón» con B es un título nobiliario; «varón» con V designa al ser humano masculino.' },
    { contextoFrase: 'El recién nacido es un ___ fuerte y saludable.', pareja: ['varón', 'barón'], opcionCorrecta: 'varón', explicacion: '«Varón» con V se refiere a un niño o persona de sexo masculino.' },
    { contextoFrase: 'Vamos al museo ___ la nueva exposición de dinosaurios.', pareja: ['a ver', 'haber'], opcionCorrecta: 'a ver', explicacion: '«A ver» separado: acudir a contemplar con la vista.' },
    { contextoFrase: 'Tiene que ___ una explicación científica comprobada.', pareja: ['haber', 'a ver'], opcionCorrecta: 'haber', explicacion: '«Haber» infinitivo que indica necesidad de existencia.' },
    { contextoFrase: 'El pintor va a ___ su firma en la esquina del lienzo.', pareja: ['grabar', 'gravar'], opcionCorrecta: 'grabar', explicacion: '«Grabar» con B es esculpir, registrar o filmar.' },
    { contextoFrase: 'El parlamento decidió no ___ con más impuestos los libros.', pareja: ['gravar', 'grabar'], opcionCorrecta: 'gravar', explicacion: '«Gravar» con V significa imponer una tasa o tributo.' },
  ],
  '5º Primaria': [
    { contextoFrase: 'El escultor terminó de ___ la placa conmemorativa en bronce.', pareja: ['grabar', 'gravar'], opcionCorrecta: 'grabar', explicacion: '«Grabar» con B es labrar un relieve sobre una superficie.' },
    { contextoFrase: 'El ayuntamiento acordó no ___ la energía fotovoltaica.', pareja: ['gravar', 'grabar'], opcionCorrecta: 'gravar', explicacion: '«Gravar» con V se refiere a imponer cargas fiscales.' },
    { contextoFrase: 'El fotógrafo va a ___ los negativos en el cuarto oscuro.', pareja: ['revelar', 'rebelar'], opcionCorrecta: 'revelar', explicacion: '«Revelar» con V es hacer visible la imagen fotográfica.' },
    { contextoFrase: 'La tripulación se negó a ___ contra las órdenes del capitán.', pareja: ['rebelar', 'revelar'], opcionCorrecta: 'rebelar', explicacion: '«Rebelar» con B significa sublevarse.' },
    { contextoFrase: 'El árbol transporta la ___ elaborada hacia los frutos.', pareja: ['savia', 'sabia'], opcionCorrecta: 'savia', explicacion: '«Savia» con V es el fluido que nutre a los vegetales.' },
    { contextoFrase: 'Fue una decisión muy ___ y equilibrada por parte del juez.', pareja: ['sabia', 'savia'], opcionCorrecta: 'sabia', explicacion: '«Sabia» con B alude a cordura y buen juicio.' },
    { contextoFrase: 'El perro saltó la ___ sin tocar las maderas.', pareja: ['valla', 'vaya'], opcionCorrecta: 'valla', explicacion: '«Valla» con LL es una cerca de recinto.' },
    { contextoFrase: 'Dudo que el tren ___ a llegar a la estación con retraso.', pareja: ['vaya', 'valla'], opcionCorrecta: 'vaya', explicacion: '«Vaya» con Y es del verbo ir en subjuntivo.' },
    { contextoFrase: 'La recolectora recogió una ___ morada del arbusto.', pareja: ['baya', 'valla'], opcionCorrecta: 'baya', explicacion: '«Baya» con B e Y es un fruto silvestre.' },
    { contextoFrase: 'El conferenciante se ___ en seco al escuchar el murmullo.', pareja: ['calló', 'cayó'], opcionCorrecta: 'calló', explicacion: '«Calló» con LL es guardar silencio.' },
    { contextoFrase: 'El meteorito se ___ sobre un campo deshabitado.', pareja: ['cayó', 'calló'], opcionCorrecta: 'cayó', explicacion: '«Cayó» con Y es precipitarse al suelo.' },
    { contextoFrase: 'El nadador sintió un dolor sordo en la ___ derecha.', pareja: ['sien', 'cien'], opcionCorrecta: 'sien', explicacion: '«Sien» con S es cada una de las dos partes laterales de la frente.' },
  ],
  '6º Primaria': [
    { contextoFrase: 'Se llevó la mano a la ___ mientras reflexionaba la respuesta.', pareja: ['sien', 'cien'], opcionCorrecta: 'sien', explicacion: '«Sien» con S es la parte lateral de la cabeza entre ojo y oreja.' },
    { contextoFrase: 'El atleta completó los ___ metros lisos en tiempo récord.', pareja: ['cien', 'sien'], opcionCorrecta: 'cien', explicacion: '«Cien» con C es el número cardinal 100.' },
    { contextoFrase: 'El satélite emitió una ___ electromagnética de alta frecuencia.', pareja: ['onda', 'honda'], opcionCorrecta: 'onda', explicacion: '«Onda» sin H es la perturbación que viaja por el espacio.' },
    { contextoFrase: 'La cueva submarina tiene una sima muy ___ y oscura.', pareja: ['honda', 'onda'], opcionCorrecta: 'honda', explicacion: '«Honda» con H equivale a de gran profundidad.' },
    { contextoFrase: 'El presidente no quiso ___ los datos reservados de la cumbre.', pareja: ['revelar', 'rebelar'], opcionCorrecta: 'revelar', explicacion: '«Revelar» con V es hacer público lo confidencial.' },
    { contextoFrase: 'La constitución ampara el derecho a no ___ contra el orden legítimo.', pareja: ['rebelar', 'revelar'], opcionCorrecta: 'rebelar', explicacion: '«Rebelar» con B significa insurrección.' },
    { contextoFrase: 'La expedición botánica estudió la composición de la ___.', pareja: ['savia', 'sabia'], opcionCorrecta: 'savia', explicacion: '«Savia» con V es el fluido vital de las plantas.' },
    { contextoFrase: 'La asamblea tomó una ___ resolución por unanimidad.', pareja: ['sabia', 'savia'], opcionCorrecta: 'sabia', explicacion: '«Sabia» con B expresa prudencia y sabiduría.' },
    { contextoFrase: 'El estado decidió no ___ con impuestos la investigación.', pareja: ['gravar', 'grabar'], opcionCorrecta: 'gravar', explicacion: '«Gravar» con V es fijar gravamen o tributo.' },
    { contextoFrase: 'El canal va a ___ el debate de investidura en directo.', pareja: ['grabar', 'gravar'], opcionCorrecta: 'grabar', explicacion: '«Grabar» con B es capturar sonido e imágenes.' },
    { contextoFrase: 'La policía judicial procedió ___ las pruebas periciales.', pareja: ['a ver', 'haber'], opcionCorrecta: 'a ver', explicacion: '«A ver» separado indica comprobación ocular.' },
    { contextoFrase: 'Debe ___ garantías jurídicas en todo proceso penal.', pareja: ['haber', 'a ver'], opcionCorrecta: 'haber', explicacion: '«Haber» como infinitivo de existencia legal.' },
  ],
};

// =========================================================================
// FUNCIONES DE ENRIQUECIMIENTO (Garantía de al menos 10 ejercicios)
// =========================================================================

/**
 * Enriquece la lista de sílabas para garantizar SIEMPRE al menos 10 palabras
 */
export function obtenerSilabasEnriquecidas(
  base: SilabaPalabra[] | undefined,
  curso: string
): SilabaPalabra[] {
  let listaBase = base ? [...base] : [];
  if (listaBase.length < 10) {
    const banco = BANCO_SILABAS_POR_CURSO[curso] || BANCO_SILABAS_POR_CURSO['2º Primaria'];
    const palabrasExistentes = new Set(listaBase.map((p) => p.palabraCompleta.toUpperCase()));

    for (const item of banco) {
      if (!palabrasExistentes.has(item.palabraCompleta.toUpperCase())) {
        listaBase.push(item);
        palabrasExistentes.add(item.palabraCompleta.toUpperCase());
        if (listaBase.length >= 10) break;
      }
    }
  }

  // Garantizar que TODAS las palabras tengan sílabas perfectamente válidas que sumen exactamente la palabraCompleta
  return listaBase.map(item => {
    const limpia = item.palabraCompleta.replace(/[\s-]/g, '').toUpperCase();
    const silabasStr = item.silabas.join('').replace(/[\s-]/g, '').toUpperCase();
    if (silabasStr !== limpia || item.silabas.length === 0) {
      // Auto-dividir en sílabas de 2 o 3 letras si hay discrepancia
      const silabasAutogeneradas: string[] = [];
      let i = 0;
      while (i < limpia.length) {
        const len = (limpia.length - i === 3 || limpia.length - i === 2) ? (limpia.length - i) : 2;
        silabasAutogeneradas.push(limpia.substring(i, i + len));
        i += len;
      }
      return {
        ...item,
        silabas: silabasAutogeneradas
      };
    }
    return item;
  });
}

/**
 * Enriquece las parejas semánticas para garantizar SIEMPRE al menos 10 parejas
 */
export function obtenerParejasSemanticasEnriquecidas(
  base: ParejaSemantica[] | undefined,
  curso: string
): ParejaSemantica[] {
  const listaBase = base ? [...base] : [];
  if (listaBase.length >= 10) return listaBase;

  const banco = BANCO_SEMANTICA_POR_CURSO[curso] || BANCO_SEMANTICA_POR_CURSO['2º Primaria'];
  const palabrasExistentes = new Set(listaBase.map((p) => p.palabra.toUpperCase()));

  for (const item of banco) {
    if (!palabrasExistentes.has(item.palabra.toUpperCase())) {
      listaBase.push(item);
      palabrasExistentes.add(item.palabra.toUpperCase());
      if (listaBase.length >= 10) break;
    }
  }

  return listaBase;
}

/**
 * Enriquece las palabras al revés para garantizar SIEMPRE al menos 10 ejercicios
 */
export function obtenerInvertidasEnriquecidas(
  base: PalabraInvertida[] | undefined,
  curso: string
): PalabraInvertida[] {
  const listaBase = base ? [...base] : [];
  if (listaBase.length >= 10) return listaBase;

  const banco = BANCO_INVERTIDAS_POR_CURSO[curso] || BANCO_INVERTIDAS_POR_CURSO['2º Primaria'];
  const palabrasExistentes = new Set(listaBase.map((p) => p.correcta.toUpperCase()));

  for (const item of banco) {
    if (!palabrasExistentes.has(item.correcta.toUpperCase())) {
      listaBase.push(item);
      palabrasExistentes.add(item.correcta.toUpperCase());
      if (listaBase.length >= 10) break;
    }
  }

  return listaBase;
}

/**
 * Enriquece los ejercicios de huecos ortográficos para garantizar SIEMPRE al menos 10 ejercicios
 */
export function obtenerHuecosOrtografiaEnriquecidos(
  base: EjercicioHuecoOrtografia[] | undefined,
  curso: string,
  _tituloRegla?: string
): EjercicioHuecoOrtografia[] {
  const listaBase = base ? [...base] : [];
  if (listaBase.length >= 10) return listaBase;

  const banco = BANCO_HUECOS_POR_CURSO[curso] || BANCO_HUECOS_POR_CURSO['2º Primaria'];
  const frasesExistentes = new Set(listaBase.map((e) => e.palabraCompleta.toUpperCase()));

  for (const item of banco) {
    if (!frasesExistentes.has(item.palabraCompleta.toUpperCase())) {
      listaBase.push(item);
      frasesExistentes.add(item.palabraCompleta.toUpperCase());
      if (listaBase.length >= 10) break;
    }
  }

  return listaBase;
}

/**
 * Enriquece los casos de homófonas para garantizar SIEMPRE al menos 10 ejercicios
 */
export interface HomofonaEvaluacion {
  contextoFrase: string;
  pareja: [string, string];
  opcionCorrecta: string;
  significadoCorrecta: string;
  explicacion?: string;
}

export function obtenerHomofonasEnriquecidas(
  base: { contextoFrase: string; pareja: [string, string]; opcionCorrecta: string; significadoCorrecta?: string; explicacion?: string }[] | undefined,
  curso: string
): HomofonaEvaluacion[] {
  const listaBase: HomofonaEvaluacion[] = base
    ? base.map((b) => ({
        contextoFrase: b.contextoFrase,
        pareja: b.pareja,
        opcionCorrecta: b.opcionCorrecta,
        significadoCorrecta: b.significadoCorrecta || b.explicacion || 'Revisa la regla ortográfica de la palabra.',
        explicacion: b.explicacion || b.significadoCorrecta,
      }))
    : [];

  if (listaBase.length >= 10) return listaBase;

  const banco = BANCO_HOMOFONAS_POR_CURSO[curso] || BANCO_HOMOFONAS_POR_CURSO['2º Primaria'];
  const frasesExistentes = new Set(listaBase.map((c) => c.contextoFrase));

  for (const item of banco) {
    if (!frasesExistentes.has(item.contextoFrase)) {
      listaBase.push({
        contextoFrase: item.contextoFrase,
        pareja: item.pareja,
        opcionCorrecta: item.opcionCorrecta,
        significadoCorrecta: item.significadoCorrecta || item.explicacion || 'Revisa la regla ortográfica de la palabra.',
        explicacion: item.explicacion || item.significadoCorrecta,
      });
      frasesExistentes.add(item.contextoFrase);
      if (listaBase.length >= 10) break;
    }
  }

  return listaBase;
}

const STOPWORDS_SOPA = new Set([
  'PARA', 'COMO', 'PERO', 'ENTRE', 'SOBRE', 'DESDE', 'HASTA', 'DONDE', 'CUANDO',
  'PORQUE', 'AUNQUE', 'SEGUN', 'HACIA', 'ANTE', 'BAJO', 'TRAS', 'MEDIANTE',
  'DURANTE', 'CONTRA', 'CADA', 'ESTE', 'ESTA', 'ESTOS', 'ESTAS', 'ESTO', 'ESOS',
  'ESAS', 'AQUEL', 'AQUELLA', 'AQUELLOS', 'AQUELLAS', 'ELLO', 'ELLOS', 'ELLAS',
  'NOSOTROS', 'NOSOTRAS', 'VOSOTROS', 'VOSOTRAS', 'QUIEN', 'QUIENES', 'CUAL',
  'CUALES', 'CUYO', 'CUYA', 'UNOS', 'UNAS', 'ALGUN', 'ALGUNO', 'ALGUNA',
  'ALGUNOS', 'ALGUNAS', 'NINGUN', 'NINGUNO', 'NINGUNA', 'TODO', 'TODA', 'TODOS',
  'TODAS', 'OTRO', 'OTRA', 'OTROS', 'OTRAS', 'MISMO', 'MISMA', 'MISMOS', 'MISMAS',
  'MUCHO', 'MUCHA', 'MUCHOS', 'MUCHAS', 'POCO', 'POCA', 'POCOS', 'POCAS', 'TANTO',
  'TANTA', 'TANTOS', 'TANTAS', 'VARIOS', 'VARIAS', 'DEMAS', 'HABIA', 'HABIAN',
  'TENIA', 'TENIAN', 'ERAN', 'FUERON', 'ESTAN', 'ESTABA', 'ESTABAN', 'ESTUVO',
  'PUEDE', 'PUEDEN', 'PODIA', 'PODIAN', 'TIENE', 'TIENEN', 'HACE', 'HACEN',
  'HACIA', 'HIZO', 'DIJO', 'DECIA', 'DEBEN', 'DEBIAN', 'SIENDO', 'SIDO', 'SERA',
  'SERAN', 'SOLO', 'NUNCA', 'SIEMPRE', 'LUEGO', 'ANTES', 'AHORA', 'DESPUES',
  'TAMBIEN', 'TAMPOCO', 'MENOS', 'BIEN', 'CASI', 'AQUI', 'ALLI', 'ALLA', 'CERCA',
  'LEJOS', 'JUNTO', 'DENTRO', 'FUERA', 'ENCIMA', 'DEBAJO', 'PRONTO', 'TARDE',
  'PRIMERO', 'PRIMERA', 'SEGUNDO', 'SEGUNDA', 'TERCERO', 'TERCERA', 'NUEVO',
  'NUEVA', 'NUEVOS', 'NUEVAS', 'GRAN', 'GRANDE', 'GRANDES', 'MEJOR', 'PEOR',
  'BUENO', 'BUENA', 'BUENOS', 'BUENAS', 'MALO', 'MALA', 'MALOS', 'MALAS',
  'VECES', 'MANERA', 'FORMA', 'PARTE', 'LUGAR', 'COSA', 'COSAS', 'TEXTO',
  'DATO', 'DATOS', 'PASO', 'PASOS', 'NIVEL', 'MISION', 'FICHA', 'RETO',
  'PREGUNTA', 'PRIMARIA', 'EJEMPLO', 'CUANDO', 'DONDE', 'MENCIONA', 'SEGUN',
  'TIEMPO', 'TRES', 'CUATRO', 'CINCO', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ',
  'ESTA', 'ESTAR', 'TENER', 'HACER', 'DECIR', 'VERDAD', 'LLEVA', 'LLEVAN',
  'VAMOS', 'TIENES', 'ERES', 'SOMOS', 'SON', 'PUES', 'SINO', 'SOLO', 'MIRA',
]);

const BANCO_VARIADO_SOPA = [
  'AVENTURA', 'MISTERIO', 'BOSQUE', 'OCEANO', 'GALAXIA', 'PLANETA', 'ENERGIA', 'HISTORIA', 'CIENCIA', 'FAMILIA',
  'AMISTAD', 'ESCUELA', 'LECTURA', 'POESIA', 'FLORA', 'FAUNA', 'UNIVERSO', 'VOLCAN', 'MONTAÑA', 'CASTILLO',
  'BRUJULA', 'TESORO', 'PIRATA', 'FUTURO', 'INVENTO', 'MUSICA', 'PINTURA', 'DEPORTE', 'PLANTA', 'ANIMAL',
  'PIEDRA', 'METAL', 'VIENTO', 'LLUVIA', 'ESTRELLA', 'COMETA', 'FOSIL', 'CULTURA', 'SABER', 'LENGUA',
  'PALABRA', 'ACERTIJO', 'LABERINTO', 'MAGIA', 'LEYENDA', 'SUEÑO', 'VIAJE', 'LUNA', 'TIERRA', 'FUEGO',
  'HIELO', 'NIEVE', 'ARENA', 'FLOR', 'FRUTA', 'ARBOL', 'HOJA', 'RAIZ', 'SEMILLA', 'NUBE',
  'RAYO', 'TRUENO', 'SOMBRA', 'COLOR', 'FUTBOL', 'PINTAR', 'ESCRIBIR', 'DIBUJO', 'CIELO', 'ESTUDIO',
  'CLASE', 'MAESTRO', 'ALUMNO', 'COHETE', 'TIBURON', 'DELFIN', 'DIAMANTE', 'DRAGON', 'FANTASMA', 'CABALLERO',
];

function limpiarPalabraSopa(txt: string): string {
  return txt
    .toUpperCase()
    .replace(/Ñ/g, '\uE001')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\uE001/g, 'Ñ')
    .replace(/[^A-ZÑ]/g, '');
}

function extraerTokensSopa(txt: string | undefined, minLen: number, maxLen: number): string[] {
  if (!txt) return [];
  const normalizado = txt
    .toUpperCase()
    .replace(/Ñ/g, '\uE001')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\uE001/g, 'Ñ')
    .replace(/[^A-ZÑ\s]/g, ' ');
  const vistos = new Set<string>();
  const resultado: string[] = [];
  for (const token of normalizado.split(/\s+/)) {
    if (
      token.length >= minLen &&
      token.length <= maxLen &&
      !STOPWORDS_SOPA.has(token) &&
      !vistos.has(token)
    ) {
      vistos.add(token);
      resultado.push(token);
    }
  }
  return resultado;
}

function crearPrngSemilla(semillaTexto: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < semillaTexto.length; i++) {
    hash ^= semillaTexto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function construirMatrizSopa(
  candidatas: string[],
  targetCount: number,
  filasIniciales: number,
  columnasIniciales: number,
  rand: () => number
): { filas: number; columnas: number; palabrasOcultas: string[]; matriz: string[][] } {
  const intentarConstruir = (filas: number, columnas: number) => {
    const matriz: string[][] = Array.from({ length: filas }, () =>
      Array.from({ length: columnas }, () => '')
    );
    const colocadas: string[] = [];
    const usadas = new Set<string>();

    for (const raw of candidatas) {
      if (colocadas.length >= targetCount) break;
      const word = limpiarPalabraSopa(raw);
      if (word.length < 3 || usadas.has(word)) continue;
      if (word.length > filas && word.length > columnas) continue;

      const posibles: { dir: 'H' | 'V'; r: number; c: number; cruces: number }[] = [];

      if (word.length <= columnas) {
        for (let r = 0; r < filas; r++) {
          for (let c = 0; c <= columnas - word.length; c++) {
            let cabe = true;
            let cruces = 0;
            for (let i = 0; i < word.length; i++) {
              const actual = matriz[r][c + i];
              if (actual !== '' && actual !== word[i]) {
                cabe = false;
                break;
              }
              if (actual === word[i]) cruces++;
            }
            if (cabe) posibles.push({ dir: 'H', r, c, cruces });
          }
        }
      }

      if (word.length <= filas) {
        for (let r = 0; r <= filas - word.length; r++) {
          for (let c = 0; c < columnas; c++) {
            let cabe = true;
            let cruces = 0;
            for (let i = 0; i < word.length; i++) {
              const actual = matriz[r + i][c];
              if (actual !== '' && actual !== word[i]) {
                cabe = false;
                break;
              }
              if (actual === word[i]) cruces++;
            }
            if (cabe) posibles.push({ dir: 'V', r, c, cruces });
          }
        }
      }

      if (posibles.length === 0) continue;

      // Mezclar posibles posiciones determinísticamente y alternar H/V para equilibrar la sopa
      const dirPreferida: 'H' | 'V' = colocadas.length % 2 === 0 ? 'H' : 'V';
      const candidatasDir = posibles.filter((p) => p.dir === dirPreferida);
      const pool = candidatasDir.length > 0 ? candidatasDir : posibles;
      const conCruces = pool.filter((p) => p.cruces > 0);
      const seleccionPool = conCruces.length > 0 && rand() < 0.45 ? conCruces : pool;
      const elegida = seleccionPool[Math.floor(rand() * seleccionPool.length)];

      for (let i = 0; i < word.length; i++) {
        if (elegida.dir === 'H') {
          matriz[elegida.r][elegida.c + i] = word[i];
        } else {
          matriz[elegida.r + i][elegida.c] = word[i];
        }
      }
      colocadas.push(word);
      usadas.add(word);
    }

    return { filas, columnas, palabrasOcultas: colocadas, matriz };
  };

  let resultado = intentarConstruir(filasIniciales, columnasIniciales);
  if (resultado.palabrasOcultas.length < Math.min(targetCount, candidatas.length)) {
    resultado = intentarConstruir(filasIniciales + 1, columnasIniciales + 1);
  }

  const letras = 'ABCDEFGHILMNOPRSTUVZ';
  for (let r = 0; r < resultado.filas; r++) {
    for (let c = 0; c < resultado.columnas; c++) {
      if (!resultado.matriz[r][c]) {
        resultado.matriz[r][c] = letras[Math.floor(rand() * letras.length)];
      }
    }
  }

  return resultado;
}

export interface ParamsSopaPasatiempoMision {
  id?: string;
  numero?: number;
  curso: string;
  titulo: string;
  textoCompleto?: string;
  infografiaData?: { titulo?: string; contenido?: string; datoDestacado?: string }[];
  palabrasSemantica?: string[];
  palabrasInvertidas?: string[];
  palabrasSilabas?: string[];
  palabrasSopa?: string[];
  filas?: number;
  columnas?: number;
  maxPalabras?: number;
}

/**
 * Genera una Sopa de Letras compacta (por defecto 8x8 con 6 palabras)
 * exclusiva para cada misión a partir de su título, relato e infografía.
 */
export function generarSopaPasatiempoMision(
  params: ParamsSopaPasatiempoMision
): SopaLetrasConfigMin {
  const filas = params.filas ?? 8;
  const columnas = params.columnas ?? 8;
  const maxPalabras = params.maxPalabras ?? 6;
  const maxWordLen = Math.max(filas, columnas);

  const rand = crearPrngSemilla(
    `pasatiempo|${params.id || ''}|${params.numero || 0}|${params.curso}|${params.titulo}`
  );

  const cuerpoInfografia = (params.infografiaData || [])
    .map((item) => [item.titulo, item.contenido, item.datoDestacado].filter(Boolean).join(' '))
    .join(' ');

  const candidatasSet = new Set<string>();
  const agregar = (lista: string[]) => {
    for (const w of lista) {
      if (w.length >= 4 && w.length <= maxWordLen) {
        candidatasSet.add(w);
      }
    }
  };

  // 1. Prioridad máxima: palabras del propio título y vocabulario propio de la misión
  agregar(extraerTokensSopa(params.titulo, 4, maxWordLen));
  (params.palabrasSemantica || []).forEach((w) => agregar(extraerTokensSopa(w, 4, maxWordLen)));
  (params.palabrasInvertidas || []).forEach((w) => agregar(extraerTokensSopa(w, 4, maxWordLen)));
  (params.palabrasSilabas || []).forEach((w) => agregar(extraerTokensSopa(w, 4, maxWordLen)));

  // 2. Palabras clave del texto o infografía (primero 5-8 letras por riqueza léxica, luego 4 letras)
  const textoFuente = `${params.textoCompleto || ''} ${cuerpoInfografia}`;
  agregar(extraerTokensSopa(textoFuente, 5, maxWordLen));
  agregar(extraerTokensSopa(textoFuente, 4, 4));
  (params.palabrasSopa || []).forEach((w) => agregar(extraerTokensSopa(w, 4, maxWordLen)));

  // 3. Respaldo único sembrado por misión si el texto fuera muy corto
  const bancoMezclado = [...BANCO_VARIADO_SOPA].sort(() => rand() - 0.5);
  agregar(bancoMezclado.map(limpiarPalabraSopa));

  const grid = construirMatrizSopa(Array.from(candidatasSet), maxPalabras, filas, columnas, rand);

  return {
    filas: grid.filas,
    columnas: grid.columnas,
    tematica: params.titulo,
    palabrasOcultas: grid.palabrasOcultas,
    matriz: grid.matriz,
  };
}

/**
 * Generador robusto de Sopa de Letras con al menos 10 palabras ocultas
 */
export function obtenerSopaLetrasEnriquecida(
  baseConfig: SopaLetrasConfigMin | undefined,
  curso: string,
  tituloTexto?: string,
  textoCompleto?: string,
  excluirPalabras?: string[]
): SopaLetrasConfigMin | undefined {
  if (!baseConfig) return undefined;

  const excluidas = new Set((excluirPalabras || []).map(limpiarPalabraSopa));
  const rand = crearPrngSemilla(
    `sopa10|${tituloTexto || 'sopa'}|${curso || ''}|${baseConfig.tematica || ''}`
  );

  const candidatasSet = new Set<string>();
  const agregar = (lista: string[], respetarExclusion = true) => {
    for (const w of lista) {
      if (w.length >= 4 && w.length <= 9 && (!respetarExclusion || !excluidas.has(w))) {
        candidatasSet.add(w);
      }
    }
  };

  // 1. Mantener primero las palabras definidas expresamente para la sopa de la actividad
  if (baseConfig.palabrasOcultas) {
    baseConfig.palabrasOcultas.forEach((p) => agregar(extraerTokensSopa(p, 3, 9), false));
  }

  // 2. Completar con vocabulario del relato distinto al pasatiempo de portada cuando sea posible
  agregar(extraerTokensSopa(tituloTexto, 4, 9));
  agregar(extraerTokensSopa(baseConfig.tematica, 4, 9));
  agregar(extraerTokensSopa(textoCompleto, 5, 9));
  agregar(extraerTokensSopa(textoCompleto, 4, 4));

  // 3. Banco variado mezclado con semilla única por lección
  const bancoMezclado = [...BANCO_VARIADO_SOPA].sort(() => rand() - 0.5);
  agregar(bancoMezclado.map(limpiarPalabraSopa));

  // 4. Por si aún faltaran candidatos tras excluir
  agregar(extraerTokensSopa(textoCompleto, 4, 9), false);

  const grid = construirMatrizSopa(Array.from(candidatasSet), 10, 10, 10, rand);

  return {
    ...baseConfig,
    filas: grid.filas,
    columnas: grid.columnas,
    tematica: tituloTexto || baseConfig.tematica || 'Palabras clave de la lectura',
    palabrasOcultas: grid.palabrasOcultas,
    matriz: grid.matriz,
  };
}

