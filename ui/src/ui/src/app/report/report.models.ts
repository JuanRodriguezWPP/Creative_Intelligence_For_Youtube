export type AdaptationType = 'KEEP' | 'EXPLORE' | 'ADAPT';

export type PreviewType = 'image' | 'gif' | 'video';

export type CreativeFormatId = 'branded_bar' | 'video_card' | 'canvas' | 'qr_code';

export interface PreviewAsset {
  url: string;
  type: PreviewType;
  alt: string;
  posterUrl?: string;
}

export interface CreativeFormatDefinition {
  id: CreativeFormatId;
  name: string;
  description: string;
  defaultPreviewUrl: string;
  idealFor: string[];
  capabilities?: string[];
}

export const CREATIVE_FORMATS_CATALOG: Record<CreativeFormatId, CreativeFormatDefinition> = {
  branded_bar: {
    id: 'branded_bar',
    name: 'Branded Bar',
    description: 'Barra gráfica persistente (lateral, superior o inferior) superpuesta al video que refuerza la marca, promociones o mensajes clave sin interrumpir el contenido.',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/BrandedBar.gif',
    idealFor: ['Branding Continuo', 'Ofertas y Precios', 'Consideración', 'CTA Claro'],
    capabilities: ['personalize', 'amplify'],
  },
  video_card: {
    id: 'video_card',
    name: 'Video Card',
    description: 'Tarjeta o frame dinámico (3 a 5 segundos) insertado en apertura, intermedio o cierre del video para comunicar beneficios clave, información complementaria del producto o una llamada a la acción contundente.',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/VideoCard.gif',
    idealFor: ['Educación de Producto', 'Storytelling', 'Cierres Contundentes', 'Dirección y Engagement'],
    capabilities: ['personalize', 'amplify'],
  },
  canvas: {
    id: 'canvas',
    name: 'Canvas',
    description: 'Lienzo perimetral de marca que enmarca el video y amplía el espacio visual alrededor del master para mostrar mensajes territoriales, datos contextuales o elementos gráficos inmersivos.',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/Canvas.gif',
    idealFor: ['Contexto Territorial', 'Relevancia Local', 'Impacto Visual', 'Atención'],
    capabilities: ['personalize', 'amplify'],
  },
  qr_code: {
    id: 'qr_code',
    name: 'QR Code',
    description: 'Integración estratégica de un código QR dinámico en pantalla que conecta la experiencia de video en CTV o YouTube directamente con una acción digital desde el celular.',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/QR_Code.gif',
    idealFor: ['Conversión Directa', 'Tráfico a Landing', 'Conexión Omnicanal', 'Activación Móvil'],
    capabilities: ['personalize', 'amplify'],
  },
};

export interface CreativeServiceFormat {
  id: CreativeFormatId | string;
  name: string;
  description: string;
  preview: PreviewAsset;
  idealFor: string[];
  relatedOpportunityType?: AdaptationType;
  available: boolean;
  capabilities?: string[];
}

export interface CreativeServicesSection {
  title: string;
  subtitle: string;
  description: string;
  formats: CreativeServiceFormat[];
}

export type TestingStatus = 'ready' | 'pending_measurement';

export interface IllustrativeVariant {
  label: string;
  preview: PreviewAsset;
  isMockup: true;
  interventionType?: 'personalize' | 'amplify';
}

export interface TestingFrameworkItem {
  id: string;
  recommendation: string;
  original: PreviewAsset;
  variant: PreviewAsset;
  variantLabel: string;
  illustrativeVariant?: IllustrativeVariant;
  hypothesis: string;
  successMetrics: string[];
  territory?: string;
  adaptationType?: AdaptationType;
  status: TestingStatus;
}

export interface TestingFrameworkSection {
  tests: TestingFrameworkItem[];
}

export type ReportSectionState =
  | 'loading'
  | 'ready'
  | 'incomplete'
  | 'empty'
  | 'error'
  | 'mock';

export type ReportDataSource = 'api' | 'mock' | 'none';

export interface ValidationResult<T> {
  valid: boolean;
  empty: boolean;
  data?: T;
  issues: string[];
}

export interface ReportSectionViewModel<T> {
  state: ReportSectionState;
  source: ReportDataSource;
  data: T | null;
  issues: string[];
}

export interface RawCreativeServiceFormat {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  preview?: unknown;
  previewUrl?: unknown;
  previewType?: unknown;
  previewAlt?: unknown;
  idealFor?: unknown;
  relatedOpportunityType?: unknown;
  available?: unknown;
  capabilities?: unknown;
}

export interface RawCreativeServicesSection {
  title?: unknown;
  subtitle?: unknown;
  description?: unknown;
  formats?: unknown;
}

export interface RawTestingFrameworkItem {
  id?: unknown;
  recomendacion?: unknown;
  recommendation?: unknown;
  variante?: unknown;
  variant?: unknown;
  variantLabel?: unknown;
  variant_label?: unknown;
  original?: unknown;
  originalPreviewUrl?: unknown;
  original_preview_url?: unknown;
  variantPreviewUrl?: unknown;
  variant_preview_url?: unknown;
  illustrativeVariant?: unknown;
  illustrative_variant?: unknown;
  is_mockup?: unknown;
  intervention_type?: unknown;
  hipotesis?: unknown;
  hypothesis?: unknown;
  metricas_exito?: unknown;
  successMetrics?: unknown;
  success_metrics?: unknown;
  territorio?: unknown;
  territory?: unknown;
  adaptationType?: unknown;
  adaptation_type?: unknown;
  status?: unknown;
}
