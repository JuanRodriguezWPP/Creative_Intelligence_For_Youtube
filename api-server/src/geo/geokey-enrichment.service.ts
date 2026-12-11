/**
 * Orquestador completo de GeoKey Intelligence (Etapas 1, 2 y 3 en Node/TS):
 *  - Etapa 1: Deduplica GeoKeys H3 L7, normaliza país y consulta en lote la DB SQL (68 columnas).
 *  - Etapa 2: Ejecuta el motor estadístico determinístico P75/P50 (0 pesos, 0 GeoKeys eliminados).
 *  - Etapa 3: Construye el CSV limpio para Ad Server (Camilo), el resumen de oportunidades para
 *             Vertex AI (Paso 4) y las coordenadas/hexágonos para los mini-mapas de Angular.
 */

import * as h3 from 'h3-js';
import { resolveCountryConfig } from './country-registry';
import { getGeoCatalogRepository } from './geo-catalog.repository';
import { EnrichedInputItem, runP75Classification } from './geokey-p75-engine';
import {
  ClassifiedGeoKeyRow,
  GeoClassifyRequest,
  GeoClassifyResponse,
  SelectedAxisRationale,
} from './geo.types';
import {
  getCatalogSummaryForAi,
  getMasterAxesList,
  MASTER_OPPORTUNITY_AXES,
  OpportunityAxisConfig,
} from './taxonomy-profiles';
import { CI_INTELLIGENCE_PROMPTS } from '../prompts';
import { VertexHelper } from '../vertex';

/**
 * Selecciona dinámicamente qué categorías del catálogo de 13 macro-categorías de Overture
 * aplican al video y brief usando Vertex AI (cero reglas hardcodeadas por marca).
 */
async function selectAxesDynamicallyFromContext(req: GeoClassifyRequest): Promise<{
  mode: 'ai_video_context' | 'explicit_axes' | 'all_catalog_fallback';
  rationale: string;
  axes: OpportunityAxisConfig[];
  selectedMeta: SelectedAxisRationale[];
}> {
  // 1. Si se enviaron ejes explícitos (ej. selección manual o test de regresión)
  if (req.activeAxes && req.activeAxes.length > 0) {
    const axes = req.activeAxes
      .map(id => MASTER_OPPORTUNITY_AXES[id])
      .filter((a): a is OpportunityAxisConfig => Boolean(a));
    if (axes.length > 0) {
      return {
        mode: 'explicit_axes',
        rationale: 'Categorías definidas explícitamente en la solicitud.',
        axes,
        selectedMeta: axes.map(a => ({
          id: a.id,
          shortLabel: a.shortLabel,
          displayName: a.displayName,
          reason: 'Selección explícita.',
        })),
      };
    }
  }

  // 2. Selección semántica real con Vertex AI leyendo el análisis del video (Paso 3) + brief de campaña
  try {
    const videoJson = JSON.stringify(req.videoContext || {}, null, 2);
    const campaignJson = JSON.stringify(
      {
        brandName: req.brandName || '',
        campaignName: req.campaignName || '',
        ...(req.campaignContext || {}),
      },
      null,
      2
    );
    const catalogJson = JSON.stringify(getCatalogSummaryForAi(), null, 2);

    const prompt = CI_INTELLIGENCE_PROMPTS.geoAxisSelection
      .replace('{{videoContextJson}}', videoJson)
      .replace('{{campaignContextJson}}', campaignJson)
      .replace('{{overtureCatalogJson}}', catalogJson);

    let parsed: any = null;
    for (let attempt = 1; attempt <= 2 && !parsed; attempt++) {
      try {
        let raw = await VertexHelper.generate(prompt, undefined, {
          responseMimeType: 'application/json',
          temperature: 0.2,
        });
        raw = raw.trim();
        if (raw.startsWith('```json')) raw = raw.substring(7);
        else if (raw.startsWith('```')) raw = raw.substring(3);
        if (raw.endsWith('```')) raw = raw.substring(0, raw.length - 3);
        const candidate = JSON.parse(raw.trim());
        if (candidate && Array.isArray(candidate.selected_axes) && candidate.selected_axes.length > 0) {
          parsed = candidate;
        }
      } catch (e: any) {
        console.warn(`[GeoKey Axis Selector IA] Intento ${attempt} fallido:`, e?.message || e);
      }
    }

    const pickedAxes: OpportunityAxisConfig[] = [];
    const pickedMeta: SelectedAxisRationale[] = [];
    const seen = new Set<string>();

    for (const item of parsed?.selected_axes || []) {
      const id = String(item?.id || '').trim();
      const ax = MASTER_OPPORTUNITY_AXES[id];
      if (ax && !seen.has(id)) {
        seen.add(id);
        pickedAxes.push(ax);
        pickedMeta.push({
          id: ax.id,
          shortLabel: ax.shortLabel,
          displayName: ax.displayName,
          reason: String(item?.reason || ax.description),
        });
      }
    }

    if (pickedAxes.length > 0) {
      console.log(
        `[GeoKey Axis Selector IA] Seleccionadas ${pickedAxes.length} categorías desde video+brief: ${pickedAxes.map(a => a.id).join(', ')}`
      );
      return {
        mode: 'ai_video_context',
        rationale: String(parsed?.selection_rationale || 'Selección dinámica según análisis del video y brief.'),
        axes: pickedAxes,
        selectedMeta: pickedMeta,
      };
    }
  } catch (err: any) {
    console.warn('[GeoKey Axis Selector IA] Fallback a catálogo completo por error en Vertex AI:', err?.message || err);
  }

  // 3. Respaldo técnico puro sin heurísticas de marca: evaluar todo el catálogo de 13 categorías
  const allAxes = getMasterAxesList();
  return {
    mode: 'all_catalog_fallback',
    rationale: 'Evaluación sobre las 13 categorías maestras de Overture Maps.',
    axes: allAxes,
    selectedMeta: allAxes.map(a => ({
      id: a.id,
      shortLabel: a.shortLabel,
      displayName: a.displayName,
      reason: a.description,
    })),
  };
}

function csvEscape(value: any): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Genera el CSV limpio listo para Ad Server (Camilo) y Plugin de Video (Laura) con el 100% de las GeoKeys. */
export function buildAdServerCsv(rows: ClassifiedGeoKeyRow[]): string {
  const headers = [
    'country_code',
    'geokey',
    'estado',
    'municipio',
    'adultos',
    'estrato',
    'es_prioridad_estrato',
    'decision_oportunidad',
    'num_oportunidades',
    'oportunidades_detectadas',
    'oportunidad_principal',
    'pieza_video_asignada',
    'diagnostico_master',
    'evidencia_matematica_p75',
    'declaracion_por_que',
    'total_pois_overture',
    'uso_suelo_predominante',
    'marcas_reales_presentes',
  ];

  const lines: string[] = [headers.join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.country_code,
        r.geokey,
        r.estado,
        r.municipio,
        r.adults,
        r.estrato,
        r.es_prioridad_estrato ? 'SI' : 'NO',
        r.decision_oportunidad,
        r.num_oportunidades,
        r.oportunidades_detectadas.join(' | '),
        r.oportunidad_principal,
        r.pieza_video_asignada,
        r.diagnostico_master,
        r.evidencia_matematica_p75,
        r.declaracion_por_que,
        r.total_pois,
        r.uso_suelo_predominante || '',
        r.marcas_reales,
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  return '\uFEFF' + lines.join('\n');
}

export async function classifyCampaignGeokeys(
  req: GeoClassifyRequest,
  opts: { includeCsv?: boolean; includeAllRows?: boolean } = { includeCsv: true, includeAllRows: false }
): Promise<GeoClassifyResponse> {
  // Resolver uno o varios países seleccionados (array `countries` o string separado por comas en `country`)
  const rawList =
    Array.isArray(req.countries) && req.countries.length > 0
      ? req.countries
      : String(req.country || 'MX')
          .split(/[,;|]+/)
          .map(s => s.trim())
          .filter(Boolean);
  const resolvedCountries = rawList.length > 0 ? rawList.map(resolveCountryConfig) : [resolveCountryConfig('MX')];
  const uniqueCountryMap = new Map(resolvedCountries.map(c => [c.code, c]));
  const countries = Array.from(uniqueCountryMap.values());
  const countryCodes = countries.map(c => c.code);
  const primaryCountry = countries[0];
  const combinedCountryName = countries.map(c => c.name).join(', ');
  const combinedCountryCode = countryCodes.join(',');

  const repo = getGeoCatalogRepository();
  await repo.init();

  // 1. Deduplicar y validar GeoKeys de entrada (preservando el 100% de los códigos únicos)
  const dedupMap = new Map<
    string,
    { geokey: string; estado: string; municipio: string; adults: number; estrato: string; lat?: number; lng?: number }
  >();

  for (const raw of req.rows || []) {
    const gk = String(raw.geokey || '').toLowerCase().trim();
    if (!gk || gk === 'geokey') continue;
    const adults = Number(raw.adults) || 0;
    const existing = dedupMap.get(gk);
    if (existing) {
      existing.adults += adults;
      if (!existing.estrato && raw.estrato) existing.estrato = String(raw.estrato).trim();
    } else {
      dedupMap.set(gk, {
        geokey: gk,
        estado: (raw.estado || '').trim() || 'Desconocido',
        municipio: (raw.municipio || '').trim() || 'Desconocido',
        adults,
        estrato: (raw.estrato || '').trim(),
        lat: raw.lat,
        lng: raw.lng,
      });
    }
  }

  const uniqueKeys = Array.from(dedupMap.keys());
  if (uniqueKeys.length === 0) {
    throw new Error('No se recibieron GeoKeys válidos en la solicitud.');
  }

  // 2. Consulta batch en la DB SQL/BigQuery por (country_code IN (...), geokey) — multi-país LATAM
  const dbMap = await repo.getByCountriesAndGeokeys(countryCodes, uniqueKeys);

  const enrichedItems: EnrichedInputItem[] = [];
  const missingKeys: string[] = [];
  let detectedRelease = 'N/A';

  for (const gk of uniqueKeys) {
    const inp = dedupMap.get(gk)!;
    const dbRec = dbMap.get(gk) || null;
    if (!dbRec) {
      missingKeys.push(gk);
    } else if (dbRec.version_datos_overture_maps && detectedRelease === 'N/A') {
      detectedRelease = dbRec.version_datos_overture_maps;
    }

    let lat = dbRec?.latitud_centro_hexagono ?? inp.lat ?? 0;
    let lng = dbRec?.longitud_centro_hexagono ?? inp.lng ?? 0;
    let areaKm2 = dbRec?.area_hexagono_km2 ?? 5.16;

    if (h3.isValidCell(gk)) {
      if (!lat && !lng) {
        const [cLat, cLng] = h3.cellToLatLng(gk);
        lat = cLat;
        lng = cLng;
      }
      if (!dbRec?.area_hexagono_km2) {
        areaKm2 = h3.cellArea(gk, h3.UNITS.km2);
      }
    }

    enrichedItems.push({
      geokey: gk,
      country_code: dbRec?.country_code || primaryCountry.code,
      estado: inp.estado !== 'Desconocido' ? inp.estado : dbRec?.estado || 'Desconocido',
      municipio: inp.municipio !== 'Desconocido' ? inp.municipio : dbRec?.municipio || 'Desconocido',
      lat,
      lng,
      area_km2: areaKm2,
      adults: inp.adults || dbRec?.poblacion_adultos_total || 0,
      estrato: inp.estrato || dbRec?.estrato_socioeconomico_amai || '',
      overture: dbRec,
    });
  }

  // 3. Selección dinámica de categorías según contexto del video + brief (Vertex AI) + motor P75/P50
  const selection = await selectAxesDynamicallyFromContext(req);
  const axes = selection.axes;

  const quantile = req.quantile ?? 0.75;
  const targetEstratos = req.targetEstratos && req.targetEstratos.length > 0 ? req.targetEstratos : ['AB', 'C+'];

  const evalRes = runP75Classification(enrichedItems, axes, {
    quantile,
    targetEstratos,
  });

  const total = evalRes.classifiedRows.length;
  const siCount = evalRes.classifiedRows.filter(r => r.tiene_oportunidad).length;
  const masterCount = total - siCount;
  const foundCount = total - missingKeys.length;

  const response: GeoClassifyResponse = {
    country_code: combinedCountryCode,
    country_codes: countryCodes,
    country_name: combinedCountryName,
    selection_mode: selection.mode,
    selection_rationale: selection.rationale,
    selected_axes: selection.selectedMeta,
    quantile,
    overture_release: detectedRelease,
    summary: {
      total_geokeys: total,
      geokeys_eliminados: 0,
      si_oportunidad: siCount,
      si_oportunidad_pct: Number(((100 * siCount) / total).toFixed(2)),
      video_master: masterCount,
      video_master_pct: Number(((100 * masterCount) / total).toFixed(2)),
      prioridad_estrato_en_oportunidad: evalRes.prioridadEstratoEnOportunidad,
      target_estratos: targetEstratos,
      cobertura_db: {
        encontrados_en_db: foundCount,
        faltantes_en_db: missingKeys.length,
        cobertura_pct: Number(((100 * foundCount) / total).toFixed(2)),
      },
      desglose_master: evalRes.desgloseMaster,
      conteo_por_oportunidad: evalRes.conteoPorOportunidad,
    },
    thresholds_p75_p50: evalRes.thresholds,
    opportunities: evalRes.opportunities,
    missing_geokeys_sample: missingKeys.slice(0, 50),
    classified_sample: evalRes.classifiedRows.slice(0, 100),
  };

  if (opts.includeCsv) {
    response.csv_ad_server_content = buildAdServerCsv(evalRes.classifiedRows);
  }
  if (opts.includeAllRows) {
    response.classified_rows = evalRes.classifiedRows;
  }

  return response;
}
