import { TestBed } from '@angular/core/testing';
import { ReportNavComponent } from './report-nav/report-nav.component';
import { TestingFrameworkSectionComponent } from '../../report/testing-framework-section/testing-framework-section.component';
import { TESTING_FRAMEWORK_MOCK } from '../../report/mocks/testing-framework.mock';

describe('Client Report DOM Exposure Rules', () => {
  it('oculta la barra interna WPP de 3 etapas en ReportNavComponent cuando isSharedClientView=true (Preview y Shared)', () => {
    TestBed.configureTestingModule({
      imports: [ReportNavComponent],
    });
    const fixture = TestBed.createComponent(ReportNavComponent);
    fixture.componentInstance.isSharedClientView = true;
    fixture.componentInstance.hasReportData = true;
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.ci-rn-stage-bar')).toBeNull();
    expect(el.textContent).not.toContain('Publicar reporte');
    expect(el.textContent).not.toContain('Preparar reporte');
  });

  it('muestra los disclaimers de hipótesis pendiente y mockups ilustrativos en TestingFrameworkSectionComponent', () => {
    TestBed.configureTestingModule({
      imports: [TestingFrameworkSectionComponent],
    });
    const fixture = TestBed.createComponent(TestingFrameworkSectionComponent);
    fixture.componentInstance.section = {
      state: 'mock',
      source: 'mock',
      data: TESTING_FRAMEWORK_MOCK,
      issues: [],
    };
    fixture.componentInstance.hypothesisStatusLabel =
      'Hipótesis pendiente de validación experimental (sin resultados de medición aún).';
    fixture.componentInstance.mockupDisclaimer =
      'Las imágenes comparativas del Plan de validación son mockups ilustrativos de referencia.';
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(text).toContain('Hipótesis pendiente de validación experimental');
    expect(text).toContain('mockups ilustrativos de referencia');
  });
});
