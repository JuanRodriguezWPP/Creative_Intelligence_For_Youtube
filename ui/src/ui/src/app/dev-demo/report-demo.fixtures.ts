import { AvSegment, CreativeIntelligenceData } from '../api-calls/api-calls.service.interface';
import fordExplorerRaw from './creative_intelligence_report.json';

export type DemoScenarioId = 'full' | 'ford_explorer_mx' | 'partial' | 'long_copy';

export interface DemoScenarioBundle {
  id: DemoScenarioId;
  label: string;
  brandName: string;
  campaignName: string;
  campaignObjective: string;
  country: string;
  videoPath: string;
  thumbnail: string;
  avSegments: AvSegment[];
  ciData: CreativeIntelligenceData;
  geoP75Result?: any;
}

const LOCAL_VIDEO = 'assets/horizontal.mp4--1234567890123--abcdef/input.mp4';
const THUMB_BASE = 'assets/horizontal.mp4--1234567890123--abcdef/av_segments_cuts';

function makeSegment(
  id: string,
  start_s: number,
  end_s: number,
  thumbNum: number,
  description: string,
  transcript: string
): AvSegment {
  return {
    av_segment_id: id,
    start_s,
    end_s,
    segment_screenshot_uri: `${THUMB_BASE}/${thumbNum}.jpg`,
    segment_uri: `${THUMB_BASE}/${thumbNum}.mp4`,
    description,
    transcript,
  } as AvSegment;
}

function makeDemoHexagons(prefix: string, count: number): string[] {
  return Array.from({ length: count }, (_, idx) => {
    const num = String(idx + 1).padStart(3, '0');
    return `DEMO-H3-${prefix}-${num}`;
  });
}

export const REPORT_DEMO_SCENARIOS: Record<DemoScenarioId, DemoScenarioBundle> = {
  full: {
    id: 'full',
    label: 'Completo',
    brandName: 'Aura Mobility (DEMO)',
    campaignName: 'Lanzamiento Híbrido Urbano Q4',
    campaignObjective: 'Reconocimiento (Awareness)',
    country: 'MX',
    videoPath: LOCAL_VIDEO,
    thumbnail: `${THUMB_BASE}/4.jpg`,
    avSegments: [
      makeSegment('1', 0, 4, 1, 'Apertura urbana en movimiento con plano cerrado del vehículo y titular inicial.', 'La ciudad no se detiene, tu forma de moverte tampoco.'),
      makeSegment('2', 4, 10, 2, 'Transición al interior del vehículo destacando conectividad y confort silencioso.', 'Tecnología híbrida diseñada para cada trayecto diario.'),
      makeSegment('3', 10, 16, 3, 'Escena de conducción en avenida corporativa con aparición sutil del isotipo.', 'Más autonomía, menos emisiones en hora pico.'),
      makeSegment('4', 16, 22, 4, 'Detalle de carga rápida y pantalla táctil con ruta urbana.', 'Conecta tu rutina sin pausas innecesarias.'),
      makeSegment('5', 22, 27, 5, 'Plano abierto al atardecer con familia abordando el vehículo.', 'Espacio pensado para el trabajo y el fin de semana.'),
      makeSegment('6', 27, 30, 6, 'Packshot final con logotipo Aura Mobility y llamado a descubrir más.', 'Aura Mobility. Muévete inteligente.'),
    ],
    ciData: {
      meta: {
        marca: 'Aura Mobility (DEMO)',
        campania: 'Lanzamiento Híbrido Urbano Q4',
        pais: 'México',
        objetivo: 'Awareness',
      },
      contexto_campania: {
        audiencia: 'Adultos urbanos 28–45 NSE AB/C+',
        tono: 'Moderno, cercano y aspiracional',
        descripcion: 'Campaña de lanzamiento para posicionar el nuevo modelo híbrido urbano en corredores metropolitanos clave.',
      },
      evaluacion_creativa: {
        score: 13,
        score_max: 15,
        score_label: 'Alto desempeño',
        insight_principal: 'La pieza logra un gancho visual sólido en los primeros 4 segundos, pero el branding explícito aparece de forma tardía (segundo 12), reduciendo el recuerdo inmediato en formatos skippable.',
        proyeccion_impacto: 'Reforzar la presencia de marca en el bloque 0–5s y añadir una señal territorial clara en el cierre puede elevar el recuerdo de marca y la intención de búsqueda local.',
        abcd_dimensiones: {
          attention_score: 88,
          branding_score: 74,
          connection_score: 86,
          direction_score: 82,
        },
        abcd: {
          attention: {
            hallazgo: 'Ritmo ágil en apertura con movimiento urbano y contraste visual alto en 0–4s.',
            valor: 'Alto',
            accion: 'Mantener el corte inicial y añadir un titular breve de 3 palabras reforzando el beneficio híbrido.',
          },
          branding: {
            hallazgo: 'El logotipo completo solo es claramente legible en el packshot final (27–30s).',
            valor: 'Medio',
            accion: 'Integrar Branded Bar sutil desde el segundo 3 para asegurar atribución antes del botón Omitir.',
          },
          connection: {
            hallazgo: 'Las situaciones cotidianas de tráfico y confort conectan bien con audiencias metropolitanas.',
            valor: 'Alto',
            accion: 'Personalizar el mensaje de conveniencia según el contexto vial de cada ciudad prioritaria.',
          },
          direction: {
            hallazgo: 'El cierre invita a descubrir más, pero carece de una acción digital inmediata.',
            valor: 'Medio-Alto',
            accion: 'Evaluar una Video Card de cierre (3–5s) con QR hacia agendamiento de prueba de manejo.',
          },
        },
        strengths: [
          'Apertura visual dinámica dentro de la ventana crítica de 0–5 segundos.',
          'Narrativa clara que vincula confort interior con movilidad urbana real.',
          'Buena legibilidad del packshot de cierre sobre fondo limpio.',
        ],
        weaknesses: [
          'Presencia de marca tardía frente al comportamiento de skip en YouTube In-Stream.',
          'Cierre sin llamado a la acción diferenciado por territorio o concesionario.',
        ],
      },
      geo_intelligence: {
        resumen_ejecutivo: 'Se identificaron oportunidades de adaptación contextual en tres áreas metropolitanas clave para conectar la propuesta de movilidad urbana con el entorno de cada territorio.',
        datos_clave: [
          { etiqueta: 'GeoKeys analizados', valor: '142 H3 (L7)' },
          { etiqueta: 'Oportunidades P75', valor: '3 territorios' },
          { etiqueta: 'Cobertura adultos', valor: '1.8M+' },
        ],
        territorios: [
          {
            nombre: 'CDMX — Corredor Corporativo',
            estado: 'Ciudad de México',
            resumen_ejecutivo: 'Cluster metropolitano de demostración con alta densidad de oficinas, servicios corporativos y traslados diarios en ejes Reforma–Polanco–Santa Fe. Los valores de GeoKeys y audiencia potencial estimada corresponden exclusivamente a datos ficticios DEMO.',
            descripcion: 'Alta densidad de oficinas, servicios financieros y traslados diarios de larga duración en ejes Reforma–Polanco–Santa Fe.',
            oportunidades: [
              {
                id: 'OP-01',
                titulo: 'Refuerzo de marca en apertura para consumo móvil en trayectos',
                descripcion: 'Asegurar atribución de marca antes del segundo 5 durante traslados corporativos.',
                relevancia: 'Alta',
                evidencia: {
                  timestamp_s: 3,
                  descripcion: 'Apertura urbana en movimiento con plano cerrado del vehículo sin logotipo explícito visible (00:00–00:04).',
                  tags: ['00:03', 'Zona Hook', 'Branding tardío'],
                },
                hallazgo: 'El logotipo completo de Aura Mobility no aparece en los primeros 4 segundos del vídeo máster, retrasando la atribución inicial.',
                insight: 'Hipótesis interpretativa (DEMO): en corredores corporativos con alto consumo móvil durante traslados, la decisión de omitir ocurre en los primeros 5 segundos.',
                oportunidad: 'Superponer un Branded Bar discreto desde el segundo 3 combinando isotipo y beneficio de rendimiento urbano.',
              },
              {
                id: 'OP-02',
                titulo: 'Contextualización de confort y autonomía en bloque medio',
                descripcion: 'Vincular la escena de cabina silenciosa con la duración habitual de los traslados ejecutivos.',
                relevancia: 'Media',
                evidencia: {
                  timestamp_s: 12,
                  descripcion: 'Escena de conducción en avenida corporativa destacando cabina silenciosa y conectividad interior (00:10–00:16).',
                  tags: ['00:12', 'Confort interior', 'Autonomía'],
                },
                hallazgo: 'La escena muestra confort interior pero no cuantifica ni refuerza visualmente el beneficio de autonomía en tráfico denso.',
                insight: 'Hipótesis interpretativa (DEMO): audiencias con desplazamientos diarios superiores a 45 minutos valoran señales claras de ahorro y silencio en cabina.',
                oportunidad: 'Acompañar el bloque 00:10–00:16 con un mensaje breve de eficiencia híbrida sin interrumpir la narrativa visual.',
              },
            ],
            creative_adaptation: {
              opportunity_detected: true,
              opportunity_summary: 'Propuesta de adaptación contextual (pendiente de evaluación) enfocada en adelantar la presencia de marca al segundo 3 y reforzar el beneficio de autonomía urbana en ejes corporativos.',
              selected_format: 'branded_bar',
              recommended_format: 'branded_bar',
              dimensions: ['Atención', 'Branding'],
              rationale: 'Adelantar la señal de marca mediante un formato no invasivo permite evaluar mejoras en recuerdo inmediato sin rehacer la pieza máster.',
              limitations: 'Propuesta sujeta a aprobación creativa y validación de zonas seguras en dispositivos móviles.',
              adaptation_proposals: [
                {
                  titulo: 'Branded Bar — Autonomía Urbana CDMX',
                  dimension: 'Branding',
                  tipo: 'ADAPT',
                  creative_copy: 'Hasta 850 km de autonomía híbrida para tu trayecto diario en CDMX.',
                  cta: 'Descubre Aura Híbrido',
                  escena_y_ubicacion: 'Tercio inferior limpio desde 00:03 hasta 00:12, respetando la zona segura sobre el botón Omitir de YouTube.',
                  construccion_diseno: 'Barra horizontal translúcida en navy #071A52 con isotipo blanco a la izquierda, titular de una línea y acento lima #AEF366 en el indicador de CTA.',
                  elementos_incorporar: ['Isotipo Aura Mobility', 'Dato de autonomía urbana', 'Indicador de CTA breve'],
                  justificacion: 'Conecta directamente con OP-01 al resolver la aparición tardía de marca en los primeros 5 segundos sin obstruir el plano del vehículo.',
                  consideraciones: 'Mantener texto máximo de 10 palabras; verificar legibilidad en pantallas verticales y evitar solapamiento con subtítulos.',
                },
              ],
            },
            adaptaciones: [
              {
                oportunidad_id: 'OP-01',
                tipo: 'ADAPT',
                titulo: 'Branded Bar — Autonomía Urbana CDMX',
                descripcion: 'Barra inferior limpia con logotipo Aura Mobility y mensaje breve de ahorro en tráfico diario.',
                copy: 'Hasta 850 km de autonomía híbrida para tu trayecto diario en CDMX.',
                cta: 'Descubre Aura Híbrido',
                formato: 'branded_bar',
                escena_y_ubicacion: 'Tercio inferior limpio desde 00:03 hasta 00:12, respetando la zona segura sobre el botón Omitir de YouTube.',
                construccion_diseno: 'Barra horizontal translúcida en navy #071A52 con isotipo blanco a la izquierda, titular de una línea y acento lima #AEF366 en el indicador de CTA.',
                elementos_incorporar: ['Isotipo Aura Mobility', 'Dato de autonomía urbana', 'Indicador de CTA breve'],
                racional_estrategico: 'Conecta directamente con OP-01 al resolver la aparición tardía de marca en los primeros 5 segundos sin obstruir el plano del vehículo.',
                consideraciones: 'Mantener texto máximo de 10 palabras; verificar legibilidad en pantallas verticales y evitar solapamiento con subtítulos.',
                ideal_para: ['Ad Recall', 'Brand Awareness'],
              },
            ],
          },
          {
            nombre: 'Monterrey — Zona Valle',
            estado: 'Nuevo León',
            resumen_ejecutivo: 'Cluster demostrativo que agrupa zonas residenciales y ejes comerciales de alto poder adquisitivo en San Pedro y Monterrey Sur. Datos de GeoKeys y audiencia potencial estimada son ficticios (DEMO).',
            descripcion: 'Concentración de agencias automotrices, centros comerciales premium y zonas residenciales de alto gasto estimado.',
            oportunidades: [
              {
                id: 'OP-03',
                titulo: 'Activación directa hacia prueba de manejo en cierre',
                descripcion: 'Convertir el interés del packshot final en una acción digital local.',
                relevancia: 'Alta',
                evidencia: {
                  timestamp_s: 27,
                  descripcion: 'Packshot final limpio con logotipo Aura Mobility sobre fondo despejado (00:27–00:30).',
                  tags: ['00:27', 'Packshot', 'Dirección / CTA'],
                },
                hallazgo: 'El cierre presenta un mensaje genérico («Muévete inteligente») sin ruta directa para agendar prueba de manejo.',
                insight: 'Hipótesis interpretativa (DEMO): en entornos con alta cercanía a concesionarios, una señal de conveniencia local puede incrementar la intención de consideración.',
                oportunidad: 'Incorporar una Video Card de cierre de 4 segundos invitando a agendar prueba de manejo en Zona Valle.',
              },
              {
                id: 'OP-04',
                titulo: 'Refuerzo de versatilidad familiar y fin de semana',
                descripcion: 'Aprovechar el plano abierto al atardecer con familia abordando el vehículo.',
                relevancia: 'Media',
                evidencia: {
                  timestamp_s: 23,
                  descripcion: 'Plano abierto al atardecer con familia abordando el vehículo en entorno residencial (00:22–00:27).',
                  tags: ['00:23', 'Conexión', 'Uso familiar'],
                },
                hallazgo: 'El atributo de espacio interior y versatilidad se muestra brevemente sin un mensaje que lo ancle al estilo de vida local.',
                insight: 'Hipótesis interpretativa (DEMO): en clusters residenciales AB/C+, la decisión de compra equilibra desempeño diario con escapadas de fin de semana.',
                oportunidad: 'Destacar la dualidad ciudad-carretera como puente previo al llamado a la acción del cierre.',
              },
            ],
            creative_adaptation: {
              opportunity_detected: true,
              opportunity_summary: 'Propuesta de adaptación (pendiente de evaluación) centrada en capitalizar el cierre limpio del vídeo mediante una Video Card orientada a agendamiento local.',
              selected_format: 'video_card',
              recommended_format: 'video_card',
              dimensions: ['Dirección', 'Conexión'],
              rationale: 'Complementar el packshot con una tarjeta interactiva permite probar impacto incremental en consideración sin alterar el ritmo narrativo previo.',
              limitations: 'Requiere confirmar disponibilidad de landing local y horarios de prueba de manejo antes de producción.',
              adaptation_proposals: [
                {
                  titulo: 'Video Card — Agenda tu Prueba en Zona Valle',
                  dimension: 'Dirección',
                  tipo: 'ADAPT',
                  creative_copy: 'Conoce Aura Mobility en Zona Valle y agenda tu prueba de manejo hoy.',
                  cta: 'Agendar prueba',
                  escena_y_ubicacion: 'Bloque final (00:26–00:30) integrado en el costado derecho del packshot sin cubrir el vehículo ni el logotipo.',
                  construccion_diseno: 'Tarjeta blanca limpia con borde sutil, titular en navy #071A52, subtítulo de ubicación y botón CTA en azul CI #5465FF.',
                  elementos_incorporar: ['Tarjeta de agendamiento', 'Referencia Zona Valle', 'Botón CTA directo'],
                  justificacion: 'Responde a OP-03 transformando un cierre puramente de awareness en una invitación accionable medible.',
                  consideraciones: 'Asegurar contraste mínimo AA sobre el fondo del packshot y validar compatibilidad en Connected TV y móvil.',
                },
              ],
            },
            adaptaciones: [
              {
                oportunidad_id: 'OP-03',
                tipo: 'ADAPT',
                titulo: 'Video Card — Agenda tu Prueba en Zona Valle',
                descripcion: 'Tarjeta de cierre con acceso rápido a agendamiento local de prueba de manejo.',
                copy: 'Conoce Aura Mobility en Zona Valle y agenda tu prueba de manejo hoy.',
                cta: 'Agendar prueba',
                formato: 'video_card',
                escena_y_ubicacion: 'Bloque final (00:26–00:30) integrado en el costado derecho del packshot sin cubrir el vehículo ni el logotipo.',
                construccion_diseno: 'Tarjeta blanca limpia con borde sutil, titular en navy #071A52, subtítulo de ubicación y botón CTA en azul CI #5465FF.',
                elementos_incorporar: ['Tarjeta de agendamiento', 'Referencia Zona Valle', 'Botón CTA directo'],
                racional_estrategico: 'Responde a OP-03 transformando un cierre puramente de awareness en una invitación accionable medible.',
                consideraciones: 'Asegurar contraste mínimo AA sobre el fondo del packshot y validar compatibilidad en Connected TV y móvil.',
                ideal_para: ['Consideración', 'Drive to Dealer'],
              },
            ],
          },
          {
            nombre: 'Guadalajara — Zapopan Residencial',
            estado: 'Jalisco',
            resumen_ejecutivo: 'Cluster demostrativo enfocado en corredores residenciales y comerciales de Zapopan Norte y Andares. Todas las cifras y ejemplos de establecimientos son ficticios para fines de demostración.',
            descripcion: 'Entorno residencial familiar con alta afinidad a actividades de fin de semana y centros educativos.',
            oportunidades: [
              {
                id: 'OP-05',
                titulo: 'Puente segunda pantalla en Connected TV mediante QR',
                descripcion: 'Facilitar exploración inmediata desde pantalla grande hacia el móvil.',
                relevancia: 'Alta',
                evidencia: {
                  timestamp_s: 18,
                  descripcion: 'Detalle de carga rápida y pantalla táctil con ruta urbana durante 6 segundos continuos (00:16–00:22).',
                  tags: ['00:18', 'Connected TV', 'Carga rápida'],
                },
                hallazgo: 'La secuencia de tecnología interior ofrece una ventana estable ideal para lectura tranquila en televisor.',
                insight: 'Hipótesis interpretativa (DEMO): en hogares con alto consumo de YouTube en Connected TV, un código QR visible durante 6–8 segundos facilita la interacción sin interrumpir el visionado.',
                oportunidad: 'Integrar un módulo QR discreto en esquina superior derecha desde el segundo 18 hasta el cierre.',
              },
            ],
            creative_adaptation: {
              opportunity_detected: true,
              opportunity_summary: 'Propuesta de adaptación (pendiente de evaluación) diseñada para entornos Connected TV mediante módulo QR hacia cotizador interactivo.',
              selected_format: 'qr_code',
              recommended_format: 'qr_code',
              dimensions: ['Dirección', 'Atención'],
              rationale: 'Permite evaluar la respuesta directa en pantalla grande aprovechando el plano estable de tecnología y cierre.',
              limitations: 'Validar tamaño mínimo de escaneo a 2.5 metros de distancia en pruebas de TV.',
              adaptation_proposals: [
                {
                  titulo: 'QR Code CTV — Cotiza tu Híbrido en Zapopan',
                  dimension: 'Dirección',
                  tipo: 'ADAPT',
                  creative_copy: 'Escanea desde tu TV y configura tu Aura Mobility con bono local en Zapopan.',
                  cta: 'Escanear QR',
                  escena_y_ubicacion: 'Esquina superior derecha a partir de 00:18 hasta 00:30, evitando los bordes de overscan de TV.',
                  construccion_diseno: 'Contenedor blanco con alto contraste para el código QR, etiqueta breve «Escanea y cotiza» en navy #071A52 y borde sutil.',
                  elementos_incorporar: ['Código QR de alto contraste', 'Instrucción breve de escaneo', 'URL corta de respaldo'],
                  justificacion: 'Aprovecha la estabilidad visual detectada en OP-05 para ofrecer una ruta de conversión natural en Connected TV.',
                  consideraciones: 'Mantener tiempo mínimo en pantalla de 8 segundos; no usar en ubicaciones exclusivamente móviles.',
                },
              ],
            },
            adaptaciones: [
              {
                oportunidad_id: 'OP-05',
                tipo: 'ADAPT',
                titulo: 'QR Code CTV — Cotiza tu Híbrido en Zapopan',
                descripcion: 'Módulo QR limpio para escaneo desde televisor hacia experiencia móvil.',
                copy: 'Escanea desde tu TV y configura tu Aura Mobility con bono local en Zapopan.',
                cta: 'Escanear QR',
                formato: 'qr_code',
                escena_y_ubicacion: 'Esquina superior derecha a partir de 00:18 hasta 00:30, evitando los bordes de overscan de TV.',
                construccion_diseno: 'Contenedor blanco con alto contraste para el código QR, etiqueta breve «Escanea y cotiza» en navy #071A52 y borde sutil.',
                elementos_incorporar: ['Código QR de alto contraste', 'Instrucción breve de escaneo', 'URL corta de respaldo'],
                racional_estrategico: 'Aprovecha la estabilidad visual detectada en OP-05 para ofrecer una ruta de conversión natural en Connected TV.',
                consideraciones: 'Mantener tiempo mínimo en pantalla de 8 segundos; no usar en ubicaciones exclusivamente móviles.',
                ideal_para: ['Connected TV', 'Lead Generation'],
              },
            ],
          },
        ],
      },
    } as unknown as CreativeIntelligenceData,
    geoP75Result: {
      country_name: 'México (DEMO)',
      summary: {
        total_geokeys: 142,
        si_oportunidad: 142,
        si_oportunidad_pct: 100,
        video_master: 0,
        video_master_pct: 0,
      },
      opportunities: [
        {
          nombre: 'CDMX — Corredor Corporativo',
          categoria: 'CDMX — Corredor Corporativo',
          total_geokeys_principal: 64,
          audiencia_adultos: 820000,
          top_municipios: [
            { municipio: 'Miguel Hidalgo (DEMO)', estado: 'CDMX', geokeys: 18 },
            { municipio: 'Cuauhtémoc (DEMO)', estado: 'CDMX', geokeys: 15 },
            { municipio: 'Álvaro Obregón (DEMO)', estado: 'CDMX', geokeys: 12 },
            { municipio: 'Benito Juárez (DEMO)', estado: 'CDMX', geokeys: 10 },
            { municipio: 'Cuajimalpa (DEMO)', estado: 'CDMX', geokeys: 5 },
          ],
          top_marcas: ['Torre Corporativa Norte (ejemplo DEMO)', 'Centro Financiero Reforma (ejemplo DEMO)', 'Hub Movilidad Poniente (ejemplo DEMO)'],
          ejemplos_negocios: ['Cafetería Ejecutiva Plaza (ejemplo DEMO)', 'Estacionamiento Corporativo Sur (ejemplo DEMO)'],
          hexagons: makeDemoHexagons('CDMX', 64),
        },
        {
          nombre: 'Monterrey — Zona Valle',
          categoria: 'Monterrey — Zona Valle',
          total_geokeys_principal: 42,
          audiencia_adultos: 540000,
          top_municipios: [
            { municipio: 'San Pedro Garza García (DEMO)', estado: 'Nuevo León', geokeys: 14 },
            { municipio: 'Monterrey Sur (DEMO)', estado: 'Nuevo León', geokeys: 11 },
            { municipio: 'Santa Catarina (DEMO)', estado: 'Nuevo León', geokeys: 8 },
            { municipio: 'San Nicolás (DEMO)', estado: 'Nuevo León', geokeys: 5 },
          ],
          top_marcas: ['Galería Comercial Valle (ejemplo DEMO)', 'Distrito Automotriz Sur (ejemplo DEMO)'],
          ejemplos_negocios: ['Club Deportivo Sierra (ejemplo DEMO)', 'Restaurante Avenida Norte (ejemplo DEMO)'],
          hexagons: makeDemoHexagons('MTY', 42),
        },
        {
          nombre: 'Guadalajara — Zapopan Residencial',
          categoria: 'Guadalajara — Zapopan Residencial',
          total_geokeys_principal: 36,
          audiencia_adultos: 440000,
          top_municipios: [
            { municipio: 'Zapopan Norte (DEMO)', estado: 'Jalisco', geokeys: 12 },
            { municipio: 'Guadalajara Poniente (DEMO)', estado: 'Jalisco', geokeys: 10 },
            { municipio: 'Tlajomulco (DEMO)', estado: 'Jalisco', geokeys: 7 },
            { municipio: 'Tlaquepaque (DEMO)', estado: 'Jalisco', geokeys: 4 },
          ],
          top_marcas: ['Paseo Comercial Poniente (ejemplo DEMO)', 'Parque Tecnológico Valle (ejemplo DEMO)'],
          ejemplos_negocios: ['Mercado Gourmet Norte (ejemplo DEMO)', 'Centro de Diseño Jalisco (ejemplo DEMO)'],
          hexagons: makeDemoHexagons('GDL', 36),
        },
      ],
    },
  },

  partial: {
    id: 'partial',
    label: 'Parcial',
    brandName: 'Nova Beverages (DEMO)',
    campaignName: 'Refresco Botánico Verano',
    campaignObjective: 'Consideración (Consideration)',
    country: 'CO',
    videoPath: LOCAL_VIDEO,
    thumbnail: `${THUMB_BASE}/2.jpg`,
    avSegments: [
      makeSegment('1', 0, 5, 1, 'Plano producto frío con condensación.', 'Siente el frescor natural.'),
      makeSegment('2', 5, 11, 2, 'Grupo de amigos compartiendo en terraza.', 'Ingredientes botánicos reales.'),
      makeSegment('3', 11, 15, 3, 'Cierre con botella y logo.', 'Nova Botánico.'),
    ],
    ciData: {
      meta: { marca: 'Nova Beverages (DEMO)', campania: 'Refresco Botánico Verano', pais: 'Colombia', objetivo: 'Consideration' },
      evaluacion_creativa: {
        score: 8,
        score_max: 15,
        score_label: 'Oportunidad media',
        insight_principal: 'Pieza corta de 15s con buena estética de producto, pero con bajo diferencial narrativo y sin CTA explícito.',
        abcd_dimensiones: {
          attention_score: 68,
          branding_score: 62,
          connection_score: 54,
          direction_score: 48,
        },
        abcd: {
          attention: { hallazgo: 'Apertura limpia pero predecible.', valor: 'Medio', accion: 'Acelerar el primer corte.' },
          branding: { hallazgo: 'Logo presente solo al final.', valor: 'Medio', accion: 'Mostrar etiqueta desde el segundo 2.' },
          connection: { hallazgo: 'Poca diferenciación de ingredientes.', valor: 'Bajo', accion: 'Destacar beneficio botánico en texto.' },
          direction: { hallazgo: 'Sin llamado a la acción.', valor: 'Bajo', accion: 'Añadir CTA de prueba en tienda.' },
        },
        strengths: ['Estética limpia de producto en 0–5s.'],
        weaknesses: ['Sin CTA en cierre.', 'Diferencial poco claro.'],
      },
      geo_intelligence: {
        resumen_ejecutivo: 'Cobertura inicial concentrada en 1 territorio urbano con datos parciales de demostración.',
        territorios: [
          {
            nombre: 'Bogotá — Zona T y Chapinero',
            estado: 'Bogotá D.C.',
            descripcion: 'Alta densidad de restaurantes, cafés y consumo joven.',
            oportunidades: [],
            adaptaciones: [],
          },
        ],
      },
    } as unknown as CreativeIntelligenceData,
  },

  long_copy: {
    id: 'long_copy',
    label: 'Textos extensos',
    brandName: 'Solaria Energy (DEMO)',
    campaignName: 'Transición Solar Residencial y PyME 2026',
    campaignObjective: 'Acción (Action)',
    country: 'MX, CO, CL',
    videoPath: LOCAL_VIDEO,
    thumbnail: `${THUMB_BASE}/4.jpg`,
    avSegments: [
      makeSegment('1', 0, 5, 1, 'Toma aérea de techos residenciales con paneles solares instalados bajo luz brillante de mediodía y superposición de factura eléctrica reduciéndose.', '¿Sabías que tu recibo de luz podría reducirse hasta en un 85% desde el primer bimestre sin inversión inicial compleja?'),
      makeSegment('2', 5, 12, 2, 'Propietaria revisando su ahorro mensual en la aplicación móvil Solaria desde su cocina luminosa.', 'Con el monitoreo en tiempo real de Solaria Energy controlas cuánta energía generas y ahorras cada día.'),
      makeSegment('3', 12, 19, 3, 'Equipo técnico certificado realizando una instalación limpia en menos de un día.', 'Instalación certificada, garantía de 25 años y acompañamiento completo en trámites ante la compañía eléctrica.'),
      makeSegment('4', 19, 25, 4, 'Comparativa visual de ahorro acumulado a 5 años para hogares y pequeños comercios.', 'Miles de hogares y PyMEs en Latinoamérica ya transformaron un gasto fijo en una inversión inteligente.'),
      makeSegment('5', 25, 30, 5, 'Cierre con logotipo Solaria Energy, simulador en pantalla y llamado directo a cotizar en línea.', 'Calcula tu ahorro en 60 segundos. Cotiza hoy en Solaria Energy.'),
    ],
    ciData: {
      meta: { marca: 'Solaria Energy (DEMO)', campania: 'Transición Solar Residencial y PyME 2026', pais: 'MX, CO, CL', objetivo: 'Action' },
      evaluacion_creativa: {
        score: 16,
        score_max: 18,
        score_label: 'Sobresaliente',
        insight_principal: 'La pieza combina una promesa cuantificable en los primeros 5 segundos con demostración tangible en aplicación móvil, respaldo técnico y un cierre orientado a conversión inmediata con bajo nivel de fricción.',
        abcd_dimensiones: {
          attention_score: 94,
          branding_score: 88,
          connection_score: 91,
          direction_score: 93,
        },
        abcd: {
          attention: {
            hallazgo: 'Pregunta directa con cifra concreta de ahorro en 0–5s acompañada de contraste visual claro entre recibo y panel solar.',
            valor: 'Muy Alto',
            accion: 'Conservar el gancho numérico y probar una variante con titular adaptado por tarifa eléctrica regional.',
          },
          branding: {
            hallazgo: 'Presencia consistente de marca en interfaz de app (segundo 7), uniforme técnico (segundo 14) y cierre (segundo 25).',
            valor: 'Alto',
            accion: 'Asegurar contraste suficiente del logotipo en la escena de instalación exterior.',
          },
          connection: {
            hallazgo: 'Aborda objeciones reales (trámites, tiempo de instalación y garantía a 25 años) con lenguaje cotidiano y creíble.',
            valor: 'Muy Alto',
            accion: 'Destacar testimonios locales por ciudad en adaptaciones territoriales.',
          },
          direction: {
            hallazgo: 'Llamado a la acción específico ("Calcula tu ahorro en 60 segundos") con destino claro.',
            valor: 'Muy Alto',
            accion: 'Complementar en CTV con QR Code de gran formato hacia el simulador instantáneo.',
          },
        },
        strengths: [
          'Gancho cuantificable en los primeros 5 segundos orientado a dolor financiero real.',
          'Integración natural de marca en tres momentos distintos de la narrativa.',
          'Manejo efectivo de barreras de adopción (garantía, trámites e instalación rápida).',
        ],
        weaknesses: [
          'Alta densidad de información en pantalla en el segmento 4 puede dificultar lectura en móviles pequeños.',
        ],
      },
      geo_intelligence: {
        resumen_ejecutivo: 'Alta oportunidad en corredores residenciales de alta radiación solar y zonas PyME comerciales con tarifas eléctricas elevadas en México, Colombia y Chile.',
        territorios: [
          {
            nombre: 'Monterrey — Residencial Sur y Poniente',
            estado: 'Nuevo León',
            descripcion: 'Consumo eléctrico residencial elevado por climatización durante gran parte del año.',
            oportunidades: [],
            adaptaciones: [],
          },
          {
            nombre: 'Santiago — Providencia y Las Condes',
            estado: 'Región Metropolitana',
            descripcion: 'Alta adopción tecnológica residencial y sensibilidad a eficiencia energética.',
            oportunidades: [],
            adaptaciones: [],
          },
        ],
      },
    } as unknown as CreativeIntelligenceData,
  },

  ford_explorer_mx: (() => {
    const rawCi = (fordExplorerRaw as any).ciData as CreativeIntelligenceData;
    const oppTitleMap: Record<string, string> = {
      'Escapadas y Cultura al Aire Libre': 'Escapadas y actividades al aire libre',
      'Corredores Automotrices Estratégicos': 'Corredores de movilidad y actividad automotriz',
      'Entornos Residenciales y de Abasto Diario': 'Zonas residenciales y de consumo cotidiano',
    };
    const updatedTerritorios = (rawCi?.geo_intelligence?.territorios || []).map((t: any) => {
      const baseName = (t?.nombre || '').split(' + ')[0].trim();
      const mapped = oppTitleMap[baseName];
      return mapped ? { ...t, nombre: mapped } : t;
    });
    const fordCiData: CreativeIntelligenceData = {
      ...rawCi,
      geo_intelligence: rawCi?.geo_intelligence
        ? {
            ...rawCi.geo_intelligence,
            resumen_ejecutivo:
              'Para Ford Explorer en México, analizamos cómo los distintos entornos y dinámicas territoriales se relacionan con el mensaje de aventura, exploración familiar y funcionalidad del vehículo.\n\nIdentificamos territorios donde esta propuesta puede conectar con las audiencias, desde destinos de naturaleza y espacios recreativos hasta zonas residenciales y corredores de movilidad.\n\nEstos hallazgos permiten orientar las oportunidades de adaptación creativa según el contexto de cada ubicación.',
            territorios: updatedTerritorios,
          }
        : rawCi?.geo_intelligence,
    };
    return {
      id: 'ford_explorer_mx' as DemoScenarioId,
      label: 'Ford Explorer · México (DEMO · JSON real)',
      brandName: ((fordExplorerRaw as any)?.ciData?.meta?.brand || 'Ford').trim(),
      campaignName: (fordExplorerRaw as any)?.ciData?.meta?.campaign || 'Ford Explorer',
      campaignObjective: (fordExplorerRaw as any)?.ciData?.meta?.objective || 'awareness',
      country: (fordExplorerRaw as any)?.ciData?.meta?.country || 'México',
      videoPath: LOCAL_VIDEO,
      thumbnail: `${THUMB_BASE}/4.jpg`,
      avSegments: [],
      ciData: fordCiData,
      geoP75Result: (fordExplorerRaw as any)?.ciData?.geokey_p75 || null,
    };
  })(),
};
