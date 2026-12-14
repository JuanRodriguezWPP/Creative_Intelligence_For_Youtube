/**
 * Catálogo maestro de las 13 macro-categorías de Overture Maps (Places + Base Land Use)
 * mapeadas 1-a-1 a las columnas numéricas de la tabla SQL/BigQuery de 68 columnas.
 *
 * Cero reglas hardcodeadas por marca y cero pesos arbitrarios: la selección de qué categorías
 * aplican a cada campaña la realiza dinámicamente Vertex AI leyendo el video + brief.
 */

import { OvertureGeoKeyRecord } from './geo.types';

export interface OpportunityAxisConfig {
  id: string;
  shortLabel: string;
  displayName: string;
  description: string;
  /** Columnas exactas de Overture Maps (Places / Uso de Suelo) medidas por este eje. */
  overtureColumns: string[];
  /** Mínimo de POIs del eje para considerar señal válida. */
  minPoiCount: number;
  /** Extrae el conteo de POIs del eje desde las 68 columnas de Overture. */
  getPoiCount: (r: OvertureGeoKeyRecord) => number;
  /** Opcional: conteo de polígonos de uso de suelo (Base Land Use) para ejes con vía territorial. */
  getLandUseCount?: (r: OvertureGeoKeyRecord) => number;
  /** Mínimo de polígonos de uso de suelo si aplica vía territorial. */
  minLandUseCount?: number;
  /** Si true, la vía POI requiere además que el share corporativo esté por debajo de P75 (ej. Residencial puro). */
  excludeCorporatePeakOnPoiPath?: boolean;
  /** Si true, la vía Land Use requiere que share POI sea null o >= P50 (ej. Parques/Escapada). */
  requireMedianShareOnLandUsePath?: boolean;
}

export const MASTER_OPPORTUNITY_AXES: Record<string, OpportunityAxisConfig> = {
  OP1_EJECUTIVA_CORP: {
    id: 'OP1_EJECUTIVA_CORP',
    shortLabel: 'Ejecutiva y Corporativa',
    displayName: 'Zonas Corporativas y Servicios Profesionales',
    description: 'Alta presencia de oficinas, servicios profesionales y centros de negocios.',
    overtureColumns: ['cantidad_oficinas_y_servicios_profesionales'],
    minPoiCount: 10,
    getPoiCount: r => r.cantidad_oficinas_y_servicios_profesionales,
  },
  OP2_ADQUISICION_AUTO: {
    id: 'OP2_ADQUISICION_AUTO',
    shortLabel: 'Sector Automotriz',
    displayName: 'Zonas Automotrices, Concesionarios y Talleres',
    description: 'Alta presencia de concesionarios, talleres especializados y estaciones de servicio.',
    overtureColumns: ['cantidad_agencias_talleres_y_gasolineras'],
    minPoiCount: 5,
    getPoiCount: r => r.cantidad_agencias_talleres_y_gasolineras,
  },
  OP3_RESIDENCIAL_CONFORT: {
    id: 'OP3_RESIDENCIAL_CONFORT',
    shortLabel: 'Residencial y Hogar',
    displayName: 'Zonas Residenciales y Compras Diarias',
    description: 'Áreas habitacionales consolidadas con supermercados y tiendas de conveniencia para compras cotidianas.',
    overtureColumns: ['cantidad_supermercados_abarrotes_y_conveniencia', 'zonas_suelo_habitacional_residencial'],
    minPoiCount: 8,
    getPoiCount: r => r.cantidad_supermercados_abarrotes_y_conveniencia,
    getLandUseCount: r => r.zonas_suelo_habitacional_residencial,
    minLandUseCount: 3,
    excludeCorporatePeakOnPoiPath: true,
  },
  OP4_ESCAPADA_CULTURA: {
    id: 'OP4_ESCAPADA_CULTURA',
    shortLabel: 'Aire Libre, Deporte y Cultura',
    displayName: 'Parques, Deporte y Espacios Culturales',
    description: 'Áreas verdes, clubes deportivos, museos y espacios de entretenimiento y fin de semana.',
    overtureColumns: [
      'cantidad_deporte_y_recreacion',
      'cantidad_museos_y_sitios_culturales',
      'cantidad_cines_arte_y_entretenimiento',
      'zonas_suelo_parques_y_areas_verdes',
      'zonas_suelo_recreativo_y_deportivo',
    ],
    minPoiCount: 6,
    getPoiCount: r =>
      r.cantidad_deporte_y_recreacion +
      r.cantidad_museos_y_sitios_culturales +
      r.cantidad_cines_arte_y_entretenimiento,
    getLandUseCount: r => r.zonas_suelo_parques_y_areas_verdes + r.zonas_suelo_recreativo_y_deportivo,
    minLandUseCount: 10,
    requireMedianShareOnLandUsePath: true,
  },
  AX_COMERCIO_RETAIL: {
    id: 'AX_COMERCIO_RETAIL',
    shortLabel: 'Comercio y Retail',
    displayName: 'Zonas Comerciales y Centros de Compras',
    description: 'Alta presencia de tiendas, centros comerciales y puntos de venta retail.',
    overtureColumns: ['cantidad_comercio_y_tiendas', 'zonas_suelo_urbano_y_comercial'],
    minPoiCount: 12,
    getPoiCount: r => r.cantidad_comercio_y_tiendas,
    getLandUseCount: r => r.zonas_suelo_urbano_y_comercial,
    minLandUseCount: 5,
  },
  AX_GASTRONOMIA: {
    id: 'AX_GASTRONOMIA',
    shortLabel: 'Gastronomía y Restaurantes',
    displayName: 'Zonas Gastronómicas, Cafeterías y Restaurantes',
    description: 'Alta presencia de restaurantes, cafeterías, bares y oferta gastronómica.',
    overtureColumns: ['cantidad_restaurantes_y_bebidas'],
    minPoiCount: 10,
    getPoiCount: r => r.cantidad_restaurantes_y_bebidas,
  },
  AX_SALUD_HOSPITALES: {
    id: 'AX_SALUD_HOSPITALES',
    shortLabel: 'Salud y Clínicas',
    displayName: 'Zonas de Salud, Clínicas, Hospitales y Farmacias',
    description: 'Alta presencia de hospitales, clínicas, laboratorios y farmacias.',
    overtureColumns: ['cantidad_salud_clinicas_y_hospitales', 'zonas_suelo_hospitalario_y_medico'],
    minPoiCount: 6,
    getPoiCount: r => r.cantidad_salud_clinicas_y_hospitales,
    getLandUseCount: r => r.zonas_suelo_hospitalario_y_medico,
    minLandUseCount: 2,
  },
  AX_TRANSPORTE_MOVILIDAD: {
    id: 'AX_TRANSPORTE_MOVILIDAD',
    shortLabel: 'Transporte y Movilidad',
    displayName: 'Puntos de Transporte, Terminales y Alto Tránsito',
    description: 'Estaciones, terminales y puntos de alta circulación y conectividad diaria.',
    overtureColumns: ['cantidad_transporte_y_movilidad'],
    minPoiCount: 6,
    getPoiCount: r => r.cantidad_transporte_y_movilidad,
  },
  AX_EDUCACION_CAMPUS: {
    id: 'AX_EDUCACION_CAMPUS',
    shortLabel: 'Educación y Campus',
    displayName: 'Zonas Educativas, Colegios y Universidades',
    description: 'Alta presencia de colegios, instituciones educativas, universidades y campus.',
    overtureColumns: ['cantidad_escuelas_y_universidades', 'zonas_suelo_campus_y_escuelas'],
    minPoiCount: 5,
    getPoiCount: r => r.cantidad_escuelas_y_universidades,
    getLandUseCount: r => r.zonas_suelo_campus_y_escuelas,
    minLandUseCount: 3,
  },
  AX_HOTELES_TURISMO: {
    id: 'AX_HOTELES_TURISMO',
    shortLabel: 'Hotelería y Turismo',
    displayName: 'Zonas Hoteleras, Hospedaje y Turismo',
    description: 'Alta presencia de hoteles, hospedaje y circuitos turísticos.',
    overtureColumns: ['cantidad_hoteles_y_hospedaje'],
    minPoiCount: 4,
    getPoiCount: r => r.cantidad_hoteles_y_hospedaje,
  },
  AX_GOBIERNO_COMUNIDAD: {
    id: 'AX_GOBIERNO_COMUNIDAD',
    shortLabel: 'Gobierno y Comunidad',
    displayName: 'Centros Cívicos, Gobierno y Servicios Comunitarios',
    description: 'Oficinas públicas, centros comunitarios e instituciones cívicas.',
    overtureColumns: ['cantidad_oficinas_gobierno_y_comunidad'],
    minPoiCount: 5,
    getPoiCount: r => r.cantidad_oficinas_gobierno_y_comunidad,
  },
  AX_BELLEZA_BIENESTAR: {
    id: 'AX_BELLEZA_BIENESTAR',
    shortLabel: 'Belleza y Bienestar',
    displayName: 'Zonas de Belleza, Spa y Cuidado Personal',
    description: 'Alta presencia de salones, spas y servicios de estilo de vida y bienestar.',
    overtureColumns: ['cantidad_belleza_y_cuidado_personal'],
    minPoiCount: 8,
    getPoiCount: r => r.cantidad_belleza_y_cuidado_personal,
  },
  AX_FINANZAS_BANCOS: {
    id: 'AX_FINANZAS_BANCOS',
    shortLabel: 'Finanzas y Banca',
    displayName: 'Zonas Bancarias y Servicios Financieros',
    description: 'Alta presencia de bancos, sucursales financieras y aseguradoras.',
    overtureColumns: ['cantidad_bancos_cajeros_y_finanzas'],
    minPoiCount: 4,
    getPoiCount: r => r.cantidad_bancos_cajeros_y_finanzas,
  },
};

export function getMasterAxesList(): OpportunityAxisConfig[] {
  return Object.values(MASTER_OPPORTUNITY_AXES);
}

/** Resumen compacto del catálogo de 13 categorías de Overture para el selector semántico en Vertex AI. */
export function getCatalogSummaryForAi(): Array<{
  id: string;
  nombre: string;
  descripcion: string;
  columnas_overture: string[];
}> {
  return getMasterAxesList().map(ax => ({
    id: ax.id,
    nombre: ax.displayName,
    descripcion: ax.description,
    columnas_overture: ax.overtureColumns,
  }));
}
