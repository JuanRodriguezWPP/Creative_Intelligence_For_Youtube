/**
 * Modelo tipado y agnóstico para la narrativa de respaldo territorial (Vista 02).
 * Separa estrictamente los 4 niveles narrativos:
 *   1. territorial_finding (hechos y características verificables del territorio)
 *   2. audiovisual_evidence (hallazgo y escena concreta del vídeo máster por segment_id)
 *   3. strategic_connection (cruce verificable territorio + vídeo + brief, sin repetir Vista 01)
 *   4. creative_justification (referencia trazable a la propuesta de Vista 01)
 *
 * Independiente de marca, campaña, producto o tipología territorial.
 */

export type NarrativeSourceType = 'measured' | 'analytical' | 'ai_inferred' | 'editorial';

export interface TerritorialTrait {
  icon: string;
  title: string;
  description: string;
}

export interface TerritorialFindingLevel {
  sourceType: NarrativeSourceType;
  summary: string;
  keyTraits: TerritorialTrait[];
  estimatedAdultPopulation: {
    value: number;
    formatted: string;
    disclaimer: string;
  } | null;
}

export interface AudiovisualEvidenceLevel {
  sourceType: NarrativeSourceType;
  segmentId: string | null;
  timestampSeconds: number | null;
  timestampLabel: string;
  frameUri: string;
  videoFinding: string;
  sceneDescription: string;
}

export interface StrategicConnectionLevel {
  sourceType: NarrativeSourceType;
  statement: string;
  isConclusive: boolean;
  campaignContext: {
    campaign: string;
    campaignObjective: string;
    businessObjective: string;
    audience: string;
  };
}

export interface CreativeJustificationLevel {
  sourceType: NarrativeSourceType;
  formatId: string;
  formatRationale: string;
  expectedBrandValue: string;
}

export interface TerritoryBackingNarrative {
  territoryId: string;
  territorial_finding: TerritorialFindingLevel;
  audiovisual_evidence: AudiovisualEvidenceLevel;
  strategic_connection: StrategicConnectionLevel;
  creative_justification: CreativeJustificationLevel;
}

export interface BuildTerritoryBackingInput {
  territoryId: string;
  territory: any;
  creativeAdaptation?: any;
  p75Opportunity?: any;
  avSegments?: any[];
  campaignName?: string;
  campaignObjective?: string;
  businessObjective?: string;
  audience?: string;
}

function normalizeEditorialTerms(text: string): string {
  return (text || '')
    .trim()
    .replace(/\bdel branding\b/gi, (m) => (m[0] === 'D' ? 'De la identidad de marca' : 'de la identidad de marca'))
    .replace(/\bel branding\b/gi, (m) => (m[0] === 'E' ? 'La identidad de marca' : 'la identidad de marca'))
    .replace(/\bbranding\b/gi, (m) =>
      m[0] === m[0].toUpperCase() ? 'Identidad de marca' : 'identidad de marca'
    );
}

function formatObjectiveLabel(raw: string): string {
  const clean = (raw || '').trim();
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function formatTimestamp(seconds: number | null): string {
  if (seconds === null || Number.isNaN(seconds) || seconds < 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins < 10 ? '0' + mins : mins}:${secs < 10 ? '0' + secs : secs} s`;
}

function resolveSegmentFrameUri(segmentId: string | null, avSegments?: any[]): string {
  if (!segmentId || !Array.isArray(avSegments) || !avSegments.length) return '';
  const normalizedTarget = String(segmentId).trim().replace(/^seg_0*/i, '');
  const matched = avSegments.find((seg) => {
    const rawId = String(seg?.av_segment_id ?? seg?.segment_id ?? seg?.id ?? '').trim();
    if (!rawId) return false;
    return rawId === segmentId || rawId.replace(/^seg_0*/i, '') === normalizedTarget;
  });
  return String(matched?.segment_screenshot_uri || '').trim();
}

function parseKeyTraits(territory: any): TerritorialTrait[] {
  const raw = territory?.caracteristicas_clave || territory?.indicadores_cualitativos || [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item: any): TerritorialTrait => {
      if (typeof item === 'string') {
        const clean = item.trim();
        const idx = clean.indexOf(':');
        if (idx > 0 && idx < 48) {
          return {
            icon: 'place',
            title: clean.slice(0, idx).trim(),
            description: clean.slice(idx + 1).trim(),
          };
        }
        return { icon: 'place', title: clean, description: '' };
      }
      if (item && typeof item === 'object') {
        const icon = String(item.icono || item.icon || 'place').trim() || 'place';
        const title = String(item.titulo || item.nombre || item.label || '').trim();
        const description = String(item.descripcion || item.detalle || item.valor || '').trim();
        return {
          icon,
          title: title || description,
          description: title ? description : '',
        };
      }
      return { icon: 'place', title: '', description: '' };
    })
    .filter((t) => !!t.title);
}

/**
 * Construye una síntesis territorial verificable sin atribuir intenciones conductuales
 * a la audiencia (no usa `oportunidades[0].insight`).
 */
function buildTerritorialSummary(
  territory: any,
  creativeAdaptation: any,
  p75Opportunity: any,
  keyTraits: TerritorialTrait[]
): string {
  const explicit = String(
    territory?.territorial_finding || creativeAdaptation?.territorial_finding || ''
  ).trim();
  if (explicit) return explicit;

  const territorialSignals: string[] = Array.isArray(
    creativeAdaptation?.evidence_used?.territorial_signals
  )
    ? creativeAdaptation.evidence_used.territorial_signals
        .map((s: any) => String(s || '').trim())
        .filter(Boolean)
    : [];

  if (territorialSignals.length) {
    return territorialSignals[0];
  }

  const p75Name = String(p75Opportunity?.nombre || '').trim();
  if (p75Name) {
    return `Territorio caracterizado por presencia destacada de ${p75Name.toLowerCase()}.`;
  }

  if (keyTraits.length) {
    const names = keyTraits
      .slice(0, 2)
      .map((t) => t.title)
      .join(' y ');
    return `Territorio identificado por sus características principales: ${names}.`;
  }

  return '';
}

/**
 * Construye la conexión estratégica de forma agnóstica cruzando señales verificables
 * (territorial_signals + video_signals + brief). Nunca sustituye con rationale,
 * opportunity_summary, insight ni hallazgo.
 */
function buildStrategicConnection(
  creativeAdaptation: any,
  territorialSummary: string,
  videoFinding: string,
  campaignContext: StrategicConnectionLevel['campaignContext']
): { statement: string; isConclusive: boolean } {
  const explicit = String(creativeAdaptation?.strategic_connection || '').trim();
  if (explicit) {
    return { statement: normalizeEditorialTerms(explicit), isConclusive: true };
  }

  const terSignal = String(
    creativeAdaptation?.evidence_used?.territorial_signals?.[0] || territorialSummary || ''
  )
    .trim()
    .replace(/\.$/, '');
  const vidSignal = normalizeEditorialTerms(
    String(creativeAdaptation?.evidence_used?.video_signals?.[0] || videoFinding || '')
      .trim()
      .replace(/\.$/, '')
  );

  if (!terSignal || !vidSignal) {
    return { statement: '', isConclusive: false };
  }

  const objectives: string[] = [];
  if (campaignContext.campaignObjective) {
    objectives.push(`el objetivo de campaña (${campaignContext.campaignObjective})`);
  }
  if (campaignContext.businessObjective) {
    objectives.push(`el objetivo de negocio (${campaignContext.businessObjective})`);
  }

  const objectiveClause = objectives.length
    ? `, en línea con ${objectives.join(' y ')}`
    : '';
  const audienceClause = campaignContext.audience
    ? ` para ${campaignContext.audience}`
    : '';

  const lowerTer = terSignal.charAt(0).toLowerCase() + terSignal.slice(1);
  const lowerVid = vidSignal.charAt(0).toLowerCase() + vidSignal.slice(1);

  return {
    statement: `En un territorio definido por ${lowerTer}, el hallazgo del video (${lowerVid}) ofrece una conexión contextual relevante${objectiveClause}${audienceClause}.`,
    isConclusive: true,
  };
}

export function buildTerritoryBackingNarrative(
  input: BuildTerritoryBackingInput
): TerritoryBackingNarrative {
  const territory = input.territory || {};
  const ca = input.creativeAdaptation || territory?.creative_adaptation || null;
  const primaryOpp =
    territory?.oportunidades?.[0] || territory?.oportunidades_creativas?.[0] || null;
  const ev = primaryOpp?.evidencia || null;
  const proposal = Array.isArray(ca?.adaptation_proposals) ? ca.adaptation_proposals[0] : null;

  // 1. Hallazgo territorial (verificable, sin atribuciones conductuales)
  const keyTraits = parseKeyTraits(territory);
  const territorialSummary = buildTerritorialSummary(
    territory,
    ca,
    input.p75Opportunity,
    keyTraits
  );
  const rawPop = Number(input.p75Opportunity?.audiencia_adultos || 0);
  const estimatedAdultPopulation =
    rawPop > 0
      ? {
          value: rawPop,
          formatted: Math.round(rawPop).toLocaleString('es-MX'),
          disclaimer: 'No representa alcance publicitario.',
        }
      : null;

  // 2. Evidencia audiovisual (resuelta estrictamente por segment_id)
  const segmentId =
    ev?.segment_id !== undefined && ev?.segment_id !== null && String(ev.segment_id).trim() !== ''
      ? String(ev.segment_id).trim()
      : null;
  const timestampSeconds =
    typeof ev?.timestamp_s === 'number' && !Number.isNaN(ev.timestamp_s)
      ? ev.timestamp_s
      : null;
  const videoFinding = normalizeEditorialTerms(String(primaryOpp?.hallazgo || '').trim());
  const sceneDescription = normalizeEditorialTerms(
    typeof ev === 'string'
      ? ev.trim()
      : String(ev?.descripcion || ev?.escena || '').trim()
  );
  const frameUri = resolveSegmentFrameUri(segmentId, input.avSegments);

  // 3. Conexión estratégica con la campaña (agnóstica, sin mezclar rationale/insight)
  const campaignContext = {
    campaign: String(input.campaignName || '').trim(),
    campaignObjective: formatObjectiveLabel(input.campaignObjective || ''),
    businessObjective: formatObjectiveLabel(input.businessObjective || ''),
    audience: String(input.audience || '').trim(),
  };
  const { statement, isConclusive } = buildStrategicConnection(
    ca,
    territorialSummary,
    videoFinding,
    campaignContext
  );

  // 4. Justificación creativa (trazabilidad a Vista 01, sin duplicar su contenido en Vista 02)
  const formatId = String(ca?.selected_format || territory?.adaptaciones?.[0]?.formato || '').trim();
  const formatRationale = normalizeEditorialTerms(String(ca?.format_rationale || '').trim());
  const expectedBrandValue = normalizeEditorialTerms(
    String(proposal?.justificacion || '').trim()
  );

  return {
    territoryId: input.territoryId,
    territorial_finding: {
      sourceType: estimatedAdultPopulation ? 'measured' : 'analytical',
      summary: territorialSummary,
      keyTraits,
      estimatedAdultPopulation,
    },
    audiovisual_evidence: {
      sourceType: 'analytical',
      segmentId,
      timestampSeconds,
      timestampLabel: formatTimestamp(timestampSeconds),
      frameUri,
      videoFinding,
      sceneDescription,
    },
    strategic_connection: {
      sourceType: 'ai_inferred',
      statement,
      isConclusive,
      campaignContext,
    },
    creative_justification: {
      sourceType: 'ai_inferred',
      formatId,
      formatRationale,
      expectedBrandValue,
    },
  };
}
