import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface DashboardDraftSummary {
  brandName: string;
  campaignName: string;
  countries: string;
}

@Component({
  selector: 'ci-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="ci-home" aria-labelledby="ci-home-title">
      <!-- ── A. HERO PRINCIPAL ─────────────────────────────────────────── -->
      <header class="ci-home-hero ci-page-header">
        <div class="ci-home-hero-copy ci-page-header-copy">
          <span class="ci-home-eyebrow ci-page-eyebrow">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
              <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            <span>ADVANCED TV · ENTORNO YOUTUBE</span>
          </span>

          <h1 id="ci-home-title" class="ci-home-title ci-page-title">
            Entiende tu creatividad. Amplifica su impacto.
          </h1>

          <p class="ci-home-subtitle ci-page-subtitle">
            Transforma tus vídeos en inteligencia creativa y territorial para identificar oportunidades de adaptación contextual.
          </p>

          <div class="ci-home-capabilities" aria-label="Capacidades de Creative Intelligence">
            <span class="ci-home-cap-chip">ABCD</span>
            <span class="ci-home-cap-dot" aria-hidden="true">·</span>
            <span class="ci-home-cap-chip">Geo Intelligence</span>
            <span class="ci-home-cap-dot" aria-hidden="true">·</span>
            <span class="ci-home-cap-chip">Creative Adaptation</span>
          </div>
        </div>

        <div class="ci-home-hero-actions">
          <button type="button" class="ci-btn-pill ci-btn-hub ci-home-cta" (click)="newAnalysis.emit()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 5v14"/><path d="M5 12h14"/>
            </svg>
            <span>Nuevo análisis</span>
          </button>
          <button type="button" class="ci-btn-pill ci-btn-ghost ci-home-demo-btn" (click)="openDemoReport.emit()">
            <span>Vista Demo Reporte</span>
          </button>
        </div>
      </header>

      <!-- ── B. TU ESPACIO DE TRABAJO ──────────────────────────────────── -->
      <section class="ci-home-section" aria-labelledby="ci-home-workspace-title">
        <div class="ci-home-section-head">
          <h2 id="ci-home-workspace-title" class="ci-home-section-title">Tu espacio de trabajo</h2>
        </div>

        <div class="ci-home-workspace-grid">
          <!-- Análisis recientes -->
          <div class="ci-home-panel">
            <div class="ci-home-panel-head">
              <div>
                <h3 class="ci-home-panel-title">Análisis recientes</h3>
                <p class="ci-home-panel-sub">Últimas corridas disponibles en tu entorno.</p>
              </div>
              <button
                type="button"
                class="ci-btn-pill ci-btn-ghost ci-home-btn-sm"
                (click)="refreshRuns.emit()"
                [disabled]="loadingRuns">
                {{ loadingRuns ? 'Actualizando...' : 'Actualizar' }}
              </button>
            </div>

            @if (loadingRuns) {
              <div class="ci-home-skeleton-list">
                <div class="ci-home-skeleton-row"></div>
                <div class="ci-home-skeleton-row"></div>
                <div class="ci-home-skeleton-row"></div>
              </div>
            } @else if (recentRuns.length > 0) {
              <ul class="ci-home-run-list">
                @for (run of recentRuns.slice(0, 5); track run) {
                  <li class="ci-home-run-item">
                    <div class="ci-home-run-info">
                      <span class="ci-home-run-icon" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polygon points="6 3 20 12 6 21 6 3"/>
                        </svg>
                      </span>
                      <span class="ci-home-run-name" [title]="run">{{ formatRunName(run) }}</span>
                    </div>
                    <button
                      type="button"
                      class="ci-btn-pill ci-btn-hub-outline ci-home-btn-sm"
                      (click)="openRun.emit(run)">
                      Abrir
                    </button>
                  </li>
                }
              </ul>
            } @else {
              <div class="ci-home-empty">
                <p>No hay análisis previos disponibles en este entorno. Inicia un nuevo análisis para generar tu primer reporte.</p>
              </div>
            }
          </div>

          <!-- Borradores -->
          <div class="ci-home-panel">
            <div class="ci-home-panel-head">
              <div>
                <h3 class="ci-home-panel-title">Borradores</h3>
                <p class="ci-home-panel-sub">Configuraciones guardadas localmente para retomar.</p>
              </div>
              @if (draft) {
                <span class="ci-home-draft-badge">En curso</span>
              }
            </div>

            @if (draft) {
              <div class="ci-home-draft-box">
                <div class="ci-home-draft-meta">
                  <span class="ci-home-draft-name">{{ draft.campaignName || 'Campaña sin título' }}</span>
                  <span class="ci-home-draft-sub">
                    {{ draft.brandName || 'Sin marca' }}
                    @if (draft.countries) {
                      <span> · {{ draft.countries }}</span>
                    }
                  </span>
                </div>
                <div class="ci-home-draft-actions">
                  <button type="button" class="ci-btn-pill ci-btn-ghost ci-home-btn-sm" (click)="discardDraft.emit()">
                    Descartar
                  </button>
                  <button type="button" class="ci-btn-pill ci-btn-hub-outline ci-home-btn-sm" (click)="resumeDraft.emit()">
                    Continuar
                  </button>
                </div>
              </div>
            } @else {
              <div class="ci-home-empty">
                <p>No tienes borradores guardados. Cuando inicies un análisis, tu progreso se guardará automáticamente aquí.</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- ── C. CÓMO FUNCIONA CREATIVE INTELLIGENCE ────────────────────── -->
      <section class="ci-home-section" aria-labelledby="ci-home-flow-title">
        <div class="ci-home-section-head">
          <h2 id="ci-home-flow-title" class="ci-home-section-title">Cómo funciona Creative Intelligence</h2>
          <p class="ci-home-section-sub">
            De la lectura audiovisual al contexto territorial y a propuestas de adaptación listas para evaluación.
          </p>
        </div>

        <div class="ci-home-flow">
          <div class="ci-home-flow-line" aria-hidden="true"></div>

          <div class="ci-home-flow-step">
            <div class="ci-home-flow-node">01</div>
            <span class="ci-home-flow-kicker">01 · ANALIZAR</span>
            <p class="ci-home-flow-desc">Evaluación audiovisual mediante metodología ABCD.</p>
          </div>

          <div class="ci-home-flow-step">
            <div class="ci-home-flow-node">02</div>
            <span class="ci-home-flow-kicker">02 · CONTEXTUALIZAR</span>
            <p class="ci-home-flow-desc">Inteligencia territorial mediante GeoKeys y Geo Intelligence.</p>
          </div>

          <div class="ci-home-flow-step">
            <div class="ci-home-flow-node">03</div>
            <span class="ci-home-flow-kicker">03 · IDENTIFICAR OPORTUNIDADES</span>
            <p class="ci-home-flow-desc">Conectar los hallazgos audiovisuales con las características y el contexto de cada territorio.</p>
          </div>

          <div class="ci-home-flow-step">
            <div class="ci-home-flow-node ci-home-flow-node--lime">04</div>
            <span class="ci-home-flow-kicker">04 · PROPONER ADAPTACIONES</span>
            <p class="ci-home-flow-desc">Explorar propuestas creativas contextualizadas y formatos potenciales, sujetos a evaluación y aprobación.</p>
          </div>
        </div>
      </section>

      <!-- ── D. ACCESO SECUNDARIO A KNOWLEDGE ──────────────────────────── -->
      <aside class="ci-home-knowledge-strip" aria-labelledby="ci-home-know-title">
        <div class="ci-home-know-copy">
          <h2 id="ci-home-know-title" class="ci-home-know-title">¿Quieres conocer la metodología?</h2>
          <p class="ci-home-know-desc">
            Consulta el marco analítico, la inteligencia territorial y la biblioteca de formatos de Creative Intelligence.
          </p>
        </div>
        <button
          type="button"
          class="ci-btn-pill ci-btn-ghost ci-home-know-btn"
          (click)="openKnowledge.emit('landing')">
          <span>Explorar Knowledge</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
          </svg>
        </button>
      </aside>
    </section>
  `,
  styles: [`
    .ci-home {
      width: 100%;
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px 0 56px;
      display: flex;
      flex-direction: column;
      gap: 40px;
      font-family: var(--wpp-font-family, 'Inter', sans-serif);
      color: #071A52;
      box-sizing: border-box;
    }

    /* ── A. Hero principal ── */
    .ci-home-hero {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 28px;
      flex-wrap: wrap;
      padding: 4px 0 8px;
    }

    .ci-home-hero-copy {
      flex: 1;
      min-width: 280px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ci-home-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 11.5px;
      font-weight: 500;
      letter-spacing: 0.08em;
      color: #5465FF;
    }

    .ci-home-title {
      margin: 0;
      font-size: clamp(1.75rem, 1.5rem + 0.9vw, 2.25rem);
      line-height: 1.15;
      font-weight: 500;
      letter-spacing: -0.02em;
      color: #071A52;
    }

    .ci-home-subtitle {
      margin: 0;
      max-width: 640px;
      font-size: 15px;
      font-weight: 400;
      line-height: 1.55;
      color: #4B5568;
    }

    .ci-home-capabilities {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    .ci-home-cap-chip {
      font-size: 12px;
      font-weight: 500;
      color: #071A52;
      opacity: 0.78;
    }

    .ci-home-cap-dot {
      color: #AEF366;
      font-weight: 500;
    }

    .ci-home-hero-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .ci-home-cta {
      padding: 11px 22px;
      font-size: 13.5px;
      font-weight: 500;
    }

    .ci-home-demo-btn {
      background: rgba(255, 255, 255, 0.8);
      padding: 10px 18px;
      font-size: 13px;
      font-weight: 500;
    }

    /* ── Secciones comunes ── */
    .ci-home-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ci-home-section-head {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-home-section-title {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      color: #071A52;
      letter-spacing: -0.01em;
    }

    .ci-home-section-sub {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      color: #64748B;
      line-height: 1.5;
    }

    /* ── B. Tu espacio de trabajo ── */
    .ci-home-workspace-grid {
      display: grid;
      grid-template-columns: 1.25fr 1fr;
      gap: 20px;
      align-items: stretch;
    }

    .ci-home-panel {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 18px;
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-sizing: border-box;
    }

    .ci-home-panel-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .ci-home-panel-title {
      margin: 0 0 2px;
      font-size: 15px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-home-panel-sub {
      margin: 0;
      font-size: 12.5px;
      font-weight: 400;
      color: #64748B;
    }

    .ci-home-btn-sm {
      padding: 6px 13px;
      font-size: 12.5px;
      font-weight: 500;
    }

    .ci-home-run-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
    }

    .ci-home-run-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-top: 1px solid #EEF2F8;
    }

    .ci-home-run-item:first-child {
      border-top: none;
      padding-top: 2px;
    }

    .ci-home-run-info {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }

    .ci-home-run-icon {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: #F4F6FC;
      color: #071A52;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .ci-home-run-name {
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ci-home-skeleton-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ci-home-skeleton-row {
      height: 38px;
      border-radius: 10px;
      background: #F1F5F9;
    }

    .ci-home-draft-badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 9999px;
      background: rgba(174, 243, 102, 0.35);
      color: #071A52;
      font-size: 11.5px;
      font-weight: 500;
      flex-shrink: 0;
    }

    .ci-home-draft-box {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 14px 16px;
      border-radius: 12px;
      background: #F8FAFC;
      border: 1px solid #E7ECF4;
    }

    .ci-home-draft-meta {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .ci-home-draft-name {
      font-size: 14px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-home-draft-sub {
      font-size: 12.5px;
      font-weight: 400;
      color: #64748B;
    }

    .ci-home-draft-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ci-home-empty {
      padding: 14px 16px;
      border-radius: 12px;
      background: #F8FAFC;
      border: 1px dashed #DDE3EF;
    }

    .ci-home-empty p {
      margin: 0;
      font-size: 13px;
      font-weight: 400;
      color: #64748B;
      line-height: 1.5;
    }

    /* ── C. Cómo funciona Creative Intelligence (flujo conectado) ── */
    .ci-home-flow {
      position: relative;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 24px;
      padding: 24px;
      background: rgba(255, 255, 255, 0.86);
      border: 1px solid #DDE3EF;
      border-radius: 20px;
      box-sizing: border-box;
    }

    .ci-home-flow-line {
      position: absolute;
      top: 41px;
      left: 42px;
      right: 42px;
      height: 1px;
      background: #DDE3EF;
      z-index: 0;
    }

    .ci-home-flow-step {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }

    .ci-home-flow-node {
      width: 34px;
      height: 34px;
      border-radius: 9999px;
      background: #FFFFFF;
      border: 1px solid #CBD5E1;
      color: #5465FF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      margin-bottom: 4px;
    }

    .ci-home-flow-node--lime {
      background: #AEF366;
      border-color: #AEF366;
      color: #071A52;
    }

    .ci-home-flow-kicker {
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.04em;
      color: #071A52;
    }

    .ci-home-flow-desc {
      margin: 0;
      font-size: 13px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.55;
    }

    /* ── D. Acceso secundario a Knowledge ── */
    .ci-home-knowledge-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
      padding: 20px 24px;
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-left: 3px solid #AEF366;
      border-radius: 16px;
      box-sizing: border-box;
    }

    .ci-home-know-copy {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 240px;
      flex: 1;
    }

    .ci-home-know-title {
      margin: 0;
      font-size: 15.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-home-know-desc {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.5;
    }

    .ci-home-know-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 18px;
      font-size: 13px;
      font-weight: 500;
      color: #071A52;
      flex-shrink: 0;
    }

    /* ── Responsive ── */
    @media (max-width: 1024px) {
      .ci-home-workspace-grid {
        grid-template-columns: 1fr;
      }

      .ci-home-flow {
        grid-template-columns: 1fr;
        gap: 20px;
        padding: 20px;
      }

      .ci-home-flow-line {
        display: none;
      }

      .ci-home-flow-step {
        padding-left: 14px;
        border-left: 2px solid #E7ECF4;
      }
    }

    @media (max-width: 639px) {
      .ci-home {
        padding: 16px 0 40px;
        gap: 28px;
      }

      .ci-home-title {
        font-size: 24px;
      }

      .ci-home-hero-actions {
        width: 100%;
      }

      .ci-home-panel,
      .ci-home-knowledge-strip {
        padding: 16px;
      }
    }
  `],
})
export class DashboardComponent {
  @Input() draft: DashboardDraftSummary | null = null;
  @Input() recentRuns: string[] = [];
  @Input() loadingRuns = false;

  @Output() newAnalysis = new EventEmitter<void>();
  @Output() openDemoReport = new EventEmitter<void>();
  @Output() resumeDraft = new EventEmitter<void>();
  @Output() discardDraft = new EventEmitter<void>();
  @Output() openRun = new EventEmitter<string>();
  @Output() refreshRuns = new EventEmitter<void>();
  @Output() openGuide = new EventEmitter<void>();
  @Output() openKnowledge = new EventEmitter<'landing' | 'abcd' | 'geokeys' | 'formats'>();

  formatRunName(run: string): string {
    return run.split('--')[0] || run;
  }
}
