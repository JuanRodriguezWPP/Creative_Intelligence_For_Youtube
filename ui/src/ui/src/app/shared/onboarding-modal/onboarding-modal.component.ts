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

export type OnboardingNavTarget = 'new-analysis' | 'my-analyses' | 'knowledge';

@Component({
  selector: 'ci-onboarding-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open) {
      <div
        class="ci-ob-backdrop"
        (click)="closeModal()"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ci-ob-title">
        <div class="ci-ob-card" (click)="$event.stopPropagation()">
          <!-- ── HEADER ── -->
          <header class="ci-ob-header">
            <div class="ci-ob-brand">
              <span class="ci-ob-pill">Creative Intelligence</span>
              <span class="ci-ob-product">Advanced TV</span>
              <span class="ci-ob-env">Entorno YouTube</span>
            </div>

            <div class="ci-ob-header-right">
              <span class="ci-ob-step-counter">0{{ currentIndex + 1 }} / 0{{ totalScreens }}</span>
              <button
                type="button"
                class="ci-ob-close"
                (click)="closeModal()"
                aria-label="Cerrar guía">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
                </svg>
              </button>
            </div>
          </header>

          <!-- ── BODY (5 COMPOSICIONES EDITORIALES DIFERENCIADAS) ── -->
          <div class="ci-ob-body">
            <!-- PANTALLA 01 · Editorial dividida 50/50 -->
            @if (currentIndex === 0) {
              <div class="ci-ob-s1">
                <div class="ci-ob-s1-copy">
                  <span class="ci-ob-kicker">01 · BIENVENIDO A CREATIVE INTELLIGENCE</span>
                  <h2 id="ci-ob-title" class="ci-ob-title ci-ob-title--lg">
                    Transforma tus vídeos en inteligencia creativa y territorial.
                  </h2>
                  <p class="ci-ob-lead">
                    Creative Intelligence analiza tus piezas audiovisuales, identifica señales creativas y las conecta con información territorial para descubrir oportunidades de adaptación contextual.
                  </p>
                  <p class="ci-ob-subtext">
                    Una solución que transforma el análisis audiovisual y geográfico en conocimiento para orientar las decisiones creativas.
                  </p>

                  <ul class="ci-ob-s1-attrs">
                    <li><span class="ci-ob-lime-bar"></span><span>Análisis audiovisual mediante metodología ABCD.</span></li>
                    <li><span class="ci-ob-lime-bar"></span><span>Inteligencia territorial basada en GeoKeys y Geo Intelligence.</span></li>
                    <li><span class="ci-ob-lime-bar"></span><span>Oportunidades y propuestas de adaptación contextualizadas.</span></li>
                  </ul>
                </div>

                <div class="ci-ob-s1-visual">
                  <div class="ci-ob-s1-main-img">
                    <img
                      src="assets/onboarding/report_real_preview.png"
                      alt="Vista previa del ecosistema Creative Intelligence" />
                    <span class="ci-ob-float-tag">Reporte Advanced TV</span>
                  </div>
                  <div class="ci-ob-s1-sub-row">
                    <div class="ci-ob-s1-sub-img">
                      <img src="assets/horizontal.mp4--1234567890123--abcdef/av_segments_cuts/1.jpg" alt="Análisis ABCD" />
                      <span>ABCD</span>
                    </div>
                    <div class="ci-ob-s1-sub-img">
                      <img src="assets/territories/cdmx_territory.png" alt="Geo Intelligence" />
                      <span class="lime">Geo Intelligence</span>
                    </div>
                  </div>
                </div>
              </div>
            }

            <!-- PANTALLA 02 · Visual panorámica (Vídeo + Timeline + Secuencia ABCD) -->
            @if (currentIndex === 1) {
              <div class="ci-ob-s2">
                <div class="ci-ob-head-row">
                  <div>
                    <span class="ci-ob-kicker">02 · CÓMO FUNCIONA EL ANÁLISIS</span>
                    <h2 id="ci-ob-title" class="ci-ob-title">
                      De tu vídeo a una lectura estructurada de su potencial creativo.
                    </h2>
                    <p class="ci-ob-lead">
                      La plataforma analiza el contenido audiovisual mediante la metodología ABCD de YouTube, examinando cuatro dimensiones sobre segmentos reales del vídeo para estructurar un diagnóstico creativo.
                    </p>
                  </div>
                  <span class="ci-ob-badge-subtle">Ejemplo ilustrativo</span>
                </div>

                <!-- Tira panorámica de fotogramas reales -->
                <div class="ci-ob-s2-filmstrip">
                  @for (frame of abcdFrames; track frame.img; let i = $index) {
                    <figure class="ci-ob-s2-frame">
                      <div class="ci-ob-s2-img-wrap">
                        <img [src]="frame.img" [alt]="frame.alt" />
                        <span class="ci-ob-s2-time">{{ frame.time }}</span>
                      </div>
                      <div class="ci-ob-s2-seg-bar" [class.active]="i === 0" [class.lime]="i === 3"></div>
                    </figure>
                  }
                </div>

                <!-- Secuencia conectada de las 4 dimensiones ABCD (sin tarjetas repetitivas) -->
                <div class="ci-ob-s2-rail">
                  <div class="ci-ob-s2-rail-line" aria-hidden="true"></div>
                  <div class="ci-ob-s2-dim">
                    <span class="ci-ob-s2-letter">A</span>
                    <strong>Attention</strong>
                    <span>Atención</span>
                  </div>
                  <div class="ci-ob-s2-dim">
                    <span class="ci-ob-s2-letter">B</span>
                    <strong>Branding</strong>
                    <span>Presencia e integración de marca</span>
                  </div>
                  <div class="ci-ob-s2-dim">
                    <span class="ci-ob-s2-letter">C</span>
                    <strong>Connection</strong>
                    <span>Conexión con la audiencia</span>
                  </div>
                  <div class="ci-ob-s2-dim">
                    <span class="ci-ob-s2-letter ci-ob-s2-letter--lime">D</span>
                    <strong>Direction</strong>
                    <span>Dirección y orientación del mensaje</span>
                  </div>
                </div>
              </div>
            }

            <!-- PANTALLA 03 · Diagrama de proceso territorial en 3 capas -->
            @if (currentIndex === 2) {
              <div class="ci-ob-s3">
                <div class="ci-ob-head-row">
                  <div>
                    <span class="ci-ob-kicker">03 · INTELIGENCIA TERRITORIAL</span>
                    <h2 id="ci-ob-title" class="ci-ob-title">
                      Cada territorio aporta un contexto diferente.
                    </h2>
                    <p class="ci-ob-lead">
                      Creative Intelligence incorpora información geográfica para comprender las características de los territorios y relacionarlas con los hallazgos audiovisuales.
                    </p>
                  </div>
                  <span class="ci-ob-badge-subtle">Ejemplo conceptual</span>
                </div>

                <!-- Flujo horizontal de 3 capas conectadas -->
                <div class="ci-ob-s3-flow">
                  <div class="ci-ob-s3-step">
                    <span class="ci-ob-s3-num">01</span>
                    <h3>GeoKeys / Precision Targeting</h3>
                    <p>Identificación y organización de unidades geográficas mediante hexágonos H3, con posibilidad de exportación CSV.</p>
                  </div>

                  <span class="ci-ob-s3-arrow" aria-hidden="true">→</span>

                  <div class="ci-ob-s3-step">
                    <span class="ci-ob-s3-num">02</span>
                    <h3>Geo Intelligence</h3>
                    <p>Enriquecimiento del contexto territorial mediante información de Overture Maps.</p>
                  </div>

                  <span class="ci-ob-s3-arrow" aria-hidden="true">→</span>

                  <div class="ci-ob-s3-step ci-ob-s3-step--accent">
                    <span class="ci-ob-s3-num ci-ob-s3-num--lime">03</span>
                    <h3>Oportunidad creativa</h3>
                    <p>Cruce entre el contexto del territorio y los hallazgos del vídeo para identificar posibilidades de adaptación contextual.</p>
                  </div>
                </div>

                <!-- Soporte visual de territorios reales -->
                <div class="ci-ob-s3-territories">
                  <div class="ci-ob-s3-ter-item">
                    <img src="assets/territories/cdmx_territory.png" alt="Ejemplo conceptual CDMX" />
                    <span>CDMX</span>
                  </div>
                  <div class="ci-ob-s3-ter-item">
                    <img src="assets/territories/monterrey_territory.png" alt="Ejemplo conceptual Monterrey" />
                    <span>Monterrey</span>
                  </div>
                  <div class="ci-ob-s3-ter-item">
                    <img src="assets/territories/guadalajara_territory.png" alt="Ejemplo conceptual Guadalajara" />
                    <span>Guadalajara</span>
                  </div>
                </div>

                <p class="ci-ob-footnote">
                  La población adulta potencial estimada no representa alcance real. Las propuestas derivan del análisis y quedan sujetas a evaluación y aprobación.
                </p>
              </div>
            }

            <!-- PANTALLA 04 · Vista previa de producto (REPORTE REAL PROTAGONISTA) -->
            @if (currentIndex === 3) {
              <div class="ci-ob-s4">
                <div class="ci-ob-s4-top">
                  <span class="ci-ob-kicker">04 · TU REPORTE DE INTELIGENCIA CREATIVA</span>
                  <h2 id="ci-ob-title" class="ci-ob-title">
                    De los hallazgos a las oportunidades de adaptación.
                  </h2>
                  <p class="ci-ob-lead">
                    El reporte reúne la inteligencia audiovisual y territorial en una lectura estructurada que permite comprender qué se identificó, por qué es relevante y qué posibilidades de adaptación pueden explorarse.
                  </p>
                </div>

                <!-- Showcase asimétrico: captura real amplia + índice editorial integrado -->
                <div class="ci-ob-s4-showcase">
                  <div class="ci-ob-s4-preview">
                    <img
                      src="assets/onboarding/report_real_preview.png"
                      alt="Captura real del reporte Creative Intelligence Advanced TV" />
                    <div class="ci-ob-s4-callouts">
                      <span>01 · Inteligencia territorial</span>
                      <span>02 · Diagnóstico ABCD</span>
                      <span class="lime">03 · Testing Framework</span>
                    </div>
                  </div>

                  <div class="ci-ob-s4-index">
                    <div class="ci-ob-s4-sec">
                      <span class="ci-ob-s4-num">01</span>
                      <div>
                        <h3>Inteligencia territorial y oportunidades</h3>
                        <p>Territorios analizados, contexto geográfico y oportunidades identificadas desde los hallazgos del vídeo.</p>
                      </div>
                    </div>

                    <div class="ci-ob-s4-sec">
                      <span class="ci-ob-s4-num">02</span>
                      <div>
                        <h3>Diagnóstico Creativo ABCD</h3>
                        <p>Evaluación de la pieza audiovisual, sus cuatro dimensiones e interpretación de fortalezas y oportunidades.</p>
                      </div>
                    </div>

                    <div class="ci-ob-s4-sec">
                      <span class="ci-ob-s4-num">03</span>
                      <div>
                        <h3>Plan de validación</h3>
                        <p>Testing Framework (CREATE, TEST, MEASURE y LEARN) para orientar el aprendizaje de futuras decisiones.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Cadena de trazabilidad visual conectada -->
                <div class="ci-ob-s4-trace">
                  <div class="ci-ob-s4-chain">
                    <span class="node">Evidencia audiovisual</span>
                    <span class="sep">→</span>
                    <span class="node">Hallazgo</span>
                    <span class="sep">→</span>
                    <span class="node">Insight territorial</span>
                    <span class="sep">→</span>
                    <span class="node">Oportunidad creativa</span>
                    <span class="sep">→</span>
                    <span class="node node--lime">Propuesta</span>
                  </div>
                  <p class="ci-ob-footnote">
                    Las propuestas son recomendaciones sujetas a evaluación y aprobación. No implican producción ni activación automática.
                  </p>
                </div>
              </div>
            }

            <!-- PANTALLA 05 · Cierre con accesos diferenciados (Asimétrico 1 + 2) -->
            @if (currentIndex === 4) {
              <div class="ci-ob-s5">
                <div class="ci-ob-s4-top">
                  <span class="ci-ob-kicker">05 · EMPIEZA A EXPLORAR</span>
                  <h2 id="ci-ob-title" class="ci-ob-title">
                    La inteligencia empieza con una nueva perspectiva.
                  </h2>
                  <p class="ci-ob-lead">
                    Ya conoces cómo Creative Intelligence conecta el análisis audiovisual, el contexto territorial y las oportunidades de adaptación. Ahora puedes comenzar tu propio análisis o explorar los resultados disponibles.
                  </p>
                </div>

                <div class="ci-ob-s5-grid">
                  <!-- Acción principal destacada -->
                  <button
                    type="button"
                    class="ci-ob-s5-primary"
                    (click)="goToSection('new-analysis')">
                    <span class="ci-ob-s5-badge">Acción principal</span>
                    <h3>Nuevo análisis</h3>
                    <p>Configura una campaña, selecciona el mercado, incorpora el contexto y carga o reutiliza una pieza audiovisual y sus GeoKeys.</p>
                    <span class="ci-ob-s5-cta">Iniciar nuevo análisis →</span>
                  </button>

                  <!-- Dos accesos secundarios apilados -->
                  <div class="ci-ob-s5-secondary-col">
                    <button
                      type="button"
                      class="ci-ob-s5-secondary"
                      (click)="goToSection('my-analyses')">
                      <div class="ci-ob-s5-sec-copy">
                        <span class="ci-ob-s5-sec-kicker">02 · Historial</span>
                        <h3>Mis análisis</h3>
                        <p>Consulta tus corridas anteriores y recupera vídeos para nuevos análisis.</p>
                      </div>
                      <span class="ci-ob-s5-arrow" aria-hidden="true">→</span>
                    </button>

                    <button
                      type="button"
                      class="ci-ob-s5-secondary"
                      (click)="goToSection('knowledge')">
                      <div class="ci-ob-s5-sec-copy">
                        <span class="ci-ob-s5-sec-kicker">03 · Biblioteca</span>
                        <h3>Knowledge</h3>
                        <p>Explora la metodología ABCD, GeoKeys, Inteligencia Territorial y la biblioteca de formatos.</p>
                      </div>
                      <span class="ci-ob-s5-arrow" aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>

                <div class="ci-ob-s5-closing">
                  <span class="ci-ob-lime-bar"></span>
                  <span>De la inteligencia territorial a las oportunidades de adaptación creativa.</span>
                </div>
              </div>
            }
          </div>

          <!-- ── FOOTER DE NAVEGACIÓN ── -->
          <footer class="ci-ob-footer">
            <div class="ci-ob-footer-left">
              <div class="ci-ob-dots" role="tablist" aria-label="Pantallas de la guía">
                @for (idx of screenIndices; track idx) {
                  <button
                    type="button"
                    role="tab"
                    class="ci-ob-dot"
                    [class.active]="idx === currentIndex"
                    [attr.aria-selected]="idx === currentIndex"
                    (click)="currentIndex = idx"
                    [attr.aria-label]="'Ir a la pantalla ' + (idx + 1)">
                  </button>
                }
              </div>

              @if (currentIndex < totalScreens - 1) {
                <button type="button" class="ci-ob-skip-btn" (click)="closeModal()">
                  Omitir
                </button>
              }
            </div>

            <div class="ci-ob-actions">
              @if (currentIndex < totalScreens - 1) {
                <button
                  type="button"
                  class="ci-btn-pill ci-btn-ghost ci-ob-btn"
                  [disabled]="currentIndex === 0"
                  (click)="prev()">
                  Anterior
                </button>
                <button
                  type="button"
                  class="ci-btn-pill ci-btn-hub ci-ob-btn"
                  (click)="next()">
                  Siguiente
                </button>
              } @else {
                <button
                  type="button"
                  class="ci-btn-pill ci-btn-ghost ci-ob-btn"
                  (click)="restart()">
                  Volver a ver la guía
                </button>
                <button
                  type="button"
                  class="ci-btn-pill ci-btn-hub ci-ob-btn ci-ob-btn--final"
                  (click)="closeModal()">
                  Empezar a explorar
                </button>
              }
            </div>
          </footer>
        </div>
      </div>
    }
  `,
  styles: [`
    .ci-ob-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1250;
      background: rgba(7, 26, 82, 0.42);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      box-sizing: border-box;
    }

    .ci-ob-card {
      width: 100%;
      max-width: 960px;
      height: min(676px, 92vh);
      background: #FFFFFF;
      border-radius: 24px;
      border: 1px solid #DDE3EF;
      box-shadow: 0 20px 56px -20px rgba(7, 26, 82, 0.22);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      font-family: var(--wpp-font-family, 'Inter', sans-serif);
      color: #071A52;
    }

    /* Header */
    .ci-ob-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 15px 28px;
      border-bottom: 1px solid #E7ECF4;
      background: #FFFFFF;
      flex-shrink: 0;
    }

    .ci-ob-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .ci-ob-pill {
      background: #AEF366;
      color: #071A52;
      font-size: 11.5px;
      font-weight: 500;
      padding: 4px 11px;
      border-radius: 9999px;
    }

    .ci-ob-product {
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-ob-env {
      font-size: 12px;
      font-weight: 400;
      color: #64748B;
      padding-left: 10px;
      border-left: 1px solid #DDE3EF;
    }

    .ci-ob-header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .ci-ob-step-counter {
      font-size: 12px;
      font-weight: 500;
      color: #64748B;
      font-variant-numeric: tabular-nums;
    }

    .ci-ob-close {
      width: 34px;
      height: 34px;
      border-radius: 9999px;
      border: 1px solid #DDE3EF;
      background: #FFFFFF;
      color: #475569;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .ci-ob-close:hover {
      background: #F4F6FB;
      color: #071A52;
    }

    /* Body */
    .ci-ob-body {
      flex: 1;
      overflow-y: auto;
      padding: 26px 32px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      box-sizing: border-box;
    }

    .ci-ob-kicker {
      display: block;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.08em;
      color: #5465FF;
      margin-bottom: 6px;
    }

    .ci-ob-title {
      margin: 0 0 8px;
      font-size: 23px;
      font-weight: 500;
      line-height: 1.2;
      letter-spacing: -0.02em;
      color: #071A52;
    }

    .ci-ob-title--lg {
      font-size: 26px;
      line-height: 1.16;
    }

    .ci-ob-lead {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      line-height: 1.55;
      color: #4B5568;
    }

    .ci-ob-subtext {
      margin: 8px 0 0;
      font-size: 12.5px;
      font-weight: 400;
      line-height: 1.5;
      color: #64748B;
    }

    .ci-ob-head-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .ci-ob-badge-subtle {
      font-size: 11px;
      font-weight: 500;
      padding: 3px 10px;
      border-radius: 9999px;
      background: #EEF0FF;
      color: #5465FF;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .ci-ob-lime-bar {
      width: 14px;
      height: 3px;
      border-radius: 9999px;
      background: #AEF366;
      flex-shrink: 0;
    }

    .ci-ob-footnote {
      margin: 0;
      font-size: 11.5px;
      font-weight: 400;
      color: #64748B;
      line-height: 1.45;
    }

    /* ── PANTALLA 01 · Editorial 50/50 ── */
    .ci-ob-s1 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      align-items: center;
    }

    .ci-ob-s1-attrs {
      list-style: none;
      margin: 18px 0 0;
      padding: 14px 0 0;
      border-top: 1px solid #EEF2F8;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }

    .ci-ob-s1-attrs li {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: #071A52;
    }

    .ci-ob-s1-visual {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .ci-ob-s1-main-img {
      position: relative;
      height: 230px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #DDE3EF;
      background: #F4F6FC;
    }

    .ci-ob-s1-main-img img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
    }

    .ci-ob-float-tag {
      position: absolute;
      left: 12px;
      bottom: 12px;
      padding: 4px 10px;
      border-radius: 9999px;
      background: rgba(7, 26, 82, 0.9);
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-ob-s1-sub-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .ci-ob-s1-sub-img {
      position: relative;
      height: 108px;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid #DDE3EF;
    }

    .ci-ob-s1-sub-img img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .ci-ob-s1-sub-img span {
      position: absolute;
      left: 8px;
      bottom: 8px;
      padding: 3px 9px;
      border-radius: 9999px;
      background: rgba(7, 26, 82, 0.88);
      color: #FFFFFF;
      font-size: 10.5px;
      font-weight: 500;
    }

    .ci-ob-s1-sub-img span.lime {
      background: #AEF366;
      color: #071A52;
    }

    /* ── PANTALLA 02 · Panorámica ABCD ── */
    .ci-ob-s2 {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    .ci-ob-s2-filmstrip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }

    .ci-ob-s2-frame {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ci-ob-s2-img-wrap {
      position: relative;
      height: 124px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #DDE3EF;
      background: #071A52;
    }

    .ci-ob-s2-img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .ci-ob-s2-time {
      position: absolute;
      right: 8px;
      bottom: 8px;
      padding: 2px 7px;
      border-radius: 6px;
      background: rgba(7, 26, 82, 0.85);
      color: #FFFFFF;
      font-size: 10.5px;
      font-variant-numeric: tabular-nums;
    }

    .ci-ob-s2-seg-bar {
      height: 5px;
      border-radius: 9999px;
      background: #CBD5E1;
    }

    .ci-ob-s2-seg-bar.active {
      background: #5465FF;
    }

    .ci-ob-s2-seg-bar.lime {
      background: #AEF366;
    }

    .ci-ob-s2-rail {
      position: relative;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      padding-top: 6px;
    }

    .ci-ob-s2-rail-line {
      position: absolute;
      top: 21px;
      left: 20px;
      right: 20px;
      height: 1px;
      background: #DDE3EF;
      z-index: 0;
    }

    .ci-ob-s2-dim {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-ob-s2-letter {
      width: 30px;
      height: 30px;
      border-radius: 9999px;
      background: #071A52;
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 4px;
    }

    .ci-ob-s2-letter--lime {
      background: #AEF366;
      color: #071A52;
    }

    .ci-ob-s2-dim strong {
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-ob-s2-dim span {
      font-size: 12px;
      color: #64748B;
      line-height: 1.4;
    }

    /* ── PANTALLA 03 · Diagrama de proceso territorial ── */
    .ci-ob-s3 {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .ci-ob-s3-flow {
      display: grid;
      grid-template-columns: 1fr auto 1fr auto 1fr;
      align-items: stretch;
      gap: 12px;
      padding: 16px 18px;
      background: #F7F8FC;
      border: 1px solid #DDE3EF;
      border-radius: 16px;
    }

    .ci-ob-s3-step {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .ci-ob-s3-num {
      display: inline-flex;
      align-self: flex-start;
      padding: 2px 8px;
      border-radius: 9999px;
      background: #EEF0FF;
      color: #5465FF;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-ob-s3-num--lime {
      background: #AEF366;
      color: #071A52;
    }

    .ci-ob-s3-step h3 {
      margin: 2px 0 0;
      font-size: 13.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-ob-s3-step p {
      margin: 0;
      font-size: 12px;
      color: #4B5568;
      line-height: 1.45;
    }

    .ci-ob-s3-arrow {
      display: flex;
      align-items: center;
      color: #94A3B8;
      font-size: 16px;
    }

    .ci-ob-s3-territories {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }

    .ci-ob-s3-ter-item {
      position: relative;
      height: 108px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #DDE3EF;
    }

    .ci-ob-s3-ter-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .ci-ob-s3-ter-item span {
      position: absolute;
      left: 10px;
      bottom: 8px;
      padding: 3px 9px;
      border-radius: 9999px;
      background: rgba(7, 26, 82, 0.88);
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 500;
    }

    /* ── PANTALLA 04 · Showcase del Reporte Real ── */
    .ci-ob-s4 {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ci-ob-s4-showcase {
      display: grid;
      grid-template-columns: 1.25fr 0.75fr;
      gap: 22px;
      align-items: center;
    }

    .ci-ob-s4-preview {
      position: relative;
      height: 244px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #DDE3EF;
      background: #F4F6FC;
    }

    .ci-ob-s4-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top left;
      display: block;
    }

    .ci-ob-s4-callouts {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 10px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .ci-ob-s4-callouts span {
      padding: 3px 9px;
      border-radius: 9999px;
      background: rgba(7, 26, 82, 0.9);
      color: #FFFFFF;
      font-size: 10.5px;
      font-weight: 500;
    }

    .ci-ob-s4-callouts span.lime {
      background: #AEF366;
      color: #071A52;
    }

    .ci-ob-s4-index {
      display: flex;
      flex-direction: column;
    }

    .ci-ob-s4-sec {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid #EEF2F8;
    }

    .ci-ob-s4-sec:first-child {
      padding-top: 0;
    }

    .ci-ob-s4-sec:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .ci-ob-s4-num {
      font-size: 11.5px;
      font-weight: 500;
      color: #5465FF;
      margin-top: 2px;
      flex-shrink: 0;
    }

    .ci-ob-s4-sec h3 {
      margin: 0 0 2px;
      font-size: 13px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-ob-s4-sec p {
      margin: 0;
      font-size: 11.5px;
      color: #4B5568;
      line-height: 1.4;
    }

    .ci-ob-s4-trace {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 10px;
      border-top: 1px solid #EEF2F8;
    }

    .ci-ob-s4-chain {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }

    .ci-ob-s4-chain .node {
      padding: 4px 10px;
      border-radius: 9999px;
      background: #F4F6FC;
      border: 1px solid #DDE3EF;
      color: #071A52;
      font-size: 11.5px;
      font-weight: 500;
    }

    .ci-ob-s4-chain .node--lime {
      background: #AEF366;
      border-color: #AEF366;
      color: #071A52;
    }

    .ci-ob-s4-chain .sep {
      color: #94A3B8;
      font-size: 12px;
    }

    /* ── PANTALLA 05 · Cierre asimétrico 1 + 2 ── */
    .ci-ob-s5 {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .ci-ob-s5-grid {
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      gap: 16px;
      align-items: stretch;
    }

    .ci-ob-s5-primary {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
      gap: 10px;
      padding: 22px 24px;
      background: #071A52;
      color: #FFFFFF;
      border: none;
      border-radius: 18px;
      font-family: inherit;
      cursor: pointer;
      transition: transform 150ms ease, opacity 150ms ease;
    }

    .ci-ob-s5-primary:hover {
      transform: translateY(-2px);
      opacity: 0.96;
    }

    .ci-ob-s5-badge {
      padding: 3px 10px;
      border-radius: 9999px;
      background: #AEF366;
      color: #071A52;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-ob-s5-primary h3 {
      margin: 2px 0 0;
      font-size: 18px;
      font-weight: 500;
      color: #FFFFFF;
    }

    .ci-ob-s5-primary p {
      margin: 0;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.8);
      line-height: 1.5;
      flex: 1;
    }

    .ci-ob-s5-cta {
      font-size: 13px;
      font-weight: 500;
      color: #AEF366;
      margin-top: 4px;
    }

    .ci-ob-s5-secondary-col {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .ci-ob-s5-secondary {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 16px 18px;
      background: #F7F8FC;
      border: 1px solid #DDE3EF;
      border-radius: 14px;
      text-align: left;
      font-family: inherit;
      cursor: pointer;
      transition: border-color 150ms ease, background-color 150ms ease;
    }

    .ci-ob-s5-secondary:hover {
      border-color: #5465FF;
      background: #FFFFFF;
    }

    .ci-ob-s5-sec-copy {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .ci-ob-s5-sec-kicker {
      font-size: 11px;
      font-weight: 500;
      color: #5465FF;
    }

    .ci-ob-s5-secondary h3 {
      margin: 0;
      font-size: 14.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-ob-s5-secondary p {
      margin: 0;
      font-size: 12px;
      color: #4B5568;
      line-height: 1.45;
    }

    .ci-ob-s5-arrow {
      font-size: 16px;
      color: #5465FF;
      flex-shrink: 0;
    }

    .ci-ob-s5-closing {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      font-weight: 500;
      color: #071A52;
    }

    /* Footer */
    .ci-ob-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 15px 28px;
      border-top: 1px solid #E7ECF4;
      background: #FAFBFD;
      flex-shrink: 0;
    }

    .ci-ob-footer-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .ci-ob-dots {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ci-ob-dot {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      border: none;
      padding: 0;
      background: #CBD5E1;
      cursor: pointer;
      transition: width 160ms ease, background-color 160ms ease;
    }

    .ci-ob-dot.active {
      width: 24px;
      background: #5465FF;
    }

    .ci-ob-skip-btn {
      background: transparent;
      border: none;
      padding: 4px 6px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      color: #64748B;
      cursor: pointer;
    }

    .ci-ob-skip-btn:hover {
      color: #071A52;
    }

    .ci-ob-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .ci-ob-btn {
      padding: 8px 18px;
      font-size: 13px;
      font-weight: 500;
    }

    .ci-ob-btn--final {
      padding: 9px 22px;
    }

    /* Responsive mobile */
    @media (max-width: 767px) {
      .ci-ob-backdrop {
        padding: 10px;
      }

      .ci-ob-card {
        height: min(94vh, 760px);
        border-radius: 18px;
      }

      .ci-ob-header {
        padding: 12px 16px;
      }

      .ci-ob-env {
        display: none;
      }

      .ci-ob-body {
        padding: 18px 16px;
        justify-content: flex-start;
      }

      .ci-ob-title,
      .ci-ob-title--lg {
        font-size: 20px;
      }

      .ci-ob-head-row {
        flex-direction: column;
        gap: 8px;
      }

      .ci-ob-s1,
      .ci-ob-s4-showcase,
      .ci-ob-s5-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .ci-ob-s1-main-img,
      .ci-ob-s4-preview {
        height: 180px;
      }

      .ci-ob-s2-filmstrip,
      .ci-ob-s2-rail {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .ci-ob-s2-rail-line {
        display: none;
      }

      .ci-ob-s3-flow {
        grid-template-columns: 1fr;
        gap: 10px;
      }

      .ci-ob-s3-arrow {
        display: none;
      }

      .ci-ob-s3-territories {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }

      .ci-ob-s3-ter-item {
        height: 82px;
      }

      .ci-ob-footer {
        padding: 12px 16px;
        flex-wrap: wrap;
        gap: 10px;
      }

      .ci-ob-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }
  `],
})
export class OnboardingModalComponent implements OnChanges {
  @Input() open = false;
  @Output() closed = new EventEmitter<void>();
  @Output() navigateSection = new EventEmitter<OnboardingNavTarget>();

  currentIndex = 0;
  readonly totalScreens = 5;
  readonly screenIndices = [0, 1, 2, 3, 4];

  readonly abcdFrames = [
    {
      img: 'assets/horizontal.mp4--1234567890123--abcdef/av_segments_cuts/1.jpg',
      time: '00:00',
      dim: 'Attention',
      alt: 'Fotograma ilustrativo 1 - Attention',
    },
    {
      img: 'assets/horizontal.mp4--1234567890123--abcdef/av_segments_cuts/2.jpg',
      time: '00:05',
      dim: 'Branding',
      alt: 'Fotograma ilustrativo 2 - Branding',
    },
    {
      img: 'assets/horizontal.mp4--1234567890123--abcdef/av_segments_cuts/3.jpg',
      time: '00:12',
      dim: 'Connection',
      alt: 'Fotograma ilustrativo 3 - Connection',
    },
    {
      img: 'assets/horizontal.mp4--1234567890123--abcdef/av_segments_cuts/4.jpg',
      time: '00:22',
      dim: 'Direction',
      alt: 'Fotograma ilustrativo 4 - Direction',
    },
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && this.open) {
      this.currentIndex = 0;
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.open) return;
    if (event.key === 'Escape') {
      this.closeModal();
    } else if (event.key === 'ArrowRight') {
      this.next();
    } else if (event.key === 'ArrowLeft') {
      this.prev();
    }
  }

  next(): void {
    if (this.currentIndex < this.totalScreens - 1) {
      this.currentIndex++;
    }
  }

  prev(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    }
  }

  restart(): void {
    this.currentIndex = 0;
  }

  goToSection(target: OnboardingNavTarget): void {
    this.navigateSection.emit(target);
    this.closeModal();
  }

  closeModal(): void {
    this.closed.emit();
  }
}
