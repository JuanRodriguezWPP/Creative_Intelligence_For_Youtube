export type AdaptationType = 'KEEP' | 'EXPLORE' | 'ADAPT';

export type PreviewType = 'image' | 'gif' | 'video';

export type CreativeFormatId = 'branded_bar' | 'video_card' | 'canvas' | 'amplification' | 'qr_code';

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
    description: 'Elemento gráfico superpuesto en la parte superior o inferior del video que capta atención y destaca mensajes, promociones o recursos de marca sin interrumpir la reproducción.',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/BrandedBar.gif',
    idealFor: ['Brand Awareness', 'Intención de compra', 'Ad Recall', 'Refuerzo sin interrupción'],
    capabilities: ['personalize', 'amplify'],
  },
  video_card: {
    id: 'video_card',
    name: 'Video Card',
    description: 'Frame adicional de 3 a 5 segundos al inicio, durante o al cierre del video para presentar información complementaria (mapas, galerías, textos, legales, CTA o QR).',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/VideoCard.gif',
    idealFor: ['Brand Awareness', 'Intención de compra', 'Ad Recall', 'Información Complementaria'],
    capabilities: ['personalize', 'amplify'],
  },
  canvas: {
    id: 'canvas',
    name: 'Canvas',
    description: 'Formato en el que el video original se reduce mientras aparece un lienzo gráfico de marca a su alrededor para integrar mensajes, ofertas, productos, galerías o QR sin ocultar el contenido.',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/Canvas.gif',
    idealFor: ['Brand Awareness', 'Intención de compra', 'Ad Recall', 'Comunicación Ampliada'],
    capabilities: ['personalize', 'amplify'],
  },
  amplification: {
    id: 'amplification',
    name: 'Amplification',
    description: 'Solución que aprovecha los recursos audiovisuales existentes para crear nuevas versiones y formatos adaptados a diferentes dispositivos y momentos de consumo (Social 9:16, CTV).',
    defaultPreviewUrl: 'assets/formats/original_creative.png',
    idealFor: ['Brand Awareness', 'Ampliación de Alcance', 'Social 9:16 y CTV', 'Optimización de Assets'],
    capabilities: ['amplify', 'personalize'],
  },
  qr_code: {
    id: 'qr_code',
    name: 'QR Code',
    description: 'Integración de un código QR dentro del video (independiente o dentro de Video Card/Canvas) para conectar la pantalla con el dispositivo móvil hacia una página de producto o acción digital.',
    defaultPreviewUrl: 'assets/formats/Formats Gifs/QR_Code.gif',
    idealFor: ['Brand Awareness', 'Intención de compra', 'Conversión', 'Activación Móvil'],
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
