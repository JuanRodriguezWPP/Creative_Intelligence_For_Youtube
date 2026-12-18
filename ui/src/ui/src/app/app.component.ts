/**
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *       https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { CdkDrag } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, HostListener, inject, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import {
  MatButtonToggleGroup,
  MatButtonToggleModule,
} from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import {
  MatExpansionModule,
  MatExpansionPanel,
} from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import {
  MatSlideToggle,
  MatSlideToggleModule,
} from '@angular/material/slide-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { environment } from '../environments/environment';

import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { marked } from 'marked';
import { CONFIG } from '../../../config';
import { StringUtil } from '../../../string-util';
import { TimeUtil } from '../../../time-util';
import { HttpClient } from '@angular/common/http';
import * as echarts from 'echarts';
import * as Papa from 'papaparse';
declare const h3: any;
declare const maplibregl: any;
declare const deck: any;
import { ApiCallsService } from './api-calls/api-calls.service';
import {
  AbcdType,
  AvSegment,
  BrandParams,
  CreativeIntelligenceData,
  CompassData,
  V2Territory,
  FormatType,
  GenerateVariantsResponse,
  GeoKeyClassifyResponse,
  GeoKeyClassifyRowInput,
  YoutubeIdeasResponse,
  OverlayType,
  PreviousRender,
  PreviousRunsResponse,
  RenderedVariant,
  RenderQueueVariant,
  RenderSettings,
  SegmentMarker,
  VariantTextAsset,
} from './api-calls/api-calls.service.interface';
import { FileChooserComponent } from './file-chooser/file-chooser.component';
import { SmartFramingDialog } from './framing-dialog/framing-dialog.component';
import { SegmentsListComponent } from './segments-list/segments-list.component';
import { VideoComboComponent } from './video-combo/video-combo.component';
import { CreativeServicesSectionComponent } from './report/creative-services-section/creative-services-section.component';
import { TestingFrameworkSectionComponent } from './report/testing-framework-section/testing-framework-section.component';
import { AppShellComponent, CiNavSection } from './layout/app-shell/app-shell.component';
import { DashboardComponent, DashboardDraftSummary } from './features/dashboard/dashboard.component';
import { MyAnalysesComponent } from './features/my-analyses/my-analyses.component';
import { KnowledgeComponent, KnowledgeTopic } from './features/knowledge/knowledge.component';
import { ReportHeroComponent } from './features/report/report-hero/report-hero.component';
import { formatCommercialFormatName } from './shared/format-naming.util';
import {
  TerritoryAdaptationItem,
  TerritoryAdaptationModalComponent,
} from './features/report/territory-adaptation-modal/territory-adaptation-modal.component';
import { buildTerritoryBackingNarrative } from './features/report/territory-backing.model';
import { ReportNavComponent } from './features/report/report-nav/report-nav.component';
import {
  AbcdDisplayMode,
  createDefaultEditorialConfig,
  EditorialConfig,
  getStableTerritoryId,
  PrepareViewMode,
  ReportStage,
} from './features/report/editorial-config.model';
import { buildClientReportViewModel } from './features/report/client-report.adapter';
import { ClientReportViewModel } from './features/report/client-report.models';
import { ClientReportViewComponent } from './features/report/client-report-view/client-report-view.component';
import { VideoTimelineComponent } from './features/report/video-timeline/video-timeline.component';
import { FormatPreviewComponent } from './features/report/format-preview/format-preview.component';
import { DemoBannerComponent } from './dev-demo/demo-banner.component';
import { DemoScenarioId, REPORT_DEMO_SCENARIOS } from './dev-demo/report-demo.fixtures';
import { CiStepperComponent } from './shared/ci-stepper/ci-stepper.component';
import {
  CREATIVE_FORMATS_CATALOG,
  CreativeFormatId,
  CreativeServiceFormat,
  CreativeServicesSection,
  ReportSectionViewModel,
  TestingFrameworkSection,
} from './report/report.models';
import {
  resolveReportSection,
  validateCreativeServicesResponse,
  validateTestingFrameworkResponse,
} from './report/report-data.adapter';
import { CREATIVE_SERVICES_MOCK } from './report/mocks/creative-services.mock';
import { TESTING_FRAMEWORK_MOCK } from './report/mocks/testing-framework.mock';
import { buildTerritoryModalViewModel } from './report/territory-modal/territory-modal.adapter';
import {
  AdaptationOpportunityFilter,
  TerritoryAdaptationCardViewModel,
  TerritoryOpportunityViewModel,
} from './report/territory-modal/territory-modal.models';

type ProcessStatus = 'hourglass_top' | 'pending' | 'check_circle';

export type FramingDialogData = {
  weightsPersonFaceIndex: number;
  weightsTextIndex: number;
  weightSteps: number[];
};

interface VideoFrame {
  x: number;
  y: number;
  width: number;
  height: number;
  time: number;
}

interface VideoObject {
  name: string;
  start: number;
  end: number;
  frames: VideoFrame[];
}

interface NormalizedBoundingBox {
  left?: number;
  top?: number;
  right?: number;
  bottom?: number;
}

interface FrameAnnotation {
  normalized_bounding_box: NormalizedBoundingBox;
  time_offset: string;
}

interface SegmentAnnotation {
  start_time_offset: string;
  end_time_offset: string;
}

interface EntityAnnotation {
  description: string;
}

interface ObjectAnnotation {
  entity: EntityAnnotation;
  segment: SegmentAnnotation;
  frames: FrameAnnotation[];
  confidence: number;
}

interface AnnotationResult {
  object_annotations: ObjectAnnotation[];
}

interface VideoAnalysisJson {
  annotation_results: AnnotationResult[];
}

interface RawVariant {
  variant_id: number;
  av_segments: Record<string, AvSegment>;
  title: string;
  description: string;
  score: number;
  abcd: {
    attention: string;
    branding: string;
    connection: string;
    direction: string;
  };
  render_settings: RenderSettings;
  variants: Record<FormatType, string>;
  images?: Record<FormatType, string[]>;
  texts?: VariantTextAsset[];
}

const ASPECT_RATIOS = {
  '1:1': 1,
  '9:16': 9 / 16,
  '16:9': 16 / 9,
  '3:4': 3 / 4,
  '4:3': 4 / 3,
};
const ASPECT_RATIO_TOLERANCE = 0.12;

export const DEFAULT_MOCK_TERRITORIOS = [
  {
    territorio_id: "T01",
    nombre: "Ciudad de México - Cuauhtémoc & Centro",
    resumen: "Zona de alta densidad urbana y movilidad continua con consumidores que priorizan soluciones rápidas y conveniencia en su rutina diaria.",
    caracteristicas_clave: [
      { icono: "location_city", titulo: "Densidad urbana", descripcion: "Alta concentración de actividad laboral y comercial" },
      { icono: "commute", titulo: "Movilidad intensa", descripcion: "Desplazamientos recurrentes en transporte y vía pública" },
      { icono: "devices", titulo: "Conexión digital", descripcion: "Consumo de video en múltiples pantallas a lo largo del día" },
      { icono: "directions_run", titulo: "Rutinas activas", descripcion: "Búsqueda constante de conveniencia y bienestar práctico" }
    ],
    indicadores_cualitativos: [
      { etiqueta: "Movilidad urbana", nivel: 5 },
      { etiqueta: "Sensibilidad a conveniencia", nivel: 4 },
      { etiqueta: "Adopción digital", nivel: 5 }
    ],
    temas_mapa: ["Movilidad", "Bienestar Urbano"],
    oportunidades: [
      {
        id: "Oportunidad-01",
        titulo: "Conexión con rutinas urbanas matutinas",
        descripcion: "Alinear el mensaje de bienestar con el inicio de la jornada laboral y desplazamientos.",
        relevancia: "Alta",
        hallazgo: "El producto se introduce en un contexto cotidiano pero la marca tarda en consolidar su llamado.",
        evidencia: {
          descripcion: "Escena de inicio con preparación matutina",
          timestamp_s: 4,
          tags: ["Rutina", "Inicio"]
        },
        insight: "En CDMX la atención compite con desplazamientos rápidos; se requiere claridad inmediata.",
        oportunidad: "Incorporar una barra persistente con llamado a la acción enfocado en conveniencia."
      },
      {
        id: "Oportunidad-02",
        titulo: "Activación omnicanal en puntos de conveniencia",
        descripcion: "Facilitar la conversión y ubicación de producto en farmacias y tiendas locales.",
        relevancia: "Media",
        hallazgo: "El cierre no ofrece un canal inmediato de compra o consulta.",
        evidencia: {
          descripcion: "Cierre del video con imagen de producto",
          timestamp_s: 26,
          tags: ["Cierre", "Packshot"]
        },
        insight: "Los usuarios urbanos valoran la activación rápida vía móvil en su trayecto.",
        oportunidad: "Agregar código QR interactivo para compra inmediata o localización de tiendas."
      }
    ],
    adaptaciones: [
      {
        oportunidad_id: "Oportunidad-01",
        tipo: "ADAPT",
        intervencion: "personalize",
        titulo: "Branded Bar de Rutina Urbana",
        descripcion: "Barra inferior con branding y mensaje enfocado en alivio durante el trayecto diario.",
        formato: "branded_bar",
        ideal_para: ["Branding", "CTA Claro"]
      },
      {
        oportunidad_id: "Oportunidad-01",
        tipo: "EXPLORE",
        intervencion: "amplify",
        titulo: "Video Card de Beneficios Matutinos",
        descripcion: "Tarjeta interactiva destacando beneficios clave del producto en formato dinámico.",
        formato: "video_card",
        ideal_para: ["Storytelling", "Educación"]
      },
      {
        oportunidad_id: "Oportunidad-02",
        tipo: "ADAPT",
        intervencion: "personalize",
        titulo: "Activación QR Local CDMX",
        descripcion: "Código QR dinámico que dirige a sucursales y puntos de venta en CDMX.",
        formato: "qr_code",
        ideal_para: ["Conversión Directa", "Activación"]
      },
      {
        oportunidad_id: "Oportunidad-02",
        tipo: "EXPLORE",
        intervencion: "amplify",
        titulo: "Canvas de Exploración Territorial",
        descripcion: "Marco visual expandido con catálogo de presentaciones y beneficios.",
        formato: "canvas",
        ideal_para: ["Impacto Visual", "Inmersión"]
      }
    ]
  },
  {
    territorio_id: "T02",
    nombre: "Guadalajara - Zapopan & Zona Metropolitana",
    resumen: "Epicentro de innovación y estilo de vida activo, donde conviven familias jóvenes y profesionales que valoran el bienestar integral y el deporte.",
    caracteristicas_clave: [
      { icono: "nature_people", titulo: "Estilo de vida saludable", descripcion: "Interés alto en bienestar preventivo y actividades al aire libre" },
      { icono: "devices", titulo: "Hub de tecnología", descripcion: "Audiencia digitalmente activa con consumo elevado de CTV" },
      { icono: "family_restroom", titulo: "Dinámica familiar", descripcion: "Decisiones de compra influenciadas por el hogar y bienestar conjunto" },
      { icono: "storefront", titulo: "Comercio de proximidad", descripcion: "Preferencia por canales locales y servicios digitales de entrega rápida" }
    ],
    indicadores_cualitativos: [
      { etiqueta: "Salud y Bienestar", nivel: 5 },
      { etiqueta: "Consumo CTV", nivel: 4 },
      { etiqueta: "Sensibilidad a la marca", nivel: 4 }
    ],
    temas_mapa: ["Bienestar Integral", "Tecnología"],
    oportunidades: [
      {
        id: "Oportunidad-03",
        titulo: "Enfoque en balance y vida activa",
        descripcion: "Vincular el producto con pausas saludables y rendimiento en rutinas de trabajo híbrido.",
        relevancia: "Alta",
        hallazgo: "La narrativa muestra momentos de alivio pero no enfatiza el bienestar proactivo.",
        evidencia: {
          descripcion: "Momento de pausa y reconexión con el entorno",
          timestamp_s: 12,
          tags: ["Bienestar", "Balance"]
        },
        insight: "En Guadalajara la audiencia conecta con marcas que promueven estilos de vida activos y balanceados.",
        oportunidad: "Amplificar la historia con un Canvas ilustrativo enfocado en rutinas saludables."
      },
      {
        id: "Oportunidad-04",
        titulo: "Cierre interactivo de compra en línea",
        descripcion: "Conectar con delivery de farmacias y e-commerce con entrega en el mismo día.",
        relevancia: "Media",
        hallazgo: "Falta llamada a la acción hacia comercio electrónico local.",
        evidencia: {
          descripcion: "Plano final con producto",
          timestamp_s: 28,
          tags: ["Conversión", "E-commerce"]
        },
        insight: "Alta penetración de compras digitales y apps de farmacia en Zapopan.",
        oportunidad: "Integrar QR interactivo con enlace a plataformas de entrega express."
      }
    ],
    adaptaciones: [
      {
        oportunidad_id: "Oportunidad-03",
        tipo: "EXPLORE",
        intervencion: "amplify",
        titulo: "Canvas de Balance y Estilo de Vida",
        descripcion: "Marco interactivo con consejos de bienestar y atributos destacados del producto.",
        formato: "canvas",
        ideal_para: ["Storytelling", "Bienestar"]
      },
      {
        oportunidad_id: "Oportunidad-04",
        tipo: "ADAPT",
        intervencion: "personalize",
        titulo: "QR Express Delivery GDL",
        descripcion: "Código QR directo a compra online con entrega rápida en la zona metropolitana.",
        formato: "qr_code",
        ideal_para: ["Conversión", "E-commerce"]
      },
      {
        oportunidad_id: "Oportunidad-03",
        tipo: "ADAPT",
        intervencion: "personalize",
        titulo: "Branded Bar de Vida Activa",
        descripcion: "Cintillo inferior contextualizando la pausa saludable con mensaje de marca.",
        formato: "branded_bar",
        ideal_para: ["Atención", "Branding"]
      }
    ]
  },
  {
    territorio_id: "T03",
    nombre: "Monterrey - San Pedro & Área Metropolitana",
    resumen: "Polo industrial y financiero de alta capacidad de compra, con hábitos orientados a productividad, rendimiento personal y tecnología.",
    caracteristicas_clave: [
      { icono: "business", titulo: "Polo corporativo", descripcion: "Intensa cultura de trabajo y búsqueda de soluciones eficaces" },
      { icono: "trending_up", titulo: "Alto poder adquisitivo", descripcion: "Mayor disposición a probar productos premium y de innovación" },
      { icono: "tv", titulo: "Alta penetración CTV", descripcion: "Consumo prioritario de video en pantallas grandes durante la noche" },
      { icono: "fitness_center", titulo: "Rendimiento y energía", descripcion: "Alta valoración del bienestar asociado a metas y desempeño" }
    ],
    indicadores_cualitativos: [
      { etiqueta: "Capacidad de gasto", nivel: 5 },
      { etiqueta: "Cultura de rendimiento", nivel: 5 },
      { etiqueta: "Consumo CTV", nivel: 5 }
    ],
    temas_mapa: ["Productividad", "Calidad de Vida"],
    oportunidades: [
      {
        id: "Oportunidad-05",
        titulo: "Rendimiento sin interrupciones",
        descripcion: "Posicionar el alivio rápido como facilitador para mantener el ritmo laboral y personal.",
        relevancia: "Alta",
        hallazgo: "La resolución visual es rápida pero no destaca la potencia y rapidez del efecto.",
        evidencia: {
          descripcion: "Escena de resolución emocional de alivio",
          timestamp_s: 15,
          tags: ["Eficacia", "Rapidez"]
        },
        insight: "En Monterrey el tiempo y la productividad son prioritarios; el beneficio debe ser contundente.",
        oportunidad: "Diseñar un Video Card con comparativa visual de rapidez de acción."
      },
      {
        id: "Oportunidad-06",
        titulo: "Llamado a la acción orientado a formatos premium",
        descripcion: "Presentar la presentación de mayor valor agregado o pack familiar.",
        relevancia: "Media",
        hallazgo: "Solo se exhibe una presentación estándar sin diferenciación de gama.",
        evidencia: {
          descripcion: "Muestra de producto al segundo 22",
          timestamp_s: 22,
          tags: ["Portafolio", "Producto"]
        },
        insight: "Mercado receptivo a empaques familiares o fórmulas avanzadas.",
        oportunidad: "Canvas expandido mostrando línea premium y beneficios clínicos."
      }
    ],
    adaptaciones: [
      {
        oportunidad_id: "Oportunidad-05",
        tipo: "ADAPT",
        intervencion: "personalize",
        titulo: "Video Card de Rendimiento y Rapidez",
        descripcion: "Tarjeta lateral destacando la rapidez de acción para no frenar tu día.",
        formato: "video_card",
        ideal_para: ["Atención", "Eficacia"]
      },
      {
        oportunidad_id: "Oportunidad-06",
        tipo: "EXPLORE",
        intervencion: "amplify",
        titulo: "Canvas Portafolio Premium MTY",
        descripcion: "Marco visual con la línea completa de soluciones de bienestar.",
        formato: "canvas",
        ideal_para: ["Impacto", "Portafolio"]
      },
      {
        oportunidad_id: "Oportunidad-05",
        tipo: "ADAPT",
        intervencion: "personalize",
        titulo: "Branded Bar de Máxima Eficacia",
        descripcion: "Barra inferior con mensaje directo sobre rendimiento y alivio.",
        formato: "branded_bar",
        ideal_para: ["Branding", "CTA"]
      }
    ]
  },
  {
    territorio_id: "T04",
    nombre: "Puebla - Angelópolis & Corredor Universitario",
    resumen: "Comunidad joven, dinámica y universitaria con alta adopción de formatos digitales, movilidad en micro-corredores y decisiones de compra ágiles.",
    caracteristicas_clave: [
      { icono: "school", titulo: "Comunidad universitaria", descripcion: "Población joven conectada y abierta a nuevas marcas" },
      { icono: "smartphone", titulo: "Mobile-first", descripcion: "Uso intensivo de redes sociales y streaming en dispositivos móviles" },
      { icono: "local_cafe", titulo: "Espacios de convivencia", descripcion: "Rutinas en cafeterías, centros comerciales y áreas comunes" },
      { icono: "paid", titulo: "Sensibilidad a promociones", descripcion: "Respuesta favorable a dinámicas interactivas y descuentos" }
    ],
    indicadores_cualitativos: [
      { etiqueta: "Adopción móvil", nivel: 5 },
      { etiqueta: "Interacción digital", nivel: 4 },
      { etiqueta: "Sensibilidad a precio", nivel: 4 }
    ],
    temas_mapa: ["Juventud", "Movilidad Ágil"],
    oportunidades: [
      {
        id: "Oportunidad-07",
        titulo: "Dinámica interactiva con beneficio directo",
        descripcion: "Incentivar la interacción mediante código QR con promoción exclusiva para estudiantes.",
        relevancia: "Alta",
        hallazgo: "El video tiene un tono general pero carece de un incentivo directo de acción.",
        evidencia: {
          descripcion: "Tercio final de cierre",
          timestamp_s: 25,
          tags: ["Incentivo", "Interacción"]
        },
        insight: "Los jóvenes poblanos interactúan más cuando hay un beneficio o cupón claro.",
        oportunidad: "Implementar un QR interactivo con cupón de primera compra o descuento."
      }
    ],
    adaptaciones: [
      {
        oportunidad_id: "Oportunidad-07",
        tipo: "ADAPT",
        intervencion: "personalize",
        titulo: "QR Interactivo con Beneficio Local",
        descripcion: "Código QR directo a cupón digital canjeable en tiendas de conveniencia.",
        formato: "qr_code",
        ideal_para: ["Conversión", "Interacción"]
      },
      {
        oportunidad_id: "Oportunidad-07",
        tipo: "EXPLORE",
        intervencion: "amplify",
        titulo: "Video Card Social & Universitario",
        descripcion: "Intervención de formato con diseño ágil adaptado a consumo juvenil.",
        formato: "video_card",
        ideal_para: ["Conexión", "Engagement"]
      }
    ]
  }
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FileChooserComponent,
    MatButtonModule,
    MatDividerModule,
    MatExpansionModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatTabsModule,
    MatToolbarModule,
    MatSlideToggleModule,
    MatChipsModule,
    MatIconModule,
    MatButtonToggleModule,
    SegmentsListComponent,
    VideoComboComponent,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatBadgeModule,
    MatSliderModule,
    MatSidenavModule,
    MatCardModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatStepperModule,
    CreativeServicesSectionComponent,
    TestingFrameworkSectionComponent,
    AppShellComponent,
    DashboardComponent,
    MyAnalysesComponent,
    KnowledgeComponent,
    ReportHeroComponent,
    TerritoryAdaptationModalComponent,
    ReportNavComponent,
    ClientReportViewComponent,
    VideoTimelineComponent,
    FormatPreviewComponent,
    DemoBannerComponent,
    CiStepperComponent,
    CdkDrag,
  ],
  templateUrl: './app.component.html',
  styleUrls: [
    './app.component.css',
    './wizard-design-system.css',
    './app-view-design-system.css',
  ],
})
export class AppComponent {
  activeNavSection: CiNavSection = 'dashboard';
  activeKnowledgeTopic: KnowledgeTopic = 'landing';
  isDemoMode = false;
  activeDemoScenario: DemoScenarioId = 'full';
  reportStage: ReportStage = 'explore';
  editorialConfig: EditorialConfig = createDefaultEditorialConfig(null);
  @ViewChild(AppShellComponent) appShellComponent?: AppShellComponent;

  setReportStage(stage: ReportStage): void {
    this.reportStage = stage;
    this.isReportEditMode = stage === 'prepare';
    if (stage === 'prepare') {
      this.isReportSidebarHidden = false;
      if (!this.editorialConfig.selectedTerritoryIds.length && this.ciData) {
        this.editorialConfig = createDefaultEditorialConfig(this.ciData);
      }
    }
  }

  returnToEditMode(): void {
    this.isReportSidebarHidden = false;
    this.setPrepareViewMode('edit');
  }

  get showClientReportExperience(): boolean {
    return (
      this.isSharedClientView ||
      (this.reportStage === 'prepare' && this.editorialConfig.viewMode === 'preview')
    );
  }

  get clientReportVm(): ClientReportViewModel {
    return buildClientReportViewModel(
      {
        ciData: this.ciData,
        compassData: this.compassData,
        variants: null,
        video_objects: null,
        report_sections: {
          creative_services: { state: 'mock' },
          testing_framework: this.testingFrameworkSection || {
            hipotesis: this.testingHypothesisText,
            kpis: this.testingKpiChips,
            isMockup: true,
          },
        },
        customHero: {
          kicker: this.reportHeroKicker,
          title: this.reportHeroTitle,
          subtitle: this.reportHeroSubtitle,
          description: this.reportHeroDesc,
        },
      },
      this.editorialConfig,
      this.isSharedClientView ? 'shared' : 'preview'
    );
  }

  setPrepareViewMode(mode: PrepareViewMode): void {
    this.editorialConfig = { ...this.editorialConfig, viewMode: mode };
  }

  getTerritoryEditorId(ter: any, idx: number): string {
    return getStableTerritoryId(ter, idx);
  }

  isTerritorySelected(terId: string): boolean {
    return this.editorialConfig.selectedTerritoryIds.includes(terId);
  }

  toggleTerritorySelection(terId: string): void {
    const current = new Set(this.editorialConfig.selectedTerritoryIds);
    if (current.has(terId)) {
      current.delete(terId);
    } else {
      current.add(terId);
    }
    this.editorialConfig = {
      ...this.editorialConfig,
      selectedTerritoryIds: Array.from(current),
    };
  }

  setAbcdDisplayMode(mode: AbcdDisplayMode): void {
    this.editorialConfig = { ...this.editorialConfig, abcdDisplayMode: mode };
  }

  toggleTestingFrameworkVisibility(): void {
    this.editorialConfig = {
      ...this.editorialConfig,
      showTestingFramework: !this.editorialConfig.showTestingFramework,
    };
  }

  get displayedTerritories(): Array<{ ter: any; origIdx: number }> {
    const raw: any[] = this.ciData?.geo_intelligence?.territorios || [];
    const mapped = raw.map((ter, origIdx) => ({ ter, origIdx }));
    if (!this.showClientReportExperience) {
      return mapped;
    }
    const selected = new Set(this.editorialConfig.selectedTerritoryIds || []);
    return mapped.filter((item) =>
      selected.has(getStableTerritoryId(item.ter, item.origIdx))
    );
  }

  get displayedTerritorialSummary(): string {
    if (this.showClientReportExperience) {
      return this.clientReportVm.territorialSection.executiveSummary;
    }
    return this.ciData?.geo_intelligence?.resumen_ejecutivo || '';
  }

  get showAbcdSectionInReport(): boolean {
    return (
      !this.showClientReportExperience ||
      this.editorialConfig.abcdDisplayMode !== 'hidden'
    );
  }

  get showAbcdDimensionsInReport(): boolean {
    return (
      !this.showClientReportExperience ||
      this.editorialConfig.abcdDisplayMode === 'full'
    );
  }

  get showTestingSectionInReport(): boolean {
    return (
      !this.showClientReportExperience ||
      this.editorialConfig.showTestingFramework
    );
  }

  get displayedOpportunitiesCount(): number {
    return this.displayedTerritories.reduce((acc, item) => {
      const opps = item.ter?.oportunidades || item.ter?.oportunidades_creativas || [];
      return acc + (Array.isArray(opps) ? opps.length : 0);
    }, 0);
  }

  get displayedAdaptationsCount(): number {
    return this.displayedTerritories.reduce((acc, item) => {
      const ter: any = item.ter;
      if (Array.isArray(ter?.adaptaciones) && ter.adaptaciones.length > 0) {
        return acc + ter.adaptaciones.length;
      }
      if (ter?.creative_adaptation) {
        return acc + 1;
      }
      const opps = ter?.oportunidades || ter?.oportunidades_creativas || [];
      return acc + (Array.isArray(opps) ? opps.length : 0);
    }, 0);
  }

  get reportAudienceLabel(): string {
    const ctx: any = (this.ciData as any)?.contexto_campania;
    return ctx?.audiencia || ctx?.target_audience || '';
  }

  setCoverFocal(axis: 'x' | 'y', value: number): void {
    this.editorialConfig = {
      ...this.editorialConfig,
      ...(axis === 'x' ? { coverFocalX: value } : { coverFocalY: value }),
    };
  }

  setCoverFrame(url: string): void {
    this.editorialConfig = {
      ...this.editorialConfig,
      coverFrameUrl: url,
    };
  }

  enterDemoMode(scenario: DemoScenarioId = 'full'): void {
    const fixture = REPORT_DEMO_SCENARIOS[scenario] || REPORT_DEMO_SCENARIOS.full;
    this.isDemoMode = true;
    this.activeDemoScenario = fixture.id;
    this.isSharedClientView = false;
    this.isReportEditMode = false;
    this.isReportSidebarHidden = false;
    this.brandName = fixture.brandName;
    this.campaignName = fixture.campaignName;
    this.campaignObjective = fixture.campaignObjective;
    this.country = fixture.country;
    this.videoPath = fixture.videoPath;
    this.selectedFileThumbnail = fixture.thumbnail;
    this.avSegments = JSON.parse(JSON.stringify(fixture.avSegments));
    this.ciData = JSON.parse(JSON.stringify(fixture.ciData));
    this.reportStage = 'explore';
    this.editorialConfig = createDefaultEditorialConfig(this.ciData);
    this.geoP75Result = fixture.geoP75Result
      ? JSON.parse(JSON.stringify(fixture.geoP75Result))
      : null;
    this.isAnalysisComplete = true;
    this.activeNavSection = 'new-analysis';
    if (this.stepper) {
      this.stepper.selectedIndex = 2;
    }
    this.cdRef.detectChanges();
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  }

  exitDemoMode(): void {
    this.isDemoMode = false;
    this.isReportEditMode = false;
    this.isAnalysisComplete = false;
    this.ciData = null;
    this.avSegments = undefined;
    this.videoPath = undefined;
    this.selectedFileThumbnail = '';
    this.brandName = '';
    this.campaignName = '';
    this.campaignObjective = '';
    this.country = '';
    this.activeNavSection = 'dashboard';
    this.wizardStep = 0;
    if (this.stepper) {
      this.stepper.selectedIndex = 0;
    }
    this.cdRef.detectChanges();
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  }

  onNavSectionChange(section: CiNavSection): void {
    if (section === 'admin-geokeys') {
      this.openAddCountryModal();
      return;
    }
    if (this.wizardStep > 0 && (this.brandName || this.campaignName || this.country || this.selectedCountries.length)) {
      this.saveWizardDraft();
    }
    this.activeNavSection = section;
    if (section === 'dashboard') {
      this.wizardStep = 0;
      if (this.stepper) this.stepper.selectedIndex = 0;
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    } else if (section === 'my-analyses') {
      this.wizardStep = 0;
      if (this.stepper) this.stepper.selectedIndex = 0;
      if (!this.previousRuns) {
        this.refreshDashboardRuns();
      }
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    } else if (section === 'knowledge') {
      this.wizardStep = 0;
      this.activeKnowledgeTopic = 'landing';
      if (this.stepper) this.stepper.selectedIndex = 0;
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    } else if (section === 'new-analysis') {
      if (this.wizardStep === 0) {
        this.startWizard();
      }
      if (this.stepper) this.stepper.selectedIndex = 0;
    }
  }

  openKnowledgeTopic(topic: KnowledgeTopic): void {
    this.activeKnowledgeTopic = topic;
    this.activeNavSection = 'knowledge';
    this.wizardStep = 0;
    if (this.stepper) this.stepper.selectedIndex = 0;
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  }

  get dashboardDraftSummary(): DashboardDraftSummary | null {
    try {
      const raw = localStorage.getItem('ci-wizard-draft');
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || (!d.brandName && !d.campaignName && !d.country && !(d.selectedCountries?.length))) {
        return null;
      }
      return {
        brandName: d.brandName || '',
        campaignName: d.campaignName || '',
        countries: Array.isArray(d.selectedCountries) && d.selectedCountries.length
          ? d.selectedCountries.join(', ')
          : (d.country || ''),
      };
    } catch {
      return null;
    }
  }

  discardWizardDraft(): void {
    try {
      localStorage.removeItem('ci-wizard-draft');
    } catch {}
    this.brandName = '';
    this.campaignName = '';
    this.country = '';
    this.selectedCountries = [];
    this.advertiserName = '';
    this.activationDate = '';
    this.internalReference = '';
    this.campaignObjective = '';
    this.businessObjective = '';
    this.targetAudience = '';
    this.communicationTone = '';
    this.campaignDescription = '';
    this.assetComments = '';
    this.specialConsiderations = '';
    this.geoCsvFileName = '';
    this.geoCsvSummary = '';
    this.selectedFile = undefined;
    this.selectedHistoryRun = '';
    this.wizardStep = 0;
    this.snackBar.open('Borrador descartado.', 'Cerrar', { duration: 2500 });
  }

  openRunFromDashboard(runFolder: string): void {
    this.selectedHistoryRun = runFolder;
    this.onHistoryRunSelected();
    this.activeNavSection = 'new-analysis';
    this.restoreWizardDraft();
    this.loadGeoCatalogStats();
    this.setWizardStep(3);
  }

  loadingDashboardRuns = false;
  runsError = '';

  refreshDashboardRuns(): void {
    this.loadingDashboardRuns = true;
    this.runsError = '';
    this.apiCallsService.getRunsFromGcs().subscribe({
      next: (result) => {
        this.previousRuns = result.runs || [];
        this.loadingDashboardRuns = false;
        this.cdRef.detectChanges();
      },
      error: (err) => {
        this.runsError = err?.error?.error || err?.message || 'Error al consultar las corridas en el servidor.';
        this.loadingDashboardRuns = false;
        this.cdRef.detectChanges();
      },
    });
  }

  reuseVideoFromMyAnalyses(runFolder: string): void {
    this.selectedHistoryRun = runFolder;
    this.onHistoryRunSelected();
    this.activeNavSection = 'new-analysis';
    this.restoreWizardDraft();
    this.loadGeoCatalogStats();
    const targetStep = this.section1Complete && this.section2Complete ? 3 : 1;
    this.setWizardStep(targetStep);
    const shortName = runFolder.split('--')[0] || runFolder;
    this.snackBar.open(`Vídeo «${shortName}» preseleccionado para tu nuevo análisis.`, 'Cerrar', { duration: 3500 });
  }

  openExistingRunFromHistory(runFolder: string): void {
    this.selectedHistoryRun = runFolder;
    this.loadPreviousRun(runFolder);
  }

  openShellGuide(): void {
    this.appShellComponent?.openOnboarding();
  }

  territorialExamples = [
    { name: 'Ciudad de México', type: 'Área Metropolitana', opportunities: 4, adaptations: 2, bg: 'assets/territories/cdmx_territory.png' },
    { name: 'Guadalajara', type: 'Zona Metropolitana', opportunities: 3, adaptations: 1, bg: 'assets/territories/guadalajara_territory.png' },
    { name: 'Monterrey', type: 'Área Metropolitana', opportunities: 5, adaptations: 3, bg: 'assets/territories/monterrey_territory.png' },
    { name: 'Puebla', type: 'Puebla', opportunities: 2, adaptations: 1, bg: 'assets/territories/puebla_territory.png' },
    { name: 'Mérida', type: 'Mérida', opportunities: 3, adaptations: 2, bg: 'assets/territories/merida_territory.png' }
  ];
  h3MapData: any[] | null = null;
  geoChartInstance: echarts.ECharts | undefined;
  categoryChartInstance: echarts.ECharts | undefined;
  loading = false;

  geoCsvRawRows: GeoKeyClassifyRowInput[] = [];
  geoP75Result: GeoKeyClassifyResponse | null = null;
  geoP75PayloadJson = '';
  showAddCountryModal = false;
  geoCatalogStats: any = null;
  loadingGeoCatalogStats = false;
  newGeoCountry = 'Colombia';
  newGeoRelease = '2026-10-21.0';
  newGeoCountryCsvFileName = '';
  newGeoCountryCsvRows: Array<{ geokey: string; estado?: string; municipio?: string; adults?: number; estrato?: string; gasto?: number }> = [];
  syncingGeoCountry = false;
  syncGeoCountryMessage = '';
  syncGeoCountryError = '';
  syncGeoCountryProgressPct = 0;
  syncGeoCountryElapsedSec = 0;
  syncGeoCountryJobId = '';
  private syncGeoCountryPollTimer: any = null;
  selectedCountries: string[] = [];
  countryDropdownOpen = false;
  readonly defaultLatamCountries: Array<{ code: string; name: string }> = [
    { code: 'MX', name: 'México' },
    { code: 'CO', name: 'Colombia' },
    { code: 'CL', name: 'Chile' },
    { code: 'PE', name: 'Perú' },
    { code: 'AR', name: 'Argentina' },
    { code: 'BR', name: 'Brasil' },
    { code: 'EC', name: 'Ecuador' },
    { code: 'UY', name: 'Uruguay' },
    { code: 'PY', name: 'Paraguay' },
    { code: 'BO', name: 'Bolivia' },
    { code: 'CR', name: 'Costa Rica' },
    { code: 'PA', name: 'Panamá' },
    { code: 'GT', name: 'Guatemala' },
    { code: 'DO', name: 'República Dominicana' },
    { code: 'SV', name: 'El Salvador' },
    { code: 'HN', name: 'Honduras' },
    { code: 'PR', name: 'Puerto Rico' },
  ];
  mapInstance: any = null;
  deckOverlay: any = null;
  cardMapInstances: any[] = [];
  modalMapInstance: any = null;
  modalDeckOverlay: any = null;
  currentYear = new Date().getFullYear();

  // ── Territories Carousel State ──────────────────────────────────────────────
  @ViewChild('territoriesTrack') territoriesTrack?: ElementRef<HTMLElement>;
  currentTerritoryIndex = 0;
  isTerritoryAtStart = true;
  isTerritoryAtEnd = false;

  get currentTerritoryCounterLabel(): string {
    const total = this.ciData?.geo_intelligence?.territorios?.length || 0;
    if (total === 0) return '01 / 01';
    const current = Math.min(Math.max(1, this.currentTerritoryIndex + 1), total);
    const curStr = String(current).padStart(2, '0');
    const totStr = String(total).padStart(2, '0');
    return `${curStr} / ${totStr}`;
  }

  scrollTerritories(direction: -1 | 1): void {
    const track = this.territoriesTrack?.nativeElement;
    if (!track) return;
    const firstCard = track.querySelector<HTMLElement>('.v2-territory-card');
    const cardWidth = (firstCard?.offsetWidth ?? 340) + 20;
    track.scrollBy({ left: cardWidth * direction, behavior: 'smooth' });
    setTimeout(() => this.updateTerritoriesScrollState(), 350);
  }

  onTerritoriesScroll(): void {
    this.updateTerritoriesScrollState();
  }

  onTerritoriesWheel(event: WheelEvent): void {
    const track = this.territoriesTrack?.nativeElement;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 0) return;

    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      const isScrollingDown = event.deltaY > 0;
      const isAtEnd = track.scrollLeft >= maxScroll - 8;
      const isAtStart = track.scrollLeft <= 8;

      if ((isScrollingDown && !isAtEnd) || (!isScrollingDown && !isAtStart)) {
        event.preventDefault();
        track.scrollBy({ left: event.deltaY, behavior: 'auto' });
        this.updateTerritoriesScrollState();
      }
    }
  }

  updateTerritoriesScrollState(): void {
    const track = this.territoriesTrack?.nativeElement;
    if (!track) return;
    const scrollLeft = track.scrollLeft;
    const firstCard = track.querySelector<HTMLElement>('.v2-territory-card');
    const cardWidth = (firstCard?.offsetWidth ?? 340) + 20;
    const total = this.ciData?.geo_intelligence?.territorios?.length || 0;

    const index = Math.round(scrollLeft / (cardWidth || 1));
    this.currentTerritoryIndex = Math.max(0, Math.min(index, total - 1));
    this.isTerritoryAtStart = scrollLeft <= 10;
    this.isTerritoryAtEnd = scrollLeft + track.clientWidth >= track.scrollWidth - 10;
  }

  onTerritoriesKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.scrollTerritories(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.scrollTerritories(1);
    }
  }

  // ── Creative Intelligence Pipeline State ─────────────────────────────────────
  ciData: CreativeIntelligenceData | null = null;
  ciJson = '';
  ciStepError = '';
  activeReportSection: string = 'report-creative-overview';
  private readonly reportSectionIds = [
    'report-creative-overview',
    'report-territorial-context',
    'report-testing-framework',
  ];

  /**
   * Returns the nearest scrollable ancestor of the element (e.g. mat-sidenav-content),
   * falling back to the document scrolling element.
   */
  private getScrollContainer(el: HTMLElement): HTMLElement {
    let node: HTMLElement | null = el.parentElement;
    while (node && node !== document.body) {
      const oy = getComputedStyle(node).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && node.scrollHeight > node.clientHeight) {
        return node;
      }
      node = node.parentElement;
    }
    return (document.scrollingElement as HTMLElement) || document.documentElement;
  }

  scrollToReportSection(sectionId: string): void {
    this.activeReportSection = sectionId;
    const element = document.getElementById(sectionId);
    if (!element) return;
    const container = this.getScrollContainer(element);
    const yOffset = -32;
    const isDoc = container === document.scrollingElement || container === document.documentElement;
    const containerTop = isDoc ? 0 : container.getBoundingClientRect().top;
    const y = element.getBoundingClientRect().top - containerTop + container.scrollTop + yOffset;
    container.scrollTo({ top: y, behavior: 'smooth' });
  }

  // Capture phase so scroll events from inner containers (mat-sidenav-content) are detected
  private readonly reportScrollCaptureListener = (() => {
    if (typeof document !== 'undefined') {
      document.addEventListener('scroll', () => this.onReportWindowScroll(), { capture: true, passive: true });
    }
    return true;
  })();

  @HostListener('window:scroll')
  onReportWindowScroll(): void {
    if (!this.ciData) return;
    const threshold = 180;
    for (let i = this.reportSectionIds.length - 1; i >= 0; i--) {
      const id = this.reportSectionIds[i];
      const el = document.getElementById(id);
      if (el) {
        if (el.getBoundingClientRect().top <= threshold) {
          if (this.activeReportSection !== id) {
            this.activeReportSection = id;
          }
          break;
        }
      }
    }
  }

  // Retrocompatibilidad controlada
  get compassData(): CreativeIntelligenceData | null {
    return this.ciData;
  }
  set compassData(value: CreativeIntelligenceData | null) {
    this.ciData = value;
  }

  get compassJson(): string {
    return this.ciJson;
  }
  set compassJson(value: string) {
    this.ciJson = value;
  }

  get compassStepError(): string {
    return this.ciStepError;
  }
  set compassStepError(value: string) {
    this.ciStepError = value;
  }

  get creativeServicesSection(): ReportSectionViewModel<CreativeServicesSection> {
    const reportData = this.ciData as unknown as Record<string, unknown> | null;
    return resolveReportSection(
      reportData?.['creative_services'],
      validateCreativeServicesResponse,
      CREATIVE_SERVICES_MOCK,
      true, // Catálogo oficial
    );
  }

  get testingFrameworkSection(): ReportSectionViewModel<TestingFrameworkSection> {
    return resolveReportSection(
      this.ciData?.testing_framework,
      validateTestingFrameworkResponse,
      TESTING_FRAMEWORK_MOCK,
      environment.enableReportMocks,
    );
  }

  buildReportSectionsExport(): object {
    const serialize = <T>(section: ReportSectionViewModel<T>) => ({
      state: section.state,
      data: section.data,
      issues: section.issues,
      ...(!environment.production ? { source: section.source } : {}),
    });
    return {
      creative_services: serialize(this.creativeServicesSection),
      testing_framework: serialize(this.testingFrameworkSection),
    };
  }

  // ── Vista 3: WordPress-style Report Editor State ───────────────────────────
  isReportEditMode = false;
  activeEditFieldId: string | null = null;
  openEditorAccordion: string = 'hero';
  openTerritoryEditorIndex: number | null = 0;
  confirmDeleteTerritoryIndex: number | null = null;

  // Editable titles and static copy
  reportHeroKicker = 'REPORTE';
  reportHeroTitle = 'Creative Intelligence';
  reportHeroSubtitle = 'De las señales a decisiones creativas.';
  reportHeroDesc = 'Analizamos tu contenido, entendemos el contexto de activación, identificamos oportunidades por territorio y las convertimos en adaptaciones creativas.';
  reportMetaFormat = 'Video';

  sec01Title = 'Diagnóstico creativo del video';
  sec01Subtitle = 'Evaluación base de la pieza audiovisual y sus cuatro dimensiones';

  sec02Title = 'Inteligencia territorial';
  sec02Subtitle = 'Descubrimos diferencias entre territorios que pueden abrir nuevas formas de conectar con la audiencia.';

  sec03Title = 'Creative Solutions';
  sec03Subtitle = 'Personalize & Amplify · Format Matching · Creative Services';
  editableCreativeFormats: CreativeServiceFormat[] = [];

  sec04Title = 'Plan de validación';
  sec04Subtitle = 'De la decisión al aprendizaje.';
  sec04Desc = 'Propuesta de experimentación para validar las oportunidades creativas identificadas por Creative Intelligence mediante pruebas, medición y aprendizaje.';
  testingHypothesisText = '“Si incorporamos una intervención de branding y CTA sobre el asset original, podemos evaluar su impacto frente a la versión de referencia.”';
  testingMeasureDesc = 'KPIs definidos según el objetivo de campaña para evaluar el impacto incremental de la intervención.';
  testingKpiChips: string[] = [
    'Brand Lift',
    'Ad Recall',
    'Consideración de marca',
    'VTR (Video Completion Rate)',
    'Click-Through / Activación'
  ];
  methodologySteps = [
    { badge: '01 — CREAR', title: 'Llevar la recomendación a una solución creativa.', desc: 'La oportunidad identificada se convierte en una adaptación o nueva ejecución.' },
    { badge: '02 — PROBAR', title: 'Comparar frente al asset original.', desc: 'La nueva versión se contrasta con la creatividad de referencia bajo condiciones comparables.' },
    { badge: '03 — MEDIR', title: 'Evaluar frente al objetivo.', desc: 'Se observan los KPIs definidos para determinar si la intervención genera una mejora.' },
    { badge: '04 — APRENDER', title: 'Decidir qué mantener, ajustar o volver a probar.', desc: 'Los resultados permiten mantener, ajustar o volver a probar la solución.' }
  ];

  isReportSidebarHidden = false;
  isSharedClientView = false;
  loadingSharedReport = false;
  sharedReportError = '';
  reportEditSavedToast = false;
  showShareUrlModal = false;
  creatingSharedUrl = false;
  sharedReportUrl = '';
  sharedReportId = '';
  sharedReportCopied = false;
  sharedReportCreateError = '';

  toggleReportSidebar(): void {
    this.isReportSidebarHidden = !this.isReportSidebarHidden;
    if (this.isReportSidebarHidden) {
      this.isReportEditMode = false;
      this.activeEditFieldId = null;
    }
    this.cdRef.detectChanges();
    setTimeout(() => {
      try { this.mapInstance?.resize(); } catch (_) {}
      this.cardMapInstances?.forEach(c => { try { c?.map?.resize(); } catch (_) {} });
    }, 220);
  }

  toggleReportEditMode(): void {
    if (this.isSharedClientView) return;
    this.isReportEditMode = !this.isReportEditMode;
    if (this.isReportEditMode) {
      this.isReportSidebarHidden = false;
      this.ensureReportDataForEditing();
      this.openEditorAccordion = 'hero';
      this.selectEditField('hero-title');
    } else {
      this.activeEditFieldId = null;
    }
    this.cdRef.detectChanges();
    setTimeout(() => {
      try { this.mapInstance?.resize(); } catch (_) {}
    }, 220);
  }

  toggleEditorAccordion(section: string): void {
    this.openEditorAccordion = this.openEditorAccordion === section ? '' : section;
    this.confirmDeleteTerritoryIndex = null;
    if (this.openEditorAccordion) {
      this.scheduleEditorAutoResize();
    }
  }

  toggleTerritoryEditorAccordion(idx: number): void {
    this.openTerritoryEditorIndex = this.openTerritoryEditorIndex === idx ? null : idx;
    this.confirmDeleteTerritoryIndex = null;
    if (this.openTerritoryEditorIndex !== null) {
      this.selectEditField('geo-territory-' + idx);
      this.scheduleEditorAutoResize();
    }
  }

  requestDeleteTerritory(idx: number, event: Event): void {
    event.stopPropagation();
    this.confirmDeleteTerritoryIndex = this.confirmDeleteTerritoryIndex === idx ? null : idx;
  }

  cancelDeleteTerritory(event: Event): void {
    event.stopPropagation();
    this.confirmDeleteTerritoryIndex = null;
  }

  confirmDeleteTerritory(idx: number, event: Event): void {
    event.stopPropagation();
    this.confirmDeleteTerritoryIndex = null;
    this.removeTerritory(idx);
    if (this.openTerritoryEditorIndex === idx) {
      this.openTerritoryEditorIndex = 0;
    } else if (this.openTerritoryEditorIndex !== null && this.openTerritoryEditorIndex > idx) {
      this.openTerritoryEditorIndex = this.openTerritoryEditorIndex - 1;
    }
    this.scheduleEditorAutoResize();
  }

  autoResizeTextarea(event: Event): void {
    const el = event.target as HTMLTextAreaElement | null;
    if (!el) return;
    this.resizeTextareaElement(el);
  }

  private resizeTextareaElement(el: HTMLTextAreaElement): void {
    el.style.height = 'auto';
    const maxHeight = el.classList.contains('v2-editor-textarea--subtitle') ? 120 : 260;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }

  private scheduleEditorAutoResize(): void {
    if (typeof document === 'undefined') return;
    setTimeout(() => {
      const nodes = document.querySelectorAll<HTMLTextAreaElement>('.v2-editor-textarea--auto, .v2-editor-textarea--subtitle');
      nodes.forEach((el) => this.resizeTextareaElement(el));
    }, 30);
  }

  selectEditField(fieldId: string): void {
    this.activeEditFieldId = fieldId;
    if (typeof document !== 'undefined') {
      setTimeout(() => {
        const el = document.querySelector(`[data-edit-id="${fieldId}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const track = this.territoriesTrack?.nativeElement;
          if (track && track.contains(el)) {
            const cardEl = el as HTMLElement;
            const scrollTarget = cardEl.offsetLeft - (track.clientWidth - cardEl.offsetWidth) / 2;
            track.scrollTo({ left: Math.max(0, scrollTarget), behavior: 'smooth' });
            setTimeout(() => this.updateTerritoriesScrollState(), 200);
          }
        }
      }, 60);
    }
  }

  ensureReportDataForEditing(): void {
    if (!this.ciData) {
      this.ciData = {
        meta: {
          brand: this.brandName || 'Cliente',
          campaign: this.campaignName || 'Campaña',
          country: this.country || 'Global',
          objective: this.selectedFullVideoObjective || 'awareness',
          date: this.activationDate || new Date().toISOString().slice(0, 10),
          video_name: this.selectedFile?.name || 'Video',
          video_duration: this.selectedFileDurationStr || '0:30',
          video_url: this.videoPath || null,
          internal_ref: this.internalReference || '',
        },
        contexto_campania: {},
        evaluacion_creativa: null,
        geo_intelligence: null,
        testing_framework: null,
      } as any;
    }

    const data: any = this.ciData;

    if (!data.evaluacion_creativa) {
      data.evaluacion_creativa = {
        score: 82,
        score_max: 100,
        score_label: 'Excelente',
        abcd_dimensiones: {
          attention_score: 85,
          branding_score: 90,
          connection_score: 75,
          direction_score: 80,
        },
        abcd: {
          attention: { hallazgo: 'La creatividad capta la atención mediante visuales dinámicos, movimiento y una narrativa centrada en la aventura.', valor: '', accion: '' },
          branding: { hallazgo: 'La marca y el producto permanecen claramente identificables a lo largo de la pieza, favoreciendo el reconocimiento de marca.', valor: '', accion: '' },
          connection: { hallazgo: 'La historia genera una conexión emocional al asociar el producto con exploración, aventura y estilo de vida.', valor: '', accion: '' },
          direction: { hallazgo: 'El cierre orienta claramente a la audiencia hacia el llamado a la acción y la propuesta de valor.', valor: '', accion: '' },
        },
        strengths: ['Hook inicial visualmente dinámico', 'Alta presencia de marca y logo visible', 'Conexión emocional y ritmo ágil'],
        weaknesses: ['El llamado a la acción final podría tener mayor contraste', 'Aumentar la presencia de producto en el tercio medio'],
        descripcion: 'El video demuestra una sólida construcción audiovisual con alto impacto en atención y recordación de marca.',
        insight_principal: 'La narrativa logra retener al espectador en los primeros segundos e integra la marca con fluidez.',
      };
    }

    const ec: any = data.evaluacion_creativa;
    if (ec) {
      if (!ec.abcd_dimensiones) {
        ec.abcd_dimensiones = { attention_score: 85, branding_score: 90, connection_score: 75, direction_score: 80 };
      }
      if (!ec.abcd) {
        ec.abcd = {
          attention: { hallazgo: '', valor: '', accion: '' },
          branding: { hallazgo: '', valor: '', accion: '' },
          connection: { hallazgo: '', valor: '', accion: '' },
          direction: { hallazgo: '', valor: '', accion: '' },
        };
      }
      if (!ec.strengths) ec.strengths = [];
      if (!ec.weaknesses) ec.weaknesses = [];
    }

    // Geo intelligence scaffold if empty or single
    if (!data.geo_intelligence) {
      data.geo_intelligence = {
        resumen_ejecutivo: 'El análisis territorial identifica oportunidades clave de hiperlocalización asociadas a patrones de movilidad urbana y consumo cotidiano.',
        datos_clave: [
          { icono: 'bar_chart', valor: '88%', titulo: 'Conectividad urbana', subtitulo: 'Acceso móvil constante' },
          { icono: 'commute', valor: '3.8h', titulo: 'Movilidad diaria', subtitulo: 'Tiempo en transporte' },
          { icono: 'devices', valor: '72%', titulo: 'Consumo multipantalla', subtitulo: 'CTV + Móvil simultáneo' }
        ],
        territorios: JSON.parse(JSON.stringify(DEFAULT_MOCK_TERRITORIOS)),
      };
    } else if (!data.geo_intelligence.territorios || data.geo_intelligence.territorios.length <= 1) {
      data.geo_intelligence.territorios = JSON.parse(JSON.stringify(DEFAULT_MOCK_TERRITORIOS));
    }

    if (this.editableCreativeFormats.length === 0 && this.creativeServicesSection.data?.formats) {
      this.editableCreativeFormats = JSON.parse(JSON.stringify(this.creativeServicesSection.data.formats));
    }
  }

  addStrength(): void {
    this.ensureReportDataForEditing();
    this.ciData?.evaluacion_creativa?.strengths?.push('Nueva fortaleza detectada');
  }

  removeStrength(idx: number): void {
    this.ciData?.evaluacion_creativa?.strengths?.splice(idx, 1);
  }

  addWeakness(): void {
    this.ensureReportDataForEditing();
    this.ciData?.evaluacion_creativa?.weaknesses?.push('Nueva oportunidad de mejora');
  }

  removeWeakness(idx: number): void {
    this.ciData?.evaluacion_creativa?.weaknesses?.splice(idx, 1);
  }

  addTerritory(): void {
    this.ensureReportDataForEditing();
    const list = this.ciData?.geo_intelligence?.territorios;
    if (!list) return;
    const count = list.length + 1;
    list.push({
      territorio_id: `T0${count}`,
      nombre: `Nuevo Territorio 0${count}`,
      resumen: 'Descripción de las oportunidades y características de este territorio.',
      caracteristicas_clave: [
        { icono: 'location_city', titulo: 'Dinámica urbana', descripcion: 'Actividad relevante en el territorio' }
      ],
      indicadores_cualitativos: [
        { etiqueta: 'Relevancia', nivel: 4 }
      ],
      temas_mapa: ['Oportunidad'],
      oportunidades: [],
      adaptaciones: []
    } as any);
    setTimeout(() => {
      this.updateTerritoriesScrollState();
      this.selectEditField(`geo-territory-${count - 1}`);
    }, 100);
  }

  removeTerritory(idx: number): void {
    const list = this.ciData?.geo_intelligence?.territorios;
    if (list && list.length > 1) {
      list.splice(idx, 1);
      this.updateTerritoriesScrollState();
    }
  }

  addKpiChip(): void {
    this.testingKpiChips.push('Nuevo KPI');
  }

  removeKpiChip(idx: number): void {
    this.testingKpiChips.splice(idx, 1);
  }

  saveReportChanges(): void {
    if (this.isDemoMode) {
      this.snackBar.open('Modo Demostración activo: los datos ficticios no se guardan ni se publican.', 'Cerrar', { duration: 3500 });
      return;
    }
    if (this.ciData?.meta) {
      this.ciData.meta.brand = this.brandName || this.ciData.meta.brand;
      this.ciData.meta.campaign = this.campaignName || this.ciData.meta.campaign;
      this.ciData.meta.country = this.country || this.ciData.meta.country;
      this.ciData.meta.objective = this.campaignObjective || this.ciData.meta.objective;
      this.ciData.meta.date = this.activationDate || this.ciData.meta.date;
    }
    this.ciJson = JSON.stringify(this.ciData, null, 2);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('v2_edited_report', this.ciJson);
      }
    } catch (_) {}

    // Persistir también en GCS si hay carpeta activa
    if (this.folder && this.ciData) {
      this.apiCallsService
        .saveRunArtifacts({
          gcsFolder: this.folder,
          reportJson: this.ciData,
          geoP75Result: this.geoP75Result || undefined,
          h3MapData: this.h3MapData || undefined,
        })
        .subscribe({ error: () => {} });
    }

    this.isReportEditMode = false;
    this.activeEditFieldId = null;
    this.reportEditSavedToast = true;
    this.cdRef.detectChanges();
    setTimeout(() => {
      this.reportEditSavedToast = false;
      this.cdRef.detectChanges();
    }, 3500);
  }

  /** Construye el snapshot completo del reporte (con ediciones vivas) para URL única de cliente. */
  private buildSharedReportSnapshot(): Record<string, any> {
    return {
      ciData: this.ciData,
      geoP75Result: this.geoP75Result,
      h3MapData: this.h3MapData || [],
      avSegments: (this.avSegments || []).slice(0, 20).map((s: any) => ({
        av_segment_id: s.av_segment_id,
        start_s: s.start_s,
        end_s: s.end_s,
        description: s.description || '',
        segment_screenshot_uri: s.segment_screenshot_uri,
      })),
      metaFields: {
        brandName: this.brandName,
        campaignName: this.campaignName,
        campaignDescription: this.campaignDescription,
        campaignObjective: this.campaignObjective,
        country: this.country,
        activationDate: this.activationDate,
        reportMetaFormat: this.reportMetaFormat,
        selectedFileDurationStr: this.selectedFileDurationStr,
        selectedFileThumbnail: this.selectedFileThumbnail,
      },
      editorialConfig: this.editorialConfig,
      customTexts: {
        reportHeroKicker: this.reportHeroKicker,
        reportHeroTitle: this.reportHeroTitle,
        reportHeroSubtitle: this.reportHeroSubtitle,
        reportHeroDesc: this.reportHeroDesc,
        sec01Title: this.sec01Title,
        sec01Subtitle: this.sec01Subtitle,
        sec02Title: this.sec02Title,
        sec02Subtitle: this.sec02Subtitle,
        sec03Title: this.sec03Title,
        sec03Subtitle: this.sec03Subtitle,
        sec04Title: this.sec04Title,
        sec04Subtitle: this.sec04Subtitle,
        sec04Desc: this.sec04Desc,
        testingHypothesisText: this.testingHypothesisText,
        testingMeasureDesc: this.testingMeasureDesc,
        testingKpiChips: this.testingKpiChips,
        methodologySteps: this.methodologySteps,
        editableCreativeFormats: this.editableCreativeFormats,
      },
    };
  }

  /** Descarga el reporte JSON Y genera/guarda en DB + GCS una URL única para el cliente. */
  downloadAndCreateClientUrl(event?: Event): void {
    if (this.isDemoMode) {
      this.snackBar.open('Modo Demostración activo: los datos ficticios no se guardan ni se publican.', 'Cerrar', { duration: 3500 });
      return;
    }
    if (event) event.preventDefault();
    if (!this.ciData) return;

    this.downloadReport();
    this.showShareUrlModal = true;
    this.creatingSharedUrl = true;
    this.sharedReportCopied = false;
    this.sharedReportCreateError = '';
    this.sharedReportUrl = '';
    this.sharedReportId = '';
    this.cdRef.detectChanges();

    this.apiCallsService
      .createSharedReport({
        brandName: this.brandName || this.ciData?.meta?.brand || '',
        campaignName: this.campaignName || this.ciData?.meta?.campaign || '',
        country: this.country || this.ciData?.meta?.country || '',
        gcsFolder: this.folder || '',
        snapshot: this.buildSharedReportSnapshot(),
      })
      .subscribe({
        next: (res) => {
          this.creatingSharedUrl = false;
          this.sharedReportId = res.share_id;
          const origin = typeof window !== 'undefined' ? window.location.origin : '';
          this.sharedReportUrl = `${origin}${res.share_path}`;
          this.cdRef.detectChanges();
        },
        error: (err) => {
          this.creatingSharedUrl = false;
          this.sharedReportCreateError =
            err?.error?.error || err?.message || 'No se pudo generar la URL única del cliente.';
          this.cdRef.detectChanges();
        },
      });
  }

  copySharedReportUrl(): void {
    if (!this.sharedReportUrl || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(this.sharedReportUrl).then(() => {
      this.sharedReportCopied = true;
      this.cdRef.detectChanges();
      setTimeout(() => {
        this.sharedReportCopied = false;
        this.cdRef.detectChanges();
      }, 2500);
    });
  }

  closeShareUrlModal(): void {
    this.showShareUrlModal = false;
  }

  /** Carga un reporte compartido desde DB + GCS cuando el cliente abre /?report=<share_id>. */
  loadSharedClientReport(shareId: string): void {
    this.isSharedClientView = true;
    this.loadingSharedReport = true;
    this.sharedReportError = '';
    this.isReportSidebarHidden = true;
    this.isReportEditMode = false;
    this.cdRef.detectChanges();

    this.apiCallsService.getSharedReport(shareId).subscribe({
      next: ({ snapshot }) => {
        if (!snapshot || !snapshot['ciData']) {
          this.loadingSharedReport = false;
          this.sharedReportError = 'El reporte solicitado no contiene datos válidos.';
          this.cdRef.detectChanges();
          return;
        }
        this.compassData = snapshot['ciData'];
        this.ciJson = JSON.stringify(this.compassData, null, 2);
        this.editorialConfig = snapshot['editorialConfig']
          ? { ...createDefaultEditorialConfig(this.compassData), ...snapshot['editorialConfig'] }
          : createDefaultEditorialConfig(this.compassData);
        this.geoP75Result = snapshot['geoP75Result'] || null;
        this.h3MapData = Array.isArray(snapshot['h3MapData']) ? snapshot['h3MapData'] : [];
        if (Array.isArray(snapshot['avSegments'])) {
          this.avSegments = snapshot['avSegments'];
          this.translateAvSegmentsToSpanish();
        }
        const m = snapshot['metaFields'] || {};
        this.brandName = m.brandName || this.compassData?.meta?.brand || '';
        this.campaignName = m.campaignName || this.compassData?.meta?.campaign || '';
        this.campaignDescription = m.campaignDescription || '';
        this.campaignObjective = m.campaignObjective || this.compassData?.meta?.objective || '';
        this.country = m.country || this.compassData?.meta?.country || '';
        this.activationDate = m.activationDate || this.compassData?.meta?.date || '';
        this.reportMetaFormat = m.reportMetaFormat || 'Video';
        this.selectedFileDurationStr = m.selectedFileDurationStr || this.compassData?.meta?.video_duration || '';
        this.selectedFileThumbnail = m.selectedFileThumbnail || '';

        const ct = snapshot['customTexts'] || {};
        if (ct.reportHeroKicker) this.reportHeroKicker = ct.reportHeroKicker;
        if (ct.reportHeroTitle) this.reportHeroTitle = ct.reportHeroTitle;
        if (ct.reportHeroSubtitle) this.reportHeroSubtitle = ct.reportHeroSubtitle;
        if (ct.reportHeroDesc) this.reportHeroDesc = ct.reportHeroDesc;
        if (ct.sec01Title) this.sec01Title = ct.sec01Title;
        if (ct.sec01Subtitle) this.sec01Subtitle = ct.sec01Subtitle;
        if (ct.sec02Title) this.sec02Title = ct.sec02Title;
        if (ct.sec02Subtitle) this.sec02Subtitle = ct.sec02Subtitle;
        if (ct.sec03Title) this.sec03Title = ct.sec03Title;
        if (ct.sec03Subtitle) this.sec03Subtitle = ct.sec03Subtitle;
        if (ct.sec04Title) this.sec04Title = ct.sec04Title;
        if (ct.sec04Subtitle) this.sec04Subtitle = ct.sec04Subtitle;
        if (ct.sec04Desc) this.sec04Desc = ct.sec04Desc;
        if (ct.testingHypothesisText) this.testingHypothesisText = ct.testingHypothesisText;
        if (ct.testingMeasureDesc) this.testingMeasureDesc = ct.testingMeasureDesc;
        if (Array.isArray(ct.testingKpiChips)) this.testingKpiChips = ct.testingKpiChips;
        if (Array.isArray(ct.methodologySteps)) this.methodologySteps = ct.methodologySteps;
        if (Array.isArray(ct.editableCreativeFormats)) this.editableCreativeFormats = ct.editableCreativeFormats;

        this.loadingSharedReport = false;
        this.cdRef.detectChanges();

        setTimeout(() => {
          if (this.stepper) {
            this.stepper.linear = false;
            this.stepper.selectedIndex = 2;
          }
          this.cdRef.detectChanges();
          setTimeout(() => this.initGeoMap(), 350);
        }, 50);
      },
      error: (err) => {
        this.loadingSharedReport = false;
        this.sharedReportError =
          err?.error?.error || 'No encontramos este reporte compartido. Verifica la URL.';
        this.cdRef.detectChanges();
      },
    });
  }

  // ── Territory Modal State ──────────────────────────────────────────────────
  isTerritoryModalOpen = false;
  selectedTerritoryIndex = 0;
  territoryGeoKeySearch = '';
  activeAdaptationShowcaseFilter: 'all' | number = 'all';
  activeTerritoryTab: 'opportunities' | 'adaptations' | 'context' = 'opportunities';
  readonly Math = Math;
  activeModalContextSubTab: 'profile' | 'geokeys' = 'profile';
  showAdaptationEvidenceDrawer = false;
  showProposalZonesDropdown = false;
  proposalZonesSearch = '';
  proposalZonesLimit = 60;
  selectedOpportunityIndex = 0;
  adaptationsOpportunityFilter: AdaptationOpportunityFilter = 'all';

  get activeTerritory(): V2Territory | null {
    return this.compassData?.geo_intelligence?.territorios?.[this.selectedTerritoryIndex] ?? null;
  }

  get territoryOpportunities(): TerritoryOpportunityViewModel[] {
    return buildTerritoryModalViewModel(this.activeTerritory).opportunities;
  }

  get territoryAdaptations(): TerritoryAdaptationCardViewModel[] {
    return buildTerritoryModalViewModel(this.activeTerritory).adaptations;
  }

  /** Datos encapsulados de Adaptación Creativa para la categoría activa dentro del Modal (Capa 1). */
  getActiveCategoryAdaptationCard(): {
    territoryIndex: number;
    numberLabel: string;
    categoryTitle: string;
    opportunityDetected: boolean;
    opportunitySummary: string;
    copy: string;
    cta: string;
    rationale: string;
    possibleAdaptations: Array<{
      numberLabel: string;
      titulo: string;
      dimensionLabel: string;
      tipo: string;
      copy: string;
      cta: string;
      escenaYUbicacion?: string;
      construccionDiseno?: string;
      elementosIncorporar?: string[];
      justificacion: string;
      consideraciones?: string;
    }>;
    selectedZones: Array<{ label: string; geokeys: number }>;
    totalGeoKeys: number;
  } | null {
    const cards = this.getCategoryAdaptationCards();
    return cards[this.selectedTerritoryIndex] || null;
  }

  /** Contador de posibles adaptaciones de la categoría activa (para el badge de la pestaña del Modal). */
  getActiveTerritoryModalProposals(): Array<any> {
    return this.getActiveCategoryAdaptationCard()?.possibleAdaptations || [];
  }

  get filteredTerritoryAdaptations(): TerritoryAdaptationCardViewModel[] {
    return this.adaptationsOpportunityFilter === 'all'
      ? this.territoryAdaptations
      : this.territoryAdaptations.filter(card => card.sourceOpportunityIndex === this.adaptationsOpportunityFilter);
  }

  get territoryChips(): string[] {
    if (!this.activeTerritory) return [];
    const chips: string[] = [];
    
    if (this.activeTerritory.temas_mapa) {
      chips.push(...this.activeTerritory.temas_mapa);
    }
    
    const demografia = this.activeTerritory.demografia;
    if (demografia?.nombre) {
      chips.push(...demografia.nombre.split(' + ').map(value => value.trim()));
    }
    if (demografia?.clasificacion) {
      chips.push(demografia.clasificacion);
    }
    
    return chips.filter((value, index, values) => value.length > 0 && values.indexOf(value) === index);
  }

  openTerritoryModal(index: number, initialTab: 'opportunities' | 'adaptations' | 'context' = 'opportunities'): void {
    this.selectTerritory(index);
    this.activeTerritoryTab = initialTab;
    this.activeModalContextSubTab = 'profile';
    this.showAdaptationEvidenceDrawer = false;
    this.isTerritoryModalOpen = true;
    if (initialTab === 'context') {
      setTimeout(() => this.initModalGeoMap(), 180);
    }
  }

  closeTerritoryModal(): void {
    this.isTerritoryModalOpen = false;
  }

  selectTerritory(index: number): void {
    const count = this.compassData?.geo_intelligence?.territorios?.length ?? 0;
    if (index < 0 || index >= count) return;
    this.selectedTerritoryIndex = index;
    this.territoryGeoKeySearch = '';
    this.activeModalContextSubTab = 'profile';
    this.showAdaptationEvidenceDrawer = false;
    this.showProposalZonesDropdown = false;
    this.proposalZonesSearch = '';
    this.proposalZonesLimit = 60;
    this.selectedOpportunityIndex = 0;
    this.adaptationsOpportunityFilter = 'all';
    if (this.activeTerritoryTab === 'context' && this.isTerritoryModalOpen) {
      setTimeout(() => this.initModalGeoMap(), 100);
    }
  }

  setActiveTerritoryTab(tab: 'opportunities' | 'adaptations' | 'context'): void {
    this.activeTerritoryTab = tab;
    if (tab === 'context') setTimeout(() => this.initModalGeoMap(), 120);
  }

  selectOpportunity(index: number): void {
    if (this.selectedOpportunityIndex === index) {
      this.selectedOpportunityIndex = -1;
    } else if (index >= 0 && index < this.territoryOpportunities.length) {
      this.selectedOpportunityIndex = index;
    }
  }

  setAdaptationsOpportunityFilter(filter: AdaptationOpportunityFilter): void {
    this.adaptationsOpportunityFilter = filter;
  }

  // ── Creative Evaluation (ABCD) Modal State ──────────────────────────────
  isAbcdModalOpen = false;
  selectedAbcdDimension: 'attention' | 'branding' | 'connection' | 'direction' | 'general' | null = null;

  openAbcdModal(dimension: 'attention' | 'branding' | 'connection' | 'direction' | 'general'): void {
    this.selectedAbcdDimension = dimension;
    this.isAbcdModalOpen = true;
  }

  closeAbcdModal(): void {
    this.isAbcdModalOpen = false;
    this.selectedAbcdDimension = null;
  }

  @HostListener('document:keydown.escape')
  handleModalEscape(): void {
    if (this.isTerritoryModalOpen) this.closeTerritoryModal();
    if (this.isAbcdModalOpen) this.closeAbcdModal();
  }
  // ────────────────────────────────────────────────────────────────────────────
  
  trackByIndex(index: number, item: any): any {
    return item?.index !== undefined ? item.index : index;
  }

  get hasGeoData(): boolean {
    return this.geoCsvRawRows.length > 0;
  }

  get hasChannelData(): boolean {
    return this.curatedChannels.length > 0;
  }
  // ────────────────────────────────────────────────────────────────────────────
  generatingVariants = false;
  rendering = false;
  loadingVariant = false;
  generatingPreviews = false;
  selectedFile?: File;
  videoPath?: string;
  analysisJson?: VideoAnalysisJson;
  activeVideoObjects?: VideoObject[];
  videoObjects?: VideoObject[];
  squareVideoObjects?: VideoObject[];
  verticalVideoObjects?: VideoObject[];
  previewAnalyses: Record<string, VideoObject[]> = {};
  combosJson?: unknown;
  combos?: RenderedVariant[];
  originalCombos?: RenderedVariant[];
  originalAvSegments?: AvSegment[];
  avSegments?: AvSegment[];
  variants?: GenerateVariantsResponse[];
  fullVideoEvaluationResult?: GenerateVariantsResponse;
  selectedVariant = 0;
  transcriptStatus: ProcessStatus = 'hourglass_top';
  analysisStatus: ProcessStatus = 'hourglass_top';
  combinationStatus: ProcessStatus = 'hourglass_top';
  segmentsStatus: ProcessStatus = 'hourglass_top';
  canvas?: CanvasRenderingContext2D;
  frameInterval?: number;
  transcript?: string;
  currentSegmentId?: number;

  // ── Compass Configuration fields ───────────────────────────────────────────
  // Section 1
  brandName = '';
  campaignName = '';
  country = '';
  advertiserName = '';
  activationDate = '';
  internalReference = '';

  // Section 2
  campaignObjective: string = '';
  campaignFormat: string = '';
  assetComments: string = '';
  businessObjective: string = '';
  targetAudience = '';
  communicationTone = '';
  campaignDescription = '';
  brandGuidelines = '';
  specialConsiderations = '';
  brandColor = '';
  brandColor2 = '';
  brandColor3 = '';

  // Section 3
  enableGeo = false;
  enableCategory = false;
  geoCsvSummary = '';
  geoCsvLineCount = 0;
  geoCsvBase64 = '';
  curatedChannels: string[] = [];

  toggleCuratedChannel(cat: string, checked: boolean) {
    if (checked) {
      if (!this.curatedChannels.includes(cat)) {
        this.curatedChannels.push(cat);
      }
    } else {
      this.curatedChannels = this.curatedChannels.filter(c => c !== cat);
    }
  }

  onGeoCsvSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.processGeoCsvFile(file);
  }

  /** Procesa un CSV de GeoKeys tanto desde el input como desde drag & drop. */
  processGeoCsvFile(file: File) {
    this.geoCsvFileName = file.name;
    this.enableGeo = true;
    {
      // 1. Leer como texto para la IA
      const textReader = new FileReader();
      textReader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          this.youtubeGeoCoordinates = text;
        }
      };
      textReader.readAsText(file);

      // 2. Leer como base64 (para archivo adjunto)
      const b64Reader = new FileReader();
      b64Reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        this.geoCsvBase64 = dataUrl.split(',')[1] || '';
      };
      b64Reader.onerror = () => {
        this.snackBar.open('Error al leer el archivo CSV.', 'Cerrar', { duration: 3000 });
      };
      b64Reader.readAsDataURL(file);

      // 3. Procesar y Agrupar con PapaParse y H3
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const data = results.data;
          this.geoCsvLineCount = data.length;

          // Ingesta limpia por geokey (sin cálculos viejos de Top 30 ni clústeres de cercanía en el formulario;
          // la clasificación territorial P75/P50 con Overture Maps corre en el backend SQL en Paso 4).
          const h3Map = new Map<string, { adultos: number; estado: string; municipio: string; estrato: string }>();

          data.forEach((row: any) => {
            const key = String(row['geokey'] || row['Geokey'] || '').trim().toLowerCase();
            const adultos = parseInt(row['geokeys_adults'], 10) || 0;
            const estado = (row['geolookup_Estado'] || 'Desconocido').trim();
            const municipio = (row['geolookup_Municipio'] || 'Desconocido').trim();
            const estrato = String(row['nse_nse'] || row['estrato'] || '').trim();

            if (key && key !== 'geokey') {
              const existing = h3Map.get(key);
              if (existing) {
                existing.adultos += adultos;
                if (!existing.estrato && estrato) existing.estrato = estrato;
              } else {
                h3Map.set(key, { adultos, estado, municipio, estrato });
              }
            }
          });

          // Preparar filas limpias para el backend P75 y polígonos para el mapa base
          const demoResults: any[] = [];
          const cleanRows: GeoKeyClassifyRowInput[] = [];
          for (const [key, value] of h3Map.entries()) {
            let boundaries: number[][] = [];
            try {
              boundaries = h3.cellToBoundary(key);
            } catch (e) {
              console.warn("H3 inválido:", key);
            }

            cleanRows.push({
              geokey: key,
              estado: value.estado,
              municipio: value.municipio,
              adults: value.adultos,
              estrato: value.estrato || undefined,
            });

            demoResults.push({
              h3_id: key,
              total_adults: value.adultos,
              estado: value.estado,
              municipio: value.municipio,
              boundaries_demo: boundaries
            });
          }

          this.geoCsvRawRows = cleanRows;
          this.geoP75Result = null;
          this.geoP75PayloadJson = '';

          this.geoCsvSummary = JSON.stringify({
            status: "GeoKeys cargados y listos para clasificación P75 (Overture Maps SQL)",
            total_filas_leidas: data.length,
            hexagonos_h3_unicos: h3Map.size,
          }, null, 2);

          // Guardar la data completa para el mapa
          this.h3MapData = demoResults.map((d: any) => ({
            h3_id: d.h3_id,
            value: d.total_adults,
            estado: d.estado,
            municipio: d.municipio,
            boundaries: d.boundaries_demo
          }));

          this.cdRef.detectChanges();

          // Redibujar el mapa si estamos en la pestaña Geo
          if (this.activeDashboardTab === 'geo') {
            setTimeout(() => this.initGeoMap(), 100);
          }
        }
      });
    }
  }
  marketContext = '';

  // Accordion State
  openSection = 1;

  get section1Complete(): boolean {
    return !!(this.brandName && this.campaignName && this.country && this.advertiserName && this.activationDate);
  }

  get section2Complete(): boolean {
    return this.section1Complete && !!(this.campaignObjective && this.businessObjective && this.targetAudience && this.communicationTone && this.campaignDescription);
  }

  get totalMandatoryFields(): number {
    return 11;
  }

  get completedMandatoryFieldsCount(): number {
    let count = 0;
    if (this.brandName) count++;
    if (this.campaignName) count++;
    if (this.country) count++;
    if (this.advertiserName) count++;
    if (this.activationDate) count++;
    if (this.campaignObjective) count++;
    if (this.businessObjective) count++;
    if (this.targetAudience) count++;
    if (this.communicationTone) count++;
    if (this.campaignDescription) count++;
    if (this.selectedFile || this.selectedHistoryRun) count++;
    return count;
  }

  get section1Status(): 'complete' | 'progress' {
    return this.section1Complete ? 'complete' : 'progress';
  }

  get section2Status(): 'complete' | 'progress' | 'locked' {
    if (!this.section1Complete) return 'locked';
    return this.section2Complete ? 'complete' : 'progress';
  }

  toggleSection(section: number) {
    if (section === 2 && !this.section1Complete) return;
    if (section === 3 && !this.section2Complete) return;
    if (section === 4 && !this.section2Complete) return;
    this.openSection = this.openSection === section ? 0 : section;
  }

  // ── Wizard del formulario inicial (Landing → 01..04 → 05 Todo listo) ────────
  private static readonly WIZARD_DRAFT_KEY = 'ci-wizard-draft';
  wizardStep = 0;
  geoDragOver = false;
  videoDragOver = false;
  showGeoGuide = false;
  geoCsvFileName = '';

  get wizardProgressNodes(): number[] {
    return [1, 2, 3, 4];
  }

  get wizardStepLabel(): string {
    return `0${Math.min(Math.max(this.wizardStep, 1), 4)} / 04`;
  }

  get canContinueWizard(): boolean {
    switch (this.wizardStep) {
      case 1: return this.section1Complete;
      case 2: return this.section2Complete;
      case 3: return !!(this.geoCsvSummary && this.hasGeoData) && !!(this.selectedFile || this.selectedHistoryRun);
      case 4: return true;
      default: return false;
    }
  }

  get userInitials(): string {
    const parts = (this.advertiserName || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'CI';
    return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  get activationDateLabel(): string {
    if (!this.activationDate) return '—';
    const [y, m, d] = this.activationDate.split('-').map(Number);
    if (!y || !m || !d) return this.activationDate;
    return new Date(y, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  get isSelectedFileMov(): boolean {
    return !!this.selectedFile?.name.toLowerCase().endsWith('.mov');
  }

  startWizard() {
    this.activeNavSection = 'new-analysis';
    this.restoreWizardDraft();
    this.loadGeoCatalogStats();
    this.setWizardStep(1);
  }

  get availableGeoCountries(): Array<{ code: string; name: string; synced: boolean; totalGeokeys: number }> {
    const baseList: Array<{ code: string; name: string }> =
      this.geoCatalogStats?.supported_latam_countries?.length
        ? this.geoCatalogStats.supported_latam_countries
        : this.defaultLatamCountries;

    const syncedMap = new Map<string, number>();
    for (const c of this.geoCatalogStats?.countries || []) {
      if (c?.country_code) {
        syncedMap.set(String(c.country_code).toUpperCase(), Number(c.total_geokeys) || 0);
      }
    }

    return baseList
      .map(item => {
        const code = String(item.code).toUpperCase();
        const totalGeokeys = syncedMap.get(code) || 0;
        return {
          code,
          name: item.name,
          synced: syncedMap.has(code) && totalGeokeys > 0,
          totalGeokeys,
        };
      })
      .sort((a, b) => Number(b.synced) - Number(a.synced) || a.name.localeCompare(b.name));
  }

  getCountryNameByCode(code: string): string {
    const upper = String(code || '').toUpperCase();
    const match = this.availableGeoCountries.find(c => c.code === upper);
    return match ? match.name : upper;
  }

  isCountrySelected(code: string): boolean {
    return this.selectedCountries.includes(String(code).toUpperCase());
  }

  toggleCountrySelection(code: string) {
    if (this.loading) return;
    const upper = String(code).toUpperCase();
    if (this.selectedCountries.includes(upper)) {
      this.selectedCountries = this.selectedCountries.filter(c => c !== upper);
    } else {
      this.selectedCountries = [...this.selectedCountries, upper];
    }
    this.syncCountryStringFromSelection();
  }

  removeSelectedCountry(code: string, event?: Event) {
    if (event) event.stopPropagation();
    if (this.loading) return;
    const upper = String(code).toUpperCase();
    this.selectedCountries = this.selectedCountries.filter(c => c !== upper);
    this.syncCountryStringFromSelection();
  }

  private syncCountryStringFromSelection() {
    this.country = this.selectedCountries.map(c => this.getCountryNameByCode(c)).join(', ');
  }

  private parseCountryStringToCodes(rawCountry: string): string[] {
    if (!rawCountry) return [];
    const norm = (s: string) =>
      s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const tokens = rawCountry.split(/[,;|]+/).map(norm).filter(Boolean);
    const codes: string[] = [];
    for (const t of tokens) {
      const found = this.defaultLatamCountries.find(
        c => norm(c.code) === t || norm(c.name) === t
      );
      if (found && !codes.includes(found.code)) {
        codes.push(found.code);
      }
    }
    return codes;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClickCloseCountryDropdown(event: MouseEvent) {
    if (!this.countryDropdownOpen) return;
    const target = event.target as HTMLElement | null;
    if (target && !target.closest('.ciw-multiselect')) {
      this.countryDropdownOpen = false;
    }
  }

  openAddCountryModal() {
    this.showAddCountryModal = true;
    this.syncGeoCountryMessage = '';
    this.syncGeoCountryError = '';
    this.loadGeoCatalogStats();
  }

  closeAddCountryModal() {
    if (this.syncingGeoCountry) return;
    this.showAddCountryModal = false;
  }

  loadGeoCatalogStats() {
    this.loadingGeoCatalogStats = true;
    this.apiCallsService.getGeoCatalogStats().subscribe({
      next: (stats) => {
        this.geoCatalogStats = stats;
        this.loadingGeoCatalogStats = false;
        this.cdRef.detectChanges();
      },
      error: (err) => {
        this.loadingGeoCatalogStats = false;
        this.syncGeoCountryError = err?.error?.error || 'No se pudo consultar el catálogo SQL de países.';
        this.cdRef.detectChanges();
      },
    });
  }

  onNewCountryCsvSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.newGeoCountryCsvFileName = file.name;
    this.syncGeoCountryError = '';
    this.syncGeoCountryMessage = '';

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const dedup = new Map<string, { geokey: string; estado?: string; municipio?: string; adults?: number; estrato?: string; gasto?: number }>();
        for (const raw of (results.data as any[]) || []) {
          const gk = String(raw['geokey'] || raw['Geokey'] || '').trim().toLowerCase();
          if (!gk || gk === 'geokey') continue;
          const adultsRaw = parseInt(raw['geokeys_adults'] ?? raw['poblacion_adultos_total'] ?? '0', 10);
          const adults = Number.isFinite(adultsRaw) && adultsRaw > 0 ? adultsRaw : undefined;
          const gastoRaw = parseFloat(raw['expenses_range_gp_total_range'] ?? raw['gasto_promedio_estimado'] ?? '0');
          const gasto = Number.isFinite(gastoRaw) && gastoRaw > 0 ? gastoRaw : undefined;
          const estado = String(raw['geolookup_Estado'] || raw['estado'] || '').trim() || undefined;
          const municipio = String(raw['geolookup_Municipio'] || raw['municipio'] || '').trim() || undefined;
          const estrato = String(raw['nse_nse'] || raw['estrato'] || raw['estrato_socioeconomico_amai'] || '').trim() || undefined;

          const existing = dedup.get(gk);
          if (existing) {
            if (adults) existing.adults = (existing.adults || 0) + adults;
            if (!existing.estado && estado) existing.estado = estado;
            if (!existing.municipio && municipio) existing.municipio = municipio;
            if (!existing.estrato && estrato) existing.estrato = estrato;
            if (!existing.gasto && gasto) existing.gasto = gasto;
          } else {
            dedup.set(gk, { geokey: gk, estado, municipio, adults, estrato, gasto });
          }
        }
        this.newGeoCountryCsvRows = Array.from(dedup.values());
        if (this.newGeoCountryCsvRows.length === 0) {
          this.syncGeoCountryError = 'El CSV no contiene una columna `geokey` válida.';
        }
        this.cdRef.detectChanges();
      },
      error: () => {
        this.syncGeoCountryError = 'Error al leer el archivo CSV del país.';
        this.cdRef.detectChanges();
      },
    });
  }

  clearNewCountryCsv() {
    this.newGeoCountryCsvFileName = '';
    this.newGeoCountryCsvRows = [];
    const input = document.getElementById('new-country-csv-input') as HTMLInputElement;
    if (input) input.value = '';
  }

  private stopGeoCountrySyncPolling() {
    if (this.syncGeoCountryPollTimer) {
      clearInterval(this.syncGeoCountryPollTimer);
      this.syncGeoCountryPollTimer = null;
    }
  }

  private pollGeoCountrySyncJob(jobId: string) {
    this.stopGeoCountrySyncPolling();
    const checkStatus = () => {
      this.apiCallsService.getGeoCatalogSyncStatus(jobId).subscribe({
        next: (job) => {
          this.syncGeoCountryProgressPct = Number(job.progress_pct ?? this.syncGeoCountryProgressPct);
          this.syncGeoCountryElapsedSec = Number(job.elapsed_seconds ?? 0);
          if (job.message) {
            this.syncGeoCountryMessage = job.message;
          }
          if (job.status === 'completed') {
            this.stopGeoCountrySyncPolling();
            this.syncingGeoCountry = false;
            this.syncGeoCountryProgressPct = 100;
            this.clearNewCountryCsv();
            this.loadGeoCatalogStats();
          } else if (job.status === 'failed') {
            this.stopGeoCountrySyncPolling();
            this.syncingGeoCountry = false;
            this.syncGeoCountryMessage = '';
            this.syncGeoCountryError = job.error || job.message || 'Error al sincronizar el país con Overture Maps.';
          }
          this.cdRef.detectChanges();
        },
        error: (err) => {
          // Reintentar en la siguiente iteración por si hay un fallo transitorio de red
          console.warn('[GeoKey Sync Poll] transient error:', err?.message || err);
        },
      });
    };

    this.syncGeoCountryPollTimer = setInterval(checkStatus, 4000);
  }

  submitAddGeoCountry() {
    if (!this.newGeoCountry || this.syncingGeoCountry || this.newGeoCountryCsvRows.length === 0) return;
    this.stopGeoCountrySyncPolling();
    this.syncingGeoCountry = true;
    this.syncGeoCountryError = '';
    this.syncGeoCountryProgressPct = 3;
    this.syncGeoCountryElapsedSec = 0;
    this.syncGeoCountryJobId = '';
    this.syncGeoCountryMessage = `Iniciando sincronización asíncrona de ${this.newGeoCountryCsvRows.length.toLocaleString()} GeoKeys H3 L7 de ${this.newGeoCountry} con Overture Maps (${this.newGeoRelease})...`;
    this.cdRef.detectChanges();

    this.apiCallsService
      .syncGeoCatalogCountry({
        country: this.newGeoCountry,
        release: this.newGeoRelease?.trim() || '2026-10-21.0',
        inventoryRows: this.newGeoCountryCsvRows,
        async: true,
      })
      .subscribe({
        next: (res) => {
          if (res?.job_id && res?.status === 'running') {
            this.syncGeoCountryJobId = res.job_id;
            this.syncGeoCountryProgressPct = Number(res.progress_pct || 5);
            this.syncGeoCountryMessage = res.message || this.syncGeoCountryMessage;
            this.pollGeoCountrySyncJob(res.job_id);
            this.cdRef.detectChanges();
            return;
          }
          // Fallback si el servidor respondió de forma síncrona
          this.syncingGeoCountry = false;
          this.syncGeoCountryProgressPct = 100;
          this.syncGeoCountryMessage = `País sincronizado: ${res.country_name} (${res.country_code}) · ${Number(res.geokeys_synced || 0).toLocaleString()} GeoKeys guardados en ${res.duration_seconds}s (${res.db_engine}).`;
          this.clearNewCountryCsv();
          this.loadGeoCatalogStats();
          this.cdRef.detectChanges();
        },
        error: (err) => {
          this.stopGeoCountrySyncPolling();
          this.syncingGeoCountry = false;
          this.syncGeoCountryMessage = '';
          this.syncGeoCountryError = err?.error?.error || err?.message || 'Error al sincronizar el país con Overture Maps.';
          this.cdRef.detectChanges();
        },
      });
  }

  wizardNext() {
    if (this.wizardStep < 4 && this.canContinueWizard) {
      this.saveWizardDraft();
      this.setWizardStep(this.wizardStep + 1);
    }
  }

  wizardBack() {
    if (this.wizardStep <= 1) {
      this.activeNavSection = 'dashboard';
      this.wizardStep = 0;
    } else {
      this.setWizardStep(this.wizardStep - 1);
    }
  }

  /** Navegación directa (p. ej. stepper o "Editar" en el resumen): sólo a pasos ya habilitados. */
  wizardGoTo(step: number) {
    if (
      step <= 1 ||
      (step === 2 && this.section1Complete) ||
      (step === 3 && this.section1Complete && this.section2Complete) ||
      (step >= 4 && this.section1Complete && this.section2Complete && !!(this.geoCsvSummary && this.hasGeoData) && !!(this.selectedFile || this.selectedHistoryRun))
    ) {
      this.setWizardStep(step);
    }
  }

  private setWizardStep(step: number) {
    this.wizardStep = step;
    this.openSection = Math.min(Math.max(step, 1), 4);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  }

  onWizardDragOver(event: DragEvent, zone: 'geo' | 'video') {
    event.preventDefault();
    if (zone === 'geo') this.geoDragOver = true; else this.videoDragOver = true;
  }

  onGeoCsvDropped(event: DragEvent) {
    event.preventDefault();
    this.geoDragOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    if (!/\.(csv|txt)$/i.test(file.name)) {
      this.snackBar.open('El archivo GeoKeys debe ser CSV.', 'Cerrar', { duration: 3000 });
      return;
    }
    this.processGeoCsvFile(file);
  }

  openVideoPicker() {
    this.fileChooserComponent?.openPicker();
  }

  onVideoDropped(event: DragEvent) {
    event.preventDefault();
    this.videoDragOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/') && !/\.(mp4|mov)$/i.test(file.name)) {
      this.snackBar.open('Selecciona un archivo de video MP4 o MOV.', 'Cerrar', { duration: 3000 });
      return;
    }
    this.fileChooserComponent?.selectFile(file);
  }

  onHistoryRunSelected() {
    if (this.selectedHistoryRun) {
      this.selectedFile = undefined;
      this.selectedFileThumbnail = '';
      this.selectedFileDurationStr = 'Procesando...';
      this.selectedFileResolutionStr = 'Procesando...';
    }
  }

  saveWizardDraft() {
    const draft = {
      brandName: this.brandName, campaignName: this.campaignName, country: this.country,
      selectedCountries: this.selectedCountries,
      advertiserName: this.advertiserName, activationDate: this.activationDate,
      internalReference: this.internalReference, campaignObjective: this.campaignObjective,
      businessObjective: this.businessObjective, targetAudience: this.targetAudience,
      communicationTone: this.communicationTone, campaignDescription: this.campaignDescription,
      assetComments: this.assetComments, specialConsiderations: this.specialConsiderations,
    };
    try {
      localStorage.setItem(AppComponent.WIZARD_DRAFT_KEY, JSON.stringify(draft));
      this.snackBar.open('Borrador guardado en este navegador.', 'OK', { duration: 2500 });
    } catch {
      this.snackBar.open('No fue posible guardar el borrador.', 'Cerrar', { duration: 3000 });
    }
  }

  /** Restaura el borrador sólo si el formulario está vacío, para no sobrescribir datos. */
  private restoreWizardDraft() {
    if (this.brandName || this.campaignName) return;
    try {
      const raw = localStorage.getItem(AppComponent.WIZARD_DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as Record<string, unknown>;
      const text = (key: string) => (typeof draft[key] === 'string' ? (draft[key] as string) : '');
      this.brandName = text('brandName');
      this.campaignName = text('campaignName');
      this.country = text('country');
      if (Array.isArray(draft['selectedCountries'])) {
        this.selectedCountries = (draft['selectedCountries'] as unknown[])
          .map(v => String(v).toUpperCase().trim())
          .filter(Boolean);
        this.syncCountryStringFromSelection();
      } else if (this.country) {
        this.selectedCountries = this.parseCountryStringToCodes(this.country);
        if (this.selectedCountries.length > 0) this.syncCountryStringFromSelection();
      }
      this.advertiserName = text('advertiserName');
      this.activationDate = text('activationDate');
      this.internalReference = text('internalReference');
      this.campaignObjective = text('campaignObjective');
      this.businessObjective = text('businessObjective');
      this.targetAudience = text('targetAudience');
      this.communicationTone = text('communicationTone');
      this.campaignDescription = text('campaignDescription');
      this.assetComments = text('assetComments');
      this.specialConsiderations = text('specialConsiderations');
      this.snackBar.open('Se restauró tu borrador guardado.', 'OK', { duration: 2500 });
    } catch {
      // Borrador corrupto: se ignora.
    }
  }
  // ────────────────────────────────────────────────────────────────────────────

  goToSection(section: number) {
    this.openSection = section;
    this.wizardGoTo(section);
  }
  // ────────────────────────────────────────────────────────────────────────────

  prompt = 'Generate a shorter version of the video, keeping the core message the same.';
  defaultPrompt = 'Generate a shorter version of the video, keeping the core message the same.';

  selectedFullVideoObjective = 'awareness';
  analyzingFullVideo = false;
  fullVideoObjectives = [
    { value: 'awareness', label: 'Reconocimiento (Awareness)', description: 'Maximizar el alcance y la recordación de la marca.' },
    { value: 'consideration', label: 'Consideración', description: 'Generar interés y aumentar la intención de compra o evaluación del producto.' },
    { value: 'action', label: 'Acción', description: 'Motivar una acción específica, como visitar un sitio web, registrarse o realizar una compra.' },
    { value: 'engagement', label: 'Interacción (Engagement)', description: 'Incentivar la participación de la audiencia mediante interacciones con el contenido.' }
  ];

  getFullVideoObjectiveLabel(): string {
    const obj = this.fullVideoObjectives.find(o => o.value === this.selectedFullVideoObjective);
    return obj ? obj.label : '';
  }

  get campaignObjectiveDesc(): string {
    const obj = this.fullVideoObjectives.find(o => o.label === this.campaignObjective);
    return obj ? obj.description : '';
  }

  /** Returns the max possible score for the currently selected objective */
  getMaxScore(): number {
    const maxScores: Record<string, number> = {
      awareness: 15,
      consideration: 15,
      action: 18,
      engagement: 20,
      general: 20,
    };
    return maxScores[this.selectedFullVideoObjective] ?? 17;
  }

  /** Returns a label based on score vs max */
  getScoreLabel(score: number): string {
    const max = this.getMaxScore();
    const ratio = score / max;
    if (ratio >= 0.82) return 'Excelente potencial';
    if (ratio >= 0.65) return 'Buen potencial';
    if (ratio >= 0.47) return 'Potencial regular';
    return 'Bajo potencial';
  }

  /** Returns CSS color for a score */
  getScoreColor(score: number): string {
    const max = this.getMaxScore();
    const ratio = score / max;
    if (ratio >= 0.82) return '#8b5cf6'; // Morado
    if (ratio >= 0.65) return '#3b82f6'; // Azul
    if (ratio >= 0.47) return '#f59e0b'; // Naranja claro
    return '#f97316'; // Naranja intenso
  }

  selectedPromptOption = 'default';
  predefinedPrompts = [
    { value: 'default', label: 'Por Defecto', text: 'Maintain the core narrative arc while condensing the runtime. Ensure all primary product features and brand messaging are preserved. Smoothly transition between essential scenes to deliver a cohesive, impact-driven summary.' },
    { value: 'highlight', label: 'Resaltar Puntos Clave', text: 'Extract and sequence only the highest-impact moments. Focus strictly on key value propositions, product reveals, and critical calls-to-action. Discard any filler content or B-roll that does not directly support the primary message.' },
    { value: 'engaging', label: 'Más Atractivo', text: 'Maximize viewer retention by prioritizing high-energy, visually dynamic scenes. Hook the viewer in the first 3 seconds, maintain rapid pacing, and ensure an emotional or exciting peak before the final call-to-action.' },
    { value: 'professional', label: 'Resumen Profesional', text: 'Assemble a polished, corporate-ready summary. Prioritize scenes with formal narration, data points, or executive presence. Ensure the tone remains authoritative and trustworthy, avoiding overly casual edits.' },
    { value: 'social', label: 'Redes Sociales', text: 'Optimize strictly for short-form social media (Youtube, Reels). Rules:\\n1) Start with an immediate, disruptive hook.\\n2) Keep pacing fast to prevent scrolling.\\n3) Focus on visually striking elements and clear CTAs.' },
    { value: 'crop-only', label: 'Solo Recorte (Sin Acortar)', text: 'Perform intelligent reframing to adapt the aspect ratio without altering the original timeline or omitting any scenes. Ensure the primary subjects remain centered and visible in the new frame.' },
    { value: 'custom', label: 'Prompt Personalizado', text: '' }
  ];
  /** Base prompt texts before brand context injection — used by onPromptSelectionChange() */
  private readonly basePredefinedPrompts = [
    { value: 'default', text: 'Maintain the core narrative arc while condensing the runtime. Ensure all primary product features and brand messaging are preserved. Smoothly transition between essential scenes to deliver a cohesive, impact-driven summary.' },
    { value: 'highlight', text: 'Extract and sequence only the highest-impact moments. Focus strictly on key value propositions, product reveals, and critical calls-to-action. Discard any filler content or B-roll that does not directly support the primary message.' },
    { value: 'engaging', text: 'Maximize viewer retention by prioritizing high-energy, visually dynamic scenes. Hook the viewer in the first 3 seconds, maintain rapid pacing, and ensure an emotional or exciting peak before the final call-to-action.' },
    { value: 'professional', text: 'Assemble a polished, corporate-ready summary. Prioritize scenes with formal narration, data points, or executive presence. Ensure the tone remains authoritative and trustworthy, avoiding overly casual edits.' },
    { value: 'social', text: 'Optimize strictly for short-form social media (Youtube Shorts). Rules:\\n1) Start with an immediate, disruptive hook.\\n2) Keep pacing fast to prevent scrolling.\\n3) Focus on visually striking elements and clear CTAs.' },
    { value: 'crop-only', text: 'Perform intelligent reframing to adapt the aspect ratio without altering the original timeline or omitting any scenes. Ensure the primary subjects remain centered and visible in the new frame.' },
    { value: 'custom', text: '' },
  ];
  isCustomPrompt = false;
  selectedAbcdType: AbcdType = 'awareness';
  evalPrompt = CONFIG.vertexAi.abcdBusinessObjectives.awareness.promptPart;

  // YouTube Content Ideas Generator State
  youtubeCustomPoints = '';
  youtubePersonalizationMode: 'category' | 'geokey' | null = null;

  // Script loading flag
  mapScriptsLoaded = false;
  youtubeSelectedValue = '';
  readonly audienceDimensions = [
    'Affinity',
    'In-Market',
    'Live Events',
    'Detailed Demographics'
  ];
  youtubeSelectedCategories: string[] = [];
  youtubeGeoCoordinates = '';
  youtubeIdeasResponse: YoutubeIdeasResponse | null = null;
  relevantScreenshots: string[] = [];
  carouselIndex = 0;
  isGeneratingYoutubeIdeas = false;



  duration = 0;
  step = 0;
  shortenVideo = true;
  audioSettings = 'segment';
  overlaySettings: OverlayType = 'variant_start';
  fadeOut = false;
  useBlankingFill = false;
  demandGenAssets = true;
  analyseAudio = false;
  previousRuns: string[] | undefined;
  previousRenders: PreviousRender[] | undefined;
  encodedUserId: string | undefined;
  folder = '';
  folderGcsPath = '';
  transcriptionText = '';
  transcriptionLoading = false;
  transcriptionLoaded = false;
  combosFolder = '';
  math = Math;
  json = JSON;
  stars: number[] = new Array(5).fill(0);
  renderQueue: RenderQueueVariant[] = [];
  renderQueueJsonArray: string[] = [];
  renderQueueName = '';
  displayObjectTracking = true;
  moveCropArea = false;
  weightsTextIndex = 3;
  weightsPersonFaceIndex = 1;
  weightSteps = [0, 10, 100, 1000];
  subtitlesTrack = '';
  webAppUrl = '';
  dragPosition = { x: 0, y: 0 };
  cropAreaRect?: DOMRect;
  nonLandscapeInputVideo = false;
  videoWidth = CONFIG.defaultVideoWidth;
  videoHeight = CONFIG.defaultVideoHeight;
  maxSquareWidth = CONFIG.defaultVideoHeight;
  maxVerticalWidth =
    CONFIG.defaultVideoHeight *
    (CONFIG.defaultVideoHeight / CONFIG.defaultVideoWidth);
  maxNonLandscapeHeight = CONFIG.defaultVideoHeight;
  maxRetries = CONFIG.maxRetries;
  showApprovalStatus = false;
  allSegmentsToggle = false;
  marked = marked;
  businessObjectives = Object.values(CONFIG.vertexAi.abcdBusinessObjectives);
  segmentMarkers: Record<string, SegmentMarker[]> = {};
  segmentSplitting = false;
  matchedAspectRatio?: string;
  aspectRatios = Object.keys(ASPECT_RATIOS);

  @ViewChild('VideoComboComponent') VideoComboComponent?: VideoComboComponent;
  @ViewChild('previewVideoElem')
  previewVideoElem!: ElementRef<HTMLVideoElement>;
  @ViewChild('previewTrackElem')
  previewTrackElem!: ElementRef<HTMLTrackElement>;
  @ViewChild('stepper') stepper!: MatStepper;
  videoUploadPanel: any = { open: () => { setTimeout(() => { if (this.stepper) this.stepper.selectedIndex = 0; }); }, close: () => { } };
  videoMagicPanel: any = { open: () => { setTimeout(() => { if (this.stepper) this.stepper.selectedIndex = 1; }); }, close: () => { } };
  youtubeIdeasPanel: any = { open: () => { setTimeout(() => { if (this.stepper) this.stepper.selectedIndex = 2; }); }, close: () => { } };
  @ViewChild('magicCanvas') magicCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('videoCombosPanel') videoCombosPanel!: MatExpansionPanel;
  @ViewChild('segmentModeToggle') segmentModeToggle!: MatButtonToggleGroup;
  @ViewChild('videosFilterToggle') videosFilterToggle!: MatSlideToggle;
  @ViewChild('renderQueueSidenav') renderQueueSidenav!: MatSidenav;
  @ViewChild('renderQueueButtonSpan')
  renderQueueButtonSpan!: ElementRef<HTMLSpanElement>;
  @ViewChild('reorderSegmentsToggle') reorderSegmentsToggle?: MatSlideToggle;
  @ViewChild('previewToggleGroup') previewToggleGroup!: MatButtonToggleGroup;
  @ViewChild('canvasDragElement')
  canvasDragElement?: ElementRef<HTMLDivElement>;
  @ViewChild('renderFormatsToggle') renderFormatsToggle!: MatButtonToggleGroup;
  @ViewChild('evalPromptTextarea')
  evalPromptTextarea?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('evalPromptPlaceholder')
  evalPromptPlaceholder?: ElementRef<HTMLDivElement>;
  @ViewChild(FileChooserComponent) fileChooserComponent!: FileChooserComponent;
  @ViewChild('carouselTrack') carouselTrack?: ElementRef<HTMLDivElement>;

  constructor(
    private apiCallsService: ApiCallsService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdRef: ChangeDetectorRef,
    private http: HttpClient
  ) {
    this.getPreviousRuns();
    this.getWebAppUrl();
    this.loadMapScripts();

    // Ya no usamos Apps Script: leemos query params desde la URL en cualquier entorno.
    inject(ActivatedRoute).queryParams.subscribe(params => {
      const inputCombosFolder = params['inputCombosFolder'];
      if (inputCombosFolder) {
        this.handleInputCombosFolder(inputCombosFolder);
      }
    });
  }

  async loadMapScripts() {
    try {
      // MapLibre CSS
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css';
      document.head.appendChild(link);

      // Load scripts sequentially (dependencies first)
      await this.loadScript('https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js');
      await this.loadScript('https://unpkg.com/h3-js@4.1.0/dist/h3-js.umd.js');
      await this.loadScript('https://unpkg.com/deck.gl@9.3.5/dist.min.js');

      this.mapScriptsLoaded = true;

      // Always try to initialize the maps when scripts finish loading
      this.initGeoMap();
      if (this.isTerritoryModalOpen) {
        this.initModalGeoMap();
      }
    } catch (error) {
      console.error('Error loading map scripts dynamically:', error);
    }
  }

  loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.body.appendChild(script);
    });
  }

  ngAfterViewInit() {
    const inputCombosFolder = document.querySelector(
      '#input-combos-folder'
    ) as HTMLInputElement;
    if (inputCombosFolder && inputCombosFolder.value) {
      this.handleInputCombosFolder(inputCombosFolder.value);
    }

    // Acceso directo a Modo Demostración por URL (/?demo=report o /?demo=ford_explorer_mx)
    const urlParams = new URLSearchParams(window.location.search);
    const demoParam = urlParams.get('demo')?.trim();
    if (demoParam && !urlParams.get('report')?.trim()) {
      const targetScenario: DemoScenarioId | null =
        demoParam === 'report'
          ? 'full'
          : demoParam in REPORT_DEMO_SCENARIOS
            ? (demoParam as DemoScenarioId)
            : null;
      if (targetScenario) {
        setTimeout(() => this.enterDemoMode(targetScenario), 0);
        return;
      }
    }

    // El salto automático al reporte con datos mock es opt-in (?mock=report) para
    // que el formulario inicial sea visible en desarrollo local.
    const wantsMockReport = urlParams.get('mock') === 'report';
    if (!environment.enableReportMocks || !wantsMockReport) {
      return;
    }

    // ── MOCK DATA FOR LOCAL TESTING ──────────────────────────────────────────
    // Explicitly enabled only by the development environment.
    setTimeout(() => {
      try {
        console.log('[MOCK] Injecting mock data...');

        // 1. Navigate stepper to the report view (index 2 = third mat-step)
        if (this.stepper) {
          this.stepper.selectedIndex = 2;
        }

        // 2. Inject ciData with all required sections
        this.ciData = {
          meta: {
            brand: "Granedoin",
            campaign: "Explorer 2026",
            country: "México",
            objective: "Consideración",
            date: new Date().toISOString().split('T')[0],
            video_name: "Granedoin_30s.mp4",
            video_duration: "30s",
            video_url: null,
            internal_ref: "MX_CI_2026"
          },
          contexto_campania: {
            nombre_campania: "Explorer 2026",
            objetivo_campania: "Consideración de marca y bienestar",
            formato_asset: "Video 16:9",
            comentarios_asset: "Campaña orientada a conectar con rutinas urbanas y hábitos de autocuidado.",
            objetivo_negocio: "Incrementar Brand Consideration y Ad Recall",
            audiencia: "Adultos 25-45 años con vida activa y movilidad urbana",
            tono: "Cercano, dinámico y resolutivo",
            descripcion: "Asset enfocado en presentar soluciones cotidianas para el alivio y bienestar.",
            lineamientos_marca: "Paleta corporativa cálida y logotipo visible en momentos clave.",
            consideraciones: "Optimizado para Advanced TV y YouTube.",
            contexto_mercado: "México - Principales zonas metropolitanas"
          },
          evaluacion_creativa: {
            insight_principal: "El video construye una narrativa de alivio y bienestar desde situaciones cotidianas, con un tono cercano y optimista.",
            score: 78,
            score_max: 100,
            score_label: "Bueno",
            strengths: ["Gancho emocional fuerte", "Paleta visual consistente"],
            weaknesses: ["Logo aparece tarde", "CTA poco visible"],
            descripcion: "Evaluación audiovisual integral basada en los principios ABCD.",
            abcd_dimensiones: {
              attention_score: 85,
              branding_score: 70,
              connection_score: 90,
              direction_score: 80
            },
            abcd: {
              attention: {
                valor: "85",
                hallazgo: "Buen uso del gancho inicial con escena cotidiana identificable.",
                accion: "Mantener los primeros 3 segundos intactos."
              },
              branding: {
                valor: "70",
                hallazgo: "La marca aparece después del segundo 8.",
                accion: "Adelantar la aparición del logo al segundo 2."
              },
              connection: {
                valor: "90",
                hallazgo: "Buena empatía emocional a través de expresiones faciales.",
                accion: "Potenciar las expresiones de alivio."
              },
              direction: {
                valor: "80",
                hallazgo: "Llamado a la acción claro pero poco prominente.",
                accion: "Hacer el CTA más grande y con mayor contraste."
              }
            },
            creative_signals: [
              "Uso de primeros planos para enfatizar emociones.",
              "Paleta de colores cálida que transmite cercanía.",
              "Textos superpuestos con alto contraste para legibilidad en móviles.",
              "Transiciones suaves que mantienen la atención."
            ],
            elementos_visuales: {
              producto: "Presencia constante del producto en los primeros 5 segundos.",
              branding: "Logo integrado de forma nativa en la escena, pero aparece tarde.",
              messaging: "Textos cortos y directos enfocados en beneficios clave."
            },
            scenes_and_moments: {
              estructura_del_video: "Intro rápida (0-3s) → Problema (3-10s) → Solución (10-15s) → CTA (15-20s)",
              momentos_relevantes: [
                "00:02 — Aparición del problema cotidiano que genera empatía.",
                "00:08 — Introducción del producto como solución.",
                "00:15 — Resolución emocional: alivio y bienestar."
              ],
              elementos_detectados: [
                "Presencia de marca activa.",
                "Expresiones faciales de alivio.",
                "Texto en pantalla."
              ]
            }
          },
          geo_intelligence: {
            resumen_ejecutivo: "El video construye una narrativa de alivio y bienestar desde situaciones cotidianas, con un tono cercano y optimista. En el contexto de activación definido, esta propuesta adquiere distintos matices de relevancia al conectarla con las rutinas de movilidad y consumo de cada territorio.",
            datos_clave: [
              { icono: "bar_chart", valor: "88%", titulo: "Conectividad urbana", subtitulo: "Acceso móvil constante" },
              { icono: "commute", valor: "3.8h", titulo: "Movilidad diaria", subtitulo: "Tiempo en transporte" },
              { icono: "devices", valor: "72%", titulo: "Consumo multipantalla", subtitulo: "CTV + Móvil simultáneo" }
            ],
            territorios: JSON.parse(JSON.stringify(DEFAULT_MOCK_TERRITORIOS)),
          },
          creative_adaptation: {
            framework_version: "ci-adtv-creative-adaptation-v2",
            summary: "Se recomienda Canvas como formato único para alinear consideración, relevancia territorial y la oportunidad de atención/branding detectada en ABCD.",
            recommended_format: {
              format_id: "canvas",
              format_name: "Canvas",
              alignment_rationale: "Canvas enmarca el video máster con señales territoriales claras sin interrumpir la narrativa, alineando el objetivo de negocio, el objetivo de campaña y la mejora de Attention & Direction en ABCD.",
              business_objective_fit: "Aumenta la consideración de marca conectando el producto con el entorno cotidiano de cada zona.",
              campaign_objective_fit: "Potencia el alcance efectivo en YouTube y CTV manteniendo el video máster intacto.",
              abcd_alignment: "Refuerza la retención inicial (Attention) y agrega un llamado a la acción persistente (Direction)."
            },
            campaign_proposals: [
              {
                proposal_number: 1,
                titulo: "Conexión con rutina de movilidad diaria",
                dimension: "contextualizacion_ocasion_uso",
                tipo: "ADAPT",
                intervencion: "personalize",
                momento_sugerido: "Apertura (0-5s)",
                creative_copy: "Tu día no se detiene: lleva el rendimiento y la frescura a cada recorrido por la ciudad.",
                cta: "Descúbrelo hoy",
                justificacion: "Conecta los momentos de tránsito urbano con el beneficio principal visible en el video máster.",
                categorias_abarcadas: ["Comercio y Tiendas", "Transporte y Movilidad", "Oficinas y Servicios"],
                territorios_seleccionados: ["T01", "T02"]
              },
              {
                proposal_number: 2,
                titulo: "Énfasis en conveniencia y rapidez de uso",
                dimension: "enfasis_en_beneficios",
                tipo: "ADAPT",
                intervencion: "personalize",
                momento_sugerido: "Durante el video",
                creative_copy: "Práctico, rápido y listo para acompañarte entre reuniones, compras y planes.",
                cta: "Conoce más",
                justificacion: "Destaca atributos ya presentes en el brief para zonas de alta densidad laboral y comercial.",
                categorias_abarcadas: ["Oficinas y Servicios", "Restaurantes y Bebidas"],
                territorios_seleccionados: ["T01", "T03"]
              },
              {
                proposal_number: 3,
                titulo: "Presencia local en zonas de alto consumo",
                dimension: "personalizacion_geografica",
                tipo: "EXPLORE",
                intervencion: "amplify",
                momento_sugerido: "Apertura (0-5s)",
                creative_copy: "Cerca de tus lugares favoritos en la ciudad: la opción pensada para tu ritmo diario.",
                cta: "Encuentra tu punto cercano",
                justificacion: "Aprovecha la alta concentración de comercios y restaurantes en los territorios prioritarios.",
                categorias_abarcadas: ["Comercio y Tiendas", "Restaurantes y Bebidas", "Deporte y Recreación"],
                territorios_seleccionados: ["T01", "T02", "T03"]
              },
              {
                proposal_number: 4,
                titulo: "Cierre con llamado a la acción contundente",
                dimension: "adaptacion_cta",
                tipo: "ADAPT",
                intervencion: "amplify",
                momento_sugerido: "Cierre (últimos 5s)",
                creative_copy: "Da el siguiente paso hoy y comprueba la diferencia en tu rutina.",
                cta: "Explora ahora",
                justificacion: "Resuelve la oportunidad de mejora en Direction (ABCD) con un cierre accionable.",
                categorias_abarcadas: ["Comercio y Tiendas", "Transporte y Movilidad"],
                territorios_seleccionados: ["T01", "T02", "T03"]
              },
              {
                proposal_number: 5,
                titulo: "Conexión con estilo de vida activo y bienestar",
                dimension: "contextualizacion_ocasion_uso",
                tipo: "EXPLORE",
                intervencion: "personalize",
                momento_sugerido: "Intermedio",
                creative_copy: "Para quienes disfrutan moverse, entrenar y aprovechar cada momento del día.",
                cta: "Súmate hoy",
                justificacion: "Alinea la narrativa emocional del video con zonas de parques, gimnasios y recreación.",
                categorias_abarcadas: ["Deporte y Recreación", "Salud y Bienestar"],
                territorios_seleccionados: ["T02", "T03"]
              }
            ],
            adaptations: []
          },
          testing_framework: {
            testing_framework: [
              {
                recomendacion: "Reforzar el branding matutino en zonas de alta movilidad mediante Branded Bar.",
                variante: "Asset Original vs Branded Bar Territorial",
                hipotesis: "La presencia de una barra persistente con CTA claro incrementará el Brand Lift y la intención de compra en CDMX.",
                metricas_exito: ["Brand Lift", "Ad Recall", "VTR", "Consideración"]
              }
            ]
          }
        } as any;

        // 3. Mock H3 Map Data for DeckGL (hexes over Mexico)
        this.h3MapData = [
          { h3_id: "864995b87ffffff", value: 150000, estado: "CDMX", municipio: "Cuauhtémoc" },
          { h3_id: "864995b8fffffff", value: 80000, estado: "CDMX", municipio: "Benito Juárez" },
          { h3_id: "864995b97ffffff", value: 120000, estado: "CDMX", municipio: "Miguel Hidalgo" },
          { h3_id: "864995b9fffffff", value: 45000, estado: "CDMX", municipio: "Coyoacán" },
          { h3_id: "864995b07ffffff", value: 95000, estado: "CDMX", municipio: "Álvaro Obregón" },
          { h3_id: "864995b0fffffff", value: 60000, estado: "CDMX", municipio: "Tlalpan" },
          { h3_id: "86498c927ffffff", value: 110000, estado: "Jalisco", municipio: "Guadalajara" },
          { h3_id: "86498c92fffffff", value: 90000, estado: "Jalisco", municipio: "Zapopan" },
          { h3_id: "86498c937ffffff", value: 70000, estado: "Jalisco", municipio: "Tlaquepaque" },
        ];

        // 4. Mock avSegments for screenshot thumbnails in 'Lectura general'
        this.avSegments = [
          { segment_screenshot_uri: "https://picsum.photos/seed/scene1/400/300", start_s: 0, end_s: 3 } as any,
          { segment_screenshot_uri: "https://picsum.photos/seed/scene2/400/300", start_s: 3, end_s: 6 } as any,
          { segment_screenshot_uri: "https://picsum.photos/seed/scene3/400/300", start_s: 6, end_s: 9 } as any,
        ];

        // 5. Set dashboard state
        this.isAnalysisInProgress = false;
        this.activeDashboardTab = 'geo';

        // 6. Trigger Angular change detection
        this.cdRef.detectChanges();
        console.log('[MOCK] Mock data injected successfully. compassData:', this.compassData);

        // 7. Init the map after a short delay so the DOM is ready
        setTimeout(() => {
          try {
            this.initGeoMap();
            console.log('[MOCK] Map initialized.');
          } catch (e) {
            console.warn('[MOCK] Map init failed (scripts may not be loaded yet):', e);
          }
        }, 500);

      } catch (err) {
        console.error('[MOCK] Error injecting mock data:', err);
      }
    }, 1500);
  }

  handleInputCombosFolder(inputCombosFolder: string) {
    this.videoUploadPanel.close();
    this.getRenderedCombos(inputCombosFolder);
  }

  failHandler(error: Error, folder?: string, startOver = false) {
    console.error('An unexpected error occurred: ', error);
    this.loading = false;
    this.generatingVariants = false;
    this.rendering = false;
    this.loadingVariant = false;
    this.generatingPreviews = false;
    this.isGeneratingYoutubeIdeas = false;
    this.stopAnalysisSimulation();
    this.snackBar
      .open('An unexpected error occurred.', 'Start over', {
        horizontalPosition: 'center',
      })
      .afterDismissed()
      .subscribe(() => {
        if (startOver) {
          this.videoUploadPanel.open();
          this.videoMagicPanel.close();
        }
        if (this.previewVideoElem.nativeElement) {
          this.previewVideoElem.nativeElement.pause();
        }
      });
    if (folder) {
      this.apiCallsService.deleteGcsFolder(folder);
      this.getPreviousRuns();
    }
  }

  getWebAppUrl() {
    this.apiCallsService.getWebAppUrl().subscribe({
      next: url => {
        this.webAppUrl = url;
      },
      error: err => this.failHandler(err),
    });
  }

  getPreviousRuns() {
    this.apiCallsService.getRunsFromGcs().subscribe({
      next: result => {
        this.previousRuns = result.runs;
        this.encodedUserId = result.encodedUserId;
      },
      error: err => this.failHandler(err),
    });
  }

  getPreviousRenders() {
    this.apiCallsService.getRendersFromGcs(this.folder).subscribe({
      next: result => {
        this.previousRenders = result.map((render: string) => {
          const hasName = render.includes(CONFIG.videoFolderNameSeparator);
          const displayName =
            (hasName
              ? render.split(CONFIG.videoFolderNameSeparator)[0]
              : 'N/A') +
            ' (' +
            new Date(
              Number(
                (hasName
                  ? render.split(CONFIG.videoFolderNameSeparator)[1]
                  : render
                ).replace('-combos', '')
              )
            ).toLocaleString() +
            ')';
          return { displayName, value: render };
        });
      },
      error: err => this.failHandler(err),
    });
  }

  isCurrentUserRun(run: string) {
    if (this.videosFilterToggle && this.videosFilterToggle.checked) {
      const encodedUserId = run.split('--').at(-1);
      return encodedUserId === this.encodedUserId;
    }
    return true;
  }

  selectedFileDurationStr = 'Procesando...';
  selectedFileResolutionStr = 'Procesando...';
  selectedFileThumbnail = '';

  onFileSelected(file?: File) {
    this.selectedFile = file;
    if (file) {
      this.selectedHistoryRun = '';
      this.selectedFileDurationStr = 'Procesando...';
      this.selectedFileResolutionStr = 'Procesando...';
      this.selectedFileThumbnail = '';

      const objectUrl = URL.createObjectURL(file);
      const videoElem = document.createElement('video');
      videoElem.src = objectUrl;
      videoElem.muted = true;
      videoElem.playsInline = true;
      videoElem.preload = 'metadata';

      videoElem.onloadedmetadata = () => {
        this.selectedFileResolutionStr = `${videoElem.videoWidth} x ${videoElem.videoHeight}`;
        const durationSec = videoElem.duration;
        const mins = Math.floor(durationSec / 60);
        const secs = Math.floor(durationSec % 60);
        this.selectedFileDurationStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        // Load the first frame to capture thumbnail
        videoElem.currentTime = 0.1;
      };

      videoElem.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = videoElem.videoWidth;
        canvas.height = videoElem.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoElem, 0, 0, canvas.width, canvas.height);
          this.selectedFileThumbnail = canvas.toDataURL('image/jpeg');
        }
        URL.revokeObjectURL(objectUrl);
        this.cdRef.detectChanges();
      };
    }
  }

  getCurrentCropAreaFrame(entities: VideoObject[]):
    | {
      currentFrame: VideoFrame;
      idx: number;
    }
    | undefined {
    const timestamp = this.previewVideoElem.nativeElement.currentTime;
    for (let i = 0; i < entities[0].frames.length; i++) {
      if (entities[0].frames[i].time >= timestamp) {
        return { currentFrame: entities[0].frames[i], idx: i };
      }
    }
    return;
  }

  drawFrame(entities?: VideoObject[]) {
    const context = this.canvas;
    if (!context || !this.previewVideoElem || !this.previewVideoElem.nativeElement) {
      return;
    }
    context.clearRect(0, 0, this.videoWidth, this.videoHeight);

    if (this.useBlankingFill) {
      context.fillStyle = 'rgba(0, 0, 0, 0.7)';
      context.fillRect(0, 0, this.videoWidth, this.videoHeight);

      context.font = '30px Roboto';
      context.fillStyle = '#ffffff';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('Blanking Fill Active', this.videoWidth / 2, this.videoHeight / 2);
      return;
    }

    if (!entities) {
      return;
    }

    if (this.displayObjectTracking) {
      const timestamp = this.previewVideoElem.nativeElement.currentTime;
      entities.forEach(e => {
        if (e.start <= timestamp && e.end >= timestamp) {
          for (let i = 0; i < e.frames.length; i++) {
            if (e.frames[i].time >= timestamp) {
              this.drawEntity(
                e.name,
                e.frames[i].x,
                e.frames[i].y,
                e.frames[i].width,
                e.frames[i].height
              );
              break;
            }
          }
        }
      });
    }
  }

  setCurrentSegmentId() {
    if (!this.avSegments || !this.previewVideoElem || !this.previewVideoElem.nativeElement) {
      this.currentSegmentId = undefined;
      return;
    }
    const timestamp = this.previewVideoElem.nativeElement.currentTime;
    const currentSegment = this.avSegments.find(
      (segment: AvSegment) =>
        segment.start_s <= timestamp && segment.end_s >= timestamp
    );
    if (
      !currentSegment ||
      Number(currentSegment.av_segment_id) === this.currentSegmentId
    ) {
      return;
    }
    this.currentSegmentId = Number(currentSegment.av_segment_id);
  }

  drawEntity(
    text: string,
    x: number,
    y: number,
    width: number,
    height: number
  ) {
    const context = this.canvas;
    if (context) {
      context.font = '20px Roboto';
      context.strokeStyle = '#81c784';
      context.beginPath();
      context.lineWidth = 4;
      context.rect(x, y, width, height);
      context.stroke();
      context.fillStyle = '#81c784';
      context.fillRect(x, y, width, 32);
      context.fillStyle = '#ffffff';
      context.fillText(text, x + 5, y + 22);
    }
  }

  parseAnalysis(objectsJson: VideoAnalysisJson, filterCondition: (e: ObjectAnnotation) => boolean) {
    const vw = this.videoWidth;
    const vh = this.videoHeight;
    const toSeconds = (t: string) =>
      TimeUtil.timestampToSeconds(
        t as unknown as Parameters<typeof TimeUtil.timestampToSeconds>[0]
      );
    return objectsJson.annotation_results[0].object_annotations
      .filter(filterCondition)
      .map((e: ObjectAnnotation) => {
        return {
          name: e.entity.description,
          start: toSeconds(e.segment.start_time_offset),
          end: toSeconds(e.segment.end_time_offset),
          frames: e.frames.map((f: FrameAnnotation) => {
            return {
              x: vw * (f.normalized_bounding_box.left || 0),
              y: vh * (f.normalized_bounding_box.top || 0),
              width:
                vw *
                ((f.normalized_bounding_box.right || 0) -
                  (f.normalized_bounding_box.left || 0)),
              height:
                vh *
                ((f.normalized_bounding_box.bottom || 0) -
                  (f.normalized_bounding_box.top || 0)),
              time: toSeconds(f.time_offset),
            };
          }),
        };
      });
  }

  getAvSegments() {
    this.segmentsStatus = 'pending';
    // Usamos el máximo de reintentos configurado dinámicamente según la duración del video
    const maxSegmentRetries = this.maxRetries;
    this.apiCallsService
      .getFromGcs(
        `${this.folder}/${CONFIG.cloudStorage.files.data}`,
        CONFIG.retryDelay,
        maxSegmentRetries
      )
      .subscribe({
        next: data => {
          const dataJson = JSON.parse(data);
          this.avSegments = (
            dataJson.map((e: AvSegment) => {
              if (typeof e.av_segment_id === 'number') {
                e.av_segment_id = String(e.av_segment_id + 1);
              }
              if (e.av_segment_id.endsWith('.0')) {
                e.av_segment_id = e.av_segment_id.replace('.0', '');
              }
              // MODIFICACION A URL PUBLICAS DEL BUCKET 
              if (e.segment_screenshot_uri) {
                e.segment_screenshot_uri = e.segment_screenshot_uri.replace('storage.mtls.cloud.google.com', 'storage.googleapis.com');
              }
              if (e.segment_uri) {
                e.segment_uri = e.segment_uri.replace('storage.mtls.cloud.google.com', 'storage.googleapis.com');
              }
              e.selected = false;
              e.splitting = false;
              return e;
            }) as AvSegment[]
          ).sort((a: AvSegment, b: AvSegment) => a.start_s - b.start_s);
          this.originalAvSegments = structuredClone(this.avSegments);
          this.translateAvSegmentsToSpanish();

          if (this.avSegments.length === 1) {
            this.shortenVideo = false;
            this.selectedPromptOption = 'crop-only';
            this.onPromptSelectionChange();
            console.warn('Only 1 segment - shortening disabled.');
          }

          this.segmentsStatus = 'check_circle';
          if (!this.isAnalysisInProgress) {
            this.loading = false;
            this.stopAnalysisSimulation();
          }
          if (!this.nonLandscapeInputVideo) {
            this.generatePreviews();
          }
        },
        error: err => {
          this.loading = false;
          this.segmentsStatus = 'hourglass_top';
          console.error('Failed to load segments data:', err);
          alert(
            'Failed to load video segments. The video may still be processing. ' +
            'Please try again in a few moments.'
          );
          this.videoMagicPanel.close();
          this.videoUploadPanel.open();
        },
      });

    // Load transcription if available
    this.loadTranscription();
  }

  loadTranscription() {
    if (!this.analyseAudio || !this.folder) {
      this.transcriptionLoaded = true;
      return;
    }

    this.transcriptionLoading = true;
    this.transcriptionLoaded = false;
    const transcriptionUrl = `${this.folder}/${CONFIG.cloudStorage.files.subtitles}`;
    console.log('Loading transcription from:', transcriptionUrl);
    this.apiCallsService.getFromGcs(transcriptionUrl).subscribe({
      next: (data: string) => {
        console.log('VTT transcription loaded, length:', data.length);
        this.transcriptionText = data;
        this.transcriptionLoading = false;
        this.transcriptionLoaded = true;
      },
      error: (err) => {
        console.log('Error loading transcription:', err);
        this.transcriptionText = '';
        this.transcriptionLoading = false;
        this.transcriptionLoaded = true;
      }
    });
  }

  applyTranscription() {
    if (!this.transcriptionText) {
      this.snackBar.open('Transcription is empty', 'Dismiss', {
        duration: 2500,
      });
      return;
    }

    this.transcriptionLoading = true;
    this.apiCallsService
      .updateTranscription(this.folder, this.transcriptionText)
      .subscribe({
        next: (success: boolean) => {
          this.transcriptionLoading = false;
          if (success) {
            this.snackBar.open('Transcription updated successfully! Reloading...', 'Dismiss', {
              duration: 2500,
            });
            // Reload subtitles and segments to get updated transcription
            this.getSubtitlesTrack();
          } else {
            this.snackBar.open('Failed to update transcription', 'Dismiss', {
              duration: 2500,
            });
          }
        },
        error: (err: Error) => {
          this.transcriptionLoading = false;
          this.failHandler(err, this.folder, false);
        }
      });
  }

  getRenderedCombos(folder: string) {
    this.combosFolder = folder;
    this.loading = true;
    this.combinationStatus = 'pending';
    this.previewVideoElem.nativeElement.pause();
    this.videoMagicPanel.close();
    this.videoCombosPanel.open();
    this.combos = undefined;
    // Rendering can take a long time (especially for blur effects)
    // 80 retries * 6s = 480s = 8 minutes
    const maxCombosRetries = Math.min(this.maxRetries, 80);
    this.apiCallsService
      .getFromGcs(
        `${folder}/${CONFIG.cloudStorage.files.combos}`,
        CONFIG.retryDelay,
        maxCombosRetries
      )
      .subscribe({
        next: data => {
          this.combosJson = JSON.parse(data);
          this.setCombos();
          this.combinationStatus = 'check_circle';
          this.loading = false;
          this.previewVideoElem.nativeElement.pause();
          this.videoMagicPanel.close();
          this.videoCombosPanel.open();
          this.storeCombosApproval(false);
        },
        error: err => {
          this.loading = false;
          this.combinationStatus = 'hourglass_top';
          console.error('Failed to load rendered videos:', err);
          alert(
            'Rendering is taking longer than expected (>5 minutes).\n\n' +
            'This can happen for complex videos with blur effects or format conversions. ' +
            'The rendering may still be in progress.\n\n' +
            'Please wait a minute and try clicking "Load saved video" again to check if rendering has completed.'
          );
          this.videoCombosPanel.close();
          this.videoMagicPanel.open();
        },
      });
  }

  getVideoAnalysis() {
    this.analysisStatus = 'pending';
    // Usamos el máximo de reintentos configurado dinámicamente según la duración del video
    const maxAnalysisRetries = this.maxRetries;
    this.apiCallsService
      .getFromGcs(
        `${this.folder}/${CONFIG.cloudStorage.files.analysis}`,
        CONFIG.retryDelay,
        maxAnalysisRetries
      )
      .subscribe({
        next: data => {
          this.analysisJson = JSON.parse(data) as VideoAnalysisJson;
          this.analysisStatus = 'check_circle';
          this.videoObjects = this.parseAnalysis(
            this.analysisJson,
            (e: ObjectAnnotation) =>
              e.confidence > CONFIG.videoIntelligenceConfidenceThreshold
          );
          this.activeVideoObjects = this.videoObjects;
          this.getAvSegments();
        },
        error: err => {
          this.loading = false;
          this.analysisStatus = 'hourglass_top';
          console.error('Failed to load video analysis:', err);
          alert(
            'Failed to load video analysis. The video may still be processing. ' +
            'Please try again in a few moments.'
          );
          this.videoMagicPanel?.close();
          this.videoUploadPanel?.open();
        },
      });
  }

  getSubtitlesTrack() {
    // Si no hay análisis de audio, el VTT nunca va a existir — saltar directo al análisis.
    if (!this.analyseAudio) {
      console.warn('getSubtitlesTrack: analyseAudio=false, saltando VTT y llamando getVideoAnalysis() directamente.');
      this.transcriptStatus = 'hourglass_top';
      this.getVideoAnalysis();
      return;
    }

    this.transcriptStatus = 'pending';
    // Cap retries at 80 (480 seconds max wait = 8 minutes)
    const maxSubtitleRetries = Math.min(this.maxRetries, 80);
    this.apiCallsService
      .getFromGcs(
        `${this.folder}/${CONFIG.cloudStorage.files.subtitles}`,
        CONFIG.retryDelay,
        maxSubtitleRetries
      )
      .subscribe({
        next: data => {
          const dataUrl = `data:text/vtt;base64,${StringUtil.encode(data)}`;
          this.transcript = data;
          if (this.previewTrackElem) this.previewTrackElem.nativeElement.src = dataUrl;
          this.subtitlesTrack = this.previewTrackElem?.nativeElement.src ?? '';
          this.transcriptStatus = 'check_circle';
          this.getVideoAnalysis();
        },
        error: err => {
          this.transcriptStatus = 'hourglass_top';
          console.error('Failed to load subtitles:', err);
          this.loading = false;
          alert(
            'Failed to load video subtitles. This may happen if:\n' +
            '- The video is still being processed\n' +
            '- You selected a previously rendered video that was re-uploaded\n' +
            '- The subtitle file does not exist\n\n' +
            'Please try selecting the original uploaded video instead, ' +
            'or re-upload and process the video.'
          );
          this.videoMagicPanel?.close();
          this.videoCombosPanel?.close();
          this.videoUploadPanel?.open();
        },
      });
  }

  downloadTranscript(event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    if (this.transcript) {
      const blob = new Blob([this.transcript], { type: 'text/vtt' });
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'transcript.vtt';
      anchor.click();
      window.URL.revokeObjectURL(url);
    }
  }

  downloadReport(event?: Event) {
    if (event) {
      event.preventDefault();
    }
    if (!this.ciData) return;

    const fullReport = this.buildInsightsPayload();
    const reportData = {
      ...fullReport,
      report_sections: this.buildReportSectionsExport(),
      ciData: this.ciData,
      compassData: this.ciData // Retrocompatibilidad en export
    };

    const dataStr = JSON.stringify(reportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'creative_intelligence_report.json';
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  downloadCompassReport(event?: Event) {
    this.downloadReport(event);
  }

  selectedHistoryRun: string = '';

  private segmentsTranslationPromise: Promise<void> | null = null;

  private translateAvSegmentsToSpanish(): void {
    if (!this.avSegments || !this.avSegments.length) return;
    const payload = this.avSegments
      .filter((seg: any) => seg && typeof seg.description === 'string' && seg.description.trim().length > 0)
      .map((seg: any) => ({
        id: String(seg.av_segment_id),
        description: String(seg.description).trim(),
      }));
    if (!payload.length) return;

    this.segmentsTranslationPromise = firstValueFrom(
      this.apiCallsService.translateSegmentDescriptions(payload)
    )
      .then(translations => {
        if (!translations || typeof translations !== 'object' || !this.avSegments) return;
        let updated = false;
        this.avSegments = this.avSegments.map((seg: any) => {
          const tr = translations[String(seg.av_segment_id)];
          if (typeof tr === 'string' && tr.trim()) {
            updated = true;
            return { ...seg, description: tr.trim() };
          }
          return seg;
        });
        if (updated) {
          this.originalAvSegments = structuredClone(this.avSegments);
          this.cdRef.detectChanges();
        }
      })
      .catch(err => {
        console.warn('No se pudieron traducir las descripciones de escenas al español:', err);
      });
  }

  loadPreviousRun(folder: string) {
    this.loading = true;
    this.selectedFileDurationStr = 'Procesando...';
    this.selectedFileResolutionStr = 'Procesando...';
    this.startAnalysisSimulation();
    const response = this.apiCallsService.loadPreviousRun(folder);
    this.processVideo(response[0], response[1]);
  }

  loadPreviousRender(folder: string) {
    this.combos = undefined;
    this.getRenderedCombos(`${this.folder}/${folder}`);
  }
  showAnalysisModal = false;

  isAnalysisInProgress = false;
  isAnalysisComplete = false;
  autoLoadMockData() {
    this.apiCallsService.getRunsFromGcs().subscribe(result => {
      if (result.runs && result.runs.length > 0) {
        this.selectedHistoryRun = result.runs[0];
        this.encodedUserId = result.encodedUserId;
        this.loadPreviousRun(this.selectedHistoryRun);
      }
    });
  }

  activeDashboardTab = 'resumen';
  activeGeoMacroIndex = 0;
  currentProgressStep = 1;
  /** Estado de edición por campo en la pestaña Compass Insights */
  compassInsightsEditState: Record<string, boolean> = {};
  /** Sub-pestaña activa dentro de Compass Insights */
  compassInsightsTab = 'resumen';

  abcdActiveSlide = 0;
  abcdInterval: any;

  startAbcdCarousel(resetToZero = false) {
    this.stopAbcdCarousel();
    if (resetToZero) {
      this.abcdActiveSlide = 0;
      this.cdRef.detectChanges();
    }
    this.abcdInterval = setInterval(() => {
      this.abcdActiveSlide = (this.abcdActiveSlide + 1) % 5;
      this.cdRef.detectChanges();
    }, 4000); // changes every 4 seconds
  }

  stopAbcdCarousel() {
    if (this.abcdInterval) {
      clearInterval(this.abcdInterval);
    }
  }

  setAbcdSlide(index: number) {
    this.abcdActiveSlide = index;
    this.cdRef.detectChanges();
    // Reset timer when manually clicked
    this.startAbcdCarousel();
  }

  ngOnInit() {
    // Si el cliente abrió una URL única compartida (/?report=<share_id>), cargar directo el reporte
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const sharedReportId = params.get('report');
      if (sharedReportId && sharedReportId.trim()) {
        this.loadSharedClientReport(sharedReportId.trim());
      }
    }
  }

  get cleanVideoName(): string {
    const rawName = this.selectedFile?.name || this.selectedHistoryRun || 'Video_Subido.mp4';
    // Remove anything after the file extension to clean up generated IDs
    // Example: "Video_Subido.mp4 - asdqwaceacasdasd" -> "Video_Subido.mp4"
    return rawName.replace(/(\.(mp4|mov|avi|mkv|webm)).*$/i, '$1');
  }

  startAnalysisSimulation() {
    this.isAnalysisInProgress = true;
    this.isAnalysisComplete = false;
    this.currentProgressStep = 1;
    this.compassData = null;
    this.compassJson = '';
    this.compassStepError = '';
    this.startAbcdCarousel(true);
  }

  /** Advance the visible step indicator */
  private advanceStep(step: number) {
    this.currentProgressStep = step;
    this.cdRef.detectChanges();
  }

  stopAnalysisSimulation() {
    // Legacy usage (error path): just hide the modal
    this.isAnalysisInProgress = false;
    this.isAnalysisComplete = false;
    this.stopAbcdCarousel();
  }

  isCompassInsightsEditing(field: string): boolean {
    return !!this.compassInsightsEditState[field];
  }

  toggleCompassInsightsEdit(field: string): void {
    this.compassInsightsEditState[field] = !this.compassInsightsEditState[field];
  }

  setCompassInsightsTab(tab: string): void {
    this.compassInsightsTab = tab;
  }

  deleteCompassInsightItem(tab: string, index: number, subType?: string): void {
    if (!this.compassData) return;

    if (tab === 'geo' && this.compassData.geo_intelligence) {
      // Logic for removing territories or opportunities if needed
    } else if (tab === 'test' && this.compassData.testing_framework) {
      if (subType === 'testing_framework') {
        this.compassData.testing_framework.testing_framework?.splice(index, 1);
      }
    }
  }

  restoreCompassInsightsTab(tab: string): void {
    if (!this.compassData || !this.compassJson) return;
    const originalData = this.safeParseJson(this.compassJson);
    if (!originalData) return;

    if (tab === 'resumen' || tab === 'creative') {
      if (originalData.evaluacion_creativa) {
        this.compassData.evaluacion_creativa = JSON.parse(JSON.stringify(originalData.evaluacion_creativa));
      }
    } else if (tab === 'geo') {
      if (originalData.geo_intelligence) {
        this.compassData.geo_intelligence = JSON.parse(JSON.stringify(originalData.geo_intelligence));
      }
    } else if (tab === 'test') {
      if (originalData.testing_framework) {
        this.compassData.testing_framework = JSON.parse(JSON.stringify(originalData.testing_framework));
      }
    }
  }

  getCategoryIcon(categoryName: string): string {
    const name = categoryName.toLowerCase();

    // Tech & Science
    if (name.includes('tecnolog') || name.includes('tech') || name.includes('gadget') || name.includes('smartphone') || name.includes('ciencia')) return 'devices';
    // Music
    if (name.includes('música') || name.includes('music')) return 'music_note';
    // Sports
    if (name.includes('deporte') || name.includes('sport') || name.includes('fútbol')) return 'sports_soccer';
    // Fashion & Beauty
    if (name.includes('moda') || name.includes('fashion') || name.includes('ropa')) return 'checkroom';
    if (name.includes('belleza') || name.includes('beauty') || name.includes('maquillaje') || name.includes('cuidado personal')) return 'face_retouching_natural';
    // Gaming
    if (name.includes('gaming') || name.includes('juego') || name.includes('videojuego')) return 'sports_esports';
    // Education & Tutorials
    if (name.includes('educación') || name.includes('education') || name.includes('aprender') || name.includes('tutorial')) return 'school';
    // Vlogs, Blogs, People
    if (name.includes('vlog') || name.includes('lifestyle') || name.includes('estilo de vida') || name.includes('blog') || name.includes('persona')) return 'photo_camera';
    // Food & Drink
    if (name.includes('comida') || name.includes('food') || name.includes('receta') || name.includes('aliment') || name.includes('snack')) return 'restaurant';
    if (name.includes('bebida') || name.includes('drink') || name.includes('alcohol') || name.includes('licor')) return 'local_drink';
    // Travel & Events
    if (name.includes('viaje') || name.includes('travel') || name.includes('turismo') || name.includes('evento')) return 'flight';
    // Auto
    if (name.includes('auto') || name.includes('motor') || name.includes('vehículo') || name.includes('carro')) return 'directions_car';
    // Finance & Business
    if (name.includes('finanz') || name.includes('dinero') || name.includes('negocio') || name.includes('banc') || name.includes('econom')) return 'account_balance';
    // News & Politics
    if (name.includes('noticia') || name.includes('news') || name.includes('política')) return 'article';
    // Entertainment & Comedy
    if (name.includes('comedia') || name.includes('humor') || name.includes('entretenimiento') || name.includes('drama')) return 'theater_comedy';
    // Health & Wellness
    if (name.includes('salud') || name.includes('fitness') || name.includes('wellness') || name.includes('bienestar') || name.includes('médic')) return 'favorite';
    // Home & Family
    if (name.includes('hogar') || name.includes('home') || name.includes('casa') || name.includes('limpieza')) return 'home';
    if (name.includes('familia')) return 'family_restroom';
    // Pets
    if (name.includes('mascota') || name.includes('animal') || name.includes('pet') || name.includes('perro') || name.includes('gato')) return 'pets';
    // Retail & Shopping
    if (name.includes('retail') || name.includes('compras') || name.includes('shopping') || name.includes('tienda') || name.includes('e-commerce') || name.includes('ecommerce')) return 'shopping_cart';
    // Telco
    if (name.includes('telecom') || name.includes('internet') || name.includes('telefon') || name.includes('móvil')) return 'cell_tower';
    // Insurance / Security
    if (name.includes('segur') || name.includes('protect')) return 'shield';
    // Art & Design
    if (name.includes('arte') || name.includes('diseño') || name.includes('creativ')) return 'palette';

    // Movies & TV
    if (name.includes('cine') || name.includes('película') || name.includes('pelicula') || name.includes('corto') || name.includes('tráiler') || name.includes('trailer') || name.includes('animación') || name.includes('anime')) return 'movie';
    if (name.includes('programa') || name.includes('tv')) return 'tv';
    if (name.includes('documental')) return 'video_camera_front';
    if (name.includes('acción') || name.includes('accion') || name.includes('aventura')) return 'explore';
    if (name.includes('terror') || name.includes('suspenso')) return 'nightlight_round';
    if (name.includes('fantasía') || name.includes('ficción')) return 'rocket_launch';
    if (name.includes('extranjero')) return 'language';

    return 'category'; // Default icon
  }

  getImpactoBadgeClass(impacto: string): string {
    if (impacto === 'Alto') return 'ca-badge--high';
    if (impacto === 'Medio') return 'ca-badge--medium';
    return 'ca-badge--low';
  }

  getEsfuerzoBadgeClass(esfuerzo: string): string {
    if (esfuerzo === 'Alto') return 'ca-badge--low'; // Rojo/Amarillo
    if (esfuerzo === 'Medio') return 'ca-badge--medium';
    return 'ca-badge--high'; // Bajo esfuerzo = Verde (bueno)
  }

  getTipoBadgeClass(tipo: string): string {
    if (tipo === 'Creative') return 'ca-badge--creative';
    if (tipo === 'Geo') return 'ca-badge--progress'; // Azul
    return 'ca-badge--locked'; // Morado o gris
  }

  /**
   * Parsea JSON de forma robusta tolerando markdown de Gemini (backticks, espacios).
   * Intenta primero JSON.parse directo, luego extrae del bloque de código, luego busca el primer objeto/array.
   */
  private safeParseJson(rawString: string): any {
    if (!rawString) return null;
    let s = rawString.trim();

    // Intento 1: parseo directo
    try {
      return JSON.parse(s);
    } catch (e) {
      // continuo
    }

    // Intento 2: Remover delimitadores markdown si existen ```json ... ``` o ``` ... ```
    const markdownRegex = /^```[a-zA-Z]*\n([\s\S]*?)```$/m;
    const match = s.match(markdownRegex);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1].trim());
      } catch (e) {
        // continuo
      }
    }

    // Intento 3: Encontrar el primer { o [ y el último } o ]
    const firstBrace = s.indexOf('{');
    const firstBracket = s.indexOf('[');
    let startIdx = -1;
    let isObject = true;

    if (firstBrace !== -1 && firstBracket !== -1) {
      if (firstBrace < firstBracket) { startIdx = firstBrace; isObject = true; }
      else { startIdx = firstBracket; isObject = false; }
    } else if (firstBrace !== -1) {
      startIdx = firstBrace; isObject = true;
    } else if (firstBracket !== -1) {
      startIdx = firstBracket; isObject = false;
    }

    if (startIdx !== -1) {
      const endChar = isObject ? '}' : ']';
      const endIdx = s.lastIndexOf(endChar);
      if (endIdx > startIdx) {
        const potentialJson = s.substring(startIdx, endIdx + 1);
        try {
          return JSON.parse(potentialJson);
        } catch (e) {
          console.warn('safeParseJson failed even after extracting substring', e);
        }
      }
    }

    // Intento 4: Reparación de JSON truncado (muy común en LLMs)
    if (s.startsWith('{') || s.startsWith('[')) {
      try {
        let fixed = s.trim();
        // Remover trailing comma (e.g. `[ ,`) o texto incompleto (e.g. `[ "a", `)
        fixed = fixed.replace(/,\s*$/, '');
        // Contar llaves y corchetes
        const openBraces = (fixed.match(/{/g) || []).length;
        const closeBraces = (fixed.match(/}/g) || []).length;
        const openBrackets = (fixed.match(/\[/g) || []).length;
        const closeBrackets = (fixed.match(/\]/g) || []).length;

        for (let i = 0; i < openBrackets - closeBrackets; i++) fixed += ']';
        for (let i = 0; i < openBraces - closeBraces; i++) fixed += '}';

        return JSON.parse(fixed);
      } catch (e) {
        console.warn('safeParseJson truncated repair failed', e);
      }
    }

    console.warn('safeParseJson failed totally on:', rawString);
    // En lugar de lanzar error y romper el flujo, retornamos un objeto vacío por defecto
    return {};
  }

  goToReport() {
    this.isAnalysisInProgress = false;
    this.stepper.next();
    setTimeout(() => this.initGeoMap(), 500);
  }

  goToCompass() {
    this.goToReport();
  }

  skipToResults() {
    if (this.stepper) {
      this.stepper.linear = false;
      this.stepper.selectedIndex = 2;
      setTimeout(() => {
        // Volver a poner en linear = true (o dejarlo en false si se prefiere)
        // this.stepper.linear = true;
        this.initGeoMap();
      }, 500);
    }
  }

  goToInsights() {
    this.isAnalysisInProgress = false;
    this.stepper.next();
  }

  setDashboardTab(tab: string) {
    this.activeDashboardTab = tab;
    if (tab === 'geo') {
      setTimeout(() => {
        this.initGeoMap();
      }, 100);
    } else if (tab === 'category') {
      setTimeout(() => {
        this.initCategoryCharts();
      }, 100);
    }
  }

  initCategoryCharts() {
    const chartEl = document.getElementById('channel-donut-chart');
    if (!chartEl) return;

    if (!this.categoryChartInstance) {
      this.categoryChartInstance = echarts.init(chartEl);
    }

    const option = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        right: '10%',
        top: 'center',
        icon: 'circle',
        textStyle: {
          color: '#64748b'
        }
      },
      color: ['#ff0000', '#6366f1', '#3b82f6', '#eab308', '#f59e0b'],
      series: [
        {
          name: 'Afinidad',
          type: 'pie',
          radius: ['50%', '70%'],
          center: ['30%', '50%'],
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: 'center',
            formatter: '{val|83}\n{desc|Afinidad\npromedio}',
            rich: {
              val: {
                fontSize: 32,
                fontWeight: 'bold',
                color: '#0f172a',
                lineHeight: 40
              },
              desc: {
                fontSize: 11,
                color: '#64748b',
                lineHeight: 14
              }
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: 92, name: 'YouTube (92/100)' },
            { value: 85, name: 'CTV (85/100)' },
            { value: 78, name: 'Mobile (78/100)' },
            { value: 65, name: 'Web (65/100)' },
            { value: 55, name: 'Social (55/100)' }
          ]
        }
      ]
    };

    this.categoryChartInstance.setOption(option);
  }

  /** Imagen de fondo de la tarjeta de territorio, por posición en el reporte. */
  getTerritoryImage(index: number): string {
    return this.territorialExamples[index % this.territorialExamples.length].bg;
  }

  /** Lista curada de adaptaciones territoriales para el modal comercial de 2 vistas. */
  trackByTerritoryOrigIdx(_index: number, item: { origIdx: number }): number {
    return item.origIdx;
  }

  get territoryModalItems(): TerritoryAdaptationItem[] {
    const caRoot: any = (this.ciData as any)?.creative_adaptation;
    const rootAdaptations: any[] = Array.isArray(caRoot?.adaptations) ? caRoot.adaptations : [];
    const recommendedFormatRationale = String(caRoot?.recommended_format?.alignment_rationale || '').trim();
    const ctx: any = (this.ciData as any)?.contexto_campania || {};
    const brandGuidelines = String(ctx?.lineamientos_marca || '').trim();
    const campaignObjLabel = String(ctx?.objetivo_campania || this.campaignObjective || '').trim();
    const businessObjLabel = String(ctx?.objetivo_negocio || '').trim();

    return this.displayedTerritories.map((item) => {
      const p75Op = this.getP75OpportunityForTerritory(item.origIdx);
      const rawPop = Number(p75Op?.audiencia_adultos || 0);
      const matchedAdaptation =
        item.ter?.creative_adaptation ||
        rootAdaptations[item.origIdx] ||
        null;
      const backing = buildTerritoryBackingNarrative({
        territoryId: String(matchedAdaptation?.territorio_id || `T${item.origIdx + 1}`),
        territory: item.ter,
        creativeAdaptation: matchedAdaptation,
        p75Opportunity: p75Op,
        avSegments: this.avSegments || [],
        campaignName: this.campaignName,
        campaignObjective: campaignObjLabel,
        businessObjective: businessObjLabel,
        audience: this.reportAudienceLabel,
      });
      return {
        origIdx: item.origIdx,
        name: this.getTerritoryName(item.ter),
        location: this.getTerritoryLocationLabel(item.ter, item.origIdx),
        territory: item.ter,
        creativeAdaptation: matchedAdaptation,
        recommendedFormatRationale,
        brandGuidelines,
        backing,
        estimatedPopulation: rawPop > 0 ? rawPop : null,
        zones: this.getTerritoryZonesBreakdown(item.origIdx).topZones.map(z => ({
          label: z.label,
          municipio: z.municipio,
          estado: z.estado,
        })),
      };
    });
  }

  /** Territorio actualmente seleccionado para sincronización visual mapa ↔ tarjetas. */
  activeTerritoryOrigIdx: number | null = null;
  /** Índice inicial de la ventana de 3 tarjetas en el carrusel vertical (>3 territorios). */
  geoCardWindowStart = 0;
  /** Panel compacto "Ver todos" para volúmenes altos (>= 7 territorios). */
  geoShowAllList = false;
  /** Activa la capa cartográfica de demostración únicamente mientras MapLibre/Deck.GL no haya cargado tiles reales. */
  mapTilesFallbackActive = true;

  /** Marcadores proyectados desde coordenadas reales (coordenada_central) para la vista cartográfica de prueba. */
  get geoDemoMapMarkers(): Array<{
    origIdx: number;
    displayNum: string;
    name: string;
    location: string;
    xPct: number;
    yPct: number;
    active: boolean;
  }> {
    const items = this.displayedTerritories;
    if (!items.length) return [];

    // Extraer coordenadas reales disponibles (sin inventar ubicaciones)
    const parsed = items.map((item, idx) => {
      const p75Op = this.getP75OpportunityForTerritory(item.origIdx);
      let lat: number | null = null;
      let lng: number | null = null;
      if (p75Op?.coordenada_central) {
        const parts = p75Op.coordenada_central.split(',');
        const pLat = parseFloat(parts[0]?.trim() || '');
        const pLng = parseFloat(parts[1]?.trim() || '');
        if (!isNaN(pLat) && !isNaN(pLng)) {
          lat = pLat;
          lng = pLng;
        }
      }
      return {
        origIdx: item.origIdx,
        displayNum: idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`,
        name: this.getTerritoryName(item.ter),
        location: this.getTerritoryLocationLabel(item.ter, item.origIdx),
        lat,
        lng,
      };
    });

    const valid = parsed.filter(p => p.lat !== null && p.lng !== null);
    if (!valid.length) return [];

    // Proyección proporcional sobre el área visible izquierda del mapa (x: 12%..60%, y: 18%..78%)
    const lats = valid.map(v => v.lat as number);
    const lngs = valid.map(v => v.lng as number);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latSpan = Math.max(0.5, maxLat - minLat);
    const lngSpan = Math.max(0.5, maxLng - minLng);

    return valid.map(v => {
      const normX = valid.length === 1 ? 0.5 : ((v.lng as number) - minLng) / lngSpan;
      const normY = valid.length === 1 ? 0.5 : 1 - ((v.lat as number) - minLat) / latSpan;
      return {
        origIdx: v.origIdx,
        displayNum: v.displayNum,
        name: v.name,
        location: v.location,
        xPct: Math.round((14 + normX * 44) * 10) / 10,
        yPct: Math.round((20 + normY * 56) * 10) / 10,
        active: this.activeTerritoryOrigIdx === v.origIdx,
      };
    });
  }

  /** Tarjetas visibles en el carrusel vertical (máximo 3 a la vez). */
  get visibleGeoTerritories(): Array<{ ter: V2Territory; origIdx: number; displayIdx: number }> {
    const all = this.displayedTerritories;
    const maxStart = Math.max(0, all.length - 3);
    if (this.geoCardWindowStart > maxStart) {
      this.geoCardWindowStart = maxStart;
    }
    return all
      .slice(this.geoCardWindowStart, this.geoCardWindowStart + 3)
      .map((item, offset) => ({
        ...item,
        displayIdx: this.geoCardWindowStart + offset,
      }));
  }

  get canStepGeoCardsUp(): boolean {
    return this.geoCardWindowStart > 0;
  }

  get canStepGeoCardsDown(): boolean {
    return this.geoCardWindowStart + 3 < this.displayedTerritories.length;
  }

  get geoCarouselPositionLabel(): string {
    const total = this.displayedTerritories.length;
    if (total === 0) return '00 / 00';
    const activePos = this.activeTerritoryOrigIdx !== null
      ? this.displayedTerritories.findIndex(d => d.origIdx === this.activeTerritoryOrigIdx)
      : -1;
    const current = (activePos >= 0 ? activePos : this.geoCardWindowStart) + 1;
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${pad(current)} / ${pad(total)}`;
  }

  stepGeoCards(delta: number): void {
    const maxStart = Math.max(0, this.displayedTerritories.length - 3);
    this.geoCardWindowStart = Math.max(0, Math.min(maxStart, this.geoCardWindowStart + delta));
  }

  ensureTerritoryVisibleInCarousel(origIdx: number): void {
    const pos = this.displayedTerritories.findIndex(d => d.origIdx === origIdx);
    if (pos < 0) return;
    if (pos < this.geoCardWindowStart) {
      this.geoCardWindowStart = pos;
    } else if (pos >= this.geoCardWindowStart + 3) {
      this.geoCardWindowStart = Math.max(0, pos - 2);
    }
  }

  getTerritoryOpportunityCount(territory: V2Territory): number {
    return territory.oportunidades?.length || territory.oportunidades_creativas?.length || 0;
  }

  /** Nombre del territorio sin el sufijo de agrupación, para el título de la tarjeta. */
  getTerritoryName(territory: V2Territory): string {
    return (territory.nombre || territory.demografia?.nombre || 'Territorio').split(' + ')[0].trim();
  }

  /** Ubicación geográfica real del territorio (sin GeoKeys, P75 ni nombres inventados). */
  getTerritoryLocationLabel(territory: V2Territory, idx?: number): string {
    if (idx !== undefined) {
      const p75Op = this.getP75OpportunityForTerritory(idx);
      const topMun = p75Op?.top_municipios?.[0];
      if (topMun?.municipio) {
        return topMun.estado && topMun.estado !== topMun.municipio
          ? `${topMun.municipio}, ${topMun.estado}`
          : topMun.municipio;
      }
    }
    const rawLoc = (territory as any)?.ubicacion || (territory as any)?.ciudad || '';
    return typeof rawLoc === 'string' ? rawLoc.trim() : '';
  }

  /** Selecciona un territorio en la columna de tarjetas y centra el mapa si existen coordenadas reales. */
  selectTerritoryOnMap(origIdx: number): void {
    this.activeTerritoryOrigIdx = origIdx;
    this.geoShowAllList = false;
    this.ensureTerritoryVisibleInCarousel(origIdx);
    const p75Op = this.getP75OpportunityForTerritory(origIdx);
    if (p75Op?.coordenada_central && this.mapInstance) {
      const [latStr, lngStr] = p75Op.coordenada_central.split(',');
      const lat = parseFloat(latStr.trim());
      const lng = parseFloat(lngStr.trim());
      if (!isNaN(lat) && !isNaN(lng)) {
        try {
          this.mapInstance.flyTo({ center: [lng, lat], zoom: 6.5, speed: 1.1, essential: true });
        } catch (_) {}
      }
    }
  }

  /** Top 5 oportunidades P75 ordenadas igual que las enviadas a Vertex AI y los mini-mapas. */
  getTopP75Opportunities(): GeoKeyClassifyResponse['opportunities'] {
    return [...(this.geoP75Result?.opportunities || [])]
      .sort((a, b) => b.total_geokeys_principal - a.total_geokeys_principal)
      .slice(0, 5);
  }

  /** Retorna la oportunidad P75 asociada a un territorio del reporte. */
  getP75OpportunityForTerritory(idx: number): GeoKeyClassifyResponse['opportunities'][number] | null {
    const top = this.getTopP75Opportunities();
    return top[idx] || null;
  }

  /** Subtítulo de la tarjeta: cobertura real de GeoKeys asignadas. */
  getTerritorySubtitle(territory: V2Territory, idx?: number): string {
    if (idx !== undefined) {
      const p75Op = this.getP75OpportunityForTerritory(idx);
      if (p75Op) {
        const topCity = p75Op.top_municipios?.[0]?.municipio;
        return `${p75Op.total_geokeys_principal.toLocaleString()} GeoKeys asignadas${topCity ? ' · ' + topCity : ''}`;
      }
    }
    return territory.demografia?.clasificacion || '';
  }

  /** Desglose exacto de zonas que siempre cuadra al 100% con el total de GeoKeys asignadas (Top 5 + Otros municipios = Total). */
  getTerritoryZonesBreakdown(idx: number): {
    topZones: Array<{ label: string; municipio: string; estado: string; geokeys: number }>;
    remainingGeoKeys: number;
    totalGeoKeys: number;
  } {
    const p75Op = this.getP75OpportunityForTerritory(idx);
    if (!p75Op) return { topZones: [], remainingGeoKeys: 0, totalGeoKeys: 0 };
    const totalGeoKeys = Number(p75Op.total_geokeys_principal || 0);
    const topZones = (p75Op.top_municipios || []).slice(0, 5).map(m => ({
      label: m.estado ? `${m.municipio}, ${m.estado}` : m.municipio,
      municipio: m.municipio,
      estado: m.estado || '',
      geokeys: Number(m.geokeys || 0),
    }));
    const topSum = topZones.reduce((acc, z) => acc + z.geokeys, 0);
    const remainingGeoKeys = Math.max(0, totalGeoKeys - topSum);
    return { topZones, remainingGeoKeys, totalGeoKeys };
  }

  /** Etiqueta de formato oficial (Paso 5: Adaptación Creativa) precedida por "Formato ". */
  getTerritoryFormatLabel(territory: V2Territory): string {
    const ca = territory.creative_adaptation;
    if (ca) {
      if (!ca.opportunity_detected) return 'Formato Video Máster';
      if (ca.selected_format) {
        const key = String(ca.selected_format).toLowerCase().replace(/[-\s]+/g, '_') as CreativeFormatId;
        return formatCommercialFormatName(CREATIVE_FORMATS_CATALOG[key]?.name || ca.selected_format);
      }
    }
    const firstAdapt = territory.adaptaciones?.[0];
    if (firstAdapt?.formato) {
      const key = String(firstAdapt.formato).toLowerCase().replace(/[-\s]+/g, '_') as CreativeFormatId;
      return formatCommercialFormatName(CREATIVE_FORMATS_CATALOG[key]?.name || firstAdapt.formato);
    }
    return '';
  }

  /** Dimensiones activas del Framework de Adaptación Creativa (soporta array oficial v2 y objeto legacy). */
  getCreativeAdaptationDimensions(territory: V2Territory): Array<{ key: string; label: string; icon: string; text: string }> {
    const dims: any = territory.creative_adaptation?.adaptation_dimensions;
    if (!dims) return [];

    const dimCatalog: Record<string, { label: string; icon: string; desc: string }> = {
      personalizacion_geografica: {
        label: 'Personalización Geográfica',
        icon: 'public',
        desc: 'Referencias a ubicaciones y zonas concretas respaldadas por Overture Maps.',
      },
      contextualizacion_ocasion_uso: {
        label: 'Contextualización de Ocasión de Uso',
        icon: 'explore',
        desc: 'Conexión del producto con el entorno y momento territorial de la categoría.',
      },
      enfasis_en_beneficios: {
        label: 'Énfasis en Beneficios',
        icon: 'workspace_premium',
        desc: 'Destacar beneficios reales del producto alineados a la oportunidad detectada.',
      },
      adaptacion_cta: {
        label: 'Adaptación de CTA',
        icon: 'ads_click',
        desc: 'Ajuste de la llamada a la acción coherente con el objetivo de campaña.',
      },
    };

    if (Array.isArray(dims)) {
      return dims
        .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
        .map(rawKey => {
          const key = rawKey.trim().toLowerCase();
          const info = dimCatalog[key];
          return {
            key,
            label: info?.label || rawKey.replace(/_/g, ' '),
            icon: info?.icon || 'auto_awesome',
            text: info?.desc || 'Dimensión activa aplicada en la adaptación territorial.',
          };
        });
    }

    const items: Array<{ key: string; label: string; icon: string; text: string | null }> = [
      { key: 'context', label: 'Contexto Territorial', icon: 'public', text: dims.context ?? null },
      { key: 'audience', label: 'Audiencia y Estrato', icon: 'groups', text: dims.audience ?? null },
      { key: 'product_value', label: 'Propuesta de Producto', icon: 'workspace_premium', text: dims.product_value ?? null },
      { key: 'creative_structure', label: 'Estructura Creativa', icon: 'movie_edit', text: dims.creative_structure ?? null },
    ];
    return items.filter((item): item is { key: string; label: string; icon: string; text: string } =>
      typeof item.text === 'string' && item.text.trim().length > 0
    );
  }

  /** Señales territoriales/geo utilizadas en Adaptación Creativa (soporta territorial_signals y geo_signals). */
  getCreativeAdaptationGeoSignals(territory: V2Territory): string[] {
    const ev = territory.creative_adaptation?.evidence_used;
    if (!ev) return [];
    return [...(ev.territorial_signals || []), ...(ev.geo_signals || [])].filter(Boolean);
  }

  /** Limitaciones/guardrails formateadas como texto legible (soporta string o string[]). */
  getCreativeAdaptationLimitations(territory: V2Territory): string {
    const lim = territory.creative_adaptation?.limitations;
    if (!lim) return '';
    if (Array.isArray(lim)) return lim.filter(Boolean).join(' · ');
    return String(lim);
  }

  /** Etiqueta ejecutiva limpia para cada dimensión de Adaptación Creativa. */
  formatDimensionLabel(dimKey?: string): string {
    const map: Record<string, string> = {
      personalizacion_geografica: 'Personalización Geográfica',
      contextualizacion_ocasion_uso: 'Ocasión de Uso',
      enfasis_en_beneficios: 'Beneficios del Producto',
      adaptacion_cta: 'Llamado a la Acción (CTA)',
    };
    const norm = String(dimKey || '').trim().toLowerCase();
    return map[norm] || (dimKey ? dimKey.replace(/_/g, ' ') : 'Adaptación Territorial');
  }

  /** Tarjetas protagonistas de Adaptación Creativa para el reporte principal (filtrables por territorio). */
  getReportAdaptationShowcaseCards(): Array<{
    territoryIndex: number;
    territoryName: string;
    territoryGeoKeys: number;
    opportunityDetected: boolean;
    formatName: string;
    titulo: string;
    dimensionLabel: string;
    tipo: string;
    intervencion: string;
    copy: string;
    cta: string;
    momento: string;
    justificacion: string;
  }> {
    const ters = this.ciData?.geo_intelligence?.territorios || [];
    const recFmt = this.getRecommendedCampaignFormat()?.formatName || '';
    const cards: Array<{
      territoryIndex: number;
      territoryName: string;
      territoryGeoKeys: number;
      opportunityDetected: boolean;
      formatName: string;
      titulo: string;
      dimensionLabel: string;
      tipo: string;
      intervencion: string;
      copy: string;
      cta: string;
      momento: string;
      justificacion: string;
    }> = [];

    ters.forEach((ter, idx) => {
      if (this.activeAdaptationShowcaseFilter !== 'all' && this.activeAdaptationShowcaseFilter !== idx) {
        return;
      }
      const p75Op = this.getP75OpportunityForTerritory(idx);
      const terName = this.getTerritoryName(ter);
      const gkCount = p75Op?.total_geokeys_principal || 0;
      const ca = ter.creative_adaptation;

      if (ca && ca.opportunity_detected === false) {
        cards.push({
          territoryIndex: idx,
          territoryName: terName,
          territoryGeoKeys: gkCount,
          opportunityDetected: false,
          formatName: 'Video Máster',
          titulo: 'Mantener Video Máster original',
          dimensionLabel: 'Sin adaptación forzada',
          tipo: 'KEEP',
          intervencion: '',
          copy: '',
          cta: '',
          momento: '',
          justificacion: ca.rationale || ca.opportunity_summary || 'El video máster ya cubre adecuadamente esta zona.',
        });
        return;
      }

      const fmtName = this.getTerritoryFormatLabel(ter) || recFmt || 'Formato Recomendado';
      const proposals = ca?.adaptation_proposals;

      if (Array.isArray(proposals) && proposals.length > 0) {
        proposals.forEach((p, pIdx) => {
          cards.push({
            territoryIndex: idx,
            territoryName: terName,
            territoryGeoKeys: gkCount,
            opportunityDetected: true,
            formatName: fmtName,
            titulo: p.titulo || `Propuesta ${pIdx + 1} · ${terName}`,
            dimensionLabel: this.formatDimensionLabel(p.dimension),
            tipo: p.tipo || ca?.tipo || 'ADAPT',
            intervencion: p.intervencion || ca?.intervencion || 'personalize',
            copy: p.creative_copy || ca?.creative_copy || '',
            cta: p.cta || ca?.cta || '',
            momento: p.momento_sugerido || '',
            justificacion: p.justificacion || ca?.rationale || '',
          });
        });
      } else if (ca && ca.opportunity_detected) {
        cards.push({
          territoryIndex: idx,
          territoryName: terName,
          territoryGeoKeys: gkCount,
          opportunityDetected: true,
          formatName: fmtName,
          titulo: ca.opportunity_summary || `Adaptación para ${terName}`,
          dimensionLabel: Array.isArray(ca.adaptation_dimensions) && ca.adaptation_dimensions[0]
            ? this.formatDimensionLabel(ca.adaptation_dimensions[0])
            : 'Adaptación Territorial',
          tipo: ca.tipo || 'ADAPT',
          intervencion: ca.intervencion || 'personalize',
          copy: ca.creative_copy || '',
          cta: ca.cta || '',
          momento: '',
          justificacion: ca.rationale || ca.format_rationale || '',
        });
      }
    });

    return cards;
  }

  /** Tarjetas encapsuladas por cada CATEGORÍA seleccionada (hasta 5): título = categoría, adentro = copy, posibles adaptaciones y territorios/geos seleccionados. */
  getCategoryAdaptationCards(): Array<{
    territoryIndex: number;
    numberLabel: string;
    categoryTitle: string;
    opportunityDetected: boolean;
    opportunitySummary: string;
    copy: string;
    cta: string;
    rationale: string;
    possibleAdaptations: Array<{
      numberLabel: string;
      titulo: string;
      dimensionLabel: string;
      tipo: string;
      copy: string;
      cta: string;
      escenaYUbicacion?: string;
      construccionDiseno?: string;
      elementosIncorporar?: string[];
      justificacion: string;
      consideraciones?: string;
    }>;
    selectedZones: Array<{ label: string; geokeys: number }>;
    totalGeoKeys: number;
  }> {
    const ters = this.ciData?.geo_intelligence?.territorios || [];
    const rootAdaptations: any[] = Array.isArray((this.ciData as any)?.creative_adaptation?.adaptations)
      ? (this.ciData as any).creative_adaptation.adaptations
      : [];
    return ters.slice(0, 5).map((ter, idx) => {
      const p75Op = this.getP75OpportunityForTerritory(idx);
      const ca =
        ter.creative_adaptation ||
        rootAdaptations.find(a => ter?.territorio_id && String(a?.territorio_id) === String(ter.territorio_id)) ||
        rootAdaptations[idx] ||
        null;
      const opportunityDetected = ca ? ca.opportunity_detected !== false : true;

      // Zonas / territorios (municipios + estados) seleccionados para ESTA categoría
      let selectedZones: Array<{ label: string; geokeys: number }> = [];
      if (p75Op?.top_municipios?.length) {
        selectedZones = p75Op.top_municipios.map(m => ({
          label: m.estado ? `${m.municipio}, ${m.estado}` : m.municipio,
          geokeys: m.geokeys,
        }));
      } else if (ter.temas_mapa?.length) {
        selectedZones = ter.temas_mapa.map(z => ({ label: z, geokeys: 0 }));
      } else {
        selectedZones = [{ label: this.getTerritoryName(ter), geokeys: 0 }];
      }

      // Posibles adaptaciones encapsuladas exclusivamente para ESTA categoría
      let possibleAdaptations: Array<{
        numberLabel: string;
        titulo: string;
        dimensionLabel: string;
        tipo: string;
        copy: string;
        cta: string;
        escenaYUbicacion?: string;
        construccionDiseno?: string;
        elementosIncorporar?: string[];
        justificacion: string;
        consideraciones?: string;
      }> = [];

      if (opportunityDetected) {
        if (ca?.adaptation_proposals && ca.adaptation_proposals.length > 0) {
          const p = ca.adaptation_proposals[0];
          possibleAdaptations = [
            {
              numberLabel: '01',
              titulo: p.titulo || ca.opportunity_summary || `Adaptación para ${this.getTerritoryName(ter)}`,
              dimensionLabel: this.formatDimensionLabel(p.dimension),
              tipo: p.tipo || ca.tipo || 'ADAPT',
              copy: p.creative_copy || ca.creative_copy || '',
              cta: p.cta || ca.cta || '',
              escenaYUbicacion: p.escena_y_ubicacion || p.integracion_audiovisual || p.momento_sugerido || '',
              construccionDiseno: p.construccion_diseno || p.propuesta_creativa || ca.format_rationale || '',
              elementosIncorporar: Array.isArray(p.elementos_incorporar) ? p.elementos_incorporar : [],
              justificacion: p.justificacion || ca.rationale || '',
              consideraciones: p.consideraciones || '',
            },
          ];
        } else if (ter.adaptaciones && ter.adaptaciones.length > 0) {
          const ad = ter.adaptaciones[0];
          possibleAdaptations = [
            {
              numberLabel: '01',
              titulo: ad.titulo || `Adaptación para ${this.getTerritoryName(ter)}`,
              dimensionLabel: 'Adaptación Territorial',
              tipo: ad.tipo || 'ADAPT',
              copy: ca?.creative_copy || ad.descripcion || '',
              cta: ca?.cta || '',
              construccionDiseno: ca?.format_rationale || '',
              justificacion: ca?.rationale || '',
            },
          ];
        } else if (ca?.creative_copy) {
          possibleAdaptations = [
            {
              numberLabel: '01',
              titulo: ca.opportunity_summary || `Adaptación para ${this.getTerritoryName(ter)}`,
              dimensionLabel: Array.isArray(ca.adaptation_dimensions) && ca.adaptation_dimensions[0]
                ? this.formatDimensionLabel(ca.adaptation_dimensions[0])
                : 'Adaptación Territorial',
              tipo: ca.tipo || 'ADAPT',
              copy: ca.creative_copy,
              cta: ca.cta || '',
              construccionDiseno: ca.format_rationale || '',
              justificacion: ca.rationale || '',
            },
          ];
        }
      }

      const mainCopy =
        ca?.creative_copy ||
        possibleAdaptations[0]?.copy ||
        ter.resumen ||
        '';
      const mainCta = ca?.cta || possibleAdaptations[0]?.cta || '';

      return {
        territoryIndex: idx,
        numberLabel: String(idx + 1).padStart(2, '0'),
        categoryTitle: this.getTerritoryName(ter),
        opportunityDetected,
        opportunitySummary: ca?.opportunity_summary || ter.resumen || '',
        copy: mainCopy,
        cta: mainCta,
        rationale: ca?.rationale || '',
        possibleAdaptations,
        selectedZones,
        totalGeoKeys: p75Op?.total_geokeys_principal || 0,
      };
    });
  }

  /** Retorna el objeto completo del formato único recomendado (nombre, descripción, GIF preview e idealFor). */
  getRecommendedFormatDetails(): {
    id: string;
    name: string;
    description: string;
    previewUrl: string;
    idealFor: string[];
  } {
    const rec = this.getRecommendedCampaignFormat();
    const rawId = (rec?.formatId || this.activeTerritory?.creative_adaptation?.selected_format || 'canvas')
      .toLowerCase()
      .replace(/[-\s]+/g, '_') as CreativeFormatId;
    const cat = CREATIVE_FORMATS_CATALOG[rawId] || CREATIVE_FORMATS_CATALOG.canvas;
    return {
      id: cat.id,
      name: rec?.formatName || cat.name,
      description: cat.description,
      previewUrl: cat.defaultPreviewUrl,
      idealFor: cat.idealFor,
    };
  }

  /** Retorna el ÚNICO formato oficial recomendado para toda la campaña (Negocio + Campaña + ABCD). */
  getRecommendedCampaignFormat(): {
    formatId: string;
    formatName: string;
    alignmentRationale: string;
    businessObjectiveFit?: string;
    campaignObjectiveFit?: string;
    abcdAlignment?: string;
    adaptedTerritoriesCount: number;
    videoMasterCount: number;
  } | null {
    const caRoot: any = (this.ciData as any)?.creative_adaptation;
    const summary = this.getCreativeAdaptationGlobalSummary();
    const rec = caRoot?.recommended_format;

    let formatId: string | null = rec?.format_id || null;
    if (!formatId) {
      // Fallback: tomar el formato seleccionado en la primera oportunidad adaptada
      const ters = this.ciData?.geo_intelligence?.territorios || [];
      const firstAdapted = ters.find(t => t.creative_adaptation?.opportunity_detected && t.creative_adaptation?.selected_format);
      formatId = firstAdapted?.creative_adaptation?.selected_format || null;
    }
    if (!formatId) return null;

    const normId = String(formatId).toLowerCase().replace(/[-\s]+/g, '_') as CreativeFormatId;
    const catalogEntry = CREATIVE_FORMATS_CATALOG[normId];
    return {
      formatId: normId,
      formatName: rec?.format_name || catalogEntry?.name || formatId,
      alignmentRationale: rec?.alignment_rationale || caRoot?.summary || '',
      businessObjectiveFit: rec?.business_objective_fit || undefined,
      campaignObjectiveFit: rec?.campaign_objective_fit || undefined,
      abcdAlignment: rec?.abcd_alignment || undefined,
      adaptedTerritoriesCount: summary.adaptedCount,
      videoMasterCount: summary.videoMasterCount,
    };
  }

  /** Lista completa (con lugares y motivo de selección) de todas las zonas de la categoría activa para el desplegable en Propuestas. */
  getActiveTerritoryZonesList(): {
    total: number;
    items: Array<{
      geokey: string;
      municipio: string;
      estado: string;
      adults: number;
      lat?: number;
      lng?: number;
      lugares: string;
      motivo: string;
    }>;
  } {
    const activeP75 = this.getP75OpportunityForTerritory(this.selectedTerritoryIndex);
    const q = (this.proposalZonesSearch || '').trim().toLowerCase();

    if (activeP75?.zone_details && activeP75.zone_details.length > 0) {
      const all = activeP75.zone_details;
      const filtered = q
        ? all.filter(
            z =>
              z.municipio.toLowerCase().includes(q) ||
              z.estado.toLowerCase().includes(q) ||
              z.geokey.toLowerCase().includes(q) ||
              (z.lugares || '').toLowerCase().includes(q) ||
              (z.motivo || '').toLowerCase().includes(q)
          )
        : all;
      return { total: all.length, items: filtered };
    }

    const fallback = this.getActiveTerritoryGeoKeys();
    const mapped = fallback.items.map(it => ({
      geokey: it.geokey,
      municipio: it.municipio,
      estado: it.estado,
      adults: it.adults,
      lugares: (activeP75?.ejemplos_negocios || []).slice(0, 3).join(' · '),
      motivo: activeP75?.nombre ? `Seleccionada en ${activeP75.nombre}` : '',
    }));
    const filtered = q
      ? mapped.filter(
          z =>
            z.municipio.toLowerCase().includes(q) ||
            z.estado.toLowerCase().includes(q) ||
            z.geokey.toLowerCase().includes(q) ||
            z.lugares.toLowerCase().includes(q)
        )
      : mapped;
    return { total: fallback.total, items: filtered };
  }

  /** Lista completa (y filtrable) de todas las GeoKeys H3 L7 que abarcan la categoría/territorio activo. */
  getActiveTerritoryGeoKeys(): {
    total: number;
    items: Array<{ geokey: string; municipio: string; estado: string; adults: number }>;
  } {
    const activeP75 = this.getP75OpportunityForTerritory(this.selectedTerritoryIndex);
    const hexList = activeP75?.hexagons || [];
    if (!hexList.length) return { total: 0, items: [] };

    const metaByHex = new Map<string, { municipio: string; estado: string; adults: number }>();
    for (const d of this.h3MapData || []) {
      const k = String(d.h3_id || '').toLowerCase().trim();
      if (k) {
        metaByHex.set(k, {
          municipio: d.municipio || '—',
          estado: d.estado || '—',
          adults: Number(d.value || 0),
        });
      }
    }

    const q = (this.territoryGeoKeySearch || '').trim().toLowerCase();
    const allItems = hexList.map(rawHex => {
      const geokey = String(rawHex || '').toLowerCase().trim();
      const meta = metaByHex.get(geokey);
      return {
        geokey,
        municipio: meta?.municipio || '—',
        estado: meta?.estado || '—',
        adults: meta?.adults || 0,
      };
    });

    const filtered = q
      ? allItems.filter(
          it =>
            it.geokey.includes(q) ||
            it.municipio.toLowerCase().includes(q) ||
            it.estado.toLowerCase().includes(q)
        )
      : allItems;

    return {
      total: allItems.length,
      items: filtered,
    };
  }

  /** Descarga un CSV con TODAS las GeoKeys que pertenecen a la categoría/territorio activo en el modal. */
  downloadActiveTerritoryGeoKeysCsv(): void {
    const activeP75 = this.getP75OpportunityForTerritory(this.selectedTerritoryIndex);
    const { items } = this.getActiveTerritoryGeoKeys();
    if (!items.length) return;
    const catName = (activeP75?.nombre || this.activeTerritory?.nombre || 'Categoria')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 40);
    const demoPrefix = this.isDemoMode
      ? '# MODO DEMOSTRACION - DATOS FICTICIOS NO UTILIZABLES PARA ACTIVACION\n'
      : '';
    const header = `${demoPrefix}geokey,categoria_oportunidad,estado,municipio,audiencia_adultos_potencial_estimada\n`;
    const esc = (v: string) => `"${String(v || '').replace(/"/g, '""')}"`;
    const body = items
      .map(it => `${it.geokey},${esc(activeP75?.nombre || '')},${esc(it.estado)},${esc(it.municipio)},${it.adults}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.isDemoMode ? 'DEMO_FICTICIO_' : ''}GeoKeys_${catName}_P75.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /** Lista formateada de umbrales determinísticos P75 / P50 calculados por eje Overture. */
  getP75ThresholdsList(): Array<{ axis: string; p75: number; p50: number }> {
    const raw = this.geoP75Result?.thresholds_p75_p50;
    if (!raw || typeof raw !== 'object') return [];
    const labelMap = new Map<string, string>();
    for (const ax of this.geoP75Result?.selected_axes || []) {
      labelMap.set(ax.id, ax.displayName || ax.shortLabel || ax.id);
    }
    return Object.entries(raw).map(([key, val]) => ({
      axis: labelMap.get(key) || key.replace(/_/g, ' '),
      p75: Number(val?.p75 ?? 0),
      p50: Number(val?.p50 ?? 0),
    }));
  }

  /** Resumen global de Adaptación Creativa (Paso 5) para la Sección 03 (Creative Solutions). */
  getCreativeAdaptationGlobalSummary(): {
    total: number;
    adaptedCount: number;
    videoMasterCount: number;
    formatUsage: Record<string, string[]>;
  } {
    const ters = this.ciData?.geo_intelligence?.territorios || [];
    const formatUsage: Record<string, string[]> = {};
    let adaptedCount = 0;
    let videoMasterCount = 0;

    for (const ter of ters) {
      const ca = ter.creative_adaptation;
      if (!ca) continue;
      if (ca.opportunity_detected) {
        adaptedCount++;
        if (ca.selected_format) {
          const fmtId = String(ca.selected_format).toLowerCase().replace(/[-\s]+/g, '_');
          if (!formatUsage[fmtId]) formatUsage[fmtId] = [];
          formatUsage[fmtId].push(this.getTerritoryName(ter));
        }
      } else {
        videoMasterCount++;
      }
    }

    return {
      total: adaptedCount + videoMasterCount,
      adaptedCount,
      videoMasterCount,
      formatUsage,
    };
  }

  /** Mapa rápido hexágono H3 -> nombre de oportunidad P75 (si existe). */
  private buildHexOpportunityLookup(): Map<string, string> {
    const lookup = new Map<string, string>();
    for (const op of this.geoP75Result?.opportunities || []) {
      for (const hex of op.hexagons || []) {
        if (!lookup.has(hex)) lookup.set(hex, op.nombre);
      }
    }
    return lookup;
  }

  /**
   * Número de adaptaciones del territorio.
   * Usa el mismo view-model que el modal para que la tarjeta y el detalle siempre coincidan.
   */
  getTerritoryAdaptationCount(territory: V2Territory): number {
    return buildTerritoryModalViewModel(territory).adaptations.length;
  }

  /**
   * Color de los hexágonos H3 según el sistema visual: lime (#B6FF00) con
   * intensidad proporcional a la audiencia. Las zonas de baja concentración se
   * atenúan para que el mapa no sature, como en el mockup.
   */
  private getH3FillColor(value: number): [number, number, number, number] {
    const ratio = Math.min((value || 0) / 100000, 1);
    // Lime oscuro (#5B7F12) → lime de marca (#B6FF00)
    const r = Math.round(91 + (182 - 91) * ratio);
    const g = Math.round(127 + (255 - 127) * ratio);
    const b = Math.round(18 + (0 - 18) * ratio);
    const alpha = Math.round(140 + 115 * ratio);
    return [r, g, b, alpha];
  }

  initGeoMap() {
    if (!this.mapScriptsLoaded) {
      console.warn('Map scripts not yet loaded, waiting...');
      setTimeout(() => this.initGeoMap(), 500);
      return;
    }

    const mapContainer = document.getElementById('map-container');
    if (!mapContainer) return;

    this.mapTilesFallbackActive = true;

    if (typeof maplibregl === 'undefined') {
      return;
    }

    if (this.mapInstance) {
      this.mapInstance.remove();
      this.mapInstance = null;
    }

    // Centrar dinámicamente sobre los datos reales (funciona para cualquier país LATAM)
    let initialCenter: [number, number] = [-102.5528, 23.6345];
    const topP75 = this.getTopP75Opportunities();
    if (topP75[0]?.coordenada_central) {
      const [latStr, lngStr] = topP75[0].coordenada_central.split(',');
      const lat = parseFloat(latStr.trim());
      const lng = parseFloat(lngStr.trim());
      if (!isNaN(lat) && !isNaN(lng)) {
        initialCenter = [lng, lat];
      }
    } else if (this.h3MapData && this.h3MapData.length > 0 && typeof h3 !== 'undefined') {
      try {
        const [lat, lng] = h3.cellToLatLng(this.h3MapData[0].h3_id);
        initialCenter = [lng, lat];
      } catch (_) {}
    }

    // Initialize MapLibre base map
    this.mapInstance = new maplibregl.Map({
      container: 'map-container',
      style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
      center: initialCenter,
      zoom: 4.5,
      pitch: 45,
      bearing: 0,
      attributionControl: false,
      cooperativeGestures: true
    });

    try {
      this.mapInstance.scrollZoom.disable();
    } catch (_) {}

    if (this.h3MapData && this.h3MapData.length > 0) {
      const hexOppLookup = this.buildHexOpportunityLookup();
      const hasP75 = hexOppLookup.size > 0;

      const h3Layer = new deck.H3HexagonLayer({
        id: 'h3-hexagon-layer',
        data: this.h3MapData,
        pickable: true,
        wireframe: false,
        filled: true,
        extruded: false,
        coverage: 0.65,
        getHexagon: (d: any) => d.h3_id,
        getFillColor: (d: any) => {
          if (!hasP75) return this.getH3FillColor(d.value);
          // Oportunidad P75 en verde lima brillante; Video Máster (grupo control) en índigo suave
          return hexOppLookup.has(d.h3_id) ? this.getH3FillColor(d.value) : [89, 103, 246, 115];
        },
        onClick: (info: any) => {
          if (!info?.object) return;
          const oppName = hexOppLookup.get(info.object.h3_id);
          if (!oppName) return;
          const match = this.displayedTerritories.find((item) => {
            const p75Op = this.getP75OpportunityForTerritory(item.origIdx);
            const terName = this.getTerritoryName(item.ter).toLowerCase();
            return (
              p75Op?.nombre?.toLowerCase() === oppName.toLowerCase() ||
              terName === oppName.toLowerCase()
            );
          });
          if (match) {
            this.activeTerritoryOrigIdx = match.origIdx;
            this.ensureTerritoryVisibleInCarousel(match.origIdx);
          }
        },
        onHover: (info: any) => {
          const tooltip = document.getElementById('deck-tooltip');
          if (tooltip) {
            if (info.object) {
              const oppName = hexOppLookup.get(info.object.h3_id);
              const badgeHtml = hasP75
                ? (oppName
                    ? `<div style="margin-bottom: 4px; font-weight: 600; color: #AEF366;">Zona con Adaptación · ${oppName}</div>`
                    : `<div style="margin-bottom: 4px; font-weight: 600; color: #A5B4FC;">Video Máster (Control)</div>`)
                : `<div style="margin-bottom: 4px; font-weight: 500; color: #aef366;">Detalle de Zona</div>`;
              tooltip.style.display = 'block';
              tooltip.style.left = (info.x + 15) + 'px';
              tooltip.style.top = (info.y + 15) + 'px';
              const idRow = this.showClientReportExperience
                ? ''
                : `<div style="margin-bottom: 2px;"><strong>ID:</strong> ${info.object.h3_id}</div>`;
              tooltip.innerHTML = `
                ${badgeHtml}
                ${idRow}
                <div style="margin-bottom: 2px;"><strong>Ubicación:</strong> ${info.object.municipio}, ${info.object.estado}</div>
                <div><strong>Audiencia potencial:</strong> ${(info.object.value || 0).toLocaleString()} adultos</div>
              `;
            } else {
              tooltip.style.display = 'none';
            }
          }
        }
      });

      this.deckOverlay = new deck.MapboxOverlay({
        interleaved: true,
        layers: [h3Layer]
      });

      this.mapInstance.addControl(this.deckOverlay as any);
    }
    
    this.mapInstance.on('load', () => {
      this.mapTilesFallbackActive = false;
    });

    this.initCardMaps();
  }

  initCardMaps() {
    if (!this.mapScriptsLoaded) {
      setTimeout(() => this.initCardMaps(), 500);
      return;
    }
    
    const territorios = this.compassData?.geo_intelligence?.territorios || [];
    const p75Opportunities = this.getTopP75Opportunities();
    if (!territorios.length || !p75Opportunities.length) return;

    // Wait for ngFor to render the DOM elements
    if (!document.getElementById('card-map-0')) {
      setTimeout(() => this.initCardMaps(), 200);
      return;
    }

    this.cardMapInstances.forEach(m => {
      if (m && m.map) m.map.remove();
    });
    this.cardMapInstances = [];

    territorios.forEach((ter: any, idx: number) => {
      const containerId = 'card-map-' + idx;
      const mapContainer = document.getElementById(containerId);
      if (!mapContainer) return;

      const geoGroup = p75Opportunities[idx];
      if (!geoGroup || !geoGroup.coordenada_central) return;

      const [latStr, lngStr] = geoGroup.coordenada_central.split(',');
      const lat = parseFloat(latStr.trim());
      const lng = parseFloat(lngStr.trim());

      const map = new maplibregl.Map({
        container: containerId,
        style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
        center: [lng, lat],
        zoom: 7,
        pitch: 30,
        bearing: 0,
        interactive: false,
        attributionControl: false
      });

      const groupHexagons = new Set(geoGroup.hexagons || []);
      const filteredH3Data = (this.h3MapData || []).filter((d: any) => groupHexagons.has(d.h3_id));
      
      if (filteredH3Data.length > 0) {
        const h3Layer = new deck.H3HexagonLayer({
          id: 'card-h3-layer-' + idx,
          data: filteredH3Data,
          pickable: false,
          wireframe: false,
          filled: true,
          extruded: false,
          coverage: 0.8,
          getHexagon: (d: any) => d.h3_id,
          getFillColor: (d: any) => this.getH3FillColor(d.value)
        });

        const deckOverlay = new deck.MapboxOverlay({
          interleaved: true,
          layers: [h3Layer]
        });

        map.addControl(deckOverlay as any);
      }
      
      this.cardMapInstances.push({ map });
    });
  }

  initModalGeoMap() {
    if (!this.mapScriptsLoaded) {
      console.warn('Map scripts not yet loaded, waiting...');
      setTimeout(() => this.initModalGeoMap(), 500);
      return;
    }

    const mapContainer = document.getElementById('modal-map-container');
    if (!mapContainer) return;

    if (this.modalMapInstance) {
      this.modalMapInstance.remove();
      this.modalMapInstance = null;
    }

    let defaultCenter: [number, number] = [-102.5528, 23.6345];
    let defaultZoom = 5;
    const activeP75 = this.getP75OpportunityForTerritory(this.selectedTerritoryIndex);
    const activeHexList = (activeP75?.hexagons || []).map(h => String(h || '').toLowerCase().trim()).filter(Boolean);
    const activeHexSet = new Set<string>(activeHexList);

    // Indexar metadata de h3MapData normalizada a lowercase para enriquecer tooltips
    const metaByHex = new Map<string, any>();
    for (const d of this.h3MapData || []) {
      const k = String(d.h3_id || '').toLowerCase().trim();
      if (k) metaByHex.set(k, { ...d, h3_id: k });
    }

    // Construir dataset del mapa modal garantizando que SIEMPRE existan los hexágonos activos de la categoría
    const modalHexData: any[] = [];
    const seen = new Set<string>();
    for (const hex of activeHexList) {
      if (seen.has(hex)) continue;
      seen.add(hex);
      const existing = metaByHex.get(hex);
      modalHexData.push(
        existing
          ? { ...existing, isActiveCategory: true }
          : { h3_id: hex, value: 1000, estado: activeP75?.top_municipios?.[0]?.estado || '—', municipio: activeP75?.top_municipios?.[0]?.municipio || '—', isActiveCategory: true }
      );
    }
    for (const [hex, item] of metaByHex.entries()) {
      if (seen.has(hex)) continue;
      seen.add(hex);
      modalHexData.push({ ...item, isActiveCategory: false });
    }

    // Calcular centro y bounding box real de los hexágonos activos de esta categoría
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    if (activeHexList.length > 0 && typeof h3 !== 'undefined') {
      for (const hex of activeHexList) {
        try {
          const [lat, lng] = h3.cellToLatLng(hex);
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
          if (lng < minLng) minLng = lng;
          if (lng > maxLng) maxLng = lng;
        } catch (_) {}
      }
      if (Number.isFinite(minLat) && Number.isFinite(minLng)) {
        defaultCenter = [(minLng + maxLng) / 2, (minLat + maxLat) / 2];
        defaultZoom = 6;
      }
    } else if (activeP75?.coordenada_central) {
      const [latStr, lngStr] = activeP75.coordenada_central.split(',');
      const lat = parseFloat(latStr.trim());
      const lng = parseFloat(lngStr.trim());
      if (!isNaN(lat) && !isNaN(lng)) {
        defaultCenter = [lng, lat];
        defaultZoom = 7.5;
      }
    }

    // Initialize MapLibre base map
    this.modalMapInstance = new maplibregl.Map({
      container: 'modal-map-container',
      style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
      center: defaultCenter,
      zoom: defaultZoom,
      pitch: 30,
      bearing: 0,
      attributionControl: false
    });

    const activeName = activeP75?.nombre || this.activeTerritory?.nombre || 'Territorio activo';

    this.modalMapInstance.on('load', () => {
      if (!this.modalMapInstance) return;
      this.modalMapInstance.resize();

      if (modalHexData.length > 0) {
        const hasActiveHexSet = activeHexSet.size > 0;
        const h3Layer = new deck.H3HexagonLayer({
          id: 'modal-h3-hexagon-layer',
          data: modalHexData,
          pickable: true,
          wireframe: false,
          filled: true,
          extruded: false,
          coverage: 0.85,
          getHexagon: (d: any) => d.h3_id,
          getFillColor: (d: any) => {
            if (!hasActiveHexSet) return this.getH3FillColor(d.value);
            return d.isActiveCategory ? [174, 243, 102, 235] : [89, 103, 246, 55];
          },
          onHover: (info: any) => {
            const tooltip = document.getElementById('modal-deck-tooltip');
            if (!tooltip) return;
            if (info.object) {
              const isInActive = Boolean(info.object.isActiveCategory);
              tooltip.style.display = 'block';
              tooltip.style.left = info.x + 10 + 'px';
              tooltip.style.top = info.y + 10 + 'px';
              tooltip.innerHTML = `
                  <div style="font-weight: 600; margin-bottom: 4px; border-bottom: 1px solid #334155; padding-bottom: 4px; color: ${isInActive ? '#AEF366' : '#A5B4FC'};">
                    ${isInActive ? activeName : 'Zona de referencia'}
                  </div>
                  <div style="margin-bottom: 2px;"><strong>ID:</strong> ${info.object.h3_id}</div>
                  <div style="margin-bottom: 2px;"><strong>Estado:</strong> ${info.object.estado}</div>
                  <div style="margin-bottom: 2px;"><strong>Municipio:</strong> ${info.object.municipio}</div>
                  <div><strong>Audiencia:</strong> ${(info.object.value || 0).toLocaleString()} adultos</div>
                `;
            } else {
              tooltip.style.display = 'none';
            }
          }
        });

        this.modalDeckOverlay = new deck.MapboxOverlay({
          interleaved: false,
          layers: [h3Layer]
        });

        this.modalMapInstance.addControl(this.modalDeckOverlay as any);
      }

      // Encuadrar automáticamente todos los hexágonos activos de esta categoría
      if (Number.isFinite(minLat) && Number.isFinite(maxLat) && Number.isFinite(minLng) && Number.isFinite(maxLng)) {
        try {
          if (Math.abs(maxLat - minLat) > 0.001 || Math.abs(maxLng - minLng) > 0.001) {
            this.modalMapInstance.fitBounds(
              [[minLng, minLat], [maxLng, maxLat]],
              { padding: 48, maxZoom: 10, duration: 400 }
            );
          }
        } catch (_) {}
      }
    });
  }

  processVideoSelection() {
    this.showAnalysisModal = true;
  }

  confirmAnalysis() {
    // Mapear el 'label' seleccionado en el formulario al 'value' requerido por el pipeline interno
    const matchedObjective = this.fullVideoObjectives.find(o => o.label === this.campaignObjective);
    this.selectedFullVideoObjective = matchedObjective ? matchedObjective.value : 'general';

    this.showAnalysisModal = false;
    if (this.selectedHistoryRun) {
      this.loadPreviousRun(this.selectedHistoryRun);
    } else if (this.selectedFile) {
      this.uploadVideo();
    }
  }
  uploadVideo() {
    this.loading = true;
    this.startAnalysisSimulation();

    // Auto-advance to the second step (Análisis de Video) immediately so user doesn't wait
    if (this.stepper && this.stepper.selectedIndex === 0) {
      setTimeout(() => this.stepper.selectedIndex = 1, 50);
    }

    if (!this.encodedUserId) {
      this.apiCallsService.getRunsFromGcs().subscribe({
        next: (result: PreviousRunsResponse) => {
          this.encodedUserId = result.encodedUserId;
          this.continueUploadVideo();
        },
        error: () => {
          this.loading = false;
          alert('Failed to retrieve user info. Please try again.');
        }
      });
      return;
    }

    this.continueUploadVideo();
  }

  private continueUploadVideo() {
    this.apiCallsService
      .uploadVideo(this.selectedFile!, this.analyseAudio, this.encodedUserId!)
      .subscribe({
        next: response => {
          const folder = response[0];
          const videoPath = response[1];
          const isConverting = response[2] === 'converting';

          this.fileChooserComponent.stopVideo();
          // Inject brand context into all predefined prompts before switching panels
          this.refreshPromptsWithBrand();
          this.processVideo(folder, videoPath, false);

          if (isConverting) {
            // For .mov files, wait for conversion and update both previews
            console.log('Waiting for video conversion...');
            this.fileChooserComponent.convertingVideo = true;
            // Keep the message showing in file chooser
            this.fileChooserComponent.isMovFile = true;

            this.apiCallsService.waitForConvertedVideo(folder).subscribe({
              next: convertedVideoUrl => {
                console.log('Video converted, updating previews...');
                // Update the file chooser preview with the converted MP4
                this.fileChooserComponent.selectedFileUrl = convertedVideoUrl;
                this.fileChooserComponent.isMovFile = false;
                this.fileChooserComponent.convertingVideo = false;
                this.fileChooserComponent.videoElem.nativeElement.load();

                // Also update the main video editing preview if it's loaded
                if (this.previewVideoElem && this.videoPath) {
                  console.log('Updating main video preview with converted file...');
                  this.videoPath = convertedVideoUrl;
                  this.previewVideoElem.nativeElement.src = convertedVideoUrl;
                  this.previewVideoElem.nativeElement.load();
                }
              },
              error: conversionError => {
                console.error('Failed to convert video:', conversionError);
                this.fileChooserComponent.convertingVideo = false;

                // Re-check the file extension to properly display the state
                if (this.fileChooserComponent.selectedFile) {
                  const fileExtension = this.fileChooserComponent.selectedFile.name.split('.').pop()?.toLowerCase();
                  this.fileChooserComponent.isMovFile = fileExtension === 'mov';
                }

                this.loading = false;

                // Show error to user
                alert(
                  'Video conversion failed. The .mov file could not be converted to MP4 format. ' +
                  'Please try uploading the video again or use a different video format (e.g., MP4).'
                );

                // Reset to upload panel to allow user to try again
                this.videoMagicPanel.close();
                this.videoCombosPanel.close();
                this.videoUploadPanel.open();
              }
            });
          }
        },
        error: err => this.failHandler(err),
      });
  }

  resetState() {
    this.rendering = false;
    this.generatingPreviews = false;
    this.analysisJson = undefined;
    this.avSegments = undefined;
    this.originalAvSegments = undefined;
    this.combosJson = undefined;
    this.combos = undefined;
    this.originalCombos = undefined;
    this.activeVideoObjects = undefined;
    this.videoObjects = undefined;
    this.squareVideoObjects = undefined;
    this.verticalVideoObjects = undefined;
    this.variants = undefined;
    this.previewAnalyses = {};
    this.transcript = undefined;
    this.transcriptStatus = 'hourglass_top';
    this.analysisStatus = 'hourglass_top';
    this.combinationStatus = 'hourglass_top';
    this.segmentsStatus = 'hourglass_top';
    this.renderQueue = [];
    this.renderQueueJsonArray = [];
    this.renderQueueName = '';
    this.previousRenders = undefined;
    if (this.segmentModeToggle) this.segmentModeToggle.value = 'preview';
    if (this.previewToggleGroup) this.previewToggleGroup.value = 'toggle';
    this.displayObjectTracking = true;
    this.moveCropArea = false;
    if (this.previewTrackElem) this.previewTrackElem.nativeElement.src = '';
    this.subtitlesTrack = '';
    this.cropAreaRect = undefined;
    this.nonLandscapeInputVideo = false;
    this.matchedAspectRatio = undefined;
    this.audioSettings = 'segment';
    this.overlaySettings = 'variant_start';
    this.fadeOut = false;
    this.useBlankingFill = false;
    this.allSegmentsToggle = false;
    this.demandGenAssets = true;
    this.analyseAudio = false;
    this.segmentMarkers = {};
    if (this.previewVideoElem) this.previewVideoElem.nativeElement.pause();
    this.VideoComboComponent?.videoElem?.nativeElement?.pause();
    if (this.videoMagicPanel) this.videoMagicPanel.close();
    if (this.videoCombosPanel) this.videoCombosPanel.close();
    if (this.videoUploadPanel) this.videoUploadPanel.open();
  }

  resetVideoCanvas() {
    this.magicCanvas.nativeElement.style.removeProperty('width');
    this.magicCanvas.nativeElement.style.removeProperty('height');
    this.videoWidth = CONFIG.defaultVideoWidth;
    this.videoHeight = CONFIG.defaultVideoHeight;
    const segmentsListElement = document.querySelector(
      'segments-list'
    ) as HTMLElement | null;
    if (segmentsListElement) {
      segmentsListElement.style.setProperty(
        '--filmstrip-image-width',
        `${CONFIG.defaultVideoWidth / 5}px`
      );
      segmentsListElement.style.setProperty(
        '--filmstrip-image-height',
        `${CONFIG.defaultVideoHeight / 5}px`
      );
    }
  }

  processVideo(
    folder: string,
    videoFilePath: string,
    getPreviousRenders = true
  ) {
    this.resetState();
    this.folder = folder;

    // Auto-advance to the second step (Análisis de Video) if not already there
    if (this.stepper && this.stepper.selectedIndex === 0) {
      setTimeout(() => this.stepper.selectedIndex = 1, 50);
    }

    this.analyseAudio = false;
    this.videoPath = videoFilePath;
    this.getGcsFolderPath();
    this.previewVideoElem.nativeElement.onloadeddata = () => {
      // Si fue desde el historial, rellenar los strings
      if (this.selectedHistoryRun && this.selectedFileDurationStr === 'Procesando...') {
        this.selectedFileResolutionStr = `${this.previewVideoElem.nativeElement.videoWidth} x ${this.previewVideoElem.nativeElement.videoHeight}`;
        const durationSec = this.previewVideoElem.nativeElement.duration;
        const mins = Math.floor(durationSec / 60);
        const secs = Math.floor(durationSec % 60);
        this.selectedFileDurationStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }
      this.resetVideoCanvas();
      this.nonLandscapeInputVideo =
        this.previewVideoElem.nativeElement.videoWidth <=
        this.previewVideoElem.nativeElement.videoHeight;

      if (this.nonLandscapeInputVideo) {
        this.videoWidth = Math.min(
          this.previewVideoElem.nativeElement.videoWidth,
          this.previewVideoElem.nativeElement.videoWidth ===
            this.previewVideoElem.nativeElement.videoHeight
            ? this.maxSquareWidth
            : this.maxVerticalWidth
        );
        this.videoHeight = Math.min(
          this.previewVideoElem.nativeElement.videoHeight,
          this.maxNonLandscapeHeight
        );
        const segmentsListElement = document.querySelector(
          'segments-list'
        )! as HTMLElement;
        segmentsListElement.style.setProperty(
          '--filmstrip-image-width',
          this.videoWidth / 5 + 'px'
        );
        segmentsListElement.style.setProperty(
          '--filmstrip-image-height',
          this.videoHeight / 5 + 'px'
        );
      } else {
        this.magicCanvas.nativeElement.setAttribute(
          'style',
          'width: 100%; height: 100%'
        );
      }
      this.magicCanvas.nativeElement.width = this.videoWidth;
      this.magicCanvas.nativeElement.height = this.videoHeight;
      this.canvas = this.magicCanvas.nativeElement.getContext('2d')!;
      this.calculateVideoDefaultDuration(
        this.previewVideoElem.nativeElement.duration
      );

      // Identify aspect ratio
      const vW = this.previewVideoElem.nativeElement.videoWidth;
      const vH = this.previewVideoElem.nativeElement.videoHeight;
      const ratio = vW / vH;
      this.matchedAspectRatio = undefined;
      for (const [key, val] of Object.entries(ASPECT_RATIOS)) {
        if (Math.abs(ratio - val) / val <= ASPECT_RATIO_TOLERANCE) {
          this.matchedAspectRatio = key;
          break;
        }
      }

      // Increments by 1 for every additional video minute
      const minutesFactor =
        Math.floor((this.previewVideoElem.nativeElement.duration - 1) / 60) + 1;
      // Wait a total of 10 minutes per minute of video, for a max of 1 hour
      this.maxRetries = Math.min(
        this.maxRetries * minutesFactor,
        CONFIG.maxRetries
      );
      this.previewVideoElem.nativeElement.onloadeddata = null;

      // AUTO-INICIAR LA SECUENCIA SI ESTAMOS EN MODO COMPASS
      if (this.isAnalysisInProgress) {
        this.analyzeFullVideo();
      }
    };
    this.previewVideoElem.nativeElement.src = this.videoPath;
    this.previewVideoElem.nativeElement.onplaying = () => {
      this.frameInterval = window.setInterval(() => {
        this.drawFrame(this.activeVideoObjects);
        const skipped = this.skipSegment();
        if (!skipped) {
          this.setCurrentSegmentId();
        }
      }, 10);
    };
    this.previewVideoElem.nativeElement.onpause = () => {
      if (this.frameInterval) {
        clearInterval(this.frameInterval);
        this.frameInterval = undefined;
      }
      // Draw the current frame when paused to keep overlay visible
      this.drawFrame(this.activeVideoObjects);
    };
    this.previewVideoElem.nativeElement.onended = () => {
      this.resetVariantPreview();
    };
    this.videoUploadPanel.close();
    this.videoMagicPanel.open();
    this.getSubtitlesTrack();
    if (getPreviousRenders) {
      this.getPreviousRenders();
    } else {
      this.previousRenders = [];
    }
  }

  getGcsFolderPath() {
    this.apiCallsService
      .getGcsFolderPath(this.folder)
      .subscribe((path: string) => {
        this.folderGcsPath = path;
      });
  }

  calculateVideoDefaultDuration(duration: number) {
    const halfDuration = Math.round(duration / 2);
    this.step = CONFIG.defaultVideoDurationStep;
    this.duration = Math.min(30, halfDuration - (halfDuration % this.step));
  }

  onPromptKeydown(event: KeyboardEvent) {
    if (event.key === 'Tab' && !this.prompt) {
      event.preventDefault();
      this.prompt = this.defaultPrompt;
    }
  }

  onPromptSelectionChange() {
    // Read from base prompts to avoid double-appending brand suffix
    const base = this.basePredefinedPrompts.find(p => p.value === this.selectedPromptOption);
    const selected = this.predefinedPrompts.find(p => p.value === this.selectedPromptOption);
    if (selected && base) {
      this.isCustomPrompt = selected.value === 'custom';
      // Set shortenVideo based on selection
      this.shortenVideo = selected.value !== 'crop-only';
      if (this.isCustomPrompt) {
        this.prompt = '';
      } else {
        // Use base text + brand suffix so context is always current
        this.prompt = base.text + this.buildBrandSuffix();
      }
    }
  }

  /**
   * Builds the brand context suffix injected into every predefined prompt.
   * Returns an empty string when no brand data has been entered.
   */
  buildBrandSuffix(): string {
    const parts: string[] = [];
    if (this.brandName) parts.push(`Brand: ${this.brandName}`);
    if (this.advertiserName) parts.push(`Advertiser: ${this.advertiserName}`);
    if (this.country) parts.push(`Target Country: ${this.country}`);
    if (this.brandColor) parts.push(`Primary brand color (hex): ${this.brandColor}`);
    if (this.brandColor2) parts.push(`Secondary brand color (hex): ${this.brandColor2}`);
    if (this.brandColor3) parts.push(`Tertiary brand color (hex): ${this.brandColor3}`);
    if (this.communicationTone) parts.push(`Communication tone: ${this.communicationTone}`);
    if (!parts.length) return '';
    return ` Strictly follow these brand guidelines — ${parts.join('; ')}.`;
  }

  /**
   * Called after Upload Video to bake brand context into every predefined prompt.
   * Also updates the currently active prompt text.
   */
  refreshPromptsWithBrand() {
    const suffix = this.buildBrandSuffix();
    this.predefinedPrompts = this.basePredefinedPrompts.map(base => {
      const display = this.predefinedPrompts.find(p => p.value === base.value);
      return {
        value: base.value,
        label: display?.label ?? base.value,
        text: base.value === 'custom' ? '' : base.text + suffix,
      };
    });
    // Re-apply selection so this.prompt reflects the new suffix
    if (!this.isCustomPrompt) {
      this.onPromptSelectionChange();
    }
  }

  onShortenVideoChange(shorten: boolean) {
    if (shorten && this.avSegments && this.avSegments.length === 1) {
      this.shortenVideo = false;
      this.snackBar.open(
        'Cannot enable shortening with only 1 segment. ' +
        'Use crop-only mode or split the segment first.',
        'Dismiss',
        { duration: 5000 }
      );
      return;
    }

    if (shorten) {
      // When enabling shortening, switch to default prompt
      this.selectedPromptOption = 'default';
    } else {
      // When disabling shortening, switch to crop-only prompt
      this.selectedPromptOption = 'crop-only';
    }
    this.onPromptSelectionChange();
  }

  async analyzeFullVideo() {
    console.log('Compass: analyzeFullVideo() — orchestrated pipeline starting');
    this.loading = true;
    this.generatingVariants = true;
    // NO llamar startAnalysisSimulation() aquí — ya fue llamado antes en uploadVideo/loadPreviousRun

    // ── PASO 1: Video ya cargado (estado ya activo, step = 1) ────────────────
    // El modal ya muestra el paso 1 como en progreso. Avanzamos inmediatamente.
    this.advanceStep(1);

    try {
      // ── PASO 2 (SIMULADO): Aplicando contexto de campaña y marca ──────────
      this.advanceStep(2);

      // Construimos el núcleo del CompassData con TODOS los datos del formulario
      const contextoCampania = {
        anunciante: this.advertiserName,
        marca: this.brandName,
        pais: this.country,
        nombre_campania: this.campaignName,
        objetivo_campania: this.campaignObjective,
        formato_asset: this.campaignFormat,
        comentarios_asset: this.assetComments,
        objetivo_negocio: this.businessObjective,
        audiencia: this.targetAudience,
        tono: this.communicationTone,
        descripcion: this.campaignDescription,
        lineamientos_marca: this.brandGuidelines,
        consideraciones: this.specialConsiderations,
        contexto_mercado: this.marketContext,
        colores_marca: [this.brandColor, this.brandColor2, this.brandColor3].filter(Boolean),
      };

      this.compassData = {
        meta: {
          brand: this.brandName,
          campaign: this.campaignName,
          country: this.country,
          objective: this.selectedFullVideoObjective,
          date: this.activationDate || new Date().toISOString().slice(0, 10),
          video_name: this.selectedFile?.name || this.selectedHistoryRun || 'Video',
          video_duration: this.selectedFileDurationStr || 'N/A',
          video_url: this.videoPath || null,
          internal_ref: this.internalReference,
        },
        contexto_campania: contextoCampania,
        evaluacion_creativa: null,
        geo_intelligence: null,

        testing_framework: null,
      };

      // Esperar a que el análisis base del video (generación de data.json) termine
      while (this.segmentsStatus !== 'check_circle' && this.isAnalysisInProgress) {
        if (!this.loading && this.segmentsStatus === 'hourglass_top') {
          throw new Error('El análisis de video base falló o excedió el tiempo límite.');
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      if (!this.isAnalysisInProgress) return; // Cancelado por el usuario o error

      // ── PASO 3 (REAL): Analizando señales creativas (ABCD) ─────────────────
      this.advanceStep(3);

      const abcdBusinessObjectives = CONFIG.vertexAi.abcdBusinessObjectives as any;
      const selectedEvalPrompt = abcdBusinessObjectives[this.selectedFullVideoObjective]?.promptPart || '';

      const variantsResponse: any = await firstValueFrom(
        this.apiCallsService.generateVariants(this.folder, {
          prompt: '',
          campaignContext: contextoCampania,
          evalPrompt: selectedEvalPrompt,
          duration: this.originalAvSegments
            ? this.originalAvSegments.reduce((total, seg) => total + (seg.end_s - seg.start_s), 0)
            : 0,
          demandGenAssets: this.demandGenAssets,
          shortenVideo: false,
          fullVideoAnalysis: true,
          ...(this.brandName || this.advertiserName || this.country || this.brandColor
            ? {
              brandParams: {
                brandName: this.brandName,
                country: this.country,
                brandColor: this.brandColor,
                brandColor2: this.brandColor2,
                brandColor3: this.brandColor3,
                communicationTone: this.communicationTone,
              }
            }
            : {})
        })
      );

      // Procesar respuesta ABCD
      this.variants = variantsResponse.map((v: any) => {
        if (v.av_segments) {
          v.av_segments.forEach((seg: any) => {
            if (seg.segment_screenshot_uri) seg.segment_screenshot_uri = seg.segment_screenshot_uri.replace('storage.mtls.cloud.google.com', 'storage.googleapis.com');
            if (seg.segment_uri) seg.segment_uri = seg.segment_uri.replace('storage.mtls.cloud.google.com', 'storage.googleapis.com');
          });
        }
        return v;
      });

      if (this.variants && this.variants.length > 0) {
        this.fullVideoEvaluationResult = this.variants[0];
        const ev = this.fullVideoEvaluationResult;
        if (this.compassData) {
          this.compassData.evaluacion_creativa = {
            score: ev.score || 0,
            score_max: this.getMaxScore(),
            score_label: this.getScoreLabel(ev.score || 0),
            abcd_dimensiones: {
              attention_score: ev.abcd_dimensiones?.attention_score || 0,
              branding_score: ev.abcd_dimensiones?.branding_score || 0,
              connection_score: ev.abcd_dimensiones?.connection_score || 0,
              direction_score: ev.abcd_dimensiones?.direction_score || 0,
            },
            abcd: {
              attention: ev.abcd?.attention,
              branding: ev.abcd?.branding,
              connection: ev.abcd?.connection,
              direction: ev.abcd?.direction,
            },
            strengths: ev.strengths || [],
            weaknesses: ev.weaknesses || [],
            descripcion: ev.description || '',
            insight_principal: ev.insight_principal || '',
            proyeccion_impacto: ev.proyeccion_impacto || '',
            creative_signals: ev.creative_signals || [],
            elementos_visuales: ev.elementos_visuales || undefined,
            scenes_and_moments: ev.scenes_and_moments || undefined,

          };

          // Geo Intelligence and Testing Framework are resolved directly from
          // the real API response (or via presentation layer adapters).

          // Testing Framework is resolved from the real response, or from an
          // explicitly enabled local fixture at the presentation boundary.
        }
      }

      this.loading = false;
      this.generatingVariants = false;
      this.selectedVariant = 0;
      this.segmentsStatus = 'check_circle';
      this.analysisStatus = 'check_circle';
      this.transcriptStatus = 'check_circle';
      this.setSelectedSegments();
      this.cdRef.detectChanges();

      // ── PASO 4 (REAL — ALGORITMO P75 OVERTURE SQL + VERTEX AI): Geo Intelligence ─
      if (this.hasGeoData) {
        this.advanceStep(4);
        try {
          // 4.1 Selección dinámica de categorías (Video + Brief en Vertex AI) + BigQuery (68 cols) + P75/P50
          // Esperar brevemente (máx. 6s) la traducción de escenas al español antes de enviarlas a Geo/Adaptation
          if (this.segmentsTranslationPromise) {
            await Promise.race([
              this.segmentsTranslationPromise,
              new Promise<void>(resolve => setTimeout(resolve, 6000)),
            ]);
          }
          const escenasParaGeo = (this.avSegments || []).map((seg: any) => ({
            segment_id: String(seg.av_segment_id ?? ''),
            start_s: Number(seg.start_s ?? 0),
            end_s: Number(seg.end_s ?? 0),
            descripcion_visual: String(seg.description || '').trim(),
            dialogo: Array.isArray(seg.transcript)
              ? seg.transcript.join(' ').trim()
              : String(seg.transcript || '').trim(),
          }));
          const p75Result = await firstValueFrom(
            this.apiCallsService.classifyGeokeys({
              country: this.country || 'México',
              countries: this.selectedCountries.length > 0 ? this.selectedCountries : undefined,
              campaignName: this.campaignName,
              brandName: this.brandName,
              videoContext: {
                ...(this.compassData?.evaluacion_creativa || {}),
                escenas_del_video: escenasParaGeo,
              },
              campaignContext: this.compassData?.contexto_campania || undefined,
              rows: this.geoCsvRawRows,
            })
          );
          this.geoP75Result = p75Result;
          console.log(
            `[GeoKey P75] ${p75Result.country_code} | Ejes elegidos por IA (${p75Result.selection_mode}): ${p75Result.selected_axes?.map(a => a.id).join(', ')} | ${p75Result.summary.total_geokeys} GeoKeys -> ${p75Result.summary.si_oportunidad} SÍ / ${p75Result.summary.video_master} Video Máster (0 eliminados)`
          );

          // Ordenar oportunidades por volumen de GeoKeys primarios y enviar Top 5 a Vertex AI + Mini-mapas
          // (el CSV de Ad Server y geoP75Result conservan el 100% de oportunidades y GeoKeys)
          const topOpportunitiesForReport = [...p75Result.opportunities]
            .sort((a, b) => b.total_geokeys_principal - a.total_geokeys_principal)
            .slice(0, 5)
            .map((op, i) => ({
              ...op,
              territorio_id: `T0${i + 1}`,
            }));

          // Guardar resumen P75 dentro de compassData y construir payload único para Vertex AI
          const geoP75SummaryPayload = {
            country_code: p75Result.country_code,
            country_name: p75Result.country_name,
            selection_mode: p75Result.selection_mode,
            selection_rationale: p75Result.selection_rationale,
            selected_axes: p75Result.selected_axes,
            overture_release: p75Result.overture_release,
            quantile: p75Result.quantile,
            summary: p75Result.summary,
            thresholds_p75_p50: p75Result.thresholds_p75_p50,
            opportunities: topOpportunitiesForReport.map(({ hexagons, zone_details, ...rest }) => ({
              ...rest,
              total_hexagonos_primarios: hexagons.length,
            })),
          };
          if (this.compassData) {
            (this.compassData as any).geokey_p75 = geoP75SummaryPayload;
          }
          this.geoP75PayloadJson = JSON.stringify(geoP75SummaryPayload, null, 2);

          // 4.2 Enviar contexto real + descripciones exactas de cada escena del video a Vertex AI
          const escenasDelVideo = (this.avSegments || []).map((seg: any) => ({
            segment_id: String(seg.av_segment_id ?? ''),
            start_s: Number(seg.start_s ?? 0),
            end_s: Number(seg.end_s ?? 0),
            descripcion_visual: String(seg.description || '').trim(),
            dialogo: Array.isArray(seg.transcript)
              ? seg.transcript.join(' ').trim()
              : String(seg.transcript || '').trim(),
          }));
          const contextParcial = JSON.stringify({
            meta: this.compassData!.meta,
            contexto_campania: this.compassData!.contexto_campania,
            evaluacion_creativa: this.compassData!.evaluacion_creativa,
            escenas_del_video: escenasDelVideo,
          });
          let geoData: any = null;
          let attempts = 0;
          const maxAttempts = 3;
          while (!geoData && attempts < maxAttempts) {
            attempts++;
            try {
              const geoResponseRaw = await firstValueFrom(
                this.apiCallsService.generateGeoIntelligence(
                  contextParcial,
                  this.geoP75PayloadJson
                )
              );
              console.log(`Compass: Geo Intelligence attempt ${attempts} raw response (first 800 chars):`, geoResponseRaw?.substring(0, 800));
              const parsed = this.safeParseJson(geoResponseRaw);
              // Validación flexible: el objeto existe y tiene la clave territorios
              if (parsed && typeof parsed === 'object' && ('territorios' in parsed)) {
                geoData = parsed;
                console.log(`Compass: Geo Intelligence attempt ${attempts} SUCCESS. territorios count:`, parsed.territorios?.length);
              } else {
                console.warn(`Compass: Geo Intelligence attempt ${attempts} returned empty or invalid data. Keys found:`, parsed ? Object.keys(parsed) : 'null');
                console.warn(`Compass: Geo Intelligence attempt ${attempts} raw snippet:`, geoResponseRaw?.substring(0, 300));
              }
            } catch (e) {
              console.warn(`Compass: Geo Intelligence attempt ${attempts} failed:`, e);
            }
            // Espera entre reintentos para evitar throttling
            if (!geoData && attempts < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, 2000));
            }
          }

          if (!geoData) {
            throw new Error(`Failed to generate Geo Intelligence after ${maxAttempts} attempts.`);
          }

          console.log('Compass: Extracted Geo Intelligence', geoData);
          if (this.compassData) {
            this.compassData.geo_intelligence = {
              resumen_ejecutivo: geoData.resumen_ejecutivo || '',
              datos_clave: Array.isArray(geoData.datos_clave) ? geoData.datos_clave : [],
              territorios: geoData.territorios || [],
            };
            if (geoData.testing_framework && geoData.testing_framework.length > 0) {
              this.compassData.testing_framework = {
                testing_framework: geoData.testing_framework
              };
            }

            // ── PASO 5 (REAL): Adaptación Creativa (4 dimensiones + Selección de Formato + Diseño y Copy/CTA) ──
            this.advanceStep(5);
            try {
              const videoAnalysisJson = JSON.stringify({
                evaluacion_creativa: this.compassData.evaluacion_creativa || {},
                escenas_del_video: escenasDelVideo,
              });
              const geoIntelligenceForAdaptation = JSON.stringify({
                geo_intelligence: this.compassData.geo_intelligence,
                geokey_p75: (this.compassData as any).geokey_p75 || null,
              });
              const brandColors = [this.brandColor, this.brandColor2, this.brandColor3].filter(Boolean);
              const campaignBriefJson = JSON.stringify({
                meta: this.compassData.meta,
                contexto_campania: this.compassData.contexto_campania,
                identidad_estetica: {
                  marca: this.brandName || this.compassData.meta?.brand || '',
                  colores_marca: brandColors,
                  tono_comunicacion: this.communicationTone || '',
                  lineamientos_marca: this.brandGuidelines || '',
                },
              });

              let adaptationParsed: any = null;
              let caAttempts = 0;
              const caMaxAttempts = 3;
              while (!adaptationParsed && caAttempts < caMaxAttempts) {
                caAttempts++;
                try {
                  const adaptationRaw = await firstValueFrom(
                    this.apiCallsService.generateCreativeAdaptation(
                      videoAnalysisJson,
                      geoIntelligenceForAdaptation,
                      campaignBriefJson
                    )
                  );
                  const parsed = this.safeParseJson(adaptationRaw);
                  if (parsed && Array.isArray(parsed.adaptations) && parsed.adaptations.length > 0) {
                    adaptationParsed = parsed;
                  } else {
                    console.warn(`Creative Adaptation attempt ${caAttempts} returned empty/invalid JSON. Snippet:`, adaptationRaw?.substring(0, 300));
                  }
                } catch (attemptErr) {
                  console.warn(`Creative Adaptation attempt ${caAttempts} failed:`, attemptErr);
                }
                if (!adaptationParsed && caAttempts < caMaxAttempts) {
                  await new Promise(resolve => setTimeout(resolve, 2000));
                }
              }

              if (adaptationParsed && Array.isArray(adaptationParsed.adaptations)) {
                (this.compassData as any).creative_adaptation = adaptationParsed;
                // Vincular cada evaluación de adaptación creativa 1-a-1 con su territorio
                const adaptById = new Map<string, any>();
                for (const item of adaptationParsed.adaptations) {
                  if (item?.territorio_id) adaptById.set(String(item.territorio_id), item);
                }
                // Garantizar 1 ÚNICO formato oficial recomendado para toda la campaña
                const singleFormatId =
                  adaptationParsed.recommended_format?.format_id ||
                  adaptationParsed.adaptations.find((a: any) => a?.opportunity_detected && a?.selected_format)?.selected_format ||
                  null;

                const ters = this.compassData.geo_intelligence.territorios || [];
                ters.forEach((ter: any, idx: number) => {
                  const matched =
                    (ter?.territorio_id && adaptById.get(String(ter.territorio_id))) ||
                    adaptationParsed.adaptations[idx] ||
                    null;
                  if (matched) {
                    if (matched.opportunity_detected && singleFormatId) {
                      matched.selected_format = singleFormatId;
                    }
                    ter.creative_adaptation = matched;
                    // Sincronizar TODAS las propuestas (2-3) con el formato único hacia ter.adaptaciones
                    if (matched.opportunity_detected && matched.selected_format) {
                      if (Array.isArray(matched.adaptation_proposals) && matched.adaptation_proposals.length > 1) {
                        matched.adaptation_proposals = [matched.adaptation_proposals[0]];
                      }
                      const proposals = Array.isArray(matched.adaptation_proposals) && matched.adaptation_proposals.length > 0
                        ? matched.adaptation_proposals
                        : [
                            {
                              titulo: matched.opportunity_summary || ter.nombre,
                              tipo: matched.tipo || 'ADAPT',
                              intervencion: matched.intervencion || 'personalize',
                              creative_copy: matched.creative_copy || '',
                              cta: matched.cta || '',
                              justificacion: matched.format_rationale || matched.rationale || '',
                            },
                          ];

                      ter.adaptaciones = proposals.map((prop: any, pIdx: number) => {
                        const oppTarget = ter.oportunidades?.[pIdx] || ter.oportunidades?.[0];
                        const descParts = [
                          prop.creative_copy ? `Copy: “${prop.creative_copy}”` : '',
                          prop.cta ? `CTA: ${prop.cta}` : '',
                          prop.justificacion || '',
                        ].filter(Boolean);
                        return {
                          oportunidad_id: oppTarget?.id || `Oportunidad-0${idx + 1}`,
                          tipo: prop.tipo || matched.tipo || 'ADAPT',
                          intervencion: prop.intervencion || matched.intervencion || 'personalize',
                          titulo: prop.titulo || matched.opportunity_summary || ter.nombre,
                          descripcion: descParts.join(' · '),
                          formato: matched.selected_format,
                          ideal_para: Array.isArray(matched.ideal_para) ? matched.ideal_para : [],
                        };
                      });
                    } else {
                      ter.adaptaciones = [];
                    }
                  }
                });
                console.log('Compass: Creative Adaptation Framework attached:', adaptationParsed.adaptations.length);
              }
            } catch (adaptErr) {
              console.warn('Compass: Creative Adaptation step failed (non-fatal):', adaptErr);
            }
          }
        } catch (geoError) {
          console.error('Compass: Geo Intelligence step failed (non-fatal), using P75 deterministic fallback', geoError);
          if (this.compassData && this.geoP75Result) {
            const p75 = this.geoP75Result;
            const fallbackTerrs = [...p75.opportunities]
              .sort((a, b) => b.total_geokeys_principal - a.total_geokeys_principal)
              .slice(0, 5)
              .map((op, i) => ({
                territorio_id: `T0${i + 1}`,
                nombre: op.nombre,
                resumen: `${op.descripcion} (${op.total_geokeys_principal.toLocaleString()} GeoKeys asignadas en zonas de alta afinidad comercial).`,
                caracteristicas_clave: [
                  { icono: 'location_city', titulo: 'Cobertura territorial', descripcion: `${op.total_geokeys_principal.toLocaleString()} GeoKeys asignadas a esta categoría` },
                  { icono: 'storefront', titulo: 'Marcas en calle', descripcion: op.top_marcas.slice(0, 4).join(', ') || 'Presencia comercial verificada' },
                ],
                indicadores_cualitativos: [{ etiqueta: 'Afinidad territorial', nivel: 4 }],
                temas_mapa: op.top_municipios.slice(0, 3).map(m => m.municipio),
                oportunidades: [],
                adaptaciones: [],
              }));
            this.compassData.geo_intelligence = {
              resumen_ejecutivo: `Clasificación territorial completada sobre ${p75.summary.total_geokeys.toLocaleString()} GeoKeys en ${p75.country_name} (${p75.summary.si_oportunidad.toLocaleString()} con adaptación contextual y ${p75.summary.video_master.toLocaleString()} en Video Máster, sin excluir audiencias).`,
              datos_clave: [
                { icono: 'public', valor: `${p75.summary.si_oportunidad_pct}%`, titulo: 'Zonas con Adaptación', subtitulo: `${p75.summary.si_oportunidad.toLocaleString()} GeoKeys` },
                { icono: 'movie', valor: `${p75.summary.video_master_pct}%`, titulo: 'Video Máster', subtitulo: `${p75.summary.video_master.toLocaleString()} GeoKeys (grupo control)` },
              ],
              territorios: fallbackTerrs,
            };
          }
        }
      } else if (this.folder) {
        // Reapertura de corrida histórica: recuperar artefactos P75, mapa H3 y CSV Ad Server desde GCS si existen
        try {
          const savedArtifacts = await firstValueFrom(
            this.apiCallsService.loadRunArtifacts(this.folder)
          );
          if (savedArtifacts?.exists) {
            if (savedArtifacts.geoP75Result) {
              this.geoP75Result = savedArtifacts.geoP75Result;
            }
            if (Array.isArray(savedArtifacts.h3MapData) && savedArtifacts.h3MapData.length > 0) {
              this.h3MapData = savedArtifacts.h3MapData;
            }
            if (savedArtifacts.reportJson && this.compassData) {
              if (savedArtifacts.reportJson.contexto_campania && !this.campaignName && !this.businessObjective) {
                this.compassData.contexto_campania = savedArtifacts.reportJson.contexto_campania;
              }
              if (savedArtifacts.reportJson.meta && !this.brandName && !this.campaignName) {
                this.compassData.meta = {
                  ...this.compassData.meta,
                  ...savedArtifacts.reportJson.meta,
                };
                this.brandName = savedArtifacts.reportJson.meta.brand || this.brandName;
                this.campaignName = savedArtifacts.reportJson.meta.campaign || this.campaignName;
                this.country = savedArtifacts.reportJson.meta.country || this.country;
              }
              if (savedArtifacts.reportJson.geo_intelligence) {
                this.compassData.geo_intelligence = savedArtifacts.reportJson.geo_intelligence;
              }
              if (savedArtifacts.reportJson.geokey_p75) {
                (this.compassData as any).geokey_p75 = savedArtifacts.reportJson.geokey_p75;
              }
              if (savedArtifacts.reportJson.creative_adaptation) {
                (this.compassData as any).creative_adaptation = savedArtifacts.reportJson.creative_adaptation;
              }
              if (savedArtifacts.reportJson.testing_framework) {
                this.compassData.testing_framework = savedArtifacts.reportJson.testing_framework;
              }
            }
            console.log(
              `[CI Artifacts] Restaurados artefactos P75 desde GCS para ${this.folder} (hasCsv=${savedArtifacts.hasCsv}, h3Points=${this.h3MapData?.length || 0})`
            );
          }
        } catch (restoreErr) {
          console.warn('[CI Artifacts] No se pudieron restaurar artefactos previos de GCS (non-fatal):', restoreErr);
        }
      }


      // ── PASO 6 (REAL): Priorizando insights y Testing Framework ─────────
      this.advanceStep(6);
      try {
        if (!this.compassData?.testing_framework) {
          const fullContextJson = JSON.stringify(this.compassData);
          let testData: any = null;
          let testAttempts = 0;
          const maxTestAttempts = 3;
          while (!testData && testAttempts < maxTestAttempts) {
            testAttempts++;
            try {
              const testResponseRaw = await firstValueFrom(
                this.apiCallsService.generatePrioritization(fullContextJson)
              );
              const parsed = this.safeParseJson(testResponseRaw);
              const testing_framework = Array.isArray(parsed) ? parsed : (parsed.testing_framework || []);
              if (testing_framework.length > 0) {
                testData = parsed;
              } else {
                console.warn(`Compass: Testing Framework attempt ${testAttempts} returned empty data. Retrying...`);
              }
            } catch (e) {
              console.warn(`Compass: Testing Framework attempt ${testAttempts} failed:`, e);
            }
          }

          if (!testData) {
            throw new Error(`Failed to generate Testing Framework after ${maxTestAttempts} attempts.`);
          }

          console.log('Compass: Extracted Testing Framework', testData);
          const testing_framework = Array.isArray(testData) ? testData : (testData.testing_framework || []);
          if (this.compassData) {
            this.compassData.testing_framework = {
              testing_framework,
            };
          }
        } else {
          console.log('Compass: Testing Framework already generated from Geo Intelligence step.');
        }
      } catch (testError) {
        console.error('Compass: Testing Framework step failed (non-fatal)', testError);
        // if (this.compassData) {
        //   this.compassData.testing_framework = null;
        // }
      }

      // ── PASO 7: Generando y persistiendo artefactos finales en GCS ────────
      this.advanceStep(7);
      this.compassJson = JSON.stringify(this.compassData, null, 2);
      console.log('Compass: MEGA JSON COMPLETO FINAL (Vista 3):', this.compassData);

      // Persistir reporte completo + resultado P75 + mapa H3 + CSV Ad Server en GCS para historial
      if (this.folder && this.compassData) {
        try {
          await firstValueFrom(
            this.apiCallsService.saveRunArtifacts({
              gcsFolder: this.folder,
              reportJson: this.compassData,
              geoP75Result: this.geoP75Result || undefined,
              h3MapData: this.h3MapData || undefined,
            })
          );
          console.log(`[CI Artifacts] Reporte + P75 + CSV persistidos en GCS (${this.folder})`);
        } catch (saveErr) {
          console.warn('[CI Artifacts] Error al persistir artefactos en GCS (non-fatal):', saveErr);
        }
      }

      // Breve pausa visual antes de habilitar el botón final (agregado +5 segundos)
      await new Promise(resolve => setTimeout(resolve, 6200));
      this.advanceStep(8);
      this.isAnalysisComplete = true;
      this.cdRef.detectChanges();

    } catch (error: any) {
      console.error('Compass: Pipeline failed at step', this.currentProgressStep, error);
      this.compassStepError = error?.message || 'Error inesperado en el análisis.';
      this.loading = false;
      this.generatingVariants = false;
      this.isAnalysisInProgress = false;
      alert('Error en el análisis: ' + this.compassStepError);
    }
  }

  getCreativeScorePercent(): number | null {
    const ec = this.ciData?.evaluacion_creativa;
    const rawScore = ec?.score;
    if (rawScore == null || isNaN(Number(rawScore))) return null;
    const score = Number(rawScore);
    const maxScore = Number(ec?.score_max || this.getMaxScore() || 100);
    if (maxScore <= 0) return null;
    if (score > maxScore && score <= 100) return Math.round(score);
    return Math.min(100, Math.max(0, Math.round((score / maxScore) * 100)));
  }

  getAbcdScorePercentage(): number {
    // Datos reales primero; en local (mocks habilitados) usa el score de referencia del documento.
    const score = this.fullVideoEvaluationResult?.score
      ?? this.compassData?.evaluacion_creativa?.score
      ?? (environment.enableReportMocks ? 78 : 0);
    if (!score) return 0;
    const maxScore = this.getMaxScore();

    // If for some reason the LLM returned a percentage instead of raw score
    if (score > maxScore && score <= 100) {
      return score;
    }

    return Math.round((score / maxScore) * 100);
  }

  getSubScorePercentage(rawScore: number | undefined | null): number {
    if (rawScore == null) return 0;
    const maxScore = this.getMaxScore();
    const maxSubScore = maxScore / 4; // Since there are 4 dimensions (ABCD)

    // If the LLM already returned a percentage (0-100 scale), use it directly.
    // A sub-score > 10 almost certainly means the LLM output a 0-100 value.
    if (rawScore > 10 && rawScore <= 100) {
      return Math.round(rawScore);
    }

    // Otherwise it's a raw score in the rubric's own scale (e.g. 0-5).
    // Clamp to maxSubScore before converting.
    const clamped = Math.min(rawScore, maxSubScore);
    return Math.round((clamped / maxSubScore) * 100);
  }

  getAbcdDimensionLabel(dimension: 'general' | 'attention' | 'branding' | 'connection' | 'direction' | null): string {
    const map: Record<string, string> = {
      general: 'Metodología de evaluación',
      attention: 'Atención',
      branding: 'Identidad de marca',
      connection: 'Conexión',
      direction: 'Dirección',
    };
    return (dimension && map[dimension]) || 'Metodología de evaluación';
  }

  getCreativeOverviewDimensionScore(dimension: 'attention' | 'branding' | 'connection' | 'direction'): number | null {
    const dimensions = this.compassData?.evaluacion_creativa?.abcd_dimensiones;
    const rawScore = dimensions?.[`${dimension}_score` as keyof typeof dimensions] as number | undefined;
    if (typeof rawScore === 'number' && !Number.isNaN(rawScore)) return rawScore;
    return null;
  }

  getCreativeOverviewDimensionText(dimension: 'attention' | 'branding' | 'connection' | 'direction'): string {
    const insight = this.compassData?.evaluacion_creativa?.abcd?.[dimension]?.hallazgo;
    if (insight) return insight;
    if (!environment.enableReportMocks) return '';
    return ({
      attention: 'La creatividad capta la atención mediante visuales dinámicos, movimiento y una narrativa centrada en la aventura.',
      branding: 'La marca y el producto permanecen claramente identificables a lo largo de la pieza, favoreciendo el reconocimiento de marca.',
      connection: 'La historia genera una conexión emocional al asociar el producto con exploración, aventura y estilo de vida.',
      direction: 'La creatividad comunica la experiencia de producto, aunque la propuesta puede reforzarse con un mensaje o llamado a la acción más claro.',
    })[dimension];
  }

  getCreativeOverviewDimensionValue(dimension: 'attention' | 'branding' | 'connection' | 'direction'): string {
    const valor = this.compassData?.evaluacion_creativa?.abcd?.[dimension]?.valor;
    if (valor) return valor;
    if (!environment.enableReportMocks) return '';
    return '';
  }

  getAbcdScoreBadge(): string {
    const percentage = this.getAbcdScorePercentage();
    if (percentage === 0) return 'Sin Evaluar';
    if (percentage >= 90) return 'Excelente';
    if (percentage >= 76) return 'Muy Bueno';
    if (percentage >= 61) return 'Bueno';
    return 'Mejorable';
  }

  getAbcdScoreColorClass(): string {
    const percentage = this.getAbcdScorePercentage();
    if (percentage === 0) return 'gray';
    if (percentage >= 90) return 'purple';
    if (percentage >= 76) return 'green';
    if (percentage >= 61) return 'blue';
    return 'orange';
  }

  selectedSceneIndex: number = 0;

  selectScene(index: number) {
    this.selectedSceneIndex = index;
    const videoElement = document.getElementById('segment-video-elem') as HTMLVideoElement | null;
    if (videoElement) {
      const scene = this.getSceneAnalysis()[index];
      if (scene && scene.segment) {
        videoElement.currentTime = scene.segment.start_s;
        videoElement.play().catch(e => console.log('Auto-play prevented:', e));
      }
    }
  }

  checkSegmentTime(videoElement: HTMLVideoElement, startS: number, endS: number) {
    if (!videoElement.paused) {
      if (videoElement.currentTime >= endS) {
        videoElement.pause();
        videoElement.currentTime = startS; // Reset to start of segment for next play
      } else if (videoElement.currentTime < startS - 0.5) {
        // Prevent user from rewinding before the segment starts
        videoElement.currentTime = startS;
      }
    }
  }

  formatSeconds(secs?: number): string {
    if (secs == null) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  scrollTimeline(direction: number): void {
    if (this.carouselTrack?.nativeElement) {
      const scrollAmount = 300; // Scroll by roughly two items
      this.carouselTrack.nativeElement.scrollBy({
        left: direction * scrollAmount,
        behavior: 'smooth'
      });
    }
  }

  getOpportunityImage(timeRef?: string): string | null {
    if (!timeRef || !this.avSegments || this.avSegments.length === 0) return null;

    const match = timeRef.match(/(\d+):(\d+)/);
    let targetSeconds = 0;
    if (match) {
      targetSeconds = parseInt(match[1]) * 60 + parseInt(match[2]);
    } else {
      const matchSec = timeRef.match(/(\d+)/);
      if (matchSec) targetSeconds = parseInt(matchSec[1]);
    }

    let closestSegment = this.avSegments[0];
    let minDiff = Infinity;
    for (const seg of this.avSegments) {
      const diff = Math.abs(seg.start_s - targetSeconds);
      if (diff < minDiff) {
        minDiff = diff;
        closestSegment = seg;
      }
    }
    return closestSegment?.segment_screenshot_uri || null;
  }

  private _cachedSceneAnalysis: any[] = [];
  private _lastEv: any = null;
  private _lastSegments: any = null;

  private parseAbcdCards(insightData: any, fallbackText: string): any[] {
    if (Array.isArray(insightData)) {
      return insightData;
    } else if (typeof insightData === 'object' && insightData !== null) {
      return [insightData];
    } else if (typeof insightData === 'string' && insightData.trim().length > 0) {
      return [{ hallazgo: 'Evaluación IA', valor: insightData, accion: 'Revisar detalles en el guion' }];
    } else {
      return [{ hallazgo: 'Evaluación Pendiente', valor: fallbackText, accion: 'No se encontraron acciones específicas.' }];
    }
  }

  renderAbcdCards(insightData: any): string {
    if (Array.isArray(insightData)) {
      return insightData.map(card => `**Hallazgo:** ${card.hallazgo || 'N/A'}  \n**Acción:** ${card.accion || 'N/A'}`).join('\n\n');
    } else if (typeof insightData === 'object' && insightData !== null) {
      return `**Hallazgo:** ${insightData.hallazgo || 'N/A'}  \n**Acción:** ${insightData.accion || 'N/A'}`;
    }
    return String(insightData || 'N/A');
  }

  getScreenshotForTimestamp(timestamp_s: number, evidenceObj?: any): string {
    if (!this.avSegments || this.avSegments.length === 0) {
      return 'assets/formats/original_creative.png';
    }

    // 1. Coincidencia exacta por segment_id elegido por la IA según descripción visual
    const segId = evidenceObj?.segment_id ?? evidenceObj?.av_segment_id;
    if (segId !== undefined && segId !== null && String(segId).trim() !== '') {
      const byId = this.avSegments.find(
        seg => String(seg.av_segment_id).replace(/\.0$/, '') === String(segId).replace(/\.0$/, '')
      );
      if (byId?.segment_screenshot_uri) {
        return byId.segment_screenshot_uri;
      }
    }

    // 2. Coincidencia por rango exacto de timestamp [start_s, end_s]
    let targetSegment = this.avSegments.find(seg => timestamp_s >= seg.start_s && timestamp_s <= seg.end_s);

    // 3. Validación semántica por descripción visual (si la descripción de la evidencia coincide mucho mejor con otra escena)
    const evText = [
      evidenceObj?.descripcion || '',
      ...(Array.isArray(evidenceObj?.tags) ? evidenceObj.tags : []),
    ]
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (evText.trim().length > 6) {
      const stopWords = new Set(['para', 'como', 'este', 'esta', 'con', 'del', 'las', 'los', 'una', 'unos', 'unas', 'que', 'por', 'video', 'escena', 'muestra', 'segundo']);
      const tokens = evText
        .split(/[^a-z0-9]+/)
        .filter(w => w.length >= 4 && !stopWords.has(w));

      if (tokens.length > 0) {
        const scoreSeg = (seg: any) => {
          const desc = `${seg.description || ''} ${Array.isArray(seg.transcript) ? seg.transcript.join(' ') : (seg.transcript || '')}`
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
          if (!desc.trim()) return 0;
          return tokens.reduce((acc, tk) => acc + (desc.includes(tk) ? 1 : 0), 0);
        };

        const currentScore = targetSegment ? scoreSeg(targetSegment) : 0;
        let bestSeg = targetSegment;
        let bestScore = currentScore;
        for (const seg of this.avSegments) {
          const sc = scoreSeg(seg);
          if (sc > bestScore) {
            bestScore = sc;
            bestSeg = seg;
          }
        }
        // Solo cambiar si el segmento por timestamp tuvo 0 coincidencias y otro tuvo >= 2 coincidencias claras
        if (bestSeg && currentScore === 0 && bestScore >= 2) {
          targetSegment = bestSeg;
        }
      }
    }

    if (!targetSegment) {
      targetSegment = this.avSegments.reduce((prev, curr) => {
        return Math.abs(curr.start_s - timestamp_s) < Math.abs(prev.start_s - timestamp_s) ? curr : prev;
      });
    }

    return targetSegment.segment_screenshot_uri || 'assets/formats/original_creative.png';
  }

  getSceneAnalysis(): any[] {
    const ev = this.fullVideoEvaluationResult;
    const segments = this.avSegments || [];

    if (this._lastEv === ev && this._lastSegments === segments) {
      return this._cachedSceneAnalysis;
    }

    this._lastEv = ev;
    this._lastSegments = segments;

    if (!ev || segments.length === 0) {
      this._cachedSceneAnalysis = [];
      return this._cachedSceneAnalysis;
    }

    const numSegments = segments.length;

    this._cachedSceneAnalysis = [
      {
        id: 'A',
        name: 'Atención',
        tagClass: 'tag-a',
        title: 'Hook y Atención Visual',
        insightsCards: this.parseAbcdCards(ev.abcd?.attention, 'Análisis de atención visual y auditiva.'),
        score: this.getSubScorePercentage(ev.abcd_dimensiones?.attention_score),
        segment: segments[0]
      },
      {
        id: 'B',
        name: 'Branding',
        tagClass: 'tag-b',
        title: 'Presencia de Marca',
        insightsCards: this.parseAbcdCards(ev.abcd?.branding, 'Evaluación de presencia de marca y logo.'),
        score: this.getSubScorePercentage(ev.abcd_dimensiones?.branding_score),
        segment: segments[Math.floor(numSegments * 0.33)] || segments[0]
      },
      {
        id: 'C',
        name: 'Conexión',
        tagClass: 'tag-c',
        title: 'Conexión Emocional',
        insightsCards: this.parseAbcdCards(ev.abcd?.connection, 'Ritmo, narrativa y conexión.'),
        score: this.getSubScorePercentage(ev.abcd_dimensiones?.connection_score),
        segment: segments[Math.floor(numSegments * 0.66)] || segments[0]
      },
      {
        id: 'D',
        name: 'Deseo',
        tagClass: 'tag-d',
        title: 'Llamado a la Acción',
        insightsCards: this.parseAbcdCards(ev.abcd?.direction, 'Claridad del mensaje final.'),
        score: this.getSubScorePercentage(ev.abcd_dimensiones?.direction_score),
        segment: segments[numSegments - 1]
      }
    ];
    return this._cachedSceneAnalysis;
  }

  generateVariants() {
    console.log('Component: generateVariants() called');
    this.loading = true;
    this.generatingVariants = true;

    // Set a timeout warning after 30 seconds
    const timeoutWarning = setTimeout(() => {
      console.warn('WARNING: Variant generation is taking longer than 30 seconds. This may indicate a timeout issue.');
    }, 30000);

    this.apiCallsService
      .generateVariants(this.folder, {
        prompt: this.prompt || this.defaultPrompt,
        evalPrompt: this.evalPrompt,
        duration: this.duration,
        demandGenAssets: this.demandGenAssets,
        shortenVideo: this.shortenVideo,
        // Pass brand params when at least one field is filled
        ...(this.brandName || this.advertiserName || this.country || this.brandColor || this.brandColor2 || this.brandColor3 || this.communicationTone
          ? {
            brandParams: {
              brandName: this.brandName,
              advertiserName: this.advertiserName,
              country: this.country,
              brandColor: this.brandColor,
              brandColor2: this.brandColor2,
              brandColor3: this.brandColor3,
              communicationTone: this.communicationTone,
            },
          }
          : {}),
      })
      .subscribe({
        next: variants => {
          clearTimeout(timeoutWarning);
          try {
            console.log('Component: Received variants in subscribe handler');
            console.log('Received variants:', variants);
            console.log('Number of variants:', variants?.length);
            this.loading = false;
            this.generatingVariants = false;
            this.selectedVariant = 0;
            this.variants = variants.map(v => {
              if (v.av_segments) {
                v.av_segments.forEach((seg: any) => {
                  if (seg.segment_screenshot_uri) {
                    seg.segment_screenshot_uri = seg.segment_screenshot_uri.replace('storage.mtls.cloud.google.com', 'storage.googleapis.com');
                  }
                  if (seg.segment_uri) {
                    seg.segment_uri = seg.segment_uri.replace('storage.mtls.cloud.google.com', 'storage.googleapis.com');
                  }
                });
              }
              return v;
            });
            console.log('Set this.variants to:', this.variants);
            console.log('Component state - loading:', this.loading, 'generatingVariants:', this.generatingVariants);
            this.setSelectedSegments();
            console.log('Successfully processed variants');
            // Force Angular change detection
            this.cdRef.detectChanges();
          } catch (error) {
            console.error('Error processing variants:', error);
            this.failHandler(error instanceof Error ? error : new Error(String(error)));
          }
        },
        error: err => {
          clearTimeout(timeoutWarning);
          console.error('Component: Error in subscribe handler:', err);
          this.failHandler(err);
        },
      });
    console.log('Component: Subscribe call completed');
  }

  toggleYoutubeCategory(category: string) {
    const idx = this.youtubeSelectedCategories.indexOf(category);
    if (idx > -1) {
      this.youtubeSelectedCategories.splice(idx, 1);
    } else {
      this.youtubeSelectedCategories.push(category);
    }
  }

  get currentCarouselImages() {
    return this.relevantScreenshots.slice(this.carouselIndex, this.carouselIndex + 3);
  }

  nextCarouselPage() {
    if (this.carouselIndex + 3 < this.relevantScreenshots.length) {
      this.carouselIndex += 3;
    }
  }

  prevCarouselPage() {
    if (this.carouselIndex - 3 >= 0) {
      this.carouselIndex -= 3;
    } else {
      this.carouselIndex = 0;
    }
  }

  // ── Geo CSV clustering ─────────────────────────────────────────────────────

  private readonly GEO_COUNTRIES: Array<{
    name: string;
    latMin: number; latMax: number;
    lngMin: number; lngMax: number;
  }> = [
      { name: 'México', latMin: 14.5, latMax: 32.7, lngMin: -118.4, lngMax: -86.7 },
      { name: 'Colombia', latMin: -4.2, latMax: 12.5, lngMin: -79.0, lngMax: -66.8 },
      { name: 'Argentina', latMin: -55.0, latMax: -21.8, lngMin: -73.6, lngMax: -53.6 },
      { name: 'Brasil', latMin: -33.7, latMax: 5.3, lngMin: -73.9, lngMax: -34.8 },
      { name: 'Chile', latMin: -55.9, latMax: -17.5, lngMin: -75.6, lngMax: -66.4 },
      { name: 'Perú', latMin: -18.3, latMax: 0.0, lngMin: -81.3, lngMax: -68.7 },
      { name: 'Ecuador', latMin: -5.0, latMax: 1.4, lngMin: -81.0, lngMax: -75.2 },
      { name: 'Venezuela', latMin: 0.7, latMax: 12.2, lngMin: -73.4, lngMax: -59.8 },
      { name: 'Bolivia', latMin: -22.9, latMax: -9.7, lngMin: -69.6, lngMax: -57.5 },
      { name: 'Paraguay', latMin: -27.6, latMax: -19.3, lngMin: -62.6, lngMax: -54.3 },
      { name: 'Uruguay', latMin: -34.9, latMax: -30.1, lngMin: -58.4, lngMax: -53.1 },
      { name: 'Panamá', latMin: 7.2, latMax: 9.6, lngMin: -83.0, lngMax: -77.2 },
      { name: 'Costa Rica', latMin: 8.0, latMax: 11.2, lngMin: -85.9, lngMax: -82.6 },
      { name: 'Guatemala', latMin: 13.7, latMax: 17.8, lngMin: -92.2, lngMax: -88.2 },
      { name: 'Honduras', latMin: 13.0, latMax: 16.0, lngMin: -89.4, lngMax: -83.1 },
      { name: 'El Salvador', latMin: 13.1, latMax: 14.5, lngMin: -90.1, lngMax: -87.7 },
      { name: 'Nicaragua', latMin: 10.7, latMax: 15.0, lngMin: -87.7, lngMax: -82.6 },
      { name: 'Cuba', latMin: 19.8, latMax: 23.3, lngMin: -85.0, lngMax: -73.9 },
      { name: 'República Dominicana', latMin: 17.5, latMax: 19.9, lngMin: -72.0, lngMax: -68.3 },
      { name: 'Puerto Rico', latMin: 17.9, latMax: 18.5, lngMin: -67.3, lngMax: -65.6 },
      { name: 'Estados Unidos', latMin: 24.5, latMax: 49.4, lngMin: -124.8, lngMax: -66.9 },
      { name: 'España', latMin: 36.0, latMax: 43.8, lngMin: -9.3, lngMax: 3.3 },
    ];

  private getCountryFromCoords(lat: number, lng: number): string {
    for (const c of this.GEO_COUNTRIES) {
      if (lat >= c.latMin && lat <= c.latMax && lng >= c.lngMin && lng <= c.lngMax) {
        return c.name;
      }
    }
    return 'Desconocido';
  }

  // Lookup table: major cities per country with approx centroid lat/lng
  private readonly GEO_CITIES: Array<{ city: string; state: string; country: string; lat: number; lng: number }> = [
    // ── México ──────────────────────────────────────────────────────────
    { city: 'Ciudad de México', state: 'CDMX', country: 'México', lat: 19.43, lng: -99.13 },
    { city: 'Ecatepec', state: 'Estado de México', country: 'México', lat: 19.60, lng: -99.05 },
    { city: 'Nezahualcóyotl', state: 'Estado de México', country: 'México', lat: 19.40, lng: -98.98 },
    { city: 'Naucalpan', state: 'Estado de México', country: 'México', lat: 19.48, lng: -99.24 },
    { city: 'Tlalnepantla', state: 'Estado de México', country: 'México', lat: 19.53, lng: -99.20 },
    { city: 'Texcoco', state: 'Estado de México', country: 'México', lat: 19.51, lng: -98.88 },
    { city: 'Toluca', state: 'Estado de México', country: 'México', lat: 19.29, lng: -99.66 },
    { city: 'Guadalajara', state: 'Jalisco', country: 'México', lat: 20.68, lng: -103.35 },
    { city: 'Zapopan', state: 'Jalisco', country: 'México', lat: 20.72, lng: -103.39 },
    { city: 'Tlaquepaque', state: 'Jalisco', country: 'México', lat: 20.64, lng: -103.31 },
    { city: 'Puerto Vallarta', state: 'Jalisco', country: 'México', lat: 20.65, lng: -105.22 },
    { city: 'Monterrey', state: 'Nuevo León', country: 'México', lat: 25.67, lng: -100.31 },
    { city: 'San Nicolás', state: 'Nuevo León', country: 'México', lat: 25.74, lng: -100.30 },
    { city: 'Guadalupe', state: 'Nuevo León', country: 'México', lat: 25.68, lng: -100.26 },
    { city: 'Apodaca', state: 'Nuevo León', country: 'México', lat: 25.78, lng: -100.19 },
    { city: 'Puebla', state: 'Puebla', country: 'México', lat: 19.04, lng: -98.20 },
    { city: 'Tehuacán', state: 'Puebla', country: 'México', lat: 18.47, lng: -97.39 },
    { city: 'Mérida', state: 'Yucatán', country: 'México', lat: 20.97, lng: -89.62 },
    { city: 'Valladolid', state: 'Yucatán', country: 'México', lat: 20.69, lng: -88.20 },
    { city: 'Cancún', state: 'Quintana Roo', country: 'México', lat: 21.17, lng: -86.85 },
    { city: 'Playa del Carmen', state: 'Quintana Roo', country: 'México', lat: 20.63, lng: -87.08 },
    { city: 'Tulum', state: 'Quintana Roo', country: 'México', lat: 20.21, lng: -87.46 },
    { city: 'Chetumal', state: 'Quintana Roo', country: 'México', lat: 18.50, lng: -88.30 },
    { city: 'Cozumel', state: 'Quintana Roo', country: 'México', lat: 20.51, lng: -86.94 },
    { city: 'Tuxtla Gutiérrez', state: 'Chiapas', country: 'México', lat: 16.75, lng: -93.12 },
    { city: 'San Cristóbal de las Casas', state: 'Chiapas', country: 'México', lat: 16.74, lng: -92.64 },
    { city: 'Tapachula', state: 'Chiapas', country: 'México', lat: 14.91, lng: -92.26 },
    { city: 'Comitán', state: 'Chiapas', country: 'México', lat: 16.25, lng: -92.13 },
    { city: 'Veracruz', state: 'Veracruz', country: 'México', lat: 19.17, lng: -96.13 },
    { city: 'Xalapa', state: 'Veracruz', country: 'México', lat: 19.54, lng: -96.92 },
    { city: 'Coatzacoalcos', state: 'Veracruz', country: 'México', lat: 18.15, lng: -94.45 },
    { city: 'Orizaba', state: 'Veracruz', country: 'México', lat: 18.85, lng: -97.10 },
    { city: 'Poza Rica', state: 'Veracruz', country: 'México', lat: 20.54, lng: -97.45 },
    { city: 'Acapulco', state: 'Guerrero', country: 'México', lat: 16.86, lng: -99.89 },
    { city: 'Chilpancingo', state: 'Guerrero', country: 'México', lat: 17.55, lng: -99.50 },
    { city: 'Iguala', state: 'Guerrero', country: 'México', lat: 18.35, lng: -99.54 },
    { city: 'Zihuatanejo', state: 'Guerrero', country: 'México', lat: 17.64, lng: -101.55 },
    { city: 'Oaxaca', state: 'Oaxaca', country: 'México', lat: 17.06, lng: -96.72 },
    { city: 'Salina Cruz', state: 'Oaxaca', country: 'México', lat: 16.17, lng: -95.19 },
    { city: 'Juchitán', state: 'Oaxaca', country: 'México', lat: 16.43, lng: -95.02 },
    { city: 'Villahermosa', state: 'Tabasco', country: 'México', lat: 17.99, lng: -92.93 },
    { city: 'Campeche', state: 'Campeche', country: 'México', lat: 19.84, lng: -90.53 },
    { city: 'Ciudad del Carmen', state: 'Campeche', country: 'México', lat: 18.65, lng: -91.82 },
    { city: 'Tampico', state: 'Tamaulipas', country: 'México', lat: 22.27, lng: -97.85 },
    { city: 'Matamoros', state: 'Tamaulipas', country: 'México', lat: 25.87, lng: -97.51 },
    { city: 'Reynosa', state: 'Tamaulipas', country: 'México', lat: 26.08, lng: -98.30 },
    { city: 'Nuevo Laredo', state: 'Tamaulipas', country: 'México', lat: 27.48, lng: -99.51 },
    { city: 'Ciudad Victoria', state: 'Tamaulipas', country: 'México', lat: 23.74, lng: -99.14 },
    { city: 'Saltillo', state: 'Coahuila', country: 'México', lat: 25.42, lng: -101.00 },
    { city: 'Torreón', state: 'Coahuila', country: 'México', lat: 25.54, lng: -103.45 },
    { city: 'Monclova', state: 'Coahuila', country: 'México', lat: 26.91, lng: -101.42 },
    { city: 'Piedras Negras', state: 'Coahuila', country: 'México', lat: 28.70, lng: -100.52 },
    { city: 'Chihuahua', state: 'Chihuahua', country: 'México', lat: 28.63, lng: -106.09 },
    { city: 'Ciudad Juárez', state: 'Chihuahua', country: 'México', lat: 31.73, lng: -106.49 },
    { city: 'Hermosillo', state: 'Sonora', country: 'México', lat: 29.07, lng: -110.95 },
    { city: 'Ciudad Obregón', state: 'Sonora', country: 'México', lat: 27.49, lng: -109.94 },
    { city: 'Nogales', state: 'Sonora', country: 'México', lat: 31.32, lng: -110.95 },
    { city: 'Culiacán', state: 'Sinaloa', country: 'México', lat: 24.80, lng: -107.39 },
    { city: 'Mazatlán', state: 'Sinaloa', country: 'México', lat: 23.23, lng: -106.41 },
    { city: 'Los Mochis', state: 'Sinaloa', country: 'México', lat: 25.79, lng: -108.99 },
    { city: 'Tepic', state: 'Nayarit', country: 'México', lat: 21.50, lng: -104.89 },
    { city: 'Morelia', state: 'Michoacán', country: 'México', lat: 19.70, lng: -101.19 },
    { city: 'Uruapan', state: 'Michoacán', country: 'México', lat: 19.42, lng: -102.06 },
    { city: 'Zamora', state: 'Michoacán', country: 'México', lat: 19.98, lng: -102.28 },
    { city: 'León', state: 'Guanajuato', country: 'México', lat: 21.12, lng: -101.67 },
    { city: 'Irapuato', state: 'Guanajuato', country: 'México', lat: 20.67, lng: -101.35 },
    { city: 'Celaya', state: 'Guanajuato', country: 'México', lat: 20.52, lng: -100.82 },
    { city: 'Guanajuato', state: 'Guanajuato', country: 'México', lat: 21.02, lng: -101.26 },
    { city: 'San Luis Potosí', state: 'San Luis Potosí', country: 'México', lat: 22.15, lng: -100.98 },
    { city: 'Aguascalientes', state: 'Aguascalientes', country: 'México', lat: 21.88, lng: -102.29 },
    { city: 'Zacatecas', state: 'Zacatecas', country: 'México', lat: 22.77, lng: -102.57 },
    { city: 'Fresnillo', state: 'Zacatecas', country: 'México', lat: 23.17, lng: -102.88 },
    { city: 'Durango', state: 'Durango', country: 'México', lat: 24.02, lng: -104.66 },
    { city: 'Tijuana', state: 'Baja California', country: 'México', lat: 32.51, lng: -117.04 },
    { city: 'Ensenada', state: 'Baja California', country: 'México', lat: 31.87, lng: -116.60 },
    { city: 'Mexicali', state: 'Baja California', country: 'México', lat: 32.66, lng: -115.47 },
    { city: 'La Paz', state: 'Baja California Sur', country: 'México', lat: 24.14, lng: -110.31 },
    { city: 'Los Cabos', state: 'Baja California Sur', country: 'México', lat: 22.88, lng: -109.92 },
    { city: 'Querétaro', state: 'Querétaro', country: 'México', lat: 20.59, lng: -100.39 },
    { city: 'Pachuca', state: 'Hidalgo', country: 'México', lat: 20.12, lng: -98.73 },
    { city: 'Tulancingo', state: 'Hidalgo', country: 'México', lat: 20.09, lng: -98.36 },
    { city: 'Cuernavaca', state: 'Morelos', country: 'México', lat: 18.92, lng: -99.23 },
    { city: 'Cuautla', state: 'Morelos', country: 'México', lat: 18.80, lng: -98.95 },
    { city: 'Tlaxcala', state: 'Tlaxcala', country: 'México', lat: 19.31, lng: -98.23 },
    { city: 'Colima', state: 'Colima', country: 'México', lat: 19.24, lng: -103.72 },
    { city: 'Manzanillo', state: 'Colima', country: 'México', lat: 19.05, lng: -104.31 },
    // ── Colombia ────────────────────────────────────────────────────────
    { city: 'Bogotá', state: 'Cundinamarca', country: 'Colombia', lat: 4.71, lng: -74.07 },
    { city: 'Medellín', state: 'Antioquia', country: 'Colombia', lat: 6.24, lng: -75.57 },
    { city: 'Cali', state: 'Valle del Cauca', country: 'Colombia', lat: 3.43, lng: -76.52 },
    { city: 'Barranquilla', state: 'Atlántico', country: 'Colombia', lat: 10.96, lng: -74.80 },
    { city: 'Cartagena', state: 'Bolívar', country: 'Colombia', lat: 10.39, lng: -75.48 },
    { city: 'Cúcuta', state: 'Norte de Santander', country: 'Colombia', lat: 7.90, lng: -72.51 },
    { city: 'Bucaramanga', state: 'Santander', country: 'Colombia', lat: 7.13, lng: -73.13 },
    { city: 'Pereira', state: 'Risaralda', country: 'Colombia', lat: 4.81, lng: -75.69 },
    { city: 'Santa Marta', state: 'Magdalena', country: 'Colombia', lat: 11.24, lng: -74.20 },
    { city: 'Ibagué', state: 'Tolima', country: 'Colombia', lat: 4.43, lng: -75.23 },
    { city: 'Pasto', state: 'Nariño', country: 'Colombia', lat: 1.21, lng: -77.28 },
    { city: 'Manizales', state: 'Caldas', country: 'Colombia', lat: 5.06, lng: -75.51 },
    // ── Argentina ───────────────────────────────────────────────────────
    { city: 'Buenos Aires', state: 'Buenos Aires', country: 'Argentina', lat: -34.60, lng: -58.38 },
    { city: 'Córdoba', state: 'Córdoba', country: 'Argentina', lat: -31.42, lng: -64.19 },
    { city: 'Rosario', state: 'Santa Fe', country: 'Argentina', lat: -32.95, lng: -60.64 },
    { city: 'Mendoza', state: 'Mendoza', country: 'Argentina', lat: -32.89, lng: -68.85 },
    { city: 'San Miguel de Tucumán', state: 'Tucumán', country: 'Argentina', lat: -26.82, lng: -65.22 },
    { city: 'La Plata', state: 'Buenos Aires', country: 'Argentina', lat: -34.92, lng: -57.95 },
    { city: 'Mar del Plata', state: 'Buenos Aires', country: 'Argentina', lat: -38.00, lng: -57.55 },
    { city: 'Salta', state: 'Salta', country: 'Argentina', lat: -24.78, lng: -65.41 },
    { city: 'Santa Fe', state: 'Santa Fe', country: 'Argentina', lat: -31.63, lng: -60.70 },
    // ── Brasil ──────────────────────────────────────────────────────────
    { city: 'São Paulo', state: 'São Paulo', country: 'Brasil', lat: -23.55, lng: -46.63 },
    { city: 'Rio de Janeiro', state: 'Rio de Janeiro', country: 'Brasil', lat: -22.91, lng: -43.17 },
    { city: 'Brasília', state: 'Distrito Federal', country: 'Brasil', lat: -15.78, lng: -47.93 },
    { city: 'Salvador', state: 'Bahia', country: 'Brasil', lat: -12.97, lng: -38.50 },
    { city: 'Fortaleza', state: 'Ceará', country: 'Brasil', lat: -3.73, lng: -38.52 },
    { city: 'Belo Horizonte', state: 'Minas Gerais', country: 'Brasil', lat: -19.92, lng: -43.93 },
    { city: 'Manaus', state: 'Amazonas', country: 'Brasil', lat: -3.11, lng: -60.02 },
    { city: 'Curitiba', state: 'Paraná', country: 'Brasil', lat: -25.42, lng: -49.27 },
    { city: 'Recife', state: 'Pernambuco', country: 'Brasil', lat: -8.04, lng: -34.87 },
    { city: 'Porto Alegre', state: 'Rio Grande do Sul', country: 'Brasil', lat: -30.03, lng: -51.23 },
    // ── Chile ───────────────────────────────────────────────────────────
    { city: 'Santiago', state: 'Metropolitana', country: 'Chile', lat: -33.46, lng: -70.65 },
    { city: 'Valparaíso', state: 'Valparaíso', country: 'Chile', lat: -33.04, lng: -71.62 },
    { city: 'Viña del Mar', state: 'Valparaíso', country: 'Chile', lat: -33.02, lng: -71.55 },
    { city: 'Concepción', state: 'Biobío', country: 'Chile', lat: -36.82, lng: -73.05 },
    { city: 'Antofagasta', state: 'Antofagasta', country: 'Chile', lat: -23.65, lng: -70.39 },
    { city: 'Temuco', state: 'Araucanía', country: 'Chile', lat: -38.73, lng: -72.59 },
    { city: 'Iquique', state: 'Tarapacá', country: 'Chile', lat: -20.21, lng: -70.14 },
    { city: 'Puerto Montt', state: 'Los Lagos', country: 'Chile', lat: -41.46, lng: -72.94 },
    // ── Perú ────────────────────────────────────────────────────────────
    { city: 'Lima', state: 'Lima', country: 'Perú', lat: -12.05, lng: -77.04 },
    { city: 'Arequipa', state: 'Arequipa', country: 'Perú', lat: -16.41, lng: -71.54 },
    { city: 'Trujillo', state: 'La Libertad', country: 'Perú', lat: -8.11, lng: -79.03 },
    { city: 'Chiclayo', state: 'Lambayeque', country: 'Perú', lat: -6.77, lng: -79.84 },
    { city: 'Piura', state: 'Piura', country: 'Perú', lat: -5.19, lng: -80.62 },
    { city: 'Cusco', state: 'Cusco', country: 'Perú', lat: -13.53, lng: -71.96 },
    { city: 'Iquitos', state: 'Loreto', country: 'Perú', lat: -3.74, lng: -73.25 },
    { city: 'Huancayo', state: 'Junín', country: 'Perú', lat: -12.06, lng: -75.21 },
    // ── Ecuador ─────────────────────────────────────────────────────────
    { city: 'Guayaquil', state: 'Guayas', country: 'Ecuador', lat: -2.18, lng: -79.88 },
    { city: 'Quito', state: 'Pichincha', country: 'Ecuador', lat: -0.22, lng: -78.52 },
    { city: 'Cuenca', state: 'Azuay', country: 'Ecuador', lat: -2.90, lng: -79.00 },
    { city: 'Santo Domingo', state: 'Santo Domingo', country: 'Ecuador', lat: -0.25, lng: -79.16 },
    { city: 'Machala', state: 'El Oro', country: 'Ecuador', lat: -3.25, lng: -79.95 },
    // ── Venezuela ───────────────────────────────────────────────────────
    { city: 'Caracas', state: 'Distrito Capital', country: 'Venezuela', lat: 10.48, lng: -66.90 },
    { city: 'Maracaibo', state: 'Zulia', country: 'Venezuela', lat: 10.64, lng: -71.61 },
    { city: 'Valencia', state: 'Carabobo', country: 'Venezuela', lat: 10.16, lng: -68.00 },
    { city: 'Barquisimeto', state: 'Lara', country: 'Venezuela', lat: 10.06, lng: -69.31 },
    { city: 'Maracay', state: 'Aragua', country: 'Venezuela', lat: 10.24, lng: -67.59 },
    // ── Bolivia ─────────────────────────────────────────────────────────
    { city: 'Santa Cruz', state: 'Santa Cruz', country: 'Bolivia', lat: -17.78, lng: -63.18 },
    { city: 'La Paz', state: 'La Paz', country: 'Bolivia', lat: -16.48, lng: -68.11 },
    { city: 'Cochabamba', state: 'Cochabamba', country: 'Bolivia', lat: -17.39, lng: -66.15 },
    { city: 'Sucre', state: 'Chuquisaca', country: 'Bolivia', lat: -19.03, lng: -65.26 },
    // ── Uruguay y Paraguay ──────────────────────────────────────────────
    { city: 'Montevideo', state: 'Montevideo', country: 'Uruguay', lat: -34.90, lng: -56.16 },
    { city: 'Salto', state: 'Salto', country: 'Uruguay', lat: -31.38, lng: -57.96 },
    { city: 'Asunción', state: 'Asunción', country: 'Paraguay', lat: -25.26, lng: -57.63 },
    { city: 'Ciudad del Este', state: 'Alto Paraná', country: 'Paraguay', lat: -25.50, lng: -54.61 },
    // ── Centroamérica y Caribe ──────────────────────────────────────────
    { city: 'Ciudad de Panamá', state: 'Panamá', country: 'Panamá', lat: 8.98, lng: -79.51 },
    { city: 'San José', state: 'San José', country: 'Costa Rica', lat: 9.92, lng: -84.08 },
    { city: 'Ciudad de Guatemala', state: 'Guatemala', country: 'Guatemala', lat: 14.63, lng: -90.52 },
    { city: 'Tegucigalpa', state: 'Francisco Morazán', country: 'Honduras', lat: 14.08, lng: -87.20 },
    { city: 'San Pedro Sula', state: 'Cortés', country: 'Honduras', lat: 15.50, lng: -88.02 },
    { city: 'San Salvador', state: 'San Salvador', country: 'El Salvador', lat: 13.69, lng: -89.19 },
    { city: 'Managua', state: 'Managua', country: 'Nicaragua', lat: 12.13, lng: -86.25 },
    { city: 'La Habana', state: 'La Habana', country: 'Cuba', lat: 23.11, lng: -82.36 },
    { city: 'Santo Domingo', state: 'Distrito Nacional', country: 'República Dominicana', lat: 18.48, lng: -69.93 },
    { city: 'Santiago', state: 'Santiago', country: 'República Dominicana', lat: 19.45, lng: -70.69 },
    { city: 'San Juan', state: 'San Juan', country: 'Puerto Rico', lat: 18.46, lng: -66.10 },
    // ── España ──────────────────────────────────────────────────────────
    { city: 'Madrid', state: 'Comunidad de Madrid', country: 'España', lat: 40.41, lng: -3.70 },
    { city: 'Barcelona', state: 'Cataluña', country: 'España', lat: 41.38, lng: 2.16 },
    { city: 'Valencia', state: 'Comunidad Valenciana', country: 'España', lat: 39.46, lng: -0.37 },
    { city: 'Sevilla', state: 'Andalucía', country: 'España', lat: 37.38, lng: -5.98 },
    // ── Estados Unidos (Top Mercados Hispanos) ──────────────────────────
    { city: 'Los Ángeles', state: 'California', country: 'Estados Unidos', lat: 34.05, lng: -118.24 },
    { city: 'Nueva York', state: 'Nueva York', country: 'Estados Unidos', lat: 40.71, lng: -74.01 },
    { city: 'Miami', state: 'Florida', country: 'Estados Unidos', lat: 25.77, lng: -80.19 },
    { city: 'Houston', state: 'Texas', country: 'Estados Unidos', lat: 29.76, lng: -95.37 },
    { city: 'San Antonio', state: 'Texas', country: 'Estados Unidos', lat: 29.42, lng: -98.49 },
    { city: 'Dallas', state: 'Texas', country: 'Estados Unidos', lat: 32.78, lng: -96.80 },
    { city: 'El Paso', state: 'Texas', country: 'Estados Unidos', lat: 31.76, lng: -106.49 },
    { city: 'San Diego', state: 'California', country: 'Estados Unidos', lat: 32.72, lng: -117.16 },
    { city: 'Chicago', state: 'Illinois', country: 'Estados Unidos', lat: 41.87, lng: -87.62 },
    { city: 'Phoenix', state: 'Arizona', country: 'Estados Unidos', lat: 33.44, lng: -112.07 },
  ];

  private getNearestCity(lat: number, lng: number, country: string): string {
    const candidates = this.GEO_CITIES.filter(c => c.country === country);
    if (candidates.length === 0) return `(${lat}, ${lng})`;
    let best = candidates[0];
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = (c.lat - lat) ** 2 + (c.lng - lng) ** 2;
      if (d < bestDist) { bestDist = d; best = c; }
    }
    return `${best.city}, ${best.state}`;
  }

  private clusterGeoCoordinates(csvText: string): string {
    const MAX_CITY_ZONES = 25;  // top cities per country
    const MAX_STATE_ZONES = 10;  // top states/regions per country

    const rows = csvText.split('\n').filter((l: string) => l.trim());

    // Parse lat/lng — find first pair of numeric cols where |lat|≤90, |lng|≤180
    const points: Array<{ lat: number; lng: number; country: string }> = [];
    for (const row of rows) {
      const cols = row.split(',');
      for (let i = 0; i < cols.length - 1; i++) {
        const a = parseFloat(cols[i]);
        const b = parseFloat(cols[i + 1]);
        if (!isNaN(a) && !isNaN(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180) {
          points.push({ lat: a, lng: b, country: this.getCountryFromCoords(a, b) });
          break;
        }
      }
    }

    if (points.length === 0) {
      return 'No se encontraron coordenadas válidas en el archivo.';
    }

    // Group by country
    const byCountry: Record<string, Array<{ lat: number; lng: number }>> = {};
    for (const p of points) {
      if (!byCountry[p.country]) byCountry[p.country] = [];
      byCountry[p.country].push({ lat: p.lat, lng: p.lng });
    }

    const summaryLines: string[] = [
      `PRE-ANÁLISIS DE DENSIDAD GEOGRÁFICA`,
      `Total de puntos procesados: ${points.length.toLocaleString()}`,
      `Países detectados: ${Object.keys(byCountry).filter(k => k !== 'Desconocido').join(', ')}`,
      '',
    ];

    for (const [country, pts] of Object.entries(byCountry)) {
      if (country === 'Desconocido') continue;

      // ── NIVEL ESTADO (~111km grid — 0 decimales) ──────────────────────
      const stateGrid: Record<string, { lat: number; lng: number; count: number }> = {};
      for (const p of pts) {
        const gLat = Math.round(p.lat);
        const gLng = Math.round(p.lng);
        const key = `${gLat},${gLng}`;
        if (stateGrid[key]) { stateGrid[key].count++; }
        else { stateGrid[key] = { lat: gLat, lng: gLng, count: 1 }; }
      }
      const topStates = Object.values(stateGrid)
        .sort((a, b) => b.count - a.count)
        .slice(0, MAX_STATE_ZONES);

      // ── NIVEL CIUDAD (~11km grid — 1 decimal) ─────────────────────────
      const cityGrid: Record<string, { lat: number; lng: number; count: number }> = {};
      for (const p of pts) {
        const gLat = Math.round(p.lat * 10) / 10;
        const gLng = Math.round(p.lng * 10) / 10;
        const key = `${gLat},${gLng}`;
        if (cityGrid[key]) { cityGrid[key].count++; }
        else { cityGrid[key] = { lat: gLat, lng: gLng, count: 1 }; }
      }
      const topCities = Object.values(cityGrid)
        .sort((a, b) => b.count - a.count)
        .slice(0, MAX_CITY_ZONES);

      const pct = (n: number) => ((n / pts.length) * 100).toFixed(1);

      summaryLines.push(`══════════════════════════════════════`);
      summaryLines.push(`PAÍS: ${country} — ${pts.length.toLocaleString()} puntos totales`);
      summaryLines.push('');

      summaryLines.push(`▸ DISTRIBUCIÓN POR REGIÓN (grandes áreas ~100km):`);
      const seenRegions = new Set<string>();
      let regionRank = 1;
      for (const z of topStates) {
        const label = this.getNearestCity(z.lat, z.lng, country);
        if (!seenRegions.has(label)) {
          seenRegions.add(label);
          summaryLines.push(`  ${regionRank++}. ${label} (${z.lat}°, ${z.lng}°) — ${z.count.toLocaleString()} pts (${pct(z.count)}%)`);
        }
        if (regionRank > MAX_STATE_ZONES) break;
      }

      summaryLines.push('');
      summaryLines.push(`▸ CONCENTRACIÓN POR ZONA (~10km por celda, top ${MAX_CITY_ZONES}):`);
      const seenCities = new Set<string>();
      let cityRank = 1;
      for (const z of topCities) {
        const label = this.getNearestCity(z.lat, z.lng, country);
        if (!seenCities.has(label)) {
          seenCities.add(label);
          summaryLines.push(`  ${cityRank++}. ${label} (${z.lat}, ${z.lng}) — ${z.count.toLocaleString()} pts (${pct(z.count)}%)`);
        }
        if (cityRank > MAX_CITY_ZONES) break;
      }
      summaryLines.push('');
    }

    return summaryLines.join('\n');
  }



  clearGeoCsv() {
    this.geoCsvSummary = '';
    this.geoCsvLineCount = 0;
    this.geoCsvFileName = '';
    this.geoCsvBase64 = '';
    this.geoCsvRawRows = [];
    this.geoP75Result = null;
    this.geoP75PayloadJson = '';
    this.h3MapData = null;
    this.enableGeo = false;
    const input = document.getElementById('geo-csv-input') as HTMLInputElement;
    if (input) input.value = '';
  }

  downloadGeoAdServerCsv() {
    const csv = this.geoP75Result?.csv_ad_server_content;
    if (!csv) return;
    const safeCampaign = (this.campaignName || 'campana').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const cc = this.geoP75Result?.country_code || 'LATAM';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Clasificacion_GeoKeys_P75_${safeCampaign}_${cc}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ── End Geo CSV clustering ─────────────────────────────────────────────────

  onGenerateYoutubeIdeas() {
    this.isGeneratingYoutubeIdeas = true;
    this.youtubeIdeasResponse = null;
    this.relevantScreenshots = [];
    this.carouselIndex = 0;

    const resolvedValue = this.youtubePersonalizationMode === 'geokey'
      ? this.youtubeGeoCoordinates
      : this.youtubeSelectedCategories.join(', ');

    this.apiCallsService
      .generateYoutubeIdeas(
        this.folder,
        this.selectedFullVideoObjective,
        this.youtubeCustomPoints,
        this.youtubePersonalizationMode || '',
        resolvedValue,
        this.youtubeSelectedCategories,
        this.youtubePersonalizationMode === 'geokey' ? this.geoP75PayloadJson : undefined
      )
      .subscribe({
        next: (responseStr) => {
          this.isGeneratingYoutubeIdeas = false;
          try {
            this.youtubeIdeasResponse = JSON.parse(responseStr) as YoutubeIdeasResponse;

            // Resolve screenshots from segments
            if (this.avSegments && this.youtubeIdeasResponse.relevant_frame_segment_indices) {
              this.youtubeIdeasResponse.relevant_frame_segment_indices.forEach(index => {
                const segment = this.avSegments![index];
                if (segment && segment.segment_screenshot_uri) {
                  this.relevantScreenshots.push(segment.segment_screenshot_uri);
                }
              });
            }
          } catch (e) {
            console.error('Failed to parse YouTube ideas JSON:', e, responseStr);
            this.failHandler(new Error('Failed to parse the response from the AI.'));
          }
          this.cdRef.detectChanges();
        },
        error: (err) => {
          this.isGeneratingYoutubeIdeas = false;
          console.error('Error generating YouTube ideas:', err);
          this.failHandler(err);
          this.cdRef.detectChanges();
        },
      });
  }

  // ─── Insights Report ────────────────────────────────────────────────────────

  buildInsightsPayload(): object {
    const now = new Date().toISOString();
    const sessionId = `VGR-${now.replace(/[^0-9]/g, '').slice(0, 14)}`;

    const segments = (this.avSegments || []).map((seg, i) => ({
      segment_id: `seg_${String(i + 1).padStart(2, '0')}`,
      index: i + 1,
      start_s: seg.start_s ?? null,
      end_s: seg.end_s ?? null,
      duration_s: (seg.end_s !== undefined && seg.start_s !== undefined)
        ? seg.end_s - seg.start_s : null
    }));

    const variantsMapped = (this.variants || []).map((v, i) => {
      const totalScore = v.score ?? 0;
      return {
        variant_id: i + 1,
        title: v.title || null,
        duration: v.duration || null,
        description: v.description || null,
        scenes: (v.av_segments || []).map((s: AvSegment) =>
          `seg_${String((s.av_segment_id ?? 0) + 1).padStart(2, '0')}`).join(', ') || null,
        abcd_evaluation: {
          total_score: totalScore,
          max_score: this.getMaxScore(),
          score_label: totalScore >= 13 ? 'Excelente potencial'
            : totalScore >= 9 ? 'Buen potencial' : 'Potencial limitado',
          pillars: {
            attention: { score_label: 'A', analysis: v.abcd?.attention || null },
            branding: { score_label: 'B', analysis: v.abcd?.branding || null },
            connection: { score_label: 'C', analysis: v.abcd?.connection || null },
            direction: { score_label: 'D', analysis: v.abcd?.direction || null }
          }
        }
      };
    });

    const bestVariant = variantsMapped.reduce(
      (best, v) => v.abcd_evaluation.total_score > best.abcd_evaluation.total_score ? v : best,
      variantsMapped[0] || { variant_id: null, abcd_evaluation: { total_score: 0 } }
    );

    const geo = this.youtubeIdeasResponse?.insights?.geoKeyInsights;
    const catIdeas = this.youtubeIdeasResponse?.insights?.categoryIdeas;
    const generalIdeas = this.youtubeIdeasResponse?.insights?.ideas;

    let totalIdeas = 0;

    const youtubeIdeation: any = {
      mode: this.youtubePersonalizationMode || null,
      abcd_objective: this.selectedFullVideoObjective || null,
      production_script: this.youtubeIdeasResponse?.creative_services_script || null
    };

    if (geo) {
      totalIdeas = (geo.zonas_de_audiencia || []).reduce(
        (sum: number, z: any) => sum + (z.ideas?.length || 0), 0);
      youtubeIdeation['geokey_data'] = {
        pais: geo.pais || null,
        ciudad: geo.ciudad || null,
        estrategia_geotargeting: geo.estrategia_geotargeting || null,
        zones: (geo.zonas_de_audiencia || []).map((zona: any) => ({
          cluster_id: zona.id_cluster || null,
          description: zona.descripcion || null,
          coordinates: zona.coordenadas_asociadas || null,
          nearby_landmarks: zona.sitios_aledanos || null,
          audience_profile: zona.perfil_audiencia_sugerido || null,
          creative_hooks: zona.ganchos_creativos_ctv || null,
          ideas: (zona.ideas || []).map((idea: any, idx: number) => ({
            index: idx + 1,
            title: idea.title || null,
            description: idea.description || null,
            format: idea.format || '15s pre-roll',
            hook: idea.hook || zona.ganchos_creativos_ctv?.[idx] || null,
            video_prompt: idea.video_prompt || null
          }))
        }))
      };
    } else if (catIdeas) {
      totalIdeas = Object.values(catIdeas).reduce((s: number, arr: any[]) => s + arr.length, 0);
      youtubeIdeation['category_data'] = Object.entries(catIdeas).map(([cat, ideas]: [string, any[]]) => ({
        category: cat,
        ideas: ideas.map((idea: any, idx: number) => ({
          index: idx + 1,
          title: idea.title || null,
          description: idea.description || null,
          format: idea.format || '15s pre-roll',
          hook: idea.hook || null,
          video_prompt: idea.video_prompt || null
        }))
      }));
    } else if (generalIdeas) {
      totalIdeas = generalIdeas.length;
      youtubeIdeation['general_ideas'] = generalIdeas.map((idea: any, idx: number) => ({
        index: idx + 1,
        title: idea.title || null,
        description: idea.description || null,
        format: idea.format || '15s pre-roll',
        hook: idea.hook || null,
        video_prompt: idea.video_prompt || null
      }));
    }

    let geoKeysData: any[] = [];
    if (this.geoCsvSummary) {
      try {
        const parsedGeo = JSON.parse(this.geoCsvSummary);
        if (parsedGeo.muestra_de_datos_agrupados) {
          geoKeysData = parsedGeo.muestra_de_datos_agrupados;
        }
      } catch (e) { }
    }

    return {
      metadata: {
        session_id: sessionId,
        generated_at: now,
        platform: 'WPP Media Solutions Creative Services',
        version: '1.0.0'
      },
      branding: {
        brand_name: this.brandName || null,
        advertiser_name: this.advertiserName || null,
        country: this.country || null,
        colors: {
          primary: this.brandColor || null,
          secondary: this.brandColor2 || null,
          tertiary: this.brandColor3 || null
        },
        communication_tone: this.communicationTone || null
      },
      video_analysis: {
        source_video: {
          gcs_bucket: CONFIG.cloudStorage.bucket || null,
          gcs_folder: this.folder || null,
          filename: this.folder
            ? `https://storage.googleapis.com/${CONFIG.cloudStorage.bucket}/${this.folder}/input.mp4`
            : null,
          duration_seconds: this.avSegments?.length
            ? (this.avSegments[this.avSegments.length - 1].end_s ?? null) : null,
          video_dimensions: { width: this.videoWidth, height: this.videoHeight }
        },
        segments: segments.length ? segments : null,
        video_objects: this.videoObjects || null
      },
      variants: variantsMapped.length ? variantsMapped : null,
      youtube_ideation: youtubeIdeation,
      geoKeysData: geoKeysData.length ? geoKeysData : null,
      export_summary: {
        total_segments_analyzed: segments.length,
        total_variants_generated: variantsMapped.length,
        best_variant_id: bestVariant?.variant_id || null,
        best_variant_score: bestVariant?.abcd_evaluation?.total_score || null,
        ideation_mode: this.youtubePersonalizationMode || null,
        total_geo_zones: geo?.zonas_de_audiencia?.length || null,
        total_ideas_generated: totalIdeas || null,
        report_generated_at: now
      }
    };
  }

  isLoadingInsightsReport = false;
  generatedReportUrl: string | null = null;

  logInsightsPayload() {
    try {
      const payload = this.buildInsightsPayload();
      console.log('--- JSON PAYLOAD DEBUG ---');
      console.log(JSON.stringify(payload, null, 2));
      this.snackBar.open('JSON impreso en la consola (F12)', 'OK', { duration: 3000 });
    } catch (e) {
      console.error('Error construyendo JSON payload:', e);
    }
  }

  viewInsightsReport() {
    this.isLoadingInsightsReport = true;
    this.cdRef.detectChanges();
    try {
      const fullReport = this.buildInsightsPayload();
      // Include the normalized report sections alongside the editable Compass data.
      const payload = {
        ...fullReport,
        report_sections: this.buildReportSectionsExport(),
        compassData: this.compassData
      };
      const apiUrl = 'https://cdn.nexus-creative-solutions.com/LATAM/applications/vigen-insights/api.php';
      const payloadStr = JSON.stringify(payload);

      console.log('--- ENVIANDO REPORTE A LA API ---');
      console.log('Payload (JSON):', payloadStr);

      fetch(apiUrl, {
        method: 'POST',
        // text/plain evita el CORS preflight OPTIONS — el backend lee con php://input
        headers: { 'Content-Type': 'text/plain' },
        body: payloadStr
      })
        .then(async res => {
          const text = await res.text();
          console.log('Raw response:', text);
          return text ? JSON.parse(text) : {};
        })
        .then((data: any) => {
          this.isLoadingInsightsReport = false;
          if (data.success && data.report_url) {
            this.generatedReportUrl = data.report_url;
            window.open(data.report_url, '_blank');
          } else {
            console.error('API error response:', data);
            this.snackBar.open('No se pudo generar el informe. Revisa la consola.', 'OK', { duration: 4000 });
          }
          this.cdRef.detectChanges();
        })
        .catch((err: any) => {
          this.isLoadingInsightsReport = false;
          console.error('Error en fetch al API de informe:', err);
          this.snackBar.open('Error de conexión con el servidor de informes.', 'OK', { duration: 4000 });
          this.cdRef.detectChanges();
        });
    } catch (e) {
      this.isLoadingInsightsReport = false;
      console.error('Error construyendo JSON payload:', e);
      this.snackBar.open('Error construyendo la data del informe.', 'OK', { duration: 4000 });
      this.cdRef.detectChanges();
    }
  }

  openGeneratedReport() {
    if (this.generatedReportUrl) {
      window.open(this.generatedReportUrl, '_blank');
    }
  }

  // ────────────────────────────────────────────────────────────────────────────

  generatePreviews(loading = false) {
    this.loading = loading;
    this.generatingPreviews = true;
    this.previewAnalyses = {};
    this.squareVideoObjects = this.verticalVideoObjects = undefined;
    this.apiCallsService
      .generatePreviews(this.folder, this.analysisJson, this.avSegments, {
        sourceDimensions: {
          w: Math.min(
            this.videoWidth,
            this.previewVideoElem.nativeElement.videoWidth
          ),
          h: Math.min(
            this.videoHeight,
            this.previewVideoElem.nativeElement.videoHeight
          ),
        },
        weights: {
          text: this.weightSteps[this.weightsTextIndex],
          face: this.weightSteps[this.weightsPersonFaceIndex],
          objects: {
            person: this.weightSteps[this.weightsPersonFaceIndex],
          },
        },
      })
      .subscribe({
        next: previews => {
          this.generatingPreviews = false;
          if (loading) {
            this.loading = false;
          }
          const previewFilter = (e: ObjectAnnotation) =>
            e.entity.description === 'crop-area';

          const parse = (jsonStr: string) =>
            this.parseAnalysis(JSON.parse(jsonStr) as VideoAnalysisJson, previewFilter);

          // Handle all format keys
          const squareData = previews['1:1'] || previews.square;
          if (squareData) {
            this.previewAnalyses['1:1'] = parse(squareData);
            this.squareVideoObjects = this.previewAnalyses['1:1'];
          }

          const verticalData = previews['9:16'] || previews.vertical;
          if (verticalData) {
            this.previewAnalyses['9:16'] = parse(verticalData);
            this.verticalVideoObjects = this.previewAnalyses['9:16'];
          }

          if (previews['16:9']) this.previewAnalyses['16:9'] = parse(previews['16:9']);
          if (previews['3:4']) this.previewAnalyses['3:4'] = parse(previews['3:4']);
          if (previews['4:3']) this.previewAnalyses['4:3'] = parse(previews['4:3']);
        },
        error: err => this.failHandler(err),
      });
  }

  toggleMoveCropArea() {
    this.segmentModeToggle.value = 'preview';
    this.moveCropArea = !this.moveCropArea;
    const { currentFrame, idx } = this.getCurrentCropAreaFrame(
      this.activeVideoObjects!
    )!;
    const canvasViewWidth = this.magicCanvas.nativeElement.scrollWidth;
    const canvasViewHeight = this.magicCanvas.nativeElement.scrollHeight;

    if (this.moveCropArea) {
      while (this.canvasDragElement?.nativeElement.firstChild) {
        this.canvasDragElement?.nativeElement.removeChild(
          this.canvasDragElement?.nativeElement.firstChild
        );
      }
      const outputX = (currentFrame.x * canvasViewWidth) / this.videoWidth;
      const outputWidth =
        (currentFrame.width * canvasViewWidth) / this.videoWidth;
      const outputHeight =
        (currentFrame.height * canvasViewHeight) / this.videoHeight;

      const img = document.createElement('img');
      img.src = this.magicCanvas.nativeElement.toDataURL('image/png');
      img.setAttribute(
        'style',
        `object-position: -${outputX}px; clip-path: rect(0px ${outputWidth}px ${outputHeight}px 0px); width: ${canvasViewWidth}px; height: ${canvasViewHeight}px;`
      );
      this.canvasDragElement?.nativeElement.appendChild(img);
      this.canvasDragElement?.nativeElement.setAttribute(
        'style',
        `position: absolute; display: block; visibility: visible; left: ${outputX}px; width: ${outputWidth}px; height: ${outputHeight}px;`
      );
      const videoContainer = this.magicCanvas.nativeElement.parentElement;
      if (videoContainer) {
        videoContainer.style.overflow = 'hidden';
      }
      this.displayObjectTracking = false;
      this.canvas?.clearRect(0, 0, this.videoWidth, this.videoHeight);
      this.previewVideoElem.nativeElement.controls = false;
      this.cropAreaRect = img.getBoundingClientRect();
    } else {
      const imgElement = this.canvasDragElement?.nativeElement
        .firstChild as HTMLImageElement;
      const newX =
        currentFrame.x +
        ((imgElement.getBoundingClientRect().x - this.cropAreaRect!.x) *
          this.videoWidth) /
        canvasViewWidth;
      this.updateVideoObjects(currentFrame.x, newX, idx);

      this.dragPosition = { x: 0, y: 0 };
      this.canvasDragElement?.nativeElement.setAttribute(
        'style',
        'display: none'
      );
      // Restore overflow to video container
      const videoContainer = this.magicCanvas.nativeElement.parentElement;
      if (videoContainer) {
        videoContainer.style.overflow = '';
      }
      this.magicCanvas.nativeElement.style.visibility = 'visible';
      this.previewVideoElem.nativeElement.controls = true;
      this.displayObjectTracking = true;
      this.drawFrame(this.activeVideoObjects);
    }
  }

  updateVideoObjects(currentX: number, newX: number, idx: number) {
    const cropArea = this.activeVideoObjects![0];
    const [startIdx, endIdx] = this.getMatchingCropAreaIndexRange(
      currentX,
      idx
    );
    for (let i = startIdx; i < endIdx; i++) {
      if (cropArea.frames[i].x === currentX) {
        cropArea.frames[i].x = newX;
      }
    }
  }

  getMatchingCropAreaIndexRange(currentX: number, idx: number) {
    const cropArea = this.activeVideoObjects![0];
    let startIdx = 0,
      endIdx = cropArea.frames.length;

    for (let i = idx; i < cropArea.frames.length; i++) {
      if (cropArea.frames[i].x !== currentX) {
        endIdx = i;
        break;
      }
    }
    for (let i = idx; i >= 0; i--) {
      if (cropArea.frames[i].x !== currentX) {
        startIdx = i + 1;
        break;
      }
    }
    return [startIdx, endIdx];
  }

  loadPreview() {
    this.previewTrackElem.nativeElement.src = this.subtitlesTrack;
    const value = this.previewToggleGroup.value;

    if (value === 'toggle') {
      this.displayObjectTracking = !this.displayObjectTracking;
      // Redraw frame to show/hide overlay immediately
      this.drawFrame(this.activeVideoObjects);
    } else if (value === 'settings') {
      this.openSmartFramingDialog();
    } else {
      // Handle aspect ratio selection
      let key = value;
      // Map legacy values to new keys if necessary
      if (value === 'square') key = '1:1';
      if (value === 'vertical') key = '9:16';

      if (this.useBlankingFill) {
        this.displayObjectTracking = false;
        this.activeVideoObjects = undefined;
        this.canvas?.clearRect(0, 0, this.videoWidth, this.videoHeight);
        this.drawFrame();
      } else if (this.previewAnalyses[key]) {
        this.displayObjectTracking = true;
        this.previewTrackElem.nativeElement.src = '';
        this.activeVideoObjects = this.previewAnalyses[key];
        this.drawFrame(this.activeVideoObjects);
      } else if (value === 'square' && this.squareVideoObjects) {
        this.displayObjectTracking = true;
        this.previewTrackElem.nativeElement.src = '';
        this.activeVideoObjects = this.squareVideoObjects;
        // Draw frame immediately to show overlay without needing to play video
        this.drawFrame(this.activeVideoObjects);
      } else if (value === 'vertical' && this.verticalVideoObjects) {
        this.displayObjectTracking = true;
        this.previewTrackElem.nativeElement.src = '';
        this.activeVideoObjects = this.verticalVideoObjects;
        // Draw frame immediately to show overlay without needing to play video
        this.drawFrame(this.activeVideoObjects);
      } else if (key === this.matchedAspectRatio) {
        // Original video aspect ratio - no cropping needed, just hide overlay
        this.displayObjectTracking = false;
        this.activeVideoObjects = undefined;
        this.canvas?.clearRect(0, 0, this.videoWidth, this.videoHeight);
      } else {
        // Format not supported with crop preview - hide overlay
        this.displayObjectTracking = false;
        this.activeVideoObjects = undefined;
        this.canvas?.clearRect(0, 0, this.videoWidth, this.videoHeight);
      }
    }
  }

  openSmartFramingDialog() {
    const { bottom, left } =
      this.previewToggleGroup._buttonToggles.last._buttonElement.nativeElement.getClientRects()[0];

    const dialogRef = this.dialog.open(SmartFramingDialog, {
      data: {
        weightsPersonFaceIndex: this.weightsPersonFaceIndex,
        weightsTextIndex: this.weightsTextIndex,
        weightSteps: this.weightSteps,
      },
      position: {
        top: `${bottom + 24}px`,
        left: `${left - 100}px`,
      },
      height: '300px',
    });

    dialogRef
      .afterClosed()
      .subscribe((result: FramingDialogData | undefined) => {
        if (
          result &&
          (this.weightsPersonFaceIndex !== result.weightsPersonFaceIndex ||
            this.weightsTextIndex !== result.weightsTextIndex)
        ) {
          this.weightsPersonFaceIndex = result.weightsPersonFaceIndex;
          this.weightsTextIndex = result.weightsTextIndex;
          this.generatePreviews(true);
        }
      });
  }

  skipSegment() {
    if (!this.avSegments || !this.variants || !this.previewVideoElem || !this.previewVideoElem.nativeElement) {
      return false;
    }
    const timestamp = this.previewVideoElem.nativeElement.currentTime;
    const currentSegment = this.avSegments.find(
      (segment: AvSegment) =>
        segment.start_s <= timestamp && segment.end_s >= timestamp
    );
    if (!currentSegment) {
      return false;
    }
    const allSelected = this.avSegments
      .filter((segment: AvSegment) => segment.selected)
      .map((segment: AvSegment) => segment.av_segment_id);
    const allPlayed = this.avSegments
      .filter((segment: AvSegment) => segment.played)
      .map((segment: AvSegment) => segment.av_segment_id);

    const lastSelectedSegmentToBePlayed = [...this.avSegments]
      .reverse()
      .find((segment: AvSegment) => segment.selected);
    const nextPlayableSegment = this.avSegments.find(
      (segment: AvSegment) => segment.selected && !segment.played
    );

    const currentSegmentPlaying =
      nextPlayableSegment &&
      nextPlayableSegment.av_segment_id === currentSegment.av_segment_id;
    const currentSegmentIsNotNext =
      currentSegment.selected &&
      !currentSegment.played &&
      nextPlayableSegment &&
      nextPlayableSegment.av_segment_id !== currentSegment.av_segment_id;
    const allSegmentsPlayed =
      JSON.stringify(allPlayed) === JSON.stringify(allSelected) &&
      lastSelectedSegmentToBePlayed !== undefined &&
      timestamp >= lastSelectedSegmentToBePlayed.end_s;
    const currentSegmentAlreadyPlayed =
      currentSegment.played &&
      allPlayed.indexOf(currentSegment.av_segment_id) !==
      allPlayed.length - 1 &&
      nextPlayableSegment &&
      nextPlayableSegment.av_segment_id !== currentSegment.av_segment_id;
    const skipSegment = !currentSegment.selected || currentSegmentAlreadyPlayed;

    if (currentSegmentPlaying) {
      currentSegment.played = true;
    } else if (
      currentSegmentIsNotNext ||
      currentSegmentAlreadyPlayed ||
      !currentSegment.selected
    ) {
      this.previewVideoElem.nativeElement.currentTime = nextPlayableSegment
        ? nextPlayableSegment.start_s
        : this.previewVideoElem.nativeElement.duration;
    } else if (allSegmentsPlayed) {
      this.previewVideoElem.nativeElement.currentTime =
        this.previewVideoElem.nativeElement.duration;
    }
    return skipSegment;
  }

  seekToSegment(av_segment_id: string) {
    const segment = this.avSegments?.find(
      (segment: AvSegment) => segment.av_segment_id === av_segment_id
    );
    if (segment) {
      this.previewVideoElem.nativeElement.currentTime = segment.start_s;
    }
  }

  setSelectedSegments(segments?: string[]) {
    if (!this.avSegments) {
      return;
    }
    for (const segment of this.avSegments) {
      segment.selected = false;
    }
    const segmentsToSelect =
      segments ?? this.variants?.[this.selectedVariant].scenes ?? [];
    for (const segmentId of segmentsToSelect) {
      const avSegment = this.avSegments.find(
        (segment: AvSegment) => segment.av_segment_id === String(segmentId)
      );
      if (avSegment) {
        avSegment.selected = true;
      }
    }
  }

  variantChanged() {
    if (!this.loadingVariant) {
      this.avSegments = structuredClone(this.originalAvSegments);
      this.setSelectedSegments();
      this.resetVariantPreview();
      this.allSegmentsToggle = false;
    }
  }

  resetVariantPreview() {
    const firstUnplayedSegment = this.avSegments?.find(
      (segment: AvSegment) => segment.selected && !segment.played
    );
    const firstSelectedSegment =
      this.avSegments && this.variants
        ? this.avSegments?.find(
          (segment: AvSegment) =>
            segment.av_segment_id ===
            this.variants![this.selectedVariant].scenes[0]
        )
        : null;
    this.previewVideoElem.nativeElement.currentTime = firstUnplayedSegment
      ? firstUnplayedSegment.start_s
      : firstSelectedSegment
        ? firstSelectedSegment.start_s
        : 0;
    this.setCurrentSegmentId();
    if (
      firstUnplayedSegment &&
      firstSelectedSegment &&
      firstUnplayedSegment.av_segment_id !== firstSelectedSegment.av_segment_id
    ) {
      this.previewVideoElem.nativeElement.play();
    } else if (!firstUnplayedSegment) {
      this.avSegments?.forEach((segment: AvSegment) => {
        segment.played = false;
      });
    }
  }

  // --- COMPASS DASHBOARD HELPER METHODS --- //

  expandedGeoCard: number | null = null;

  toggleGeoCard(index: number) {
    this.expandedGeoCard = this.expandedGeoCard === index ? null : index;
  }

  getGeoPriorityClass(prioridad: number): string {
    switch (prioridad) {
      case 1: return 'group-very-high';
      case 2: return 'group-high';
      case 3: return 'group-medium';
      case 4: return 'group-low';
      default: return 'group-medium';
    }
  }

  getGeoPriorityLabel(prioridad: number): string {
    switch (prioridad) {
      case 1: return 'Oportunidad muy alta';
      case 2: return 'Oportunidad alta';
      case 3: return 'Oportunidad media';
      case 4: return 'Oportunidad baja';
      default: return 'Oportunidad media';
    }
  }

  getGeoBadgeClass(prioridad: number): string {
    switch (prioridad) {
      case 1: return 'geo-badge-dark-green';
      case 2: return 'geo-badge-green';
      case 3: return 'geo-badge-yellow';
      case 4: return 'geo-badge-orange';
      default: return 'geo-badge-yellow';
    }
  }

  getAffinityColorClass(afinidad: string): string {
    const text = afinidad?.toLowerCase() || '';
    if (text.includes('alta')) return 'green';
    if (text.includes('media')) return 'yellow';
    if (text.includes('baja')) return 'red';
    return 'blue';
  }

  getAffinityIcon(afinidad: string): string {
    const text = afinidad?.toLowerCase() || '';
    if (text.includes('alta')) return 'check_circle';
    if (text.includes('media')) return 'info';
    if (text.includes('baja')) return 'warning';
    return 'circle';
  }



  // ---------------------------------------- //
  // HELPER PARA OPORTUNIDADES
  // ---------------------------------------- //
  formatPrioridad(prioridad: any): string {
    if (!prioridad) return 'Oportunidad';
    const strPrioridad = String(prioridad);
    const lower = strPrioridad.toLowerCase();
    if (lower.includes('alta') || lower.includes('alto')) return 'Oportunidad alta';
    if (lower.includes('media') || lower.includes('medio')) return 'Oportunidad media';
    if (lower.includes('baja') || lower.includes('bajo')) return 'Oportunidad baja';
    return `Oportunidad ${strPrioridad.toLowerCase()}`;
  }

  // ---------------------------------------- //

  async addToRenderQueue() {
    const variant = this.variants![this.selectedVariant];
    const selectedSegments = this.avSegments!.filter(
      (segment: AvSegment) => segment.selected
    ).map((segment: AvSegment) => {
      return {
        av_segment_id: segment.av_segment_id,
        start_s: segment.start_s,
        end_s: segment.end_s,
        segment_screenshot_uri: segment.segment_screenshot_uri,
      };
    });

    // Validate that at least one segment is selected
    if (selectedSegments.length === 0) {
      this.snackBar.open('Please select at least one segment', 'Dismiss', {
        duration: 3000,
      });
      return;
    }

    const renderSettings = {
      generate_image_assets: this.demandGenAssets,
      generate_text_assets: this.demandGenAssets,
      formats: this.renderFormatsToggle.value as FormatType[],
      use_music_overlay: this.audioSettings === 'music',
      use_continuous_audio: this.audioSettings === 'continuous',
      fade_out: this.fadeOut,
      overlay_type: this.overlaySettings,
      use_blanking_fill: this.useBlankingFill,
    };
    const selectedScenes = selectedSegments.map(
      (segment: AvSegment) => segment.av_segment_id
    );
    const duration = TimeUtil.secondsToTimeString(
      selectedSegments.reduce(
        (total: number, segment: AvSegment) =>
          total + segment.end_s - segment.start_s,
        0
      )
    );
    const renderQueueVariant: RenderQueueVariant = {
      original_variant_id: this.selectedVariant,
      av_segments: selectedSegments,
      title: variant.title,
      description: variant.description,
      score: variant.score,
      abcd: variant.abcd,
      render_settings: renderSettings,
      duration: duration,
      scenes: selectedScenes.join(', '),
      userSelection:
        JSON.stringify(variant.scenes) !== JSON.stringify(selectedScenes),
    };
    const renderQueueVariantJson = JSON.stringify(renderQueueVariant);
    if (!this.renderQueueJsonArray.includes(renderQueueVariantJson)) {
      this.renderQueueJsonArray.push(renderQueueVariantJson);
      this.renderQueue.push(renderQueueVariant);
    }
    this.renderQueueSidenav.autoFocus = true;
    this.renderQueueSidenav.open();
    this.renderQueueSidenav.autoFocus = false;
  }

  toggleRenderQueueSidenav() {
    if (this.renderQueue.length) {
      this.renderQueueSidenav.toggle();
    }
  }

  removeRenderQueueVariant(event: Event, index: number) {
    this.renderQueueJsonArray.splice(index, 1);
    this.renderQueue.splice(index, 1);

    if (this.renderQueue.length === 0) {
      this.closeRenderQueueSidenav();
    }
    event.stopPropagation();
  }

  loadVariant(index: number) {
    const variant = this.renderQueue[index];
    this.loadingVariant = true;
    this.avSegments?.forEach((segment: AvSegment) => {
      segment.played = false;
    });
    this.selectedVariant = variant.original_variant_id;
    this.setSelectedSegments(
      variant.av_segments.map((segment: AvSegment) => segment.av_segment_id)
    );
    this.renderFormatsToggle.value = variant.render_settings.formats;
    this.demandGenAssets =
      variant.render_settings.generate_text_assets &&
      variant.render_settings.generate_image_assets;
    this.audioSettings = variant.render_settings.use_music_overlay
      ? 'music'
      : variant.render_settings.use_continuous_audio
        ? 'continuous'
        : 'segment';
    this.fadeOut = variant.render_settings.fade_out;
    this.useBlankingFill =
      (variant.render_settings as RenderSettings & { use_blanking_fill?: boolean })
        .use_blanking_fill ?? false;
    this.overlaySettings = variant.render_settings.overlay_type!;
    this.closeRenderQueueSidenav();
    setTimeout(() => {
      this.loadingVariant = false;
    }, 1000);
  }

  closeRenderQueueSidenav() {
    this.renderQueueSidenav.close();
    const trenderQueueButton = this.renderQueueButtonSpan.nativeElement
      .firstChild! as HTMLButtonElement;
    trenderQueueButton.blur();
  }

  renderVariants() {
    this.loading = true;
    this.rendering = true;
    this.apiCallsService
      .renderVariants(this.folder, {
        queue: this.renderQueue,
        queueName: this.renderQueueName,
        previewAnalyses: this.previewAnalyses,
        sourceDimensions: {
          w: this.previewVideoElem.nativeElement.videoWidth,
          h: this.previewVideoElem.nativeElement.videoHeight,
        },
      })
      .subscribe({
        next: combosFolder => {
          this.loading = false;
          this.renderQueue = [];
          this.renderQueueJsonArray = [];
          this.closeRenderQueueSidenav();
          this.getRenderedCombos(combosFolder);
        },
        error: err => this.failHandler(err),
      });
  }

  setCombos() {
    this.combos = Object.values(this.combosJson as Record<string, RawVariant>).map((combo: RawVariant) => {
      const segments = Object.values(combo.av_segments) as AvSegment[];
      const duration = TimeUtil.secondsToTimeString(
        segments.reduce(
          (total: number, segment: AvSegment) =>
            total + segment.end_s - segment.start_s,
          0
        )
      );
      const renderedVariant: RenderedVariant = {
        variant_id: combo.variant_id,
        av_segments: combo.av_segments,
        title: combo.title,
        description: combo.description,
        score: combo.score,
        abcd: combo.abcd,
        duration: duration,
        scenes: segments
          .map((segment: AvSegment) => segment.av_segment_id)
          .join(', '),
        render_settings: combo.render_settings,
      };
      renderedVariant.variants = {};
      for (const format in combo.variants) {
        if (Object.prototype.hasOwnProperty.call(combo.variants, format)) {
          renderedVariant.variants[format as FormatType] = {
            entity: combo.variants[format as FormatType],
            approved: true,
          };
        }
      }
      if (combo.images) {
        renderedVariant.images = {};
        for (const format in combo.images) {
          if (Object.prototype.hasOwnProperty.call(combo.images, format)) {
            const images = combo.images[format as FormatType].map((image: string) => {
              return { entity: image, approved: true };
            });
            renderedVariant.images[format as FormatType] = images;
          }
        }
      }
      if (combo.texts) {
        renderedVariant.texts = combo.texts.map((text: VariantTextAsset) => {
          text.editable = false;
          text.approved = true;
          return text;
        });
      }
      return renderedVariant;
    });
    this.originalCombos = structuredClone(this.combos);
  }

  restoreSegmentOrder() {
    if (
      !this.reorderSegmentsToggle?.checked &&
      JSON.stringify(this.avSegments) !==
      JSON.stringify(this.originalAvSegments)
    ) {
      this.avSegments = structuredClone(this.originalAvSegments);
      this.setSelectedSegments(this.variants![this.selectedVariant].scenes);
    }
  }

  storeCombosApproval(loading = true) {
    if (JSON.stringify(this.combos) !== JSON.stringify(this.originalCombos)) {
      this.loading = loading;
      this.apiCallsService
        .storeApprovalStatus(this.combosFolder, this.combos!)
        .subscribe((result: boolean) => {
          if (result) {
            this.originalCombos = structuredClone(this.combos);
          }
          this.loading = false;
          this.snackBar
            .open(
              result
                ? 'Saved successfully!'
                : 'An error occurred! Please try again.',
              'Dismiss',
              {
                horizontalPosition: 'center',
                duration: 2500,
              }
            )
            .onAction()
            .subscribe(() => {
              this.snackBar.dismiss();
            });
        });
    }
  }

  toggleAllSegments() {
    this.avSegments?.forEach((segment: AvSegment) => {
      segment.selected = this.allSegmentsToggle;
    });
  }

  calculateSelectedSegmentsDuration() {
    return (
      this.avSegments?.reduce(
        (sum: number, segment: AvSegment) =>
          segment.selected ? sum + (segment.end_s - segment.start_s) : sum,
        0
      ) ?? 0
    ).toFixed(2);
  }

  setEvalPrompt() {
    this.evalPrompt =
      (CONFIG.vertexAi.abcdBusinessObjectives as Record<string, { promptPart: string }>)[
        this.selectedAbcdType as string
      ]?.promptPart ?? '';
  }

  parseContentMarkdown() {
    this.evalPromptTextarea!.nativeElement.style.display = 'none';
    this.evalPromptPlaceholder!.nativeElement.innerHTML = marked.parse(
      this.evalPrompt
    ) as string;
    this.evalPromptPlaceholder!.nativeElement.style.display = 'block';
  }

  toggleContentDisplay() {
    this.evalPromptTextarea!.nativeElement.style.display = 'block';
    this.evalPromptPlaceholder!.nativeElement.style.display = 'none';
  }

  updateVideoPreview() {
    if (this.segmentModeToggle.value === 'segments') {
      this.previewVideoElem.nativeElement.pause();
    } else if (
      this.segmentModeToggle.value === 'preview' &&
      this.previewVideoElem.nativeElement.currentTime > 0
    ) {
      this.previewVideoElem.nativeElement.play();
    }
  }

  splitSegment(segmentMarkers: SegmentMarker[]) {
    this.loading = true;
    this.apiCallsService.splitSegment(this.folder, segmentMarkers).subscribe({
      next: result => {
        this.getAvSegments();
      },
      error: err => this.failHandler(err),
    });
  }
}
