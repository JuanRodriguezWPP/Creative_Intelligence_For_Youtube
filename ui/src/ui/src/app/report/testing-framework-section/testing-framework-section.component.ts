import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ReportSectionViewModel, TestingFrameworkSection } from '../report.models';

export interface MethodologyStepItem {
  badge: string;
  title: string;
  desc: string;
}

export const DEFAULT_METHODOLOGY_STEPS: MethodologyStepItem[] = [
  { badge: '01 — CREATE', title: 'Llevar la recomendación a una solución creativa.', desc: 'La oportunidad identificada se convierte en una adaptación o nueva ejecución.' },
  { badge: '02 — TEST', title: 'Comparar frente al asset original.', desc: 'La nueva versión se contrasta con la creatividad de referencia bajo condiciones comparables.' },
  { badge: '03 — MEASURE', title: 'Evaluar frente al objetivo.', desc: 'Se observan los KPIs definidos para determinar si la intervención genera una mejora.' },
  { badge: '04 — LEARN', title: 'Decidir qué mantener, ajustar o volver a probar.', desc: 'Los resultados permiten mantener, ajustar o volver a probar la solución.' }
];

export const DEFAULT_KPIS: string[] = [
  'Brand Lift',
  'Ad Recall',
  'Consideración de marca',
  'VTR (Video Completion Rate)',
  'Click-Through / Activación'
];

@Component({
  selector: 'app-testing-framework-section',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './testing-framework-section.component.html',
  styleUrl: './testing-framework-section.component.css',
})
export class TestingFrameworkSectionComponent {
  @Input({ required: true }) section!: ReportSectionViewModel<TestingFrameworkSection>;
  @Input() isEditMode = false;
  @Input() activeEditFieldId: string | null = null;
  @Input() customTitle?: string;
  @Input() customSubtitle?: string;
  @Input() customDesc?: string;
  @Input() customHypothesis?: string;
  @Input() customMeasureDesc?: string;
  @Input() customKpis?: string[];
  @Input() customMethodologySteps?: MethodologyStepItem[];
  @Input() hypothesisStatusLabel?: string;
  @Input() mockupDisclaimer?: string | null;

  failedPreviews = new Set<string>();

  readonly defaultSteps = DEFAULT_METHODOLOGY_STEPS;
  readonly defaultKpis = DEFAULT_KPIS;

  getStepIcon(idx: number): string {
    const icons = ['auto_fix_high', 'compare', 'insights', 'psychology'];
    return icons[idx] || 'lightbulb';
  }

  markPreviewAsFailed(key: string): void {
    this.failedPreviews.add(key);
  }
}
