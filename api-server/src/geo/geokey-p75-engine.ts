/**
 * Motor Estadístico Determinístico GeoKey Intelligence (Percentil 75 / Mediana P50).
 *
 * Principios garantizados:
 *  - 0 pesos arbitrarios / 0 MCDA.
 *  - 0 GeoKeys eliminados (todo lo que no alcanza P75 va a Video Máster con diagnóstico U1-U4).
 *  - Exacta paridad matemática con la metodología validada en `ejecutar_prueba_metodologica_geokey_intelligence.py`.
 */

import {
  ClassifiedGeoKeyRow,
  MasterDiagnosticCode,
  OpportunityTerritoryGroup,
  OvertureGeoKeyRecord,
} from './geo.types';
import { OpportunityAxisConfig } from './taxonomy-profiles';

export const MIN_POIS_SHARE = 15;

export interface EnrichedInputItem {
  geokey: string;
  country_code: string;
  estado: string;
  municipio: string;
  lat: number;
  lng: number;
  area_km2: number;
  adults: number;
  estrato: string;
  overture: OvertureGeoKeyRecord | null;
}

/** Percentil con interpolación lineal idéntico a `pctile()` en el script validado. */
export function percentile(values: number[], q: number): number {
  const sorted = values.filter(v => Number.isFinite(v)).sort((a, b) => a - b);
  if (sorted.length === 0) return 0;
  const idx = q * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.min(lo + 1, sorted.length - 1);
  const frac = idx - lo;
  return sorted[lo] * (1 - frac) + sorted[hi] * frac;
}

/** Rango empírico percentil (0..100) para desempate determinístico sin pesos subjetivos. */
export function empiricalRankPct(sortedVals: number[], x: number | null): number {
  if (x === null || !Number.isFinite(x) || sortedVals.length === 0) return 0;
  let lo = 0;
  let hi = sortedVals.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sortedVals[mid] <= x) lo = mid + 1;
    else hi = mid;
  }
  return Number(((100 * lo) / sortedVals.length).toFixed(2));
}

interface AxisThresholdPack {
  shareQ: number;
  share65: number;
  share60: number;
  share50: number;
  shareSorted: number[];
  densQ: number;
  dens90: number;
  dens50: number;
  densSorted: number[];
  luDensQ: number;
  luDens50: number;
  luDensSorted: number[];
}

export interface P75EvaluationOutput {
  classifiedRows: ClassifiedGeoKeyRow[];
  thresholds: Record<string, { p75: number; p50: number }>;
  opportunities: OpportunityTerritoryGroup[];
  desgloseMaster: {
    U1_SIN_COBERTURA_API: number;
    U2_BAJA_DENSIDAD_MUESTRAL: number;
    U3_ENTORNO_RURAL_AGRICOLA: number;
    U4_URBANO_COMUN_SIN_PICO_P75: number;
  };
  conteoPorOportunidad: Record<string, { total: number; principal: number }>;
  prioridadEstratoEnOportunidad: number;
}

const ZERO_OVERTURE_FALLBACK: OvertureGeoKeyRecord = {
  country_code: '',
  geokey: '',
  estado: null,
  municipio: null,
  latitud_centro_hexagono: null,
  longitud_centro_hexagono: null,
  nivel_resolucion_h3: 7,
  area_hexagono_km2: 5.16,
  poblacion_adultos_total: null,
  densidad_adultos_por_km2: null,
  estrato_socioeconomico_amai: null,
  gasto_promedio_estimado: null,
  total_negocios_y_lugares: 0,
  densidad_negocios_por_km2: 0,
  confianza_promedio_datos_overture: null,
  total_sucursales_de_marca_o_cadena: 0,
  cantidad_comercio_y_tiendas: 0,
  porcentaje_comercio_y_tiendas: 0,
  cantidad_restaurantes_y_bebidas: 0,
  porcentaje_restaurantes_y_bebidas: 0,
  cantidad_oficinas_y_servicios_profesionales: 0,
  porcentaje_oficinas_y_servicios_profesionales: 0,
  cantidad_belleza_y_cuidado_personal: 0,
  porcentaje_belleza_y_cuidado_personal: 0,
  cantidad_salud_clinicas_y_hospitales: 0,
  porcentaje_salud_clinicas_y_hospitales: 0,
  cantidad_transporte_y_movilidad: 0,
  porcentaje_transporte_y_movilidad: 0,
  cantidad_escuelas_y_universidades: 0,
  porcentaje_escuelas_y_universidades: 0,
  cantidad_deporte_y_recreacion: 0,
  porcentaje_deporte_y_recreacion: 0,
  cantidad_museos_y_sitios_culturales: 0,
  porcentaje_museos_y_sitios_culturales: 0,
  cantidad_oficinas_gobierno_y_comunidad: 0,
  porcentaje_oficinas_gobierno_y_comunidad: 0,
  cantidad_cines_arte_y_entretenimiento: 0,
  porcentaje_cines_arte_y_entretenimiento: 0,
  cantidad_hoteles_y_hospedaje: 0,
  porcentaje_hoteles_y_hospedaje: 0,
  cantidad_agencias_talleres_y_gasolineras: 0,
  cantidad_bancos_cajeros_y_finanzas: 0,
  cantidad_supermercados_abarrotes_y_conveniencia: 0,
  cantidad_restaurantes_cafeterias_y_comida_rapida: 0,
  cantidad_farmacias_consultorios_y_laboratorios: 0,
  sector_principal_del_hexagono: null,
  cantidad_en_sector_principal: 0,
  tipo_negocio_mas_frecuente_1: null,
  cantidad_tipo_negocio_1: 0,
  tipo_negocio_mas_frecuente_2: null,
  cantidad_tipo_negocio_2: 0,
  tipo_negocio_mas_frecuente_3: null,
  cantidad_tipo_negocio_3: 0,
  principales_marcas_y_cadenas_presentes: null,
  ejemplos_nombres_negocios_reales: null,
  total_zonas_uso_de_suelo_mapeadas: 0,
  zonas_suelo_habitacional_residencial: 0,
  zonas_suelo_parques_y_areas_verdes: 0,
  zonas_suelo_recreativo_y_deportivo: 0,
  zonas_suelo_campus_y_escuelas: 0,
  zonas_suelo_urbano_y_comercial: 0,
  zonas_suelo_agricola_y_cultivo: 0,
  zonas_suelo_hospitalario_y_medico: 0,
  uso_de_suelo_predominante: null,
  cantidad_zonas_uso_predominante: 0,
  detalle_todos_los_usos_de_suelo: null,
  version_datos_overture_maps: null,
  metodo_geolocalizacion_aplicado: null,
};

export function runP75Classification(
  items: EnrichedInputItem[],
  axes: OpportunityAxisConfig[],
  options: {
    quantile?: number;
    targetEstratos?: string[];
  } = {}
): P75EvaluationOutput {
  const q = options.quantile ?? 0.75;
  const qTag = `P${Math.round(q * 100)}`;
  const targetEstratoSet = new Set(
    (options.targetEstratos || ['AB', 'C+']).map(e => e.trim().toUpperCase()).filter(Boolean)
  );

  // 1. Pre-calcular métricas derivadas (densidad/km² y share%) por cada eje + share corporativo global + totales globales (municipios y marcas)
  const corpShareAll: number[] = [];
  const muniTotalInCsv = new Map<string, number>();
  const globalBrandCounts = new Map<string, number>();
  const itemMetrics = items.map(item => {
    const mKey = `${item.estado}__${item.municipio}`;
    muniTotalInCsv.set(mKey, (muniTotalInCsv.get(mKey) || 0) + 1);

    const ov = item.overture || ZERO_OVERTURE_FALLBACK;
    if (ov.principales_marcas_y_cadenas_presentes) {
      const seenInHex = new Set<string>();
      for (const part of ov.principales_marcas_y_cadenas_presentes.split('|')) {
        const cleaned = part.replace(/\(\d+\)/g, '').trim();
        if (cleaned && !seenInHex.has(cleaned)) {
          seenInHex.add(cleaned);
          globalBrandCounts.set(cleaned, (globalBrandCounts.get(cleaned) || 0) + 1);
        }
      }
    }
    const area = item.area_km2 > 0 ? item.area_km2 : 5.16;
    const totPois = ov.total_negocios_y_lugares || 0;
    const totBase = ov.total_zonas_uso_de_suelo_mapeadas || 0;
    const hasReliableShare = totPois >= MIN_POIS_SHARE;
    const sCorp = hasReliableShare
      ? (ov.cantidad_oficinas_y_servicios_profesionales / totPois) * 100
      : null;
    if (sCorp !== null) corpShareAll.push(sCorp);

    const perAxis: Record<
      string,
      { poiCount: number; dens: number; share: number | null; luCount: number; luDens: number }
    > = {};

    for (const ax of axes) {
      const poiCount = ax.getPoiCount(ov);
      const dens = poiCount / area;
      const share = hasReliableShare ? (poiCount / totPois) * 100 : null;
      const luCount = ax.getLandUseCount ? ax.getLandUseCount(ov) : 0;
      const luDens = luCount / area;
      perAxis[ax.id] = { poiCount, dens, share, luCount, luDens };
    }

    return { item, ov, totPois, totBase, hasReliableShare, sCorp, perAxis };
  });

  const corpShareP75 = percentile(corpShareAll, q);

  // 2. Calcular umbrales P75 y P50 exactos para cada eje activo (SIN contaminación de ceros U1/U2/U3 vacíos)
  const axisThresholds: Record<string, AxisThresholdPack> = {};
  const publicThresholds: Record<string, { p75: number; p50: number }> = {};

  for (const ax of axes) {
    const shareVals: number[] = [];
    const densVals: number[] = [];
    const luDensVals: number[] = [];
    for (const im of itemMetrics) {
      const m = im.perAxis[ax.id];
      if (m.share !== null) {
        shareVals.push(m.share);
        // Calcular densidad solo sobre hexágonos urbanos con muestra válida (>= MIN_POIS_SHARE)
        // para que los hexágonos vacíos/rurales (U1/U2/U3) no hundan artificialmente el umbral P75.
        densVals.push(m.dens);
      }
      if (ax.getLandUseCount && im.totBase >= 3 && m.luCount > 0) {
        // Calcular densidad de uso de suelo solo sobre hexágonos donde ese uso de suelo existe
        luDensVals.push(m.luDens);
      }
    }

    const shareSorted = [...shareVals].sort((a, b) => a - b);
    const densSorted = [...densVals].sort((a, b) => a - b);
    const luDensSorted = [...luDensVals].sort((a, b) => a - b);

    const pack: AxisThresholdPack = {
      shareQ: percentile(shareVals, q),
      share65: percentile(shareVals, 0.65),
      share60: percentile(shareVals, 0.6),
      share50: percentile(shareVals, 0.5),
      shareSorted,
      densQ: percentile(densVals, q),
      dens90: percentile(densVals, 0.9),
      dens50: percentile(densVals, 0.5),
      densSorted,
      luDensQ: percentile(luDensVals, q),
      luDens50: percentile(luDensVals, 0.5),
      luDensSorted,
    };
    axisThresholds[ax.id] = pack;

    publicThresholds[`${ax.id}_share_pct`] = {
      p75: Number(pack.shareQ.toFixed(2)),
      p50: Number(pack.share50.toFixed(2)),
    };
    publicThresholds[`${ax.id}_dens_km2`] = {
      p75: Number(pack.densQ.toFixed(2)),
      p50: Number(pack.dens50.toFixed(2)),
    };
    if (ax.getLandUseCount) {
      publicThresholds[`${ax.id}_land_use_km2`] = {
        p75: Number(pack.luDensQ.toFixed(2)),
        p50: Number(pack.luDens50.toFixed(2)),
      };
    }
  }

  // 3. Clasificar 100% de las GeoKeys (0 eliminadas)
  const classifiedRows: ClassifiedGeoKeyRow[] = [];
  const desgloseMaster = {
    U1_SIN_COBERTURA_API: 0,
    U2_BAJA_DENSIDAD_MUESTRAL: 0,
    U3_ENTORNO_RURAL_AGRICOLA: 0,
    U4_URBANO_COMUN_SIN_PICO_P75: 0,
  };
  const conteoPorOportunidad: Record<string, { total: number; principal: number }> = {};
  for (const ax of axes) {
    conteoPorOportunidad[ax.id] = { total: 0, principal: 0 };
  }

  let prioridadEstratoEnOportunidad = 0;

  // Acumuladores por oportunidad para construir `opportunities` (para Vertex AI y MapLibre)
  const opBuckets = new Map<
    string,
    {
      axis: OpportunityAxisConfig;
      totalGeokeys: number;
      primaryRows: ClassifiedGeoKeyRow[];
      prioridadEstrato: number;
      adultos: number;
      brandCounts: Map<string, number>;
      exampleSet: Set<string>;
      muniMap: Map<string, { estado: string; municipio: string; geokeys: number; adultos: number }>;
    }
  >();
  for (const ax of axes) {
    opBuckets.set(ax.id, {
      axis: ax,
      totalGeokeys: 0,
      primaryRows: [],
      prioridadEstrato: 0,
      adultos: 0,
      brandCounts: new Map(),
      exampleSet: new Set(),
      muniMap: new Map(),
    });
  }

  for (const { item, ov, totPois, sCorp, perAxis } of itemMetrics) {
    const activeOps: string[] = [];
    const opStrength: Record<string, number> = {};
    const evParts: string[] = [];
    const whyParts: string[] = [];

    for (const ax of axes) {
      const m = perAxis[ax.id];
      const th = axisThresholds[ax.id];

      let poiTriggered = false;
      let poiViaShare = false;
      let poiViaDens = false;

      if (m.poiCount >= ax.minPoiCount && m.share !== null) {
        const corpGuardOk = !ax.excludeCorporatePeakOnPoiPath || sCorp === null || sCorp < corpShareP75;
        if (corpGuardOk) {
          if (ax.excludeCorporatePeakOnPoiPath) {
            // Regla exacta OP3 vía B: especialización share >= P75 y no distrito corporativo
            poiViaShare = m.share >= th.shareQ;
            poiTriggered = poiViaShare;
          } else {
            // Vía principal: Especialización relativa (share >= P75), 100% independiente de densidad poblacional.
            // Vía secundaria (solo hubs masivos reales): densidad extrema Top 10% (P90) + especialización >= P65.
            poiViaShare = m.share >= th.shareQ;
            poiViaDens = m.dens >= th.dens90 && m.share >= th.share65;
            poiTriggered = poiViaShare || poiViaDens;
          }
        }
      }

      let luTriggered = false;
      if (ax.getLandUseCount && ax.minLandUseCount !== undefined && th.luDensSorted.length > 0) {
        const luBasic = m.luCount >= ax.minLandUseCount && m.luDens >= th.luDensQ;
        // Exigir confirmación de especialización (share >= P60 si hay POIs suficientes) para que
        // polígonos genéricos de ciudades densas no disparen sin vocación real.
        luTriggered = luBasic && (m.share === null || m.share >= th.share60);
      }

      if (poiTriggered || luTriggered) {
        activeOps.push(ax.id);
        const sRank = m.share !== null ? empiricalRankPct(th.shareSorted, m.share) : 0;
        const lRank = luTriggered ? empiricalRankPct(th.luDensSorted, m.luDens) : 0;
        // Desempate por ESPECIALIZACIÓN RELATIVA (sRank) para que las ciudades densas no ganen por volumen bruto
        opStrength[ax.id] = poiTriggered ? sRank : Math.max(sRank, lRank);

        if (poiTriggered) {
          evParts.push(
            `${ax.id} [POIs=${m.poiCount}, ${m.dens.toFixed(1)}/km², share=${(m.share ?? 0).toFixed(1)}% >= ${
              poiViaShare ? qTag : `Dens ${qTag} & P50`
            }]`
          );
          whyParts.push(
            `${ax.shortLabel}: concentra ${m.poiCount} lugares (${(m.share ?? 0).toFixed(1)}% participación local, Top 25%)`
          );
        } else {
          evParts.push(
            `${ax.id} [Uso suelo=${m.luCount} políg., ${m.luDens.toFixed(2)}/km² >= ${qTag}]`
          );
          whyParts.push(
            `${ax.shortLabel}: concentra ${m.luCount} polígonos territoriales (${m.luDens.toFixed(2)}/km², Top 25%)`
          );
        }
      }
    }

    const estratoClean = (item.estrato || ov.estrato_socioeconomico_amai || '').trim().toUpperCase();
    const esPrioridadEstrato = targetEstratoSet.size > 0 && targetEstratoSet.has(estratoClean);
    const totBase = ov.total_zonas_uso_de_suelo_mapeadas || 0;
    const zAgri = ov.zonas_suelo_agricola_y_cultivo || 0;
    const usoPred = (ov.uso_de_suelo_predominante || '').toLowerCase();

    let tieneOportunidad = false;
    let decision: 'SI_OPORTUNIDAD' | 'NO_VIDEO_MASTER' = 'NO_VIDEO_MASTER';
    let primaryOp = 'CONTROL_VIDEO_MASTER';
    let diagnostico: MasterDiagnosticCode = 'U4_URBANO_COMUN_SIN_PICO_P75';
    let piezaVideo = 'Video Master Original (Sin forzar personalización)';
    let evStr = '';
    let whyStr = '';

    if (activeOps.length > 0) {
      tieneOportunidad = true;
      decision = 'SI_OPORTUNIDAD';
      diagnostico = 'CON_OPORTUNIDAD_ACTIVA';
      // Desempate determinístico por mayor rango empírico; en empate exacto, orden de ejes
      const axisIndex = new Map(axes.map((a, idx) => [a.id, idx]));
      primaryOp = [...activeOps].sort((a, b) => {
        const diff = (opStrength[b] || 0) - (opStrength[a] || 0);
        if (Math.abs(diff) > 1e-9) return diff;
        return (axisIndex.get(a) ?? 999) - (axisIndex.get(b) ?? 999);
      })[0];

      const primaryAxisObj = axes.find(a => a.id === primaryOp);
      piezaVideo = `Adaptación Contextual: ${primaryAxisObj?.shortLabel || primaryOp}`;
      evStr = evParts.join(' | ');
      whyStr = `En ${item.municipio} (${item.estado}): ${whyParts.join(' + ')}.`;

      if (esPrioridadEstrato) prioridadEstratoEnOportunidad++;
      for (const opId of activeOps) {
        conteoPorOportunidad[opId].total++;
        const bucket = opBuckets.get(opId);
        if (bucket) bucket.totalGeokeys++;
      }
      conteoPorOportunidad[primaryOp].principal++;
    } else {
      if (totPois === 0 && totBase === 0) {
        diagnostico = 'U1_SIN_COBERTURA_API';
        desgloseMaster.U1_SIN_COBERTURA_API++;
        evStr = '0 POIs y 0 polígonos en Overture (se conserva activo en Video Máster).';
        whyStr = `En ${item.municipio} (${item.estado}): sin cobertura cartográfica Overture (U1). Corre Video Máster.`;
      } else if (totPois < MIN_POIS_SHARE && totBase < 3) {
        diagnostico = 'U2_BAJA_DENSIDAD_MUESTRAL';
        desgloseMaster.U2_BAJA_DENSIDAD_MUESTRAL++;
        evStr = `${totPois} POIs (<${MIN_POIS_SHARE}) y ${totBase} zonas (<3); muestra insuficiente para porcentajes estables.`;
        whyStr = `En ${item.municipio} (${item.estado}): baja densidad muestral (${totPois} POIs, U2). Corre Video Máster.`;
      } else if (zAgri >= 2 || ['agriculture', 'horticulture', 'managed'].includes(usoPred)) {
        diagnostico = 'U3_ENTORNO_RURAL_AGRICOLA';
        desgloseMaster.U3_ENTORNO_RURAL_AGRICOLA++;
        evStr = `Suelo predominante='${usoPred || 'rural'}', zonas_agricolas=${zAgri}.`;
        whyStr = `En ${item.municipio} (${item.estado}): entorno predominantemente rural/agrícola (U3). Corre Video Máster.`;
      } else {
        diagnostico = 'U4_URBANO_COMUN_SIN_PICO_P75';
        desgloseMaster.U4_URBANO_COMUN_SIN_PICO_P75++;
        evStr = `${totPois} POIs activos, pero ningún eje alcanza ${qTag}.`;
        whyStr = `En ${item.municipio} (${item.estado}): zona urbana común sin pico ${qTag} en los ejes activos (U4). Corre Video Máster.`;
      }
    }

    const row: ClassifiedGeoKeyRow = {
      geokey: item.geokey,
      country_code: item.country_code,
      estado: item.estado,
      municipio: item.municipio,
      lat: item.lat,
      lng: item.lng,
      area_km2: Number(item.area_km2.toFixed(4)),
      adults: item.adults,
      estrato: estratoClean || 'NO_DISPONIBLE',
      es_prioridad_estrato: esPrioridadEstrato,
      tiene_oportunidad: tieneOportunidad,
      decision_oportunidad: decision,
      num_oportunidades: activeOps.length,
      oportunidades_detectadas: activeOps,
      oportunidad_principal: primaryOp,
      pieza_video_asignada: piezaVideo,
      diagnostico_master: diagnostico,
      evidencia_matematica_p75: evStr,
      declaracion_por_que: whyStr,
      total_pois: totPois,
      total_land_use: totBase,
      sector_principal: ov.sector_principal_del_hexagono,
      uso_suelo_predominante: ov.uso_de_suelo_predominante,
      marcas_reales: ov.principales_marcas_y_cadenas_presentes || '',
      ejemplos_negocios: ov.ejemplos_nombres_negocios_reales || '',
      enrichment_source: item.overture ? 'db_catalog' : 'missing_in_db',
    };

    classifiedRows.push(row);

    // Poblar bucket de oportunidad principal (para Vertex AI y mini-mapas MapLibre)
    if (tieneOportunidad) {
      const bucket = opBuckets.get(primaryOp);
      if (bucket) {
        bucket.primaryRows.push(row);
        bucket.adultos += row.adults;
        if (esPrioridadEstrato) bucket.prioridadEstrato++;

        const mKey = `${row.estado}__${row.municipio}`;
        const existingM = bucket.muniMap.get(mKey);
        if (existingM) {
          existingM.geokeys++;
          existingM.adultos += row.adults;
        } else {
          bucket.muniMap.set(mKey, {
            estado: row.estado,
            municipio: row.municipio,
            geokeys: 1,
            adultos: row.adults,
          });
        }

        if (row.marcas_reales) {
          for (const part of row.marcas_reales.split('|')) {
            const cleaned = part.replace(/\(\d+\)/g, '').trim();
            if (cleaned) {
              bucket.brandCounts.set(cleaned, (bucket.brandCounts.get(cleaned) || 0) + 1);
            }
          }
        }
        if (row.ejemplos_negocios && bucket.exampleSet.size < 12) {
          for (const ex of row.ejemplos_negocios.split('|')) {
            const c = ex.trim();
            if (c && bucket.exampleSet.size < 12) bucket.exampleSet.add(c);
          }
        }
      }
    }
  }

  // 4. Construir grupos territoriales por oportunidad (alimenta Vertex AI Paso 4 + initCardMaps Angular)
  const opportunities: OpportunityTerritoryGroup[] = [];
  let tIdx = 1;
  for (const ax of axes) {
    const bucket = opBuckets.get(ax.id)!;
    if (bucket.primaryRows.length === 0 && bucket.totalGeokeys === 0) continue;

    // Centroide ponderado por adultos (o promedio simple) para centrar el mini-mapa de la oportunidad
    const rowsForCenter = bucket.primaryRows;
    let sumLat = 0;
    let sumLng = 0;
    let sumWeight = 0;
    for (const r of rowsForCenter) {
      const w = r.adults > 0 ? r.adults : 1;
      sumLat += r.lat * w;
      sumLng += r.lng * w;
      sumWeight += w;
    }
    const avgLat = sumWeight > 0 ? sumLat / sumWeight : 0;
    const avgLng = sumWeight > 0 ? sumLng / sumWeight : 0;

    // Ordenar municipios líderes por índice de concentración ponderada (geokeys * afinidad_pct),
    // evitando tanto el sesgo de tamaño bruto (municipios gigantes que dominan todo)
    // como el ruido de municipios diminutos de 1 solo GeoKey.
    const muniCandidates = Array.from(bucket.muniMap.values()).map(m => {
      const mKey = `${m.estado}__${m.municipio}`;
      const totalMuni = muniTotalInCsv.get(mKey) || m.geokeys;
      const afinidadPct = totalMuni > 0 ? (m.geokeys / totalMuni) * 100 : 0;
      const concentrationScore = m.geokeys * (afinidadPct / 100);
      return {
        ...m,
        total_municipio_geokeys: totalMuni,
        afinidad_pct: Number(afinidadPct.toFixed(1)),
        _score: concentrationScore,
      };
    });
    const hasMultiKeyMunis = muniCandidates.some(m => m.geokeys >= 2);
    const rankedMunis = (hasMultiKeyMunis ? muniCandidates.filter(m => m.geokeys >= 2) : muniCandidates)
      .sort((a, b) => b._score - a._score || b.geokeys - a.geokeys)
      .slice(0, 8)
      .map(({ _score, ...rest }) => rest);
    const topMunicipios = rankedMunis;

    // Ordenar top_marcas por sobrerrepresentación (Lift en esta categoría vs. el CSV completo),
    // evitando que cadenas omnipresentes en todo el país dominen todas las categorías sin aportar señal diferencial.
    const totalItemsCount = Math.max(items.length, 1);
    const bucketSize = Math.max(bucket.primaryRows.length, 1);
    const brandEntries = Array.from(bucket.brandCounts.entries()).map(([name, count]) => {
      const globalCount = globalBrandCounts.get(name) || count;
      const catRate = count / bucketSize;
      const globalRate = globalCount / totalItemsCount;
      const lift = globalRate > 0 ? catRate / globalRate : 1;
      // Score determinístico: Lift ponderado por log(1 + frecuencia) para evitar ruido de marcas de 1 sola aparición
      const distinctiveScore = lift * Math.log(1 + count);
      return { name, count, lift, distinctiveScore };
    });
    const minBrandFreq = bucketSize >= 30 ? 3 : 2;
    const distinctiveBrands = brandEntries
      .filter(b => b.count >= minBrandFreq && b.lift >= 1.15)
      .sort((a, b) => b.distinctiveScore - a.distinctiveScore);
    const fallbackBrands = brandEntries
      .filter(b => !distinctiveBrands.some(d => d.name === b.name))
      .sort((a, b) => b.distinctiveScore - a.distinctiveScore);
    const topMarcas = [...distinctiveBrands, ...fallbackBrands].slice(0, 10).map(b => b.name);

    const thPack = axisThresholds[ax.id];
    const umbralResumen = `${qTag} Share >= ${thPack.shareQ.toFixed(2)}% (P50 ${thPack.share50.toFixed(
      2
    )}%) | Densidad >= ${thPack.densQ.toFixed(2)}/km²`;

    opportunities.push({
      territorio_id: `T0${tIdx}`,
      opportunity_id: ax.id,
      nombre: ax.displayName,
      descripcion: ax.description,
      total_geokeys_total: bucket.totalGeokeys,
      total_geokeys_principal: bucket.primaryRows.length,
      geokeys_prioridad_estrato: bucket.prioridadEstrato,
      audiencia_adultos: bucket.adultos,
      coordenada_central: `${avgLat.toFixed(4)}, ${avgLng.toFixed(4)}`,
      top_municipios: topMunicipios,
      top_marcas: topMarcas,
      ejemplos_negocios: Array.from(bucket.exampleSet).slice(0, 8),
      hexagons: bucket.primaryRows.map(r => r.geokey),
      zone_details: bucket.primaryRows.map(r => ({
        geokey: r.geokey,
        municipio: r.municipio,
        estado: r.estado,
        adults: r.adults,
        lat: Number(r.lat.toFixed(5)),
        lng: Number(r.lng.toFixed(5)),
        lugares: (r.ejemplos_negocios || r.marcas_reales || '')
          .split('|')
          .map(s => s.replace(/\(\d+\)/g, '').trim())
          .filter(Boolean)
          .slice(0, 4)
          .join(' · '),
        motivo: (r.declaracion_por_que || '')
          .replace(/\(.*?Top\s*25%\)/gi, '')
          .replace(/\s+/g, ' ')
          .trim(),
      })),
      umbral_p75_resumen: umbralResumen,
    });
    tIdx++;
  }

  return {
    classifiedRows,
    thresholds: publicThresholds,
    opportunities,
    desgloseMaster,
    conteoPorOportunidad,
    prioridadEstratoEnOportunidad,
  };
}
