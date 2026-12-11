/**
 * Tipos e interfaces del módulo GeoKey Intelligence (68 columnas SQL + Motor P75/P50).
 */

/** Lista ordenada de las exactamente 68 columnas almacenadas en la DB SQL por país. */
export const OVERTURE_68_COLUMNS = [
  'country_code',
  'geokey',
  'estado',
  'municipio',
  'latitud_centro_hexagono',
  'longitud_centro_hexagono',
  'nivel_resolucion_h3',
  'area_hexagono_km2',
  'poblacion_adultos_total',
  'densidad_adultos_por_km2',
  'estrato_socioeconomico_amai',
  'gasto_promedio_estimado',
  'total_negocios_y_lugares',
  'densidad_negocios_por_km2',
  'confianza_promedio_datos_overture',
  'total_sucursales_de_marca_o_cadena',
  'cantidad_comercio_y_tiendas',
  'porcentaje_comercio_y_tiendas',
  'cantidad_restaurantes_y_bebidas',
  'porcentaje_restaurantes_y_bebidas',
  'cantidad_oficinas_y_servicios_profesionales',
  'porcentaje_oficinas_y_servicios_profesionales',
  'cantidad_belleza_y_cuidado_personal',
  'porcentaje_belleza_y_cuidado_personal',
  'cantidad_salud_clinicas_y_hospitales',
  'porcentaje_salud_clinicas_y_hospitales',
  'cantidad_transporte_y_movilidad',
  'porcentaje_transporte_y_movilidad',
  'cantidad_escuelas_y_universidades',
  'porcentaje_escuelas_y_universidades',
  'cantidad_deporte_y_recreacion',
  'porcentaje_deporte_y_recreacion',
  'cantidad_museos_y_sitios_culturales',
  'porcentaje_museos_y_sitios_culturales',
  'cantidad_oficinas_gobierno_y_comunidad',
  'porcentaje_oficinas_gobierno_y_comunidad',
  'cantidad_cines_arte_y_entretenimiento',
  'porcentaje_cines_arte_y_entretenimiento',
  'cantidad_hoteles_y_hospedaje',
  'porcentaje_hoteles_y_hospedaje',
  'cantidad_agencias_talleres_y_gasolineras',
  'cantidad_bancos_cajeros_y_finanzas',
  'cantidad_supermercados_abarrotes_y_conveniencia',
  'cantidad_restaurantes_cafeterias_y_comida_rapida',
  'cantidad_farmacias_consultorios_y_laboratorios',
  'sector_principal_del_hexagono',
  'cantidad_en_sector_principal',
  'tipo_negocio_mas_frecuente_1',
  'cantidad_tipo_negocio_1',
  'tipo_negocio_mas_frecuente_2',
  'cantidad_tipo_negocio_2',
  'tipo_negocio_mas_frecuente_3',
  'cantidad_tipo_negocio_3',
  'principales_marcas_y_cadenas_presentes',
  'ejemplos_nombres_negocios_reales',
  'total_zonas_uso_de_suelo_mapeadas',
  'zonas_suelo_habitacional_residencial',
  'zonas_suelo_parques_y_areas_verdes',
  'zonas_suelo_recreativo_y_deportivo',
  'zonas_suelo_campus_y_escuelas',
  'zonas_suelo_urbano_y_comercial',
  'zonas_suelo_agricola_y_cultivo',
  'zonas_suelo_hospitalario_y_medico',
  'uso_de_suelo_predominante',
  'cantidad_zonas_uso_predominante',
  'detalle_todos_los_usos_de_suelo',
  'version_datos_overture_maps',
  'metodo_geolocalizacion_aplicado',
] as const;

export type OvertureColumnName = (typeof OVERTURE_68_COLUMNS)[number];

/** Registro completo de 68 columnas en la tabla SQL `overture_geokeys_catalog`. */
export interface OvertureGeoKeyRecord {
  country_code: string;
  geokey: string;
  estado: string | null;
  municipio: string | null;
  latitud_centro_hexagono: number | null;
  longitud_centro_hexagono: number | null;
  nivel_resolucion_h3: number | null;
  area_hexagono_km2: number | null;
  poblacion_adultos_total: number | null;
  densidad_adultos_por_km2: number | null;
  estrato_socioeconomico_amai: string | null;
  gasto_promedio_estimado: number | null;
  total_negocios_y_lugares: number;
  densidad_negocios_por_km2: number;
  confianza_promedio_datos_overture: number | null;
  total_sucursales_de_marca_o_cadena: number;
  cantidad_comercio_y_tiendas: number;
  porcentaje_comercio_y_tiendas: number;
  cantidad_restaurantes_y_bebidas: number;
  porcentaje_restaurantes_y_bebidas: number;
  cantidad_oficinas_y_servicios_profesionales: number;
  porcentaje_oficinas_y_servicios_profesionales: number;
  cantidad_belleza_y_cuidado_personal: number;
  porcentaje_belleza_y_cuidado_personal: number;
  cantidad_salud_clinicas_y_hospitales: number;
  porcentaje_salud_clinicas_y_hospitales: number;
  cantidad_transporte_y_movilidad: number;
  porcentaje_transporte_y_movilidad: number;
  cantidad_escuelas_y_universidades: number;
  porcentaje_escuelas_y_universidades: number;
  cantidad_deporte_y_recreacion: number;
  porcentaje_deporte_y_recreacion: number;
  cantidad_museos_y_sitios_culturales: number;
  porcentaje_museos_y_sitios_culturales: number;
  cantidad_oficinas_gobierno_y_comunidad: number;
  porcentaje_oficinas_gobierno_y_comunidad: number;
  cantidad_cines_arte_y_entretenimiento: number;
  porcentaje_cines_arte_y_entretenimiento: number;
  cantidad_hoteles_y_hospedaje: number;
  porcentaje_hoteles_y_hospedaje: number;
  cantidad_agencias_talleres_y_gasolineras: number;
  cantidad_bancos_cajeros_y_finanzas: number;
  cantidad_supermercados_abarrotes_y_conveniencia: number;
  cantidad_restaurantes_cafeterias_y_comida_rapida: number;
  cantidad_farmacias_consultorios_y_laboratorios: number;
  sector_principal_del_hexagono: string | null;
  cantidad_en_sector_principal: number;
  tipo_negocio_mas_frecuente_1: string | null;
  cantidad_tipo_negocio_1: number;
  tipo_negocio_mas_frecuente_2: string | null;
  cantidad_tipo_negocio_2: number;
  tipo_negocio_mas_frecuente_3: string | null;
  cantidad_tipo_negocio_3: number;
  principales_marcas_y_cadenas_presentes: string | null;
  ejemplos_nombres_negocios_reales: string | null;
  total_zonas_uso_de_suelo_mapeadas: number;
  zonas_suelo_habitacional_residencial: number;
  zonas_suelo_parques_y_areas_verdes: number;
  zonas_suelo_recreativo_y_deportivo: number;
  zonas_suelo_campus_y_escuelas: number;
  zonas_suelo_urbano_y_comercial: number;
  zonas_suelo_agricola_y_cultivo: number;
  zonas_suelo_hospitalario_y_medico: number;
  uso_de_suelo_predominante: string | null;
  cantidad_zonas_uso_predominante: number;
  detalle_todos_los_usos_de_suelo: string | null;
  version_datos_overture_maps: string | null;
  metodo_geolocalizacion_aplicado: string | null;
}

export interface CountrySyncLog {
  sync_id: string;
  country_code: string;
  overture_release: string;
  geokeys_synced: number;
  status: 'running' | 'completed' | 'failed';
  source_description?: string;
  started_at: string;
  finished_at?: string;
}

export interface CountryCatalogStats {
  country_code: string;
  total_geokeys: number;
  latest_release: string | null;
}

/** Fila de entrada enviada por la campaña (CSV de Audience Builder). */
export interface CampaignGeoInputRow {
  geokey: string;
  estado?: string;
  municipio?: string;
  adults?: number;
  estrato?: string;
  lat?: number;
  lng?: number;
}

export type MasterDiagnosticCode =
  | 'CON_OPORTUNIDAD_ACTIVA'
  | 'U1_SIN_COBERTURA_API'
  | 'U2_BAJA_DENSIDAD_MUESTRAL'
  | 'U3_ENTORNO_RURAL_AGRICOLA'
  | 'U4_URBANO_COMUN_SIN_PICO_P75';

export interface OpportunityAxisIdMap {
  id: string;
  shortLabel: string;
  displayName: string;
  description: string;
}

export interface ClassifiedGeoKeyRow {
  geokey: string;
  country_code: string;
  estado: string;
  municipio: string;
  lat: number;
  lng: number;
  area_km2: number;
  adults: number;
  estrato: string;
  es_prioridad_estrato: boolean;
  tiene_oportunidad: boolean;
  decision_oportunidad: 'SI_OPORTUNIDAD' | 'NO_VIDEO_MASTER';
  num_oportunidades: number;
  oportunidades_detectadas: string[];
  oportunidad_principal: string;
  pieza_video_asignada: string;
  diagnostico_master: MasterDiagnosticCode;
  evidencia_matematica_p75: string;
  declaracion_por_que: string;
  total_pois: number;
  total_land_use: number;
  sector_principal: string | null;
  uso_suelo_predominante: string | null;
  marcas_reales: string;
  ejemplos_negocios: string;
  enrichment_source: 'db_catalog' | 'missing_in_db';
}

export interface OpportunityTerritoryGroup {
  territorio_id: string;
  opportunity_id: string;
  nombre: string;
  descripcion: string;
  total_geokeys_total: number;
  total_geokeys_principal: number;
  geokeys_prioridad_estrato: number;
  audiencia_adultos: number;
  coordenada_central: string;
  top_municipios: Array<{
    estado: string;
    municipio: string;
    geokeys: number;
    adultos: number;
    total_municipio_geokeys?: number;
    afinidad_pct?: number;
  }>;
  top_marcas: string[];
  ejemplos_negocios: string[];
  hexagons: string[];
  zone_details?: Array<{
    geokey: string;
    municipio: string;
    estado: string;
    adults: number;
    lat: number;
    lng: number;
    lugares: string;
    motivo: string;
  }>;
  umbral_p75_resumen: string;
}

export interface GeoClassifyRequest {
  country: string;
  /** Lista de uno o más países seleccionados (ej. ["MX", "CO"] o ["México", "Colombia"]). */
  countries?: string[];
  campaignName?: string;
  brandName?: string;
  /** Análisis del video (Paso 3 - Video Intelligence) para selección dinámica de categorías Overture. */
  videoContext?: Record<string, any>;
  /** Brief y contexto de campaña del formulario para selección dinámica de categorías Overture. */
  campaignContext?: Record<string, any>;
  activeAxes?: string[];
  targetEstratos?: string[];
  quantile?: number; // Default 0.75 (P75)
  rows: CampaignGeoInputRow[];
}

export interface SelectedAxisRationale {
  id: string;
  shortLabel: string;
  displayName: string;
  reason: string;
}

export interface GeoClassifyResponse {
  country_code: string;
  country_codes: string[];
  country_name: string;
  selection_mode: 'ai_video_context' | 'explicit_axes' | 'all_catalog_fallback';
  selection_rationale: string;
  selected_axes: SelectedAxisRationale[];
  quantile: number;
  overture_release: string;
  summary: {
    total_geokeys: number;
    geokeys_eliminados: 0;
    si_oportunidad: number;
    si_oportunidad_pct: number;
    video_master: number;
    video_master_pct: number;
    prioridad_estrato_en_oportunidad: number;
    target_estratos: string[];
    cobertura_db: {
      encontrados_en_db: number;
      faltantes_en_db: number;
      cobertura_pct: number;
    };
    desglose_master: {
      U1_SIN_COBERTURA_API: number;
      U2_BAJA_DENSIDAD_MUESTRAL: number;
      U3_ENTORNO_RURAL_AGRICOLA: number;
      U4_URBANO_COMUN_SIN_PICO_P75: number;
    };
    conteo_por_oportunidad: Record<string, { total: number; principal: number }>;
  };
  thresholds_p75_p50: Record<string, { p75: number; p50: number }>;
  opportunities: OpportunityTerritoryGroup[];
  missing_geokeys_sample: string[];
  /** CSV limpio listo para Ad Server (Camilo) con el 100% de las GeoKeys (0 eliminados). */
  csv_ad_server_content?: string;
  classified_sample: ClassifiedGeoKeyRow[];
  classified_rows?: ClassifiedGeoKeyRow[];
}
