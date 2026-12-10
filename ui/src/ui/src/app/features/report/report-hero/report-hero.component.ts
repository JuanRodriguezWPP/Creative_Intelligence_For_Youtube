import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'ci-report-hero',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header id="report-hero-top" class="ci-rh-cover">
      <div class="ci-rh-grid">
        <!-- 55% · Narrativa Ejecutiva (sin Creative Score) -->
        <div class="ci-rh-left">
          <div class="ci-rh-top-badges">
            <span class="ci-rh-brand-pill">Creative Intelligence</span>
            <span class="ci-rh-product-pill">Advanced TV · Entorno YouTube</span>
          </div>

          @if (brandName || campaignName) {
            <div class="ci-rh-eyebrow" [attr.data-edit-id]="'hero-kicker'">
              {{ brandName }}@if (brandName && campaignName) { <span> · </span> }{{ campaignName }}
            </div>
          }

          <h1 class="ci-rh-title" [attr.data-edit-id]="'hero-title'">
            {{ title || campaignName || 'Análisis de Personalización Geográfica Contextual' }}
          </h1>

          @if (territorialSummary || subtitle || description) {
            <p class="ci-rh-summary" [attr.data-edit-id]="'hero-subtitle'">
              {{ territorialSummary || subtitle || description }}
            </p>
          }

          <div class="ci-rh-meta-pills">
            @if (market) {
              <span class="ci-rh-meta-pill">Mercado: <strong>{{ market }}</strong></span>
            }
            @if (objective) {
              <span class="ci-rh-meta-pill">Objetivo: <strong>{{ objective }}</strong></span>
            }
            @if (territoriesCount > 0) {
              <span class="ci-rh-meta-pill ci-rh-meta-pill--accent">
                <strong>{{ territoriesCount }}</strong> {{ territoriesCount === 1 ? 'territorio identificado' : 'territorios identificados' }}
              </span>
            }
          </div>
        </div>

        <!-- 45% · Pieza Audiovisual 16:9 -->
        <div class="ci-rh-right">
          <div class="ci-rh-video-frame">
            @if (videoPath) {
              <video [src]="videoPath" controls muted playsinline class="ci-rh-video-el"></video>
            } @else if (thumbnail) {
              <img [src]="thumbnail" alt="Vista previa del vídeo máster" class="ci-rh-video-el" />
            } @else {
              <div class="ci-rh-video-empty">Pieza audiovisual máster</div>
            }
          </div>
          @if (brandName) {
            <div class="ci-rh-client-plate">{{ brandName }}</div>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .ci-rh-cover {
      background: linear-gradient(135deg, #000038 0%, #000050 58%, #1A38D6 100%);
      border-radius: 24px;
      padding: 36px 40px 40px;
      color: #FFFFFF;
      font-family: var(--wpp-font-family);
      margin-bottom: 20px;
    }

    .ci-rh-grid {
      display: grid;
      grid-template-columns: 55% 1fr;
      gap: 32px;
      align-items: center;
    }

    .ci-rh-left {
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }

    .ci-rh-top-badges {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ci-rh-brand-pill {
      background: var(--ci-lime-500, #AEF366);
      color: var(--ci-navy-500, #000050);
      font-size: 11.5px;
      font-weight: 500;
      padding: 4px 12px;
      border-radius: 9999px;
    }

    .ci-rh-product-pill {
      background: rgba(255, 255, 255, 0.12);
      color: rgba(255, 255, 255, 0.92);
      font-size: 11.5px;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 9999px;
    }

    .ci-rh-eyebrow {
      font-size: 13px;
      font-weight: 600;
      color: var(--ci-lime-500, #AEF366);
      letter-spacing: 0.01em;
    }

    .ci-rh-title {
      margin: 0;
      font-size: clamp(1.5rem, 1.25rem + 1vw, 2.2rem);
      line-height: 1.18;
      font-weight: 500;
      letter-spacing: -0.02em;
      color: #FFFFFF;
    }

    .ci-rh-summary {
      margin: 0;
      font-size: 14.5px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.86);
      max-width: 620px;
    }

    .ci-rh-meta-pills {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 6px;
    }

    .ci-rh-meta-pill {
      font-size: 12px;
      padding: 5px 12px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: rgba(255, 255, 255, 0.92);
    }

    .ci-rh-meta-pill--accent {
      background: rgba(174, 243, 102, 0.16);
      border-color: rgba(174, 243, 102, 0.45);
      color: var(--ci-lime-500, #AEF366);
    }

    .ci-rh-right {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 0;
    }

    .ci-rh-video-frame {
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 16px;
      overflow: hidden;
      background: var(--ci-surface-video-frame, #10131C);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 20px 44px -12px rgba(0, 0, 40, 0.45);
    }

    .ci-rh-video-el {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .ci-rh-video-empty {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.55);
      font-size: 13px;
    }

    .ci-rh-client-plate {
      margin-top: -16px;
      z-index: 2;
      background: #FFFFFF;
      color: var(--ci-navy-500, #000050);
      font-size: 13px;
      font-weight: 500;
      padding: 6px 18px;
      border-radius: 9999px;
      box-shadow: 0 8px 20px rgba(0, 0, 80, 0.22);
    }

    @media (max-width: 960px) {
      .ci-rh-grid {
        grid-template-columns: 1fr;
        gap: 24px;
      }
    }

    @media (max-width: 639px) {
      .ci-rh-cover {
        padding: 22px 18px 26px;
      }
    }
  `],
})
export class ReportHeroComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() description = '';
  @Input() territorialSummary = '';
  @Input() brandName = '';
  @Input() campaignName = '';
  @Input() objective = '';
  @Input() market = '';
  @Input() territoriesCount = 0;
  @Input() videoPath = '';
  @Input() thumbnail = '';
}
