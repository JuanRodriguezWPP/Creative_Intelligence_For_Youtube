import { Router, Request, Response } from 'express';
import { GenerationHelper } from '../generation';
import { StorageManager } from '../storage';
import { classifyCampaignGeokeys } from '../geo/geokey-enrichment.service';
import { getGeoCatalogRepository } from '../geo/geo-catalog.repository';
import {
  getSyncJobStatus,
  listActiveSyncJobs,
  seedCountryFromFactualCsv,
  startAsyncCountrySyncJob,
  syncCountryFromOvertureS3,
} from '../geo/overture-sync.service';
import { MASTER_OPPORTUNITY_AXES } from '../geo/taxonomy-profiles';
import { LATAM_COUNTRIES } from '../geo/country-registry';
import { GeoClassifyRequest } from '../geo/geo.types';
import {
  createSharedClientReport,
  getSharedClientReport,
} from '../geo/shared-reports.repository';

const router = Router();

// POST /api/ci/geokey-classify — Motor determinístico P75/P50 sobre DB SQL (68 columnas Overture)
router.post('/geokey-classify', async (req: Request, res: Response) => {
  try {
    const payload = req.body as GeoClassifyRequest & { includeCsv?: boolean; includeAllRows?: boolean };
    if (!payload || !Array.isArray(payload.rows) || payload.rows.length === 0) {
      res.status(400).json({ error: 'Se requiere un arreglo no vacío de filas `rows` con columna `geokey`.' });
      return;
    }
    const t0 = Date.now();
    const result = await classifyCampaignGeokeys(payload, {
      includeCsv: payload.includeCsv !== false,
      includeAllRows: payload.includeAllRows === true,
    });
    console.log(
      `[GeoKey P75] ${result.country_code} | ${result.summary.total_geokeys} GeoKeys -> ${result.summary.si_oportunidad} SÍ / ${result.summary.video_master} Máster (0 eliminados) en ${Date.now() - t0} ms`
    );
    res.json(result);
  } catch (error: any) {
    console.error('Error in POST /api/ci/geokey-classify:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/ci/geokey-catalog/stats — Estado de la DB SQL multi-país LATAM
router.get('/geokey-catalog/stats', async (_req: Request, res: Response) => {
  try {
    const repo = getGeoCatalogRepository();
    await repo.init();
    const [countries, history] = await Promise.all([
      repo.getCountryStats(),
      repo.getSyncHistory(),
    ]);
    res.json({
      db_engine: repo.engine,
      supported_latam_countries: LATAM_COUNTRIES.map(c => ({ code: c.code, name: c.name })),
      master_axes_count: Object.keys(MASTER_OPPORTUNITY_AXES).length,
      countries,
      recent_syncs: history.slice(0, 10),
    });
  } catch (error: any) {
    console.error('Error in GET /api/ci/geokey-catalog/stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ci/geokey-catalog/sync — Sincroniza un país LATAM desde Overture Maps AWS S3 o CSV fáctico
// Por defecto corre de forma asíncrona (202 Accepted + job_id) para evitar timeouts HTTP en países grandes.
// Enviar `async: false` para ejecución síncrona en scripts CLI.
router.post('/geokey-catalog/sync', async (req: Request, res: Response) => {
  try {
    const { country, release, targetGeokeys, inventoryRows, bbox, seedCsvPath, async: isAsync } = req.body || {};
    if (!country) {
      res.status(400).json({ error: 'El parámetro `country` es obligatorio (ej. "México", "Colombia", "MX", "CO").' });
      return;
    }
    if (isAsync === false) {
      const result = seedCsvPath
        ? await seedCountryFromFactualCsv(country, seedCsvPath)
        : await syncCountryFromOvertureS3(country, { release, targetGeokeys, inventoryRows, bbox });
      res.json(result);
      return;
    }
    const job = startAsyncCountrySyncJob(country, {
      release,
      targetGeokeys,
      inventoryRows,
      bbox,
      seedCsvPath,
    });
    res.status(202).json(job);
  } catch (error: any) {
    console.error('Error in POST /api/ci/geokey-catalog/sync:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/ci/geokey-catalog/sync-jobs — Lista jobs activos/recientes de sincronización
router.get('/geokey-catalog/sync-jobs', async (_req: Request, res: Response) => {
  try {
    res.json({ jobs: listActiveSyncJobs() });
  } catch (error: any) {
    console.error('Error in GET /api/ci/geokey-catalog/sync-jobs:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/ci/geokey-catalog/sync/:jobId — Consulta estado y progreso de un job asíncrono
router.get('/geokey-catalog/sync/:jobId', async (req: Request, res: Response) => {
  try {
    const jobId = decodeURIComponent(String(req.params.jobId || ''));
    const job = await getSyncJobStatus(jobId);
    if (!job) {
      res.status(404).json({ error: `Job de sincronización no encontrado: ${jobId}` });
      return;
    }
    res.json(job);
  } catch (error: any) {
    console.error('Error in GET /api/ci/geokey-catalog/sync/:jobId:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ci/run-artifacts/save — Persiste en GCS el reporte completo, P75 + H3 map data y CSV Ad Server
router.post('/run-artifacts/save', async (req: Request, res: Response) => {
  try {
    const { gcsFolder, reportJson, geoP75Result, h3MapData } = req.body || {};
    if (!gcsFolder || typeof gcsFolder !== 'string') {
      res.status(400).json({ error: 'Se requiere `gcsFolder` para guardar los artefactos de la corrida.' });
      return;
    }

    const savedPaths: string[] = [];
    const tasks: Promise<void>[] = [];

    if (reportJson) {
      const reportStr = typeof reportJson === 'string' ? reportJson : JSON.stringify(reportJson, null, 2);
      tasks.push(
        StorageManager.uploadText(reportStr, gcsFolder, 'creative_intelligence_report.json', 'application/json; charset=utf-8')
          .then(p => { savedPaths.push(p); })
      );
    }

    if (geoP75Result) {
      const { csv_ad_server_content, ...p75WithoutCsv } = geoP75Result;
      const p75Artifact = {
        saved_at: new Date().toISOString(),
        geoP75Result: p75WithoutCsv,
        h3MapData: Array.isArray(h3MapData) ? h3MapData : [],
      };
      tasks.push(
        StorageManager.uploadText(
          JSON.stringify(p75Artifact),
          gcsFolder,
          'geokey_p75_artifact.json',
          'application/json; charset=utf-8'
        ).then(p => { savedPaths.push(p); })
      );

      if (typeof csv_ad_server_content === 'string' && csv_ad_server_content.length > 0) {
        tasks.push(
          StorageManager.uploadText(
            csv_ad_server_content,
            gcsFolder,
            'Clasificacion_GeoKeys_P75.csv',
            'text/csv; charset=utf-8'
          ).then(p => { savedPaths.push(p); })
        );
      }
    }

    await Promise.all(tasks);
    console.log(`[CI Artifacts] Guardados ${savedPaths.length} artefactos en GCS para ${gcsFolder}`);
    res.json({ success: true, gcsFolder, saved_paths: savedPaths });
  } catch (error: any) {
    console.error('Error in POST /api/ci/run-artifacts/save:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/ci/run-artifacts/:gcsFolder — Recupera reporte, P75, H3 map data y CSV Ad Server guardados en GCS
router.get('/run-artifacts/:gcsFolder', async (req: Request, res: Response) => {
  try {
    const gcsFolder = decodeURIComponent(String(req.params.gcsFolder || '')).replace(/\/+$/, '');
    if (!gcsFolder) {
      res.status(400).json({ error: 'Se requiere `gcsFolder`.' });
      return;
    }

    const [reportRaw, p75Raw, csvRaw] = await Promise.all([
      StorageManager.loadFile(`${gcsFolder}/creative_intelligence_report.json`, true),
      StorageManager.loadFile(`${gcsFolder}/geokey_p75_artifact.json`, true),
      StorageManager.loadFile(`${gcsFolder}/Clasificacion_GeoKeys_P75.csv`, true),
    ]);

    let reportJson: any = null;
    if (typeof reportRaw === 'string') {
      try { reportJson = JSON.parse(reportRaw); } catch (_) {}
    }

    let geoP75Result: any = null;
    let h3MapData: any[] = [];
    if (typeof p75Raw === 'string') {
      try {
        const parsed = JSON.parse(p75Raw);
        geoP75Result = parsed.geoP75Result || null;
        h3MapData = Array.isArray(parsed.h3MapData) ? parsed.h3MapData : [];
      } catch (_) {}
    }

    if (geoP75Result && typeof csvRaw === 'string' && csvRaw.length > 0) {
      geoP75Result.csv_ad_server_content = csvRaw;
    }

    const exists = Boolean(reportJson || geoP75Result);
    res.json({
      exists,
      gcsFolder,
      reportJson,
      geoP75Result,
      h3MapData,
      hasCsv: typeof csvRaw === 'string' && csvRaw.length > 0,
    });
  } catch (error: any) {
    console.error('Error in GET /api/ci/run-artifacts/:gcsFolder:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ci/reports/share — Crea una URL única por cliente (BigQuery + snapshot en GCS)
router.post('/reports/share', async (req: Request, res: Response) => {
  try {
    const { brandName, campaignName, country, gcsFolder, snapshot } = req.body || {};
    if (!snapshot || typeof snapshot !== 'object') {
      res.status(400).json({ error: 'Se requiere `snapshot` del reporte para generar la URL única.' });
      return;
    }
    const created = await createSharedClientReport({
      brandName,
      campaignName,
      country,
      gcsFolder,
      snapshot,
    });
    res.status(201).json({
      ...created,
      share_path: `/?report=${created.share_id}`,
    });
  } catch (error: any) {
    console.error('Error in POST /api/ci/reports/share:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/ci/reports/share/:shareId — Recupera el reporte compartido por su URL única
router.get('/reports/share/:shareId', async (req: Request, res: Response) => {
  try {
    const shareId = decodeURIComponent(String(req.params.shareId || ''));
    const found = await getSharedClientReport(shareId);
    if (!found) {
      res.status(404).json({ error: `Reporte compartido no encontrado: ${shareId}` });
      return;
    }
    res.json(found);
  } catch (error: any) {
    console.error('Error in GET /api/ci/reports/share/:shareId:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ci/geo-intelligence
router.post('/geo-intelligence', async (req: Request, res: Response) => {
  try {
    const { ciContextJson, compassContextJson, geoP75Json } = req.body;
    const context = ciContextJson || compassContextJson;
    console.log('[CI YouTube] Starting generateGeoIntelligence');
    const result = await GenerationHelper.generateGeoIntelligence(
      context,
      geoP75Json || '{}'
    );
    res.json({ result });
  } catch (error: any) {
    console.error('Error in POST /api/ci/geo-intelligence:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ci/creative-adaptation — Etapa 3: Framework de 4 dimensiones de adaptación creativa
router.post('/creative-adaptation', async (req: Request, res: Response) => {
  try {
    const { videoAnalysisJson, geoIntelligenceJson, campaignBriefJson } = req.body;
    console.log('[CI YouTube] Starting generateCreativeAdaptation');
    const result = await GenerationHelper.generateCreativeAdaptation(
      videoAnalysisJson || '{}',
      geoIntelligenceJson || '{}',
      campaignBriefJson || '{}'
    );
    res.json({ result });
  } catch (error: any) {
    console.error('Error in POST /api/ci/creative-adaptation:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ci/prioritization (Testing Framework)
router.post('/prioritization', async (req: Request, res: Response) => {
  try {
    const { ciContextJson, compassContextJson } = req.body;
    const context = ciContextJson || compassContextJson;
    console.log('[CI YouTube] Starting generatePrioritization');
    const result = await GenerationHelper.generatePrioritization(context);
    res.json({ result });
  } catch (error: any) {
    console.error('Error in POST /api/ci/prioritization:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/ci/translate-segments — Traduce descripciones de escenas (avSegments) al español
router.post('/translate-segments', async (req: Request, res: Response) => {
  try {
    const segments = Array.isArray(req.body?.segments) ? req.body.segments : [];
    const translations = await GenerationHelper.translateSegmentDescriptionsToSpanish(segments);
    res.json({ translations });
  } catch (error: any) {
    console.error('Error in POST /api/ci/translate-segments:', error);
    res.status(500).json({ error: error.message, translations: {} });
  }
});

// POST /api/ci/youtube-ideas
router.post('/youtube-ideas', async (req: Request, res: Response) => {
  try {
    const {
      gcsFolder, abcdType, customPoints, mode, selectedValue,
      selectedCategories, geoP75Json
    } = req.body;
    console.log('[CI YouTube] Starting generateYoutubeIdeas for folder:', gcsFolder);
    const result = await GenerationHelper.generateYoutubeIdeas(
      gcsFolder, abcdType, customPoints, mode, selectedValue,
      selectedCategories, geoP75Json
    );
    res.json({ result });
  } catch (error: any) {
    console.error('Error in POST /api/ci/youtube-ideas:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
