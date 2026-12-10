import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  OnboardingModalComponent,
  OnboardingNavTarget,
} from '../../shared/onboarding-modal/onboarding-modal.component';

export type CiNavSection =
  | 'dashboard'
  | 'new-analysis'
  | 'my-analyses'
  | 'knowledge'
  | 'admin-geokeys';

interface NavItemConfig {
  id: CiNavSection;
  label: string;
  available: boolean;
  plannedBadge?: string;
  adminOnly?: boolean;
}

@Component({
  selector: 'ci-app-shell',
  standalone: true,
  imports: [CommonModule, OnboardingModalComponent],
  template: `
    <div data-wpp-host-root="true" class="ci-shell-root" [class.ci-shell-bypass]="bypassShell">
      @if (!bypassShell) {
        <div aria-hidden="true" class="ambient-gradient-top-right"></div>
        <div aria-hidden="true" class="ambient-gradient-bottom-left"></div>
        <!-- Top Bar Sticky (h-16, fondo blanco) -->
        <header class="ci-topbar" role="banner">
          <div class="ci-topbar-inner">
            <div class="ci-topbar-left">
              <button
                type="button"
                class="ci-mobile-menu-btn"
                (click)="mobileNavOpen = !mobileNavOpen"
                aria-label="Abrir menú de navegación">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>
                </svg>
              </button>

              <img
                src="assets/logos/WPPMediaSolution_Logo.svg"
                alt="WPP Media Solutions"
                class="ci-topbar-wpp-logo" />

              <span class="ci-topbar-divider" aria-hidden="true"></span>

              <span class="ci-topbar-ci-pill">
                <img
                  src="assets/logos/CreativeIntelligence_Logo.svg"
                  alt="Creative Intelligence"
                  class="ci-topbar-ci-logo" />
              </span>

              <span class="ci-topbar-product">Advanced TV</span>

              <span class="ci-topbar-env-badge" title="Entorno activo: YouTube">
                <svg class="ci-yt-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
                  <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                <span class="ci-topbar-env-label">YouTube</span>
              </span>
            </div>

            <div class="ci-topbar-right">
              <button
                type="button"
                class="ci-btn-pill ci-btn-ghost ci-guide-btn"
                (click)="onboardingOpen = true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>
                </svg>
                <span>Guía</span>
              </button>
            </div>
          </div>
        </header>
      }

      <!-- Body: Sidebar (w-64) + Single Projected Content Slot -->
      <div class="ci-shell-body" [class.ci-shell-body-bypass]="bypassShell">
        @if (!bypassShell) {
          @if (mobileNavOpen) {
            <div class="ci-mobile-scrim" (click)="mobileNavOpen = false"></div>
          }

          <aside class="ci-sidebar" [class.mobile-open]="mobileNavOpen" aria-label="Navegación principal">
            <nav class="ci-sidebar-nav">
              <div class="ci-sidebar-group-label">Plataforma</div>
              @for (item of mainNavItems; track item.id) {
                <button
                  type="button"
                  class="ci-nav-item"
                  [class.active]="activeSection === item.id"
                  [class.prepared]="!item.available"
                  [disabled]="!item.available"
                  (click)="onSelectSection(item)">
                  <span class="ci-nav-icon" [class.active]="activeSection === item.id" aria-hidden="true">
                    @switch (item.id) {
                      @case ('dashboard') {
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                      }
                      @case ('new-analysis') {
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                      }
                      @case ('my-analyses') {
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>
                      }
                      @case ('knowledge') {
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                      }
                    }
                  </span>
                  <span class="ci-nav-label">{{ item.label }}</span>
                  @if (item.plannedBadge) {
                    <span class="ci-nav-badge">{{ item.plannedBadge }}</span>
                  }
                </button>
              }

              <div class="ci-sidebar-divider"></div>
              <div class="ci-sidebar-group-label">Administración</div>
              @for (item of adminNavItems; track item.id) {
                <button
                  type="button"
                  class="ci-nav-item"
                  [class.active]="activeSection === item.id"
                  [class.prepared]="!item.available"
                  [disabled]="!item.available"
                  (click)="onSelectSection(item)">
                  <span class="ci-nav-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  </span>
                  <span class="ci-nav-label">{{ item.label }}</span>
                  @if (item.plannedBadge) {
                    <span class="ci-nav-badge">{{ item.plannedBadge }}</span>
                  }
                </button>
              }
            </nav>

            <div class="ci-sidebar-footer">
              <div class="ci-env-card">
                <span class="ci-micro-label">Entorno activo</span>
                <div class="ci-env-card-row">
                  <svg class="ci-yt-icon-sm" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
                    <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                  <span class="ci-env-card-name">YouTube · Advanced TV</span>
                </div>
              </div>
            </div>
          </aside>
        }

        <div class="ci-shell-main" [class.ci-shell-main-bypass]="bypassShell" role="region" aria-label="Área de trabajo">
          <ng-content></ng-content>
        </div>
      </div>

      @if (!bypassShell) {
        <ci-onboarding-modal
          [open]="onboardingOpen"
          (closed)="closeOnboarding()"
          (navigateSection)="onOnboardingNavigate($event)">
        </ci-onboarding-modal>
      }
    </div>
  `,
  styles: [`
    .ci-shell-root {
      min-height: 100vh;
      background: var(--ci-surface-canvas, #F7F8FC);
      display: flex;
      flex-direction: column;
      font-family: var(--wpp-font-family);
      position: relative;
      overflow-x: clip;
    }

    /* Top Bar Sticky (h-15 / 60px, estilo ligero Media Solutions HUB) */
    .ci-topbar {
      position: sticky;
      top: 0;
      z-index: 900;
      height: 60px;
      background: rgba(255, 255, 255, 0.86);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(221, 227, 239, 0.85);
      box-shadow: none;
    }

    .ci-topbar-inner {
      max-width: 1920px;
      height: 100%;
      margin: 0 auto;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .ci-topbar-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .ci-mobile-menu-btn {
      display: none;
      width: 34px;
      height: 34px;
      border-radius: 9999px;
      border: 1px solid #DDE3EF;
      background: rgba(255, 255, 255, 0.9);
      color: #071A52;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .ci-topbar-wpp-logo {
      height: 19px;
      width: auto;
      display: block;
    }

    .ci-topbar-divider {
      width: 1px;
      height: 20px;
      background: #DDE3EF;
      flex-shrink: 0;
    }

    .ci-topbar-ci-pill {
      display: inline-flex;
      align-items: center;
      padding: 5px 12px;
      border-radius: 9999px;
      background: #AEF366;
      color: #071A52;
      flex-shrink: 0;
    }

    .ci-topbar-ci-logo {
      height: 13.5px;
      width: auto;
      display: block;
    }

    .ci-topbar-product {
      font-size: 14px;
      font-weight: 500;
      color: #071A52;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .ci-topbar-env-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 9999px;
      background: rgba(244, 245, 247, 0.85);
      border: 1px solid #E2E8F0;
      flex-shrink: 0;
    }

    .ci-yt-icon {
      width: 15px;
      height: 15px;
      display: block;
    }

    .ci-yt-icon-sm {
      width: 15px;
      height: 15px;
      display: block;
      flex-shrink: 0;
    }

    .ci-topbar-env-label {
      font-size: 12px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-topbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .ci-guide-btn {
      height: 34px;
      padding: 0 14px;
      font-size: 13px;
      font-weight: 500;
      color: #071A52;
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid #DDE3EF;
    }

    .ci-guide-btn:hover {
      background: #EEF0FF;
      border-color: #D5DBFF;
      color: #5465FF;
    }

    /* Body Layout */
    .ci-shell-body {
      max-width: 1920px;
      width: 100%;
      margin: 0 auto;
      flex: 1;
      display: flex;
      align-items: flex-start;
      gap: 24px;
      padding-right: 24px;
      box-sizing: border-box;
      position: relative;
      z-index: auto;
    }

    /* Sidebar Flotante (superficie blanca translúcida independiente sobre el fondo ambiental HUB) */
    .ci-sidebar {
      width: 244px;
      flex-shrink: 0;
      background: rgba(255, 255, 255, 0.78);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid #DDE3EF;
      border-radius: 20px;
      box-shadow: none;
      margin: 24px 0 24px 20px;
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
      position: sticky;
      top: 84px;
      height: auto;
      max-height: calc(100vh - 108px);
      overflow-y: auto;
      box-sizing: border-box;
    }

    .ci-sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ci-sidebar-group-label {
      font-size: 11px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748B;
      padding: 8px 12px 6px;
    }

    .ci-sidebar-divider {
      height: 1px;
      background: rgba(221, 227, 239, 0.85);
      margin: 10px 10px;
    }

    .ci-shell-root.ci-shell-bypass {
      background: transparent;
    }

    .ci-shell-body.ci-shell-body-bypass {
      max-width: none;
    }

    .ci-nav-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      border-radius: 9999px;
      border: 1px solid transparent;
      background: transparent;
      color: #334155;
      font-family: var(--wpp-font-family);
      font-size: 13.5px;
      font-weight: 400;
      text-align: left;
      cursor: pointer;
      transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
    }

    .ci-nav-item:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.72);
      color: #071A52;
    }

    .ci-nav-item.active {
      background: #EEF0FF;
      color: #5465FF;
      font-weight: 500;
    }

    .ci-nav-item.prepared {
      opacity: 0.58;
      cursor: default;
    }

    .ci-nav-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      color: #071A52;
      flex-shrink: 0;
    }

    .ci-nav-item.active .ci-nav-icon {
      color: #5465FF;
    }

    .ci-nav-label {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ci-nav-badge {
      font-size: 10.5px;
      font-weight: 500;
      padding: 2px 8px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.75);
      border: 1px solid #E2E8F0;
      color: #64748B;
      flex-shrink: 0;
    }

    .ci-sidebar-footer {
      padding-top: 12px;
    }

    .ci-env-card {
      background: rgba(255, 255, 255, 0.62);
      border: 1px solid rgba(221, 227, 239, 0.85);
      border-radius: 16px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .ci-env-card-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ci-env-card-name {
      font-size: 13px;
      font-weight: 500;
      color: #071A52;
    }

    .ci-shell-main {
      flex: 1;
      min-width: 0;
      position: relative;
    }

    .ci-mobile-scrim {
      display: none;
    }

    @media (max-width: 1023px) {
      .ci-shell-body {
        gap: 0;
        padding: 0 16px;
      }

      .ci-shell-body.ci-shell-body-bypass {
        padding: 0;
      }

      .ci-mobile-menu-btn {
        display: inline-flex;
      }

      .ci-topbar-wpp-logo,
      .ci-topbar-divider {
        display: none;
      }

      .ci-topbar-inner {
        padding: 0 14px;
      }

      .ci-sidebar {
        position: fixed;
        top: 60px;
        left: 0;
        bottom: 0;
        width: 256px;
        margin: 0;
        border: none;
        border-radius: 0;
        height: calc(100vh - 60px);
        max-height: none;
        background: #FFFFFF;
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        border-right: 1px solid var(--ci-border-subtle, #DDE3EF);
        padding: 20px 14px;
        z-index: 950;
        transform: translateX(-100%);
        visibility: hidden;
        transition: transform 200ms ease, visibility 200ms ease;
        box-shadow: none;
      }

      .ci-sidebar.mobile-open {
        transform: translateX(0);
        visibility: visible;
        box-shadow: 0 12px 32px rgba(0, 0, 80, 0.16);
      }

      .ci-mobile-scrim {
        display: block;
        position: fixed;
        inset: 60px 0 0 0;
        z-index: 940;
        background: rgba(0, 0, 80, 0.28);
      }
    }

    @media (max-width: 639px) {
      .ci-shell-body {
        padding: 0 12px;
      }

      .ci-shell-body.ci-shell-body-bypass {
        padding: 0;
      }

      .ci-topbar-inner {
        padding: 0 10px;
        gap: 8px;
      }

      .ci-topbar-left {
        gap: 6px;
      }

      .ci-topbar-ci-pill {
        padding: 4px 8px;
      }

      .ci-topbar-ci-logo {
        height: 11px;
      }

      .ci-topbar-product {
        font-size: 12px;
      }

      .ci-topbar-env-badge {
        padding: 4px 6px;
      }

      .ci-topbar-env-label {
        display: none;
      }

      .ci-guide-btn {
        padding: 6px 10px;
        font-size: 12px;
        gap: 5px;
      }
    }
  `],
})
export class AppShellComponent implements OnInit {
  private readonly onboardingStorageKey = 'ci-adtv-onboarding-completed';

  @Input() bypassShell = false;
  @Input() activeSection: CiNavSection = 'new-analysis';
  @Output() sectionChange = new EventEmitter<CiNavSection>();

  mobileNavOpen = false;
  onboardingOpen = false;

  ngOnInit(): void {
    if (this.bypassShell || typeof window === 'undefined') return;
    try {
      const completed = window.localStorage.getItem(this.onboardingStorageKey);
      if (!completed) {
        this.onboardingOpen = true;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  readonly mainNavItems: NavItemConfig[] = [
    { id: 'dashboard', label: 'Inicio', available: true },
    { id: 'new-analysis', label: 'Nuevo análisis', available: true },
    { id: 'my-analyses', label: 'Mis análisis', available: true },
    { id: 'knowledge', label: 'Knowledge', available: true },
  ];

  openOnboarding(): void {
    this.onboardingOpen = true;
  }

  closeOnboarding(): void {
    this.onboardingOpen = false;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(this.onboardingStorageKey, 'true');
      } catch {
        // Ignore storage write errors
      }
    }
  }

  onOnboardingNavigate(target: OnboardingNavTarget): void {
    this.activeSection = target;
    this.mobileNavOpen = false;
    this.sectionChange.emit(target);
  }

  readonly adminNavItems: NavItemConfig[] = [
    { id: 'admin-geokeys', label: 'Añadir nuevo país Geo', available: true, plannedBadge: 'Admin', adminOnly: true },
  ];

  onSelectSection(item: NavItemConfig): void {
    if (!item.available) return;
    if (item.id === 'admin-geokeys') {
      this.mobileNavOpen = false;
      this.sectionChange.emit(item.id);
      return;
    }
    this.activeSection = item.id;
    this.mobileNavOpen = false;
    this.sectionChange.emit(item.id);
  }
}
