import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DemoScenarioId } from './report-demo.fixtures';

@Component({
  selector: 'ci-demo-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ci-demo-bar" role="status" aria-live="polite">
      <div class="ci-demo-left">
        <span class="ci-demo-badge">MODO DEMOSTRACIÓN · DATOS FICTICIOS</span>
        <span class="ci-demo-note">Entorno local aislado para revisión UX/UI. No persiste datos en GCS ni BigQuery.</span>
      </div>

      <div class="ci-demo-controls">
        <div class="ci-demo-scenarios" role="group" aria-label="Escenarios de demostración">
          <button
            type="button"
            class="ci-demo-pill"
            [class.active]="activeScenario === 'full'"
            (click)="scenarioChange.emit('full')">
            Aura Mobility (DEMO)
          </button>
          <button
            type="button"
            class="ci-demo-pill"
            [class.active]="activeScenario === 'ford_explorer_mx'"
            (click)="scenarioChange.emit('ford_explorer_mx')">
            Ford Explorer MX (DEMO · Real)
          </button>
          <button
            type="button"
            class="ci-demo-pill"
            [class.active]="activeScenario === 'partial'"
            (click)="scenarioChange.emit('partial')">
            Parcial
          </button>
          <button
            type="button"
            class="ci-demo-pill"
            [class.active]="activeScenario === 'long_copy'"
            (click)="scenarioChange.emit('long_copy')">
            Textos extensos
          </button>
        </div>

        <button type="button" class="ci-demo-exit" (click)="exitDemo.emit()">
          Salir de Demo
        </button>
      </div>
    </div>
  `,
  styles: [`
    .ci-demo-bar {
      position: sticky;
      top: 64px;
      z-index: 850;
      background: #FFFBEB;
      border-bottom: 2px solid #F59E0B;
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      font-family: var(--wpp-font-family);
    }

    .ci-demo-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .ci-demo-badge {
      background: #000050;
      color: #AEF366;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.04em;
      padding: 4px 12px;
      border-radius: 9999px;
      white-space: nowrap;
    }

    .ci-demo-note {
      font-size: 12.5px;
      font-weight: 500;
      color: #92400E;
    }

    .ci-demo-controls {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .ci-demo-scenarios {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #FFFFFF;
      border: 1px solid #FDE68A;
      border-radius: 9999px;
      padding: 3px;
    }

    .ci-demo-pill {
      border: none;
      background: transparent;
      color: #78350F;
      font-family: var(--wpp-font-family);
      font-size: 12px;
      font-weight: 600;
      padding: 5px 12px;
      border-radius: 9999px;
      cursor: pointer;
    }

    .ci-demo-pill.active {
      background: #5465FF;
      color: #FFFFFF;
    }

    .ci-demo-exit {
      border: 1px solid #B45309;
      background: #FFFFFF;
      color: #92400E;
      font-family: var(--wpp-font-family);
      font-size: 12px;
      font-weight: 600;
      padding: 6px 14px;
      border-radius: 9999px;
      cursor: pointer;
    }

    .ci-demo-exit:hover {
      background: #FEF3C7;
    }
  `],
})
export class DemoBannerComponent {
  @Input() activeScenario: DemoScenarioId = 'full';
  @Output() scenarioChange = new EventEmitter<DemoScenarioId>();
  @Output() exitDemo = new EventEmitter<void>();
}
