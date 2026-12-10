import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { AvSegment } from '../../../api-calls/api-calls.service.interface';

@Component({
  selector: 'ci-video-timeline',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (segments && segments.length > 0) {
      <section class="ci-tl-card" aria-label="Línea de tiempo de segmentos audiovisuales">
        <div class="ci-tl-head">
          <div>
            <div class="ci-tl-title-row">
              <h3 class="ci-card-title">Línea de tiempo audiovisual</h3>
              <span class="ci-tl-pill">{{ segments.length }} segmentos reales</span>
              <span class="ci-tl-lock-pill" title="Datos originales del procesamiento audiovisual">Solo lectura</span>
            </div>
            <p class="ci-meta">Haz clic en cualquier segmento para inspeccionar su descripción, transcripción y saltar al momento exacto del vídeo.</p>
          </div>
          @if (totalDuration > 0) {
            <span class="ci-tl-duration">{{ formatTime(totalDuration) }}</span>
          }
        </div>

        <!-- Barra proporcional de segmentos reales -->
        <div class="ci-tl-track" role="tablist" aria-label="Segmentos del video">
          @for (seg of segments; track seg.av_segment_id; let i = $index) {
            <button
              type="button"
              role="tab"
              class="ci-tl-seg"
              [class.active]="selectedIndex === i"
              [class.hook]="seg.start_s < 5"
              (click)="selectSegment(i)"
              [attr.aria-selected]="selectedIndex === i"
              [title]="'Escena ' + (i + 1) + ' (' + formatTime(seg.start_s) + ' – ' + formatTime(seg.end_s) + ')'">
              <span class="ci-tl-seg-num">{{ i + 1 }}</span>
              @if (seg.start_s < 5) {
                <span class="ci-tl-hook-dot" title="Zona Hook (0–5s)"></span>
              }
            </button>
          }
        </div>

        <!-- Detalle del segmento seleccionado -->
        @if (activeSegment; as seg) {
          <div class="ci-tl-detail">
            @if (seg.segment_screenshot_uri) {
              <div class="ci-tl-thumb-wrap">
                <img [src]="seg.segment_screenshot_uri" [alt]="'Segmento ' + (selectedIndex + 1)" class="ci-tl-thumb" />
              </div>
            }
            <div class="ci-tl-info">
              <div class="ci-tl-info-head">
                <span class="ci-tl-time-badge">
                  Escena {{ selectedIndex + 1 }} · {{ formatTime(seg.start_s) }} – {{ formatTime(seg.end_s) }}
                </span>
                @if (seg.start_s < 5) {
                  <span class="ci-tl-hook-badge">Zona Hook (0–5s)</span>
                }
              </div>

              @if (getDescription(seg); as desc) {
                <p class="ci-tl-desc">{{ desc }}</p>
              }

              @if (getTranscript(seg); as tr) {
                <div class="ci-tl-transcript">
                  <span class="ci-micro-label">Transcripción / Subtítulos</span>
                  <p class="ci-tl-transcript-text">{{ tr }}</p>
                </div>
              }
            </div>
          </div>
        }
      </section>
    }
  `,
  styles: [`
    .ci-tl-card {
      background: #FFFFFF;
      border: 1px solid var(--ci-border-card, #DDE3EF);
      border-radius: 20px;
      padding: 20px 24px;
      margin-top: 20px;
      font-family: var(--wpp-font-family);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ci-tl-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .ci-tl-title-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 4px;
    }

    .ci-tl-pill {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 10px;
      border-radius: 9999px;
      background: var(--ci-primary-100, #EEF0FF);
      color: var(--ci-primary-500, #5465FF);
    }

    .ci-tl-lock-pill {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 9px;
      border-radius: 9999px;
      background: var(--wpp-color-grey-200, #F4F5F7);
      color: var(--ci-text-secondary, #697077);
    }

    .ci-tl-duration {
      font-family: var(--ci-font-mono);
      font-size: 13px;
      font-weight: 600;
      color: var(--ci-navy-500, #000050);
      background: var(--ci-surface-canvas, #F8F9FB);
      border: 1px solid var(--ci-border-subtle, #E7EAEE);
      padding: 4px 10px;
      border-radius: 9999px;
    }

    .ci-tl-track {
      display: flex;
      gap: 4px;
      width: 100%;
      padding: 6px;
      border-radius: 12px;
      background: var(--ci-surface-canvas, #F8F9FB);
      border: 1px solid var(--ci-border-subtle, #E7EAEE);
      box-sizing: border-box;
    }

    .ci-tl-seg {
      flex: 1 1 0%;
      min-width: 0;
      height: 36px;
      border-radius: 8px;
      border: 1px solid var(--ci-border-card, #E5E8F0);
      background: #FFFFFF;
      color: var(--ci-navy-500, #000050);
      font-family: var(--ci-font-mono);
      font-size: 12px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      cursor: pointer;
      transition: background-color 140ms ease, border-color 140ms ease;
    }

    .ci-tl-seg:hover {
      background: var(--ci-primary-100, #EEF0FF);
      border-color: var(--ci-primary-300, #A9B3FF);
    }

    .ci-tl-seg.active {
      background: var(--ci-primary-500, #5465FF);
      border-color: var(--ci-primary-500, #5465FF);
      color: #FFFFFF;
    }

    .ci-tl-hook-dot {
      width: 6px;
      height: 6px;
      border-radius: 9999px;
      background: var(--ci-lime-500, #AEF366);
      flex-shrink: 0;
    }

    .ci-tl-detail {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 14px 16px;
      border-radius: 12px;
      background: var(--ci-surface-canvas, #F8F9FB);
      border: 1px solid var(--ci-border-subtle, #E7EAEE);
    }

    .ci-tl-thumb-wrap {
      width: 148px;
      aspect-ratio: 16 / 9;
      border-radius: 10px;
      overflow: hidden;
      background: var(--ci-surface-video-frame, #10131C);
      flex-shrink: 0;
    }

    .ci-tl-thumb {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .ci-tl-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ci-tl-info-head {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ci-tl-time-badge {
      font-family: var(--ci-font-mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--ci-navy-500, #000050);
    }

    .ci-tl-hook-badge {
      font-size: 11px;
      font-weight: 500;
      padding: 2px 9px;
      border-radius: 9999px;
      background: var(--ci-lime-500, #AEF366);
      color: var(--ci-navy-500, #000050);
    }

    .ci-tl-desc {
      margin: 0;
      font-size: 13.5px;
      line-height: 1.55;
      color: var(--ci-text-body, #4B5568);
    }

    .ci-tl-transcript {
      background: #FFFFFF;
      border: 1px solid var(--ci-border-subtle, #E7EAEE);
      border-radius: 10px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-tl-transcript-text {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
      color: var(--ci-navy-500, #000050);
      font-style: italic;
    }

    @media (max-width: 639px) {
      .ci-tl-detail {
        flex-direction: column;
      }

      .ci-tl-thumb-wrap {
        width: 100%;
      }
    }
  `],
})
export class VideoTimelineComponent {
  @Input() segments: AvSegment[] = [];
  @Input() videoElement?: HTMLVideoElement;

  selectedIndex = 0;

  get activeSegment(): AvSegment | null {
    return this.segments?.[this.selectedIndex] || null;
  }

  get totalDuration(): number {
    if (!this.segments?.length) return 0;
    return Math.max(...this.segments.map((s) => Number(s.end_s || 0)));
  }

  selectSegment(index: number): void {
    this.selectedIndex = index;
    const seg = this.segments[index];
    if (seg && this.videoElement && typeof seg.start_s === 'number') {
      this.videoElement.currentTime = seg.start_s;
    }
  }

  formatTime(seconds: number): string {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${rem.toString().padStart(2, '0')}`;
  }

  getDuration(seg: AvSegment): number {
    const diff = Number(seg.end_s || 0) - Number(seg.start_s || 0);
    return diff > 0 ? diff : 1;
  }

  getDescription(seg: AvSegment): string {
    const raw = (seg as unknown as Record<string, unknown>)['description'];
    return typeof raw === 'string' ? raw : '';
  }

  getTranscript(seg: AvSegment): string {
    const raw = (seg as unknown as Record<string, unknown>)['transcript'];
    if (!raw) return '';
    if (Array.isArray(raw)) {
      return raw.map((t) => (typeof t === 'string' ? t : '')).filter(Boolean).join(' ');
    }
    return typeof raw === 'string' ? raw : '';
  }
}
