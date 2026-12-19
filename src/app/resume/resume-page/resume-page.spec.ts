/**
 * Exercises the composed résumé, section accessibility, navigation orchestration, theme,
 * download controls, image-zoom-preview bindings, and viewport-tracking lifecycle.
 */
import { ScrollDispatcher, ViewportRuler } from '@angular/cdk/scrolling';
import {
  APP_BOOTSTRAP_LISTENER,
  ApplicationRef,
  ErrorHandler,
  Injector,
  signal,
  type ProviderToken,
  type WritableSignal,
} from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { By } from '@angular/platform-browser';
import {
  provideRouter,
  Router,
  RouterLink,
  withInMemoryScrolling,
  withRouterConfig,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { routes } from '../../app.routes';
import { RESUME_THEME_STORAGE_KEY } from '../../helper/injection-token/prefix/resume/resume-theme-storage-key.variable.ts';
import { ResumeDataService } from '../../helper/core/resume-data.service.ts';
import { ThemeService } from '../../helper/core/theme.service.ts';
import { RESUME_DATA_API_BASE_URL } from '../../helper/injection-token/prefix/resume/resume-data-api-base-url.variable.ts';
import type { ApiResponse } from '../../helper/interface/api-response/api-response.interface.ts';
import { IMAGE_ASSET_ORIGIN as IMAGE_ASSET_ORIGIN_TOKEN } from '../../helper/injection-token/prefix/image-asset/image-asset-origin.variable.ts';
import { resolveTechnologyIcon as resolveTechnologyIconToken } from '../../helper/injection-token/resolve-technology-icon.function.ts';
import { LogoContrastService } from '../../helper/core/logo-contrast.service.ts';
import { TechnologyIconComponent } from '../experience-timeline/technology-icon/technology-icon.ts';
import type { TechnologyIconMetadata } from '../../helper/interface/brand-logo/technology-icon-meta-data/technology-icon-meta-data.interface.ts';
import type { ResumeProfile } from '../../helper/interface/resume-profile/resume-profile.interface.ts';
import { ImageZoomDirective } from '../../helper/directive/image-zome/image-zoom.directive.ts';
import { ResumeNavigation } from '../resume-navigation/resume-navigation';
import type { ResumeNavigationStrategy } from '../resume-navigation/strategy/interface/resume-navigation-strategy.interface.ts';
import { DESKTOP_NAVIGATION_STRATEGY } from '../resume-navigation/strategy/injection-token/resume-navigation-desktop.strategy.ts';
import { MOBILE_NAVIGATION_STRATEGY } from '../resume-navigation/strategy/injection-token/resume-navigation-mobile.strategy.ts';
import type { ResumeSectionId } from '../../helper/type/resume-section-id.type.ts';
import ResumePage from './resume-page';
import type { LogoPresentation } from '../../helper/interface/logo-presentation/logo-presentation.interface.ts';
import type { BrandLogo } from '../../helper/interface/brand-logo/brand-logo.interface.ts';
import { ResumePdfConfirmDialog } from './dialog/resume-pdf-confirm-dialog/resume-pdf-confirm-dialog.ts';
import { ResumePdfService } from './service/resume-pdf/resume-pdf.service.ts';
import { resumeProfileFixture } from '../../../../test/fixtures/resume-profile.ts';
import {
  createResumeDataServiceStub,
  provideResumeDataServiceStub,
  type ResumeDataServiceStub,
} from '../../../../test/fixtures/resume-data-service-stub.ts';
import { COLD_START_TEST_TIMEOUT_MS } from '../../../../test/timeouts.ts';
import { provideResumeNavigationStrategyStub } from '../resume-navigation/strategy/provider/provider.ts';

let selectedStrategy: WritableSignal<ProviderToken<ResumeNavigationStrategy>>;

const FIXTURE_ASSET_ORIGIN = 'https://assets.example.com';
const TECHNOLOGY_ICON_FALLBACK_LABELS = ['Example API', 'Example Utility'] as const;

const OPTIMIZED_ICON_SOURCE = 'data:image/png;base64,b3B0aW1pemVk';
const OPTIMIZED_ICON_BACKGROUND = '#0d1b2d';
const LIVE_SKILL_ASSETS = [
  { url: 'spring.svg' },
  { url: 'RDBMS.svg' },
  { url: 'apache-kafka.svg' },
  { url: 'redis.svg' },
  { url: 'angular.svg' },
  { url: 'react.svg' },
  { url: 'go.svg' },
] as const;

function deferred<T = void>(): {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
} {
  let resolve: (value: T) => void = () => {
    // Overwritten by Promise executor
  };
  const promise = new Promise<T>((resolver) => {
    resolve = resolver;
  });
  return { promise, resolve };
}

/** Deterministic presentation fixture that keeps composed page tests independent of OpenCV. */
function optimizedPresentation(icon: BrandLogo): LogoPresentation {
  return {
    logo: {
      ...icon,
      src: OPTIMIZED_ICON_SOURCE,
      surface: 'dark',
    },
    backgroundColor: OPTIMIZED_ICON_BACKGROUND,
  };
}

/** Preserves source artwork for online links while keeping technology icons optimized. */
function fixturePresentation(icon: BrandLogo): LogoPresentation {
  if (resumeProfileFixture.links.some((link) => link.logo?.src === icon.src)) {
    return { logo: icon, backgroundColor: OPTIMIZED_ICON_BACKGROUND };
  }

  return optimizedPresentation(icon);
}

/** Starts the real Router scroller for a harness fixture that is not bootstrapped by Angular. */
function initializeRouterScrolling(harness: RouterTestingHarness): void {
  const applicationRef = TestBed.inject(ApplicationRef);
  applicationRef.components.unshift(harness.fixture.componentRef);
  applicationRef.componentTypes.unshift(harness.fixture.componentRef.componentType);

  try {
    for (const listener of TestBed.inject(APP_BOOTSTRAP_LISTENER)) {
      listener(harness.fixture.componentRef);
    }
  } finally {
    applicationRef.components.shift();
    applicationRef.componentTypes.shift();
  }
}

/** Renders all manually controlled boundaries before assertions that exercise complete content. */
async function renderDeferredSections(fixture: ComponentFixture<ResumePage>): Promise<void> {
  fixture.detectChanges();
  const deferBlocks = await fixture.getDeferBlocks();

  expect(deferBlocks).toHaveLength(2);
  for (const deferBlock of deferBlocks) {
    await deferBlock.render(DeferBlockState.Complete);
  }
  fixture.detectChanges();
}

/** Supplies viewport-relative section bounds while retaining the element for replacement checks. */
function setSectionRect(
  root: ParentNode,
  sectionId: ResumeSectionId,
  top: number,
  bottom: number,
): HTMLElement {
  const element = root.querySelector<HTMLElement>(`#${sectionId}`);
  expect(element).not.toBeNull();
  if (!element) {
    throw new Error(`Section element #${sectionId} not found`);
  }
  Object.defineProperty(element, 'getBoundingClientRect', {
    configurable: true,
    value: vi.fn(() => ({ top, bottom }) as DOMRect),
  });
  return element;
}

/** Opens the responsive menu so page-level active state can be asserted in its rendered links. */
async function openMobileMenu(fixture: ComponentFixture<ResumePage>): Promise<HTMLElement> {
  selectedStrategy.set(MOBILE_NAVIGATION_STRATEGY);
  fixture.detectChanges();

  const trigger = fixture.debugElement
    .query(By.directive(MatMenuTrigger))
    .injector.get(MatMenuTrigger);
  trigger.openMenu();
  fixture.detectChanges();
  await fixture.whenStable();

  const menu = document.querySelector<HTMLElement>('[role="menu"]');
  expect(menu).not.toBeNull();
  if (!menu) {
    throw new Error('Menu element not found');
  }
  return menu;
}

describe('ResumePage', () => {
  let RESUME: ResumeProfile;
  let IMAGE_ASSET_ORIGIN: string;
  let resolveTechnologyIcon: (label: string) => TechnologyIconMetadata | undefined;

  /** Synthetic document-scroll stream returned by the CDK dispatcher fixture. */
  let scrollEvents: Subject<void>;

  /** Synthetic viewport-resize stream returned by the CDK ruler fixture. */
  let viewportChangeEvents: Subject<Event>;

  /** Spies recording the requested CDK stream throttles. */
  let scrolled: ReturnType<typeof vi.fn<ScrollDispatcher['scrolled']>>;
  let viewportChanged: ReturnType<typeof vi.fn<ViewportRuler['change']>>;

  /** Deterministic page-coordinate viewport geometry consumed on every tracking event. */
  let getViewportRect: ReturnType<typeof vi.fn<ViewportRuler['getViewportRect']>>;

  /** Deterministic optimizer fixture used by every composed technology-icon presenter. */
  let optimize: ReturnType<typeof vi.fn<LogoContrastService['optimize']>>;

  /** PDF download fixture used to isolate page orchestration from the lazy runtime. */
  let download: ReturnType<typeof vi.fn<ResumePdfService['download']>>;
  let isAvailable: WritableSignal<boolean | null>;

  /** Angular error-handler fixture that records rejected download attempts. */
  let handleError: ReturnType<typeof vi.fn<ErrorHandler['handleError']>>;

  /** ResumeDataService mock signals and reload spy. */
  let resumeDataStub: ResumeDataServiceStub;
  let mockResumeProfile: ResumeDataServiceStub['profile'];
  let mockIsLoading: ResumeDataServiceStub['isLoading'];
  let mockHasError: ResumeDataServiceStub['hasError'];
  let reloadAllSpy: ResumeDataServiceStub['reloadAll'];

  beforeEach(async () => {
    scrollEvents = new Subject<void>();
    viewportChangeEvents = new Subject<Event>();
    selectedStrategy = signal<ProviderToken<ResumeNavigationStrategy>>(DESKTOP_NAVIGATION_STRATEGY);

    /** Stable light-system preference fixture required by the page's theme service. */
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn(() => ({
        matches: false,
        media: '(prefers-color-scheme: dark)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      })),
    });

    localStorage.clear();
    document.documentElement.classList.remove(
      'resume-theme-light',
      'resume-theme-dark',
      'resume-theme-transitioning',
    );

    optimize = vi.fn<LogoContrastService['optimize']>((icon) =>
      Promise.resolve(fixturePresentation(icon)),
    );
    download = vi.fn<ResumePdfService['download']>(() => Promise.resolve());
    isAvailable = signal<boolean | null>(true);
    handleError = vi.fn<ErrorHandler['handleError']>();

    resumeDataStub = createResumeDataServiceStub();
    mockResumeProfile = resumeDataStub.profile;
    mockIsLoading = resumeDataStub.isLoading;
    mockHasError = resumeDataStub.hasError;
    reloadAllSpy = resumeDataStub.reloadAll;

    await TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      imports: [ResumePage],
      providers: [
        provideRouter(
          routes,
          withInMemoryScrolling({
            anchorScrolling: 'enabled',
            scrollPositionRestoration: 'enabled',
          }),
          withRouterConfig({ onSameUrlNavigation: 'reload' }),
        ),
        ThemeService,
        {
          provide: MAT_DIALOG_DEFAULT_OPTIONS,
          useFactory: () => {
            const config = new MatDialogConfig();
            config.panelClass = 'resume-dialog-default-panel';
            return config;
          },
        },
        { provide: LogoContrastService, useValue: { optimize } },
        { provide: ResumePdfService, useValue: { download, isAvailable } },
        { provide: ErrorHandler, useValue: { handleError } },
      ],
    })
      .overrideComponent(ResumePage, {
        set: {
          providers: [
            provideResumeDataServiceStub(resumeDataStub),
            provideResumeNavigationStrategyStub(selectedStrategy),
          ],
        },
      })
      .compileComponents();

    RESUME = resumeProfileFixture;
    mockResumeProfile.set(RESUME);
    IMAGE_ASSET_ORIGIN = TestBed.inject(IMAGE_ASSET_ORIGIN_TOKEN);
    resolveTechnologyIcon = TestBed.inject(resolveTechnologyIconToken);

    scrolled = vi.spyOn(TestBed.inject(ScrollDispatcher), 'scrolled').mockReturnValue(scrollEvents);
    viewportChanged = vi
      .spyOn(TestBed.inject(ViewportRuler), 'change')
      .mockReturnValue(viewportChangeEvents);
    getViewportRect = vi.spyOn(TestBed.inject(ViewportRuler), 'getViewportRect').mockReturnValue({
      top: 1000,
      bottom: 2000,
      left: 0,
      right: 1200,
      width: 1200,
      height: 1000,
    });
  });

  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    localStorage.clear();
    history.replaceState(null, '', location.pathname);
    document.documentElement.classList.remove(
      'resume-theme-light',
      'resume-theme-dark',
      'resume-theme-transitioning',
    );
  });

  it('resolves ResumeDataService from the page injector, not the root injector', () => {
    const fixture = TestBed.createComponent(ResumePage);

    expect(TestBed.inject(Injector).get(ResumeDataService, null)).toBeNull();
    expect(fixture.debugElement.injector.get(ResumeDataService)).toBe(resumeDataStub);
  });

  it(
    'keeps the shell and combined hero carousel eager while exposing two placeholder roots',
    async () => {
      const fixture = TestBed.createComponent(ResumePage);
      fixture.detectChanges();
      const deferBlocks = await fixture.getDeferBlocks();
      const element = fixture.nativeElement as HTMLElement;
      const placeholderRoots = Array.from(
        element.querySelectorAll<HTMLElement>('[data-resume-defer-placeholder]'),
      );
      const anchors = Array.from(element.querySelectorAll<HTMLElement>('[data-resume-section]'));
      const groupedPlaceholder = element.querySelector<HTMLElement>(
        '.resume-defer-placeholder--education',
      );

      expect(deferBlocks).toHaveLength(2);
      expect(element.querySelector('ohm-resume-navigation')).not.toBeNull();
      expect(element.querySelector('ohm-hero-section')).not.toBeNull();
      expect(element.querySelector('main#main-content')).not.toBeNull();
      expect(element.querySelector('footer')).not.toBeNull();
      expect(element.querySelector('app-summary-section')).toBeNull();
      expect(element.querySelector('ohm-experience-timeline')).toBeNull();
      expect(element.querySelector('ohm-education-section')).toBeNull();
      expect(element.querySelector('ohm-profile-sidebar')).toBeNull();
      expect(placeholderRoots).toHaveLength(2);
      expect(placeholderRoots.map((root) => root.getAttribute('role'))).toEqual([
        'status',
        'status',
      ]);
      expect(placeholderRoots.every((root) => root.getAttribute('aria-busy') === 'true')).toBe(
        true,
      );
      expect(anchors.map(({ id }) => id)).toEqual(['about', 'experience', 'education']);
      expect(anchors.every((anchor) => anchor.getAttribute('tabindex') === '-1')).toBe(true);
      expect(anchors.every((anchor) => anchor.hasAttribute('aria-labelledby'))).toBe(true);
      expect(
        anchors
          .filter(({ id }) => id !== 'about')
          .every((anchor) => anchor.querySelector('mat-progress-spinner') !== null),
      ).toBe(true);
      const spinners = fixture.debugElement
        .queryAll(By.directive(MatProgressSpinner))
        .filter((spinnerDebug) => {
          const section = (spinnerDebug.nativeElement as HTMLElement).closest<HTMLElement>(
            '[data-resume-section]',
          );
          return section !== null && section.id !== 'about';
        });
      expect(spinners).toHaveLength(2);
      for (const spinnerDebug of spinners) {
        const spinner = spinnerDebug.componentInstance as MatProgressSpinner;
        const spinnerEl = spinnerDebug.nativeElement as HTMLElement;
        expect(spinner.mode).toBe('indeterminate');
        expect(spinner.diameter).toBe(20);
        expect(spinner.strokeWidth).toBe(3);
        expect(spinnerEl.getAttribute('aria-hidden')).toBe('true');
        expect(spinnerEl.classList.contains('resume-defer-spinner')).toBe(true);
      }
      expect(groupedPlaceholder?.getAttribute('aria-label')).toBe('Loading education section');
      expect(groupedPlaceholder?.querySelectorAll(':scope > section')).toHaveLength(1);
      expect(element.querySelector('#skills')).toBeNull();
    },
    COLD_START_TEST_TIMEOUT_MS,
  );

  it('renders every deferred boundary once when complete', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const hosts = Array.from(
      element.querySelectorAll<HTMLElement>('ohm-experience-timeline, ohm-education-section'),
    );

    expect(hosts.map(({ tagName }) => tagName.toLowerCase())).toEqual([
      'ohm-experience-timeline',
      'ohm-education-section',
    ]);
    expect(element.querySelector('app-summary-section')).toBeNull();
    expect(element.querySelector('#about')).not.toBeNull();
    expect(element.querySelectorAll('[data-resume-defer-placeholder]')).toHaveLength(0);
    expect(element.querySelectorAll('[data-resume-section]')).toHaveLength(3);
    expect(element.querySelector('#skills')).toBeNull();
    expect(element.querySelector('ohm-profile-sidebar')).toBeNull();
    expect(element.querySelectorAll('.resume-defer-spinner')).toHaveLength(0);
  });

  it('preserves the remaining fragment targets in deferred error states', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const deferBlocks = await fixture.getDeferBlocks();

    for (const deferBlock of deferBlocks) {
      await deferBlock.render(DeferBlockState.Error);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const errorRoots = Array.from(
      element.querySelectorAll<HTMLElement>('[data-resume-defer-error]'),
    );
    const anchors = Array.from(element.querySelectorAll<HTMLElement>('[data-resume-section]'));

    expect(errorRoots).toHaveLength(2);
    expect(errorRoots.map((root) => root.getAttribute('role'))).toEqual(['alert', 'alert']);
    expect(anchors.map(({ id }) => id)).toEqual(['about', 'experience', 'education']);
    expect(anchors.every((anchor) => anchor.getAttribute('tabindex') === '-1')).toBe(true);
    expect(
      anchors
        .filter(({ id }) => id !== 'about')
        .every((anchor) => anchor.textContent.includes('unavailable')),
    ).toBe(true);
    expect(element.querySelector('ohm-hero-section #about')).not.toBeNull();
    expect(
      element.querySelector('.resume-defer-error--education')?.getAttribute('aria-label'),
    ).toBe('Education section is unavailable');
    expect(
      element.querySelector('.resume-defer-error--education')?.querySelectorAll(':scope > section'),
    ).toHaveLength(1);
    expect(element.querySelector('app-summary-section')).toBeNull();
    expect(element.querySelector('ohm-experience-timeline')).toBeNull();
    expect(element.querySelector('ohm-education-section')).toBeNull();
    expect(element.querySelector('ohm-profile-sidebar')).toBeNull();
    expect(element.querySelector('#skills')).toBeNull();
    expect(
      element.querySelectorAll('[data-resume-defer-error] .resume-defer-spinner'),
    ).toHaveLength(0);
  });

  it('applies entrance transitions and enforces reduced-motion and print overrides on deferred elements', () => {
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();

    const resumePageStyles = Array.from(document.head.querySelectorAll<HTMLStyleElement>('style'))
      .map((style) => style.textContent)
      .find(
        (styles) => styles.includes('resume-defer-enter') && styles.includes('resume-defer-target'),
      );

    expect(resumePageStyles).toBeDefined();
    expect(resumePageStyles).toMatch(/@keyframes\s+.*resume-defer-enter/);
    expect(resumePageStyles).toMatch(/\.resume-defer-target/);

    // Verify prefers-reduced-motion overrides disable transitions
    expect(resumePageStyles).toMatch(
      /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)[^{]*\{[\s\S]*?animation:\s*none\s*!important/,
    );

    // Verify print overrides disable animations and enforce instant opacity and transform
    expect(resumePageStyles).toMatch(
      /@media\s*print[^{]*\{[\s\S]*?animation:\s*none\s*!important[\s\S]*?opacity:\s*1\s*!important[\s\S]*?transform:\s*none\s*!important/,
    );
  });

  it('renders the remaining résumé sections and keeps public links safe', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    const element = fixture.nativeElement as HTMLElement;

    const sectionIds = Array.from(
      element.querySelectorAll<HTMLElement>('[data-resume-section]'),
    ).map((section) => section.id);
    const externalLinks = Array.from(
      element.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]'),
    );
    const heroExperienceAction =
      element.querySelector<HTMLAnchorElement>('a.hero-secondary-action');
    const routerManagedLinks = Array.from(
      element.querySelectorAll<HTMLAnchorElement>('a[href^="/#"]'),
    ).filter((link) => !link.closest('.hero-slide--clone'));
    const realRouterLinks = fixture.debugElement
      .queryAll(By.directive(RouterLink))
      .filter(({ nativeElement }) => !(nativeElement as HTMLElement).closest('.hero-slide--clone'));
    const experienceSection = element.querySelector<HTMLElement>('#experience');

    const educationSection = element.querySelector<HTMLElement>('#education');
    const projectLink = educationSection?.querySelector<HTMLAnchorElement>(
      `a[href="${RESUME.education.seniorProject.url}"]`,
    );
    const educationText = educationSection?.textContent.replace(/\s+/g, ' ').trim();
    const gpaxValue = Array.from(educationSection?.querySelectorAll('dt') ?? [])
      .find((term) => term.textContent.trim() === 'GPAX')
      ?.nextElementSibling?.textContent.trim();

    expect(sectionIds).toEqual(['about', 'experience', 'education']);
    expect(heroExperienceAction).not.toBeNull();
    expect(heroExperienceAction?.getAttribute('href')).toBe('/#experience');
    expect(experienceSection).not.toBeNull();
    expect(routerManagedLinks).toHaveLength(6);
    expect(realRouterLinks).toHaveLength(6);
    expect(element.querySelector('nav a[href="/#profile"]')).toBeNull();
    for (const link of routerManagedLinks) {
      const href = link.getAttribute('href') ?? '';
      const targetId = href.slice(2);
      expect(targetId).toBeTruthy();
      expect(element.querySelector(`[id="${targetId}"]`)).not.toBeNull();
    }
    expect(element.querySelector('a.skip-link')?.getAttribute('href')).toBe('/#main-content');
    expect(element.querySelector('main#main-content')?.getAttribute('tabindex')).toBe('-1');
    expect(element.querySelector('h1')?.textContent).toContain(RESUME.name);
    expect(element.querySelectorAll('.experience-card')).toHaveLength(RESUME.experience.length);
    expect(educationSection?.getAttribute('aria-labelledby')).toBe('education-title');
    expect(educationSection?.querySelector('#education-title')?.textContent.trim()).toBe(
      'Education',
    );
    expect(educationText).toContain(RESUME.education.degree);
    expect(educationText).toContain(RESUME.education.institution);
    expect(educationText).toContain(RESUME.education.period);
    expect(gpaxValue).toBe(RESUME.education.gpax);
    expect(educationText).toContain(`Senior project: ${RESUME.education.seniorProject.name}`);
    expect(projectLink?.textContent).toContain('View source code');
    expect(projectLink?.getAttribute('aria-label')).toBe(
      `View source code for ${RESUME.education.seniorProject.name} (opens in a new tab)`,
    );
    expect(projectLink?.getAttribute('target')).toBe('_blank');
    expect(projectLink?.getAttribute('rel')).toBe('noopener noreferrer');
    const coreSkillChips = element.querySelectorAll(
      '#about .hero-slide:not(.hero-slide--clone) .hero-skill-chip',
    );
    expect(coreSkillChips).toHaveLength(RESUME.skills.length);
    expect(
      [...coreSkillChips].map((chip) => chip.querySelector('span')?.textContent.trim()),
    ).toEqual(RESUME.skills.map(({ label }) => label));
    expect(element.querySelector('ohm-profile-sidebar')).toBeNull();
    expect(element.querySelector('#skills')).toBeNull();
    expect(element.querySelector('#profile')).toBeNull();
    expect(element.querySelector('.profile-card')).toBeNull();
    expect(element.textContent).not.toContain(RESUME.details.phoneLabel);
    expect(element.querySelector('a[href^="tel:"]')).toBeNull();
    expect(
      element.querySelector(`.hero-primary-action[href="mailto:${RESUME.details.email}"]`),
    ).not.toBeNull();
    expect(externalLinks).toHaveLength(3);
    expect(externalLinks.every((link) => link.getAttribute('rel') === 'noopener noreferrer')).toBe(
      true,
    );
  });

  it('renders profile links in navigation with logo and generic fallbacks', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const [github, personalWebsite] = RESUME.links;
    const githubLink = element.querySelector<HTMLAnchorElement>(
      `.online-links a[href="${github.url}"]`,
    );
    const personalWebsiteLink = element.querySelector<HTMLAnchorElement>(
      `.online-links a[href="${personalWebsite.url}"]`,
    );
    const githubLogo = githubLink?.querySelector<HTMLImageElement>('.online-link-artwork');

    expect(githubLink?.getAttribute('aria-label')).toBe(github.label);
    expect(github.logo).toBeDefined();
    if (github.logo) {
      expect(githubLogo?.getAttribute('src')).toBe(github.logo.src);
      expect(githubLogo?.getAttribute('width')).toBe(String(github.logo.width));
      expect(githubLogo?.getAttribute('height')).toBe(String(github.logo.height));
      expect(githubLogo?.getAttribute('alt')).toBe('');
      expect(githubLogo?.getAttribute('aria-hidden')).toBe('true');
    }

    expect(personalWebsiteLink?.getAttribute('aria-label')).toBe(personalWebsite.label);
    expect(personalWebsiteLink?.querySelector('mat-icon')?.textContent.trim()).toBe('link');
    expect(personalWebsiteLink?.querySelector('img')).toBeNull();
    expect(element.querySelector('.links-card')).toBeNull();

    [
      { element: githubLink, url: github.url },
      { element: personalWebsiteLink, url: personalWebsite.url },
    ].forEach(({ element: link, url }) => {
      expect(link?.getAttribute('href')).toBe(url);
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    });
  });

  it('wires content images for zoom and leaves navigation logos directly actionable', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const renderedImages = fixture.debugElement.queryAll(By.css('img'));
    const zoomImages = fixture.debugElement.queryAll(By.directive(ImageZoomDirective));
    const zoomableRenderedImages = renderedImages.filter(({ nativeElement }) => {
      const image = nativeElement as HTMLImageElement;
      return image.closest('.online-links') === null;
    });
    const expectedBindings: {
      readonly logo: BrandLogo;
      readonly label: string;
      readonly touch: boolean;
      readonly background?: string;
    }[] = [];

    for (const chip of element.querySelectorAll<HTMLElement>('#about .hero-skill-chip')) {
      const label = chip.querySelector('span')?.textContent.trim();
      const skill = RESUME.skills.find((item) => item.label === label);
      expect(skill).toBeDefined();
      if (!skill) {
        continue;
      }

      const presentation = optimizedPresentation(skill.icon);
      expectedBindings.push({
        logo: presentation.logo,
        label: skill.label,
        touch: true,
        background: presentation.backgroundColor,
      });
    }

    for (const job of RESUME.experience) {
      expectedBindings.push({ logo: job.companyLogo, label: job.company, touch: true });

      if ('client' in job && job.client) {
        expectedBindings.push({ logo: job.client.logo, label: job.client.name, touch: true });
      }

      for (const technology of job.technologies) {
        const logo = resolveTechnologyIcon(technology);

        if (logo) {
          const presentation = optimizedPresentation(logo);
          expectedBindings.push({
            logo: presentation.logo,
            label: technology,
            touch: true,
            background: presentation.backgroundColor,
          });
        }
      }
    }

    expectedBindings.push({
      logo: RESUME.education.institutionLogo,
      label: RESUME.education.institution,
      touch: true,
    });

    const actualBindings = zoomImages.map((image) => {
      const directive = image.injector.get(ImageZoomDirective);
      const background = directive.imageZoomBackground();

      return {
        logo: directive.ohmImageZoom(),
        label: directive.imageZoomLabel(),
        touch: directive.imageZoomTouch(),
        ...(background === undefined ? {} : { background }),
      };
    });

    expect(zoomImages.map(({ nativeElement }) => nativeElement as HTMLElement)).toEqual(
      zoomableRenderedImages.map(({ nativeElement }) => nativeElement as HTMLElement),
    );
    expect(actualBindings).toEqual(expectedBindings);
  });

  it('renders the official university logo beside the accessible institution identity', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const identity = element.querySelector<HTMLElement>('#education .institution-identity');
    const logoFrame = identity?.querySelector<HTMLElement>('.institution-logo-frame');
    const logo = logoFrame?.querySelector<HTMLImageElement>('.institution-logo');
    const printIcon = identity?.querySelector<HTMLElement>('.education-icon--print');

    expect(identity?.querySelector('.institution')?.textContent.trim()).toBe(
      RESUME.education.institution,
    );
    expect(logo?.getAttribute('src')).toBe(RESUME.education.institutionLogo.src);
    expect(logo?.getAttribute('width')).toBe(String(RESUME.education.institutionLogo.width));
    expect(logo?.getAttribute('height')).toBe(String(RESUME.education.institutionLogo.height));
    expect(logo?.getAttribute('alt')).toBe('');
    expect(logo?.getAttribute('loading')).toBe('lazy');
    expect(
      logoFrame?.classList.contains(
        `institution-logo-frame--${RESUME.education.institutionLogo.surface}`,
      ),
    ).toBe(true);
    expect(identity?.querySelectorAll('a')).toHaveLength(0);
    expect(printIcon?.getAttribute('aria-hidden')).toBe('true');
    expect(printIcon).not.toBeNull();
    if (printIcon) {
      expect(getComputedStyle(printIcon).display).toBe('none');
    }
  });

  it('renders one accessible employment type marker for every experience', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const cards = Array.from(element.querySelectorAll<HTMLElement>('.experience-card'));
    const expectedLabels = RESUME.experience.map(({ employmentTypes }) =>
      employmentTypes.join(' → '),
    );
    const markersByCard = cards.map((card) =>
      Array.from(card.querySelectorAll<HTMLElement>('.employment-type')),
    );

    expect(cards).toHaveLength(RESUME.experience.length);
    expect(markersByCard.every((markers) => markers.length === 1)).toBe(true);
    expect(markersByCard.map(([marker]) => marker.textContent.trim())).toEqual(expectedLabels);
    expect(markersByCard.map(([marker]) => marker.getAttribute('aria-label'))).toEqual(
      expectedLabels.map((label) => `Employment type: ${label}`),
    );
  });

  it('renders every experience technology with one decorative leading icon', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const cards = Array.from(element.querySelectorAll<HTMLElement>('.experience-card'));
    const zoomByImage = new Map(
      fixture.debugElement
        .queryAll(By.directive(ImageZoomDirective))
        .map((image) => [image.nativeElement, image.injector.get(ImageZoomDirective)] as const),
    );
    const heroSkillIconCount = element.querySelectorAll(
      '#about ohm-hero-intro-slide ohm-technology-icon',
    ).length;
    const expectedBrandedIcons: TechnologyIconMetadata[] = [];
    const renderedLabels: string[] = [];
    const renderedFallbackLabels: string[] = [];
    const printStyles = Array.from(document.head.querySelectorAll<HTMLStyleElement>('style'))
      .map((style) => style.textContent)
      .find(
        (styles) =>
          styles.includes('@media print') && styles.includes('.technology-icon-container'),
      );

    expect(cards).toHaveLength(RESUME.experience.length);

    cards.forEach((card, experienceIndex) => {
      const technologies = RESUME.experience[experienceIndex].technologies;
      const chips = Array.from(card.querySelectorAll<HTMLElement>('mat-chip'));

      expect(chips).toHaveLength(technologies.length);

      chips.forEach((chip, technologyIndex) => {
        const technology = technologies[technologyIndex];
        const expectedIcon = resolveTechnologyIcon(technology);
        const content = chip.querySelector<HTMLElement>('.technology-chip-content');
        const iconContainer = content?.querySelector<HTMLElement>('.technology-icon-container');
        const label = content?.querySelector<HTMLElement>('.technology-label');
        const brandIcons = content?.querySelectorAll<HTMLImageElement>('.technology-brand-icon');
        const fallbackIcons = content?.querySelectorAll<HTMLElement>('.technology-fallback-icon');

        expect(label?.textContent.trim()).toBe(technology);
        expect(content?.firstElementChild).toBe(iconContainer);
        expect(iconContainer?.getAttribute('aria-hidden')).toBe('true');
        expect((brandIcons?.length ?? 0) + (fallbackIcons?.length ?? 0)).toBe(1);

        if (label) {
          renderedLabels.push(label.textContent.trim());
        }

        if (expectedIcon) {
          const expectedPresentation = optimizedPresentation(expectedIcon);
          const brandIcon = brandIcons?.item(0);
          const iconFrame = brandIcon?.closest('.technology-icon-frame');
          const zoom = brandIcon ? zoomByImage.get(brandIcon) : undefined;

          expectedBrandedIcons.push(expectedIcon);
          expect(brandIcons).toHaveLength(1);
          expect(fallbackIcons).toHaveLength(0);
          expect(iconContainer?.tagName.toLowerCase()).toBe('ohm-technology-icon');
          expect(iconFrame).toBe(iconContainer);
          expect(expectedIcon.src).toMatch(
            new RegExp(`^${IMAGE_ASSET_ORIGIN}/assets/[a-z0-9-]+\\.(?:svg|webp)$`),
          );
          expect(brandIcon?.getAttribute('src')).toBe(expectedPresentation.logo.src);
          expect(brandIcon?.getAttribute('width')).toBe(String(expectedIcon.width));
          expect(brandIcon?.getAttribute('height')).toBe(String(expectedIcon.height));
          expect(brandIcon?.getAttribute('alt')).toBe('');
          expect(brandIcon?.getAttribute('aria-hidden')).toBe('true');
          expect(brandIcon?.getAttribute('loading')).toBe('lazy');
          expect(iconFrame?.classList.contains('technology-icon-frame--dark')).toBe(true);
          expect((iconFrame as HTMLElement | null)?.style.backgroundColor).toBe('rgb(13, 27, 45)');
          expect(zoom?.ohmImageZoom()).toEqual(expectedPresentation.logo);
          expect(zoom?.imageZoomLabel()).toBe(technology);
          expect(zoom?.imageZoomBackground()).toBe(expectedPresentation.backgroundColor);
        } else {
          const fallbackIcon = fallbackIcons?.item(0);

          expect(brandIcons).toHaveLength(0);
          expect(fallbackIcons).toHaveLength(1);
          expect(fallbackIcon?.textContent.trim()).toBe('code');
          expect(fallbackIcon?.getAttribute('aria-hidden')).toBe('true');
          renderedFallbackLabels.push(technology);
        }
      });
    });

    expect(renderedLabels).toEqual(RESUME.experience.flatMap(({ technologies }) => technologies));
    expect([...new Set(renderedFallbackLabels)]).toEqual(TECHNOLOGY_ICON_FALLBACK_LABELS);
    const experienceTechnologyIcons = fixture.debugElement
      .queryAll(By.directive(TechnologyIconComponent))
      .filter(({ nativeElement }) =>
        (nativeElement as HTMLElement).closest('ohm-experience-timeline'),
      );
    expect(experienceTechnologyIcons).toHaveLength(expectedBrandedIcons.length);
    const onlineLogos = RESUME.links.flatMap(({ logo }) => (logo ? [logo] : []));
    expect(optimize).toHaveBeenCalledTimes(
      onlineLogos.length + expectedBrandedIcons.length + heroSkillIconCount,
    );
    expect(optimize.mock.calls.map(([icon]) => icon)).toEqual(
      expect.arrayContaining([
        ...onlineLogos,
        ...expectedBrandedIcons,
        ...RESUME.skills.map(({ icon }) => icon),
      ]),
    );
    expect(printStyles).toMatch(
      /\.technology-icon-container[^{]*\{[^}]*display:\s*none\s*!important/,
    );
  });

  it('renders outsourced employer-to-client relationships and direct company identities', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const cards = Array.from(element.querySelectorAll<HTMLElement>('.experience-card'));

    expect(cards).toHaveLength(RESUME.experience.length);

    cards.forEach((card, index) => {
      const job = RESUME.experience[index];
      const client = 'client' in job ? job.client : undefined;
      const identities = Array.from(card.querySelectorAll<HTMLElement>('.company-identity'));
      const expectedIdentities = [
        {
          label: client ? 'Employer' : 'Company',
          name: job.company,
          logo: job.companyLogo,
        },
        ...(client
          ? [
              {
                label: 'Client',
                name: client.name,
                logo: client.logo,
              },
            ]
          : []),
      ];
      const printCompany = card.querySelector<HTMLElement>('.company');

      expect(identities).toHaveLength(expectedIdentities.length);

      identities.forEach((identity, identityIndex) => {
        const expected = expectedIdentities[identityIndex];
        const logo = identity.querySelector<HTMLImageElement>('.company-logo');
        const logoFrame = identity.querySelector<HTMLElement>('.company-logo-frame');

        expect(identity.querySelector('.company-label')?.textContent.trim()).toBe(expected.label);
        expect(identity.querySelector('.company-name')?.textContent.trim()).toBe(expected.name);
        expect(logo?.getAttribute('src')).toBe(expected.logo.src);
        expect(logo?.getAttribute('width')).toBe(String(expected.logo.width));
        expect(logo?.getAttribute('height')).toBe(String(expected.logo.height));
        expect(logo?.getAttribute('alt')).toBe('');
        expect(logo?.getAttribute('loading')).toBe('lazy');
        expect(logoFrame?.classList.contains(`company-logo-frame--${expected.logo.surface}`)).toBe(
          true,
        );
      });

      const arrows = card.querySelectorAll<HTMLElement>('.company-relationship-arrow');
      expect(arrows).toHaveLength(client ? 1 : 0);
      if (client) {
        expect(arrows.item(0).textContent.trim()).toBe('→');
        expect(arrows.item(0).getAttribute('aria-hidden')).toBe('true');
      }

      expect(printCompany?.textContent.trim()).toBe(job.company);
      expect(printCompany).not.toBeNull();
      if (printCompany) {
        expect(getComputedStyle(printCompany).display).toBe('none');
      }
    });

    const logos = Array.from(element.querySelectorAll<HTMLImageElement>('.company-logo'));
    const clientIdentities = Array.from(
      element.querySelectorAll<HTMLElement>('.company-identity--client'),
    );

    expect(logos).toHaveLength(
      RESUME.experience.length +
        RESUME.experience.filter(({ client }) => client !== undefined).length,
    );
    expect(logos.every((logo) => logo.getAttribute('alt') === '')).toBe(true);
    expect(
      logos.every((logo) =>
        logo.getAttribute('src')?.startsWith(`${FIXTURE_ASSET_ORIGIN}/assets/`),
      ),
    ).toBe(true);
    expect(
      clientIdentities.map((identity) =>
        identity.querySelector('.company-name')?.textContent.trim(),
      ),
    ).toEqual(RESUME.experience.flatMap(({ client }) => (client ? [client.name] : [])));
    expect(
      clientIdentities.map((identity) =>
        identity.querySelector<HTMLImageElement>('.company-logo')?.getAttribute('src'),
      ),
    ).toEqual(RESUME.experience.flatMap(({ client }) => (client ? [client.logo.src] : [])));
    expect(element.querySelectorAll('.company-identity--client .company-label')).toHaveLength(
      clientIdentities.length,
    );
    expect(element.querySelectorAll('.company-relationship-arrow')).toHaveLength(
      clientIdentities.length,
    );
    expect(element.querySelectorAll('.company-identities a')).toHaveLength(0);
  });

  it('renders the hero and summary cards', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const text = (selector: string): string =>
      element.querySelector(selector)?.textContent.replace(/\s+/g, ' ').trim() ?? '';
    const summaries = Array.from(
      element.querySelectorAll(
        '#about .hero-slide:not(.hero-slide--clone) .summary-card mat-card-content > p',
      ),
    ).map((item) => item.textContent.trim());
    const summaryTitles = Array.from(
      element.querySelectorAll('#about .hero-slide:not(.hero-slide--clone) .summary-title'),
      (item) => item.textContent.trim(),
    );
    const heroClock = text('.hero-clock');
    const heroKickers = Array.from(
      element.querySelectorAll('#about .hero-slide:not(.hero-slide--clone) .hero-kicker-copy'),
    ).map((kicker) => kicker.textContent.replace(/\s+/g, ' ').trim());

    expect(heroClock).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    expect(heroKickers).toEqual([
      `${RESUME.title} · ${RESUME.details.location}`,
      `UTC+7 · ${heroClock}`,
    ]);
    expect(text('.hero-role')).toBe(RESUME.title);
    expect(text('.hero-introduction')).toBe(
      'Building reliable APIs, data integrations, event-driven workflows, and responsive interfaces for financial and business systems.',
    );
    expect(summaries).toEqual(RESUME.summary.map(({ detail }) => detail));
    expect(summaryTitles).toEqual(RESUME.summary.map(({ title }) => title));
    expect(summaries).toHaveLength(RESUME.summary.length);
    expect(text('footer p')).toBe(`${RESUME.name} · ${RESUME.title}`);
  });

  it('requests all boundaries synchronously for native printing without opening a dialog', () => {
    const print = vi.fn();
    Object.defineProperty(window, 'print', { configurable: true, value: print });
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const component = fixture.componentInstance as unknown as {
      readonly renderAllSections: () => boolean;
    };

    window.dispatchEvent(new Event('beforeprint'));

    expect(component.renderAllSections()).toBe(true);
    expect(print).not.toHaveBeenCalled();
    expect(element.querySelectorAll('[data-resume-defer-placeholder]')).toHaveLength(2);
  });

  it('fades both theme directions and provides keyboard-named controls', () => {
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const root = document.documentElement;
    const storageKey = TestBed.inject(RESUME_THEME_STORAGE_KEY);
    const switchToDark = element.querySelector<HTMLButtonElement>(
      '[aria-label="Switch to dark theme"]',
    );

    expect(switchToDark?.textContent.trim()).toBe('dark_mode');
    switchToDark?.click();
    fixture.detectChanges();

    expect(root.classList.contains('resume-theme-dark')).toBe(true);
    expect(root.classList.contains('resume-theme-transitioning')).toBe(true);
    expect(localStorage.getItem(storageKey)).toBe('dark');

    const switchToLight = element.querySelector<HTMLButtonElement>(
      '[aria-label="Switch to light theme"]',
    );
    expect(switchToLight?.textContent.trim()).toBe('light_mode');
    switchToLight?.click();
    fixture.detectChanges();

    expect(root.classList.contains('resume-theme-light')).toBe(true);
    expect(root.classList.contains('resume-theme-dark')).toBe(false);
    expect(root.classList.contains('resume-theme-transitioning')).toBe(true);
    expect(localStorage.getItem(storageKey)).toBe('light');
    expect(
      element.querySelector<HTMLButtonElement>('[aria-label="Switch to dark theme"]')?.textContent,
    ).toContain('dark_mode');

    const downloadButton = element.querySelector<HTMLButtonElement>(
      'button[aria-label="Download résumé as PDF"]',
    );
    expect(downloadButton?.type).toBe('button');
  });

  it('shares pending state with navigation and prevents duplicate download requests', async () => {
    let progressCallback: ((progress: number | null) => void) | undefined;
    const pendingDownload = deferred();
    download.mockImplementationOnce((onProgress) => {
      progressCallback = onProgress;
      return pendingDownload.promise;
    });
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const navigation = fixture.debugElement.query(By.directive(ResumeNavigation))
      .componentInstance as ResumeNavigation;
    const downloadButton = element.querySelector<HTMLButtonElement>(
      'button.desktop-control[aria-label="Download résumé as PDF"]',
    );

    downloadButton?.click();
    fixture.detectChanges();

    expect(navigation.downloadPending()).toBe(true);
    expect(navigation.downloadProgress()).toBeNull();
    expect(downloadButton?.disabled).toBe(true);
    expect(downloadButton?.getAttribute('aria-label')).toBe('Downloading résumé PDF');

    progressCallback?.(45);
    fixture.detectChanges();
    expect(navigation.downloadProgress()).toBe(45);
    expect(downloadButton?.getAttribute('aria-label')).toBe('Downloading résumé PDF (45%)');

    navigation.downloadRequested.emit();
    expect(navigation.downloadPending()).toBe(true);
    await vi.waitFor(() => {
      expect(download).toHaveBeenCalledOnce();
    });
    expect(download).toHaveBeenCalledOnce();

    pendingDownload.resolve(undefined);
    await vi.waitFor(() => {
      expect(navigation.downloadPending()).toBe(false);
    });
    fixture.detectChanges();

    expect(navigation.downloadPending()).toBe(false);
    expect(navigation.downloadProgress()).toBeNull();
    expect(downloadButton?.disabled).toBe(false);
    expect(downloadButton?.getAttribute('aria-label')).toBe('Download résumé as PDF');
    expect(handleError).not.toHaveBeenCalled();
  });

  it('reports a rejected download, restores controls, and allows retry', async () => {
    const failure = new Error('Synthetic download failure');
    let progressCallback: ((progress: number | null) => void) | undefined;
    download
      .mockImplementationOnce((onProgress) => {
        progressCallback = onProgress;
        progressCallback?.(60);
        return Promise.reject(failure);
      })
      .mockResolvedValueOnce(undefined);
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const navigation = fixture.debugElement.query(By.directive(ResumeNavigation))
      .componentInstance as ResumeNavigation;
    const downloadButton = element.querySelector<HTMLButtonElement>(
      'button.desktop-control[aria-label="Download résumé as PDF"]',
    );

    downloadButton?.click();
    fixture.detectChanges();

    expect(downloadButton?.disabled).toBe(true);
    await vi.waitFor(() => {
      expect(handleError).toHaveBeenCalledOnce();
    });
    expect(download).toHaveBeenCalledOnce();
    expect(handleError).toHaveBeenCalledOnce();
    expect(handleError).toHaveBeenCalledWith(failure);
    expect(navigation.downloadPending()).toBe(false);
    expect(navigation.downloadProgress()).toBeNull();
    fixture.detectChanges();
    expect(downloadButton?.disabled).toBe(false);
    expect(downloadButton?.getAttribute('aria-label')).toBe('Download résumé as PDF');

    downloadButton?.click();
    fixture.detectChanges();

    expect(navigation.downloadPending()).toBe(true);
    expect(downloadButton?.disabled).toBe(true);
    await vi.waitFor(() => {
      expect(download).toHaveBeenCalledTimes(2);
    });
    await vi.waitFor(() => {
      expect(navigation.downloadPending()).toBe(false);
    });
    fixture.detectChanges();
    expect(download).toHaveBeenCalledTimes(2);
    expect(handleError).toHaveBeenCalledOnce();
    expect(downloadButton?.disabled).toBe(false);
    expect(navigation.downloadProgress()).toBeNull();
  });

  it('downloads directly without opening dialog when PDF asset is available or checking', async () => {
    const dialog = TestBed.inject(MatDialog);
    const openSpy = vi.spyOn(dialog, 'open');
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const downloadButton = element.querySelector<HTMLButtonElement>(
      'button.desktop-control[aria-label="Download résumé as PDF"]',
    );

    // 1. Available state (isAvailable = true)
    downloadButton?.click();
    fixture.detectChanges();
    await vi.waitFor(() => {
      expect(download).toHaveBeenCalledOnce();
    });
    expect(openSpy).not.toHaveBeenCalled();

    // 2. Checking state (isAvailable = null)
    isAvailable.set(null);
    fixture.detectChanges();
    downloadButton?.click();
    fixture.detectChanges();
    await vi.waitFor(() => {
      expect(download).toHaveBeenCalledTimes(2);
    });
    expect(openSpy).not.toHaveBeenCalled();
  });

  it('binds downloadAvailable to navigation to render unavailable state on desktop and mobile', async () => {
    isAvailable.set(false);
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const desktopButton = element.querySelector<HTMLButtonElement>(
      'button.desktop-control[aria-label="Download résumé as PDF (file may be unavailable)"]',
    );

    expect(desktopButton).not.toBeNull();
    expect(desktopButton?.querySelector('mat-icon')?.textContent.trim()).toBe('file_download_off');

    const menu = await openMobileMenu(fixture);
    const mobileButton = menu.querySelector<HTMLButtonElement>(
      'button[aria-label="Download résumé as PDF (file may be unavailable)"]',
    );
    expect(mobileButton).not.toBeNull();
    expect(mobileButton?.querySelector('mat-icon')?.textContent.trim()).toBe('file_download_off');
    expect(mobileButton?.textContent).toContain('Download PDF (unavailable)');
  });

  it('opens alertdialog confirmation modal when unavailable and does not download if cancelled', async () => {
    isAvailable.set(false);
    const dialog = TestBed.inject(MatDialog);
    const openSpy = vi.spyOn(dialog, 'open');
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const navigation = fixture.debugElement.query(By.directive(ResumeNavigation))
      .componentInstance as ResumeNavigation;
    const downloadButton = element.querySelector<HTMLButtonElement>(
      'button.desktop-control[aria-label="Download résumé as PDF (file may be unavailable)"]',
    );

    downloadButton?.click();
    fixture.detectChanges();

    expect(openSpy).toHaveBeenCalledOnce();
    expect(openSpy).toHaveBeenCalledWith(ResumePdfConfirmDialog, {
      role: 'alertdialog',
      disableClose: true,
    });

    const dialogContainer = document.querySelector<HTMLElement>('[role="alertdialog"]');
    expect(dialogContainer).not.toBeNull();
    expect(dialogContainer?.textContent).toContain(
      'The file may be unavailable. Do you confirm to continue?',
    );

    const cancelButton = Array.from(
      dialogContainer?.querySelectorAll<HTMLButtonElement>('button') ?? [],
    ).find((btn) => btn.textContent.trim() === 'Cancel');
    expect(cancelButton).not.toBeNull();
    cancelButton?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(download).not.toHaveBeenCalled();
    expect(navigation.downloadPending()).toBe(false);
  });

  it('merges confirmation options over injected dialog defaults', async () => {
    isAvailable.set(false);
    const dialog = TestBed.inject(MatDialog);
    const openSpy = vi.spyOn(dialog, 'open');
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const downloadButton = element.querySelector<HTMLButtonElement>(
      'button.desktop-control[aria-label="Download résumé as PDF (file may be unavailable)"]',
    );

    downloadButton?.click();
    fixture.detectChanges();

    expect(openSpy).toHaveBeenCalledWith(ResumePdfConfirmDialog, {
      role: 'alertdialog',
      disableClose: true,
    });
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
    expect(document.querySelector('.resume-dialog-default-panel')).not.toBeNull();

    dialog.closeAll();
    await fixture.whenStable();
  });

  it('opens confirmation dialog when unavailable and initiates download when user confirms', async () => {
    isAvailable.set(false);
    const dialog = TestBed.inject(MatDialog);
    const openSpy = vi.spyOn(dialog, 'open');
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const navigation = fixture.debugElement.query(By.directive(ResumeNavigation))
      .componentInstance as ResumeNavigation;
    const downloadButton = element.querySelector<HTMLButtonElement>(
      'button.desktop-control[aria-label="Download résumé as PDF (file may be unavailable)"]',
    );

    downloadButton?.click();
    fixture.detectChanges();

    expect(openSpy).toHaveBeenCalledOnce();
    expect(openSpy).toHaveBeenCalledWith(ResumePdfConfirmDialog, {
      role: 'alertdialog',
      disableClose: true,
    });

    const dialogContainer = document.querySelector<HTMLElement>('[role="alertdialog"]');
    const continueButton = Array.from(
      dialogContainer?.querySelectorAll<HTMLButtonElement>('button') ?? [],
    ).find((btn) => btn.textContent.trim() === 'Continue');
    expect(continueButton).not.toBeNull();
    continueButton?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    await vi.waitFor(() => {
      expect(download).toHaveBeenCalledOnce();
    });
    expect(download).toHaveBeenCalledOnce();
    expect(navigation.downloadPending()).toBe(false);
  });

  it('mobile navigation triggers confirmation dialog when unavailable and confirms download', async () => {
    isAvailable.set(false);
    const dialog = TestBed.inject(MatDialog);
    const openSpy = vi.spyOn(dialog, 'open');
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();

    const menu = await openMobileMenu(fixture);
    const mobileButton = menu.querySelector<HTMLButtonElement>(
      'button[aria-label="Download résumé as PDF (file may be unavailable)"]',
    );
    expect(mobileButton).not.toBeNull();
    mobileButton?.click();
    fixture.detectChanges();

    expect(openSpy).toHaveBeenCalledOnce();
    expect(openSpy).toHaveBeenCalledWith(ResumePdfConfirmDialog, {
      role: 'alertdialog',
      disableClose: true,
    });

    const dialogContainer = document.querySelector<HTMLElement>('[role="alertdialog"]');
    const continueButton = Array.from(
      dialogContainer?.querySelectorAll<HTMLButtonElement>('button') ?? [],
    ).find((btn) => btn.textContent.trim() === 'Continue');
    expect(continueButton).not.toBeNull();
    continueButton?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    await vi.waitFor(() => {
      expect(download).toHaveBeenCalledOnce();
    });
    expect(download).toHaveBeenCalledOnce();
  });

  it('synchronizes active navigation with recognized Router fragments only', async () => {
    const harness = await RouterTestingHarness.create('/#experience');
    harness.detectChanges();
    await harness.fixture.whenStable();
    const element = harness.routeNativeElement;
    expect(element).not.toBeNull();
    if (!element) {
      throw new Error('Route native element not found');
    }
    const aboutLink = element.querySelector<HTMLAnchorElement>('nav a[href="/#about"]');
    const experienceLink = element.querySelector<HTMLAnchorElement>('nav a[href="/#experience"]');

    expect(aboutLink?.classList.contains('navigation-link-active')).toBe(false);
    expect(aboutLink?.getAttribute('aria-current')).toBeNull();
    expect(experienceLink?.classList.contains('navigation-link-active')).toBe(true);
    expect(experienceLink?.getAttribute('aria-current')).toBe('location');

    setSectionRect(element, 'about', 40, 640);
    scrollEvents.next();
    await harness.fixture.whenStable();

    expect(aboutLink?.getAttribute('aria-current')).toBe('location');
    expect(TestBed.inject(Router).url).toBe('/#experience');

    await harness.navigateByUrl('/#education', ResumePage);
    harness.detectChanges();
    const educationLink = element.querySelector<HTMLAnchorElement>('nav a[href="/#education"]');

    expect(educationLink?.classList.contains('navigation-link-active')).toBe(true);
    expect(educationLink?.getAttribute('aria-current')).toBe('location');
    expect(experienceLink?.classList.contains('navigation-link-active')).toBe(false);

    await harness.navigateByUrl('/#main-content', ResumePage);
    harness.detectChanges();
    expect(educationLink?.getAttribute('aria-current')).toBe('location');

    await harness.navigateByUrl('/#unknown-section', ResumePage);
    harness.detectChanges();
    expect(educationLink?.getAttribute('aria-current')).toBe('location');

    await harness.navigateByUrl('/#profile', ResumePage);
    harness.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/#profile');
    expect(educationLink?.getAttribute('aria-current')).toBe('location');
  });

  it('renders responsive active navigation from viewport signals without manual change detection', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(scrolled).toHaveBeenCalledWith(100);
    expect(viewportChanged).toHaveBeenCalledWith(100);

    setSectionRect(element, 'experience', 100, 600);
    // Keep viewport emissions followed only by scheduler stabilization so this remains a zoneless
    // signal-rendering regression test rather than relying on fixture.detectChanges().
    scrollEvents.next();
    await fixture.whenStable();

    expect(element.querySelector('nav a[href="/#experience"]')?.getAttribute('aria-current')).toBe(
      'location',
    );
    expect(
      element
        .querySelector('nav a[href="/#experience"]')
        ?.classList.contains('navigation-link-active'),
    ).toBe(true);

    getViewportRect.mockReturnValue({
      top: 2000,
      bottom: 2500,
      left: 0,
      right: 1200,
      width: 1200,
      height: 500,
    });
    setSectionRect(element, 'experience', -100, 50);
    setSectionRect(element, 'education', 120, 400);
    viewportChangeEvents.next(new Event('resize'));
    await fixture.whenStable();

    expect(element.querySelector('nav a[href="/#education"]')?.getAttribute('aria-current')).toBe(
      'location',
    );
    expect(
      element
        .querySelector('nav a[href="/#education"]')
        ?.classList.contains('navigation-link-active'),
    ).toBe(true);
    expect(
      element
        .querySelector('nav a[href="/#experience"]')
        ?.classList.contains('navigation-link-active'),
    ).toBe(false);
    expect(
      element.querySelector('nav a[href="/#experience"]')?.getAttribute('aria-current'),
    ).toBeNull();

    const menu = await openMobileMenu(fixture);
    expect(menu.querySelector('a[href="/#education"]')?.getAttribute('aria-current')).toBe(
      'location',
    );
  });

  it('re-queries section elements after deferred content replaces a placeholder', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const placeholder = setSectionRect(element, 'experience', 100, 600);
    const placeholderRect = vi.fn(() => ({ top: 100, bottom: 600 }) as DOMRect);
    Object.defineProperty(placeholder, 'getBoundingClientRect', {
      configurable: true,
      value: placeholderRect,
    });

    scrollEvents.next();
    await fixture.whenStable();
    expect(element.querySelector('nav a[href="/#experience"]')?.getAttribute('aria-current')).toBe(
      'location',
    );

    const deferBlocks = await fixture.getDeferBlocks();
    await deferBlocks[0].render(DeferBlockState.Complete);
    fixture.detectChanges();
    await fixture.whenStable();
    const renderedExperience = element.querySelector<HTMLElement>('#experience');

    expect(renderedExperience).not.toBe(placeholder);
    setSectionRect(element, 'experience', -500, -100);
    setSectionRect(element, 'education', 100, 500);
    scrollEvents.next();
    await fixture.whenStable();

    expect(element.querySelector('nav a[href="/#education"]')?.getAttribute('aria-current')).toBe(
      'location',
    );
    expect(placeholderRect).toHaveBeenCalledOnce();
  });

  it('unsubscribes from both CDK viewport streams when destroyed', async () => {
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    setSectionRect(element, 'experience', 100, 600);

    expect(scrollEvents.observed).toBe(true);
    expect(viewportChangeEvents.observed).toBe(true);
    scrollEvents.next();
    await fixture.whenStable();
    const geometryReads = getViewportRect.mock.calls.length;

    fixture.destroy();
    expect(scrollEvents.observed).toBe(false);
    expect(viewportChangeEvents.observed).toBe(false);

    scrollEvents.next();
    viewportChangeEvents.next(new Event('resize'));
    expect(getViewportRect).toHaveBeenCalledTimes(geometryReads);
  });

  it('focuses the main content when the Router handles skip navigation', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const harness = await RouterTestingHarness.create('/');
    initializeRouterScrolling(harness);
    harness.detectChanges();
    const element = harness.routeNativeElement;
    expect(element).not.toBeNull();
    if (!element) {
      throw new Error('Route native element not found');
    }
    const skipLink = element.querySelector<HTMLAnchorElement>('a.skip-link');
    const main = element.querySelector<HTMLElement>('main#main-content');

    expect(skipLink?.getAttribute('href')).toBe('/#main-content');
    expect(main?.getAttribute('tabindex')).toBe('-1');

    skipLink?.click();
    await harness.fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));

    expect(TestBed.inject(Router).url).toBe('/#main-content');
    expect(document.activeElement).toBe(main);
    expect(scrollTo).toHaveBeenCalled();
  });

  it('displays accessible indeterminate progress bar while resume data is loading', () => {
    mockIsLoading.set(true);
    mockResumeProfile.set(undefined);
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const loadingContainer = element.querySelector<HTMLElement>('.resume-page-loading');
    expect(loadingContainer).not.toBeNull();
    expect(loadingContainer?.getAttribute('role')).toBe('status');
    expect(loadingContainer?.getAttribute('aria-busy')).toBe('true');
    expect(loadingContainer?.getAttribute('aria-live')).toBe('polite');

    const progressBarDebug = fixture.debugElement.query(By.directive(MatProgressBar));
    expect(progressBarDebug).not.toBeNull();
    const progressBar = progressBarDebug.componentInstance as MatProgressBar;
    expect(progressBar.mode).toBe('indeterminate');

    const progressBarEl = progressBarDebug.nativeElement as HTMLElement;
    expect(progressBarEl.getAttribute('role')).toBe('progressbar');
    expect(progressBarEl.getAttribute('aria-busy')).toBe('true');
    expect(progressBarEl.getAttribute('aria-label')).toBe('Loading resume data');

    const loadingText = element.querySelector('.resume-page-loading-text');
    expect(loadingText?.textContent).toContain('Loading resume data');

    expect(element.querySelector('ohm-hero-section')).toBeNull();
    expect(element.querySelector('footer')).toBeNull();
  });

  it('displays accessible error message with retry action when retries are exhausted', () => {
    mockIsLoading.set(false);
    mockHasError.set(true);
    mockResumeProfile.set(undefined);
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const errorContainer = element.querySelector<HTMLElement>('.resume-page-error');
    expect(errorContainer).not.toBeNull();
    expect(errorContainer?.getAttribute('role')).toBe('alert');
    expect(errorContainer?.getAttribute('aria-live')).toBe('assertive');

    const errorTitle = element.querySelector('.resume-page-error-title');
    expect(errorTitle?.textContent).toContain('Unable to load resume');

    const retryBtn = element.querySelector<HTMLButtonElement>('.resume-page-retry-button');
    expect(retryBtn).not.toBeNull();
    if (retryBtn) {
      expect(retryBtn.textContent.trim()).toBe('Retry');
      retryBtn.click();
    }
    expect(reloadAllSpy).toHaveBeenCalledOnce();

    expect(element.querySelector('ohm-hero-section')).toBeNull();
    expect(element.querySelector('footer')).toBeNull();
  });

  it('transitions from loading progress bar to complete profile when data resolves', () => {
    mockIsLoading.set(true);
    mockResumeProfile.set(undefined);
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.resume-page-loading')).not.toBeNull();
    expect(element.querySelector('ohm-hero-section')).toBeNull();

    mockIsLoading.set(false);
    mockResumeProfile.set(RESUME);
    fixture.detectChanges();

    expect(element.querySelector('.resume-page-loading')).toBeNull();
    expect(element.querySelector('ohm-hero-section')).not.toBeNull();
    expect(element.querySelector('footer')).not.toBeNull();
  });

  it('renders remaining sections when complete profile data is resolved', async () => {
    mockIsLoading.set(false);
    mockHasError.set(false);
    mockResumeProfile.set(RESUME);

    const fixture = TestBed.createComponent(ResumePage);
    await renderDeferredSections(fixture);

    const element = fixture.nativeElement as HTMLElement;

    // Verify presence of all sections
    expect(element.querySelector('ohm-hero-section')).not.toBeNull();
    expect(element.querySelector('app-summary-section')).toBeNull();
    expect(element.querySelector('#about')).not.toBeNull();
    expect(
      element.querySelectorAll('#about .hero-slide:not(.hero-slide--clone) .summary-card'),
    ).toHaveLength(RESUME.summary.length);
    expect(element.querySelector('ohm-experience-timeline')).not.toBeNull();
    expect(element.querySelector('ohm-education-section')).not.toBeNull();
    expect(element.querySelector('ohm-profile-sidebar')).toBeNull();
    expect(element.querySelector('#profile')).toBeNull();
    expect(element.querySelector('#skills')).toBeNull();

    // Verify key domain text rendered accurately
    const textContent = element.textContent;
    expect(textContent).toContain(RESUME.name);
    expect(textContent).toContain(RESUME.title);
    expect(textContent).toContain(RESUME.education.institution);
    expect(element.querySelector('ohm-experience-timeline .section-lead')?.textContent.trim()).toBe(
      RESUME.experienceSummary,
    );
  });
});

describe('ResumePage live HTTP envelope integration', () => {
  let httpMock: HttpTestingController;
  let optimize: ReturnType<typeof vi.fn<LogoContrastService['optimize']>>;
  let download: ReturnType<typeof vi.fn<ResumePdfService['download']>>;
  let isAvailable: WritableSignal<boolean | null>;
  let handleError: ReturnType<typeof vi.fn<ErrorHandler['handleError']>>;

  const createEnvelope = <T>(data: T, timestamp = '2026-11-02T19:44:20Z'): ApiResponse<T> => ({
    success: true,
    data,
    timestamp,
  });

  beforeEach(async () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn(() => ({
        matches: false,
        media: '(prefers-color-scheme: dark)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      })),
    });

    localStorage.clear();
    document.documentElement.classList.remove(
      'resume-theme-light',
      'resume-theme-dark',
      'resume-theme-transitioning',
    );

    optimize = vi.fn<LogoContrastService['optimize']>((icon) =>
      Promise.resolve(fixturePresentation(icon)),
    );
    download = vi.fn<ResumePdfService['download']>(() => Promise.resolve());
    isAvailable = signal<boolean | null>(true);
    handleError = vi.fn<ErrorHandler['handleError']>();

    await TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      imports: [ResumePage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(
          routes,
          withInMemoryScrolling({
            anchorScrolling: 'enabled',
            scrollPositionRestoration: 'enabled',
          }),
          withRouterConfig({ onSameUrlNavigation: 'reload' }),
        ),
        ThemeService,
        { provide: LogoContrastService, useValue: { optimize } },
        { provide: ResumePdfService, useValue: { download, isAvailable } },
        { provide: ErrorHandler, useValue: { handleError } },
        { provide: RESUME_DATA_API_BASE_URL, useValue: '' },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.inject(MatDialog).closeAll();
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove(
      'resume-theme-light',
      'resume-theme-dark',
      'resume-theme-transitioning',
    );
  });

  it('unwraps all backend API envelopes and renders full resume without metadata leakage', async () => {
    const fullResume = resumeProfileFixture;
    const envelopeTimestamp = '2026-11-02T19:44:20Z';

    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    // Initially in loading state with progress bar
    expect(element.querySelector('.resume-page-loading')).not.toBeNull();
    expect(element.querySelector('ohm-hero-section')).toBeNull();
    expect(element.querySelector('.online-links')).toBeNull();

    // Flush all 9 HTTP endpoint requests with wrapped ApiResponse envelopes
    httpMock.expectOne('/api/v1/names').flush(createEnvelope(fullResume.name, envelopeTimestamp));
    httpMock.expectOne('/api/v1/titles').flush(createEnvelope(fullResume.title, envelopeTimestamp));
    httpMock
      .expectOne('/api/v2/summaries')
      .flush(createEnvelope(fullResume.summary, envelopeTimestamp));
    httpMock
      .expectOne('/api/v1/details')
      .flush(createEnvelope(fullResume.details, envelopeTimestamp));
    httpMock.expectOne('/api/v1/links').flush(createEnvelope(fullResume.links, envelopeTimestamp));
    httpMock
      .expectOne('/api/v2/skills')
      .flush(createEnvelope(LIVE_SKILL_ASSETS, envelopeTimestamp));
    httpMock
      .expectOne('/api/v1/experiences')
      .flush(createEnvelope(fullResume.experience, envelopeTimestamp));
    httpMock
      .expectOne('/api/v1/educations')
      .flush(createEnvelope(fullResume.education, envelopeTimestamp));
    httpMock
      .expectOne('/api/v1/experiences/summary')
      .flush(createEnvelope(fullResume.experienceSummary, envelopeTimestamp));

    await Promise.resolve();
    fixture.detectChanges();

    // Loading should be resolved, hero section should now be visible
    expect(element.querySelector('.resume-page-loading')).toBeNull();
    expect(element.querySelector('.resume-page-error')).toBeNull();
    expect(element.querySelector('ohm-hero-section')).not.toBeNull();

    const onlineLinks = Array.from(element.querySelectorAll<HTMLAnchorElement>('.online-links a'));
    expect(onlineLinks.map((link) => link.getAttribute('href'))).toEqual(
      fullResume.links.map(({ url }) => url),
    );
    onlineLinks.forEach((onlineLink, index) => {
      const link = fullResume.links[index];
      expect(onlineLink.getAttribute('aria-label')).toBe(link.label);
      expect(onlineLink.getAttribute('target')).toBe('_blank');
      expect(onlineLink.getAttribute('rel')).toBe('noopener noreferrer');
    });
    expect(onlineLinks.every((link) => link.classList.contains('online-link-icon'))).toBe(true);
    expect(new Set(onlineLinks.map(({ className }) => className)).size).toBe(1);
    expect(onlineLinks[0].querySelector('img[alt=""]')).not.toBeNull();
    expect(onlineLinks[1].querySelector('mat-icon')?.textContent.trim()).toBe('link');

    // Render deferred sections
    await renderDeferredSections(fixture);

    // Verify all composed sections are rendered
    expect(element.querySelector('app-summary-section')).toBeNull();
    expect(
      element.querySelectorAll('#about .hero-slide:not(.hero-slide--clone) .summary-card'),
    ).toHaveLength(fullResume.summary.length);
    expect(element.querySelector('ohm-experience-timeline')).not.toBeNull();
    expect(element.querySelector('ohm-education-section')).not.toBeNull();
    expect(element.querySelector('ohm-profile-sidebar')).toBeNull();

    // Verify rendered domain content across sections
    const pageText = element.textContent;
    expect(pageText).toContain(fullResume.name);
    expect(pageText).toContain(fullResume.title);
    expect(pageText).toContain(fullResume.summary[0].title);
    expect(pageText).toContain(fullResume.summary[0].detail);
    expect(pageText).toContain('01');
    expect(pageText).toContain(fullResume.skills[0].label);
    expect(pageText).toContain('Apache Kafka');
    expect(pageText).toContain(fullResume.experience[0].role);
    expect(pageText).toContain(fullResume.experience[0].company);
    expect(element.querySelector('ohm-experience-timeline .section-lead')?.textContent.trim()).toBe(
      fullResume.experienceSummary,
    );
    expect(pageText).toContain(fullResume.education.degree);
    expect(pageText).toContain(fullResume.education.institution);
    expect(pageText).toContain(fullResume.education.gpax);

    // Assert absence of envelope metadata and object serialization leaks
    expect(pageText).not.toContain('[object Object]');
    expect(pageText).not.toContain(envelopeTimestamp);
    expect(pageText).not.toContain('"timestamp"');
    expect(pageText).not.toContain('"success"');
  });

  it('handles HTTP error gracefully and recovers when user clicks retry', async () => {
    const fullResume = resumeProfileFixture;
    const fixture = TestBed.createComponent(ResumePage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.online-links')).toBeNull();

    // Simulate 500 error on names, successful envelopes on others
    httpMock
      .expectOne('/api/v1/names')
      .flush({ message: 'Internal Server Error' }, { status: 500, statusText: 'Server Error' });
    httpMock.expectOne('/api/v1/titles').flush(createEnvelope(fullResume.title));
    httpMock.expectOne('/api/v2/summaries').flush(createEnvelope(fullResume.summary));
    httpMock.expectOne('/api/v1/details').flush(createEnvelope(fullResume.details));
    httpMock.expectOne('/api/v1/links').flush(createEnvelope(fullResume.links));
    httpMock.expectOne('/api/v2/skills').flush(createEnvelope(LIVE_SKILL_ASSETS));
    httpMock.expectOne('/api/v1/experiences').flush(createEnvelope(fullResume.experience));
    httpMock.expectOne('/api/v1/educations').flush(createEnvelope(fullResume.education));
    httpMock
      .expectOne('/api/v1/experiences/summary')
      .flush(createEnvelope(fullResume.experienceSummary));

    await Promise.resolve();
    fixture.detectChanges();

    // Expect error alert state
    expect(element.querySelector('.resume-page-loading')).toBeNull();
    const errorAlert = element.querySelector<HTMLElement>('.resume-page-error');
    expect(errorAlert).not.toBeNull();
    expect(element.querySelector('.online-links')).toBeNull();

    // Click retry button
    const retryBtn = element.querySelector<HTMLButtonElement>('.resume-page-retry-button');
    expect(retryBtn).not.toBeNull();
    retryBtn?.click();

    await Promise.resolve();
    fixture.detectChanges();

    // Reload triggers new HTTP requests for all resources
    httpMock.expectOne('/api/v1/names').flush(createEnvelope(fullResume.name));
    httpMock.expectOne('/api/v1/titles').flush(createEnvelope(fullResume.title));
    httpMock.expectOne('/api/v2/summaries').flush(createEnvelope(fullResume.summary));
    httpMock.expectOne('/api/v1/details').flush(createEnvelope(fullResume.details));
    httpMock.expectOne('/api/v1/links').flush(createEnvelope(fullResume.links));
    httpMock.expectOne('/api/v2/skills').flush(createEnvelope(LIVE_SKILL_ASSETS));
    httpMock.expectOne('/api/v1/experiences').flush(createEnvelope(fullResume.experience));
    httpMock.expectOne('/api/v1/educations').flush(createEnvelope(fullResume.education));
    httpMock
      .expectOne('/api/v1/experiences/summary')
      .flush(createEnvelope(fullResume.experienceSummary));

    await Promise.resolve();
    fixture.detectChanges();

    // Now error is resolved and hero is visible
    expect(element.querySelector('.resume-page-error')).toBeNull();
    expect(element.querySelector('ohm-hero-section')).not.toBeNull();
    expect(element.querySelectorAll('.online-links a')).toHaveLength(fullResume.links.length);

    // Render deferred sections
    await renderDeferredSections(fixture);
    expect(element.textContent).toContain(fullResume.name);
    expect(element.querySelector('ohm-experience-timeline .section-lead')?.textContent.trim()).toBe(
      fullResume.experienceSummary,
    );
    expect(element.textContent).not.toContain('[object Object]');
  });
});
