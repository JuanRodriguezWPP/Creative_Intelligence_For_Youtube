import { Router, Request, Response } from 'express';
import { GenerationHelper } from '../generation';
import { classifyCampaignGeokeys } from '../geo/geokey-enrichment.service';
import { getGeoCatalogRepository } from '../geo/geo-catalog.repository';
import {
  seedCountryFromFactualCsv,
  syncCountryFromOvertureS3,
} from '../geo/overture-sync.service';
import { INDUSTRY_PROFILES, MASTER_OPPORTUNITY_AXES } from '../geo/taxonomy-profiles';
import { LATAM_COUNTRIES } from '../geo/country-registry';
import { GeoClassifyRequest } from '../geo/geo.types';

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
      industry_profiles: Object.keys(INDUSTRY_PROFILES),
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
router.post('/geokey-catalog/sync', async (req: Request, res: Response) => {
  try {
    const { country, release, targetGeokeys, inventoryRows, bbox, seedCsvPath } = req.body || {};
    if (!country) {
      res.status(400).json({ error: 'El parámetro `country` es obligatorio (ej. "México", "Colombia", "MX", "CO").' });
      return;
    }
    const result = seedCsvPath
      ? await seedCountryFromFactualCsv(country, seedCsvPath)
      : await syncCountryFromOvertureS3(country, { release, targetGeokeys, inventoryRows, bbox });
    res.json(result);
  } catch (error: any) {
    console.error('Error in POST /api/ci/geokey-catalog/sync:', error);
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
