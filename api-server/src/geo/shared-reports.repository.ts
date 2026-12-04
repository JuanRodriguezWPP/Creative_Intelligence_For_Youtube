/**
 * Repositorio de Reportes Compartidos por URL Única de Cliente.
 *
 * - Guarda la metadata indexada en BigQuery (`<dataset>.shared_client_reports`)
 *   para tener trazabilidad por cliente/campaña/fecha.
 * - Guarda el snapshot completo del reporte (JSON editado + P75 + mapa H3 + CSV + textos personalizados)
 *   en Google Cloud Storage (`shared-reports/<share_id>/snapshot.json`).
 * - Si el motor local no es BigQuery, mantiene persistencia limpia en GCS y fallback en memoria.
 */

import crypto from 'crypto';
import { BigQuery } from '@google-cloud/bigquery';
import { StorageManager } from '../storage';

export interface SharedReportRecord {
  share_id: string;
  client_brand: string;
  campaign_name: string;
  country: string;
  gcs_folder: string;
  gcs_snapshot_path: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSharedReportInput {
  brandName?: string;
  campaignName?: string;
  country?: string;
  gcsFolder?: string;
  snapshot: Record<string, any>;
}

const memRegistry = new Map<string, SharedReportRecord>();
let bqTableReady = false;

function getBigQueryConfig() {
  const engine = (process.env.GEO_DB_ENGINE || '').toLowerCase();
  const projectId = process.env.GCP_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || '';
  const datasetId = process.env.BQ_GEO_DATASET || 'geokey_intelligence';
  const location = process.env.BQ_LOCATION || 'US';
  const enabled = engine === 'bigquery' || Boolean(process.env.BQ_GEO_DATASET);
  return { enabled, projectId, datasetId, location, tableName: 'shared_client_reports' };
}

function createSlug(text: string, maxLen = 20): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen);
}

function generateShareId(brandName?: string, campaignName?: string): string {
  const b = createSlug(brandName || 'cliente', 18) || 'cliente';
  const c = createSlug(campaignName || 'reporte', 18) || 'reporte';
  const token = crypto.randomBytes(4).toString('hex');
  return `${b}-${c}-${token}`;
}

async function ensureBigQuerySharedTable(): Promise<BigQuery | null> {
  const cfg = getBigQueryConfig();
  if (!cfg.enabled) return null;

  const bq = new BigQuery(cfg.projectId ? { projectId: cfg.projectId } : {});
  if (bqTableReady) return bq;

  const fullTable = `\`${cfg.projectId ? `${cfg.projectId}.` : ''}${cfg.datasetId}.${cfg.tableName}\``;
  try {
    await bq.query({
      location: cfg.location,
      query: `
        CREATE TABLE IF NOT EXISTS ${fullTable} (
          share_id STRING NOT NULL,
          client_brand STRING,
          campaign_name STRING,
          country STRING,
          gcs_folder STRING,
          gcs_snapshot_path STRING NOT NULL,
          created_at TIMESTAMP,
          updated_at TIMESTAMP
        )
        CLUSTER BY share_id;
      `,
    });
    bqTableReady = true;
    return bq;
  } catch (err) {
    console.warn('[SharedReports] Could not ensure BigQuery table (continuing with GCS):', err);
    return null;
  }
}

export async function createSharedClientReport(
  input: CreateSharedReportInput
): Promise<SharedReportRecord & { db_engine: string }> {
  const shareId = generateShareId(input.brandName, input.campaignName);
  const nowIso = new Date().toISOString();
  const snapshotFolder = `shared-reports/${shareId}`;
  const snapshotFilename = 'snapshot.json';
  const gcsSnapshotPath = `${snapshotFolder}/${snapshotFilename}`;

  const payloadToStore = {
    share_id: shareId,
    created_at: nowIso,
    client_brand: input.brandName || '',
    campaign_name: input.campaignName || '',
    country: input.country || '',
    gcs_folder: input.gcsFolder || '',
    snapshot: input.snapshot,
  };

  // 1. Subir snapshot completo del reporte a GCS
  await StorageManager.uploadText(
    JSON.stringify(payloadToStore),
    snapshotFolder,
    snapshotFilename,
    'application/json; charset=utf-8'
  );

  const record: SharedReportRecord = {
    share_id: shareId,
    client_brand: input.brandName || '',
    campaign_name: input.campaignName || '',
    country: input.country || '',
    gcs_folder: input.gcsFolder || '',
    gcs_snapshot_path: gcsSnapshotPath,
    created_at: nowIso,
    updated_at: nowIso,
  };
  memRegistry.set(shareId, record);

  // 2. Registrar metadata en BigQuery (`geokey_intelligence.shared_client_reports`)
  let dbEngine = 'gcs';
  const cfg = getBigQueryConfig();
  const bq = await ensureBigQuerySharedTable();
  if (bq) {
    try {
      const fullTable = `\`${cfg.projectId ? `${cfg.projectId}.` : ''}${cfg.datasetId}.${cfg.tableName}\``;
      await bq.query({
        location: cfg.location,
        query: `
          INSERT INTO ${fullTable}
            (share_id, client_brand, campaign_name, country, gcs_folder, gcs_snapshot_path, created_at, updated_at)
          VALUES
            (@share_id, @client_brand, @campaign_name, @country, @gcs_folder, @gcs_snapshot_path, CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP());
        `,
        params: {
          share_id: record.share_id,
          client_brand: record.client_brand,
          campaign_name: record.campaign_name,
          country: record.country,
          gcs_folder: record.gcs_folder,
          gcs_snapshot_path: record.gcs_snapshot_path,
        },
      });
      dbEngine = 'bigquery+gcs';
    } catch (err) {
      console.warn('[SharedReports] BigQuery insert failed (snapshot still saved in GCS):', err);
    }
  }

  return { ...record, db_engine: dbEngine };
}

export async function getSharedClientReport(
  shareId: string
): Promise<{ record: SharedReportRecord; snapshot: Record<string, any> } | null> {
  const cleanId = String(shareId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanId) return null;

  let record: SharedReportRecord | null = memRegistry.get(cleanId) || null;

  // 1. Buscar metadata en BigQuery si no está en caché
  if (!record) {
    const cfg = getBigQueryConfig();
    const bq = await ensureBigQuerySharedTable();
    if (bq) {
      try {
        const fullTable = `\`${cfg.projectId ? `${cfg.projectId}.` : ''}${cfg.datasetId}.${cfg.tableName}\``;
        const [rows] = await bq.query({
          location: cfg.location,
          query: `
            SELECT share_id, client_brand, campaign_name, country, gcs_folder, gcs_snapshot_path,
                   CAST(created_at AS STRING) AS created_at, CAST(updated_at AS STRING) AS updated_at
            FROM ${fullTable}
            WHERE share_id = @share_id
            ORDER BY created_at DESC
            LIMIT 1;
          `,
          params: { share_id: cleanId },
        });
        if (rows && rows.length > 0) {
          record = rows[0] as SharedReportRecord;
          memRegistry.set(cleanId, record);
        }
      } catch (err) {
        console.warn('[SharedReports] BigQuery lookup failed, trying direct GCS path:', err);
      }
    }
  }

  // 2. Cargar snapshot desde GCS (ruta desde DB o ruta determinística por share_id)
  const gcsPath = record?.gcs_snapshot_path || `shared-reports/${cleanId}/snapshot.json`;
  const raw = await StorageManager.loadFile(gcsPath, true);
  if (!raw || typeof raw !== 'string') return null;

  const parsed = JSON.parse(raw);
  const effectiveRecord: SharedReportRecord = record || {
    share_id: cleanId,
    client_brand: parsed.client_brand || '',
    campaign_name: parsed.campaign_name || '',
    country: parsed.country || '',
    gcs_folder: parsed.gcs_folder || '',
    gcs_snapshot_path: gcsPath,
    created_at: parsed.created_at || new Date().toISOString(),
    updated_at: parsed.created_at || new Date().toISOString(),
  };

  return {
    record: effectiveRecord,
    snapshot: parsed.snapshot || parsed,
  };
}
