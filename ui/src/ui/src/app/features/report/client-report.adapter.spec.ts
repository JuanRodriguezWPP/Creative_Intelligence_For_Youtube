import { buildClientReportViewModel } from './client-report.adapter';
import { ClientReportRawInput } from './client-report.models';
import { createDefaultEditorialConfig, EditorialConfig } from './editorial-config.model';
declare const require: any;
const fordExplorerFixture = require('../../dev-demo/creative_intelligence_report.json');

function createSampleInput(): ClientReportRawInput {
  return {
    ciData: {
      meta: {
        brand: 'Ford',
        campaign: 'Explorer México',
        country: 'México',
        objective: 'Consideration',
        date: '2026-12-14',
        video_duration: '0:30',
      },
      evaluacion_creativa: {
        score: 82,
        interpretacion: 'Pieza sólida en atención inicial y presencia de producto.',
        fortalezas: ['Apertura dinámica', 'Producto visible'],
        oportunidades: ['Reforzar CTA final'],
        dimensiones: {
          attention: { score: 86, resumen: 'Buen ritmo visual.' },
          branding: { score: 80, resumen: 'Logo claro.' },
          connection: { score: 84, resumen: 'Escenas familiares.' },
          direction: { score: 78, resumen: 'CTA mejorable.' },
        },
      },
      geo_intelligence: {
        resumen_ejecutivo: 'Alta afinidad en corredores metropolitanos.',
        territorios: [
          {
            id: 'ter-cdmx',
            nombre: 'CDMX',
            resumen: 'Corredor corporativo y residencial.',
            geokeys_count: 64,
            audiencia_adultos: 420000,
            oportunidades: [
              {
                id: 'OP-01',
                timestamp: '00:08',
                evidencia_audiovisual: 'Escena urbana',
                hallazgo: 'Contraste de movilidad',
                insight_territorial: 'Trayectos largos en CDMX',
                oportunidad_creativa: 'Destacar confort urbano',
              },
              {
                id: 'OP-02',
                timestamp: '00:18',
                evidencia_audiovisual: 'Cierre de producto',
                hallazgo: 'Falta referencia local',
                insight_territorial: 'Alta densidad de distribuidores',
                oportunidad_creativa: 'Añadir CTA a prueba de manejo local',
              },
            ],
            propuestas: [
              {
                id: 'PR-01',
                selected_format: 'branded_bar',
                copy: 'Confort pensado para CDMX',
                cta: 'Agenda tu prueba',
              },
            ],
          },
          {
            id: 'ter-mty',
            nombre: 'Monterrey',
            resumen: 'Zona Valle y carretera.',
            geokeys_count: 42,
            audiencia_adultos: 210000,
            oportunidades: [],
            propuestas: [],
          },
        ],
      },
      testing_framework: {
        hipotesis: 'La adaptación territorial incrementa la consideración frente al máster.',
        kpis: ['VTR', 'Brand Lift'],
        isMockup: true,
      },
    },
    variants: null,
    video_objects: null,
    report_sections: {
      creative_services: { status: 'mock', items: [] },
    },
  };
}

describe('buildClientReportViewModel (RC-1)', () => {
  it('maneja territorios disponibles, variants=null, video_objects=null, mockups TF y oculta Creative Services mock', () => {
    const input = createSampleInput();
    const config = createDefaultEditorialConfig(input.ciData);
    const vm = buildClientReportViewModel(input, config, 'preview');

    expect(vm.availability.territorial).toBe('available');
    expect(vm.availability.variants).toBe('null');
    expect(vm.availability.videoObjects).toBe('null');
    expect(vm.availability.testingFramework).toBe('illustrative');
    expect(vm.availability.creativeServices).toBe('mock');

    expect(vm.territorialSection.hasData).toBeTrue();
    expect(vm.territorialSection.territories.length).toBe(2);
    expect(vm.territorialSection.territories[0].proposals[0].statusLabel).toContain('pendiente de evaluación');
    expect(vm.testingFrameworkSection.hasMockupAssets).toBeTrue();
    expect(vm.testingFrameworkSection.hypothesisStatus).toBe('pending_validation');
    expect(vm.creativeServicesSection.visible).toBeFalse();
  });

  it('muestra fallback honesto cuando no existe información territorial', () => {
    const input = createSampleInput();
    input.ciData.geo_intelligence = null;
    const config = createDefaultEditorialConfig(input.ciData);
    const vm = buildClientReportViewModel(input, config, 'shared');

    expect(vm.availability.territorial).toBe('empty');
    expect(vm.territorialSection.hasData).toBeFalse();
    expect(vm.territorialSection.emptyFallbackMessage).toContain('No se dispone de contexto geográfico');
    expect(vm.abcdSection.visible).toBeTrue();
  });

  it('respeta ABCD en modos full, summary y hidden', () => {
    const input = createSampleInput();
    const baseConfig = createDefaultEditorialConfig(input.ciData);

    const vmFull = buildClientReportViewModel(input, { ...baseConfig, abcdDisplayMode: 'full' });
    expect(vmFull.abcdSection.visible).toBeTrue();
    expect(vmFull.abcdSection.dimensions.length).toBe(4);

    const vmSummary = buildClientReportViewModel(input, { ...baseConfig, abcdDisplayMode: 'summary' });
    expect(vmSummary.abcdSection.visible).toBeTrue();
    expect(vmSummary.abcdSection.dimensions.length).toBe(0);

    const vmHidden = buildClientReportViewModel(input, { ...baseConfig, abcdDisplayMode: 'hidden' });
    expect(vmHidden.abcdSection.visible).toBeFalse();
  });

  it('filtra territorios y oportunidades según EditorialConfig sin mutar ciData', () => {
    const input = createSampleInput();
    const originalSnapshot = JSON.stringify(input.ciData);
    const config: EditorialConfig = {
      ...createDefaultEditorialConfig(input.ciData),
      selectedTerritoryIds: ['ter-cdmx'],
      selectedOpportunityIds: ['OP-01'],
    };

    const vm = buildClientReportViewModel(input, config, 'shared');
    expect(vm.territorialSection.territories.length).toBe(1);
    expect(vm.territorialSection.territories[0].id).toBe('ter-cdmx');
    expect(vm.territorialSection.territories[0].opportunities.length).toBe(1);
    expect(vm.territorialSection.territories[0].opportunities[0].id).toBe('OP-01');
    expect(JSON.stringify(input.ciData)).toBe(originalSnapshot);
  });

  it('garantiza consistencia exacta entre Vista previa Cliente y Reporte Cliente compartido', () => {
    const input = createSampleInput();
    const config = createDefaultEditorialConfig(input.ciData);

    const previewVm = buildClientReportViewModel(input, config, 'preview');
    const sharedVm = buildClientReportViewModel(input, config, 'shared');

    expect({ ...previewVm, renderMode: 'shared' }).toEqual(sharedVm);
  });

  it('detecta discrepancia entre ciData y compassData sin combinar sesiones silenciosamente', () => {
    const input = createSampleInput();
    input.compassData = {
      meta: { brand: 'OtraMarca', campaign: 'OtraCampaña', date: '2025-01-01' },
      geo_intelligence: { territorios: [] },
    };
    const config = createDefaultEditorialConfig(input.ciData);

    const vm = buildClientReportViewModel(input, config, 'preview');
    expect(vm.sourceDiagnostics.primarySource).toBe('ciData');
    expect(vm.sourceDiagnostics.hasSourceConflict).toBeTrue();
    expect(vm.sourceDiagnostics.conflictMessage).toContain('sin combinar sesiones');
    expect(vm.meta.brand).toBe('Ford');
  });

  it('valida el fixture real DEMO de Ford Explorer México sin mutar datos ni inventar valores', () => {
    const raw: ClientReportRawInput = fordExplorerFixture as unknown as ClientReportRawInput;
    const originalCiData = JSON.stringify(raw.ciData);
    const config = createDefaultEditorialConfig(raw.ciData);

    const vm = buildClientReportViewModel(raw, config, 'preview');

    expect(vm.sourceDiagnostics.primarySource).toBe('ciData');
    expect(vm.sourceDiagnostics.hasSourceConflict).toBeFalse();
    expect(vm.meta.brand.trim()).toBe('Ford');
    expect(vm.meta.campaign).toBe('Ford Explorer');
    expect(vm.meta.country).toBe('México');

    expect(vm.availability.variants).toBe('null');
    expect(vm.availability.videoObjects).toBe('null');
    expect(vm.availability.territorial).toBe('available');
    expect(vm.availability.abcd).toBe('available');
    expect(vm.availability.testingFramework).toBe('illustrative');
    expect(vm.availability.creativeServices).toBe('mock');

    expect(vm.territorialSection.territories.length).toBe(3);
    expect(vm.abcdSection.score).toBe(10);
    expect(vm.abcdSection.scoreMax).toBe(15);
    expect(vm.abcdSection.scoreDisplay).toBe('67%');
    expect(vm.abcdSection.strengths.length).toBeGreaterThan(0);
    expect(vm.testingFrameworkSection.hasMockupAssets).toBeTrue();
    expect(vm.testingFrameworkSection.hypothesisStatus).toBe('pending_validation');
    expect(vm.creativeServicesSection.visible).toBeFalse();

    vm.territorialSection.territories.forEach((ter) => {
      expect(ter.proposals.length).toBe(1);
      ter.proposals.forEach((prop) => {
        expect(prop.statusLabel).toContain('pendiente de evaluación');
      });
    });

    expect(JSON.stringify(raw.ciData)).toBe(originalCiData);
  });

  it('mapea propuesta inline desde ter.creative_adaptation cuando no existe adaptation_proposals[] ni adaptaciones[]', () => {
    const input = createSampleInput();
    input.ciData.geo_intelligence.territorios[0].propuestas = [];
    input.ciData.geo_intelligence.territorios[0].creative_adaptation = {
      selected_format: 'branded_bar',
      creative_copy: 'Confort pensado para CDMX',
      cta: 'Agenda tu prueba',
    };
    const config = createDefaultEditorialConfig(input.ciData);

    const vm = buildClientReportViewModel(input, config, 'preview');
    const ter0 = vm.territorialSection.territories[0];
    expect(ter0.proposals.length).toBe(1);
    expect(ter0.proposals[0].format).toBe('branded_bar');
    expect(ter0.proposals[0].copy).toBe('Confort pensado para CDMX');
    expect(ter0.proposals[0].relatedOpportunityId).toBe('OP-01');
    expect(ter0.proposals[0].statusLabel).toContain('pendiente de evaluación');
  });

  it('elimina jerga técnica interna (P75/P50, GeoKeys, AB/C+) del resumen comercial y lo adapta a los territorios seleccionados', () => {
    const input = createSampleInput();
    input.ciData.geo_intelligence.resumen_ejecutivo =
      'El motor determinista P75/P50 identificó 2 clusters metropolitanos AB/C+ con GeoKeys.';
    const config: EditorialConfig = {
      ...createDefaultEditorialConfig(input.ciData),
      selectedTerritoryIds: ['ter-cdmx'],
    };

    const vm = buildClientReportViewModel(input, config, 'preview');
    expect(vm.territorialSection.executiveSummary).not.toMatch(/P75|P50|GeoKeys|AB\/C\+|determinista/i);
    expect(vm.territorialSection.executiveSummary).toContain('CDMX');
    expect(vm.territorialSection.executiveSummary).not.toContain('Monterrey');
  });

  it('refleja textos editados de portada (customHero) de forma idéntica en Preview y Shared', () => {
    const input = createSampleInput();
    input.customHero = {
      kicker: 'INFORME EJECUTIVO',
      title: 'Ford Explorer · Estrategia Territorial',
      subtitle: 'Oportunidades creativas por mercado.',
      description: 'Resumen editorial personalizado.',
    };
    const config = createDefaultEditorialConfig(input.ciData);

    const previewVm = buildClientReportViewModel(input, config, 'preview');
    const sharedVm = buildClientReportViewModel(input, config, 'shared');

    expect(previewVm.hero.title).toBe('Ford Explorer · Estrategia Territorial');
    expect(previewVm.hero).toEqual(sharedVm.hero);
  });
});
