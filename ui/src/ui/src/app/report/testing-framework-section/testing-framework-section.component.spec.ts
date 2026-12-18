import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TESTING_FRAMEWORK_MOCK } from '../mocks/testing-framework.mock';
import { TestingFrameworkSectionComponent } from './testing-framework-section.component';

describe('TestingFrameworkSectionComponent', () => {
  let fixture: ComponentFixture<TestingFrameworkSectionComponent>;
  let component: TestingFrameworkSectionComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestingFrameworkSectionComponent] }).compileComponents();
    fixture = TestBed.createComponent(TestingFrameworkSectionComponent);
    component = fixture.componentInstance;
    component.section = { state: 'mock', source: 'mock', data: TESTING_FRAMEWORK_MOCK, issues: [] };
    fixture.detectChanges();
  });

  it('renders the 4 transversal methodology steps (CREAR, PROBAR, MEDIR, APRENDER)', () => {
    const stages = Array.from(fixture.nativeElement.querySelectorAll('.v2-tf-stage'))
      .map((element: unknown) => (element as HTMLElement).textContent?.trim());

    expect(stages).toEqual(['CREAR', 'PROBAR', 'MEDIR', 'APRENDER']);
    expect(fixture.nativeElement.textContent).toContain('Plan de validación');
    expect(fixture.nativeElement.textContent).toContain('De la decisión al aprendizaje.');
    expect(fixture.nativeElement.textContent).not.toContain('T01');
  });

  it('renders the fictitious NOVA DRIVE A/B experiment example and closing banner', () => {
    expect(fixture.nativeElement.textContent).toContain('EJEMPLO METODOLÓGICO FICTICIO (NOVA DRIVE)');
    expect(fixture.nativeElement.textContent).toContain('ASSET ORIGINAL');
    expect(fixture.nativeElement.textContent).toContain('VARIANTE ILUSTRATIVA');
    expect(fixture.nativeElement.textContent).toContain('HIPÓTESIS');
    expect(fixture.nativeElement.textContent).toContain('QUÉ MEDIMOS');
    expect(fixture.nativeElement.textContent).toContain('El aprendizaje orienta la siguiente decisión creativa.');
  });

  it('classifies primary vs complementary indicators for T01, T02 and T03', () => {
    expect(component.classifyTestMetrics(['Ad Recall', 'Consideración de marca', 'VTR'])).toEqual({
      primary: ['Ad Recall', 'Consideración de marca'],
      complementary: ['VTR'],
    });
    expect(component.classifyTestMetrics(['CTR', 'Intención de compra', 'VTR'])).toEqual({
      primary: ['CTR'],
      complementary: ['Intención de compra (requiere Brand Lift)', 'VTR'],
    });
    expect(component.classifyTestMetrics(['Consideración de marca', 'Ad Recall', 'VTR'])).toEqual({
      primary: ['Consideración de marca', 'Ad Recall'],
      complementary: ['VTR'],
    });
  });
});
