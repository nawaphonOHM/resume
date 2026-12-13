/** Verifies root activation and the application's Router-managed scrolling contract. */
import { PlatformLocation, ViewportScroller } from '@angular/common';
import {
  APP_BOOTSTRAP_LISTENER,
  ApplicationRef,
  Injector,
  signal,
  type ProviderToken,
} from '@angular/core';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';

import { appConfig } from './app.config';
import { routes } from './app.routes';
import { ResumeDataService } from './helper/core/resume-data.service.ts';
import { ThemeService } from './helper/core/theme.service.ts';
import { resumeProfileFixture } from '../../test/fixtures/resume-profile.ts';
import { COLD_START_TEST_TIMEOUT_MS } from '../../test/timeouts.ts';
import { LogoContrastService } from './helper/core/logo-contrast.service.ts';
import type { ResumeNavigationStrategy } from './resume/resume-navigation/strategy/interface/resume-navigation-strategy.interface.ts';
import ResumePage from './resume/resume-page/resume-page.ts';
import { DESKTOP_NAVIGATION_STRATEGY } from './resume/resume-navigation/strategy/injection-token/resume-navigation-desktop.strategy.ts';
import { provideResumeNavigationStrategyStub } from './resume/resume-navigation/strategy/resume-navigation-strategy.testing.ts';
import VideoPage from './video-page/video-page';
import { installYouTubeIframeApiTestDouble } from './video-page/testing/youtube-iframe-api.test-double.ts';
import {
  createResumeDataServiceStub,
  provideResumeDataServiceStub,
  type ResumeDataServiceStub,
} from '../../test/fixtures/resume-data-service-stub.ts';

class TestViewportScroller extends ViewportScroller {
  readonly setOffset = vi.fn<ViewportScroller['setOffset']>();
  readonly getScrollPosition = vi.fn<ViewportScroller['getScrollPosition']>(() => [0, 0]);
  readonly scrollToPosition = vi.fn<ViewportScroller['scrollToPosition']>();
  readonly scrollToAnchor = vi.fn<ViewportScroller['scrollToAnchor']>();
  readonly setHistoryScrollRestoration = vi.fn<ViewportScroller['setHistoryScrollRestoration']>();
}

describe('application routes', () => {
  let router: Router;
  let viewportScroller: TestViewportScroller;
  let setOffset: ReturnType<typeof vi.fn<ViewportScroller['setOffset']>>;
  let getScrollPosition: ReturnType<typeof vi.fn<ViewportScroller['getScrollPosition']>>;
  let scrollToPosition: ReturnType<typeof vi.fn<ViewportScroller['scrollToPosition']>>;
  let scrollToAnchor: ReturnType<typeof vi.fn<ViewportScroller['scrollToAnchor']>>;
  let setHistoryScrollRestoration: ReturnType<
    typeof vi.fn<ViewportScroller['setHistoryScrollRestoration']>
  >;
  let resumeDataStub: ResumeDataServiceStub;

  beforeEach(async () => {
    installYouTubeIframeApiTestDouble();
    document.documentElement.style.scrollPaddingTop = '88px';
    viewportScroller = new TestViewportScroller();
    setOffset = viewportScroller.setOffset;
    getScrollPosition = viewportScroller.getScrollPosition;
    scrollToPosition = viewportScroller.scrollToPosition;
    scrollToAnchor = viewportScroller.scrollToAnchor;
    setHistoryScrollRestoration = viewportScroller.setHistoryScrollRestoration;
    resumeDataStub = createResumeDataServiceStub(resumeProfileFixture);
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        appConfig.providers,
        { provide: ViewportScroller, useValue: viewportScroller },
        {
          provide: LogoContrastService,
          useValue: {
            optimize: vi.fn<LogoContrastService['optimize']>((icon) =>
              Promise.resolve({ logo: icon, backgroundColor: '#ffffff' }),
            ),
          },
        },
      ],
    });
    TestBed.overrideComponent(ResumePage, {
      set: {
        providers: [
          provideResumeDataServiceStub(resumeDataStub),
          provideResumeNavigationStrategyStub(
            signal<ProviderToken<ResumeNavigationStrategy>>(DESKTOP_NAVIGATION_STRATEGY),
          ),
        ],
      },
    });
    await TestBed.compileComponents();
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    document.documentElement.style.removeProperty('scroll-padding-top');
    history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  async function settleRouterScroll(harness: RouterTestingHarness): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    await harness.fixture.whenStable();
  }

  async function bootstrapHarnessAt(initialUrl: string): Promise<RouterTestingHarness> {
    const harness = await RouterTestingHarness.create();
    TestBed.inject(PlatformLocation).replaceState(null, '', initialUrl);
    const navigationCompleted = new Promise<void>((resolve) => {
      const subscription = router.events.subscribe((event) => {
        if (event instanceof NavigationEnd) {
          subscription.unsubscribe();
          resolve();
        }
      });
    });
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

    await navigationCompleted;
    harness.detectChanges();
    await settleRouterScroll(harness);
    return harness;
  }

  it('defines lazy résumé and fallback routes under one theme provider', async () => {
    expect(routes).toEqual([
      {
        path: '',
        providers: [ThemeService],
        children: [
          {
            path: '',
            loadComponent: expect.any(Function) as unknown,
            pathMatch: 'full',
          },
          {
            path: '**',
            loadComponent: expect.any(Function) as unknown,
          },
        ],
      },
    ]);

    const loadResumePage = routes[0].children?.[0]?.loadComponent;
    expect(loadResumePage).toBeDefined();
    const loadedResumePage = await (loadResumePage as () => Promise<unknown>)();
    expect(loadedResumePage).toMatchObject({ default: ResumePage });

    const loadVideoPage = routes[0].children?.[1]?.loadComponent;
    expect(loadVideoPage).toBeDefined();
    const loadedVideoPage = await (loadVideoPage as () => Promise<unknown>)();
    expect(loadedVideoPage).toMatchObject({ default: VideoPage });
  });

  it(
    'resolves ThemeService from the active route, not the root injector',
    async () => {
      const harness = await bootstrapHarnessAt('/');
      const themeService = harness.routeDebugElement?.injector.get(ThemeService);
      const resumeDataService = harness.routeDebugElement?.injector.get(ResumeDataService);

      expect(themeService).toBeInstanceOf(ThemeService);
      expect(TestBed.inject(Injector).get(ThemeService, null)).toBeNull();
      expect(resumeDataService).toBe(resumeDataStub);
      expect(TestBed.inject(Injector).get(ResumeDataService, null)).toBeNull();

      await harness.navigateByUrl('/portfolio/unknown/path', VideoPage);

      expect(harness.routeDebugElement?.injector.get(ThemeService)).toBe(themeService);
    },
    COLD_START_TEST_TIMEOUT_MS,
  );

  it('activates ResumePage at the root URL and enables history position restoration', async () => {
    const harness = await bootstrapHarnessAt('/');

    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(ResumePage);
    const root = harness.routeNativeElement;
    expect(root?.querySelector('main#main-content')).not.toBeNull();
    const onlineLinks = Array.from(
      root?.querySelectorAll<HTMLAnchorElement>('.online-links a') ?? [],
    );
    expect(onlineLinks.map((link) => link.getAttribute('href'))).toEqual(
      resumeProfileFixture.links.map(({ url }) => url),
    );
    expect(onlineLinks.map((link) => link.getAttribute('aria-label'))).toEqual(
      resumeProfileFixture.links.map(({ label }) => label),
    );
    expect(onlineLinks.every((link) => link.classList.contains('online-link-icon'))).toBe(true);
    expect(new Set(onlineLinks.map(({ className }) => className)).size).toBe(1);
    expect(onlineLinks[0].querySelector('img[alt=""]')).not.toBeNull();
    expect(onlineLinks[1].querySelector('mat-icon')?.textContent.trim()).toBe('link');
    expect(router.url).toBe('/');
    expect(setHistoryScrollRestoration).toHaveBeenCalledWith('manual');
  });

  it('scrolls an initial fragment after applying the computed sticky-header offset', async () => {
    const harness = await bootstrapHarnessAt('/#experience');
    expect(harness.routeNativeElement).not.toBeNull();
    if (!harness.routeNativeElement) {
      throw new Error('Root native element not found');
    }
    const element = harness.routeNativeElement;
    const fragmentTarget = element.querySelector<HTMLElement>('#experience');
    const sectionTargets = ['about', 'experience', 'education', 'skills'].map((id) =>
      element.querySelector<HTMLElement>(`#${id}`),
    );

    expect(router.url).toBe('/#experience');
    expect(fragmentTarget).not.toBeNull();
    expect(fragmentTarget?.hasAttribute('data-resume-defer-placeholder')).toBe(true);
    expect(fragmentTarget?.getAttribute('role')).toBe('status');
    expect(sectionTargets.every((target) => target !== null)).toBe(true);
    expect(element.querySelector('#profile')).toBeNull();
    expect(
      sectionTargets.slice(1).every((target) => target?.closest('[data-resume-defer-placeholder]')),
    ).toBe(true);
    expect(sectionTargets[0]?.hasAttribute('data-resume-defer-placeholder')).toBe(false);
    expect(sectionTargets[0]?.closest('ohm-hero-section')).not.toBeNull();
    expect(element.querySelectorAll('[data-resume-defer-placeholder]')).toHaveLength(2);
    expect(element.querySelector('ohm-experience-timeline')).toBeNull();
    expect(setOffset).toHaveBeenCalledWith([0, 88]);
    expect(scrollToAnchor).toHaveBeenCalledWith('experience');
    expect(setOffset.mock.invocationCallOrder[0]).toBeLessThan(
      scrollToAnchor.mock.invocationCallOrder[0],
    );
  });

  it('reloads and scrolls when navigating to the current fragment again', async () => {
    const harness = await bootstrapHarnessAt('/#experience');
    scrollToAnchor.mockClear();
    const navigationEnds: NavigationEnd[] = [];
    const subscription = router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        navigationEnds.push(event);
      }
    });

    await harness.navigateByUrl('/#experience', ResumePage);
    await settleRouterScroll(harness);

    expect(navigationEnds).toHaveLength(1);
    expect(scrollToAnchor).toHaveBeenCalledWith('experience');
    subscription.unsubscribe();
  });

  it('restores a saved position during browser history navigation', async () => {
    const harness = await bootstrapHarnessAt('/#about');
    getScrollPosition.mockReturnValue([0, 420]);
    await harness.navigateByUrl('/#experience', ResumePage);
    await settleRouterScroll(harness);
    scrollToPosition.mockClear();
    const navigationCompleted = new Promise<void>((resolve) => {
      const subscription = router.events.subscribe((event) => {
        if (event instanceof NavigationEnd) {
          subscription.unsubscribe();
          resolve();
        }
      });
    });

    TestBed.inject(PlatformLocation).back();
    await navigationCompleted;
    harness.detectChanges();
    await settleRouterScroll(harness);

    expect(router.url).toBe('/#about');
    expect(scrollToPosition).toHaveBeenCalledWith([0, 420], { behavior: 'instant' });
  });

  it('activates the video fallback on a nested direct URL and preserves query and fragment', async () => {
    const requestedUrl = '/portfolio/unknown/path?source=resume#player';
    const harness = await bootstrapHarnessAt(requestedUrl);

    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(VideoPage);
    const main = harness.routeNativeElement?.querySelector('main#video-page-main');

    expect(main).not.toBeNull();
    expect(document.activeElement).toBe(main);
    expect(router.url).toBe(requestedUrl);
  });

  it('returns to the résumé through the fallback page link', async () => {
    const harness = await bootstrapHarnessAt('/portfolio/unknown/path');
    const returnLink = harness.routeNativeElement?.querySelector<HTMLAnchorElement>(
      '.video-page__resume-link',
    );

    expect(returnLink).not.toBeNull();
    returnLink?.click();
    await harness.fixture.whenStable();

    expect(router.url).toBe('/');
    expect(harness.routeDebugElement?.componentInstance).toBeInstanceOf(ResumePage);
  });

  it('applies theme changes after navigating to the video fallback', async () => {
    const harness = await bootstrapHarnessAt('/');
    const themeService = harness.routeDebugElement?.injector.get(ThemeService);

    if (!themeService) {
      throw new Error('Route-scoped ThemeService not found');
    }

    await harness.navigateByUrl('/portfolio/unknown/path', VideoPage);
    themeService.setTheme('dark');

    expect(themeService.theme()).toBe('dark');
    expect(document.documentElement.classList.contains('resume-theme-dark')).toBe(true);
    expect(document.documentElement.classList.contains('resume-theme-light')).toBe(false);
  });
});
