import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';

export type KnowledgeTopic = 'landing' | 'abcd' | 'geokeys' | 'formats';

interface KnowledgeCategoryCard {
  id: Exclude<KnowledgeTopic, 'landing'>;
  num: string;
  title: string;
  shortTitle: string;
  summary: string;
  meta: string;
}

@Component({
  selector: 'ci-knowledge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="ci-know-page" aria-label="Knowledge y metodología">
      <!-- ═══ LANDING PRINCIPAL DE KNOWLEDGE (V2) ═══ -->
      @if (activeTopic === 'landing') {
        <header class="ci-page-header ci-know-landing-header">
          <div class="ci-page-header-copy">
            <span class="ci-page-eyebrow">Biblioteca metodológica · Creative Intelligence</span>
            <h1 class="ci-page-title">El marco detrás de cada decisión creativa</h1>
            <p class="ci-page-subtitle ci-know-landing-lead">
              Knowledge reúne los fundamentos de evaluación audiovisual, inteligencia territorial y formatos de adaptación que dan rigor y trazabilidad a Creative Intelligence · Advanced TV.
            </p>
          </div>
        </header>

        <!-- Diagrama visual editorial: Analizar → Contextualizar → Adaptar -->
        <section class="ci-know-flow" aria-label="Cómo se conectan las tres áreas de Knowledge">
          <div class="ci-know-flow-step">
            <div class="ci-know-flow-head">
              <span class="ci-know-flow-badge">01</span>
              <span class="ci-know-flow-verb">Analizar</span>
            </div>
            <p class="ci-know-flow-desc">Diagnóstico audiovisual ABCD sobre los segmentos reales de la pieza.</p>
          </div>

          <span class="ci-know-flow-arrow" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </span>

          <div class="ci-know-flow-step">
            <div class="ci-know-flow-head">
              <span class="ci-know-flow-badge">02</span>
              <span class="ci-know-flow-verb">Contextualizar</span>
            </div>
            <p class="ci-know-flow-desc">Cruce territorial P75/P50 con GeoKeys H3 y catálogo Overture Maps.</p>
          </div>

          <span class="ci-know-flow-arrow" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </span>

          <div class="ci-know-flow-step">
            <div class="ci-know-flow-head">
              <span class="ci-know-flow-badge ci-know-flow-badge--lime">03</span>
              <span class="ci-know-flow-verb">Adaptar</span>
            </div>
            <p class="ci-know-flow-desc">Propuestas de adaptación contextual respaldadas por la Biblioteca de Formatos.</p>
          </div>
        </section>

        <!-- Las 3 categorías principales -->
        <div class="ci-know-grid">
          @for (cat of categories; track cat.id) {
            <button
              type="button"
              class="ci-know-card"
              (click)="selectTopic(cat.id)">
              <div class="ci-know-card-top">
                <span class="ci-know-num">{{ cat.num }}</span>
                <span class="ci-know-icon" aria-hidden="true">
                  @switch (cat.id) {
                    @case ('abcd') {
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.4L22 12l-7.6 2.6L12 22l-2.4-7.4L2 12l7.6-2.6z"/></svg>
                    }
                    @case ('geokeys') {
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                    }
                    @case ('formats') {
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>
                    }
                  }
                </span>
              </div>

              <h2 class="ci-know-card-title">{{ cat.title }}</h2>
              <p class="ci-know-card-desc">{{ cat.summary }}</p>

              <div class="ci-know-card-footer">
                <span class="ci-know-card-meta">{{ cat.meta }}</span>
                <span class="ci-know-card-cta">
                  Explorar
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </span>
              </div>
            </button>
          }
        </div>

        <!-- Orientación editorial: ¿Por dónde empezar? -->
        <aside class="ci-know-start" aria-label="Orientación para nuevos usuarios">
          <div class="ci-know-start-head">
            <span class="ci-know-start-kicker">¿Por dónde empezar?</span>
            <p class="ci-know-start-sub">Elige el punto de partida según la consulta que necesites resolver en tu campaña.</p>
          </div>
          <div class="ci-know-start-links">
            <button type="button" class="ci-know-start-row" (click)="selectTopic('abcd')">
              <span class="ci-know-start-q">¿Cómo se evalúa la creatividad de mi video?</span>
              <span class="ci-know-start-a">Ver 01 · Metodología ABCD →</span>
            </button>
            <button type="button" class="ci-know-start-row" (click)="selectTopic('geokeys')">
              <span class="ci-know-start-q">¿Cómo se cruzan GeoKeys y oportunidades territoriales?</span>
              <span class="ci-know-start-a">Ver 02 · GeoKeys e Inteligencia Territorial →</span>
            </button>
            <button type="button" class="ci-know-start-row" (click)="selectTopic('formats')">
              <span class="ci-know-start-q">¿Qué formatos respaldan las propuestas de adaptación?</span>
              <span class="ci-know-start-a">Ver 03 · Biblioteca de Formatos →</span>
            </button>
          </div>
        </aside>
      }

      <!-- ═══ PÁGINAS INTERNAS DE CONTENIDO ═══ -->
      @if (activeTopic !== 'landing') {
        <!-- Barra de navegación interna: Volver + Miga de pan + Selector entre categorías -->
        <div class="ci-know-subnav">
          <div class="ci-know-subnav-left">
            <button type="button" class="ci-btn-pill ci-btn-ghost ci-know-back-btn" (click)="selectTopic('landing')">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
              <span>Volver a Knowledge</span>
            </button>

            <nav class="ci-know-breadcrumb" aria-label="Ruta de navegación">
              <button type="button" class="ci-know-bc-link" (click)="selectTopic('landing')">Knowledge</button>
              <span class="ci-know-bc-sep" aria-hidden="true">/</span>
              <span class="ci-know-bc-current">{{ currentCategory?.title }}</span>
            </nav>
          </div>

          <div class="ci-know-switcher" role="tablist" aria-label="Categorías de Knowledge">
            @for (cat of categories; track cat.id) {
              <button
                type="button"
                role="tab"
                class="ci-know-tab"
                [class.active]="activeTopic === cat.id"
                [attr.aria-selected]="activeTopic === cat.id"
                (click)="selectTopic(cat.id)">
                <span class="ci-know-tab-num">{{ cat.num }}</span>
                <span>{{ cat.shortTitle }}</span>
              </button>
            }
          </div>
        </div>

        <!-- ── 01 · METODOLOGÍA ABCD ── -->
        @if (activeTopic === 'abcd') {
          <article class="ci-know-article">
            <header class="ci-know-article-header">
              <span class="ci-know-article-num">01</span>
              <h1 class="ci-know-article-title">Metodología ABCD</h1>
              <p class="ci-know-article-lead">
                Marco de evaluación creativa audiovisual para YouTube que analiza la pieza a partir de sus segmentos reales (escenas, audio, transcripción y narrativa) según el objetivo de campaña.
              </p>
            </header>

            <section class="ci-know-section">
              <h2 class="ci-know-section-title">Las cuatro dimensiones creativas</h2>
              <p class="ci-know-section-desc">
                Cada dimensión evalúa señales observables en la pieza audiovisual para identificar fortalezas, áreas de oportunidad y recomendaciones vinculadas a escenas concretas.
              </p>

              <div class="ci-know-abcd-grid">
                <div class="ci-know-info-card">
                  <div class="ci-know-dim-head">
                    <span class="ci-know-dim-letter">A</span>
                    <div>
                      <h3>Attention (Atención)</h3>
                      <span>Apertura y retención inicial</span>
                    </div>
                  </div>
                  <p>Evalúa la capacidad de la pieza para captar y sostener la atención desde los primeros segundos mediante ritmo visual, encuadre, audio y gancho narrativo.</p>
                </div>

                <div class="ci-know-info-card">
                  <div class="ci-know-dim-head">
                    <span class="ci-know-dim-letter">B</span>
                    <div>
                      <h3>Branding (Marca)</h3>
                      <span>Presencia e integración de marca</span>
                    </div>
                  </div>
                  <p>Analiza la aparición temprana, claridad y consistencia de los códigos de marca (logo, producto, mención auditiva e identidad visual) a lo largo del video.</p>
                </div>

                <div class="ci-know-info-card">
                  <div class="ci-know-dim-head">
                    <span class="ci-know-dim-letter">C</span>
                    <div>
                      <h3>Connection (Conexión)</h3>
                      <span>Relevancia humana y narrativa</span>
                    </div>
                  </div>
                  <p>Examina cómo el relato conecta con la audiencia a través de personas, situaciones cotidianas, tono emocional y claridad del mensaje principal.</p>
                </div>

                <div class="ci-know-info-card">
                  <div class="ci-know-dim-head">
                    <span class="ci-know-dim-letter">D</span>
                    <div>
                      <h3>Direction (Dirección)</h3>
                      <span>Llamado a la acción y cierre</span>
                    </div>
                  </div>
                  <p>Verifica si la pieza orienta con claridad el siguiente paso esperado del espectador mediante CTA explícitos, cierre visual y coherencia con el objetivo.</p>
                </div>
              </div>
            </section>

            <section class="ci-know-section">
              <h2 class="ci-know-section-title">Objetivos de campaña soportados</h2>
              <div class="ci-know-pills-row">
                <div class="ci-know-obj-card">
                  <h3>Awareness</h3>
                  <p>Prioriza notoriedad, recuerdo de marca e impacto audiovisual temprano.</p>
                </div>
                <div class="ci-know-obj-card">
                  <h3>Consideration</h3>
                  <p>Evalúa demostración de producto, argumentos de valor y conexión con necesidades.</p>
                </div>
                <div class="ci-know-obj-card">
                  <h3>Action</h3>
                  <p>Enfatiza claridad de propuesta, urgencia y llamado a la acción explícito.</p>
                </div>
                <div class="ci-know-obj-card">
                  <h3>Shorts</h3>
                  <p>Adapta la lectura al ritmo vertical y consumo rápido de piezas breves.</p>
                </div>
              </div>
            </section>

            <section class="ci-know-callout">
              <span class="ci-know-callout-badge">Integridad del diagnóstico</span>
              <p>
                Los puntajes ABCD, el Creative Score y las evidencias temporales proceden directamente del procesamiento audiovisual. En la preparación de reportes para cliente, la capa editorial permite ajustar narrativa sin alterar métricas ni cálculos originales.
              </p>
            </section>
          </article>
        }

        <!-- ── 02 · GEOKEYS E INTELIGENCIA TERRITORIAL ── -->
        @if (activeTopic === 'geokeys') {
          <article class="ci-know-article">
            <header class="ci-know-article-header">
              <span class="ci-know-article-num">02</span>
              <h1 class="ci-know-article-title">GeoKeys e Inteligencia Territorial</h1>
              <p class="ci-know-article-lead">
                Metodología que cruza los GeoKeys de la campaña con el catálogo territorial de 68 columnas de Overture Maps para identificar oportunidades de personalización geográfica contextual.
              </p>
            </header>

            <section class="ci-know-section">
              <h2 class="ci-know-section-title">Modelo conceptual: tres capas diferenciadas</h2>
              <div class="ci-know-three-col">
                <div class="ci-know-info-card">
                  <span class="ci-know-card-kicker">Capa 1 · Segmentación</span>
                  <h3>GeoKeys · Precision Targeting</h3>
                  <p>
                    Corresponde a la dimensión geográfica de segmentación y activación mediante hexágonos H3, con exportación directa a CSV para Ad Server.
                  </p>
                </div>

                <div class="ci-know-info-card">
                  <span class="ci-know-card-kicker">Capa 2 · Contexto</span>
                  <h3>Geo Intelligence</h3>
                  <p>
                    Enriquece cada GeoKey con el catálogo territorial de 68 columnas de Overture Maps para caracterizar el entorno real de cada territorio.
                  </p>
                </div>

                <div class="ci-know-info-card">
                  <span class="ci-know-card-kicker">Capa 3 · Oportunidad</span>
                  <h3>Personalización contextual</h3>
                  <p>
                    Relaciona el contexto territorial con las escenas del video analizado por Compass para proponer adaptaciones creativas justificadas.
                  </p>
                </div>
              </div>
            </section>

            <section class="ci-know-section">
              <h2 class="ci-know-section-title">Motor estadístico determinista P75 / P50</h2>
              <div class="ci-know-info-card ci-know-info-card--wide">
                <p>
                  La clasificación territorial opera mediante un motor estadístico determinista basado en percentiles <strong>P75 / P50</strong>, sin pesos arbitrarios ni descarte de GeoKeys de la campaña. Esto garantiza trazabilidad completa entre los hexágonos cargados por el usuario y los territorios priorizados en el reporte.
                </p>
              </div>
            </section>

            <section class="ci-know-callout">
              <span class="ci-know-callout-badge">Datos, interpretaciones y limitaciones</span>
              <ul class="ci-know-list">
                <li><strong>Población potencial vs. alcance:</strong> las cifras territoriales representan población adulta potencial estimada en el área cubierta por los GeoKeys, no audiencia alcanzada ni impactada.</li>
                <li><strong>Análisis vs. propuesta vs. ejecución:</strong> el motor identifica hallazgos territoriales y sugiere propuestas de adaptación creativa; toda propuesta queda sujeta a evaluación, aprobación y posterior producción.</li>
              </ul>
            </section>
          </article>
        }

        <!-- ── 03 · BIBLIOTECA DE FORMATOS ── -->
        @if (activeTopic === 'formats') {
          <article class="ci-know-article">
            <header class="ci-know-article-header">
              <span class="ci-know-article-num">03</span>
              <h1 class="ci-know-article-title">Biblioteca de Formatos</h1>
              <p class="ci-know-article-lead">
                Catálogo de formatos creativos que respaldan las propuestas de adaptación territorial en Creative Intelligence · Advanced TV (YouTube).
              </p>
            </header>

            <section class="ci-know-section">
              <h2 class="ci-know-section-title">Formatos principales en Advanced TV</h2>
              <div class="ci-know-formats-grid">
                <div class="ci-know-format-card">
                  <div class="ci-know-format-preview ci-know-format-preview--bar" aria-hidden="true">
                    <div class="ci-kf-screen">
                      <div class="ci-kf-bar"><span>Mensaje territorial + CTA</span></div>
                    </div>
                  </div>
                  <div class="ci-know-format-body">
                    <span class="ci-know-format-tag">Formato oficial</span>
                    <h3>Formato Branded Bar</h3>
                    <p>Barra inferior o lateral integrada sobre el video máster que incorpora mensaje contextualizado por territorio, identidad de marca y llamado a la acción sin interrumpir la narrativa principal.</p>
                    <span class="ci-know-format-use">Aplicación: mensajes locales de alta legibilidad, beneficios territoriales y recordación de marca.</span>
                  </div>
                </div>

                <div class="ci-know-format-card">
                  <div class="ci-know-format-preview ci-know-format-preview--card" aria-hidden="true">
                    <div class="ci-kf-screen">
                      <div class="ci-kf-card"><span>Tarjeta interactiva</span></div>
                    </div>
                  </div>
                  <div class="ci-know-format-body">
                    <span class="ci-know-format-tag">Formato oficial</span>
                    <h3>Video Card</h3>
                    <p>Tarjeta contextual superpuesta en momentos clave del video para destacar una oferta, atributo o punto de interés relevante para el territorio seleccionado.</p>
                    <span class="ci-know-format-use">Aplicación: consideración de producto, refuerzo de propuesta de valor y redirección contextual.</span>
                  </div>
                </div>

                <div class="ci-know-format-card">
                  <div class="ci-know-format-preview ci-know-format-preview--qr" aria-hidden="true">
                    <div class="ci-kf-screen">
                      <div class="ci-kf-qr"><span>QR</span></div>
                    </div>
                  </div>
                  <div class="ci-know-format-body">
                    <span class="ci-know-format-tag">Formato oficial</span>
                    <h3>QR Code</h3>
                    <p>Integración de código QR escaneable en pantalla (ideal para entornos CTV / YouTube en televisor) conectado a una acción directa desde el dispositivo móvil del espectador.</p>
                    <span class="ci-know-format-use">Aplicación: conversión directa en pantalla grande, activación local y tráfico a landing territorial.</span>
                  </div>
                </div>
              </div>
            </section>

            <section class="ci-know-callout">
              <span class="ci-know-callout-badge">Ecosistema ampliado</span>
              <p>
                Adicionalmente, la referencia metodológica de Creative Intelligence contempla formatos complementarios como <strong>Canvas</strong> y <strong>Amplification</strong> para evoluciones futuras de adaptación creativa.
              </p>
            </section>
          </article>
        }
      }
    </section>
  `,
  styles: [`
    .ci-know-page {
      width: 100%;
      max-width: 1280px;
      margin: 0 auto;
      padding: 24px 0 56px;
      font-family: var(--wpp-font-family, 'Inter', sans-serif);
      color: #071A52;
      box-sizing: border-box;
    }

    /* Landing header & editorial flow diagram */
    .ci-know-landing-lead {
      max-width: 720px;
    }

    .ci-know-flow {
      display: grid;
      grid-template-columns: 1fr auto 1fr auto 1fr;
      align-items: center;
      gap: 14px;
      margin-top: 24px;
      padding: 18px 22px;
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid #DDE3EF;
      border-radius: 18px;
    }

    .ci-know-flow-step {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }

    .ci-know-flow-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ci-know-flow-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px 8px;
      border-radius: 9999px;
      background: #EEF0FF;
      color: #5465FF;
      font-size: 11px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
    }

    .ci-know-flow-badge--lime {
      background: rgba(174, 243, 102, 0.45);
      color: #071A52;
    }

    .ci-know-flow-verb {
      font-size: 14.5px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-know-flow-desc {
      margin: 0;
      font-size: 12.5px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.5;
    }

    .ci-know-flow-arrow {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #94A3B8;
      flex-shrink: 0;
    }

    /* Landing cards */
    .ci-know-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
      margin-top: 24px;
    }

    /* ¿Por dónde empezar? */
    .ci-know-start {
      margin-top: 28px;
      padding: 22px 24px;
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-left: 3px solid #AEF366;
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .ci-know-start-head {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-know-start-kicker {
      font-size: 14px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-know-start-sub {
      margin: 0;
      font-size: 13px;
      font-weight: 400;
      color: #64748B;
    }

    .ci-know-start-links {
      display: flex;
      flex-direction: column;
      border-top: 1px solid #EEF2F8;
    }

    .ci-know-start-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 12px 4px;
      background: transparent;
      border: none;
      border-bottom: 1px solid #EEF2F8;
      text-align: left;
      font-family: inherit;
      cursor: pointer;
      transition: background-color 140ms ease;
    }

    .ci-know-start-row:last-child {
      border-bottom: none;
      padding-bottom: 2px;
    }

    .ci-know-start-row:hover {
      background: #F8FAFC;
    }

    .ci-know-start-q {
      font-size: 13.5px;
      font-weight: 400;
      color: #071A52;
    }

    .ci-know-start-a {
      font-size: 12.5px;
      font-weight: 500;
      color: #5465FF;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .ci-know-card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 20px;
      padding: 24px;
      cursor: pointer;
      font-family: inherit;
      transition: border-color 160ms ease, transform 160ms ease;
    }

    .ci-know-card:hover {
      border-color: #5465FF;
      transform: translateY(-2px);
    }

    .ci-know-card-top {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .ci-know-num {
      font-size: 13px;
      font-weight: 500;
      color: #5465FF;
      font-variant-numeric: tabular-nums;
    }

    .ci-know-icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: #F4F6FC;
      color: #071A52;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .ci-know-card:hover .ci-know-icon {
      background: rgba(174, 243, 102, 0.35);
      color: #071A52;
    }

    .ci-know-card-title {
      margin: 0 0 8px;
      font-size: 18px;
      font-weight: 500;
      color: #071A52;
      line-height: 1.3;
    }

    .ci-know-card-desc {
      margin: 0 0 22px;
      font-size: 13.5px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.55;
      flex: 1;
    }

    .ci-know-card-footer {
      width: 100%;
      padding-top: 14px;
      border-top: 1px solid #EEF2F8;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .ci-know-card-meta {
      font-size: 12px;
      font-weight: 400;
      color: #64748B;
    }

    .ci-know-card-cta {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 13px;
      font-weight: 500;
      color: #5465FF;
    }

    /* Sub-navigation for inner pages */
    .ci-know-subnav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      padding: 12px 16px;
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 16px;
      margin-bottom: 28px;
    }

    .ci-know-subnav-left {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }

    .ci-know-back-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      font-size: 12.5px;
      font-weight: 500;
    }

    .ci-know-breadcrumb {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }

    .ci-know-bc-link {
      background: transparent;
      border: none;
      padding: 0;
      font-family: inherit;
      font-size: 13px;
      font-weight: 400;
      color: #64748B;
      cursor: pointer;
    }

    .ci-know-bc-link:hover {
      color: #071A52;
      text-decoration: underline;
    }

    .ci-know-bc-sep {
      color: #CBD5E1;
    }

    .ci-know-bc-current {
      color: #071A52;
      font-weight: 500;
    }

    .ci-know-switcher {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .ci-know-tab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 9999px;
      border: 1px solid transparent;
      background: transparent;
      color: #4B5568;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .ci-know-tab:hover {
      background: #F4F6FB;
      color: #071A52;
    }

    .ci-know-tab.active {
      background: #EEF0FF;
      color: #5465FF;
      border-color: #D5DBFF;
    }

    .ci-know-tab-num {
      font-size: 11px;
      opacity: 0.85;
    }

    /* Inner editorial article */
    .ci-know-article {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .ci-know-article-header {
      max-width: 780px;
    }

    .ci-know-article-num {
      display: block;
      font-size: 13px;
      font-weight: 500;
      color: #5465FF;
      margin-bottom: 4px;
    }

    .ci-know-article-title {
      margin: 0 0 10px;
      font-size: 28px;
      font-weight: 500;
      color: #071A52;
      letter-spacing: -0.02em;
      line-height: 1.2;
    }

    .ci-know-article-lead {
      margin: 0;
      font-size: 15px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.6;
    }

    .ci-know-section {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .ci-know-section-title {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-know-section-desc {
      margin: 0;
      font-size: 14px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.55;
      max-width: 760px;
    }

    .ci-know-abcd-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .ci-know-three-col {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }

    .ci-know-pills-row {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    .ci-know-info-card,
    .ci-know-obj-card {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 16px;
      padding: 20px;
      box-sizing: border-box;
    }

    .ci-know-info-card h3,
    .ci-know-obj-card h3 {
      margin: 0 0 6px;
      font-size: 15px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-know-info-card p,
    .ci-know-obj-card p {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.55;
    }

    .ci-know-dim-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .ci-know-dim-head h3 {
      margin: 0;
    }

    .ci-know-dim-head span {
      font-size: 12px;
      color: #64748B;
    }

    .ci-know-dim-letter {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: #EEF0FF;
      color: #5465FF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 500;
      flex-shrink: 0;
    }

    .ci-know-card-kicker {
      display: inline-block;
      font-size: 11.5px;
      font-weight: 500;
      color: #5465FF;
      margin-bottom: 6px;
    }

    .ci-know-callout {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-left: 3px solid #AEF366;
      border-radius: 14px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ci-know-callout-badge {
      display: inline-flex;
      align-self: flex-start;
      padding: 3px 10px;
      border-radius: 9999px;
      background: rgba(174, 243, 102, 0.35);
      color: #071A52;
      font-size: 11.5px;
      font-weight: 500;
    }

    .ci-know-callout p {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.6;
    }

    .ci-know-list {
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13.5px;
      color: #4B5568;
      line-height: 1.55;
    }

    .ci-know-list strong {
      font-weight: 500;
      color: #071A52;
    }

    /* Format gallery */
    .ci-know-formats-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
    }

    .ci-know-format-card {
      background: #FFFFFF;
      border: 1px solid #DDE3EF;
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .ci-know-format-preview {
      height: 140px;
      background: #F4F6FC;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-bottom: 1px solid #EEF2F8;
    }

    .ci-kf-screen {
      width: 100%;
      height: 100%;
      border-radius: 10px;
      background: linear-gradient(135deg, #071A52 0%, #152D75 100%);
      position: relative;
      overflow: hidden;
    }

    .ci-kf-bar {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 10px;
      padding: 6px 10px;
      border-radius: 8px;
      background: rgba(174, 243, 102, 0.95);
      color: #071A52;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-kf-card {
      position: absolute;
      right: 12px;
      top: 16px;
      width: 54%;
      padding: 10px;
      border-radius: 8px;
      background: #FFFFFF;
      color: #071A52;
      font-size: 11px;
      font-weight: 500;
      border-left: 3px solid #AEF366;
    }

    .ci-kf-qr {
      position: absolute;
      right: 14px;
      bottom: 14px;
      width: 44px;
      height: 44px;
      border-radius: 8px;
      background: #FFFFFF;
      color: #071A52;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 500;
      border: 2px solid #AEF366;
    }

    .ci-know-format-body {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }

    .ci-know-format-tag {
      display: inline-flex;
      align-self: flex-start;
      padding: 2px 9px;
      border-radius: 9999px;
      background: #EEF0FF;
      color: #5465FF;
      font-size: 11px;
      font-weight: 500;
    }

    .ci-know-format-body h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-know-format-body p {
      margin: 0;
      font-size: 13.5px;
      font-weight: 400;
      color: #4B5568;
      line-height: 1.55;
      flex: 1;
    }

    .ci-know-format-use {
      padding-top: 10px;
      border-top: 1px solid #EEF2F8;
      font-size: 12px;
      color: #64748B;
      line-height: 1.45;
    }

    @media (max-width: 1024px) {
      .ci-know-flow {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .ci-know-flow-arrow {
        width: 24px;
        height: 24px;
        justify-self: start;
        justify-content: center;
        transform: rotate(90deg);
      }

      .ci-know-grid,
      .ci-know-three-col,
      .ci-know-formats-grid {
        grid-template-columns: 1fr;
      }

      .ci-know-abcd-grid,
      .ci-know-pills-row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 639px) {
      .ci-know-start-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }

      .ci-know-page {
        padding: 16px 0 40px;
      }

      .ci-know-article-title {
        font-size: 24px;
      }

      .ci-know-abcd-grid,
      .ci-know-pills-row {
        grid-template-columns: 1fr;
      }

      .ci-know-subnav {
        padding: 12px;
      }
    }
  `],
})
export class KnowledgeComponent implements OnChanges {
  @Input() initialTopic: KnowledgeTopic = 'landing';
  @Output() topicChange = new EventEmitter<KnowledgeTopic>();

  activeTopic: KnowledgeTopic = 'landing';

  readonly categories: KnowledgeCategoryCard[] = [
    {
      id: 'abcd',
      num: '01',
      title: 'Metodología ABCD',
      shortTitle: 'Metodología ABCD',
      summary: 'Dimensiones Attention, Branding, Connection y Direction evaluadas sobre segmentos reales del video según el objetivo de campaña.',
      meta: '4 dimensiones · 4 objetivos',
    },
    {
      id: 'geokeys',
      num: '02',
      title: 'GeoKeys e Inteligencia Territorial',
      shortTitle: 'GeoKeys y Territorios',
      summary: 'Cruce del catálogo territorial de Overture Maps (68 columnas) con el motor estadístico determinista P75/P50 y hexágonos H3.',
      meta: 'P75/P50 · Overture Maps · H3',
    },
    {
      id: 'formats',
      num: '03',
      title: 'Biblioteca de Formatos',
      shortTitle: 'Biblioteca de Formatos',
      summary: 'Catálogo de formatos creativos oficiales (Branded Bar, Video Card y QR Code) para propuestas de adaptación territorial en YouTube.',
      meta: '3 formatos oficiales',
    },
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialTopic'] && this.initialTopic) {
      this.activeTopic = this.initialTopic;
    }
  }

  get currentCategory(): KnowledgeCategoryCard | undefined {
    return this.categories.find((c) => c.id === this.activeTopic);
  }

  selectTopic(topic: KnowledgeTopic): void {
    this.activeTopic = topic;
    this.topicChange.emit(topic);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
