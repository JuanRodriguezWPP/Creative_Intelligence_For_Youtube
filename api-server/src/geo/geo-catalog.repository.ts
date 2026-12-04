/**
 * Repositorio SQL Dual para `overture_geokeys_catalog` (68 columnas) y `overture_country_sync_log`.
 *
 * - Si `DATABASE_URL` está definida en `.env` (PostgreSQL / Cloud SQL / Supabase / Neon),
 *   se conecta directamente a PostgreSQL mediante `pg`.
 * - Si `DATABASE_URL` NO está definida (desarrollo local sin servidor Postgres),
 *   usa DuckDB SQL embebido persistido en `api-server/data/geokey_overture_catalog.duckdb`
 *   con exactamente el mismo esquema SQL de 68 columnas.
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { Pool } from 'pg';
import { BigQuery } from '@google-cloud/bigquery';
import { DuckDBInstance, DuckDBConnection } from '@duckdb/node-api';
import {
  CountryCatalogStats,
  CountrySyncLog,
  OVERTURE_68_COLUMNS,
  OvertureGeoKeyRecord,
} from './geo.types';

export interface GeoCatalogRepository {
  readonly engine: 'bigquery' | 'postgresql' | 'duckdb-sql';
  init(): Promise<void>;
  getByCountryAndGeokeys(
    countryCode: string,
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>>;
  getByCountriesAndGeokeys(
    countryCodes: string[],
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>>;
  upsertBatch(records: OvertureGeoKeyRecord[]): Promise<number>;
  getCountryStats(): Promise<CountryCatalogStats[]>;
  logSync(entry: CountrySyncLog): Promise<void>;
  getSyncHistory(countryCode?: string): Promise<CountrySyncLog[]>;
}

import { GEO_SCHEMA_STATEMENTS } from './sql/schema';

function loadSchemaStatements(): string[] {
  return GEO_SCHEMA_STATEMENTS;
}

function toNum(v: any, fallback = 0): number {
  if (v === null || v === undefined || v === '') return fallback;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function toNumOpt(v: any): number | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toStrOpt(v: any): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s.length > 0 ? s : null;
}

/** Normaliza una fila leída desde Postgres o DuckDB hacia OvertureGeoKeyRecord (68 columnas). */
export function normalizeDbRow(row: Record<string, any>): OvertureGeoKeyRecord {
  return {
    country_code: String(row.country_code || '').toUpperCase(),
    geokey: String(row.geokey || '').toLowerCase().trim(),
    estado: toStrOpt(row.estado),
    municipio: toStrOpt(row.municipio),
    latitud_centro_hexagono: toNumOpt(row.latitud_centro_hexagono),
    longitud_centro_hexagono: toNumOpt(row.longitud_centro_hexagono),
    nivel_resolucion_h3: toNumOpt(row.nivel_resolucion_h3),
    area_hexagono_km2: toNumOpt(row.area_hexagono_km2),
    poblacion_adultos_total: toNumOpt(row.poblacion_adultos_total),
    densidad_adultos_por_km2: toNumOpt(row.densidad_adultos_por_km2),
    estrato_socioeconomico_amai: toStrOpt(row.estrato_socioeconomico_amai),
    gasto_promedio_estimado: toNumOpt(row.gasto_promedio_estimado),
    total_negocios_y_lugares: toNum(row.total_negocios_y_lugares, 0),
    densidad_negocios_por_km2: toNum(row.densidad_negocios_por_km2, 0),
    confianza_promedio_datos_overture: toNumOpt(row.confianza_promedio_datos_overture),
    total_sucursales_de_marca_o_cadena: toNum(row.total_sucursales_de_marca_o_cadena, 0),
    cantidad_comercio_y_tiendas: toNum(row.cantidad_comercio_y_tiendas, 0),
    porcentaje_comercio_y_tiendas: toNum(row.porcentaje_comercio_y_tiendas, 0),
    cantidad_restaurantes_y_bebidas: toNum(row.cantidad_restaurantes_y_bebidas, 0),
    porcentaje_restaurantes_y_bebidas: toNum(row.porcentaje_restaurantes_y_bebidas, 0),
    cantidad_oficinas_y_servicios_profesionales: toNum(row.cantidad_oficinas_y_servicios_profesionales, 0),
    porcentaje_oficinas_y_servicios_profesionales: toNum(row.porcentaje_oficinas_y_servicios_profesionales, 0),
    cantidad_belleza_y_cuidado_personal: toNum(row.cantidad_belleza_y_cuidado_personal, 0),
    porcentaje_belleza_y_cuidado_personal: toNum(row.porcentaje_belleza_y_cuidado_personal, 0),
    cantidad_salud_clinicas_y_hospitales: toNum(row.cantidad_salud_clinicas_y_hospitales, 0),
    porcentaje_salud_clinicas_y_hospitales: toNum(row.porcentaje_salud_clinicas_y_hospitales, 0),
    cantidad_transporte_y_movilidad: toNum(row.cantidad_transporte_y_movilidad, 0),
    porcentaje_transporte_y_movilidad: toNum(row.porcentaje_transporte_y_movilidad, 0),
    cantidad_escuelas_y_universidades: toNum(row.cantidad_escuelas_y_universidades, 0),
    porcentaje_escuelas_y_universidades: toNum(row.porcentaje_escuelas_y_universidades, 0),
    cantidad_deporte_y_recreacion: toNum(row.cantidad_deporte_y_recreacion, 0),
    porcentaje_deporte_y_recreacion: toNum(row.porcentaje_deporte_y_recreacion, 0),
    cantidad_museos_y_sitios_culturales: toNum(row.cantidad_museos_y_sitios_culturales, 0),
    porcentaje_museos_y_sitios_culturales: toNum(row.porcentaje_museos_y_sitios_culturales, 0),
    cantidad_oficinas_gobierno_y_comunidad: toNum(row.cantidad_oficinas_gobierno_y_comunidad, 0),
    porcentaje_oficinas_gobierno_y_comunidad: toNum(row.porcentaje_oficinas_gobierno_y_comunidad, 0),
    cantidad_cines_arte_y_entretenimiento: toNum(row.cantidad_cines_arte_y_entretenimiento, 0),
    porcentaje_cines_arte_y_entretenimiento: toNum(row.porcentaje_cines_arte_y_entretenimiento, 0),
    cantidad_hoteles_y_hospedaje: toNum(row.cantidad_hoteles_y_hospedaje, 0),
    porcentaje_hoteles_y_hospedaje: toNum(row.porcentaje_hoteles_y_hospedaje, 0),
    cantidad_agencias_talleres_y_gasolineras: toNum(row.cantidad_agencias_talleres_y_gasolineras, 0),
    cantidad_bancos_cajeros_y_finanzas: toNum(row.cantidad_bancos_cajeros_y_finanzas, 0),
    cantidad_supermercados_abarrotes_y_conveniencia: toNum(row.cantidad_supermercados_abarrotes_y_conveniencia, 0),
    cantidad_restaurantes_cafeterias_y_comida_rapida: toNum(row.cantidad_restaurantes_cafeterias_y_comida_rapida, 0),
    cantidad_farmacias_consultorios_y_laboratorios: toNum(row.cantidad_farmacias_consultorios_y_laboratorios, 0),
    sector_principal_del_hexagono: toStrOpt(row.sector_principal_del_hexagono),
    cantidad_en_sector_principal: toNum(row.cantidad_en_sector_principal, 0),
    tipo_negocio_mas_frecuente_1: toStrOpt(row.tipo_negocio_mas_frecuente_1),
    cantidad_tipo_negocio_1: toNum(row.cantidad_tipo_negocio_1, 0),
    tipo_negocio_mas_frecuente_2: toStrOpt(row.tipo_negocio_mas_frecuente_2),
    cantidad_tipo_negocio_2: toNum(row.cantidad_tipo_negocio_2, 0),
    tipo_negocio_mas_frecuente_3: toStrOpt(row.tipo_negocio_mas_frecuente_3),
    cantidad_tipo_negocio_3: toNum(row.cantidad_tipo_negocio_3, 0),
    principales_marcas_y_cadenas_presentes: toStrOpt(row.principales_marcas_y_cadenas_presentes),
    ejemplos_nombres_negocios_reales: toStrOpt(row.ejemplos_nombres_negocios_reales),
    total_zonas_uso_de_suelo_mapeadas: toNum(row.total_zonas_uso_de_suelo_mapeadas, 0),
    zonas_suelo_habitacional_residencial: toNum(row.zonas_suelo_habitacional_residencial, 0),
    zonas_suelo_parques_y_areas_verdes: toNum(row.zonas_suelo_parques_y_areas_verdes, 0),
    zonas_suelo_recreativo_y_deportivo: toNum(row.zonas_suelo_recreativo_y_deportivo, 0),
    zonas_suelo_campus_y_escuelas: toNum(row.zonas_suelo_campus_y_escuelas, 0),
    zonas_suelo_urbano_y_comercial: toNum(row.zonas_suelo_urbano_y_comercial, 0),
    zonas_suelo_agricola_y_cultivo: toNum(row.zonas_suelo_agricola_y_cultivo, 0),
    zonas_suelo_hospitalario_y_medico: toNum(row.zonas_suelo_hospitalario_y_medico, 0),
    uso_de_suelo_predominante: toStrOpt(row.uso_de_suelo_predominante),
    cantidad_zonas_uso_predominante: toNum(row.cantidad_zonas_uso_predominante, 0),
    detalle_todos_los_usos_de_suelo: toStrOpt(row.detalle_todos_los_usos_de_suelo),
    version_datos_overture_maps: toStrOpt(row.version_datos_overture_maps),
    metodo_geolocalizacion_aplicado: toStrOpt(row.metodo_geolocalizacion_aplicado),
  };
}

function recordToValues(r: OvertureGeoKeyRecord): any[] {
  return OVERTURE_68_COLUMNS.map(col => (r as any)[col] ?? null);
}

function sqlLiteral(val: any): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  const escaped = String(val).replace(/'/g, "''");
  return `'${escaped}'`;
}

// ============================================================================
// Adaptador 1: PostgreSQL (Cloud SQL / Supabase / Neon en Producción)
// ============================================================================
class PostgresGeoCatalogRepository implements GeoCatalogRepository {
  readonly engine = 'postgresql' as const;
  private pool: Pool;
  private initialized = false;

  constructor(databaseUrl: string) {
    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    });
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    const statements = loadSchemaStatements();
    for (const stmt of statements) {
      await this.pool.query(stmt);
    }
    this.initialized = true;
    console.log('[GeoCatalogRepo] PostgreSQL inicializado (68 columnas).');
  }

  async getByCountryAndGeokeys(
    countryCode: string,
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>> {
    return this.getByCountriesAndGeokeys([countryCode], geokeys);
  }

  async getByCountriesAndGeokeys(
    countryCodes: string[],
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>> {
    await this.init();
    const map = new Map<string, OvertureGeoKeyRecord>();
    if (!geokeys.length || !countryCodes.length) return map;

    const cleanCodes = Array.from(new Set(countryCodes.map(c => c.toUpperCase().trim()).filter(Boolean)));
    const cleanKeys = Array.from(new Set(geokeys.map(g => g.toLowerCase().trim()).filter(Boolean)));
    const CHUNK = 2000;
    for (let i = 0; i < cleanKeys.length; i += CHUNK) {
      const slice = cleanKeys.slice(i, i + CHUNK);
      const res = await this.pool.query(
        `SELECT ${OVERTURE_68_COLUMNS.join(', ')}
         FROM overture_geokeys_catalog
         WHERE country_code = ANY($1::text[]) AND geokey = ANY($2::text[])`,
        [cleanCodes, slice]
      );
      for (const row of res.rows) {
        const norm = normalizeDbRow(row);
        map.set(norm.geokey, norm);
      }
    }
    return map;
  }

  async upsertBatch(records: OvertureGeoKeyRecord[]): Promise<number> {
    await this.init();
    if (!records.length) return 0;

    const cols = OVERTURE_68_COLUMNS;
    const updateCols = cols
      .filter(c => c !== 'country_code' && c !== 'geokey')
      .map(c => `${c} = EXCLUDED.${c}`)
      .join(', ');

    const CHUNK = 150;
    let total = 0;
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < records.length; i += CHUNK) {
        const slice = records.slice(i, i + CHUNK);
        const params: any[] = [];
        const tuples: string[] = [];
        for (const rec of slice) {
          const vals = recordToValues(rec);
          const placeholders: string[] = [];
          for (const v of vals) {
            params.push(v);
            placeholders.push(`$${params.length}`);
          }
          tuples.push(`(${placeholders.join(', ')})`);
        }
        await client.query(
          `INSERT INTO overture_geokeys_catalog (${cols.join(', ')})
           VALUES ${tuples.join(', ')}
           ON CONFLICT (country_code, geokey) DO UPDATE SET ${updateCols}`,
          params
        );
        total += slice.length;
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    return total;
  }

  async getCountryStats(): Promise<CountryCatalogStats[]> {
    await this.init();
    const res = await this.pool.query(
      `SELECT country_code, COUNT(*)::int AS total_geokeys, MAX(version_datos_overture_maps) AS latest_release
       FROM overture_geokeys_catalog
       GROUP BY country_code
       ORDER BY total_geokeys DESC`
    );
    return res.rows.map(r => ({
      country_code: r.country_code,
      total_geokeys: Number(r.total_geokeys),
      latest_release: r.latest_release || null,
    }));
  }

  async logSync(entry: CountrySyncLog): Promise<void> {
    await this.init();
    await this.pool.query(
      `INSERT INTO overture_country_sync_log
         (sync_id, country_code, overture_release, geokeys_synced, status, source_description, started_at, finished_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (sync_id) DO UPDATE SET
         geokeys_synced = EXCLUDED.geokeys_synced,
         status = EXCLUDED.status,
         source_description = EXCLUDED.source_description,
         finished_at = EXCLUDED.finished_at`,
      [
        entry.sync_id,
        entry.country_code.toUpperCase(),
        entry.overture_release,
        entry.geokeys_synced,
        entry.status,
        entry.source_description || null,
        entry.started_at,
        entry.finished_at || null,
      ]
    );
  }

  async getSyncHistory(countryCode?: string): Promise<CountrySyncLog[]> {
    await this.init();
    const res = countryCode
      ? await this.pool.query(
          `SELECT * FROM overture_country_sync_log WHERE country_code = $1 ORDER BY started_at DESC LIMIT 30`,
          [countryCode.toUpperCase()]
        )
      : await this.pool.query(
          `SELECT * FROM overture_country_sync_log ORDER BY started_at DESC LIMIT 30`
        );
    return res.rows as CountrySyncLog[];
  }
}

// ============================================================================
// Adaptador 2: DuckDB SQL Embebido (Desarrollo Local sin servidor SQL externo)
// ============================================================================
class DuckDbSqlGeoCatalogRepository implements GeoCatalogRepository {
  readonly engine = 'duckdb-sql' as const;
  private dbPath: string;
  private instance: DuckDBInstance | null = null;
  private conn: DuckDBConnection | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(dbPath?: string) {
    const defaultDir = path.join(__dirname, '..', '..', 'data');
    this.dbPath = dbPath || process.env.GEO_SQL_DB_PATH || path.join(defaultDir, 'geokey_overture_catalog.duckdb');
  }

  async init(): Promise<void> {
    if (this.conn) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

      this.instance = await DuckDBInstance.create(this.dbPath);
      this.conn = await this.instance.connect();

      const statements = loadSchemaStatements();
      for (const stmt of statements) {
        await this.conn.run(stmt);
      }
      console.log(`[GeoCatalogRepo] DuckDB SQL local inicializado en ${this.dbPath} (68 columnas).`);
    })();

    return this.initPromise;
  }

  private async getConn(): Promise<DuckDBConnection> {
    await this.init();
    if (!this.conn) throw new Error('DuckDB connection not initialized');
    return this.conn;
  }

  async getByCountryAndGeokeys(
    countryCode: string,
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>> {
    return this.getByCountriesAndGeokeys([countryCode], geokeys);
  }

  async getByCountriesAndGeokeys(
    countryCodes: string[],
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>> {
    const conn = await this.getConn();
    const map = new Map<string, OvertureGeoKeyRecord>();
    if (!geokeys.length || !countryCodes.length) return map;

    const cleanCodes = Array.from(new Set(countryCodes.map(c => c.toUpperCase().trim()).filter(Boolean)));
    const codeList = cleanCodes.map(c => sqlLiteral(c)).join(', ');
    const cleanKeys = Array.from(new Set(geokeys.map(g => g.toLowerCase().trim()).filter(Boolean)));
    const CHUNK = 1500;
    for (let i = 0; i < cleanKeys.length; i += CHUNK) {
      const slice = cleanKeys.slice(i, i + CHUNK);
      const inList = slice.map(k => sqlLiteral(k)).join(', ');
      const reader = await conn.runAndReadAll(
        `SELECT ${OVERTURE_68_COLUMNS.join(', ')}
         FROM overture_geokeys_catalog
         WHERE country_code IN (${codeList})
           AND geokey IN (${inList})`
      );
      const rows = reader.getRowObjects();
      for (const row of rows) {
        const norm = normalizeDbRow(row as Record<string, any>);
        map.set(norm.geokey, norm);
      }
    }
    return map;
  }

  async upsertBatch(records: OvertureGeoKeyRecord[]): Promise<number> {
    const conn = await this.getConn();
    if (!records.length) return 0;

    const cols = OVERTURE_68_COLUMNS;
    const CHUNK = 250;
    let total = 0;

    await conn.run('BEGIN TRANSACTION');
    try {
      for (let i = 0; i < records.length; i += CHUNK) {
        const slice = records.slice(i, i + CHUNK);
        const tuples = slice
          .map(rec => `(${recordToValues(rec).map(sqlLiteral).join(', ')})`)
          .join(',\n');

        await conn.run(
          `INSERT OR REPLACE INTO overture_geokeys_catalog (${cols.join(', ')})
           VALUES ${tuples}`
        );
        total += slice.length;
      }
      await conn.run('COMMIT');
    } catch (err) {
      await conn.run('ROLLBACK');
      throw err;
    }
    return total;
  }

  async getCountryStats(): Promise<CountryCatalogStats[]> {
    const conn = await this.getConn();
    const reader = await conn.runAndReadAll(
      `SELECT country_code, COUNT(*) AS total_geokeys, MAX(version_datos_overture_maps) AS latest_release
       FROM overture_geokeys_catalog
       GROUP BY country_code
       ORDER BY total_geokeys DESC`
    );
    return reader.getRowObjects().map((r: any) => ({
      country_code: String(r.country_code),
      total_geokeys: Number(r.total_geokeys),
      latest_release: r.latest_release ? String(r.latest_release) : null,
    }));
  }

  async logSync(entry: CountrySyncLog): Promise<void> {
    const conn = await this.getConn();
    await conn.run(
      `INSERT OR REPLACE INTO overture_country_sync_log
         (sync_id, country_code, overture_release, geokeys_synced, status, source_description, started_at, finished_at)
       VALUES (
         ${sqlLiteral(entry.sync_id)},
         ${sqlLiteral(entry.country_code.toUpperCase())},
         ${sqlLiteral(entry.overture_release)},
         ${Number(entry.geokeys_synced) || 0},
         ${sqlLiteral(entry.status)},
         ${sqlLiteral(entry.source_description || null)},
         ${sqlLiteral(entry.started_at)},
         ${sqlLiteral(entry.finished_at || null)}
       )`
    );
  }

  async getSyncHistory(countryCode?: string): Promise<CountrySyncLog[]> {
    const conn = await this.getConn();
    const sql = countryCode
      ? `SELECT * FROM overture_country_sync_log WHERE country_code = ${sqlLiteral(countryCode.toUpperCase())} ORDER BY started_at DESC LIMIT 30`
      : `SELECT * FROM overture_country_sync_log ORDER BY started_at DESC LIMIT 30`;
    const reader = await conn.runAndReadAll(sql);
    return reader.getRowObjects().map((r: any) => ({
      sync_id: String(r.sync_id),
      country_code: String(r.country_code),
      overture_release: String(r.overture_release),
      geokeys_synced: Number(r.geokeys_synced),
      status: r.status as CountrySyncLog['status'],
      source_description: r.source_description ? String(r.source_description) : undefined,
      started_at: String(r.started_at),
      finished_at: r.finished_at ? String(r.finished_at) : undefined,
    }));
  }
}

// ============================================================================
// Adaptador 3: Google Cloud BigQuery (Serverless — Free Tier $0, 68 columnas)
// ============================================================================
const BQ_STRING_COLS = new Set<string>([
  'country_code',
  'geokey',
  'estado',
  'municipio',
  'estrato_socioeconomico_amai',
  'sector_principal_del_hexagono',
  'tipo_negocio_mas_frecuente_1',
  'tipo_negocio_mas_frecuente_2',
  'tipo_negocio_mas_frecuente_3',
  'principales_marcas_y_cadenas_presentes',
  'ejemplos_nombres_negocios_reales',
  'uso_de_suelo_predominante',
  'detalle_todos_los_usos_de_suelo',
  'version_datos_overture_maps',
  'metodo_geolocalizacion_aplicado',
]);

const BQ_FLOAT_COLS = new Set<string>([
  'latitud_centro_hexagono',
  'longitud_centro_hexagono',
  'area_hexagono_km2',
  'densidad_adultos_por_km2',
  'gasto_promedio_estimado',
  'densidad_negocios_por_km2',
  'confianza_promedio_datos_overture',
  'porcentaje_comercio_y_tiendas',
  'porcentaje_restaurantes_y_bebidas',
  'porcentaje_oficinas_y_servicios_profesionales',
  'porcentaje_belleza_y_cuidado_personal',
  'porcentaje_salud_clinicas_y_hospitales',
  'porcentaje_transporte_y_movilidad',
  'porcentaje_escuelas_y_universidades',
  'porcentaje_deporte_y_recreacion',
  'porcentaje_museos_y_sitios_culturales',
  'porcentaje_oficinas_gobierno_y_comunidad',
  'porcentaje_cines_arte_y_entretenimiento',
  'porcentaje_hoteles_y_hospedaje',
]);

const BIGQUERY_CATALOG_SCHEMA = OVERTURE_68_COLUMNS.map(name => ({
  name,
  type: BQ_STRING_COLS.has(name) ? 'STRING' : BQ_FLOAT_COLS.has(name) ? 'FLOAT64' : 'INT64',
  mode: name === 'country_code' || name === 'geokey' ? 'REQUIRED' : 'NULLABLE',
}));

const BIGQUERY_SYNC_LOG_SCHEMA = [
  { name: 'sync_id', type: 'STRING', mode: 'REQUIRED' },
  { name: 'country_code', type: 'STRING', mode: 'REQUIRED' },
  { name: 'overture_release', type: 'STRING', mode: 'REQUIRED' },
  { name: 'geokeys_synced', type: 'INT64', mode: 'NULLABLE' },
  { name: 'status', type: 'STRING', mode: 'REQUIRED' },
  { name: 'source_description', type: 'STRING', mode: 'NULLABLE' },
  { name: 'started_at', type: 'STRING', mode: 'REQUIRED' },
  { name: 'finished_at', type: 'STRING', mode: 'NULLABLE' },
];

function sanitizeForBqNdjson(r: OvertureGeoKeyRecord): Record<string, any> {
  const out: Record<string, any> = {};
  for (const col of OVERTURE_68_COLUMNS) {
    const raw = (r as any)[col];
    if (raw === null || raw === undefined) {
      out[col] = null;
    } else if (BQ_STRING_COLS.has(col)) {
      out[col] = String(raw);
    } else if (BQ_FLOAT_COLS.has(col)) {
      const n = Number(raw);
      out[col] = Number.isFinite(n) ? n : null;
    } else {
      const n = Number(raw);
      out[col] = Number.isFinite(n) ? Math.round(n) : null;
    }
  }
  return out;
}

class BigQueryGeoCatalogRepository implements GeoCatalogRepository {
  readonly engine = 'bigquery' as const;
  private bq: BigQuery;
  private projectId: string;
  private datasetId: string;
  private location: string;
  private catalogTableName = 'overture_geokeys_catalog';
  private syncLogTableName = 'overture_country_sync_log';
  private initPromise: Promise<void> | null = null;

  constructor() {
    this.projectId = process.env.GCP_PROJECT_ID || '';
    this.datasetId = process.env.BQ_GEO_DATASET || 'geokey_intelligence';
    this.location = process.env.BQ_LOCATION || 'US';

    const keyFilename = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    this.bq = new BigQuery({
      projectId: this.projectId || undefined,
      keyFilename: keyFilename && fs.existsSync(keyFilename) ? keyFilename : undefined,
    });
  }

  private fullTable(tableName: string): string {
    return `\`${this.projectId}.${this.datasetId}.${tableName}\``;
  }

  async init(): Promise<void> {
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      if (!this.projectId) {
        this.projectId = await this.bq.getProjectId();
      }
      const dataset = this.bq.dataset(this.datasetId);
      const [dsExists] = await dataset.exists();
      if (!dsExists) {
        await dataset.create({ location: this.location });
        console.log(`[GeoCatalogRepo] Dataset BigQuery creado: ${this.projectId}.${this.datasetId} (${this.location})`);
      }

      const catalogTable = dataset.table(this.catalogTableName);
      const [catExists] = await catalogTable.exists();
      if (!catExists) {
        await catalogTable.create({
          schema: { fields: BIGQUERY_CATALOG_SCHEMA },
          clustering: { fields: ['country_code', 'geokey'] },
        });
        console.log(`[GeoCatalogRepo] Tabla BigQuery creada: ${this.catalogTableName} (68 columnas, CLUSTER BY country_code, geokey)`);
      }

      const logTable = dataset.table(this.syncLogTableName);
      const [logExists] = await logTable.exists();
      if (!logExists) {
        await logTable.create({
          schema: { fields: BIGQUERY_SYNC_LOG_SCHEMA },
        });
      }

      console.log(`[GeoCatalogRepo] BigQuery listo: ${this.projectId}.${this.datasetId} (68 columnas).`);
    })();

    return this.initPromise;
  }

  async getByCountryAndGeokeys(
    countryCode: string,
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>> {
    return this.getByCountriesAndGeokeys([countryCode], geokeys);
  }

  async getByCountriesAndGeokeys(
    countryCodes: string[],
    geokeys: string[]
  ): Promise<Map<string, OvertureGeoKeyRecord>> {
    await this.init();
    const map = new Map<string, OvertureGeoKeyRecord>();
    if (!geokeys.length || !countryCodes.length) return map;

    const cleanCodes = Array.from(new Set(countryCodes.map(c => c.toUpperCase().trim()).filter(Boolean)));
    const cleanKeys = Array.from(new Set(geokeys.map(g => g.toLowerCase().trim()).filter(Boolean)));
    const CHUNK = 10000;

    for (let i = 0; i < cleanKeys.length; i += CHUNK) {
      const slice = cleanKeys.slice(i, i + CHUNK);
      const [rows] = await this.bq.query({
        query: `
          SELECT ${OVERTURE_68_COLUMNS.join(', ')}
          FROM ${this.fullTable(this.catalogTableName)}
          WHERE country_code IN UNNEST(@countryCodes)
            AND geokey IN UNNEST(@geokeys)
        `,
        params: { countryCodes: cleanCodes, geokeys: slice },
        location: this.location,
      });
      for (const row of rows as Record<string, any>[]) {
        const norm = normalizeDbRow(row);
        map.set(norm.geokey, norm);
      }
    }
    return map;
  }

  async upsertBatch(records: OvertureGeoKeyRecord[]): Promise<number> {
    await this.init();
    if (!records.length) return 0;

    const dataset = this.bq.dataset(this.datasetId);
    const stagingName = `tmp_stage_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const stagingTable = dataset.table(stagingName);
    const tmpFile = path.join(os.tmpdir(), `${stagingName}.ndjson`);

    try {
      // 1. Escribir NDJSON temporal y cargar vía Batch Load Job (100% GRATUITO en BigQuery)
      const ndjson = records.map(r => JSON.stringify(sanitizeForBqNdjson(r))).join('\n');
      fs.writeFileSync(tmpFile, ndjson, 'utf-8');

      await stagingTable.load(tmpFile, {
        sourceFormat: 'NEWLINE_DELIMITED_JSON',
        writeDisposition: 'WRITE_TRUNCATE',
        schema: { fields: BIGQUERY_CATALOG_SCHEMA },
        location: this.location,
      });

      // 2. MERGE INTO atómico por (country_code, geokey) para evitar duplicados
      const updateClause = OVERTURE_68_COLUMNS
        .filter(c => c !== 'country_code' && c !== 'geokey')
        .map(c => `T.${c} = S.${c}`)
        .join(', ');
      const colList = OVERTURE_68_COLUMNS.join(', ');
      const valList = OVERTURE_68_COLUMNS.map(c => `S.${c}`).join(', ');

      await this.bq.query({
        query: `
          MERGE ${this.fullTable(this.catalogTableName)} T
          USING ${this.fullTable(stagingName)} S
          ON T.country_code = S.country_code AND T.geokey = S.geokey
          WHEN MATCHED THEN
            UPDATE SET ${updateClause}
          WHEN NOT MATCHED THEN
            INSERT (${colList}) VALUES (${valList})
        `,
        location: this.location,
      });

      return records.length;
    } finally {
      if (fs.existsSync(tmpFile)) {
        try { fs.unlinkSync(tmpFile); } catch {}
      }
      try { await stagingTable.delete({ ignoreNotFound: true }); } catch {}
    }
  }

  async getCountryStats(): Promise<CountryCatalogStats[]> {
    await this.init();
    const [rows] = await this.bq.query({
      query: `
        SELECT
          country_code,
          COUNT(*) AS total_geokeys,
          MAX(version_datos_overture_maps) AS latest_release
        FROM ${this.fullTable(this.catalogTableName)}
        GROUP BY country_code
        ORDER BY total_geokeys DESC
      `,
      location: this.location,
    });
    return (rows as any[]).map(r => ({
      country_code: String(r.country_code),
      total_geokeys: Number(r.total_geokeys),
      latest_release: r.latest_release ? String(r.latest_release) : null,
    }));
  }

  async logSync(entry: CountrySyncLog): Promise<void> {
    await this.init();
    await this.bq.query({
      query: `
        MERGE ${this.fullTable(this.syncLogTableName)} T
        USING (
          SELECT
            @sync_id AS sync_id,
            @country_code AS country_code,
            @overture_release AS overture_release,
            @geokeys_synced AS geokeys_synced,
            @status AS status,
            @source_description AS source_description,
            @started_at AS started_at,
            @finished_at AS finished_at
        ) S
        ON T.sync_id = S.sync_id
        WHEN MATCHED THEN UPDATE SET
          geokeys_synced = S.geokeys_synced,
          status = S.status,
          source_description = S.source_description,
          finished_at = S.finished_at
        WHEN NOT MATCHED THEN INSERT
          (sync_id, country_code, overture_release, geokeys_synced, status, source_description, started_at, finished_at)
        VALUES
          (S.sync_id, S.country_code, S.overture_release, S.geokeys_synced, S.status, S.source_description, S.started_at, S.finished_at)
      `,
      params: {
        sync_id: entry.sync_id,
        country_code: entry.country_code.toUpperCase(),
        overture_release: entry.overture_release,
        geokeys_synced: Number(entry.geokeys_synced) || 0,
        status: entry.status,
        source_description: entry.source_description || '',
        started_at: entry.started_at,
        finished_at: entry.finished_at || '',
      },
      location: this.location,
    });
  }

  async getSyncHistory(countryCode?: string): Promise<CountrySyncLog[]> {
    await this.init();
    const query = countryCode
      ? `SELECT * FROM ${this.fullTable(this.syncLogTableName)} WHERE country_code = @countryCode ORDER BY started_at DESC LIMIT 30`
      : `SELECT * FROM ${this.fullTable(this.syncLogTableName)} ORDER BY started_at DESC LIMIT 30`;
    const [rows] = await this.bq.query({
      query,
      params: countryCode ? { countryCode: countryCode.toUpperCase() } : undefined,
      location: this.location,
    });
    return (rows as any[]).map(r => ({
      sync_id: String(r.sync_id),
      country_code: String(r.country_code),
      overture_release: String(r.overture_release),
      geokeys_synced: Number(r.geokeys_synced || 0),
      status: r.status as CountrySyncLog['status'],
      source_description: r.source_description ? String(r.source_description) : undefined,
      started_at: String(r.started_at),
      finished_at: r.finished_at ? String(r.finished_at) : undefined,
    }));
  }
}

let singletonRepo: GeoCatalogRepository | null = null;

export function getGeoCatalogRepository(): GeoCatalogRepository {
  if (singletonRepo) return singletonRepo;
  const preferredEngine = (process.env.GEO_DB_ENGINE || '').trim().toLowerCase();
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (preferredEngine === 'bigquery' || (!preferredEngine && process.env.BQ_GEO_DATASET)) {
    singletonRepo = new BigQueryGeoCatalogRepository();
  } else if (
    preferredEngine === 'postgresql' ||
    (databaseUrl && (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://')))
  ) {
    if (!databaseUrl) throw new Error('DATABASE_URL es obligatorio cuando GEO_DB_ENGINE=postgresql');
    singletonRepo = new PostgresGeoCatalogRepository(databaseUrl);
  } else {
    singletonRepo = new DuckDbSqlGeoCatalogRepository();
  }
  return singletonRepo;
}
