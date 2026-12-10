import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface CiStepperStep {
  number: string;
  title: string;
  stepIndex: number;
}

@Component({
  selector: 'ci-stepper',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="ci-stepper-surface" aria-label="Pasos del nuevo análisis">
      @for (step of steps; track step.stepIndex) {
        <button
          type="button"
          class="ci-stepper-item"
          [class.active]="currentStep === step.stepIndex"
          [class.completed]="currentStep > step.stepIndex"
          [attr.aria-current]="currentStep === step.stepIndex ? 'step' : null"
          (click)="stepClick.emit(step.stepIndex)">
          <span class="ci-stepper-indicator" aria-hidden="true">
            @if (currentStep > step.stepIndex) {
              <span class="ci-stepper-check">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 6 9 17l-5-5"/>
                </svg>
              </span>
            } @else {
              <span class="ci-stepper-num">{{ step.number }}</span>
            }
          </span>
          <span class="ci-stepper-title">{{ step.title }}</span>
        </button>
      }
    </nav>
  `,
  styles: [`
    .ci-stepper-surface {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
      background: #FFFFFF;
      border: 1px solid var(--ci-border-subtle, #DDE3EF);
      border-radius: 16px;
      padding: 6px;
      margin-bottom: 24px;
      font-family: var(--wpp-font-family);
    }

    .ci-stepper-item {
      min-height: 56px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      border-radius: 12px;
      border: none;
      background: transparent;
      text-align: left;
      cursor: pointer;
      transition: background-color 140ms ease, box-shadow 140ms ease;
    }

    .ci-stepper-item:hover:not(.active) {
      background: var(--wpp-color-grey-100, #F8F9FB);
    }

    .ci-stepper-item.active {
      background: var(--ci-primary-100, #EEF0FF);
      box-shadow: inset 0 0 0 1.5px var(--ci-primary-500, #5465FF);
    }

    .ci-stepper-indicator {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .ci-stepper-num {
      font-family: var(--ci-font-mono);
      font-size: 13px;
      font-weight: 700;
      color: var(--ci-primary-500, #5465FF);
    }

    .ci-stepper-check {
      width: 22px;
      height: 22px;
      border-radius: 9999px;
      background: var(--ci-success-bg, #ECFDF3);
      color: var(--ci-success-text, #166534);
      border: 1px solid var(--ci-success-border, #BBF7D0);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .ci-stepper-title {
      font-size: 13px;
      font-weight: 500;
      line-height: 1.3;
      color: var(--ci-text-secondary, #697077);
      min-width: 0;
    }

    .ci-stepper-item.active .ci-stepper-title,
    .ci-stepper-item.completed .ci-stepper-title {
      color: var(--ci-navy-500, #000050);
      font-weight: 600;
    }

    @media (max-width: 767px) {
      .ci-stepper-surface {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `],
})
export class CiStepperComponent {
  @Input() currentStep = 1;
  @Input() steps: CiStepperStep[] = [
    { number: '01', title: 'Campaña y Mercado', stepIndex: 1 },
    { number: '02', title: 'Brief y Contexto', stepIndex: 2 },
    { number: '03', title: 'Pieza Audiovisual y GeoKeys', stepIndex: 3 },
    { number: '04', title: 'Revisión y Lanzamiento', stepIndex: 4 },
  ];
  @Output() stepClick = new EventEmitter<number>();
}
