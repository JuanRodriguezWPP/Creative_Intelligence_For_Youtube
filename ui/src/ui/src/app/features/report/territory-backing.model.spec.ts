import { buildTerritoryBackingNarrative } from './territory-backing.model';

describe('buildTerritoryBackingNarrative (agnóstico y sin inferencias conductuales)', () => {
  it('separa los 4 niveles y resuelve el frame estrictamente por segment_id sin usar otro segmento', () => {
    const result = buildTerritoryBackingNarrative({
      territoryId: 'T_SALUD',
      territory: {
        caracteristicas_clave: [
          { icono: 'local_hospital', titulo: 'Clínicas y farmacias', descripcion: 'Alta densidad de centros de salud.' },
        ],
        oportunidades: [
          {
            hallazgo: 'El branding aparece únicamente al final de la pieza.',
            insight: 'La audiencia está predispuesta a comprar medicamentos.',
            evidencia: {
              segment_id: '7',
              timestamp_s: 15.8,
              descripcion: 'Plano interior con familia.',
            },
          },
        ],
      },
      creativeAdaptation: {
        selected_format: 'branded_bar',
        rationale: 'La audiencia busca comprar hoy mismo.',
        evidence_used: {
          territorial_signals: ['Zonas con alta concentración de clínicas y farmacias.'],
          video_signals: ['El branding aparece únicamente al final de la pieza.'],
        },
      },
      p75Opportunity: { audiencia_adultos: 5200000 },
      avSegments: [
        { av_segment_id: 1, segment_screenshot_uri: 'https://example.com/seg1.jpg' },
        { av_segment_id: 7, segment_screenshot_uri: 'https://example.com/seg7.jpg' },
      ],
      campaignName: 'Marca Salud',
      campaignObjective: 'Reconocimiento (Awareness)',
      businessObjective: 'Incrementar consideración',
      audience: 'Adultos 25 - 55 años',
    });

    expect(result.territorial_finding.summary).toBe('Zonas con alta concentración de clínicas y farmacias.');
    expect(result.territorial_finding.summary).not.toContain('predispuesta');
    expect(result.territorial_finding.keyTraits[0].icon).toBe('local_hospital');
    expect(result.territorial_finding.estimatedAdultPopulation?.formatted).toBe('5,200,000');

    expect(result.audiovisual_evidence.frameUri).toBe('https://example.com/seg7.jpg');
    expect(result.audiovisual_evidence.timestampLabel).toBe('00:16 s');
    expect(result.audiovisual_evidence.videoFinding).toContain('identidad de marca');

    expect(result.strategic_connection.isConclusive).toBeTrue();
    expect(result.strategic_connection.statement).not.toContain('busca comprar');
    expect(result.strategic_connection.statement).toContain('Reconocimiento (Awareness)');
    expect(result.strategic_connection.statement).toContain('Incrementar consideración');
  });

  it('no sustituye el frame por avSegments[0] cuando el segment_id no coincide y marca no concluyente si faltan señales', () => {
    const result = buildTerritoryBackingNarrative({
      territoryId: 'T_PARCIAL',
      territory: {
        oportunidades: [
          {
            evidencia: { segment_id: '13', timestamp_s: 29, descripcion: 'Cierre de marca.' },
          },
        ],
      },
      avSegments: [{ av_segment_id: 1, segment_screenshot_uri: 'https://example.com/seg1.jpg' }],
    });

    expect(result.audiovisual_evidence.frameUri).toBe('');
    expect(result.strategic_connection.isConclusive).toBeFalse();
    expect(result.strategic_connection.statement).toBe('');
    expect(result.territorial_finding.estimatedAdultPopulation).toBeNull();
  });

  it('conserva todas las características territoriales sin límite fijo (1, 2, 3, 4 y 5 elementos)', () => {
    const counts = [1, 2, 3, 4, 5];
    for (const count of counts) {
      const traits = Array.from({ length: count }, (_, i) => ({
        icono: 'storefront',
        titulo: `Característica ${i + 1}`,
        descripcion: `Descripción verificable ${i + 1}`,
      }));
      const res = buildTerritoryBackingNarrative({
        territoryId: `T_${count}`,
        territory: { caracteristicas_clave: traits },
      });
      expect(res.territorial_finding.keyTraits.length).toBe(count);
      expect(res.territorial_finding.keyTraits[count - 1].title).toBe(`Característica ${count}`);
    }
  });

  it('utiliza directamente strategic_connection cuando existe en el JSON sin sobrescribirlo con rationale ni insight', () => {
    const res = buildTerritoryBackingNarrative({
      territoryId: 'T_EXPLICIT',
      territory: {
        oportunidades: [
          {
            hallazgo: 'Hallazgo de video base.',
            insight: 'La audiencia prefiere comprar rápido.',
          },
        ],
      },
      creativeAdaptation: {
        strategic_connection: 'Conexión estratégica explícita generada por el motor para este territorio.',
        rationale: 'Rationale mezclado que no debe sobrescribir strategic_connection.',
      },
    });

    expect(res.strategic_connection.isConclusive).toBeTrue();
    expect(res.strategic_connection.statement).toBe(
      'Conexión estratégica explícita generada por el motor para este territorio.'
    );
  });
});
