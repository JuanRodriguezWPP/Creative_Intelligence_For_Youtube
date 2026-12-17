import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  FormatSimulationKind,
  formatCommercialFormatName,
  getFormatCommercialDescription,
  getFormatSimulationKind,
} from '../../../shared/format-naming.util';

export interface TerritoryAdaptationItem {
  origIdx: number;
  name: string;
  location: string;
  territory: any;
  estimatedPopulation?: number | null;
  zones: Array<{ label: string; municipio: string; estado: string }>;
}

export interface TerritoryMapPin {
  origIdx: number;
  displayNum: string;
  name: string;
  location: string;
  xPct: number;
  yPct: number;
  active: boolean;
}

@Component({
  selector: 'ci-territory-adaptation-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div
      class="ci-tam-backdrop"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="'Detalle de adaptación territorial: ' + (currentItem?.name || '')"
      (click)="close.emit()">
      <div class="ci-tam-shell" (click)="$event.stopPropagation()">
        <!-- A. Cabecera superior persistente (recuadros definidos, preparado para 3, 10+ adaptaciones) -->
        <header class="ci-tam-header">
          <div class="ci-tam-header-left">
            <div class="ci-tam-module-id">
              <span class="ci-tam-ci-pill">Creative Intelligence</span>
              <span class="ci-tam-module-sep" aria-hidden="true">/</span>
              <span class="ci-tam-module-name">Adaptaciones territoriales</span>
            </div>

            @if (territories.length > 1) {
              <div class="ci-tam-nav-controls">
                <!-- Selector amplio con número separado y soporte hasta 2 líneas -->
                <div class="ci-tam-selector-box-wrap">
                  <button
                    type="button"
                    class="ci-tam-selector-box"
                    [attr.aria-expanded]="selectorOpen"
                    aria-haspopup="listbox"
                    (click)="selectorOpen = !selectorOpen">
                    <span class="ci-tam-sel-num">{{ pad(currentListIndex + 1) }}</span>
                    <span class="ci-tam-sel-name">{{ currentItem?.name }}</span>
                    <mat-icon class="ci-tam-sel-chevron" aria-hidden="true">
                      {{ selectorOpen ? 'expand_less' : 'expand_more' }}
                    </mat-icon>
                  </button>

                  @if (selectorOpen) {
                    <div class="ci-tam-selector-menu" role="listbox" aria-label="Seleccionar adaptación">
                      @for (item of territories; track item.origIdx; let i = $index) {
                        <button
                          type="button"
                          role="option"
                          class="ci-tam-selector-opt"
                          [class.ci-tam-selector-opt--active]="item.origIdx === selectedOrigIdx"
                          [attr.aria-selected]="item.origIdx === selectedOrigIdx"
                          (click)="selectFromMenu(item.origIdx)">
                          <span class="ci-tam-opt-num">{{ pad(i + 1) }}</span>
                          <span class="ci-tam-opt-name">{{ item.name }}</span>
                        </button>
                      }
                    </div>
                  }
                </div>

                <!-- Contador independiente -->
                <span class="ci-tam-pos-box">{{ positionLabel }}</span>

                <!-- Flechas anterior / siguiente separadas -->
                <div class="ci-tam-arrows">
                  <button
                    type="button"
                    class="ci-tam-icon-btn"
                    [disabled]="currentListIndex <= 0"
                    (click)="stepAdaptation(-1)"
                    aria-label="Adaptación anterior">
                    <mat-icon aria-hidden="true">chevron_left</mat-icon>
                  </button>
                  <button
                    type="button"
                    class="ci-tam-icon-btn"
                    [disabled]="currentListIndex >= territories.length - 1"
                    (click)="stepAdaptation(1)"
                    aria-label="Siguiente adaptación">
                    <mat-icon aria-hidden="true">chevron_right</mat-icon>
                  </button>
                </div>
              </div>
            } @else if (territories.length === 1) {
              <span class="ci-tam-pos-box">01 DE 01</span>
            }
          </div>

          <div class="ci-tam-header-right">
            <button
              type="button"
              class="ci-tam-close-btn"
              (click)="close.emit()"
              aria-label="Cerrar detalle de adaptación">
              <mat-icon aria-hidden="true">close</mat-icon>
            </button>
          </div>
        </header>

        <!-- B. Navegación segmentada entre las dos vistas (pestañas reales) -->
        <nav class="ci-tam-stepper" aria-label="Vistas del detalle de adaptación">
          <div class="ci-tam-tabs-track" role="tablist">
            <button
              type="button"
              role="tab"
              class="ci-tam-tab"
              [class.ci-tam-tab--active]="activeView === 'adaptation'"
              [attr.aria-selected]="activeView === 'adaptation'"
              (click)="setView('adaptation')">
              <span class="ci-tam-tab-num">01</span>
              <span class="ci-tam-tab-label">La adaptación</span>
            </button>
            <button
              type="button"
              role="tab"
              class="ci-tam-tab"
              [class.ci-tam-tab--active]="activeView === 'backing'"
              [attr.aria-selected]="activeView === 'backing'"
              (click)="setView('backing')">
              <span class="ci-tam-tab-num">02</span>
              <span class="ci-tam-tab-label">Por qué recomendamos esta adaptación</span>
            </button>
          </div>
        </nav>

        <!-- C. Área de contenido principal -->
        <div class="ci-tam-body" *ngIf="currentItem">
          <!-- ══════════════════════════════════════════════════════════════ -->
          <!-- VISTA 01 — LA ADAPTACIÓN                                       -->
          <!-- ══════════════════════════════════════════════════════════════ -->
          @if (activeView === 'adaptation') {
            <div class="ci-tam-view ci-tam-view--adaptation">
              <!-- Identificación + Concepto creativo -->
              <div class="ci-tam-intro">
                <div class="ci-tam-kicker-row">
                  <span class="ci-tam-kicker-pill">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"/>
                    </svg>
                    <span>ADAPTACIÓN IDENTIFICADA</span>
                  </span>
                  <span class="ci-tam-context-meta">{{ contextMetaLine }}</span>
                </div>

                <h2 class="ci-tam-adaptation-name">{{ currentItem.name }}</h2>

                @if (shortProposalLead) {
                  <p class="ci-tam-hero-lead">{{ shortProposalLead }}</p>
                }
              </div>

              <!-- Composición 2 columnas: Izquierda simulación visual | Derecha recomendación -->
              <div class="ci-tam-showcase-grid">
                <!-- Columna izquierda: Explicación independiente + Simulación conceptual -->
                <div class="ci-tam-creative-stage">
                  @if (formatExplanation) {
                    <div class="ci-tam-sim-explainer">
                      <span class="ci-tam-sim-explainer-fmt">{{ formatDisplayLabel }}</span>
                      <p class="ci-tam-sim-explainer-text">{{ formatExplanation }}</p>
                    </div>
                  }

                  @switch (simulationKind) {
                    <!-- CASO 2: END CARD (Composición de cierre publicitaria completa) -->
                    @case ('end-card') {
                      <div class="ci-tam-sim-frame ci-tam-sim-endcard">
                        <div class="ci-tam-sim-top">
                          <span class="ci-tam-sim-tag">Propuesta conceptual de End Card</span>
                          @if (formatDisplayLabel) {
                            <span class="ci-tam-sim-fmt">{{ formatDisplayLabel }}</span>
                          }
                        </div>
                        <div class="ci-tam-endcard-body">
                          <span class="ci-tam-endcard-brand">{{ brandName || campaignName }}</span>
                          <h3 class="ci-tam-endcard-headline">
                            {{ creativeHeadline || creativeFocus || currentItem.name }}
                          </h3>
                          @if (secondaryAdLine) {
                            <p class="ci-tam-endcard-sub">{{ secondaryAdLine }}</p>
                          }
                          @if (ctaText) {
                            <span class="ci-tam-ad-cta-pill">{{ ctaText }}</span>
                          }
                          @if (currentItem.location) {
                            <span class="ci-tam-endcard-loc">{{ currentItem.location }}</span>
                          }
                        </div>
                      </div>
                    }

                    <!-- CASO 1: BRANDED BAR (Franja superpuesta sobre el video original) -->
                    @case ('overlay-bar') {
                      <div class="ci-tam-sim-frame">
                        @if (visualFrameUrl) {
                          <img [src]="visualFrameUrl" [alt]="'Frame original de ' + currentItem.name" class="ci-tam-sim-bg" />
                        }
                        <div class="ci-tam-sim-top">
                          <span class="ci-tam-sim-tag">Video original · Integración sobre pieza</span>
                          @if (formatDisplayLabel) {
                            <span class="ci-tam-sim-fmt">{{ formatDisplayLabel }}</span>
                          }
                        </div>
                        <div class="ci-tam-sim-bar-zone">
                          <div class="ci-tam-sim-bar-copy">
                            <h3 class="ci-tam-sim-bar-title">{{ creativeHeadline || creativeFocus }}</h3>
                            <span class="ci-tam-sim-bar-meta">{{ brandName || campaignName }} · {{ currentItem.location }}</span>
                          </div>
                          @if (ctaText) {
                            <span class="ci-tam-ad-cta-pill ci-tam-ad-cta-pill--sm">{{ ctaText }}</span>
                          }
                        </div>
                      </div>
                    }

                    <!-- CASO 3: QR CODE (Módulo QR ilustrativo superpuesto sobre el video) -->
                    @case ('overlay-qr') {
                      <div class="ci-tam-sim-frame">
                        @if (visualFrameUrl) {
                          <img [src]="visualFrameUrl" [alt]="'Frame original de ' + currentItem.name" class="ci-tam-sim-bg" />
                        }
                        <div class="ci-tam-sim-top">
                          <span class="ci-tam-sim-tag">Video original · Integración QR</span>
                          @if (formatDisplayLabel) {
                            <span class="ci-tam-sim-fmt">{{ formatDisplayLabel }}</span>
                          }
                        </div>
                        <div class="ci-tam-sim-qr-zone">
                          <div class="ci-tam-qr-box" aria-label="Código QR ilustrativo">
                            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#071A52" stroke-width="1.8">
                              <rect x="3" y="3" width="7" height="7" rx="1"/>
                              <rect x="14" y="3" width="7" height="7" rx="1"/>
                              <rect x="3" y="14" width="7" height="7" rx="1"/>
                              <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2"/>
                            </svg>
                            <span>QR ilustrativo</span>
                          </div>
                          <div class="ci-tam-qr-copy">
                            <h3 class="ci-tam-sim-bar-title">{{ creativeHeadline || creativeFocus }}</h3>
                            @if (ctaText) {
                              <span class="ci-tam-ad-cta-pill ci-tam-ad-cta-pill--sm">{{ ctaText }}</span>
                            }
                          </div>
                        </div>
                      </div>
                    }

                    <!-- CASO 4: VIDEO CARD / CAROUSEL (Card interactiva superpuesta) -->
                    @case ('overlay-card') {
                      <div class="ci-tam-sim-frame">
                        @if (visualFrameUrl) {
                          <img [src]="visualFrameUrl" [alt]="'Frame original de ' + currentItem.name" class="ci-tam-sim-bg" />
                        }
                        <div class="ci-tam-sim-top">
                          <span class="ci-tam-sim-tag">Video original · Tarjeta superpuesta</span>
                          @if (formatDisplayLabel) {
                            <span class="ci-tam-sim-fmt">{{ formatDisplayLabel }}</span>
                          }
                        </div>
                        <div class="ci-tam-sim-card-zone">
                          <h3 class="ci-tam-sim-card-title">{{ creativeHeadline || creativeFocus }}</h3>
                          @if (secondaryAdLine) {
                            <p class="ci-tam-sim-card-sub">{{ secondaryAdLine }}</p>
                          }
                          @if (ctaText) {
                            <span class="ci-tam-ad-cta-pill ci-tam-ad-cta-pill--sm">{{ ctaText }}</span>
                          }
                          <span class="ci-tam-sim-card-meta">{{ brandName || campaignName }} · {{ currentItem.location }}</span>
                        </div>
                      </div>
                    }

                    <!-- CASO 5: CANVAS (Composición modular tipo mosaico: video reducido + marco gráfico de marca) -->
                    @default {
                      <div class="ci-tam-sim-frame ci-tam-sim-canvas-layout">
                        <!-- Marco gráfico de marca integrado (3 áreas: video reducido + mensaje + acción/territorio) -->
                        <div class="ci-tam-mosaic-frame">
                          <!-- Área 1: Video original reducido conservando proporción -->
                          <div class="ci-tam-mosaic-video">
                            @if (visualFrameUrl) {
                              <img [src]="visualFrameUrl" [alt]="'Frame original de ' + currentItem.name" class="ci-tam-mosaic-video-img" />
                            }
                            <span class="ci-tam-video-pill">Video original</span>
                          </div>

                          <!-- Área 2: Módulo de mensaje y campaña -->
                          <div class="ci-tam-mosaic-message">
                            <span class="ci-tam-mosaic-brand">{{ brandName || campaignName }}</span>
                            <h3 class="ci-tam-mosaic-headline">
                              {{ creativeHeadline || creativeFocus || currentItem.name }}
                            </h3>
                            @if (secondaryAdLine) {
                              <p class="ci-tam-mosaic-sub">{{ secondaryAdLine }}</p>
                            }
                          </div>

                          <!-- Área 3: Módulo de acción (CTA) e información territorial -->
                          <div class="ci-tam-mosaic-action">
                            @if (currentItem.location) {
                              <span class="ci-tam-mosaic-loc">
                                <mat-icon aria-hidden="true">location_on</mat-icon>
                                <span>{{ currentItem.location }}</span>
                              </span>
                            }
                            @if (ctaText) {
                              <span class="ci-tam-ad-cta-pill ci-tam-ad-cta-pill--sm">{{ ctaText }}</span>
                            }
                          </div>
                        </div>
                      </div>
                    }
                  }

                  <!-- Leyenda visual discreta + Aclaración de propuesta conceptual -->
                  <div class="ci-tam-sim-legend">
                    <span class="ci-tam-legend-item">
                      <span class="ci-tam-legend-dot ci-tam-legend-dot--video"></span>
                      <span>Video original</span>
                    </span>
                    <span class="ci-tam-legend-item">
                      <span class="ci-tam-legend-dot ci-tam-legend-dot--prop"></span>
                      <span>Elemento propuesto</span>
                    </span>
                    <span class="ci-tam-legend-item">
                      <span class="ci-tam-legend-dot ci-tam-legend-dot--area"></span>
                      <span>Área de integración</span>
                    </span>
                  </div>
                  <p class="ci-tam-conceptual-disclaimer">
                    Esta visualización es una propuesta conceptual de adaptación creativa. La pieza final puede variar según los lineamientos y materiales de la marca.
                  </p>
                </div>

                <!-- Columna derecha: Propuesta creativa con jerarquía comercial -->
                <div class="ci-tam-details-col">
                  <div class="ci-tam-format-hero">
                    <!-- Identificación del formato sin etiqueta repetida + icono representativo -->
                    <div class="ci-tam-format-head">
                      <span class="ci-tam-format-icon-box" aria-hidden="true">
                        <mat-icon>{{ formatIconName }}</mat-icon>
                      </span>
                      <h3 class="ci-tam-format-name">{{ formatDisplayLabel || 'Formato recomendado' }}</h3>
                    </div>

                    <!-- Aplicación creativa con jerarquía clara -->
                    <div class="ci-tam-application-list">
                      @if (creativeFocus) {
                        <div class="ci-tam-app-row ci-tam-app-row--focus">
                          <span class="ci-tam-app-label">Enfoque creativo</span>
                          <span class="ci-tam-app-focus">{{ creativeFocus }}</span>
                        </div>
                      }
                      @if (creativeHeadline) {
                        <div class="ci-tam-app-row ci-tam-app-row--message">
                          <span class="ci-tam-app-label">Mensaje principal</span>
                          <p class="ci-tam-app-headline">«{{ creativeHeadline }}»</p>
                        </div>
                      }
                      @if (ctaText) {
                        <div class="ci-tam-app-row ci-tam-app-row--cta">
                          <span class="ci-tam-app-label">CTA sugerido</span>
                          <span class="ci-tam-app-cta-pill">
                            <span>{{ ctaText }}</span>
                            <mat-icon aria-hidden="true">arrow_forward</mat-icon>
                          </span>
                        </div>
                      }
                    </div>
                  </div>

                  <!-- Valor para la marca -->
                  @if (brandValueCopy) {
                    <div class="ci-tam-value-box">
                      <span class="ci-tam-value-kicker">Valor para la marca</span>
                      <p class="ci-tam-value-text">{{ brandValueCopy }}</p>
                    </div>
                  }
                </div>
              </div>

              <!-- Acción para continuar -->
              <footer class="ci-tam-footer">
                <button
                  type="button"
                  class="ci-tam-primary-btn"
                  (click)="setView('backing')">
                  <span>Por qué recomendamos esta adaptación</span>
                  <mat-icon aria-hidden="true">arrow_forward</mat-icon>
                </button>

                @if (territories.length > 1) {
                  <button
                    type="button"
                    class="ci-tam-ghost-btn"
                    (click)="nextOrWrapAdaptation()">
                    <span>Siguiente adaptación</span>
                    <mat-icon aria-hidden="true">chevron_right</mat-icon>
                  </button>
                }
              </footer>
            </div>
          }

          <!-- ══════════════════════════════════════════════════════════════ -->
          <!-- VISTA 02 — POR QUÉ RECOMENDAMOS ESTA ADAPTACIÓN (Editorial)    -->
          <!-- ══════════════════════════════════════════════════════════════ -->
          @if (activeView === 'backing') {
            <div class="ci-tam-view ci-tam-view--backing">
              <!-- BLOQUE 01: EL CONTEXTO (4 columnas: 40% contexto / 20% población / 20% carac. 1 / 20% carac. 2) -->
              <section class="ci-tam-ed-context" [class.ci-tam-ed-context--no-kpi]="!formattedEstimatedPopulation">
                <div class="ci-tam-ed-context-main">
                  <span class="ci-tam-v2-kicker">01 · EL CONTEXTO</span>
                  <h2 class="ci-tam-v2-h2">Un territorio con oportunidades para la marca</h2>
                  @if (territoryInsightText) {
                    <p class="ci-tam-v2-lead">{{ territoryInsightText }}</p>
                  }
                </div>

                @if (formattedEstimatedPopulation) {
                  <aside class="ci-tam-v2-pop-box" aria-label="Población potencial estimada">
                    <span class="ci-tam-v2-pop-num">{{ formattedEstimatedPopulation }}</span>
                    <span class="ci-tam-v2-pop-unit">Adultos</span>
                    <span class="ci-tam-v2-pop-label">Población potencial estimada</span>
                    <span class="ci-tam-v2-pop-note">No representa alcance publicitario.</span>
                  </aside>
                }

                @for (trait of territoryTraitItems.slice(0, 2); track trait.title) {
                  <div class="ci-tam-ed-trait-col">
                    <span class="ci-tam-ed-trait-icon" aria-hidden="true">
                      <mat-icon>place</mat-icon>
                    </span>
                    <span class="ci-tam-ed-trait-title">{{ trait.title }}</span>
                    @if (trait.description) {
                      <span class="ci-tam-ed-trait-desc">{{ trait.description }}</span>
                    }
                  </div>
                }
              </section>

              <!-- BLOQUE 02: LA CONEXIÓN CON LA CAMPAÑA (Recuadro blanco único con 2 columnas internas) -->
              <section class="ci-tam-ed-connection">
                <div class="ci-tam-ed-conn-copy">
                  <span class="ci-tam-v2-kicker">02 · LA CONEXIÓN CON LA CAMPAÑA</span>
                  <h3 class="ci-tam-v2-h3">Por qué este contexto importa para la marca</h3>
                  @if (campaignRelevanceText) {
                    <p class="ci-tam-ed-body">{{ campaignRelevanceText }}</p>
                  }

                  @if (campaignName || objective || audience) {
                    <div class="ci-tam-ed-meta-line" aria-label="Contexto de campaña">
                      @if (campaignName) {
                        <span>{{ campaignName }}</span>
                      }
                      @if (objective) {
                        <span>Objetivo: {{ objective }}</span>
                      }
                      @if (audience) {
                        <span>{{ audience }}</span>
                      }
                    </div>
                  }
                </div>

                @if (videoEvidenceText || visualFrameUrl) {
                  <figure class="ci-tam-ed-evidence-unit">
                    @if (visualFrameUrl) {
                      <div class="ci-tam-ed-frame-wrap">
                        <img [src]="visualFrameUrl" [alt]="'Frame del video original de ' + (campaignName || brandName)" />
                      </div>
                    }
                    @if (videoEvidenceText) {
                      <figcaption class="ci-tam-ed-frame-caption">
                        <span class="ci-tam-v2-finding-kicker">HALLAZGO EN EL VIDEO</span>
                        <p class="ci-tam-v2-finding-text">{{ videoEvidenceText }}</p>
                      </figcaption>
                    }
                  </figure>
                }
              </section>

              <!-- BLOQUE 03: EVIDENCIA TERRITORIAL (65% mapa protagonista + 35% lista lateral de ubicaciones) -->
              <section class="ci-tam-ed-section ci-tam-ed-evidence">
                <div class="ci-tam-ed-evidence-head">
                  <span class="ci-tam-v2-kicker">03 · EVIDENCIA TERRITORIAL</span>
                  <h3 class="ci-tam-v2-h3">Dónde identificamos la oportunidad</h3>
                  <p class="ci-tam-v2-body">
                    Ubicaciones reales asociadas a esta oportunidad dentro del territorio.
                  </p>
                </div>

                <div class="ci-tam-ed-map-layout">
                  <div class="ci-tam-v2-map-box" aria-label="Mapa de ubicaciones asociadas">
                    <svg class="ci-tam-map-svg" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                      <defs>
                        <radialGradient id="tamNavyBg" cx="45%" cy="50%" r="65%">
                          <stop offset="0%" stop-color="#132B6E" />
                          <stop offset="100%" stop-color="#061238" />
                        </radialGradient>
                        <pattern id="tamGrid" width="36" height="36" patternUnits="userSpaceOnUse">
                          <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(148,163,224,0.09)" stroke-width="1" />
                        </pattern>
                      </defs>
                      <rect width="800" height="300" fill="url(#tamNavyBg)" />
                      <rect width="800" height="300" fill="url(#tamGrid)" />
                      <g fill="none" stroke="rgba(126, 152, 232, 0.24)" stroke-width="1.2">
                        <path d="M 20 80 Q 220 110 420 160 T 780 220" />
                        <path d="M 110 20 Q 270 120 390 210 T 620 290" />
                        <path d="M 50 230 Q 270 190 520 150 T 760 70" />
                      </g>
                    </svg>

                    @for (pin of mapMarkers; track pin.origIdx) {
                      <div
                        class="ci-tam-map-pin"
                        [class.ci-tam-map-pin--active]="pin.origIdx === selectedOrigIdx"
                        [style.left.%]="pin.xPct * 1.45"
                        [style.top.%]="pin.yPct">
                        <span class="ci-tam-pin-dot"></span>
                        @if (pin.origIdx === selectedOrigIdx) {
                          <span class="ci-tam-pin-tag">{{ pin.location || pin.name }}</span>
                        }
                      </div>
                    }
                  </div>

                  <aside class="ci-tam-ed-locations" aria-label="Ubicaciones identificadas">
                    <span class="ci-tam-ed-loc-head">Ubicaciones identificadas</span>
                    <ul class="ci-tam-ed-loc-list">
                      @if (currentItem.zones.length) {
                        @for (z of currentItem.zones; track z.label) {
                          <li class="ci-tam-ed-loc-item">
                            <mat-icon aria-hidden="true">location_on</mat-icon>
                            <span>{{ z.label }}</span>
                          </li>
                        }
                      } @else if (currentItem.location) {
                        <li class="ci-tam-ed-loc-item">
                          <mat-icon aria-hidden="true">location_on</mat-icon>
                          <span>{{ currentItem.location }}</span>
                        </li>
                      }
                    </ul>
                  </aside>
                </div>
              </section>

              <footer class="ci-tam-footer">
                <button
                  type="button"
                  class="ci-tam-secondary-btn"
                  (click)="setView('adaptation')">
                  <mat-icon aria-hidden="true">arrow_back</mat-icon>
                  <span>Volver a la adaptación</span>
                </button>

                @if (territories.length > 1) {
                  <button
                    type="button"
                    class="ci-tam-ghost-btn"
                    (click)="nextOrWrapAdaptation()">
                    <span>Siguiente adaptación</span>
                    <mat-icon aria-hidden="true">chevron_right</mat-icon>
                  </button>
                }
              </footer>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ci-tam-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1250;
      background: rgba(5, 16, 52, 0.72);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px 18px;
      box-sizing: border-box;
      font-family: var(--wpp-font-family, 'Inter', sans-serif);
    }

    .ci-tam-shell {
      width: min(1340px, 96vw);
      height: min(940px, 95vh);
      background: #F7F8FC;
      border-radius: 24px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 24px 64px rgba(5, 16, 52, 0.36);
      border: 1px solid rgba(255, 255, 255, 0.16);
    }

    .ci-tam-sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
    }

    /* A. Cabecera superior escalable (3, 10 o más adaptaciones) */
    .ci-tam-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      padding: 14px 28px;
      background: #071A52;
      color: #FFFFFF;
      flex-shrink: 0;
    }

    .ci-tam-header-left {
      display: flex;
      align-items: center;
      gap: 18px;
      flex-wrap: wrap;
      min-width: 0;
      flex: 1;
    }

    .ci-tam-header-right {
      display: flex;
      align-items: center;
      padding-left: 16px;
      border-left: 1px solid rgba(255, 255, 255, 0.14);
      flex-shrink: 0;
    }

    .ci-tam-module-id {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .ci-tam-ci-pill {
      padding: 4px 10px;
      border-radius: 9999px;
      background: #AEF366;
      color: #071A52;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-tam-module-sep {
      color: rgba(255, 255, 255, 0.35);
    }

    .ci-tam-module-name {
      font-size: 13px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.9);
    }

    .ci-tam-nav-controls {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      flex: 1;
      min-width: 0;
    }

    .ci-tam-selector-box-wrap {
      position: relative;
      flex: 0 1 420px;
      min-width: 240px;
    }

    .ci-tam-selector-box {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.22);
      color: #FFFFFF;
      font-family: inherit;
      text-align: left;
      cursor: pointer;
      transition: background-color 140ms ease, border-color 140ms ease;
    }

    .ci-tam-selector-box:hover {
      background: rgba(255, 255, 255, 0.15);
      border-color: rgba(174, 243, 102, 0.55);
    }

    .ci-tam-sel-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 28px;
      height: 28px;
      padding: 0 6px;
      border-radius: 8px;
      background: rgba(174, 243, 102, 0.18);
      color: #AEF366;
      font-size: 12px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }

    .ci-tam-sel-name {
      flex: 1;
      min-width: 0;
      font-size: 13.5px;
      font-weight: 500;
      line-height: 1.3;
      color: #FFFFFF;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .ci-tam-sel-chevron {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: rgba(255, 255, 255, 0.75);
      flex-shrink: 0;
    }

    .ci-tam-selector-menu {
      position: absolute;
      top: calc(100% + 8px);
      left: 0;
      right: 0;
      z-index: 20;
      background: #071A52;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 14px;
      padding: 6px;
      box-shadow: 0 16px 36px rgba(4, 12, 38, 0.45);
      max-height: 320px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-tam-selector-opt {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 9px 10px;
      border-radius: 10px;
      border: none;
      background: transparent;
      color: #FFFFFF;
      font-family: inherit;
      font-size: 13px;
      text-align: left;
      cursor: pointer;
    }

    .ci-tam-selector-opt:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .ci-tam-selector-opt--active {
      background: rgba(174, 243, 102, 0.16);
    }

    .ci-tam-opt-num {
      font-size: 11.5px;
      font-weight: 500;
      color: #AEF366;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }

    .ci-tam-opt-name {
      flex: 1;
      line-height: 1.3;
    }

    .ci-tam-pos-box {
      display: inline-flex;
      align-items: center;
      height: 40px;
      padding: 0 14px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.04em;
      color: #AEF366;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .ci-tam-arrows {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .ci-tam-icon-btn,
    .ci-tam-close-btn {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(255, 255, 255, 0.08);
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 140ms ease, opacity 140ms ease;
    }

    .ci-tam-icon-btn:hover:not(:disabled),
    .ci-tam-close-btn:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    .ci-tam-icon-btn:disabled {
      opacity: 0.32;
      cursor: default;
    }

    .ci-tam-icon-btn mat-icon,
    .ci-tam-close-btn mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    /* B. Navegación segmentada (pestañas reales) */
    .ci-tam-stepper {
      display: flex;
      align-items: center;
      padding: 12px 28px;
      background: #FFFFFF;
      border-bottom: 1px solid #E2E8F0;
      flex-shrink: 0;
    }

    .ci-tam-tabs-track {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px;
      border-radius: 14px;
      background: #EEF1F8;
      border: 1px solid #DDE3EF;
    }

    .ci-tam-tab {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: transparent;
      color: #64748B;
      font-family: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
    }

    .ci-tam-tab:hover:not(.ci-tam-tab--active) {
      color: #071A52;
      background: rgba(255, 255, 255, 0.55);
    }

    .ci-tam-tab--active {
      background: #FFFFFF;
      color: #071A52;
      border-color: rgba(84, 101, 255, 0.22);
      box-shadow: 0 2px 8px rgba(7, 26, 82, 0.08);
    }

    .ci-tam-tab-num {
      font-size: 11px;
      font-weight: 500;
      color: #5465FF;
      font-variant-numeric: tabular-nums;
    }

    /* C. Contenido principal */
    .ci-tam-body {
      flex: 1;
      overflow-y: auto;
      padding: 24px 32px 28px;
      box-sizing: border-box;
    }

    .ci-tam-view {
      display: flex;
      flex-direction: column;
      gap: 20px;
      max-width: 1240px;
      margin: 0 auto;
    }

    .ci-tam-intro {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .ci-tam-kicker-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .ci-tam-kicker-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 9999px;
      background: #5465FF;
      color: #FFFFFF;
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    .ci-tam-context-meta {
      font-size: 12.5px;
      color: #64748B;
    }

    .ci-tam-adaptation-name {
      margin: 4px 0 0;
      font-size: 26px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.2;
      letter-spacing: -0.02em;
    }

    .ci-tam-hero-lead {
      margin: 4px 0 0;
      font-size: 14.5px;
      color: #475569;
      line-height: 1.55;
      width: 100%;
    }

    /* Vista 01 — 2 columnas */
    .ci-tam-showcase-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.38fr) minmax(320px, 0.92fr);
      gap: 24px;
      align-items: stretch;
    }

    .ci-tam-creative-stage {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    /* Marco de simulación visual */
    .ci-tam-sim-frame {
      position: relative;
      width: 100%;
      min-height: 390px;
      flex: 1;
      border-radius: 20px;
      overflow: hidden;
      background: #071A52;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px 20px 20px;
      box-sizing: border-box;
      box-shadow: 0 12px 32px rgba(7, 26, 82, 0.16);
    }

    .ci-tam-sim-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      z-index: 0;
    }

    .ci-tam-sim-top {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }

    .ci-tam-sim-tag {
      padding: 4px 11px;
      border-radius: 9999px;
      background: rgba(7, 26, 82, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.22);
      color: rgba(255, 255, 255, 0.92);
      font-size: 11px;
      font-weight: 500;
    }

    .ci-tam-sim-fmt {
      padding: 4px 11px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.94);
      color: #071A52;
      font-size: 11px;
      font-weight: 500;
    }

    /* Explicación introductoria del formato (visualmente separada de la simulación) */
    .ci-tam-sim-explainer {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 14px 18px;
      border-radius: 14px;
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      color: #071A52;
    }

    .ci-tam-sim-explainer-fmt {
      font-size: 14.5px;
      font-weight: 600;
      color: #5465FF;
      line-height: 1.25;
    }

    .ci-tam-sim-explainer-text {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      color: #071A52;
      line-height: 1.5;
    }

    /* Caso 5: Formato Canvas — Composición modular tipo mosaico dentro de marco gráfico de marca */
    .ci-tam-sim-canvas-layout {
      background: linear-gradient(135deg, #071A52 0%, #0E2569 100%);
      gap: 14px;
    }

    .ci-tam-mosaic-frame {
      position: relative;
      z-index: 2;
      flex: 1;
      display: grid;
      grid-template-columns: 1.42fr 1fr;
      grid-template-rows: 1fr auto;
      gap: 10px;
      padding: 12px;
      border-radius: 16px;
      background: linear-gradient(145deg, #051136 0%, #0D225E 55%, #18327D 100%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-sizing: border-box;
      align-items: stretch;
    }

    .ci-tam-mosaic-video {
      grid-column: 1;
      grid-row: 1 / 3;
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      background: #030B24;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 260px;
    }

    .ci-tam-mosaic-video-img {
      width: 100%;
      height: 100%;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      display: block;
    }

    .ci-tam-video-pill {
      position: absolute;
      left: 12px;
      bottom: 12px;
      z-index: 2;
      padding: 4px 11px;
      border-radius: 9999px;
      background: rgba(7, 26, 82, 0.86);
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-tam-mosaic-message {
      grid-column: 2;
      grid-row: 1;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 8px;
      color: #FFFFFF;
    }

    .ci-tam-mosaic-brand {
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: #AEF366;
    }

    .ci-tam-mosaic-headline {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      line-height: 1.26;
      color: #FFFFFF;
    }

    .ci-tam-mosaic-sub {
      margin: 0;
      font-size: 12.5px;
      font-weight: 400;
      color: rgba(255, 255, 255, 0.8);
      line-height: 1.4;
    }

    .ci-tam-mosaic-action {
      grid-column: 2;
      grid-row: 2;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(84, 101, 255, 0.3) 0%, rgba(110, 86, 245, 0.22) 100%);
      border: 1px solid rgba(174, 243, 102, 0.3);
      padding: 14px 18px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      color: #FFFFFF;
    }

    .ci-tam-mosaic-loc {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11.5px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.92);
    }

    .ci-tam-mosaic-loc mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
      color: #AEF366;
    }

    .ci-tam-panel-tag {
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #AEF366;
    }

    .ci-tam-canvas-headline {
      margin: 0;
      font-size: 19px;
      font-weight: 500;
      line-height: 1.24;
      color: #FFFFFF;
    }

    .ci-tam-canvas-sub {
      margin: 0;
      font-size: 12.5px;
      color: rgba(255, 255, 255, 0.84);
      line-height: 1.4;
    }

    .ci-tam-canvas-meta {
      margin-top: 4px;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.68);
    }

    /* Caso 1: Branded Bar */
    .ci-tam-sim-bar-zone {
      position: relative;
      z-index: 2;
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 14px 18px;
      border-radius: 14px;
      background: rgba(7, 26, 82, 0.86);
      backdrop-filter: blur(8px);
      border: 1.5px dashed rgba(174, 243, 102, 0.9);
      color: #FFFFFF;
    }

    .ci-tam-sim-bar-copy {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .ci-tam-sim-bar-title {
      margin: 0;
      font-size: 16px;
      font-weight: 500;
      color: #FFFFFF;
      line-height: 1.25;
    }

    .ci-tam-sim-bar-meta {
      font-size: 11.5px;
      color: rgba(255, 255, 255, 0.75);
    }

    /* Caso 2: End Card completo */
    .ci-tam-sim-endcard {
      background: linear-gradient(135deg, #071A52 0%, #163075 55%, #0A1E5A 100%);
    }

    .ci-tam-endcard-body {
      position: relative;
      z-index: 2;
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 12px;
      padding: 24px 32px;
      color: #FFFFFF;
    }

    .ci-tam-endcard-brand {
      font-size: 12.5px;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #AEF366;
    }

    .ci-tam-endcard-headline {
      margin: 0;
      font-size: clamp(1.5rem, 1.2rem + 1vw, 2.1rem);
      font-weight: 500;
      line-height: 1.2;
      max-width: 540px;
    }

    .ci-tam-endcard-sub {
      margin: 0;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.85);
      max-width: 480px;
    }

    .ci-tam-endcard-loc {
      font-size: 11.5px;
      color: rgba(255, 255, 255, 0.65);
    }

    /* Caso 3: QR */
    .ci-tam-sim-qr-zone {
      position: relative;
      z-index: 2;
      margin-top: auto;
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 18px;
      border-radius: 14px;
      background: rgba(7, 26, 82, 0.86);
      border: 1.5px dashed rgba(174, 243, 102, 0.9);
      max-width: 420px;
    }

    .ci-tam-qr-box {
      background: #FFFFFF;
      border-radius: 10px;
      padding: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
      color: #071A52;
      font-size: 9.5px;
      font-weight: 500;
    }

    .ci-tam-qr-copy {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    /* Caso 4: Video Card */
    .ci-tam-sim-card-zone {
      position: relative;
      z-index: 2;
      margin-top: auto;
      margin-left: auto;
      width: 280px;
      padding: 16px 18px;
      border-radius: 14px;
      background: rgba(7, 26, 82, 0.88);
      backdrop-filter: blur(8px);
      border: 1.5px dashed rgba(174, 243, 102, 0.9);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      color: #FFFFFF;
    }

    .ci-tam-sim-card-title {
      margin: 0;
      font-size: 15.5px;
      font-weight: 500;
      line-height: 1.25;
    }

    .ci-tam-sim-card-sub {
      margin: 0;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.84);
    }

    .ci-tam-sim-card-meta {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.65);
    }

    /* CTA pill dentro de la pieza */
    .ci-tam-ad-cta-pill {
      display: inline-flex;
      align-items: center;
      padding: 9px 18px;
      border-radius: 9999px;
      background: #AEF366;
      color: #071A52;
      font-size: 13px;
      font-weight: 500;
    }

    .ci-tam-ad-cta-pill--sm {
      padding: 7px 14px;
      font-size: 12px;
    }

    /* Leyenda visual */
    .ci-tam-sim-legend {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
      padding: 2px 4px;
      font-size: 11.5px;
      color: #64748B;
    }

    .ci-tam-legend-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .ci-tam-legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
    }

    .ci-tam-legend-dot--video {
      background: #071A52;
    }

    .ci-tam-legend-dot--prop {
      background: #AEF366;
      border: 1px solid #071A52;
    }

    .ci-tam-legend-dot--area {
      background: transparent;
      border: 1.5px dashed #5465FF;
    }

    .ci-tam-conceptual-disclaimer {
      margin: 0;
      padding: 0 4px;
      font-size: 12px;
      font-weight: 400;
      color: #64748B;
      line-height: 1.45;
    }

    /* Columna derecha: Nueva jerarquía editorial integrada */
    .ci-tam-details-col {
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 12px;
    }

    .ci-tam-format-hero {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 18px;
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .ci-tam-format-head {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-bottom: 14px;
      border-bottom: 1px solid #E2E8F0;
    }

    .ci-tam-format-icon-box {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: #EEF0FF;
      color: #5465FF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .ci-tam-format-icon-box mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .ci-tam-format-name {
      margin: 0;
      font-size: 22px;
      font-weight: 500;
      color: #5465FF;
      line-height: 1.2;
      letter-spacing: -0.015em;
    }

    .ci-tam-application-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .ci-tam-app-row {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .ci-tam-app-label {
      font-size: 11.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #5465FF;
    }

    .ci-tam-app-focus {
      font-size: 14px;
      font-weight: 500;
      color: #475569;
      line-height: 1.35;
    }

    .ci-tam-app-headline {
      margin: 2px 0 0;
      font-size: 19px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.32;
      letter-spacing: -0.01em;
    }

    .ci-tam-app-cta-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      align-self: flex-start;
      margin-top: 2px;
      padding: 8px 16px;
      border-radius: 9999px;
      background: #EEF0FF;
      border: 1px solid rgba(84, 101, 255, 0.28);
      color: #071A52;
      font-size: 13px;
      font-weight: 500;
    }

    .ci-tam-app-cta-pill mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #5465FF;
    }

    .ci-tam-value-box {
      background: #EEF0FF;
      border: 1px solid rgba(84, 101, 255, 0.18);
      border-radius: 18px;
      padding: 18px 22px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ci-tam-value-kicker {
      font-size: 11px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #5465FF;
    }

    .ci-tam-value-text {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      color: #071A52;
      line-height: 1.5;
    }

    /* Vista 02 — Rediseño editorial (3 bloques con jerarquía diferenciada) */
    .ci-tam-v2-kicker {
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #5466FD;
    }

    .ci-tam-v2-h2 {
      margin: 4px 0 0;
      font-size: 24px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.22;
      letter-spacing: -0.02em;
    }

    .ci-tam-v2-h3 {
      margin: 4px 0 0;
      font-size: 19px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.28;
    }

    /* Vista 02 — Composición editorial equilibrada (Iteración 9) */
    .ci-tam-view--backing {
      gap: 28px;
      padding: 4px 4px 4px;
    }

    .ci-tam-v2-lead {
      margin: 8px 0 0;
      font-size: 14.5px;
      color: #334155;
      line-height: 1.55;
      max-width: 68ch;
    }

    .ci-tam-v2-body {
      margin: 6px 0 0;
      font-size: 14px;
      color: #475569;
      line-height: 1.55;
    }

    .ci-tam-ed-body {
      margin: 10px 0 0;
      font-size: 14.5px;
      color: #334155;
      line-height: 1.58;
      max-width: 58ch;
    }

    .ci-tam-ed-section {
      border-top: 1px solid #DDE3EF;
      padding-top: 26px;
    }

    /* Bloque 01: El contexto (4 columnas igualadas en altura: 1 editorial + 3 tarjetas alineadas) */
    .ci-tam-ed-context {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
      gap: 18px;
      align-items: stretch;
    }

    .ci-tam-ed-context--no-kpi {
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
    }

    .ci-tam-ed-context-main {
      display: flex;
      flex-direction: column;
      padding-right: 6px;
    }

    .ci-tam-ed-trait-col {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 20px;
      border-radius: 16px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      box-sizing: border-box;
      height: 100%;
      min-width: 0;
    }

    .ci-tam-ed-trait-icon {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: #EEF0FF;
      color: #5466FD;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 4px;
    }

    .ci-tam-ed-trait-icon mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
    }

    .ci-tam-ed-trait-title {
      font-size: 13px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.32;
    }

    .ci-tam-ed-trait-desc {
      font-size: 12px;
      font-weight: 400;
      color: #475569;
      line-height: 1.48;
    }

    .ci-tam-v2-pop-box {
      padding: 20px;
      border-radius: 16px;
      background: #071A52;
      color: #FFFFFF;
      display: flex;
      flex-direction: column;
      gap: 2px;
      box-sizing: border-box;
      height: 100%;
      min-width: 0;
    }

    .ci-tam-v2-pop-num {
      font-size: clamp(1.3rem, 1.05rem + 0.5vw, 1.65rem);
      font-weight: 500;
      line-height: 1.08;
      color: #AEF366;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
    }

    .ci-tam-v2-pop-unit {
      font-size: 13px;
      font-weight: 500;
      color: #FFFFFF;
      margin-top: 2px;
    }

    .ci-tam-v2-pop-label {
      font-size: 11.5px;
      font-weight: 400;
      color: rgba(255, 255, 255, 0.86);
      margin-top: 2px;
      line-height: 1.3;
    }

    .ci-tam-v2-pop-note {
      font-size: 10.5px;
      font-weight: 400;
      color: rgba(255, 255, 255, 0.64);
      line-height: 1.35;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
    }

    /* Bloque 02: La conexión con la campaña (recuadro blanco único con 2 columnas internas) */
    .ci-tam-ed-connection {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(260px, 0.8fr);
      gap: 28px;
      align-items: center;
      padding: 24px 28px;
      border-radius: 18px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
    }

    .ci-tam-ed-conn-copy {
      display: flex;
      flex-direction: column;
    }

    .ci-tam-ed-meta-line {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 12px;
      margin-top: 16px;
      padding-top: 12px;
      border-top: 1px solid #E5EAF4;
      font-size: 12px;
      font-weight: 500;
      color: #64748B;
    }

    .ci-tam-ed-meta-line span + span::before {
      content: '·';
      margin-right: 12px;
      color: #94A3B8;
    }

    .ci-tam-ed-evidence-unit {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ci-tam-ed-frame-wrap {
      width: 100%;
      max-height: 156px;
      aspect-ratio: 16 / 9;
      border-radius: 12px;
      overflow: hidden;
      background: #071A52;
    }

    .ci-tam-ed-frame-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .ci-tam-ed-frame-caption {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .ci-tam-v2-finding-kicker {
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #5466FD;
    }

    .ci-tam-v2-finding-text {
      margin: 0;
      font-size: 13px;
      color: #334155;
      line-height: 1.48;
    }

    /* Bloque 03: Evidencia territorial (65% mapa + 35% lista lateral de ubicaciones) */
    .ci-tam-ed-evidence {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .ci-tam-ed-evidence-head {
      display: flex;
      flex-direction: column;
    }

    .ci-tam-ed-map-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.85fr) minmax(240px, 1fr);
      gap: 24px;
      align-items: stretch;
    }

    .ci-tam-v2-map-box {
      position: relative;
      width: 100%;
      min-height: 290px;
      border-radius: 16px;
      overflow: hidden;
      background: #071A52;
      box-shadow: 0 10px 26px rgba(7, 26, 82, 0.12);
    }

    .ci-tam-ed-locations {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 18px 20px;
      border-radius: 16px;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
    }

    .ci-tam-ed-loc-head {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #5466FD;
    }

    .ci-tam-ed-loc-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
    }

    .ci-tam-ed-loc-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 0;
      border-bottom: 1px solid #EEF2F7;
      font-size: 12.5px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.35;
    }

    .ci-tam-ed-loc-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .ci-tam-ed-loc-item mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      color: #5466FD;
    }

    .ci-tam-map-box {
      position: relative;
      width: 100%;
      height: 250px;
      border-radius: 14px;
      overflow: hidden;
      background: #071A52;
    }

    .ci-tam-map-svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .ci-tam-map-pin {
      position: absolute;
      transform: translate(-50%, -50%);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      opacity: 0.55;
    }

    .ci-tam-map-pin--active {
      opacity: 1;
      z-index: 2;
    }

    .ci-tam-pin-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #AEF366;
      border: 2px solid #071A52;
      box-shadow: 0 0 0 4px rgba(174, 243, 102, 0.28);
    }

    .ci-tam-pin-tag {
      padding: 3px 9px;
      border-radius: 9999px;
      background: #AEF366;
      color: #071A52;
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
    }

    /* Footer */
    .ci-tam-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-top: 8px;
      border-top: 1px solid #E2E8F0;
      flex-wrap: wrap;
    }

    .ci-tam-primary-btn,
    .ci-tam-secondary-btn,
    .ci-tam-ghost-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 42px;
      padding: 0 20px;
      border-radius: 9999px;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
    }

    .ci-tam-primary-btn {
      background: linear-gradient(135deg, #4B5DF0 0%, #6E56F5 100%);
      color: #FFFFFF;
      border: none;
      box-shadow: 0 6px 18px rgba(84, 101, 255, 0.24);
    }

    .ci-tam-primary-btn:hover {
      background: linear-gradient(135deg, #3E50E3 0%, #5F46EB 100%);
    }

    .ci-tam-secondary-btn {
      background: #FFFFFF;
      color: #071A52;
      border: 1px solid #CBD5E1;
    }

    .ci-tam-secondary-btn:hover {
      background: #F1F5F9;
    }

    .ci-tam-ghost-btn {
      background: transparent;
      color: #071A52;
      border: 1px solid transparent;
    }

    .ci-tam-ghost-btn:hover {
      background: #EEF0FF;
      color: #5465FF;
    }

    .ci-tam-primary-btn mat-icon,
    .ci-tam-secondary-btn mat-icon,
    .ci-tam-ghost-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    @media (max-width: 1024px) {
      .ci-tam-showcase-grid,
      .ci-tam-ed-context,
      .ci-tam-ed-context--no-kpi,
      .ci-tam-ed-connection,
      .ci-tam-ed-map-layout,
      .ci-tam-mosaic-frame {
        grid-template-columns: 1fr;
        grid-template-rows: auto;
      }

      .ci-tam-ed-trait-col {
        height: auto;
      }

      .ci-tam-v2-pop-box {
        height: auto;
      }

      .ci-tam-ed-connection {
        padding: 20px;
      }

      .ci-tam-v2-map-box {
        min-height: 240px;
      }

      .ci-tam-mosaic-video,
      .ci-tam-mosaic-message,
      .ci-tam-mosaic-action {
        grid-column: 1;
        grid-row: auto;
      }

      .ci-tam-mosaic-video {
        min-height: 200px;
      }

      .ci-tam-sim-frame {
        min-height: 300px;
      }
    }

    @media (max-width: 639px) {
      .ci-tam-backdrop {
        padding: 0;
      }

      .ci-tam-shell {
        width: 100vw;
        height: 100vh;
        border-radius: 0;
      }

      .ci-tam-header,
      .ci-tam-stepper {
        padding: 12px 16px;
      }

      .ci-tam-header-right {
        padding-left: 8px;
        border-left: none;
      }

      .ci-tam-body {
        padding: 18px 16px 24px;
      }

      .ci-tam-select {
        min-width: 0;
        max-width: 180px;
      }

      .ci-tam-canvas-overlay-box {
        width: 100%;
      }

      .ci-tam-footer {
        flex-direction: column;
        align-items: stretch;
      }

      .ci-tam-primary-btn,
      .ci-tam-secondary-btn,
      .ci-tam-ghost-btn {
        justify-content: center;
      }
    }
  `],
})
export class TerritoryAdaptationModalComponent implements OnChanges {
  @Input() territories: TerritoryAdaptationItem[] = [];
  @Input() selectedOrigIdx = 0;
  @Input() brandName = '';
  @Input() campaignName = '';
  @Input() market = '';
  @Input() objective = '';
  @Input() audience = '';
  @Input() videoThumbnail = '';
  @Input() mapMarkers: TerritoryMapPin[] = [];

  @Output() selectTerritory = new EventEmitter<number>();
  @Output() close = new EventEmitter<void>();

  activeView: 'adaptation' | 'backing' = 'adaptation';
  selectorOpen = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedOrigIdx'] && !changes['selectedOrigIdx'].firstChange) {
      this.activeView = 'adaptation';
      this.selectorOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectorOpen) {
      this.selectorOpen = false;
      return;
    }
    this.close.emit();
  }

  get currentListIndex(): number {
    const idx = this.territories.findIndex(t => t.origIdx === this.selectedOrigIdx);
    return idx >= 0 ? idx : 0;
  }

  get currentItem(): TerritoryAdaptationItem | null {
    return this.territories[this.currentListIndex] || null;
  }

  get positionLabel(): string {
    return `${this.pad(this.currentListIndex + 1)} DE ${this.pad(this.territories.length)}`;
  }

  get formatIconName(): string {
    const map: Record<FormatSimulationKind, string> = {
      canvas: 'dashboard',
      'overlay-bar': 'view_stream',
      'overlay-card': 'view_carousel',
      'overlay-qr': 'qr_code_2',
      'end-card': 'smart_display',
    };
    return map[this.simulationKind] || 'dashboard';
  }

  pad(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }

  setView(view: 'adaptation' | 'backing'): void {
    this.activeView = view;
  }

  selectFromMenu(origIdx: number): void {
    this.selectorOpen = false;
    this.activeView = 'adaptation';
    this.selectTerritory.emit(origIdx);
  }

  stepAdaptation(delta: number): void {
    const nextIdx = this.currentListIndex + delta;
    if (nextIdx >= 0 && nextIdx < this.territories.length) {
      this.activeView = 'adaptation';
      this.selectTerritory.emit(this.territories[nextIdx].origIdx);
    }
  }

  nextOrWrapAdaptation(): void {
    if (this.territories.length <= 1) return;
    const nextIdx = (this.currentListIndex + 1) % this.territories.length;
    this.activeView = 'adaptation';
    this.selectTerritory.emit(this.territories[nextIdx].origIdx);
  }

  private get primaryOpportunity(): any {
    const ter = this.currentItem?.territory;
    return ter?.oportunidades?.[0] || ter?.oportunidades_creativas?.[0] || null;
  }

  private get primaryAdaptation(): any {
    const ter = this.currentItem?.territory;
    return ter?.adaptaciones?.[0] || ter?.creative_adaptation || null;
  }

  get contextMetaLine(): string {
    return [this.brandName?.trim(), this.campaignName?.trim(), this.currentItem?.location || this.market?.trim()]
      .filter(Boolean)
      .join(' · ');
  }

  get visualFrameUrl(): string {
    return this.videoThumbnail || '';
  }

  get rawFormatId(): string {
    return String(this.primaryAdaptation?.formato || this.primaryAdaptation?.selected_format || '').trim();
  }

  get formatDisplayLabel(): string {
    return formatCommercialFormatName(this.rawFormatId);
  }

  get formatExplanation(): string {
    return getFormatCommercialDescription(this.rawFormatId);
  }

  get simulationKind(): FormatSimulationKind {
    return getFormatSimulationKind(this.rawFormatId);
  }

  get creativeFocus(): string {
    const ad = this.primaryAdaptation;
    return (ad?.titulo || this.primaryOpportunity?.titulo || '').trim();
  }

  get creativeHeadline(): string {
    const ad = this.primaryAdaptation;
    if (ad?.copy) return String(ad.copy).trim();
    const desc = String(ad?.descripcion || '');
    const copyMatch = desc.match(/Copy:\s*[“"]([^”"]+)[”"]/i);
    if (copyMatch?.[1]) return copyMatch[1].trim();
    return (ad?.titulo || '').trim();
  }

  get ctaText(): string {
    const ad = this.primaryAdaptation;
    if (ad?.cta) return String(ad.cta).trim();
    const desc = String(ad?.descripcion || '');
    const ctaMatch = desc.match(/CTA:\s*([^·\n]+)/i);
    if (ctaMatch?.[1]) return ctaMatch[1].trim();
    return '';
  }

  get shortProposalLead(): string {
    return (this.primaryOpportunity?.oportunidad || this.primaryOpportunity?.descripcion || '').trim();
  }

  get secondaryAdLine(): string {
    return (this.primaryOpportunity?.titulo || '').trim();
  }

  get brandValueCopy(): string {
    const desc = String(this.primaryAdaptation?.descripcion || '');
    const parts = desc.split('·').map(p => p.trim()).filter(Boolean);
    const rationale = parts.find(p => !/^Copy:/i.test(p) && !/^CTA:/i.test(p));
    return rationale || (this.primaryOpportunity?.descripcion || '').trim();
  }

  get formattedEstimatedPopulation(): string {
    const pop = this.currentItem?.estimatedPopulation;
    if (!pop || pop <= 0) return '';
    return Math.round(pop).toLocaleString('es-MX');
  }

  get territoryInsightText(): string {
    const ter = this.currentItem?.territory;
    return (this.primaryOpportunity?.insight || ter?.resumen || '').trim();
  }

  get territoryTraitItems(): Array<{ title: string; description: string }> {
    const ter = this.currentItem?.territory;
    const raw = ter?.caracteristicas_clave || ter?.indicadores_cualitativos || [];
    if (!Array.isArray(raw)) return [];
    return raw
      .slice(0, 3)
      .map((item: any) => {
        if (typeof item === 'string') {
          const clean = item.trim();
          const idx = clean.indexOf(':');
          if (idx > 0 && idx < 48) {
            return {
              title: clean.slice(0, idx).trim(),
              description: clean.slice(idx + 1).trim(),
            };
          }
          return { title: clean, description: '' };
        }
        if (item && typeof item === 'object') {
          const title = String(item.titulo || item.nombre || item.label || '').trim();
          const description = String(item.descripcion || item.detalle || item.valor || '').trim();
          return { title: title || description, description: title ? description : '' };
        }
        return { title: '', description: '' };
      })
      .filter(t => !!t.title);
  }

  get territoryHighlights(): string[] {
    const ter = this.currentItem?.territory;
    const raw = ter?.caracteristicas_clave || ter?.indicadores_cualitativos || [];
    if (!Array.isArray(raw)) return [];
    return raw
      .slice(0, 3)
      .map((item: any) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          const title = String(item.titulo || item.nombre || item.label || '').trim();
          const desc = String(item.descripcion || item.detalle || item.valor || '').trim();
          if (title && desc) return `${title}: ${desc}`;
          return title || desc;
        }
        return '';
      })
      .filter(Boolean);
  }

  get campaignRelevanceText(): string {
    return (this.primaryOpportunity?.hallazgo || this.primaryOpportunity?.oportunidad || '').trim();
  }

  get videoEvidenceText(): string {
    const ev = this.primaryOpportunity?.evidencia;
    if (!ev) return '';
    if (typeof ev === 'string') return ev.trim();
    return String(ev.descripcion || ev.escena || '').trim();
  }
}
