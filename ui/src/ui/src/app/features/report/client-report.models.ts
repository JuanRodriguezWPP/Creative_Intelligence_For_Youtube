import { AbcdDisplayMode } from './editorial-config.model';

export type DataAvailabilityState =
  | 'available'
  | 'partial'
  | 'empty'
  | 'null'
  | 'mock'
  | 'illustrative';

export type ClientReportRenderMode = 'preview' | 'shared';

export interface ClientReportRawInput {
  ciData?: any | null;
  compassData?: any | null;
  report_sections?: {
    creative_services?: any;
    testing_framework?: any;
  } | null;
  video_analysis?: any | null;
  variants?: any[] | null;
  video_objects?: any[] | null;
  geoKeysData?: any | null;
  customHero?: {
    kicker?: string;
    title?: string;
    subtitle?: string;
    description?: string;
  } | null;
}

export interface ClientReportOpportunityVM {
  id: string;
  label: string;
  evidenceSummary: string;
  timestamp: string | null;
  finding: string;
  territorialInsight: string;
  creativeOpportunity: string;
}

export interface ClientReportProposalVM {
  id: string;
  territoryId: string;
  format: string;
  copy: string;
  cta: string;
  relatedOpportunityId: string | null;
  statusLabel: string; // Siempre explícito: propuesta pendiente de evaluación
}

export interface ClientReportTerritoryVM {
  id: string;
  index: number;
  name: string;
  summary: string;
  geokeysCount: number | null;
  estimatedAdultPopulation: number | null;
  populationDisclaimer: string;
  opportunities: ClientReportOpportunityVM[];
  proposals: ClientReportProposalVM[];
}

export interface ClientReportAbcdDimensionVM {
  key: 'attention' | 'branding' | 'connection' | 'direction';
  label: string;
  score: number | null;
  summary: string;
}

export interface ClientReportSourceDiagnostics {
  primarySource: 'ciData' | 'compassData' | 'none';
  hasSourceConflict: boolean;
  conflictMessage: string | null;
}

export interface ClientReportViewModel {
  renderMode: ClientReportRenderMode;
  sourceDiagnostics: ClientReportSourceDiagnostics;
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    description: string;
  };
  meta: {
    brand: string;
    campaign: string;
    country: string;
    objective: string;
    date: string;
    videoDuration: string;
  };
  availability: {
    territorial: DataAvailabilityState;
    abcd: DataAvailabilityState;
    variants: DataAvailabilityState;
    videoObjects: DataAvailabilityState;
    testingFramework: DataAvailabilityState;
    creativeServices: DataAvailabilityState;
  };
  territorialSection: {
    hasData: boolean;
    executiveSummary: string;
    emptyFallbackMessage: string | null;
    totalSourceTerritories: number;
    territories: ClientReportTerritoryVM[];
  };
  abcdSection: {
    visible: boolean;
    displayMode: AbcdDisplayMode;
    score: number | null;
    scoreMax: number | null;
    scoreDisplay: string | null;
    scoreUnit: '%' | 'pts';
    interpretation: string;
    strengths: string[];
    opportunities: string[];
    dimensions: ClientReportAbcdDimensionVM[];
    emptyFallbackMessage: string | null;
  };
  testingFrameworkSection: {
    visible: boolean;
    hasMockupAssets: boolean;
    mockupDisclaimer: string | null;
    hypothesisStatus: 'pending_validation' | 'validated';
    hypothesisStatusLabel: string;
    hypothesis: string;
    kpis: string[];
    stages: Array<'CREATE' | 'TEST' | 'MEASURE' | 'LEARN'>;
  };
  creativeServicesSection: {
    visible: boolean;
    reasonHidden: string | null;
  };
}
