import { CommonModule } from '@angular/common';
import { Component, HostListener, Input } from '@angular/core';

@Component({
  selector: 'ci-format-preview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ci-fp-box">
      <span class="ci-fp-status-pill">Propuesta de adaptación · Pendiente de evaluación</span>

      <!-- Diagrama esquemático SVG ligero (sin animación automática) -->
      <div class="ci-fp-diagram" [attr.aria-label]="'Esquema visual del formato ' + formatName">
        <svg viewBox="0 0 320 180" class="ci-fp-svg" role="img">
          <!-- Marco base 16:9 del video máster -->
          <rect x="8" y="8" width="304" height="164" rx="12" fill="#10131C" stroke="#2D334A" stroke-width="1.5" />
          <!-- Representación sutil de escena de video -->
          <circle cx="160" cy="78" r="22" fill="rgba(255,255,255,0.08)" />
          <polygon points="154,68 154,88 172,78" fill="rgba(255,255,255,0.45)" />

          @switch (normalizedId) {
            @case ('branded_bar') {
              <rect x="18" y="132" width="284" height="30" rx="6" fill="#000050" stroke="#AEF366" stroke-width="1.5" />
              <rect x="28" y="141" width="52" height="12" rx="4" fill="#AEF366" />
              <rect x="90" y="143" width="140" height="8" rx="4" fill="#FFFFFF" opacity="0.85" />
            }
            @case ('video_card') {
              <rect x="20" y="20" width="280" height="140" rx="10" fill="#000050" stroke="#5465FF" stroke-width="1.5" />
              <rect x="34" y="38" width="130" height="14" rx="4" fill="#AEF366" />
              <rect x="34" y="60" width="150" height="8" rx="4" fill="#FFFFFF" opacity="0.8" />
              <rect x="34" y="76" width="110" height="8" rx="4" fill="#FFFFFF" opacity="0.55" />
              <rect x="218" y="42" width="64" height="64" rx="8" fill="#FFFFFF" opacity="0.14" stroke="#AEF366" stroke-width="1.2" />
              <rect x="34" y="114" width="96" height="24" rx="12" fill="#5465FF" />
            }
            @case ('qr_code') {
              <rect x="230" y="96" width="66" height="64" rx="8" fill="#FFFFFF" stroke="#AEF366" stroke-width="1.5" />
              <rect x="240" y="106" width="16" height="16" rx="2" fill="#000050" />
              <rect x="270" y="106" width="16" height="16" rx="2" fill="#000050" />
              <rect x="240" y="134" width="16" height="16" rx="2" fill="#000050" />
              <rect x="262" y="128" width="22" height="22" rx="2" fill="#5465FF" />
            }
            @case ('canvas') {
              <rect x="18" y="18" width="284" height="144" rx="10" fill="none" stroke="#AEF366" stroke-width="1.5" stroke-dasharray="6 4" />
              <rect x="26" y="124" width="120" height="26" rx="6" fill="#5465FF" opacity="0.9" />
              <rect x="234" y="28" width="58" height="22" rx="11" fill="#AEF366" />
            }
            @default {
              <rect x="22" y="122" width="276" height="36" rx="8" fill="rgba(84,101,255,0.22)" stroke="#5465FF" stroke-width="1.5" />
              <rect x="34" y="134" width="140" height="10" rx="5" fill="#AEF366" />
            }
          }
        </svg>
      </div>

      <!-- Reproducción bajo demanda (solo si existe GIF válido) -->
      @if (gifUrl) {
        <button
          type="button"
          class="ci-btn-pill ci-btn-hub-outline ci-fp-trigger"
          (click)="modalOpen = true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="6 3 20 12 6 21 6 3"/>
          </svg>
          <span>Ver ejemplo animado</span>
        </button>
      }
    </div>

    <!-- Modal de reproducción bajo demanda (el GIF solo se carga al abrir) -->
    @if (modalOpen && gifUrl) {
      <div class="ci-fp-modal-backdrop" (click)="modalOpen = false" role="dialog" aria-modal="true" [attr.aria-label]="'Ejemplo animado de ' + formatName">
        <div class="ci-fp-modal-card" (click)="$event.stopPropagation()">
          <div class="ci-fp-modal-head">
            <div>
              <span class="ci-fp-status-pill">Ejemplo referencial · {{ formatName }}</span>
            </div>
            <button type="button" class="ci-fp-modal-close" (click)="modalOpen = false" aria-label="Cerrar ejemplo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
              </svg>
            </button>
          </div>
          <div class="ci-fp-modal-body">
            <img [src]="encodedGifUrl" [alt]="'Ejemplo animado del formato ' + formatName" class="ci-fp-gif" />
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .ci-fp-box {
      background: var(--ci-surface-canvas, #F8F9FB);
      border-bottom: 1px solid var(--ci-border-subtle, #E7EAEE);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-family: var(--wpp-font-family);
    }

    .ci-fp-status-pill {
      display: inline-flex;
      align-self: flex-start;
      font-size: 11px;
      font-weight: 500;
      padding: 3px 10px;
      border-radius: 9999px;
      background: var(--ci-primary-100, #EEF0FF);
      color: var(--ci-primary-500, #5465FF);
      border: 1px solid var(--ci-primary-200, #D5DBFF);
    }

    .ci-fp-diagram {
      width: 100%;
      border-radius: 12px;
      overflow: hidden;
      background: #10131C;
    }

    .ci-fp-svg {
      width: 100%;
      height: auto;
      display: block;
    }

    .ci-fp-trigger {
      align-self: flex-start;
      padding: 7px 14px;
      font-size: 12px;
    }

    .ci-fp-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1400;
      background: rgba(0, 0, 80, 0.45);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .ci-fp-modal-card {
      width: 100%;
      max-width: 680px;
      background: #FFFFFF;
      border-radius: 20px;
      border: 1px solid var(--ci-border-subtle, #E7EAEE);
      box-shadow: var(--ci-shadow-modal, 0 28px 70px -16px rgba(0, 0, 80, 0.22));
      overflow: hidden;
    }

    .ci-fp-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--ci-border-subtle, #E7EAEE);
      background: #FFFFFF;
    }

    .ci-fp-modal-close {
      width: 32px;
      height: 32px;
      border-radius: 9999px;
      border: 1px solid var(--ci-border-subtle, #E7EAEE);
      background: #FFFFFF;
      color: var(--ci-navy-500, #000050);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .ci-fp-modal-body {
      background: #10131C;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ci-fp-gif {
      max-width: 100%;
      max-height: 68vh;
      border-radius: 10px;
      display: block;
    }
  `],
})
export class FormatPreviewComponent {
  @Input() formatId = '';
  @Input() formatName = '';
  @Input() gifUrl = '';

  modalOpen = false;

  get encodedGifUrl(): string {
    if (!this.gifUrl) return '';
    try {
      return encodeURI(decodeURI(this.gifUrl));
    } catch {
      return encodeURI(this.gifUrl);
    }
  }

  get normalizedId(): string {
    return (this.formatId || this.formatName || '').toLowerCase().replace(/\s+/g, '_');
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.modalOpen = false;
  }
}
