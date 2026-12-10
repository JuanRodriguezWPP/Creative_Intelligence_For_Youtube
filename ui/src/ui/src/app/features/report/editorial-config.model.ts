import { CreativeIntelligenceData } from '../../api-calls/api-calls.service.interface';

export type ReportStage = 'explore' | 'prepare';
export type AbcdDisplayMode = 'full' | 'summary' | 'hidden';
export type PrepareViewMode = 'edit' | 'preview';

/**
 * Configuración editorial independiente de `ciData`.
 * Nunca muta puntajes ABCD, métricas P75/P50, GeoKeys, timestamps ni resultados del motor.
 * Utiliza identificadores estables para territorios, oportunidades y propuestas siempre que existan.
 */
export interface EditorialConfig {
  selectedTerritoryIds: string[];
  selectedOpportunityIds: string[];
  selectedProposalIds: string[];
  abcdDisplayMode: AbcdDisplayMode;
  showTestingFramework: boolean;
  viewMode: PrepareViewMode;
}

export function getStableTerritoryId(territory: any, index: number): string {
  const raw = territory?.id || territory?.nombre || territory?.categoria;
  return raw ? String(raw).trim() : `territory-${index}`;
}

export function getStableOpportunityId(opportunity: any, territoryId: string, index: number): string {
  const raw = opportunity?.id;
  return raw ? String(raw).trim() : `${territoryId}::opp-${index + 1}`;
}

export function getStableProposalId(proposal: any, territoryId: string, index: number): string {
  const raw = proposal?.id || proposal?.oportunidad_id || proposal?.titulo;
  return raw ? `${territoryId}::${String(raw).trim()}` : `${territoryId}::prop-${index + 1}`;
}

export function createDefaultEditorialConfig(ciData?: CreativeIntelligenceData | null): EditorialConfig {
  const selectedTerritoryIds: string[] = [];
  const selectedOpportunityIds: string[] = [];
  const selectedProposalIds: string[] = [];

  const territories: any[] = (ciData as any)?.geo_intelligence?.territorios || [];
  territories.forEach((ter, tIdx) => {
    const terId = getStableTerritoryId(ter, tIdx);
    selectedTerritoryIds.push(terId);

    const opps: any[] = ter?.oportunidades || ter?.oportunidades_creativas || [];
    opps.forEach((opp, oIdx) => {
      selectedOpportunityIds.push(getStableOpportunityId(opp, terId, oIdx));
    });

    const proposals: any[] =
      ter?.creative_adaptation?.adaptation_proposals || ter?.adaptaciones || [];
    proposals.forEach((prop, pIdx) => {
      selectedProposalIds.push(getStableProposalId(prop, terId, pIdx));
    });
  });

  return {
    selectedTerritoryIds,
    selectedOpportunityIds,
    selectedProposalIds,
    abcdDisplayMode: 'full',
    showTestingFramework: true,
    viewMode: 'edit',
  };
}
