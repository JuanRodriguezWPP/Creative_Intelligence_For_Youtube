import { CommonModule } from '@angular/common';
import { Component, HostListener, Input } from '@angular/core';

@Component({
  selector: 'ci-report-hero',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header id="report-hero-top" class="ci-rh-stage">
      <!-- Capa 2: Video completo alineado a la derecha (sin recorte, sin blur, proporción original) -->
      @if (renderedFrameUrl && !frameLoadError) {
        <img
          [src]="renderedFrameUrl"
          [alt]="'Frame de portada de ' + (campaignName || brandName || 'campaña')"
          class="ci-rh-bg-img"
          (load)="onFrameLoad($event)"
          (error)="frameLoadError = true" />
      }
      <!-- Capa 3: Degradado horizontal de integración navy → transparente -->
      <div class="ci-rh-scrim" aria-hidden="true"></div>

      <div class="ci-rh-inner">
        <!-- Encabezado superior: identidad HUB (Creative Intelligence + Advanced TV + YouTube) + Ver video -->
        <div class="ci-rh-topbar">
          <div class="ci-rh-topbar-left">
            <span class="ci-rh-brand-pill">
              <img
                src="assets/logos/CreativeIntelligence_Logo.svg"
                alt="Creative Intelligence"
                class="ci-rh-ci-logo" />
            </span>

            <span class="ci-rh-product">Advanced TV</span>

            <span class="ci-rh-env-badge" title="Entorno activo: YouTube">
              <svg class="ci-rh-yt-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
                <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
              <span class="ci-rh-env-label">YouTube</span>
            </span>
          </div>

          <div class="ci-rh-topbar-right">
            @if (videoPath) {
              <button
                type="button"
                class="ci-rh-video-btn"
                (click)="openVideoModal()">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="6 4 20 12 6 20 6 4"/>
                </svg>
                <span>Ver video</span>
              </button>
            }
          </div>
        </div>

        <!-- Información principal: Campaña protagonista + mensaje de valor -->
        <div class="ci-rh-main-copy">
          <h1 class="ci-rh-title" [attr.data-edit-id]="'hero-title'">
            {{ displayCampaignTitle }}
          </h1>
          @if (displayCommercialCopy) {
            <p class="ci-rh-commercial" [attr.data-edit-id]="'hero-desc'">
              {{ displayCommercialCopy }}
            </p>
          }
        </div>

        <!-- 5 tarjetas en una sola fila (desktop): 1 verde lima + 4 blancas con iconos Lucide equivalentes -->
        @if (hasAnyFloatingCard) {
          <div class="ci-rh-cards">
            @if (opportunitiesCount > 0) {
              <div class="ci-rh-card ci-rh-card--lime">
                <div class="ci-rh-card-visual">
                  <span class="ci-rh-card-num">{{ formattedVariationsCount }}</span>
                </div>
                <div class="ci-rh-card-body">
                  <span class="ci-rh-card-label ci-rh-card-label--navy">Adaptaciones creativas</span>
                  <span class="ci-rh-card-status">Identificadas para evaluación y aprobación</span>
                </div>
              </div>
            }

            @if (displayObjective) {
              <div class="ci-rh-card ci-rh-card--white">
                <div class="ci-rh-card-visual" aria-hidden="true">
                  <!-- Lucide: target -->
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#071A52" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <circle cx="12" cy="12" r="6"/>
                    <circle cx="12" cy="12" r="2"/>
                  </svg>
                </div>
                <div class="ci-rh-card-body">
                  <span class="ci-rh-card-label">Objetivo de campaña</span>
                  <span class="ci-rh-card-val">{{ displayObjective }}</span>
                </div>
              </div>
            }

            @if (audience) {
              <div class="ci-rh-card ci-rh-card--white">
                <div class="ci-rh-card-visual" aria-hidden="true">
                  <!-- Lucide: users -->
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#071A52" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <div class="ci-rh-card-body">
                  <span class="ci-rh-card-label">Audiencia</span>
                  <span class="ci-rh-card-val">{{ audience }}</span>
                </div>
              </div>
            }

            @if (displayDuration) {
              <div class="ci-rh-card ci-rh-card--white">
                <div class="ci-rh-card-visual" aria-hidden="true">
                  <!-- Lucide: monitor-play -->
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#071A52" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m10 7 5 3-5 3Z"/>
                    <rect width="20" height="14" x="2" y="3" rx="2"/>
                    <path d="M12 17v4"/>
                    <path d="M8 21h8"/>
                  </svg>
                </div>
                <div class="ci-rh-card-body">
                  <span class="ci-rh-card-label">Pieza analizada</span>
                  <span class="ci-rh-card-val">{{ displayDuration }}</span>
                </div>
              </div>
            }

            @if (displayBrandMarket) {
              <div class="ci-rh-card ci-rh-card--white">
                <div class="ci-rh-card-visual" aria-hidden="true">
                  <!-- Lucide: globe -->
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#071A52" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
                    <path d="M2 12h20"/>
                  </svg>
                </div>
                <div class="ci-rh-card-body">
                  <span class="ci-rh-card-label">Marca / Mercado</span>
                  <span class="ci-rh-card-val">{{ displayBrandMarket }}</span>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </header>

    <!-- Modal de reproducción del video original -->
    @if (videoModalOpen && videoPath) {
      <div
        class="ci-rh-modal-backdrop"
        (click)="closeVideoModal()"
        role="dialog"
        aria-modal="true"
        aria-label="Reproductor de video original">
        <div class="ci-rh-modal-box" (click)="$event.stopPropagation()">
          <div class="ci-rh-modal-head">
            <div class="ci-rh-modal-title">
              <span class="ci-rh-brand-pill">Pieza original</span>
              <span>{{ campaignName || brandName || 'Video máster' }}</span>
            </div>
            <button
              type="button"
              class="ci-rh-modal-close"
              (click)="closeVideoModal()"
              aria-label="Cerrar reproductor">
              ✕
            </button>
          </div>
          <div class="ci-rh-modal-video-wrap">
            <video [src]="videoPath" controls playsinline class="ci-rh-modal-video"></video>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .ci-rh-stage {
      --ci-rh-copy-width: 33%;
      position: relative;
      min-height: 560px;
      border-radius: 24px;
      overflow: hidden;
      background: #071A52;
      color: #FFFFFF;
      font-family: var(--wpp-font-family, 'Inter', sans-serif);
      display: flex;
      flex-direction: column;
      margin-bottom: 0;
      box-sizing: border-box;
    }

    .ci-rh-bg-img {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      height: 100%;
      width: auto;
      max-width: 100%;
      object-fit: contain;
      object-position: right center;
      z-index: 0;
      display: block;
    }

    .ci-rh-scrim {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: linear-gradient(
        90deg,
        #071A52 0%,
        #071A52 40%,
        rgba(7, 26, 82, 0) 55%
      );
    }

    .ci-rh-inner {
      position: relative;
      z-index: 2;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 32px;
      padding: 30px 34px 30px;
      box-sizing: border-box;
    }

    /* Encabezado superior */
    .ci-rh-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .ci-rh-topbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .ci-rh-brand-pill {
      display: inline-flex;
      align-items: center;
      padding: 5px 12px;
      border-radius: 9999px;
      background: #AEF366;
      color: #071A52;
      font-size: 11.5px;
      font-weight: 500;
      flex-shrink: 0;
    }

    .ci-rh-ci-logo {
      height: 13.5px;
      width: auto;
      display: block;
    }

    .ci-rh-product {
      font-size: 14px;
      font-weight: 500;
      color: #FFFFFF;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .ci-rh-env-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(255, 255, 255, 0.28);
      flex-shrink: 0;
    }

    .ci-rh-yt-icon {
      width: 15px;
      height: 15px;
      display: block;
    }

    .ci-rh-env-label {
      font-size: 12px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-rh-topbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .ci-rh-video-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 7px 16px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.35);
      background: rgba(7, 26, 82, 0.72);
      color: #FFFFFF;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
    }

    .ci-rh-video-btn:hover {
      background: #AEF366;
      border-color: #AEF366;
      color: #071A52;
    }

    /* Información principal limitada al tercio izquierdo (~33%) */
    .ci-rh-main-copy {
      width: 100%;
      max-width: var(--ci-rh-copy-width);
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: auto 0;
      padding: 12px 0;
    }

    .ci-rh-title {
      margin: 0;
      font-size: clamp(2rem, 1.55rem + 1.4vw, 2.75rem);
      font-weight: 500;
      line-height: 1.12;
      letter-spacing: -0.025em;
      color: #FFFFFF;
    }

    .ci-rh-commercial {
      margin: 0;
      font-size: 15px;
      font-weight: 400;
      line-height: 1.55;
      color: rgba(255, 255, 255, 0.9);
    }

    /* 5 tarjetas compactas en una sola fila en desktop */
    .ci-rh-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 10px;
      align-items: stretch;
    }

    .ci-rh-card {
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 6px;
      min-height: 86px;
      box-sizing: border-box;
    }

    .ci-rh-card--lime {
      background: #AEF366;
      color: #071A52;
      border: 1px solid #AEF366;
    }

    .ci-rh-card--white {
      background: #FFFFFF;
      color: #071A52;
      border: 1px solid #DDE3EF;
    }

    /* Slot visual compacto e idéntico para 03 y los 3 iconos Lucide */
    .ci-rh-card-visual {
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }

    .ci-rh-card-num {
      font-size: 24px;
      font-weight: 500;
      line-height: 1;
      color: #071A52;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
    }

    .ci-rh-card-body {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .ci-rh-card-label {
      font-size: 11px;
      font-weight: 400;
      color: #64748B;
      line-height: 1.25;
    }

    .ci-rh-card-label--navy {
      font-size: 13px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-rh-card-status {
      font-size: 10.5px;
      font-weight: 400;
      color: rgba(7, 26, 82, 0.78);
      line-height: 1.25;
    }

    .ci-rh-card-val {
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.25;
    }

    /* Modal de video */
    .ci-rh-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1260;
      background: rgba(5, 17, 56, 0.78);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      box-sizing: border-box;
    }

    .ci-rh-modal-box {
      width: 100%;
      max-width: 920px;
      background: #071A52;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 20px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .ci-rh-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 20px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 500;
    }

    .ci-rh-modal-title {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .ci-rh-modal-close {
      width: 32px;
      height: 32px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: transparent;
      color: #FFFFFF;
      cursor: pointer;
      display: grid;
      place-items: center;
    }

    .ci-rh-modal-video-wrap {
      background: #000000;
      aspect-ratio: 16 / 9;
      width: 100%;
    }

    .ci-rh-modal-video {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* Responsive tablet y móvil */
    @media (max-width: 1024px) {
      .ci-rh-stage {
        --ci-rh-copy-width: 50%;
      }

      .ci-rh-cards {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .ci-rh-card--lime {
        grid-column: 1 / -1;
      }
    }

    @media (max-width: 639px) {
      .ci-rh-stage {
        min-height: 0;
        border-radius: 18px;
      }

      .ci-rh-bg-img {
        top: 0;
        left: 0;
        right: 0;
        bottom: auto;
        width: 100%;
        height: 230px;
        object-fit: contain;
        object-position: center top;
        -webkit-mask-image: linear-gradient(180deg, #000000 0%, #000000 58%, transparent 100%);
        mask-image: linear-gradient(180deg, #000000 0%, #000000 58%, transparent 100%);
      }

      .ci-rh-scrim {
        background: linear-gradient(
          180deg,
          rgba(7, 26, 82, 0.45) 0%,
          rgba(7, 26, 82, 0.12) 22%,
          rgba(7, 26, 82, 0.88) 36%,
          #071A52 46%,
          #071A52 100%
        );
      }

      .ci-rh-inner {
        padding: 18px 16px 20px;
        gap: 18px;
      }

      .ci-rh-main-copy {
        max-width: 100%;
        padding: 140px 0 4px;
      }

      .ci-rh-cards {
        grid-template-columns: 1fr;
        gap: 10px;
      }

      .ci-rh-card--lime {
        grid-column: auto;
      }

      .ci-rh-card {
        min-height: 78px;
      }
    }
  `],
})
export class ReportHeroComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() description = '';
  @Input() territorialSummary = '';
  @Input() commercialCopy = '';
  @Input() brandName = '';
  @Input() campaignName = '';
  @Input() objective = '';
  @Input() market = '';
  @Input() audience = '';
  @Input() duration = '';
  @Input() territoriesCount = 0;
  @Input() opportunitiesCount = 0;
  @Input() videoPath = '';
  @Input() thumbnail = '';
  @Input() coverFrameUrl = '';
  @Input() coverFocalX = 50;
  @Input() coverFocalY = 40;

  videoModalOpen = false;
  frameLoadError = false;
  private trimmedFrameUrl = '';
  private trimmedSourceUrl = '';

  get effectiveFrameUrl(): string {
    return this.coverFrameUrl || this.thumbnail || '';
  }

  get renderedFrameUrl(): string {
    const src = this.effectiveFrameUrl;
    if (this.trimmedFrameUrl && this.trimmedSourceUrl === src) {
      return this.trimmedFrameUrl;
    }
    return src;
  }

  /**
   * Si el frame trae barras negras laterales (pillarbox) incrustadas en el archivo JPEG,
   * recorta únicamente las barras negras puras (sin recortar contenido del video) para que
   * la pieza real quede alineada limpiamente al borde derecho en su proporción original.
   */
  onFrameLoad(event: Event): void {
    const src = this.effectiveFrameUrl;
    if (!src || this.trimmedSourceUrl === src) return;

    const img = event.target as HTMLImageElement | null;
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    try {
      const sampleW = 160;
      const sampleH = Math.max(40, Math.round((img.naturalHeight / img.naturalWidth) * sampleW));
      const canvas = document.createElement('canvas');
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

      const isBlackColumn = (x: number): boolean => {
        let sum = 0;
        let count = 0;
        for (let y = Math.floor(sampleH * 0.1); y < Math.floor(sampleH * 0.9); y += 2) {
          const idx = (y * sampleW + x) * 4;
          const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          sum += lum;
          count++;
        }
        return count > 0 && sum / count < 12;
      };

      let leftBar = 0;
      while (leftBar < Math.floor(sampleW * 0.45) && isBlackColumn(leftBar)) {
        leftBar++;
      }

      let rightBar = 0;
      while (rightBar < Math.floor(sampleW * 0.45) && isBlackColumn(sampleW - 1 - rightBar)) {
        rightBar++;
      }

      this.trimmedSourceUrl = src;
      if (leftBar / sampleW > 0.03 || rightBar / sampleW > 0.03) {
        const cropLeft = Math.round((leftBar / sampleW) * img.naturalWidth);
        const cropRight = Math.round((rightBar / sampleW) * img.naturalWidth);
        const cropW = img.naturalWidth - cropLeft - cropRight;
        if (cropW > 64) {
          const out = document.createElement('canvas');
          out.width = cropW;
          out.height = img.naturalHeight;
          const outCtx = out.getContext('2d');
          if (outCtx) {
            outCtx.drawImage(img, cropLeft, 0, cropW, img.naturalHeight, 0, 0, cropW, img.naturalHeight);
            this.trimmedFrameUrl = out.toDataURL('image/jpeg', 0.92);
          }
        }
      }
    } catch {
      // Cross-origin sin CORS: mostrar frame original con object-fit: contain
      this.trimmedSourceUrl = src;
    }
  }

  get focalPosition(): string {
    const x = typeof this.coverFocalX === 'number' ? Math.max(0, Math.min(100, this.coverFocalX)) : 50;
    const y = typeof this.coverFocalY === 'number' ? Math.max(0, Math.min(100, this.coverFocalY)) : 40;
    return `${x}% ${y}%`;
  }

  private static readonly LEGACY_DEFAULT_DESC =
    'Analizamos tu contenido, entendemos el contexto de activación, identificamos oportunidades por territorio y las convertimos en adaptaciones creativas.';

  get displayCampaignTitle(): string {
    const rawTitle = (this.title || '').trim();
    if (rawTitle && rawTitle.toLowerCase() !== 'creative intelligence') {
      return rawTitle;
    }
    const camp = (this.campaignName || '').trim();
    if (camp) return camp;
    return (this.brandName || '').trim() || 'Reporte de Campaña';
  }

  get displayCommercialCopy(): string {
    const custom = (this.commercialCopy || '').trim();
    if (custom) return custom;

    const editedDesc = (this.description || '').trim();
    if (editedDesc && editedDesc !== ReportHeroComponent.LEGACY_DEFAULT_DESC) {
      return editedDesc;
    }

    const summary = (this.territorialSummary || '').trim();
    if (summary) {
      const firstParagraph = summary.split(/\n\s*\n/)[0]?.trim();
      if (firstParagraph) return firstParagraph;
    }

    return editedDesc;
  }

  get formattedVariationsCount(): string {
    return this.opportunitiesCount < 10
      ? `0${this.opportunitiesCount}`
      : `${this.opportunitiesCount}`;
  }

  get displayObjective(): string {
    const raw = (this.objective || '').trim();
    if (!raw) return '';
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  get displayDuration(): string {
    const raw = (this.duration || '').trim();
    if (!raw || raw.toLowerCase().includes('procesando')) return '';
    const match = raw.match(/^0?0:(\d{1,2})$/);
    if (match) {
      return `Video · ${parseInt(match[1], 10)} segundos`;
    }
    return `Video · ${raw}`;
  }

  get displayBrandMarket(): string {
    const brand = (this.brandName || '').trim();
    const mkt = (this.market || '').trim();
    if (brand && mkt) return `${brand} · ${mkt}`;
    return brand || mkt || '';
  }

  get hasAnyFloatingCard(): boolean {
    return (
      this.opportunitiesCount > 0 ||
      Boolean(this.displayObjective) ||
      Boolean(this.audience) ||
      Boolean(this.displayDuration) ||
      Boolean(this.displayBrandMarket)
    );
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.videoModalOpen) {
      this.closeVideoModal();
    }
  }

  openVideoModal(): void {
    if (!this.videoPath) return;
    this.videoModalOpen = true;
  }

  closeVideoModal(): void {
    this.videoModalOpen = false;
  }
}
