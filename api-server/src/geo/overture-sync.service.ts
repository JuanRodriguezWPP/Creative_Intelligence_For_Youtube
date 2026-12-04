/**
 * Sincronizador JS/TS de Overture Maps (AWS S3) -> Base de Datos SQL por país (68 columnas).
 *
 * Provee dos métodos:
 * 1. `syncCountryFromOvertureS3`: Consulta en vivo los Parquet de Overture Maps (Places + Base Land Use)
 *    usando `@duckdb/node-api` + `h3-js`, calcula exactamente las 68 columnas agregadas por H3 L7
 *    y guarda los resultados en la DB SQL etiquetados por `country_code`.
 * 2. `seedCountryFromFactualCsv`: Carga rápida a la DB SQL desde un CSV fáctico de 67 columnas
 *    previamente extraído (ej. los 13,180 GeoKeys validados de México).
 */

import fs from 'fs';
import crypto from 'crypto';
import * as h3 from 'h3-js';
import { DuckDBInstance } from '@duckdb/node-api';
import { resolveCountryConfig } from './country-registry';
import { getGeoCatalogRepository, normalizeDbRow } from './geo-catalog.repository';
import { OvertureGeoKeyRecord } from './geo.types';

export const DEFAULT_OVERTURE_RELEASE = process.env.OVERTURE_RELEASE || '2026-10-21.0';

export interface CountryInventoryInputRow {
  geokey: string;
  estado?: string;
  municipio?: string;
  adults?: number;
  estrato?: string;
  gasto?: number;
}

export interface SyncOvertureOptions {
  release?: string;
  targetGeokeys?: string[];
  inventoryRows?: CountryInventoryInputRow[];
  bbox?: { minLng: number; maxLng: number; minLat: number; maxLat: number };
  syncId?: string;
  onProgress?: (stage: string, progressPct: number, message: string) => void;
}

export interface SyncJobStatus {
  job_id: string;
  status: 'running' | 'completed' | 'failed';
  country_code: string;
  country_name: string;
  overture_release: string;
  total_inventory_keys: number;
  stage: string;
  progress_pct: number;
  message: string;
  started_at: string;
  finished_at?: string;
  elapsed_seconds: number;
  result?: SyncOvertureResult;
  error?: string;
}

const syncJobsRegistry = new Map<string, SyncJobStatus>();

export interface SyncOvertureResult {
  sync_id: string;
  country_code: string;
  country_name: string;
  overture_release: string;
  geokeys_synced: number;
  duration_seconds: number;
  db_engine: string;
}

/**
 * Carga masiva a la DB SQL desde un CSV fáctico de 67 columnas (agregando `country_code` = 68 columnas).
 * Usa DuckDB `read_csv_auto` para parsear RFC-4180 con precisión (comillas, BOM, tipos numéricos).
 */
export async function seedCountryFromFactualCsv(
  countryInput: string,
  csvPath: string
): Promise<SyncOvertureResult> {
  const t0 = Date.now();
  const country = resolveCountryConfig(countryInput);
  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV fáctico no encontrado: ${csvPath}`);
  }

  const repo = getGeoCatalogRepository();
  await repo.init();

  const syncId = `seed_${country.code}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const startedAt = new Date().toISOString();
  await repo.logSync({
    sync_id: syncId,
    country_code: country.code,
    overture_release: DEFAULT_OVERTURE_RELEASE,
    geokeys_synced: 0,
    status: 'running',
    source_description: `Seed desde CSV fáctico: ${csvPath}`,
    started_at: startedAt,
  });

  try {
    const tmpInst = await DuckDBInstance.create(':memory:');
    const tmpCon = await tmpInst.connect();
    const safePath = csvPath.replace(/'/g, "''");
    const reader = await tmpCon.runAndReadAll(
      `SELECT * FROM read_csv_auto('${safePath}', header=true, all_varchar=true)`
    );
    const rawRows = reader.getRowObjects();

    const records: OvertureGeoKeyRecord[] = [];
    let latestRelease = DEFAULT_OVERTURE_RELEASE;

    for (const raw of rawRows as Record<string, any>[]) {
      const gk = String(raw.geokey || '').toLowerCase().trim();
      if (!gk || gk === 'geokey') continue;

      const norm = normalizeDbRow({
        ...raw,
        country_code: country.code,
        geokey: gk,
      });

      // Garantizar lat/lng/área si faltaran
      if ((norm.latitud_centro_hexagono === null || norm.longitud_centro_hexagono === null) && h3.isValidCell(gk)) {
        const [lat, lng] = h3.cellToLatLng(gk);
        norm.latitud_centro_hexagono = lat;
        norm.longitud_centro_hexagono = lng;
      }
      if (norm.nivel_resolucion_h3 === null && h3.isValidCell(gk)) {
        norm.nivel_resolucion_h3 = h3.getResolution(gk);
      }
      if (norm.area_hexagono_km2 === null && h3.isValidCell(gk)) {
        norm.area_hexagono_km2 = Number(h3.cellArea(gk, h3.UNITS.km2).toFixed(6));
      }
      if (norm.version_datos_overture_maps) {
        latestRelease = norm.version_datos_overture_maps;
      }
      records.push(norm);
    }

    const synced = await repo.upsertBatch(records);
    const finishedAt = new Date().toISOString();

    await repo.logSync({
      sync_id: syncId,
      country_code: country.code,
      overture_release: latestRelease,
      geokeys_synced: synced,
      status: 'completed',
      source_description: `Seed completado desde CSV fáctico (${synced} GeoKeys)`,
      started_at: startedAt,
      finished_at: finishedAt,
    });

    return {
      sync_id: syncId,
      country_code: country.code,
      country_name: country.name,
      overture_release: latestRelease,
      geokeys_synced: synced,
      duration_seconds: Number(((Date.now() - t0) / 1000).toFixed(2)),
      db_engine: repo.engine,
    };
  } catch (err: any) {
    await repo.logSync({
      sync_id: syncId,
      country_code: country.code,
      overture_release: DEFAULT_OVERTURE_RELEASE,
      geokeys_synced: 0,
      status: 'failed',
      source_description: `Error en seed CSV: ${err?.message || String(err)}`,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
    });
    throw err;
  }
}

/**
 * Sincroniza un país (o un conjunto específico de GeoKeys de un país) directamente desde
 * Overture Maps AWS S3 (Places + Base Land Use) hacia la base de datos SQL (68 columnas).
 */
export async function syncCountryFromOvertureS3(
  countryInput: string,
  options: SyncOvertureOptions = {}
): Promise<SyncOvertureResult> {
  const t0 = Date.now();
  const country = resolveCountryConfig(countryInput);
  const release = options.release || DEFAULT_OVERTURE_RELEASE;
  const repo = getGeoCatalogRepository();
  await repo.init();

  const syncId = options.syncId || `s3_${country.code}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const startedAt = new Date().toISOString();
  const report = (stage: string, pct: number, message: string) => {
    try {
      options.onProgress?.(stage, pct, message);
    } catch (_) {}
  };

  report('preparing', 5, `Preparando inventario H3 L7 y bounding box para ${country.name}...`);

  // Calcular bounding box efectivo y mapa de inventario base (estado, municipio, adultos, estrato, gasto)
  let bbox = options.bbox || country.bbox;
  const inventoryMap = new Map<
    string,
    { geokey: string; estado: string | null; municipio: string | null; adults: number | null; estrato: string | null; gasto: number | null }
  >();

  for (const row of options.inventoryRows || []) {
    const gk = String(row.geokey || '').toLowerCase().trim();
    if (!gk || !h3.isValidCell(gk)) continue;
    const adults = row.adults !== undefined && row.adults !== null && Number.isFinite(Number(row.adults)) ? Math.round(Number(row.adults)) : null;
    const gasto = row.gasto !== undefined && row.gasto !== null && Number.isFinite(Number(row.gasto)) && Number(row.gasto) > 0 ? Number(row.gasto) : null;
    const estado = row.estado ? String(row.estado).trim().toUpperCase() : null;
    const municipio = row.municipio ? String(row.municipio).trim().toUpperCase() : null;
    const estrato = row.estrato && String(row.estrato).trim() !== '0' ? String(row.estrato).trim().toUpperCase() : null;

    const existing = inventoryMap.get(gk);
    if (existing) {
      if (adults !== null) existing.adults = (existing.adults || 0) + adults;
      if (!existing.estado && estado) existing.estado = estado;
      if (!existing.municipio && municipio) existing.municipio = municipio;
      if (!existing.estrato && estrato) existing.estrato = estrato;
      if (!existing.gasto && gasto) existing.gasto = gasto;
    } else {
      inventoryMap.set(gk, { geokey: gk, estado, municipio, adults, estrato, gasto });
    }
  }

  for (const rawKey of options.targetGeokeys || []) {
    const gk = String(rawKey || '').toLowerCase().trim();
    if (gk && h3.isValidCell(gk) && !inventoryMap.has(gk)) {
      inventoryMap.set(gk, { geokey: gk, estado: null, municipio: null, adults: null, estrato: null, gasto: null });
    }
  }

  const cleanTargetKeys = Array.from(inventoryMap.keys());

  if (cleanTargetKeys.length > 0 && !options.bbox) {
    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const gk of cleanTargetKeys) {
      const [lat, lng] = h3.cellToLatLng(gk);
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
    }
    const pad = 0.05;
    bbox = {
      minLng: minLng - pad,
      maxLng: maxLng + pad,
      minLat: minLat - pad,
      maxLat: maxLat + pad,
    };
  }

  await repo.logSync({
    sync_id: syncId,
    country_code: country.code,
    overture_release: release,
    geokeys_synced: 0,
    status: 'running',
    source_description: `Sync S3 Overture ${release} | bbox=${JSON.stringify(bbox)} | inventoryKeys=${cleanTargetKeys.length}`,
    started_at: startedAt,
  });

  try {
    const placesS3 = `s3://overturemaps-us-west-2/release/${release}/theme=places/type=place/*`;
    const landUseS3 = `s3://overturemaps-us-west-2/release/${release}/theme=base/type=land_use/*`;

    const tmpInst = await DuckDBInstance.create(':memory:');
    const con = await tmpInst.connect();
    report('duckdb_init', 15, 'Inicializando motor DuckDB (spatial, httpfs, h3) con spill a disco...');
    await con.run(`
      SET home_directory='/tmp';
      SET temp_directory='/tmp/duckdb_spill';
      SET preserve_insertion_order=false;
      INSTALL spatial; LOAD spatial;
      INSTALL httpfs; LOAD httpfs;
      INSTALL h3 FROM community; LOAD h3;
      SET s3_region='us-west-2';
    `);

    const sqlEsc = (v: string | null) => (v === null ? 'NULL' : `'${v.replace(/'/g, "''")}'`);
    let targetJoinSql = '';
    if (cleanTargetKeys.length > 0) {
      await con.run(`
        CREATE TEMP TABLE target_keys (
          geokey VARCHAR,
          estado VARCHAR,
          municipio VARCHAR,
          adults BIGINT,
          estrato VARCHAR,
          gasto DOUBLE
        );
      `);
      const CHUNK = 500;
      const items = Array.from(inventoryMap.values());
      for (let i = 0; i < items.length; i += CHUNK) {
        const slice = items.slice(i, i + CHUNK);
        const vals = slice
          .map(
            it =>
              `(${sqlEsc(it.geokey)}, ${sqlEsc(it.estado)}, ${sqlEsc(it.municipio)}, ${
                it.adults !== null ? it.adults : 'NULL'
              }, ${sqlEsc(it.estrato)}, ${it.gasto !== null ? it.gasto : 'NULL'})`
          )
          .join(', ');
        await con.run(`INSERT INTO target_keys VALUES ${vals};`);
      }
      targetJoinSql = 'INNER JOIN target_keys tk ON p.geokey = tk.geokey';
    }

    // 1. Extraer Places agregados por H3 L7
    report(
      'overture_places',
      30,
      `Consultando Overture Maps Places (${release}) en AWS S3 para ${cleanTargetKeys.length.toLocaleString()} GeoKeys de ${country.name}...`
    );
    await con.run(`
      CREATE TEMP TABLE overture_places_l7 AS
      WITH raw_pois AS (
        SELECT
          h3_latlng_to_cell_string(ST_Y(geometry), ST_X(geometry), 7) AS geokey,
          TRIM(names['primary']) AS name,
          NULLIF(TRIM(COALESCE(basic_category, taxonomy['primary'], '')), '') AS specific_category,
          taxonomy['hierarchy'][1] AS root_category,
          NULLIF(TRIM(brand['names']['primary']), '') AS brand_name,
          confidence
        FROM read_parquet('${placesS3}', filename=true, hive_partitioning=1)
        WHERE bbox.xmax >= ${bbox.minLng} AND bbox.xmin <= ${bbox.maxLng}
          AND bbox.ymax >= ${bbox.minLat} AND bbox.ymin <= ${bbox.maxLat}
          AND geometry IS NOT NULL
      )
      SELECT p.*
      FROM raw_pois p
      ${targetJoinSql};
    `);

    // 2. Extraer Base Land Use agregado por H3 L7
    report(
      'overture_land_use',
      65,
      `Consultando Overture Maps Base Land Use (${release}) en AWS S3 para ${country.name}...`
    );
    await con.run(`
      CREATE TEMP TABLE overture_land_use_l7 AS
      WITH raw_lu AS (
        SELECT
          h3_latlng_to_cell_string(
            ST_Y(ST_Centroid(geometry)),
            ST_X(ST_Centroid(geometry)),
            7
          ) AS geokey,
          COALESCE(NULLIF(TRIM(subtype), ''), 'unclassified') AS subtype
        FROM read_parquet('${landUseS3}', filename=true, hive_partitioning=1)
        WHERE bbox.xmax >= ${bbox.minLng} AND bbox.xmin <= ${bbox.maxLng}
          AND bbox.ymax >= ${bbox.minLat} AND bbox.ymin <= ${bbox.maxLat}
          AND geometry IS NOT NULL
      )
      SELECT p.geokey, p.subtype, COUNT(*) AS poly_count
      FROM raw_lu p
      ${targetJoinSql}
      GROUP BY p.geokey, p.subtype;
    `);

    // 3. Consolidación exacta de las 68 columnas SQL (mismo esquema que México, preservando inventario base)
    report('aggregating_68_cols', 82, `Calculando las 68 columnas agregadas por H3 L7 para ${country.name}...`);
    const universeSql =
      cleanTargetKeys.length > 0
        ? `SELECT geokey, estado, municipio, adults, estrato, gasto FROM target_keys`
        : `SELECT DISTINCT geokey, CAST(NULL AS VARCHAR) AS estado, CAST(NULL AS VARCHAR) AS municipio, CAST(NULL AS BIGINT) AS adults, CAST(NULL AS VARCHAR) AS estrato, CAST(NULL AS DOUBLE) AS gasto FROM (SELECT geokey FROM overture_places_l7 UNION SELECT geokey FROM overture_land_use_l7)`;

    const reader = await con.runAndReadAll(`
      WITH universe AS (${universeSql}),
      poi_agg AS (
        SELECT
          geokey,
          COUNT(*) AS total_negocios_y_lugares,
          ROUND(AVG(confidence), 4) AS confianza_promedio_datos_overture,
          COUNT(*) FILTER (WHERE brand_name IS NOT NULL) AS total_sucursales_de_marca_o_cadena,
          COUNT(*) FILTER (WHERE root_category = 'shopping') AS c_shop,
          COUNT(*) FILTER (WHERE root_category = 'food_and_drink') AS c_food,
          COUNT(*) FILTER (WHERE root_category = 'services_and_business') AS c_corp,
          COUNT(*) FILTER (WHERE root_category = 'lifestyle_services') AS c_beauty,
          COUNT(*) FILTER (WHERE root_category = 'health_care') AS c_health,
          COUNT(*) FILTER (WHERE root_category = 'travel_and_transportation') AS c_trans,
          COUNT(*) FILTER (WHERE root_category = 'education') AS c_edu,
          COUNT(*) FILTER (WHERE root_category = 'sports_and_recreation') AS c_sport,
          COUNT(*) FILTER (WHERE root_category = 'cultural_and_historic') AS c_cult,
          COUNT(*) FILTER (WHERE root_category = 'community_and_government') AS c_gov,
          COUNT(*) FILTER (WHERE root_category = 'arts_and_entertainment') AS c_art,
          COUNT(*) FILTER (WHERE root_category = 'lodging') AS c_hotel,
          COUNT(*) FILTER (WHERE specific_category IN (
            'automotive_service','gas_station','car_dealer','vehicle_parts_store',
            'automotive_repair','car_wash','parking','tire_shop','auto_parts_store'
          )) AS c_auto,
          COUNT(*) FILTER (WHERE specific_category IN (
            'financial_service','bank','atm','insurance_agency','credit_union'
          )) AS c_bank,
          COUNT(*) FILTER (WHERE specific_category IN (
            'food_and_beverage_store','supermarket','grocery_store','convenience_store'
          )) AS c_super,
          COUNT(*) FILTER (WHERE specific_category IN (
            'restaurant','casual_eatery','cafe','coffee_shop','fast_food_restaurant','bakery','bar'
          )) AS c_rest_sub,
          COUNT(*) FILTER (WHERE specific_category IN (
            'pharmacy','hospital','medical_center','doctor','dentist','clinical_laboratory','clinic'
          )) AS c_farma
        FROM overture_places_l7
        GROUP BY geokey
      ),
      root_top AS (
        SELECT geokey, root_category, COUNT(*) AS cnt,
               ROW_NUMBER() OVER (PARTITION BY geokey ORDER BY COUNT(*) DESC, root_category ASC) AS rn
        FROM overture_places_l7 WHERE root_category IS NOT NULL
        GROUP BY geokey, root_category
      ),
      spec_ranked AS (
        SELECT geokey, specific_category, COUNT(*) AS cnt,
               ROW_NUMBER() OVER (PARTITION BY geokey ORDER BY COUNT(*) DESC, specific_category ASC) AS rn
        FROM overture_places_l7
        WHERE specific_category IS NOT NULL AND LOWER(specific_category) <> 'unclassified'
        GROUP BY geokey, specific_category
      ),
      spec_pivoted AS (
        SELECT geokey,
          MAX(specific_category) FILTER (WHERE rn = 1) AS t1, MAX(cnt) FILTER (WHERE rn = 1) AS c1,
          MAX(specific_category) FILTER (WHERE rn = 2) AS t2, MAX(cnt) FILTER (WHERE rn = 2) AS c2,
          MAX(specific_category) FILTER (WHERE rn = 3) AS t3, MAX(cnt) FILTER (WHERE rn = 3) AS c3
        FROM spec_ranked WHERE rn <= 3 GROUP BY geokey
      ),
      brands_ranked AS (
        SELECT geokey, brand_name, COUNT(*) AS cnt,
               ROW_NUMBER() OVER (PARTITION BY geokey ORDER BY COUNT(*) DESC, brand_name ASC) AS rn
        FROM overture_places_l7 WHERE brand_name IS NOT NULL
        GROUP BY geokey, brand_name
      ),
      brands_agg AS (
        SELECT geokey, STRING_AGG(brand_name || ' (' || cnt || ')', ' | ' ORDER BY rn ASC) AS top_marcas
        FROM brands_ranked WHERE rn <= 5 GROUP BY geokey
      ),
      names_ranked AS (
        SELECT geokey, name, ROW_NUMBER() OVER (PARTITION BY geokey ORDER BY confidence DESC, name ASC) AS rn
        FROM overture_places_l7 WHERE name IS NOT NULL AND name <> ''
      ),
      names_agg AS (
        SELECT geokey, STRING_AGG(name, ' | ' ORDER BY rn ASC) AS muestra_nombres
        FROM names_ranked WHERE rn <= 5 GROUP BY geokey
      ),
      lu_agg AS (
        SELECT geokey,
          SUM(poly_count) AS total_lu,
          COALESCE(SUM(poly_count) FILTER (WHERE subtype = 'residential'), 0) AS z_res,
          COALESCE(SUM(poly_count) FILTER (WHERE subtype = 'park'), 0) AS z_park,
          COALESCE(SUM(poly_count) FILTER (WHERE subtype = 'recreation'), 0) AS z_rec,
          COALESCE(SUM(poly_count) FILTER (WHERE subtype = 'education'), 0) AS z_edu,
          COALESCE(SUM(poly_count) FILTER (WHERE subtype = 'developed'), 0) AS z_urb,
          COALESCE(SUM(poly_count) FILTER (WHERE subtype IN ('agriculture','horticulture')), 0) AS z_agri,
          COALESCE(SUM(poly_count) FILTER (WHERE subtype = 'medical'), 0) AS z_med,
          STRING_AGG(subtype || ':' || poly_count, ' | ' ORDER BY poly_count DESC, subtype ASC) AS detalle_lu
        FROM overture_land_use_l7 GROUP BY geokey
      ),
      lu_top AS (
        SELECT geokey, subtype, poly_count,
               ROW_NUMBER() OVER (PARTITION BY geokey ORDER BY poly_count DESC, subtype ASC) AS rn
        FROM overture_land_use_l7
      )
      SELECT
        '${country.code}' AS country_code,
        u.geokey,
        u.estado AS estado,
        u.municipio AS municipio,
        h3_cell_to_lat(h3_string_to_h3(u.geokey)) AS latitud_centro_hexagono,
        h3_cell_to_lng(h3_string_to_h3(u.geokey)) AS longitud_centro_hexagono,
        h3_get_resolution(h3_string_to_h3(u.geokey)) AS nivel_resolucion_h3,
        ROUND(h3_cell_area(h3_string_to_h3(u.geokey), 'km^2'), 6) AS area_hexagono_km2,
        u.adults AS poblacion_adultos_total,
        CASE WHEN u.adults IS NOT NULL THEN ROUND(u.adults / h3_cell_area(h3_string_to_h3(u.geokey), 'km^2'), 2) ELSE NULL END AS densidad_adultos_por_km2,
        u.estrato AS estrato_socioeconomico_amai,
        u.gasto AS gasto_promedio_estimado,
        COALESCE(p.total_negocios_y_lugares, 0) AS total_negocios_y_lugares,
        ROUND(COALESCE(p.total_negocios_y_lugares, 0) / h3_cell_area(h3_string_to_h3(u.geokey), 'km^2'), 2) AS densidad_negocios_por_km2,
        p.confianza_promedio_datos_overture,
        COALESCE(p.total_sucursales_de_marca_o_cadena, 0) AS total_sucursales_de_marca_o_cadena,
        COALESCE(p.c_shop, 0) AS cantidad_comercio_y_tiendas,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_shop / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_comercio_y_tiendas,
        COALESCE(p.c_food, 0) AS cantidad_restaurantes_y_bebidas,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_food / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_restaurantes_y_bebidas,
        COALESCE(p.c_corp, 0) AS cantidad_oficinas_y_servicios_profesionales,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_corp / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_oficinas_y_servicios_profesionales,
        COALESCE(p.c_beauty, 0) AS cantidad_belleza_y_cuidado_personal,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_beauty / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_belleza_y_cuidado_personal,
        COALESCE(p.c_health, 0) AS cantidad_salud_clinicas_y_hospitales,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_health / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_salud_clinicas_y_hospitales,
        COALESCE(p.c_trans, 0) AS cantidad_transporte_y_movilidad,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_trans / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_transporte_y_movilidad,
        COALESCE(p.c_edu, 0) AS cantidad_escuelas_y_universidades,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_edu / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_escuelas_y_universidades,
        COALESCE(p.c_sport, 0) AS cantidad_deporte_y_recreacion,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_sport / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_deporte_y_recreacion,
        COALESCE(p.c_cult, 0) AS cantidad_museos_y_sitios_culturales,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_cult / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_museos_y_sitios_culturales,
        COALESCE(p.c_gov, 0) AS cantidad_oficinas_gobierno_y_comunidad,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_gov / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_oficinas_gobierno_y_comunidad,
        COALESCE(p.c_art, 0) AS cantidad_cines_arte_y_entretenimiento,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_art / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_cines_arte_y_entretenimiento,
        COALESCE(p.c_hotel, 0) AS cantidad_hoteles_y_hospedaje,
        CASE WHEN COALESCE(p.total_negocios_y_lugares, 0) > 0 THEN ROUND(100.0 * p.c_hotel / p.total_negocios_y_lugares, 2) ELSE 0 END AS porcentaje_hoteles_y_hospedaje,
        COALESCE(p.c_auto, 0) AS cantidad_agencias_talleres_y_gasolineras,
        COALESCE(p.c_bank, 0) AS cantidad_bancos_cajeros_y_finanzas,
        COALESCE(p.c_super, 0) AS cantidad_supermercados_abarrotes_y_conveniencia,
        COALESCE(p.c_rest_sub, 0) AS cantidad_restaurantes_cafeterias_y_comida_rapida,
        COALESCE(p.c_farma, 0) AS cantidad_farmacias_consultorios_y_laboratorios,
        rt.root_category AS sector_principal_del_hexagono,
        COALESCE(rt.cnt, 0) AS cantidad_en_sector_principal,
        sp.t1 AS tipo_negocio_mas_frecuente_1,
        COALESCE(sp.c1, 0) AS cantidad_tipo_negocio_1,
        sp.t2 AS tipo_negocio_mas_frecuente_2,
        COALESCE(sp.c2, 0) AS cantidad_tipo_negocio_2,
        sp.t3 AS tipo_negocio_mas_frecuente_3,
        COALESCE(sp.c3, 0) AS cantidad_tipo_negocio_3,
        ba.top_marcas AS principales_marcas_y_cadenas_presentes,
        na.muestra_nombres AS ejemplos_nombres_negocios_reales,
        COALESCE(la.total_lu, 0) AS total_zonas_uso_de_suelo_mapeadas,
        COALESCE(la.z_res, 0) AS zonas_suelo_habitacional_residencial,
        COALESCE(la.z_park, 0) AS zonas_suelo_parques_y_areas_verdes,
        COALESCE(la.z_rec, 0) AS zonas_suelo_recreativo_y_deportivo,
        COALESCE(la.z_edu, 0) AS zonas_suelo_campus_y_escuelas,
        COALESCE(la.z_urb, 0) AS zonas_suelo_urbano_y_comercial,
        COALESCE(la.z_agri, 0) AS zonas_suelo_agricola_y_cultivo,
        COALESCE(la.z_med, 0) AS zonas_suelo_hospitalario_y_medico,
        lt.subtype AS uso_de_suelo_predominante,
        COALESCE(lt.poly_count, 0) AS cantidad_zonas_uso_predominante,
        la.detalle_lu AS detalle_todos_los_usos_de_suelo,
        '${release}' AS version_datos_overture_maps,
        'ST_Point_Places_ST_Centroid_LandUse_H3_L7' AS metodo_geolocalizacion_aplicado
      FROM universe u
      LEFT JOIN poi_agg p ON u.geokey = p.geokey
      LEFT JOIN root_top rt ON u.geokey = rt.geokey AND rt.rn = 1
      LEFT JOIN spec_pivoted sp ON u.geokey = sp.geokey
      LEFT JOIN brands_agg ba ON u.geokey = ba.geokey
      LEFT JOIN names_agg na ON u.geokey = na.geokey
      LEFT JOIN lu_agg la ON u.geokey = la.geokey
      LEFT JOIN lu_top lt ON u.geokey = lt.geokey AND lt.rn = 1;
    `);

    const records = (reader.getRowObjects() as Record<string, any>[]).map(normalizeDbRow);
    report('loading_db', 92, `Guardando ${records.length.toLocaleString()} GeoKeys (68 columnas) en ${repo.engine}...`);
    const synced = await repo.upsertBatch(records);

    await repo.logSync({
      sync_id: syncId,
      country_code: country.code,
      overture_release: release,
      geokeys_synced: synced,
      status: 'completed',
      source_description: `Sync S3 completado (${synced} GeoKeys)`,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
    });

    const finalResult: SyncOvertureResult = {
      sync_id: syncId,
      country_code: country.code,
      country_name: country.name,
      overture_release: release,
      geokeys_synced: synced,
      duration_seconds: Number(((Date.now() - t0) / 1000).toFixed(2)),
      db_engine: repo.engine,
    };
    report(
      'completed',
      100,
      `País sincronizado: ${country.name} (${country.code}) · ${synced.toLocaleString()} GeoKeys guardados en ${finalResult.duration_seconds}s (${repo.engine}).`
    );
    return finalResult;
  } catch (err: any) {
    await repo.logSync({
      sync_id: syncId,
      country_code: country.code,
      overture_release: release,
      geokeys_synced: 0,
      status: 'failed',
      source_description: `Error Sync S3: ${err?.message || String(err)}`,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
    });
    throw err;
  }
}

/**
 * Lanza una sincronización de país en segundo plano y retorna inmediatamente un `job_id`
 * para que la UI o un cliente consulte el progreso sin exponerse a timeouts HTTP.
 */
export function startAsyncCountrySyncJob(
  countryInput: string,
  options: SyncOvertureOptions & { seedCsvPath?: string } = {}
): SyncJobStatus {
  const country = resolveCountryConfig(countryInput);
  const release = options.release || DEFAULT_OVERTURE_RELEASE;
  const jobId = `sync_${country.code}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const startedAt = new Date().toISOString();
  const startedMs = Date.now();
  const totalInventoryKeys = options.inventoryRows?.length || options.targetGeokeys?.length || 0;

  const job: SyncJobStatus = {
    job_id: jobId,
    status: 'running',
    country_code: country.code,
    country_name: country.name,
    overture_release: release,
    total_inventory_keys: totalInventoryKeys,
    stage: 'queued',
    progress_pct: 2,
    message: `Iniciando sincronización de ${country.name} (${totalInventoryKeys.toLocaleString()} GeoKeys H3 L7)...`,
    started_at: startedAt,
    elapsed_seconds: 0,
  };
  syncJobsRegistry.set(jobId, job);

  setImmediate(async () => {
    try {
      const result = options.seedCsvPath
        ? await seedCountryFromFactualCsv(countryInput, options.seedCsvPath)
        : await syncCountryFromOvertureS3(countryInput, {
            ...options,
            syncId: jobId,
            onProgress: (stage, pct, message) => {
              const current = syncJobsRegistry.get(jobId);
              if (!current) return;
              current.stage = stage;
              current.progress_pct = pct;
              current.message = message;
              current.elapsed_seconds = Number(((Date.now() - startedMs) / 1000).toFixed(1));
            },
          });

      const finished = syncJobsRegistry.get(jobId);
      if (finished) {
        finished.status = 'completed';
        finished.stage = 'completed';
        finished.progress_pct = 100;
        finished.result = result;
        finished.finished_at = new Date().toISOString();
        finished.elapsed_seconds = Number(((Date.now() - startedMs) / 1000).toFixed(1));
        finished.message = `País sincronizado: ${result.country_name} (${result.country_code}) · ${result.geokeys_synced.toLocaleString()} GeoKeys guardados en ${result.duration_seconds}s (${result.db_engine}).`;
      }
    } catch (err: any) {
      const failed = syncJobsRegistry.get(jobId);
      if (failed) {
        failed.status = 'failed';
        failed.stage = 'failed';
        failed.error = err?.message || String(err);
        failed.finished_at = new Date().toISOString();
        failed.elapsed_seconds = Number(((Date.now() - startedMs) / 1000).toFixed(1));
        failed.message = `Error sincronizando ${country.name}: ${failed.error}`;
      }
      console.error(`[GeoKey Sync Job ${jobId}] Failed:`, err);
    }
  });

  return { ...job };
}

/**
 * Consulta el estado de un job asíncrono de sincronización (en memoria o fallback en tabla SQL/BigQuery).
 */
export async function getSyncJobStatus(jobId: string): Promise<SyncJobStatus | null> {
  const mem = syncJobsRegistry.get(jobId);
  if (mem) {
    if (mem.status === 'running') {
      const elapsed = (Date.now() - new Date(mem.started_at).getTime()) / 1000;
      mem.elapsed_seconds = Number(Math.max(0, elapsed).toFixed(1));
    }
    return { ...mem };
  }

  // Fallback durable: consultar historial SQL/BigQuery si el contenedor reinició
  try {
    const repo = getGeoCatalogRepository();
    await repo.init();
    const history = await repo.getSyncHistory();
    const row = history.find(h => h.sync_id === jobId);
    if (!row) return null;
    const country = resolveCountryConfig(row.country_code);
    const elapsed = row.finished_at
      ? (new Date(row.finished_at).getTime() - new Date(row.started_at).getTime()) / 1000
      : (Date.now() - new Date(row.started_at).getTime()) / 1000;
    return {
      job_id: row.sync_id,
      status: row.status === 'completed' ? 'completed' : row.status === 'failed' ? 'failed' : 'running',
      country_code: row.country_code,
      country_name: country.name,
      overture_release: row.overture_release,
      total_inventory_keys: row.geokeys_synced,
      stage: row.status,
      progress_pct: row.status === 'completed' ? 100 : row.status === 'failed' ? 0 : 50,
      message: row.source_description || `Sync ${row.country_code} (${row.status})`,
      started_at: row.started_at,
      finished_at: row.finished_at,
      elapsed_seconds: Number(Math.max(0, elapsed).toFixed(1)),
      result:
        row.status === 'completed'
          ? {
              sync_id: row.sync_id,
              country_code: row.country_code,
              country_name: country.name,
              overture_release: row.overture_release,
              geokeys_synced: row.geokeys_synced,
              duration_seconds: Number(Math.max(0, elapsed).toFixed(1)),
              db_engine: repo.engine,
            }
          : undefined,
      error: row.status === 'failed' ? row.source_description : undefined,
    };
  } catch {
    return null;
  }
}

export function listActiveSyncJobs(): SyncJobStatus[] {
  return Array.from(syncJobsRegistry.values())
    .map(j => ({
      ...j,
      elapsed_seconds:
        j.status === 'running'
          ? Number(Math.max(0, (Date.now() - new Date(j.started_at).getTime()) / 1000).toFixed(1))
          : j.elapsed_seconds,
    }))
    .sort((a, b) => b.started_at.localeCompare(a.started_at))
    .slice(0, 10);
}
