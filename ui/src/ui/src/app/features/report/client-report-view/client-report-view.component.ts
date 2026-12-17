import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ClientReportViewModel } from '../client-report.models';

@Component({
  selector: 'ci-client-report-view',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (vm) {
      <article class="ci-crv" [attr.data-render-mode]="vm.renderMode" aria-label="Reporte Cliente Creative Intelligence">
        <!-- ── PORTADA EDITORIAL CLIENTE ── -->
        <header class="ci-crv-hero">
          <div class="ci-crv-hero-top">
            <span class="ci-crv-kicker">{{ vm.hero.kicker }}</span>
            @if (vm.renderMode === 'preview') {
              <div class="ci-crv-preview-controls">
                <span class="ci-crv-mode-pill">Vista previa Cliente</span>
                <button
                  type="button"
                  class="ci-btn-pill ci-btn-ghost ci-crv-back-edit-btn"
                  (click)="exitPreview.emit()">
                  ← Volver a Modo Edición
                </button>
              </div>
            } @else {
              <span class="ci-crv-mode-pill ci-crv-mode-pill--shared">Versión compartida · Solo lectura</span>
            }
          </div>

          <h1 class="ci-crv-title">
            {{ vm.hero.title }}
          </h1>
          <p class="ci-crv-narrative">
            {{ vm.hero.subtitle }}
          </p>
          @if (vm.hero.description) {
            <p class="ci-crv-lead">{{ vm.hero.description }}</p>
          }

          <div class="ci-crv-meta-strip">
            @if (vm.meta.brand) {
              <div class="ci-crv-meta-item">
                <span class="ci-crv-meta-label">Marca</span>
                <span class="ci-crv-meta-val">{{ vm.meta.brand.trim() }}</span>
              </div>
            }
            @if (vm.meta.country) {
              <div class="ci-crv-meta-item">
                <span class="ci-crv-meta-label">Mercado</span>
                <span class="ci-crv-meta-val">{{ vm.meta.country }}</span>
              </div>
            }
            @if (vm.meta.objective) {
              <div class="ci-crv-meta-item">
                <span class="ci-crv-meta-label">Objetivo</span>
                <span class="ci-crv-meta-val">{{ vm.meta.objective }}</span>
              </div>
            }
            @if (vm.meta.videoDuration) {
              <div class="ci-crv-meta-item">
                <span class="ci-crv-meta-label">Duración</span>
                <span class="ci-crv-meta-val">{{ vm.meta.videoDuration }}</span>
              </div>
            }
          </div>
        </header>

        <!-- ── 01 · INTELIGENCIA TERRITORIAL Y OPORTUNIDADES (PROTAGONISTA) ── -->
        <section class="ci-crv-section" id="client-sec-territorial" aria-labelledby="crv-sec-01">
          <div class="ci-crv-sec-head">
            <span class="ci-crv-sec-num">01</span>
            <h2 id="crv-sec-01" class="ci-crv-sec-title">Inteligencia territorial y oportunidades</h2>
          </div>

          @if (vm.territorialSection.hasData) {
            @if (vm.territorialSection.executiveSummary) {
              <p class="ci-crv-lead">{{ vm.territorialSection.executiveSummary }}</p>
            }

            <div class="ci-crv-territories">
              @for (ter of vm.territorialSection.territories; track ter.id; let idx = $index) {
                <article class="ci-crv-ter-card">
                  <div class="ci-crv-ter-head">
                    <div>
                      <span class="ci-crv-ter-idx">TERRITORIO 0{{ ter.index }}</span>
                      <h3 class="ci-crv-ter-title">{{ ter.name }}</h3>
                    </div>
                    <button
                      type="button"
                      class="ci-btn-pill ci-btn-hub-outline ci-crv-ter-btn"
                      (click)="openTerritory.emit(ter.index - 1)">
                      Explorar territorio →
                    </button>
                  </div>

                  @if (ter.summary) {
                    <p class="ci-crv-ter-summary">{{ ter.summary }}</p>
                  }

                  <!-- Cadena de trazabilidad por oportunidad -->
                  @if (ter.opportunities.length > 0) {
                    <div class="ci-crv-opp-list">
                      @for (opp of ter.opportunities; track opp.id) {
                        <div class="ci-crv-trace-card">
                          <div class="ci-crv-trace-head">
                            <span class="ci-crv-opp-badge">{{ opp.label }}</span>
                            @if (opp.timestamp) {
                              <span class="ci-crv-time-pill">{{ opp.timestamp }}</span>
                            }
                          </div>

                          <div class="ci-crv-trace-grid">
                            @if (opp.evidenceSummary) {
                              <div class="ci-crv-trace-step">
                                <span class="ci-crv-step-label">Evidencia audiovisual</span>
                                <p>{{ opp.evidenceSummary }}</p>
                              </div>
                            }
                            @if (opp.finding) {
                              <div class="ci-crv-trace-step">
                                <span class="ci-crv-step-label">Hallazgo</span>
                                <p>{{ opp.finding }}</p>
                              </div>
                            }
                            @if (opp.territorialInsight) {
                              <div class="ci-crv-trace-step">
                                <span class="ci-crv-step-label">Insight territorial</span>
                                <p>{{ opp.territorialInsight }}</p>
                              </div>
                            }
                            @if (opp.creativeOpportunity) {
                              <div class="ci-crv-trace-step ci-crv-trace-step--highlight">
                                <span class="ci-crv-step-label">Oportunidad creativa</span>
                                <p>{{ opp.creativeOpportunity }}</p>
                              </div>
                            }
                          </div>
                        </div>
                      }
                    </div>
                  }

                  <!-- Propuestas de adaptación vinculadas -->
                  @if (ter.proposals.length > 0) {
                    <div class="ci-crv-proposals">
                      @for (prop of ter.proposals; track prop.id) {
                        <div class="ci-crv-prop-box">
                          <div class="ci-crv-prop-head">
                            <span class="ci-crv-prop-kicker">Propuesta de adaptación</span>
                            @if (prop.format) {
                              <span class="ci-crv-format-pill">{{ prop.format }}</span>
                            }
                          </div>
                          @if (prop.copy) {
                            <p class="ci-crv-prop-copy">{{ prop.copy }}</p>
                          }
                          @if (prop.cta) {
                            <span class="ci-crv-prop-cta">CTA sugerido: {{ prop.cta }}</span>
                          }
                          <span class="ci-crv-prop-disclaimer">{{ prop.statusLabel }}</span>
                        </div>
                      }
                    </div>
                  }
                </article>
              }
            </div>
          } @else {
            <div class="ci-crv-empty">
              <span class="ci-crv-empty-badge">Sin contexto territorial seleccionado</span>
              <p>{{ vm.territorialSection.emptyFallbackMessage }}</p>
            </div>
          }
        </section>

        <!-- ── 02 · DIAGNÓSTICO CREATIVO ABCD (COMPLEMENTO) ── -->
        @if (vm.abcdSection.visible) {
          <section class="ci-crv-section" id="client-sec-abcd" aria-labelledby="crv-sec-02">
            <div class="ci-crv-sec-head">
              <span class="ci-crv-sec-num">02</span>
              <h2 id="crv-sec-02" class="ci-crv-sec-title">Diagnóstico Creativo ABCD</h2>
            </div>

            <div class="ci-crv-abcd-lead-box">
              <div class="ci-crv-abcd-copy">
                <span class="ci-crv-step-label">Interpretación creativa</span>
                <p class="ci-crv-abcd-text">{{ vm.abcdSection.interpretation || 'Diagnóstico creativo disponible.' }}</p>
              </div>
              @if (vm.abcdSection.scoreDisplay) {
                <div class="ci-crv-score-pill">
                  <span class="ci-crv-score-label">Creative Score</span>
                  <span class="ci-crv-score-val">{{ vm.abcdSection.scoreDisplay }}</span>
                </div>
              }
            </div>

            @if (vm.abcdSection.displayMode === 'full' && vm.abcdSection.dimensions.length > 0) {
              <div class="ci-crv-dims-grid">
                @for (dim of vm.abcdSection.dimensions; track dim.key) {
                  <div class="ci-crv-dim-card">
                    <div class="ci-crv-dim-head">
                      <span class="ci-crv-dim-name">{{ dim.label }}</span>
                      @if (dim.score !== null) {
                        <span class="ci-crv-dim-score">{{ dim.score }}</span>
                      }
                    </div>
                    @if (dim.summary) {
                      <p>{{ dim.summary }}</p>
                    }
                  </div>
                }
              </div>
            }

            @if (vm.abcdSection.strengths.length > 0 || vm.abcdSection.opportunities.length > 0) {
              <div class="ci-crv-sw-grid">
                <div class="ci-crv-sw-col ci-crv-sw-col--pos">
                  <h3>Fortalezas ({{ vm.abcdSection.strengths.length }})</h3>
                  <ul>
                    @for (item of vm.abcdSection.strengths; track item) {
                      <li>{{ item }}</li>
                    }
                  </ul>
                </div>
                <div class="ci-crv-sw-col ci-crv-sw-col--opp">
                  <h3>Oportunidades de mejora ({{ vm.abcdSection.opportunities.length }})</h3>
                  <ul>
                    @for (item of vm.abcdSection.opportunities; track item) {
                      <li>{{ item }}</li>
                    }
                  </ul>
                </div>
              </div>
            }
          </section>
        }

        <!-- ── 03 · PLAN DE VALIDACIÓN (TESTING FRAMEWORK) ── -->
        @if (vm.testingFrameworkSection.visible) {
          <section class="ci-crv-section" id="client-sec-testing" aria-labelledby="crv-sec-03">
            <div class="ci-crv-sec-head">
              <span class="ci-crv-sec-num">03</span>
              <h2 id="crv-sec-03" class="ci-crv-sec-title">Plan de validación</h2>
            </div>

            <div class="ci-crv-tf-card">
              <div class="ci-crv-tf-badges">
                <span class="ci-crv-tf-status">{{ vm.testingFrameworkSection.hypothesisStatusLabel }}</span>
                @if (vm.testingFrameworkSection.hasMockupAssets && vm.testingFrameworkSection.mockupDisclaimer) {
                  <span class="ci-crv-tf-mockup">{{ vm.testingFrameworkSection.mockupDisclaimer }}</span>
                }
              </div>

              @if (vm.testingFrameworkSection.hypothesis) {
                <p class="ci-crv-tf-hyp">{{ vm.testingFrameworkSection.hypothesis }}</p>
              }

              @if (vm.testingFrameworkSection.kpis.length > 0) {
                <div class="ci-crv-tf-kpis">
                  @for (kpi of vm.testingFrameworkSection.kpis; track kpi) {
                    <span class="ci-crv-kpi-chip">{{ kpi }}</span>
                  }
                </div>
              }

              <div class="ci-crv-tf-stages">
                @for (stage of vm.testingFrameworkSection.stages; track stage; let sIdx = $index) {
                  <div class="ci-crv-tf-stage">
                    <span class="ci-crv-tf-num">0{{ sIdx + 1 }}</span>
                    <span class="ci-crv-tf-name">{{ stage }}</span>
                  </div>
                }
              </div>
            </div>
          </section>
        }
      </article>
    }
  `,
  styles: [`
    .ci-crv {
      display: flex;
      flex-direction: column;
      gap: 36px;
      width: 100%;
      font-family: var(--wpp-font-family, 'Inter', sans-serif);
      color: #071A52;
      box-sizing: border-box;
    }

    .ci-crv-hero {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-top: 3px solid #071A52;
      border-radius: 20px;
      padding: 28px 32px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ci-crv-hero-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .ci-crv-kicker {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.08em;
      color: #5465FF;
    }

    .ci-crv-preview-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ci-crv-back-edit-btn {
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-mode-pill {
      padding: 4px 11px;
      border-radius: 9999px;
      background: #EEF0FF;
      color: #5465FF;
      font-size: 11.5px;
      font-weight: 500;
    }

    .ci-crv-mode-pill--shared {
      background: rgba(174, 243, 102, 0.35);
      color: #071A52;
    }

    .ci-crv-title {
      margin: 0;
      font-size: 28px;
      font-weight: 500;
      color: #071A52;
      letter-spacing: -0.02em;
      line-height: 1.2;
    }

    .ci-crv-narrative {
      margin: 0;
      font-size: 15px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.5;
    }

    .ci-crv-meta-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      padding-top: 14px;
      margin-top: 4px;
      border-top: 1px solid #EEF2F8;
    }

    .ci-crv-meta-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .ci-crv-meta-label {
      font-size: 11px;
      font-weight: 400;
      color: #64748B;
    }

    .ci-crv-meta-val {
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ci-crv-sec-head {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-crv-sec-num {
      font-size: 13px;
      font-weight: 500;
      color: #5465FF;
    }

    .ci-crv-sec-title {
      margin: 0;
      font-size: 22px;
      font-weight: 500;
      color: #071A52;
      letter-spacing: -0.015em;
    }

    .ci-crv-lead {
      margin: 0;
      font-size: 14.5px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.6;
      max-width: 820px;
    }

    .ci-crv-territories {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .ci-crv-ter-card {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-top: 3px solid #071A52;
      border-radius: 18px;
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .ci-crv-ter-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }

    .ci-crv-ter-idx {
      display: block;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.06em;
      color: #5465FF;
      margin-bottom: 3px;
    }

    .ci-crv-ter-title {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-ter-btn {
      padding: 7px 14px;
      font-size: 12.5px;
      font-weight: 500;
    }

    .ci-crv-ter-summary {
      margin: 0;
      font-size: 13.5px;
      color: #4B5568;
      line-height: 1.55;
    }

    .ci-crv-opp-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ci-crv-trace-card {
      background: #F7F8FC;
      border: 1px solid #E7ECF4;
      border-radius: 14px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ci-crv-trace-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ci-crv-opp-badge {
      padding: 2px 9px;
      border-radius: 9999px;
      background: #EEF0FF;
      color: #5465FF;
      font-size: 11.5px;
      font-weight: 500;
    }

    .ci-crv-time-pill {
      padding: 2px 8px;
      border-radius: 6px;
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      color: #475569;
      font-size: 11px;
      font-variant-numeric: tabular-nums;
    }

    .ci-crv-trace-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .ci-crv-trace-step {
      background: #FFFFFF;
      border: 1px solid #E7ECF4;
      border-radius: 10px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-crv-trace-step--highlight {
      border-left: 3px solid #AEF366;
    }

    .ci-crv-step-label {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.04em;
      color: #5465FF;
      text-transform: uppercase;
    }

    .ci-crv-trace-step p {
      margin: 0;
      font-size: 13px;
      color: #071A52;
      line-height: 1.5;
    }

    .ci-crv-proposals {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ci-crv-prop-box {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-left: 3px solid #AEF366;
      border-radius: 12px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .ci-crv-prop-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ci-crv-prop-kicker {
      font-size: 11.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-format-pill {
      padding: 2px 9px;
      border-radius: 9999px;
      background: rgba(174, 243, 102, 0.35);
      color: #071A52;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-crv-prop-copy {
      margin: 0;
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.5;
    }

    .ci-crv-prop-cta {
      font-size: 12.5px;
      color: #5465FF;
      font-weight: 500;
    }

    .ci-crv-prop-disclaimer {
      font-size: 11.5px;
      color: #64748B;
    }

    .ci-crv-empty {
      background: #FFFFFF;
      border: 1px dashed #CBD5E1;
      border-radius: 16px;
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ci-crv-empty-badge {
      align-self: flex-start;
      padding: 3px 10px;
      border-radius: 9999px;
      background: #F1F5F9;
      color: #475569;
      font-size: 11.5px;
      font-weight: 500;
    }

    .ci-crv-empty p {
      margin: 0;
      font-size: 13.5px;
      color: #4B5568;
      line-height: 1.55;
    }

    /* ABCD */
    .ci-crv-abcd-lead-box {
      background: #F4F6FC;
      border: 1px solid #DDE3EF;
      border-left: 3px solid #5465FF;
      border-radius: 16px;
      padding: 20px 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
    }

    .ci-crv-abcd-copy {
      flex: 1;
      min-width: 240px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .ci-crv-abcd-text {
      margin: 0;
      font-size: 14.5px;
      color: #071A52;
      line-height: 1.55;
    }

    .ci-crv-score-pill {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 14px;
      padding: 12px 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }

    .ci-crv-score-label {
      font-size: 11px;
      color: #64748B;
    }

    .ci-crv-score-val {
      font-size: 22px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-dims-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }

    .ci-crv-dim-card {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 14px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .ci-crv-dim-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .ci-crv-dim-name {
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-dim-score {
      font-size: 13px;
      font-weight: 500;
      color: #5465FF;
    }

    .ci-crv-dim-card p {
      margin: 0;
      font-size: 12.5px;
      color: #4B5568;
      line-height: 1.45;
    }

    .ci-crv-sw-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .ci-crv-sw-col {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 14px;
      padding: 18px 20px;
    }

    .ci-crv-sw-col--pos {
      border-top: 3px solid #15803D;
    }

    .ci-crv-sw-col--opp {
      border-top: 3px solid #5B3DF5;
    }

    .ci-crv-sw-col h3 {
      margin: 0 0 10px;
      font-size: 14px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-sw-col ul {
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13px;
      color: #4B5568;
      line-height: 1.5;
    }

    /* Testing Framework */
    .ci-crv-tf-card {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 18px;
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .ci-crv-tf-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .ci-crv-tf-status,
    .ci-crv-tf-mockup {
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11.5px;
      font-weight: 500;
    }

    .ci-crv-tf-status {
      background: #EEF0FF;
      color: #5465FF;
    }

    .ci-crv-tf-mockup {
      background: #F4F6FC;
      color: #475569;
    }

    .ci-crv-tf-hyp {
      margin: 0;
      font-size: 14.5px;
      color: #071A52;
      line-height: 1.55;
    }

    .ci-crv-tf-kpis {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .ci-crv-kpi-chip {
      padding: 4px 11px;
      border-radius: 9999px;
      background: #F7F8FC;
      border: 1px solid #DDE3EF;
      font-size: 12px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-crv-tf-stages {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      padding-top: 8px;
      border-top: 1px solid #EEF2F8;
    }

    .ci-crv-tf-stage {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      background: #F7F8FC;
      border-radius: 10px;
    }

    .ci-crv-tf-num {
      font-size: 11.5px;
      font-weight: 500;
      color: #5465FF;
    }

    .ci-crv-tf-name {
      font-size: 12.5px;
      font-weight: 500;
      color: #071A52;
    }

    @media (max-width: 1024px) {
      .ci-crv-dims-grid,
      .ci-crv-tf-stages {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 639px) {
      .ci-crv-hero,
      .ci-crv-ter-card,
      .ci-crv-tf-card {
        padding: 18px 16px;
      }

      .ci-crv-title {
        font-size: 22px;
      }

      .ci-crv-trace-grid,
      .ci-crv-dims-grid,
      .ci-crv-sw-grid,
      .ci-crv-tf-stages {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class ClientReportViewComponent {
  @Input() vm: ClientReportViewModel | null = null;
  @Output() openTerritory = new EventEmitter<number>();
  @Output() exitPreview = new EventEmitter<void>();
}
