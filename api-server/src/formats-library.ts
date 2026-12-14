/**
 * CI YouTube — Biblioteca oficial de formatos y criterios de inteligencia creativa
 * Fuente única y estructurada de conocimiento para el motor de recomendaciones de WPP Media Creative Services.
 *
 * Nota de arquitectura:
 * - Esta biblioteca complementa el análisis de video (ABCD) y GeoKeys sin modificar fórmulas,
 *   métricas ni procesos de evaluación existentes.
 * - Cada formato está organizado en las 13 dimensiones documentadas para evitar cruces de restricciones
 *   y facilitar la ampliación futura con nuevos formatos.
 */

import { CreativeFormatId } from './types';

export interface FormatKnowledgeEntry {
  id: CreativeFormatId;
  name: string;
  description: string;
  objectives: string[];
  technicalSpecs: string[];
  customizableElements: string[];
  dynamicElements: string[];
  compatibilities: string[];
  creativePossibilities: string[];
  restrictions: string[];
  legibilityCriteria: string[];
  usageRecommendations: string[];
  requirements: string[];
  dependencies?: string[];
  metrics: string[];
  validationNotes?: string[];
}

export const CREATIVE_FORMATS_LIBRARY: Record<CreativeFormatId, FormatKnowledgeEntry> = {
  branded_bar: {
    id: 'branded_bar',
    name: 'Branded Bar',
    description:
      'Elemento gráfico superpuesto al contenido del video que permite captar la atención sin interrumpir la reproducción. Puede ubicarse en la parte superior o inferior del video y utilizarse para destacar mensajes, promociones o elementos gráficos complementarios.',
    objectives: ['Brand Awareness', 'Intención de compra', 'Ad Recall'],
    technicalSpecs: [
      'Tamaño de referencia documentado: 1920 × 1080.',
      'Elemento gráfico superpuesto al video (parte superior o inferior).',
      'Respeta las áreas seguras de cada aplicación o plataforma.',
      'No debe obstruir el contenido principal.',
    ],
    customizableElements: [
      'Textos y mensajes.',
      'Colores y formas alineados con la identidad de marca.',
      'Logos y recursos gráficos.',
      'Fotografías e imágenes de producto.',
      'Elementos visuales relacionados con personajes, objetos o situaciones presentes en el video.',
    ],
    dynamicElements: [
      'Textos y mensajes dinámicos.',
      'Recursos gráficos/producto adaptables según contexto (sujeto a validación técnica de producción).',
    ],
    compatibilities: [
      'Compatible con logos, fotografías/imágenes de producto y referencias visuales del propio video.',
      'No sobrecargar con elementos complejos que requieran alto tiempo de lectura.',
    ],
    creativePossibilities: [
      'Destacar un mensaje breve o promoción contextualizada con la escena.',
      'Integrar una imagen del producto o recurso visual vinculado a personajes/objetos que aparecen en el video.',
      'Aprovechar la composición original para integrar la barra de manera natural con la paleta de marca.',
    ],
    restrictions: [
      'El espacio disponible es reducido.',
      'No competir visualmente con la acción principal del video.',
      'Evitar sobrecargar el elemento con demasiados textos, imágenes o recursos gráficos.',
    ],
    legibilityCriteria: [
      'Priorizar un único mensaje principal.',
      'Mantener alta legibilidad y contraste frente al video de fondo.',
      'Respetar jerarquía visual simple y áreas seguras.',
    ],
    usageRecommendations: [
      'Cuando exista una oportunidad de reforzar la presencia de marca, destacar una promoción o complementar el mensaje principal sin interrumpir la reproducción.',
      'Especificar siempre qué información o recurso visual conviene incorporar y por qué.',
    ],
    requirements: [
      'Video máster (referencia 1920 × 1080).',
      'Logos, paleta de colores, tipografías y assets de producto/marca según lo propuesto.',
    ],
    metrics: ['Ad Recall', 'Brand Awareness / Brand Lift', 'VTR', 'CTR (sujeto a disponibilidad)'],
    validationNotes: [
      'Las posibilidades de personalización dinámica o integración de elementos gráficos avanzados deben validarse según los requerimientos técnicos de producción de cada implementación.',
    ],
  },

  video_card: {
    id: 'video_card',
    name: 'Video Card',
    description:
      'Incorporación de un frame adicional de entre 3 y 5 segundos al inicio, durante o al cierre del video para presentar información complementaria. Puede incluir mapas, galerías, textos y otros recursos visuales, así como CTA o QR para orientar al usuario hacia una acción.',
    objectives: ['Brand Awareness', 'Intención de compra', 'Ad Recall'],
    technicalSpecs: [
      'Duración adicional de 3 a 5 segundos.',
      'Ubicación flexible: inicio, intermedio o cierre del video.',
      'Tamaño de referencia documentado: 1920 × 1080.',
    ],
    customizableElements: [
      'Textos y mensajes.',
      'Mapas y referencias geográficas.',
      'Galerías de productos.',
      'Fotografías e imágenes.',
      'Información contextual y términos y condiciones de promociones.',
      'CTA y QR Code.',
    ],
    dynamicElements: [
      'Mensajes contextuales o geográficos.',
      'Mapas, galerías de producto, promociones, CTA y QR.',
    ],
    compatibilities: [
      'El deck de Creative Services contempla expresamente la incorporación de CTA y QR dentro de Video Card.',
      'Evaluar la pertinencia de CTA o QR según el objetivo y las dependencias del análisis.',
    ],
    creativePossibilities: [
      'Apertura (inicio): presentar contexto o beneficio clave antes de la narrativa principal.',
      'Intermedio: profundizar en un atributo, galería de producto o referencia geográfica relevante.',
      'Cierre: consolidar mensaje final, términos de promoción, CTA contundente o QR hacia destino digital.',
    ],
    restrictions: [
      'La duración adicional es limitada (3 a 5 segundos).',
      'Evitar acumular demasiados elementos visuales en el mismo frame.',
      'Considerar siempre el impacto narrativo de la ubicación elegida (inicio, intermedio o cierre).',
    ],
    legibilityCriteria: [
      'La cantidad de información debe ser proporcional a los 3 a 5 segundos de exposición.',
      'Priorizar un mensaje principal y una acción principal.',
      'Garantizar lectura rápida y jerarquía clara durante toda la ventana de exposición.',
    ],
    usageRecommendations: [
      'Cuando el contenido necesite información complementaria que no está presente en el video original.',
      'Justificar siempre si conviene ubicarla al inicio, durante el desarrollo o al cierre según contenido y objetivo.',
    ],
    requirements: [
      'Video máster (referencia 1920 × 1080).',
      'Assets complementarios (imágenes/galería de producto, referencias geográficas, legales si aplica, manual de marca).',
      'Si incluye QR: URL de destino definida y confirmación de tracking/responsables.',
    ],
    metrics: ['Ad Recall', 'Brand Awareness', 'CTR / Intención de compra', 'Escaneos QR (solo si existe tracking configurado)'],
  },

  canvas: {
    id: 'canvas',
    name: 'Canvas',
    description:
      'Formato en el que el video original se reduce mientras aparece un marco gráfico de marca a su alrededor. Este espacio adicional permite incorporar mensajes, ofertas, elementos visuales, galerías y QR sin ocultar el contenido principal.',
    objectives: ['Brand Awareness', 'Intención de compra', 'Ad Recall'],
    technicalSpecs: [
      'El video original reduce su tamaño para generar un espacio gráfico adicional a su alrededor.',
      'Tamaño de referencia documentado: 1920 × 1080.',
    ],
    customizableElements: [
      'Colores y fondos de marca.',
      'Formas y composiciones gráficas.',
      'Textos y mensajes.',
      'Imágenes y fotografías de productos.',
      'Precios y promociones.',
      'Galerías visuales.',
      'QR Code y otros recursos gráficos que aprovechen el espacio perimetral.',
    ],
    dynamicElements: [
      'Mensajes contextuales o territoriales.',
      'Ofertas, precios, fotografías de productos, galerías visuales y QR Code.',
    ],
    compatibilities: [
      'El deck contempla expresamente la posibilidad de integrar QR en Canvas.',
      'Compatible con galerías visuales, fotografías de producto, precios/promociones e información geográfica.',
    ],
    creativePossibilities: [
      'Enmarcar el video con un marco gráfico de marca que amplíe la comunicación sin intervenir ni tapar la narrativa principal.',
      'Mostrar en el perímetro ofertas, precios, galerías de producto, referencias geográficas o un QR accionable.',
    ],
    restrictions: [
      'El contenido principal del video debe seguir siendo claramente visible.',
      'Evitar que el marco gráfico compita visualmente con la reproducción del video.',
      'Evitar convertir el espacio adicional en una acumulación desordenada de información.',
    ],
    legibilityCriteria: [
      'Distribuir los elementos de manera equilibrada en el perímetro.',
      'Mantener jerarquía visual clara entre video, marca, producto y mensaje.',
      'Asegurar contraste y lectura cómoda sin saturar la pantalla.',
    ],
    usageRecommendations: [
      'Cuando se identifique una oportunidad de ampliar la comunicación visual sin modificar ni ocultar el contenido principal.',
      'Especialmente relevante cuando la información complementaria requiere mayor espacio (promociones, productos, galerías o información geográfica).',
    ],
    requirements: [
      'Video máster (referencia 1920 × 1080).',
      'Identidad de marca (fondos, paleta, tipografías, logos) y assets de producto/galería/precios según propuesta.',
      'Si integra QR: URL de destino definida y confirmación de tracking/responsables.',
    ],
    metrics: ['Ad Recall', 'Brand Awareness', 'VTR', 'Intención de compra', 'Escaneos QR (solo si existe tracking configurado)'],
  },

  amplification: {
    id: 'amplification',
    name: 'Amplification',
    description:
      'Solución que aprovecha los recursos audiovisuales existentes para crear nuevas versiones y formatos destinados a alcanzar audiencias en diferentes dispositivos y momentos de consumo. Busca extender el impacto del contenido original, reducir costos de producción adicionales y maximizar el aprovechamiento de los assets existentes.',
    objectives: ['Brand Awareness', 'Ampliación del alcance del contenido publicitario'],
    technicalSpecs: [
      'Adaptación hacia diferentes proporciones y dispositivos (ejemplos documentados hacia formatos Social 9:16 y CTV).',
      'Video base optimizado para Social en formato vertical 9:16 cuando el destino sea Social.',
    ],
    customizableElements: [
      'Reutilización y reorganización de escenas del video original.',
      'Key Visual editable, tipografías, logos y recursos gráficos existentes del manual de marca.',
      'Reorganización de elementos visuales según la proporción del dispositivo de destino.',
    ],
    dynamicElements: [
      'Versiones adaptadas por dispositivo/proporción (Social vertical 9:16, CTV, etc.) reutilizando assets existentes.',
    ],
    compatibilities: [
      'Compatible con reutilización de escenas del máster y recursos de Key Visual/manual de marca para extender cobertura a Social y CTV.',
    ],
    creativePossibilities: [
      'Crear nuevas versiones a partir de materiales previamente producidos sin desarrollar una pieza desde cero.',
      'Reorganizar encuadres, textos y jerarquía visual para cada dispositivo (Social 9:16 vs. CTV) manteniendo la integridad del mensaje.',
    ],
    restrictions: [
      'No limitarse a recortar el video de forma mecánica: evaluar cómo reorganizar la composición para cada dispositivo.',
      'Respetar estrictamente la identidad visual de la marca y la integridad del mensaje publicitario.',
      'Utilizar preferentemente recursos ya existentes para optimizar costos y tiempos de producción.',
    ],
    legibilityCriteria: [
      'Adaptar tamaño de textos, logos y elementos gráficos a la proporción y distancia de visualización del dispositivo de destino (móvil vertical vs. TV).',
    ],
    usageRecommendations: [
      'Cuando el contenido tenga potencial claro para extenderse a otros dispositivos o plataformas (ej. Social 9:16 y CTV) y existan recursos que permitan generar nuevas versiones sin producir desde cero.',
      'Especificar siempre qué escenas/recursos conviene reutilizar y qué reorganizaciones visuales mejoran su desempeño en cada destino.',
    ],
    requirements: [
      'Video base (y/o video optimizado para Social en 9:16 si aplica).',
      'Key Visual editable.',
      'Tipografías, logos y manual de marca.',
    ],
    metrics: ['Alcance incremental', 'Brand Awareness', 'VTR por dispositivo/plataforma (sujeto a disponibilidad)'],
  },

  qr_code: {
    id: 'qr_code',
    name: 'QR Code',
    description:
      'Integración de un código QR dentro del video para conectar la pantalla con el dispositivo móvil del usuario y dirigirlo hacia una página de producto o una acción digital específica (landing page, página de producto, formulario de registro, servicio de mensajería u otra acción digital).',
    objectives: ['Brand Awareness', 'Intención de compra', 'Conversión'],
    technicalSpecs: [
      'Código QR integrado visualmente en el video.',
      'Conecta la experiencia de visualización (especialmente CTV/pantalla grande) con una acción en el dispositivo móvil.',
      'Puede utilizarse como recurso independiente o integrarse en formatos compatibles como Video Card y Canvas.',
    ],
    customizableElements: [
      'Ubicación y momento de aparición vinculados a un producto o beneficio presentado.',
      'Mensaje breve que explique qué encontrará el usuario al escanear.',
      'CTA complementario que refuerce la acción esperada.',
    ],
    dynamicElements: [
      'URL de destino y mensaje/CTA asociado a la oferta o producto en pantalla.',
    ],
    compatibilities: [
      'Puede operar como recurso independiente o integrarse dentro de Video Card y Canvas (expresamente contemplado en el deck).',
    ],
    creativePossibilities: [
      'Integrar el QR en momentos relevantes donde aparece el producto o beneficio clave.',
      'Acompañar el código con un micro-copy que aclare exactamente el beneficio de escanear y un CTA directo.',
    ],
    restrictions: [
      'Debe existir un destino digital definido para que el QR cumpla su función.',
      'No debe interferir con elementos importantes del contenido del video.',
      'No prometer resultados de medición si no existe un mecanismo de tracking confirmado.',
    ],
    legibilityCriteria: [
      'Tamaño y contraste suficientes para garantizar lectura rápida desde un dispositivo móvil.',
      'Tiempo de exposición adecuado para que el usuario saque su teléfono y escanee.',
      'Ubicación cómoda y despejada que facilite el escaneo.',
    ],
    usageRecommendations: [
      'Cuando el video presente una oportunidad clara de dirigir al usuario hacia una acción externa (landing, página de producto, registro, mensajería).',
      'Explicar qué acción se busca, qué destino sería pertinente y qué dependencias deben resolverse antes de implementar.',
      'Si no se conoce el destino o el responsable de la implementación, señalarlo explícitamente como pendiente; NO asumir que Creative Services debe desarrollarlo.',
    ],
    requirements: [
      'URL de destino confirmada (landing page, página de producto, formulario o mensajería).',
      'Definición del responsable del QR, de la landing/URL y del tracking.',
    ],
    dependencies: [
      'Distinguir SIEMPRE entre 3 elementos: (1) QR (recurso visual en video), (2) URL de destino (página o acción final) y (3) Tracking (mecanismo de medición).',
      'Cuando Creative Services desarrolla el QR, se requiere el uso de trackers (clics o UTMs); los resultados de escaneo los provee el proveedor de dichos trackers/UTMs.',
      'Para utilizar UTMs es indispensable contar con acceso a Google Analytics.',
      'No necesariamente Creative Services desarrolla el QR ni WPP gestiona la landing o URL de destino; el cliente o su equipo pueden gestionarlos.',
    ],
    metrics: ['Escaneos / clics de tracker o UTMs (solo si el tracking está confirmado)', 'Intención de compra', 'Conversión en destino (sujeto a acceso analítico)'],
  },
};

export const CREATIVE_INTELLIGENCE_FORMAT_RULES = `
REGLAS GENERALES DE INTELIGENCIA CREATIVA (OBLIGATORIAS PARA TODOS LOS FORMATOS):
A. ANALIZAR EL CONTENIDO ANTES DE RECOMENDAR: Basa cada propuesta en elementos reales identificados en el video (personajes/protagonistas, productos y elementos de marca, escenarios/ubicaciones, acciones relevantes, momentos narrativos clave, mensajes y espacios visuales disponibles).
B. APLICACIONES ESPECÍFICAS, NO NOMBRES GENÉRICOS: PROHIBIDO emitir frases genéricas como "Implementar Branded Bar para destacar la marca". Cada propuesta debe concretar: formato, ubicación/momento en el video, elementos visuales o dinámicos específicos a incorporar, relación con el contenido audiovisual, objetivo y restricciones/consideraciones.
C. CONSIDERAR TODAS LAS POSIBILIDADES DE PERSONALIZACIÓN: No te limites a modificar textos; contempla cuando el formato lo permita: colores, formas, fotografías, imágenes de producto, personajes del video, logos, ilustraciones, recursos gráficos, textos/CTA, mapas/galerías y jerarquías visuales.
D. RESPETAR LAS RESTRICCIONES DE CADA FORMATO: Nunca apliques la misma composición a todos los formatos:
   - Branded Bar: espacio reducido, priorizar simplicidad, 1 mensaje principal, contraste y no competir con la acción.
   - Video Card: adaptar la cantidad de información a 3-5 segundos de exposición y justificar inicio, intermedio o cierre.
   - Canvas: aprovechar el espacio perimetral sin competir con el video ni acumular información desordenada.
   - Amplification: reorganizar composición según dispositivo (Social 9:16, CTV), no limitarse a recortar, reutilizando assets existentes.
   - QR Code: asegurar tamaño, contraste, tiempo de exposición, destino digital definido y distinguir QR vs. URL de destino vs. Tracking.
E. DIFERENCIAR COMPATIBILIDAD DE RECOMENDACIÓN: Distingue entre Compatible (técnicamente admitido), Recomendable (sentido creativo y estratégico), Condicionado (requiere validar condiciones) y No compatible. Que algo sea posible no implica que sea recomendable.
F. NO INVENTAR CAPACIDADES: No afirmes interacciones, integraciones, métricas o comportamientos no documentados. Si una capacidad no está confirmada, señálala explícitamente como "sujeta a validación técnica con Creative Services".

ALCANCE DEL SERVICIO Y RESPONSABILIDADES DE IMPLEMENTACIÓN:
- La plataforma puede usarse en dos escenarios: (1) Solo análisis (el cliente, su agencia u otro equipo ejecuta) o (2) Análisis con producción de Creative Services.
- NUNCA asumas que Creative Services producirá las versiones ni que WPP gestiona la landing, URL de destino o tracking.
- Presenta las oportunidades creativas sin atribuir responsabilidades de producción cuando no estén confirmadas.
- Diferencia claramente entre: (a) recomendación creativa, (b) requerimiento técnico/assets (archivos editables, key visual, manual de marca, URL de destino, tracking/UTMs, acceso a Google Analytics) y (c) pendientes por confirmar con el cliente o equipo responsable.
- En QR Code: si no se conoce el destino o el responsable del tracking, señálalo explícitamente como pendiente en "consideraciones" / "limitations" y NO prometas medición sin tracking validado.
`.trim();

/**
 * Genera el bloque de texto estructurado de la biblioteca de formatos para inyectar en prompts.
 * - 'full': incluye especificaciones técnicas, personalización, compatibilidades, restricciones y dependencias (para Creative Adaptation).
 * - 'compact': versión resumida con definición, objetivos, restricciones clave y criterio de recomendación (para Prioritization / YouTube Ideas).
 */
export function buildFormatsLibraryPromptBlock(mode: 'full' | 'compact' = 'full'): string {
  const entries = Object.values(CREATIVE_FORMATS_LIBRARY);

  if (mode === 'compact') {
    return entries
      .map((f, idx) => {
        const depNote = f.dependencies?.length
          ? ` Dependencias clave: ${f.dependencies[0]}`
          : '';
        return `${idx + 1}. "${f.id}" (${f.name}): ${f.description} Objetivos: ${f.objectives.join(', ')}. Restricciones clave: ${f.restrictions[0]} Criterio: ${f.usageRecommendations[0]}${depNote}`;
      })
      .join('\n');
  }

  return entries
    .map((f, idx) => {
      const lines: string[] = [
        `FORMATO 0${idx + 1} — "${f.id}" (${f.name})`,
        `- Descripción: ${f.description}`,
        `- Objetivos: ${f.objectives.join(' | ')}`,
        `- Características técnicas: ${f.technicalSpecs.join(' ')}`,
        `- Elementos personalizables y posibilidades creativas: ${f.customizableElements.join('; ')}. Posibilidades: ${f.creativePossibilities.join(' ')}`,
        `- Compatibilidades: ${f.compatibilities.join(' ')}`,
        `- Restricciones y criterios de legibilidad: ${f.restrictions.join(' ')} ${f.legibilityCriteria.join(' ')}`,
        `- Criterio de recomendación: ${f.usageRecommendations.join(' ')}`,
        `- Requerimientos: ${f.requirements.join(' ')}`,
      ];
      if (f.dependencies?.length) {
        lines.push(`- Dependencias de implementación y medición: ${f.dependencies.join(' ')}`);
      }
      if (f.validationNotes?.length) {
        lines.push(`- Validación técnica: ${f.validationNotes.join(' ')}`);
      }
      return lines.join('\n');
    })
    .join('\n\n');
}
