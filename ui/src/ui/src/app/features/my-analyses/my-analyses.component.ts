import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardDraftSummary } from '../dashboard/dashboard.component';

interface ParsedRunItem {
  rawFolder: string;
  videoName: string;
  dateLabel: string | null;
  shortId: string | null;
}

@Component({
  selector: 'ci-my-analyses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="ci-ma-wrap" aria-labelledby="ci-ma-title">
      <!-- Header común de página -->
      <header class="ci-ma-header ci-page-header">
        <div class="ci-page-header-copy">
          <span class="ci-page-eyebrow">HISTORIAL DE CORRIDAS</span>
          <div class="ci-ma-title-row">
            <h1 id="ci-ma-title" class="ci-page-title">Mis análisis</h1>
            @if (!loadingRuns && !errorMessage) {
              <span class="ci-ma-count-pill">{{ filteredRuns.length }} {{ filteredRuns.length === 1 ? 'corrida' : 'corridas' }}</span>
            }
          </div>
          <p class="ci-page-subtitle">
            Consulta tus corridas procesadas en el repositorio y reutiliza vídeos ya analizados en nuevos proyectos.
          </p>
        </div>

        <div class="ci-ma-header-actions">
          <button
            type="button"
            class="ci-btn-pill ci-btn-ghost"
            (click)="refreshRuns.emit()"
            [disabled]="loadingRuns">
            {{ loadingRuns ? 'Actualizando...' : 'Actualizar' }}
          </button>
          <button type="button" class="ci-btn-pill ci-btn-hub" (click)="newAnalysis.emit()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
            </svg>
            <span>Nuevo análisis</span>
          </button>
        </div>
      </header>

      <!-- Borrador local en curso (solo si existe en localStorage) -->
      @if (draft) {
        <div class="ci-ma-draft-banner">
          <div class="ci-ma-draft-left">
            <span class="ci-icon-box" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
              </svg>
            </span>
            <div>
              <div class="ci-ma-draft-head">
                <span class="ci-card-title">Borrador en curso</span>
                <span class="ci-ma-pill-amber">Local</span>
              </div>
              <p class="ci-meta ci-ma-draft-meta">
                {{ draft.brandName || 'Sin marca' }} · {{ draft.campaignName || 'Sin campaña' }}
                @if (draft.countries) {
                  <span> · {{ draft.countries }}</span>
                }
              </p>
            </div>
          </div>

          <div class="ci-ma-draft-actions">
            <button type="button" class="ci-btn-pill ci-btn-ghost ci-btn-sm" (click)="discardDraft.emit()">
              Descartar
            </button>
            <button type="button" class="ci-btn-pill ci-btn-hub-outline ci-btn-sm" (click)="resumeDraft.emit()">
              Continuar borrador
            </button>
          </div>
        </div>
      }

      <!-- Barra de búsqueda real sobre nombres de corridas/vídeos -->
      <div class="ci-ma-toolbar">
        <div class="ci-ma-search-box">
          <svg class="ci-ma-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="search"
            class="ci-ma-search-input"
            [(ngModel)]="searchQuery"
            placeholder="Buscar por nombre de vídeo o identificador de corrida..."
            aria-label="Buscar análisis" />
        </div>
      </div>

      <!-- Estado de Error -->
      @if (errorMessage) {
        <div class="ci-ma-error-banner" role="alert">
          <div>
            <strong class="ci-ma-error-title">No se pudo cargar el historial de análisis</strong>
            <p class="ci-ma-error-desc">{{ errorMessage }}</p>
          </div>
          <button type="button" class="ci-btn-pill ci-btn-ghost ci-btn-sm" (click)="refreshRuns.emit()">
            Reintentar
          </button>
        </div>
      }

      <!-- Estado de Carga -->
      @if (loadingRuns) {
        <div class="ci-ma-list">
          <div class="ci-ma-skeleton"></div>
          <div class="ci-ma-skeleton"></div>
          <div class="ci-ma-skeleton"></div>
        </div>
      } @else if (!errorMessage && filteredRuns.length === 0) {
        <!-- Estado Vacío -->
        <div class="ci-ma-empty">
          <span class="ci-icon-box" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
          </span>
          @if (searchQuery.trim()) {
            <h2 class="ci-card-title">Sin coincidencias para «{{ searchQuery }}»</h2>
            <p class="ci-meta">Prueba con otro término de búsqueda o limpia el filtro.</p>
            <button type="button" class="ci-btn-pill ci-btn-ghost ci-btn-sm" (click)="searchQuery = ''">
              Limpiar búsqueda
            </button>
          } @else {
            <h2 class="ci-card-title">Aún no hay análisis disponibles</h2>
            <p class="ci-meta">Inicia un nuevo análisis para procesar tu primera pieza audiovisual y consultar aquí su historial.</p>
            <button type="button" class="ci-btn-pill ci-btn-hub ci-btn-sm" (click)="newAnalysis.emit()">
              Nuevo análisis
            </button>
          }
        </div>
      } @else if (!errorMessage) {
        <!-- Listado de corridas reales -->
        <div class="ci-ma-list" role="list">
          @for (item of filteredRuns; track item.rawFolder) {
            <article class="ci-ma-card" role="listitem">
              <div class="ci-ma-card-left">
                <span class="ci-icon-box" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="6 3 20 12 6 21 6 3"/>
                  </svg>
                </span>
                <div class="ci-ma-card-meta">
                  <div class="ci-ma-card-title-row">
                    <h2 class="ci-card-title ci-ma-video-name" [title]="item.rawFolder">{{ item.videoName }}</h2>
                    <span class="ci-ma-status-pill">Disponible</span>
                  </div>
                  <div class="ci-ma-sub-row">
                    @if (item.dateLabel) {
                      <span class="ci-meta">{{ item.dateLabel }}</span>
                      <span class="ci-ma-dot" aria-hidden="true">·</span>
                    }
                    <span class="ci-meta ci-ma-mono" [title]="item.rawFolder">ID: {{ item.shortId || item.rawFolder }}</span>
                  </div>
                </div>
              </div>

              <div class="ci-ma-card-actions">
                <button
                  type="button"
                  class="ci-btn-pill ci-btn-hub-outline ci-btn-sm"
                  (click)="reuseVideo.emit(item.rawFolder)">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
                  </svg>
                  <span>Reutilizar vídeo</span>
                </button>
                <button
                  type="button"
                  class="ci-btn-pill ci-btn-ghost ci-btn-sm"
                  (click)="openRun.emit(item.rawFolder)">
                  Abrir corrida
                </button>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .ci-ma-wrap {
      max-width: 1280px;
      margin: 0 auto;
      padding: 32px 32px 48px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      font-family: var(--wpp-font-family);
      box-sizing: border-box;
    }

    .ci-ma-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .ci-ma-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 4px;
    }

    .ci-ma-count-pill {
      font-size: 12px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 9999px;
      background: var(--ci-primary-100, #EEF0FF);
      color: var(--ci-primary-500, #5465FF);
    }

    .ci-ma-header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .ci-ma-draft-banner {
      background: #FFFFFF;
      border: 1px solid var(--ci-warning-border, #FDE68A);
      border-radius: 16px;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }

    .ci-ma-draft-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .ci-ma-draft-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ci-ma-pill-amber {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 9px;
      border-radius: 9999px;
      background: var(--ci-warning-bg, #FFFBEB);
      color: var(--ci-warning-text, #B45309);
      border: 1px solid var(--ci-warning-border, #FDE68A);
    }

    .ci-ma-draft-meta {
      margin: 3px 0 0;
    }

    .ci-ma-draft-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ci-ma-toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .ci-ma-search-box {
      position: relative;
      flex: 1;
      max-width: 480px;
    }

    .ci-ma-search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--ci-text-secondary, #697077);
      pointer-events: none;
    }

    .ci-ma-search-input {
      width: 100%;
      height: 40px;
      padding: 0 14px 0 40px;
      border-radius: 9999px;
      border: 1px solid var(--ci-border-card, #E5E8F0);
      background: #FFFFFF;
      font-family: var(--wpp-font-family);
      font-size: 13.5px;
      color: var(--ci-navy-500, #000050);
      outline: none;
      box-sizing: border-box;
    }

    .ci-ma-search-input:focus {
      border-color: var(--ci-primary-500, #5465FF);
      box-shadow: 0 0 0 3px var(--ci-primary-100, #EEF0FF);
    }

    .ci-ma-error-banner {
      background: var(--ci-danger-bg, #FEF2F2);
      border: 1px solid var(--ci-danger-border, #FECACA);
      border-radius: 14px;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }

    .ci-ma-error-title {
      display: block;
      font-size: 14px;
      color: var(--ci-danger-text, #B91C1C);
      margin-bottom: 2px;
    }

    .ci-ma-error-desc {
      margin: 0;
      font-size: 13px;
      color: var(--ci-danger-text, #B91C1C);
    }

    .ci-ma-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ci-ma-skeleton {
      height: 76px;
      border-radius: 16px;
      background: linear-gradient(90deg, #F4F5F7 25%, #E7EAEE 50%, #F4F5F7 75%);
      background-size: 200% 100%;
    }

    .ci-ma-empty {
      background: #FFFFFF;
      border: 1px dashed var(--ci-border-card, #E5E8F0);
      border-radius: 16px;
      padding: 40px 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 10px;
    }

    .ci-ma-card {
      background: #FFFFFF;
      border: 1px solid var(--ci-border-card, #DDE3EF);
      border-radius: 20px;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .ci-ma-card-left {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;
      flex: 1;
    }

    .ci-ma-card-meta {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-ma-card-title-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .ci-ma-video-name {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 420px;
    }

    .ci-ma-status-pill {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 10px;
      border-radius: 9999px;
      background: var(--ci-success-bg, #ECFDF3);
      color: var(--ci-success-text, #166534);
      border: 1px solid var(--ci-success-border, #BBF7D0);
    }

    .ci-ma-sub-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .ci-ma-dot {
      color: var(--ci-text-secondary, #697077);
    }

    .ci-ma-mono {
      font-family: var(--ci-font-mono);
    }

    .ci-ma-card-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .ci-btn-sm {
      padding: 8px 14px;
      font-size: 12.5px;
    }

    @media (max-width: 639px) {
      .ci-ma-wrap {
        padding: 16px 14px 36px;
      }

      .ci-ma-card {
        padding: 14px 16px;
      }

      .ci-ma-video-name {
        max-width: 220px;
      }

      .ci-ma-card-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }
  `],
})
export class MyAnalysesComponent {
  @Input() runs: string[] = [];
  @Input() loadingRuns = false;
  @Input() errorMessage = '';
  @Input() draft: DashboardDraftSummary | null = null;

  @Output() newAnalysis = new EventEmitter<void>();
  @Output() refreshRuns = new EventEmitter<void>();
  @Output() reuseVideo = new EventEmitter<string>();
  @Output() openRun = new EventEmitter<string>();
  @Output() resumeDraft = new EventEmitter<void>();
  @Output() discardDraft = new EventEmitter<void>();

  searchQuery = '';

  get parsedRuns(): ParsedRunItem[] {
    return (this.runs || []).map((rawFolder) => {
      const parts = rawFolder.split('--');
      const videoName = parts[0] || rawFolder;
      let dateLabel: string | null = null;
      if (parts[1] && /^\d{10,13}$/.test(parts[1])) {
        const ms = parts[1].length === 10 ? Number(parts[1]) * 1000 : Number(parts[1]);
        const dt = new Date(ms);
        if (!isNaN(dt.getTime())) {
          dateLabel = dt.toLocaleDateString('es-MX', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });
        }
      }
      const shortId = parts[2] || null;
      return { rawFolder, videoName, dateLabel, shortId };
    });
  }

  get filteredRuns(): ParsedRunItem[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.parsedRuns;
    return this.parsedRuns.filter(
      (item) =>
        item.videoName.toLowerCase().includes(q) ||
        item.rawFolder.toLowerCase().includes(q)
    );
  }
}
