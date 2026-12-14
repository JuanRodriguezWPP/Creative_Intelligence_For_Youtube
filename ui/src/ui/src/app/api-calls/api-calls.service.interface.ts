/**
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *       https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { Observable } from 'rxjs';

/** Supported video aspect ratios. */
export type FormatType = '16:9' | '9:16' | '1:1' | '3:4' | '4:3';
/** Supported audio overlay types. */
export type OverlayType =
  | 'variant_start'
  | 'variant_end'
  | 'video_start'
  | 'video_end';
/** Supported ABCD business objective types. */
export type AbcdType = 'awareness' | 'consideration' | 'action' | 'shorts';
/** Represents an ABCD business objective configuration. */
export type AbcdBusinessObjective = {
  displayName: string;
  value: string;
  promptPart: string;
};
/** Map of ABCD business objectives. */
export type AbcdBusinessObjectives = Map<AbcdType, AbcdBusinessObjective>;

/** Brand and client configuration parameters for prompt personalization. */
export interface BrandParams {
  /** Commercial name of the brand (e.g., "Coca-Cola") */
  brandName: string;
  /** Legal or commercial name of the advertiser (e.g., "The Coca-Cola Company") */
  advertiserName?: string;
  /** Target country or market (e.g., "Mexico", "Global") */
  country?: string;
  /** Primary brand color in hex format (e.g., "#FF0000") */
  brandColor: string;
  /** Secondary brand color in hex format (e.g., "#00FF00") */
  brandColor2?: string;
  /** Tertiary brand color in hex format (e.g., "#0000FF") */
  brandColor3?: string;
  /** Communication tone guidelines (e.g., "Inspiring and close, avoid formal language") */
  communicationTone: string;
}

/** Settings for generating video variants. */
export interface GenerationSettings {
  prompt: string;
  evalPrompt: string;
  duration: number;
  demandGenAssets: boolean;
  shortenVideo: boolean;
  /** Flag to indicate if we are analyzing the full original video instead of generating variants. */
  fullVideoAnalysis?: boolean;
  /** Optional brand parameters injected into generation prompts. */
  brandParams?: BrandParams;
  campaignContext?: any;
}

/** Represents an audio/video segment. */
export interface AvSegment {
  av_segment_id: string;
  start_s: number;
  end_s: number;
  selected?: boolean;
  splitting?: boolean;
  played?: boolean;
  segment_screenshot_uri?: string;
  segment_uri?: string;
}

export interface AbcdInsightCard {
  hallazgo: string;
  valor: string;
  accion: string;
}

/** Response structure for variant generation. */
export interface GenerateVariantsResponse {
  combo_id: number;
  title: string;
  scenes: string[];
  av_segments: AvSegment[];
  description: string;
  score: number;
  abcd: {
    attention: AbcdInsightCard;
    branding: AbcdInsightCard;
    connection: AbcdInsightCard;
    direction: AbcdInsightCard;
  };
  abcd_dimensiones?: {
    attention_score: number;
    branding_score: number;
    connection_score: number;
    direction_score: number;
  };
  duration: string;
  variants?: VariantFormats;
  render_settings?: RenderSettings;
  images?: VariantImageAssets;
  texts?: VariantTextAsset[];
  original_format?: FormatType;
  strengths?: string[];
  weaknesses?: string[];
  insight_principal?: string;
  proyeccion_impacto?: string;
  formatos_wpp_sugeridos?: string[];
  creative_signals?: string[];
  elementos_visuales?: {
    producto?: string;
    branding?: string;
    messaging?: string;
  };
  scenes_and_moments?: {
    momentos_relevantes: string[];
    estructura_del_video: string;
    elementos_detectados: string[];
  };
}

/** Response structure for YouTube Content Ideas. */
export interface YoutubeIdeaItem {
  title: string;
  description: string;
  video_prompt?: string;
}

/** A single creative idea for a geo zone */
export interface GeoZoneIdea {
  title: string;
  description: string;
  video_prompt?: string;
}

/** A geographic audience cluster zone */
export interface GeoZoneAudiencia {
  id_cluster: string;
  descripcion: string;
  coordenadas_asociadas: string[];
  sitios_aledanos: string[];
  perfil_audiencia_sugerido: string;
  ganchos_creativos_ctv: string[];
  ideas: GeoZoneIdea[];
}

/** Top-level geokey insights returned by Gemini */
export interface GeoKeyInsights {
  pais: string;
  ciudad: string;
  estrategia_geotargeting: string;
  zonas_de_audiencia: GeoZoneAudiencia[];
}

export interface YoutubeIdeasResponse {
  creative_services_script: string;
  wpp_open_prompt_json: any;
  relevant_frame_segment_indices: number[];
  insights: {
    ideas: YoutubeIdeaItem[];
    /** Per-category: key = category name, value = array of 3 ideas */
    categoryIdeas?: Record<string, YoutubeIdeaItem[]>;
    /** Per-geozone: structured geographic clustering with 3 ideas per zone */
    geoKeyInsights?: GeoKeyInsights;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPASS DATA — Mega JSON que orquesta el pipeline de análisis de 7 pasos
// ─────────────────────────────────────────────────────────────────────────────

export interface V2GeoDemografia {
  nombre: string;
  clasificacion: string;
  geo_keys_incluidas: number;
  audiencia_estimada: string;
}

export interface V2GeoCulturaLocal {
  perfil_consumidor: string;
  rutinas_intereses: string;
  vinculo_con_marca: string;
}

export interface V2GeoOportunidadCreativa {
  foco_del_problema: string;
  diagnostico_video_original: string;
  solucion_hiperlocal: string;
  formato_sugerido: string;
  elementos_de_adaptacion: string[];
}

export interface V2GeoCaracteristica {
  icono: string;
  titulo: string;
  descripcion: string;
}

export interface V2GeoIndicador {
  etiqueta: string;
  nivel: number;
}

export interface V2GeoEvidencia {
  descripcion: string;
  timestamp_s: number;
  tags: string[];
}

export interface V2GeoOportunidad {
  id: string;
  titulo: string;
  descripcion: string;
  relevancia: string;
  hallazgo: string;
  evidencia: V2GeoEvidencia;
  insight: string;
  oportunidad: string;
}

export interface V2GeoAdaptacion {
  oportunidad_id: string;
  tipo: 'KEEP' | 'EXPLORE' | 'ADAPT';
  intervencion?: 'personalize' | 'amplify';
  titulo: string;
  descripcion: string;
  formato: string;
  ideal_para: string[];
}

export interface V2CreativeAdaptationDetail {
  territorio_id: string;
  territorio_nombre: string;
  opportunity_detected: boolean;
  opportunity_summary: string;
  tipo: 'KEEP' | 'EXPLORE' | 'ADAPT' | null;
  intervencion: 'personalize' | 'amplify' | null;
  adaptation_dimensions: string[] | {
    context?: string | null;
    audience?: string | null;
    product_value?: string | null;
    creative_structure?: string | null;
  };
  selected_format: 'branded_bar' | 'video_card' | 'canvas' | 'amplification' | 'qr_code' | null;
  format_rationale: string | null;
  ideal_para?: string[];
  creative_copy: string | null;
  cta: string | null;
  adaptation_proposals?: Array<{
    titulo: string;
    dimension?: string;
    tipo?: 'KEEP' | 'EXPLORE' | 'ADAPT';
    intervencion?: 'personalize' | 'amplify';
    creative_copy: string;
    cta?: string | null;
    momento_sugerido?: string;
    segment_id?: string;
    timestamp_s?: number;
    escena_y_ubicacion?: string;
    construccion_diseno?: string;
    propuesta_creativa?: string;
    integracion_audiovisual?: string;
    elementos_incorporar?: string[];
    justificacion?: string;
    consideraciones?: string;
  }>;
  rationale: string;
  limitations: string | string[];
  evidence_used: {
    video_signals?: string[];
    territorial_signals?: string[];
    geo_signals?: string[];
    brief_signals?: string[];
  };
}

export interface V2Territory {
  territorio_id?: string;
  nombre?: string;
  resumen?: string;
  caracteristicas_clave?: V2GeoCaracteristica[];
  indicadores_cualitativos?: V2GeoIndicador[];
  temas_mapa?: string[];
  oportunidades?: V2GeoOportunidad[];
  adaptaciones?: V2GeoAdaptacion[];
  creative_adaptation?: V2CreativeAdaptationDetail | null;
  
  // Backwards compatibility
  demografia?: V2GeoDemografia;
  cultura_local?: V2GeoCulturaLocal;
  oportunidades_creativas?: V2GeoOportunidadCreativa[];
}

export interface V2GeoIntelligence {
  resumen_ejecutivo: string;
  datos_clave?: Array<{icono: string; valor: string; titulo: string; subtitulo: string}>;
  territorios: V2Territory[];
}

export interface V2TestingFrameworkItem {
  recomendacion: string;
  variante: string;
  hipotesis: string;
  metricas_exito: string[];
}

export interface CompassAbcdDimensiones {
  attention_score: number;
  branding_score: number;
  connection_score: number;
  direction_score: number;
}

export type CreativeIntelligenceAbcdDimensiones = CompassAbcdDimensiones;

export interface CreativeIntelligenceData {
  meta: {
    brand: string;
    campaign: string;
    country: string;
    objective: string;
    date: string;
    video_name: string;
    video_duration: string;
    video_url?: string | null;
    internal_ref: string;
  };
  contexto_campania: {
    nombre_campania: string;
    objetivo_campania: string;
    formato_asset: string;
    comentarios_asset: string;
    objetivo_negocio: string;
    audiencia: string;
    tono: string;
    descripcion: string;
    lineamientos_marca: string;
    consideraciones: string;
    contexto_mercado: string;
  };
  evaluacion_creativa: {
    score: number;
    score_max: number;
    score_label: string;
    abcd_dimensiones?: CompassAbcdDimensiones;
    abcd: {
      attention: AbcdInsightCard;
      branding: AbcdInsightCard;
      connection: AbcdInsightCard;
      direction: AbcdInsightCard;
      [key: string]: any;
    };
    strengths: string[];
    weaknesses: string[];
    formatos_wpp_sugeridos?: string[];
    descripcion: string;
    insight_principal?: string;
    proyeccion_impacto?: string;
    creative_signals?: string[];
    elementos_visuales?: {
      producto?: string;
      branding?: string;
      messaging?: string;
    };
    scenes_and_moments?: {
      momentos_relevantes: string[];
      estructura_del_video: string;
      elementos_detectados: string[];
    };
  } | null;
  geo_intelligence: V2GeoIntelligence | null;
  testing_framework: {
    testing_framework: V2TestingFrameworkItem[];
  } | null;
}

export type CompassData = CreativeIntelligenceData;

/** Response structure for fetching previous runs. */
export interface PreviousRunsResponse {
  encodedUserId: string;
  runs: string[];
}

/** Represents a previously rendered video set. */
export interface PreviousRender {
  value: string;
  displayName: string;
}

/** Settings for rendering a video variant. */
export interface RenderSettings {
  generate_image_assets: boolean;
  generate_text_assets: boolean;
  formats: FormatType[];
  use_music_overlay: boolean;
  use_continuous_audio: boolean;
  fade_out: boolean;
  overlay_type?: OverlayType;
  use_blanking_fill?: boolean;
}

/** Represents the queue of variants to be rendered. */
export interface RenderQueue {
  queue: RenderQueueVariant[];
  queueName: string;
  previewAnalyses: Record<string, unknown>;
  sourceDimensions: { w: number; h: number };
}

/** Represents a variant in the render queue. */
export interface RenderQueueVariant {
  original_variant_id: number;
  av_segments: AvSegment[];
  title: string;
  description: string;
  score: number;
  abcd: {
    attention: AbcdInsightCard;
    branding: AbcdInsightCard;
    connection: AbcdInsightCard;
    direction: AbcdInsightCard;
  };
  render_settings: RenderSettings;
  duration: string;
  userSelection: boolean;
  scenes: string;
}

/** Represents the approval status of an entity. */
export interface EntityApproval {
  entity: string;
  approved: boolean;
}

/** Map of format types to their approval status. */
export interface VariantFormats {
  '16:9'?: EntityApproval;
  '9:16'?: EntityApproval;
  '1:1'?: EntityApproval;
  '3:4'?: EntityApproval;
  '4:3'?: EntityApproval;
  [key: string]: EntityApproval | undefined;
}

/** Map of format types to their image assets. */
export interface VariantImageAssets {
  '16:9'?: EntityApproval[];
  '9:16'?: EntityApproval[];
  '1:1'?: EntityApproval[];
  '3:4'?: EntityApproval[];
  '4:3'?: EntityApproval[];
  [key: string]: EntityApproval[] | undefined;
}

/** Represents a text asset. */
export interface VariantTextAsset {
  headline: string;
  description: string;
  approved?: boolean;
  editable?: boolean;
}

/** Represents a fully rendered variant. */
export interface RenderedVariant {
  variant_id: number;
  av_segments: Record<string, AvSegment>;
  title: string;
  description: string;
  score: number;
  abcd: {
    attention: string;
    branding: string;
    connection: string;
    direction: string;
  };
  variants?: VariantFormats;
  duration: string;
  scenes: string;
  render_settings: RenderSettings;
  images?: VariantImageAssets;
  texts?: VariantTextAsset[];
  original_format?: FormatType;
}

/** Response structure for preview generation. */
export interface GeneratePreviewsResponse {
  square?: string;
  vertical?: string;
  '16:9'?: string;
  '9:16'?: string;
  '1:1'?: string;
  '3:4'?: string;
  '4:3'?: string;
}

/** Weights used for preview generation. */
export interface PreviewWeights {
  text: number;
  face: number;
  objects: {
    person: number;
  };
}

/** Settings for preview generation. */
export interface PreviewSettings {
  sourceDimensions: { w: number; h: number };
  weights: PreviewWeights;
}

/** Represents a marker for segment splitting. */
export interface SegmentMarker {
  av_segment_id: string;
  marker_cut_time_s: number;
  canvas_position: number;
}

/** Interface for API calls service. */
export interface ApiCalls {
  /** Uploads a video file to the server. */
  uploadVideo(
    file: Blob,
    analyseAudio: boolean,
    encodedUserId: string
  ): Observable<string[]>;
  /** Loads a previous run from the given folder. */
  loadPreviousRun(folder: string): string[];
  /** Deletes a GCS folder. */
  deleteGcsFolder(folder: string): void;
  /** Fetches a file from GCS. */
  getFromGcs(
    url: string,
    retryDelay?: number,
    maxRetries?: number
  ): Observable<string>;
  /** Generates variants based on the provided settings. */
  generateVariants(
    gcsFolder: string,
    settings: GenerationSettings
  ): Observable<GenerateVariantsResponse[]>;
  /** Generates previews for the given segments. */
  generatePreviews(
    gcsFolder: string,
    analysis: any,
    segments: AvSegment[],
    settings: PreviewSettings
  ): Observable<GeneratePreviewsResponse>;
  /** Gets the list of previous runs from GCS. */
  getRunsFromGcs(): Observable<PreviousRunsResponse>;
  /** Gets the list of renders from a GCS folder. */
  getRendersFromGcs(gcsFolder: string): Observable<string[]>;
  /** Renders the variants in the queue. */
  renderVariants(
    gcsFolder: string,
    renderQueue: RenderQueue
  ): Observable<string>;
  /** Gets the full GCS folder path. */
  getGcsFolderPath(folder: string): Observable<string>;
  /** Gets the web app URL. */
  getWebAppUrl(): Observable<string>;
  /** Regenerates a text asset. */
  regenerateTextAsset(
    variantVideoPath: string,
    textAsset: VariantTextAsset,
    textAssetLanguage: string
  ): Observable<VariantTextAsset>;
  /** Stores the approval status of the variants. */
  storeApprovalStatus(
    gcsFolder: string,
    combos: RenderedVariant[]
  ): Observable<boolean>;
  /** Gets the language of the video. */
  getVideoLanguage(gcsFolder: string): Observable<string>;
  /** Generates text assets for the video. */
  generateTextAssets(
    variantVideoPath: string,
    textAssetsLanguage: string
  ): Observable<VariantTextAsset[]>;
  /** Splits a segment based on markers. */
  splitSegment(
    gcsFolder: string,
    segmentMarkers: SegmentMarker[]
  ): Observable<string>;
  updateTranscription(
    gcsFolder: string,
    transcriptionText: string
  ): Observable<boolean>;
  generateYoutubeIdeas(
    gcsFolder: string,
    abcdType: string,
    customPoints: string,
    mode: string,
    selectedValue: string,
    selectedCategories?: string[],
    geoP75Json?: string
  ): Observable<string>;
  sendInsightsReport(payload: object): Observable<string>;
  classifyGeokeys(payload: GeoKeyClassifyPayload): Observable<GeoKeyClassifyResponse>;
  getGeoCatalogStats(): Observable<any>;
  syncGeoCatalogCountry(payload: {
    country: string;
    release?: string;
    targetGeokeys?: string[];
    inventoryRows?: Array<{ geokey: string; estado?: string; municipio?: string; adults?: number; estrato?: string; gasto?: number }>;
    async?: boolean;
  }): Observable<any>;
  getGeoCatalogSyncStatus(jobId: string): Observable<any>;
  saveRunArtifacts(payload: {
    gcsFolder: string;
    reportJson?: any;
    geoP75Result?: any;
    h3MapData?: any[];
  }): Observable<any>;
  loadRunArtifacts(gcsFolder: string): Observable<{
    exists: boolean;
    gcsFolder: string;
    reportJson: any;
    geoP75Result: GeoKeyClassifyResponse | null;
    h3MapData: any[];
    hasCsv: boolean;
  }>;
  createSharedReport(payload: {
    brandName?: string;
    campaignName?: string;
    country?: string;
    gcsFolder?: string;
    snapshot: Record<string, any>;
  }): Observable<{
    share_id: string;
    share_path: string;
    created_at: string;
    db_engine: string;
  }>;
  getSharedReport(shareId: string): Observable<{
    record: any;
    snapshot: Record<string, any>;
  }>;
  generateGeoIntelligence(
    ciContextJson: string,
    geoP75Json: string
  ): Observable<string>;
  generateCreativeAdaptation(
    videoAnalysisJson: string,
    geoIntelligenceJson: string,
    campaignBriefJson: string
  ): Observable<string>;
  generateChannelIntelligence(
    ciContextJson: string,
    categories: string[]
  ): Observable<string>;
  generatePrioritization(ciContextJson: string): Observable<string>;
  translateSegmentDescriptions(
    segments: Array<{ id: string; description: string }>
  ): Observable<Record<string, string>>;
}

export interface GeoKeyClassifyRowInput {
  geokey: string;
  estado?: string;
  municipio?: string;
  adults?: number;
  estrato?: string;
}

export interface GeoKeyClassifyPayload {
  country: string;
  countries?: string[];
  campaignName?: string;
  brandName?: string;
  videoContext?: Record<string, any>;
  campaignContext?: Record<string, any>;
  activeAxes?: string[];
  targetEstratos?: string[];
  quantile?: number;
  rows: GeoKeyClassifyRowInput[];
}

export interface GeoKeyClassifyResponse {
  country_code: string;
  country_codes?: string[];
  country_name: string;
  selection_mode: string;
  selection_rationale: string;
  selected_axes: Array<{ id: string; shortLabel: string; displayName: string; reason: string }>;
  quantile: number;
  overture_release: string;
  summary: {
    total_geokeys: number;
    geokeys_eliminados: number;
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
  opportunities: Array<{
    territorio_id: string;
    opportunity_id: string;
    nombre: string;
    descripcion: string;
    total_geokeys_total: number;
    total_geokeys_principal: number;
    geokeys_prioridad_estrato: number;
    audiencia_adultos: number;
    coordenada_central: string;
    top_municipios: Array<{ estado: string; municipio: string; geokeys: number; adultos: number }>;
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
  }>;
  missing_geokeys_sample: string[];
  csv_ad_server_content?: string;
  classified_sample: any[];
}
