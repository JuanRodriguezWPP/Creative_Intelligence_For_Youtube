import {
  ClientReportAbcdDimensionVM,
  ClientReportOpportunityVM,
  ClientReportProposalVM,
  ClientReportRawInput,
  ClientReportRenderMode,
  ClientReportTerritoryVM,
  ClientReportViewModel,
  DataAvailabilityState,
} from './client-report.models';
import {
  EditorialConfig,
  getStableOpportunityId,
  getStableProposalId,
  getStableTerritoryId,
} from './editorial-config.model';

const POPULATION_DISCLAIMER =
  'Población adulta potencial estimada en los GeoKeys asignados; no representa audiencia alcanzada ni impactada.';
const PROPOSAL_STATUS_LABEL =
  'Propuesta pendiente de evaluación y aprobación (no producida ni activada).';
const HYPOTHESIS_PENDING_LABEL =
  'Hipótesis pendiente de validación experimental (sin resultados de medición aún).';
const MOCKUP_DISCLAIMER =
  'Las imágenes comparativas del Plan de validación son mockups ilustrativos de referencia.';

const INTERNAL_TECH_JARGON_RE =
  /\b(geokeys?|p75\s*\/?\s*p50|p75|p50|motor determinista|ab\/c\+|estratos?|clusters?\s+metropolitanos?|hex[aá]gonos?\s*h3|overture\s+maps)\b/i;

function buildCommercialTerritorialSummary(
  rawSummary: string,
  territories: ClientReportTerritoryVM[],
  totalSourceTerritories: number
): string {
  if (territories.length === 0) {
    return '';
  }
  const names = territories.map((t) => t.name).filter(Boolean);
  const isFiltered = territories.length < totalSourceTerritories;
  const hasInternalJargon = Boolean(rawSummary && INTERNAL_TECH_JARGON_RE.test(rawSummary));

  if (!rawSummary || isFiltered || hasInternalJargon) {
    if (territories.length === 1) {
      return `Se presentan oportunidades de adaptación contextual para el territorio seleccionado: ${names[0]}.`;
    }
    return `Se presentan oportunidades de adaptación contextual para ${territories.length} territorios seleccionados: ${names.join(', ')}.`;
  }
  return rawSummary;
}

/**
 * Construye un ViewModel inmutable para el Reporte Cliente a partir de los datos
 * originales y EditorialConfig. Nunca muta los datos de entrada ni inventa valores.
 */
export function buildClientReportViewModel(
  input: ClientReportRawInput,
  config: EditorialConfig,
  renderMode: ClientReportRenderMode = 'preview'
): ClientReportViewModel {
  const hasCiData = Boolean(input.ciData);
  const hasCompassData = Boolean(input.compassData);
  const primarySource: 'ciData' | 'compassData' | 'none' = hasCiData
    ? 'ciData'
    : hasCompassData
    ? 'compassData'
    : 'none';

  // Regla explícita: nunca mezclar campos entre ciData y compassData.
  // Si ambos coexisten con metadatos distintos, priorizar ciData y reportar discrepancia.
  let hasSourceConflict = false;
  let conflictMessage: string | null = null;
  if (hasCiData && hasCompassData && input.ciData !== input.compassData) {
    const ciSig = `${input.ciData?.meta?.brand || ''}|${input.ciData?.meta?.campaign || ''}|${input.ciData?.meta?.date || ''}`;
    const coSig = `${input.compassData?.meta?.brand || ''}|${input.compassData?.meta?.campaign || ''}|${input.compassData?.meta?.date || ''}`;
    if (ciSig !== coSig) {
      hasSourceConflict = true;
      conflictMessage =
        'Se detectaron ciData y compassData con metadatos distintos. Se usa exclusivamente ciData como fuente de verdad sin combinar sesiones.';
    }
  }

  const source = hasCiData ? input.ciData : hasCompassData ? input.compassData : null;
  const meta = source?.meta || {};
  const ctx = source?.contexto_campania || {};

  // 1. Estados explícitos de disponibilidad
  const variantsState: DataAvailabilityState =
    input.variants === null || input.variants === undefined
      ? 'null'
      : Array.isArray(input.variants) && input.variants.length > 0
      ? 'available'
      : 'empty';

  const rawVideoObjects =
    input.video_objects !== undefined
      ? input.video_objects
      : input.video_analysis?.video_objects;
  const videoObjectsState: DataAvailabilityState =
    rawVideoObjects === null || rawVideoObjects === undefined
      ? 'null'
      : Array.isArray(rawVideoObjects) && rawVideoObjects.length > 0
      ? 'available'
      : 'empty';

  const rawCreativeServices = input.report_sections?.creative_services;
  const creativeServicesIsMock =
    !rawCreativeServices ||
    rawCreativeServices?.state === 'mock' ||
    rawCreativeServices?.status === 'mock' ||
    rawCreativeServices?.isMock === true;
  const creativeServicesState: DataAvailabilityState = !rawCreativeServices
    ? 'null'
    : creativeServicesIsMock
    ? 'mock'
    : 'available';

  // 2. Inteligencia Territorial y Oportunidades (filtrada por EditorialConfig)
  const rawTerritories: any[] = Array.isArray(source?.geo_intelligence?.territorios)
    ? source.geo_intelligence.territorios
    : [];
  const hasRawTerritorial = rawTerritories.length > 0;
  const territorialState: DataAvailabilityState = hasRawTerritorial
    ? 'available'
    : source?.geo_intelligence?.resumen_ejecutivo
    ? 'partial'
    : 'empty';

  const selectedTerSet = new Set(config.selectedTerritoryIds || []);
  const filterTerritoriesBySelection = Array.isArray(config.selectedTerritoryIds);

  const selectedOppSet = new Set(config.selectedOpportunityIds || []);
  const filterOppsBySelection = selectedOppSet.size > 0;

  const selectedPropSet = new Set(config.selectedProposalIds || []);
  const filterPropsBySelection = selectedPropSet.size > 0;

  const territories: ClientReportTerritoryVM[] = [];

  rawTerritories.forEach((ter, tIdx) => {
    const tId = ter?.territorio_id
      ? String(ter.territorio_id).trim()
      : getStableTerritoryId(ter, tIdx);
    if (filterTerritoriesBySelection && !selectedTerSet.has(tId)) {
      return;
    }

    const rawOpps: any[] = Array.isArray(ter?.oportunidades)
      ? ter.oportunidades
      : Array.isArray(ter?.oportunidades_creativas)
      ? ter.oportunidades_creativas
      : [];

    const opportunities: ClientReportOpportunityVM[] = [];
    rawOpps.forEach((opp, oIdx) => {
      const oId = getStableOpportunityId(opp, tId, oIdx);
      if (filterOppsBySelection && !selectedOppSet.has(oId)) {
        return;
      }
      const rawEv = opp?.evidencia_audiovisual ?? opp?.evidencia ?? opp?.escena ?? '';
      const evidenceSummary =
        typeof rawEv === 'string'
          ? rawEv
          : rawEv && typeof rawEv === 'object'
          ? rawEv.descripcion || rawEv.escena || rawEv.texto || rawEv.summary || ''
          : '';
      const rawTs =
        opp?.timestamp ||
        opp?.momento ||
        (rawEv && typeof rawEv === 'object' ? rawEv.timestamp || rawEv.momento : null) ||
        null;

      opportunities.push({
        id: oId,
        label: opp?.id || opp?.oportunidad_id || `OP-0${oIdx + 1}`,
        evidenceSummary,
        timestamp: rawTs,
        finding: opp?.hallazgo || opp?.hallazgo_video || opp?.titulo || '',
        territorialInsight: opp?.insight_territorial || opp?.insight || '',
        creativeOpportunity:
          opp?.oportunidad_creativa || opp?.oportunidad || opp?.descripcion || '',
      });
    });

    const rawProps: any[] =
      Array.isArray(ter?.propuestas) && ter.propuestas.length > 0
        ? ter.propuestas
        : Array.isArray(ter?.propuestas_adaptacion) && ter.propuestas_adaptacion.length > 0
        ? ter.propuestas_adaptacion
        : Array.isArray(ter?.adaptaciones) && ter.adaptaciones.length > 0
        ? ter.adaptaciones
        : Array.isArray(ter?.creative_adaptation?.adaptation_proposals) &&
          ter.creative_adaptation.adaptation_proposals.length > 0
        ? ter.creative_adaptation.adaptation_proposals
        : ter?.creative_adaptation &&
          typeof ter.creative_adaptation === 'object' &&
          (ter.creative_adaptation.selected_format ||
            ter.creative_adaptation.creative_copy ||
            ter.creative_adaptation.copy ||
            ter.creative_adaptation.cta ||
            ter.creative_adaptation.intervencion)
        ? [ter.creative_adaptation]
        : Array.isArray(source?.creative_adaptation?.adaptation_proposals) &&
          source.creative_adaptation.adaptation_proposals.length > 0
        ? source.creative_adaptation.adaptation_proposals.filter(
            (p: any) => !p?.territory_id || p.territory_id === tId
          )
        : Array.isArray(source?.creative_adaptation?.adaptations) &&
          source.creative_adaptation.adaptations.length > 0
        ? source.creative_adaptation.adaptations.filter(
            (p: any) => !p?.territorio_id || p.territorio_id === tId
          )
        : [];

    const proposals: ClientReportProposalVM[] = [];
    rawProps.forEach((prop, pIdx) => {
      const pId = getStableProposalId(prop, tId, pIdx);
      if (filterPropsBySelection && !selectedPropSet.has(pId)) {
        return;
      }
      proposals.push({
        id: pId,
        territoryId: tId,
        format:
          prop?.selected_format ||
          prop?.format ||
          prop?.formato ||
          ter?.creative_adaptation?.selected_format ||
          '',
        copy:
          prop?.creative_copy ||
          prop?.copy ||
          prop?.mensaje ||
          prop?.texto ||
          prop?.intervencion ||
          prop?.titulo ||
          '',
        cta: prop?.cta || '',
        relatedOpportunityId:
          prop?.opportunity_id ||
          prop?.oportunidad_id ||
          opportunities[0]?.id ||
          null,
        statusLabel: PROPOSAL_STATUS_LABEL,
      });
    });

    const geokeysCount =
      typeof ter?.geokeys_count === 'number'
        ? ter.geokeys_count
        : Array.isArray(ter?.hexagons)
        ? ter.hexagons.length
        : null;

    const estimatedPop =
      typeof ter?.audiencia_adultos === 'number'
        ? ter.audiencia_adultos
        : typeof ter?.poblacion_potencial === 'number'
        ? ter.poblacion_potencial
        : null;

    territories.push({
      id: tId,
      index: tIdx + 1,
      name: ter?.nombre || ter?.name || `Territorio 0${tIdx + 1}`,
      summary: ter?.resumen || '',
      geokeysCount,
      estimatedAdultPopulation: estimatedPop,
      populationDisclaimer: POPULATION_DISCLAIMER,
      opportunities,
      proposals,
    });
  });

  // 3. Diagnóstico Creativo ABCD (respeta full | summary | hidden)
  const evalCreativa = source?.evaluacion_creativa || null;
  const abcdAvailable = Boolean(evalCreativa);
  const abcdState: DataAvailabilityState = abcdAvailable ? 'available' : 'empty';
  const abcdMode = config.abcdDisplayMode || 'full';

  const rawDims =
    evalCreativa?.dimensiones ||
    evalCreativa?.abcd_dimensiones ||
    evalCreativa?.abcd ||
    null;

  const dimensions: ClientReportAbcdDimensionVM[] = evalCreativa
    ? [
        {
          key: 'attention',
          label: 'Attention',
          score: typeof rawDims?.attention?.score === 'number'
            ? rawDims.attention.score
            : typeof rawDims?.A?.score === 'number'
            ? rawDims.A.score
            : null,
          summary: rawDims?.attention?.resumen || rawDims?.A?.resumen || rawDims?.attention?.summary || '',
        },
        {
          key: 'branding',
          label: 'Branding',
          score: typeof rawDims?.branding?.score === 'number'
            ? rawDims.branding.score
            : typeof rawDims?.B?.score === 'number'
            ? rawDims.B.score
            : null,
          summary: rawDims?.branding?.resumen || rawDims?.B?.resumen || rawDims?.branding?.summary || '',
        },
        {
          key: 'connection',
          label: 'Connection',
          score: typeof rawDims?.connection?.score === 'number'
            ? rawDims.connection.score
            : typeof rawDims?.C?.score === 'number'
            ? rawDims.C.score
            : null,
          summary: rawDims?.connection?.resumen || rawDims?.C?.resumen || rawDims?.connection?.summary || '',
        },
        {
          key: 'direction',
          label: 'Direction',
          score: typeof rawDims?.direction?.score === 'number'
            ? rawDims.direction.score
            : typeof rawDims?.D?.score === 'number'
            ? rawDims.D.score
            : null,
          summary: rawDims?.direction?.resumen || rawDims?.D?.resumen || rawDims?.direction?.summary || '',
        },
      ]
    : [];

  // 4. Plan de validación (Testing Framework)
  const rawTf =
    source?.testing_framework ||
    input.report_sections?.testing_framework?.data ||
    input.report_sections?.testing_framework ||
    null;
  const tfSectionState = input.report_sections?.testing_framework?.state;
  const hasMockupAssets = Boolean(
    tfSectionState === 'mock' ||
      rawTf?.isMockup ||
      rawTf?.mockup ||
      rawTf?.status === 'mock' ||
      rawTf?.images_are_mockups !== false
  );
  const testingState: DataAvailabilityState = !rawTf
    ? 'empty'
    : hasMockupAssets
    ? 'illustrative'
    : 'available';

  const commercialExecutiveSummary = buildCommercialTerritorialSummary(
    source?.geo_intelligence?.resumen_ejecutivo || '',
    territories,
    rawTerritories.length
  );

  const heroTitle =
    (input.customHero?.title || '').trim() ||
    meta?.campaign ||
    ctx?.campania ||
    'Reporte de Campaña';
  const heroSubtitle =
    (input.customHero?.subtitle || '').trim() ||
    'De la inteligencia territorial a las oportunidades de adaptación creativa.';
  const heroKicker =
    (input.customHero?.kicker || '').trim() ||
    'REPORTE DE INTELIGENCIA CREATIVA · ADVANCED TV';
  const heroDescription = (input.customHero?.description || '').trim();

  return {
    renderMode,
    sourceDiagnostics: {
      primarySource,
      hasSourceConflict,
      conflictMessage,
    },
    hero: {
      kicker: heroKicker,
      title: heroTitle,
      subtitle: heroSubtitle,
      description: heroDescription,
    },
    meta: {
      brand: meta?.brand || ctx?.marca || '',
      campaign: meta?.campaign || ctx?.campania || '',
      country: meta?.country || ctx?.mercado || '',
      objective: meta?.objective || ctx?.objetivo || '',
      date: meta?.date || '',
      videoDuration: meta?.video_duration || '',
    },
    availability: {
      territorial: territorialState,
      abcd: abcdState,
      variants: variantsState,
      videoObjects: videoObjectsState,
      testingFramework: testingState,
      creativeServices: creativeServicesState,
    },
    territorialSection: {
      hasData: hasRawTerritorial && territories.length > 0,
      executiveSummary: commercialExecutiveSummary,
      emptyFallbackMessage: !hasRawTerritorial
        ? 'No se dispone de contexto geográfico en esta ejecución. El diagnóstico creativo ABCD y el plan de validación permanecen disponibles.'
        : territories.length === 0
        ? 'No hay territorios seleccionados en la curaduría editorial actual.'
        : null,
      totalSourceTerritories: rawTerritories.length,
      territories,
    },
    abcdSection: {
      visible: abcdMode !== 'hidden' && abcdAvailable,
      displayMode: abcdMode,
      score: typeof evalCreativa?.score === 'number' ? evalCreativa.score : null,
      scoreMax:
        typeof evalCreativa?.score_max === 'number' && evalCreativa.score_max > 0
          ? evalCreativa.score_max
          : null,
      scoreDisplay:
        typeof evalCreativa?.score === 'number'
          ? typeof evalCreativa?.score_max === 'number' &&
            evalCreativa.score_max > 0 &&
            evalCreativa.score_max !== 100 &&
            evalCreativa.score <= evalCreativa.score_max
            ? `${Math.round((evalCreativa.score / evalCreativa.score_max) * 100)}%`
            : `${Math.round(evalCreativa.score)}%`
          : null,
      scoreUnit: '%',
      interpretation:
        evalCreativa?.interpretacion ||
        evalCreativa?.insight_principal ||
        evalCreativa?.descripcion ||
        evalCreativa?.resumen ||
        '',
      strengths: Array.isArray(evalCreativa?.fortalezas)
        ? [...evalCreativa.fortalezas]
        : Array.isArray(evalCreativa?.strengths)
        ? [...evalCreativa.strengths]
        : [],
      opportunities: Array.isArray(evalCreativa?.oportunidades)
        ? [...evalCreativa.oportunidades]
        : Array.isArray(evalCreativa?.weaknesses)
        ? [...evalCreativa.weaknesses]
        : [],
      dimensions: abcdMode === 'full' ? dimensions : [],
      emptyFallbackMessage: !abcdAvailable
        ? 'El diagnóstico creativo ABCD no está disponible para esta ejecución.'
        : null,
    },
    testingFrameworkSection: {
      visible: Boolean(config.showTestingFramework) && Boolean(rawTf),
      hasMockupAssets,
      mockupDisclaimer: hasMockupAssets ? MOCKUP_DISCLAIMER : null,
      hypothesisStatus: 'pending_validation',
      hypothesisStatusLabel: HYPOTHESIS_PENDING_LABEL,
      hypothesis: rawTf?.hypothesis || rawTf?.hipotesis || '',
      kpis: Array.isArray(rawTf?.kpis) ? [...rawTf.kpis] : [],
      stages: ['CREATE', 'TEST', 'MEASURE', 'LEARN'],
    },
    creativeServicesSection: {
      visible: false,
      reasonHidden: creativeServicesIsMock
        ? 'Creative Services permanece oculto en Reporte Cliente mientras sus datos estén en estado mock.'
        : null,
    },
  };
}
