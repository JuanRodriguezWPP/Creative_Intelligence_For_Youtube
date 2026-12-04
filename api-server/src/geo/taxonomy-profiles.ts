/**
 * Catálogo maestro de las 14+ macro-categorías de Overture Maps y perfiles de ejes
 * de oportunidad por vertical/campaña (0 pesos arbitrarios, solo selección semántica).
 */

import { OvertureGeoKeyRecord } from './geo.types';

export interface OpportunityAxisConfig {
  id: string;
  shortLabel: string;
  displayName: string;
  description: string;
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

/**
 * Catálogo maestro completo (cubre las 12 macro-categorías raíz de Overture + sub-ejes
 * estratégicos Automotriz y Bancos/Finanzas + Uso de Suelo).
 */
export const MASTER_OPPORTUNITY_AXES: Record<string, OpportunityAxisConfig> = {
  // ── 4 Ejes validados en prueba metodológica Ford Explorer (Automotriz) ──
  OP1_EJECUTIVA_CORP: {
    id: 'OP1_EJECUTIVA_CORP',
    shortLabel: 'Ejecutiva / Corporativo',
    displayName: 'Distritos Corporativos y Servicios Profesionales',
    description: 'Concentración sobresaliente de oficinas, servicios profesionales y centros de negocios.',
    minPoiCount: 10,
    getPoiCount: r => r.cantidad_oficinas_y_servicios_profesionales,
  },
  OP2_ADQUISICION_AUTO: {
    id: 'OP2_ADQUISICION_AUTO',
    shortLabel: 'Corredor Automotriz',
    displayName: 'Agencias, Talleres y Estaciones Automotrices',
    description: 'Alta concentración de concesionarios, talleres especializados y gasolineras.',
    minPoiCount: 5,
    getPoiCount: r => r.cantidad_agencias_talleres_y_gasolineras,
  },
  OP3_RESIDENCIAL_CONFORT: {
    id: 'OP3_RESIDENCIAL_CONFORT',
    shortLabel: 'Residencial y Hogar',
    displayName: 'Entorno Residencial Consolidado y Abasto Diario',
    description: 'Zonas habitacionales consolidadas y corredores de supermercados/abasto cotidiano.',
    minPoiCount: 8,
    getPoiCount: r => r.cantidad_supermercados_abarrotes_y_conveniencia,
    getLandUseCount: r => r.zonas_suelo_habitacional_residencial,
    minLandUseCount: 3,
    excludeCorporatePeakOnPoiPath: true,
  },
  OP4_ESCAPADA_CULTURA: {
    id: 'OP4_ESCAPADA_CULTURA',
    shortLabel: 'Aventura, Deporte y Cultura',
    displayName: 'Parques, Clubes Deportivos y Entorno Cultural',
    description: 'Áreas verdes, clubes deportivos, museos y espacios de entretenimiento/fin de semana.',
    minPoiCount: 6,
    getPoiCount: r =>
      r.cantidad_deporte_y_recreacion +
      r.cantidad_museos_y_sitios_culturales +
      r.cantidad_cines_arte_y_entretenimiento,
    getLandUseCount: r => r.zonas_suelo_parques_y_areas_verdes + r.zonas_suelo_recreativo_y_deportivo,
    minLandUseCount: 10,
    requireMedianShareOnLandUsePath: true,
  },

  // ── Ejes Ampliados del Catálogo Maestro (13+ Macro-Categorías LATAM) ──
  AX_COMERCIO_RETAIL: {
    id: 'AX_COMERCIO_RETAIL',
    shortLabel: 'Comercio y Retail',
    displayName: 'Corredores Comerciales y Tiendas',
    description: 'Concentración comercial de tiendas, centros comerciales y puntos de venta retail.',
    minPoiCount: 12,
    getPoiCount: r => r.cantidad_comercio_y_tiendas,
    getLandUseCount: r => r.zonas_suelo_urbano_y_comercial,
    minLandUseCount: 5,
  },
  AX_GASTRONOMIA: {
    id: 'AX_GASTRONOMIA',
    shortLabel: 'Gastronomía y Restaurantes',
    displayName: 'Polos Gastronómicos, Cafeterías y Restaurantes',
    description: 'Alta densidad de restaurantes, cafeterías, bares y oferta gastronómica.',
    minPoiCount: 10,
    getPoiCount: r => r.cantidad_restaurantes_y_bebidas,
  },
  AX_SALUD_HOSPITALES: {
    id: 'AX_SALUD_HOSPITALES',
    shortLabel: 'Salud y Clínicas',
    displayName: 'Distritos de Salud, Clínicas, Hospitales y Farmacias',
    description: 'Concentración de hospitales, clínicas, laboratorios y farmacias.',
    minPoiCount: 6,
    getPoiCount: r => r.cantidad_salud_clinicas_y_hospitales,
    getLandUseCount: r => r.zonas_suelo_hospitalario_y_medico,
    minLandUseCount: 2,
  },
  AX_TRANSPORTE_MOVILIDAD: {
    id: 'AX_TRANSPORTE_MOVILIDAD',
    shortLabel: 'Transporte y Movilidad',
    displayName: 'Nodos de Transporte, Terminales y Alta Movilidad',
    description: 'Puntos de alto tránsito, estaciones, terminales y logística de transporte.',
    minPoiCount: 6,
    getPoiCount: r => r.cantidad_transporte_y_movilidad,
  },
  AX_EDUCACION_CAMPUS: {
    id: 'AX_EDUCACION_CAMPUS',
    shortLabel: 'Educación y Campus',
    displayName: 'Zonas Escolares, Colegios y Universidades',
    description: 'Alta densidad de planteles educativos, universidades y campus.',
    minPoiCount: 5,
    getPoiCount: r => r.cantidad_escuelas_y_universidades,
    getLandUseCount: r => r.zonas_suelo_campus_y_escuelas,
    minLandUseCount: 3,
  },
  AX_HOTELES_TURISMO: {
    id: 'AX_HOTELES_TURISMO',
    shortLabel: 'Hotelería y Turismo',
    displayName: 'Zonas Hoteleras, Hospedaje y Turismo',
    description: 'Concentración de hoteles, hospedaje y circuitos turísticos.',
    minPoiCount: 4,
    getPoiCount: r => r.cantidad_hoteles_y_hospedaje,
  },
  AX_GOBIERNO_COMUNIDAD: {
    id: 'AX_GOBIERNO_COMUNIDAD',
    shortLabel: 'Gobierno y Comunidad',
    displayName: 'Centros Cívicos, Gobierno y Servicios Comunitarios',
    description: 'Oficinas públicas, centros comunitarios e instituciones cívicas.',
    minPoiCount: 5,
    getPoiCount: r => r.cantidad_oficinas_gobierno_y_comunidad,
  },
  AX_BELLEZA_BIENESTAR: {
    id: 'AX_BELLEZA_BIENESTAR',
    shortLabel: 'Belleza y Bienestar',
    displayName: 'Servicios de Belleza, Spa y Cuidado Personal',
    description: 'Alta densidad de salones, spas y servicios de estilo de vida y bienestar.',
    minPoiCount: 8,
    getPoiCount: r => r.cantidad_belleza_y_cuidado_personal,
  },
  AX_FINANZAS_BANCOS: {
    id: 'AX_FINANZAS_BANCOS',
    shortLabel: 'Finanzas y Banca',
    displayName: 'Corredores Bancarios y Servicios Financieros',
    description: 'Concentración de bancos, sucursales financieras y aseguradoras.',
    minPoiCount: 4,
    getPoiCount: r => r.cantidad_bancos_cajeros_y_finanzas,
  },
};

export const INDUSTRY_PROFILES: Record<string, string[]> = {
  automotive_suv: [
    'OP1_EJECUTIVA_CORP',
    'OP2_ADQUISICION_AUTO',
    'OP3_RESIDENCIAL_CONFORT',
    'OP4_ESCAPADA_CULTURA',
  ],
  retail_cpg: [
    'AX_COMERCIO_RETAIL',
    'AX_GASTRONOMIA',
    'OP3_RESIDENCIAL_CONFORT',
    'AX_EDUCACION_CAMPUS',
  ],
  health_pharma: [
    'AX_SALUD_HOSPITALES',
    'OP3_RESIDENCIAL_CONFORT',
    'AX_TRANSPORTE_MOVILIDAD',
    'AX_GOBIERNO_COMUNIDAD',
  ],
  finance_banking: [
    'OP1_EJECUTIVA_CORP',
    'AX_FINANZAS_BANCOS',
    'AX_COMERCIO_RETAIL',
    'OP3_RESIDENCIAL_CONFORT',
  ],
  travel_hospitality: [
    'AX_HOTELES_TURISMO',
    'AX_TRANSPORTE_MOVILIDAD',
    'OP4_ESCAPADA_CULTURA',
    'AX_GASTRONOMIA',
  ],
  beauty_lifestyle: [
    'AX_BELLEZA_BIENESTAR',
    'AX_COMERCIO_RETAIL',
    'AX_GASTRONOMIA',
    'OP3_RESIDENCIAL_CONFORT',
  ],
  universal_latam: [
    'OP1_EJECUTIVA_CORP',
    'AX_COMERCIO_RETAIL',
    'AX_GASTRONOMIA',
    'OP3_RESIDENCIAL_CONFORT',
    'OP4_ESCAPADA_CULTURA',
    'AX_SALUD_HOSPITALES',
    'AX_TRANSPORTE_MOVILIDAD',
    'AX_EDUCACION_CAMPUS',
  ],
};

/**
 * Resuelve el perfil de ejes activos según los datos de campaña o selección explícita.
 */
export function resolveProfileAndAxes(params: {
  industryProfile?: string;
  activeAxes?: string[];
  brandName?: string;
  campaignName?: string;
}): { profileName: string; axes: OpportunityAxisConfig[] } {
  if (params.activeAxes && params.activeAxes.length > 0) {
    const selected = params.activeAxes
      .map(id => MASTER_OPPORTUNITY_AXES[id])
      .filter((a): a is OpportunityAxisConfig => Boolean(a));
    if (selected.length > 0) {
      return { profileName: params.industryProfile || 'custom', axes: selected };
    }
  }

  let profileKey = params.industryProfile || '';
  if (!profileKey || !INDUSTRY_PROFILES[profileKey]) {
    const text = `${params.brandName || ''} ${params.campaignName || ''}`.toLowerCase();
    if (/ford|explorer|mazda|toyota|nissan|chevrolet|honda|kia|hyundai|vw|volkswagen|bmw|audi|mercedes|suv|auto|vehiculo|camioneta|motor/.test(text)) {
      profileKey = 'automotive_suv';
    } else if (/farma|salud|clinic|hospit|medic|pfizer|bayer|sanofi|roche/.test(text)) {
      profileKey = 'health_pharma';
    } else if (/banco|bank|bbva|santander|banamex|banorte|hsbc|nubank|fintech|seguro|credit/.test(text)) {
      profileKey = 'finance_banking';
    } else if (/hotel|viaje|aerolin|aeromexico|avianca|latam|turis|resort|airbnb/.test(text)) {
      profileKey = 'travel_hospitality';
    } else if (/belleza|beauty|loreal|cosmet|spa|skincare|shampoo/.test(text)) {
      profileKey = 'beauty_lifestyle';
    } else if (/coca|pepsi|bimbo|nestle|walmart|oxxo|super|bebida|snack|retail|tienda|consumo/.test(text)) {
      profileKey = 'retail_cpg';
    } else {
      profileKey = 'universal_latam';
    }
  }

  const axisIds = INDUSTRY_PROFILES[profileKey] || INDUSTRY_PROFILES.universal_latam;
  return {
    profileName: profileKey,
    axes: axisIds.map(id => MASTER_OPPORTUNITY_AXES[id]).filter(Boolean),
  };
}
