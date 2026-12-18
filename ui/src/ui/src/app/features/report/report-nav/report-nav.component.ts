import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReportStage } from '../editorial-config.model';

interface ReportAnchorItem {
  id: string;
  num: string;
  label: string;
}

@Component({
  selector: 'ci-report-nav',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ci-rn-wrap">
      <!-- Barra de 3 capas (solo vista interna WPP) -->
      @if (!isSharedClientView) {
        <div class="ci-rn-stage-bar" role="region" aria-label="Etapas del reporte">
          <div class="ci-rn-stages">
            <button
              type="button"
              class="ci-rn-stage-item"
              [class.active]="stage === 'explore'"
              [class.done]="stage === 'prepare'"
              (click)="stageChange.emit('explore')">
              <span class="ci-rn-stage-num">01</span>
              <span>Explorar resultados</span>
            </button>
            <span class="ci-rn-stage-sep" aria-hidden="true">→</span>
            <button
              type="button"
              class="ci-rn-stage-item"
              [class.active]="stage === 'prepare'"
              (click)="stageChange.emit('prepare')">
              <span class="ci-rn-stage-num">02</span>
              <span>Preparar reporte</span>
            </button>
            <span class="ci-rn-stage-sep" aria-hidden="true">→</span>
            <button
              type="button"
              class="ci-rn-stage-item ci-rn-stage-item--publish"
              [disabled]="!hasReportData"
              (click)="share.emit()">
              <span class="ci-rn-stage-num">03</span>
              <span>Publicar reporte</span>
            </button>
          </div>

          <div class="ci-rn-stage-cta">
            @if (stage === 'explore') {
              <button
                type="button"
                class="ci-btn-pill ci-btn-hub ci-rn-btn"
                [disabled]="!hasReportData"
                (click)="stageChange.emit('prepare')">
                Preparar reporte para cliente
              </button>
            } @else {
              <button
                type="button"
                class="ci-btn-pill ci-btn-ghost ci-rn-btn"
                (click)="stageChange.emit('explore')">
                Volver a explorar
              </button>
              <button
                type="button"
                class="ci-btn-pill ci-btn-hub ci-rn-btn"
                [disabled]="!hasReportData"
                (click)="share.emit()">
                Publicar reporte
              </button>
            }
          </div>
        </div>
      }

      <nav class="ci-rn-bar" aria-label="Navegación interna del reporte">
        <div class="ci-rn-links">
          @for (item of anchors; track item.id) {
            <button
              type="button"
              class="ci-rn-link"
              [class.active]="activeAnchor === item.id"
              (click)="scrollTo(item.id)">
              <span class="ci-rn-num">{{ item.num }}</span>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>

        <div class="ci-rn-actions">
          <button
            type="button"
            class="ci-btn-pill ci-btn-ghost ci-rn-btn"
            [disabled]="!hasReportData"
            (click)="download.emit()">
            Descargar
          </button>
        </div>
      </nav>
    </div>
  `,
  styles: [`
    .ci-rn-wrap {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 18px;
      font-family: var(--wpp-font-family);
    }

    .ci-rn-stage-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 16px;
      padding: 10px 16px;
    }

    .ci-rn-stages {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .ci-rn-stage-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 9999px;
      border: 1px solid transparent;
      background: transparent;
      color: #64748B;
      font-family: var(--wpp-font-family);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
    }

    .ci-rn-stage-item:hover:not(:disabled) {
      background: #F4F5F7;
      color: #071A52;
    }

    .ci-rn-stage-item.active {
      background: #EEF0FF;
      color: #5465FF;
      border-color: #D5DBFF;
    }

    .ci-rn-stage-item.done {
      color: #071A52;
    }

    .ci-rn-stage-num {
      font-size: 11.5px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      opacity: 0.8;
    }

    .ci-rn-stage-sep {
      color: #CBD5E1;
      font-size: 12px;
      user-select: none;
    }

    .ci-rn-stage-cta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ci-rn-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      background: #FFFFFF;
      border: 1px solid var(--ci-border-subtle, #E7EAEE);
      border-radius: 16px;
      padding: 8px 14px;
      font-family: var(--wpp-font-family);
    }

    .ci-rn-links {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
    }

    .ci-rn-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 9999px;
      border: none;
      background: transparent;
      color: var(--ci-text-body, #4B5568);
      font-family: var(--wpp-font-family);
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .ci-rn-link:hover {
      background: var(--wpp-color-grey-200, #F4F5F7);
      color: var(--ci-navy-500, #000050);
    }

    .ci-rn-link.active {
      background: var(--ci-primary-100, #EEF0FF);
      color: var(--ci-primary-500, #5465FF);
      font-weight: 600;
    }

    .ci-rn-num {
      font-family: var(--ci-font-mono);
      font-size: 11px;
      font-weight: 500;
      color: var(--ci-primary-500, #5465FF);
    }

    .ci-rn-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ci-rn-btn {
      padding: 7px 14px;
      font-size: 12.5px;
    }

    @media (max-width: 639px) {
      .ci-rn-bar {
        padding: 10px 12px;
      }

      .ci-rn-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }
  `],
})
export class ReportNavComponent {
  @Input() isEditMode = false;
  @Input() isSharedClientView = false;
  @Input() hasReportData = false;
  @Input() stage: ReportStage = 'explore';

  @Output() stageChange = new EventEmitter<ReportStage>();
  @Output() toggleEdit = new EventEmitter<void>();
  @Output() download = new EventEmitter<void>();
  @Output() share = new EventEmitter<void>();

  activeAnchor = 'report-hero-top';

  readonly anchors: ReportAnchorItem[] = [
    { id: 'report-hero-top', num: '00', label: 'Portada' },
    { id: 'report-territorial-context', num: '01', label: 'Inteligencia territorial' },
    { id: 'report-creative-overview', num: '02', label: 'Diagnóstico creativo' },
    { id: 'report-testing-framework', num: '03', label: 'Plan de validación' },
  ];

  scrollTo(id: string): void {
    this.activeAnchor = id;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
