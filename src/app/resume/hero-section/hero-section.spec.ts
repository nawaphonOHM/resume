/** Verifies fixed UTC+7 clock, transition animations, availability rendering, updates, and timer lifecycle. */
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import axe from 'axe-core';
import { vi } from 'vitest';

import { HERO_CLOCK_TRANSITIONS } from '../../helper/injection-token/prefix/hero-clock/hero-clock-transitions.variable.ts';
import { CardShineDirective } from '../../helper/directive/card-shine/card-shine.directive.ts';
import { heroClockTransitionPicker } from '../../helper/injection-token/prefix/hero-clock/hero-clock-transition-picker.variable.ts';
import { STATUS_LUMINANCE_PHI } from '../../helper/injection-token/prefix/status/status-luminance-parameters.phi.variable.ts';
import type { HeroClockTransition } from '../../helper/type/hero-clock-transistion.type.ts';
import { HeroSection } from './hero-section';
import { HeroIntroSlide } from './hero-intro-slide/hero-intro-slide.ts';
import { STATUS_LUMINANCE_A } from '../../helper/injection-token/prefix/status/status-luminance-parameters.amplitude.variable.ts';
import { STATUS_LUMINANCE_F } from '../../helper/injection-token/prefix/status/status-luminance-parameters.frequency.variable.ts';
import { STATUS_LUMINANCE_OMEGA } from '../../helper/injection-token/prefix/status/status-luminance-parameters.omega.variable.ts';
import { HERO_CODE_F } from '../../helper/injection-token/prefix/hero-code/hero-code-parameters.frequency.variable.ts';
import { HERO_CODE_OMEGA } from '../../helper/injection-token/prefix/hero-code/hero-code-parameters.omega.variable.ts';
import { HERO_CODE_R_LEFT } from '../../helper/injection-token/prefix/hero-code/hero-code-parameters.radius-left.variable.ts';
import { HERO_CODE_R_RIGHT } from '../../helper/injection-token/prefix/hero-code/hero-code-parameters.radius-right.variable.ts';
import { calculateHeroCodePosition } from '../../helper/injection-token/prefix/hero-code/hero-code-position.function.ts';
import { HERO_CODE_PHI_LEFT } from '../../helper/injection-token/prefix/hero-code/hero-code-parameters.phi-left.variable.ts';
import { HERO_CODE_PHI_RIGHT } from '../../helper/injection-token/prefix/hero-code/hero-code-parameters.phi-right.variable.ts';
import { resumeProfileFixture } from '../../../../test/fixtures/resume-profile.ts';
import {
  createResumeDataServiceStub,
  provideResumeDataServiceStub,
  type ResumeDataServiceStub,
} from '../../../../test/fixtures/resume-data-service-stub.ts';

const ALL_CLOCK_TRANSITIONS: readonly HeroClockTransition[] = [
  'slide-fade',
  'opacity-pulse',
  'soft-glow',
];

const AVAILABLE_COLOR = '#92C353';
const LIMITED_COLOR = '#F7A600';
const UNAVAILABLE_COLOR = '#D1D1D1';

const AVAILABLE_FAVICON =
  'https://ohm-mho.space/assets/favicon.svg?%7B%22status%22%3A%22available%22%7D';
const LIMITED_FAVICON =
  'https://ohm-mho.space/assets/favicon.svg?%7B%22status%22%3A%22limited%22%7D';
const UNAVAILABLE_FAVICON =
  'https://ohm-mho.space/assets/favicon.svg?%7B%22status%22%3A%22unavailable%22%7D';
const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

const COLOR_TO_FAVICON: Record<string, string> = {
  [AVAILABLE_COLOR]: AVAILABLE_FAVICON,
  [LIMITED_COLOR]: LIMITED_FAVICON,
  [UNAVAILABLE_COLOR]: UNAVAILABLE_FAVICON,
};

interface AvailabilityBoundaryCase {
  readonly label: string;
  readonly instantBeforeBoundary: string;
  readonly colorBeforeBoundary: string;
  readonly colorAtBoundary: string;
}

const AVAILABILITY_BOUNDARIES: readonly AvailabilityBoundaryCase[] = [
  {
    label: 'workday 06:00',
    instantBeforeBoundary: '2026-01-05T05:59:59+07:00',
    colorBeforeBoundary: UNAVAILABLE_COLOR,
    colorAtBoundary: LIMITED_COLOR,
  },
  {
    label: 'workday 09:00',
    instantBeforeBoundary: '2026-01-05T08:59:59+07:00',
    colorBeforeBoundary: LIMITED_COLOR,
    colorAtBoundary: AVAILABLE_COLOR,
  },
  {
    label: 'workday 12:00',
    instantBeforeBoundary: '2026-01-05T11:59:59+07:00',
    colorBeforeBoundary: AVAILABLE_COLOR,
    colorAtBoundary: LIMITED_COLOR,
  },
  {
    label: 'workday 13:00',
    instantBeforeBoundary: '2026-01-05T12:59:59+07:00',
    colorBeforeBoundary: LIMITED_COLOR,
    colorAtBoundary: AVAILABLE_COLOR,
  },
  {
    label: 'workday 18:00',
    instantBeforeBoundary: '2026-01-05T17:59:59+07:00',
    colorBeforeBoundary: AVAILABLE_COLOR,
    colorAtBoundary: LIMITED_COLOR,
  },
  {
    label: 'workday 22:00',
    instantBeforeBoundary: '2026-01-05T21:59:59+07:00',
    colorBeforeBoundary: LIMITED_COLOR,
    colorAtBoundary: UNAVAILABLE_COLOR,
  },
  {
    label: 'Saturday 06:00',
    instantBeforeBoundary: '2026-01-10T05:59:59+07:00',
    colorBeforeBoundary: UNAVAILABLE_COLOR,
    colorAtBoundary: LIMITED_COLOR,
  },
  {
    label: 'Sunday 22:00',
    instantBeforeBoundary: '2026-01-11T21:59:59+07:00',
    colorBeforeBoundary: LIMITED_COLOR,
    colorAtBoundary: UNAVAILABLE_COLOR,
  },
];

function normalizedText(element: Element | null): string {
  return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function renderedStatusColor(element: HTMLElement): string {
  return (
    element
      .querySelector<HTMLElement>('.status-dot')
      ?.style.getPropertyValue('--status-dot-color') ?? ''
  );
}

function renderedStatusLuminance(element: HTMLElement): string {
  return (
    element
      .querySelector<HTMLElement>('.status-dot')
      ?.style.getPropertyValue('--status-dot-luminance') ?? ''
  );
}

function renderedStatusLuminanceNumber(element: HTMLElement): number {
  return Number.parseFloat(renderedStatusLuminance(element));
}

function renderedHeroCodeLeftX(element: HTMLElement): number {
  return Number.parseFloat(
    element
      .querySelector<HTMLElement>('.hero-code-left')
      ?.style.getPropertyValue('--hero-code-left-x') ?? '',
  );
}

function renderedHeroCodeLeftY(element: HTMLElement): number {
  return Number.parseFloat(
    element
      .querySelector<HTMLElement>('.hero-code-left')
      ?.style.getPropertyValue('--hero-code-left-y') ?? '',
  );
}

function renderedHeroCodeRightX(element: HTMLElement): number {
  return Number.parseFloat(
    element
      .querySelector<HTMLElement>('.hero-code-right')
      ?.style.getPropertyValue('--hero-code-right-x') ?? '',
  );
}

function renderedHeroCodeRightY(element: HTMLElement): number {
  return Number.parseFloat(
    element
      .querySelector<HTMLElement>('.hero-code-right')
      ?.style.getPropertyValue('--hero-code-right-y') ?? '',
  );
}

function renderedFaviconHref(): string {
  const link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"], link[rel~="icon"]');
  return link?.getAttribute('href') ?? '';
}

function cleanupHeadIconLinks(): void {
  const existingLinks = document.head.querySelectorAll<HTMLLinkElement>(
    'link[rel="icon"], link[rel~="icon"]',
  );
  existingLinks.forEach((link) => {
    link.remove();
  });
}

function setMotionPreference(matches: boolean | undefined): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value:
      matches === undefined
        ? undefined
        : (media: string): MediaQueryList =>
            Object.assign(new EventTarget(), {
              matches,
              media,
              onchange: null,
            }) as unknown as MediaQueryList,
  });
}

function activeCarouselIndex(element: HTMLElement): number {
  return Array.from(element.querySelectorAll<HTMLElement>('[role="tab"]')).findIndex(
    (tab) => tab.getAttribute('aria-selected') === 'true',
  );
}

function activeCarouselProgress(element: HTMLElement): number {
  const progress = element
    .querySelector<HTMLElement>('[role="tab"][aria-selected="true"] .hero-carousel-dot-fill')
    ?.style.getPropertyValue('--hero-carousel-progress');
  return Number(progress ?? 0);
}

function dispatchTransitionEnd(target: HTMLElement, propertyName = 'transform'): void {
  const event = new Event('transitionend', { bubbles: true });
  Object.defineProperty(event, 'propertyName', { value: propertyName });
  target.dispatchEvent(event);
}

describe('HeroSection', () => {
  let fixture: ComponentFixture<HeroSection> | null;
  let resumeDataStub: ResumeDataServiceStub;

  beforeEach(async () => {
    cleanupHeadIconLinks();
    resumeDataStub = createResumeDataServiceStub();
    await TestBed.configureTestingModule({
      imports: [HeroSection],
      providers: [provideRouter([]), provideResumeDataServiceStub(resumeDataStub)],
    }).compileComponents();
    vi.useFakeTimers();
    fixture = null;
  });

  afterEach(() => {
    fixture?.destroy();
    cleanupHeadIconLinks();
    vi.useRealTimers();
    vi.restoreAllMocks();
    if (originalMatchMedia) {
      Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    } else {
      Reflect.deleteProperty(window, 'matchMedia');
    }
  });

  function renderHero(profile = resumeProfileFixture): ComponentFixture<HeroSection> {
    fixture = TestBed.createComponent(HeroSection);
    resumeDataStub.profile.set(profile);
    fixture.detectChanges();
    return fixture;
  }

  it('renders nothing while the profile is unavailable', () => {
    const heroFixture = TestBed.createComponent(HeroSection);
    fixture = heroFixture;
    heroFixture.detectChanges();

    expect((heroFixture.nativeElement as HTMLElement).querySelector('section#about')).toBeNull();
  });

  it('renders separate profile and UTC+7 kicker lines with an immediate timestamp and initial tick class', () => {
    vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));

    const element = renderHero().nativeElement as HTMLElement;
    const kickerCopies = element.querySelectorAll(
      '.hero-slide:not(.hero-slide--clone) .hero-kicker-copy',
    );
    const clockElement = element.querySelector<HTMLElement>('.hero-clock');

    expect(kickerCopies).toHaveLength(2);
    expect(normalizedText(kickerCopies.item(0))).toBe(
      `${resumeProfileFixture.title} · ${resumeProfileFixture.details.location}`,
    );
    expect(normalizedText(kickerCopies.item(1))).toBe('UTC+7 · 2026-01-02 08:04:05');
    expect(normalizedText(clockElement)).toBe('2026-01-02 08:04:05');
    expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(true);
    expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(false);
  });

  it('selects a valid transition from HERO_CLOCK_TRANSITIONS by default and applies its modifier class', () => {
    vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
    const element = renderHero().nativeElement as HTMLElement;
    const clockElement = element.querySelector<HTMLElement>('.hero-clock');
    const configuredTransitions = TestBed.inject(HERO_CLOCK_TRANSITIONS);

    const activeTransitionClasses = configuredTransitions
      .map((t) => `hero-clock--${t}`)
      .filter((cls) => clockElement?.classList.contains(cls));

    expect(activeTransitionClasses).toHaveLength(1);
    const activeTransition = activeTransitionClasses[0].replace(
      'hero-clock--',
      '',
    ) as HeroClockTransition;
    expect(configuredTransitions).toContain(activeTransition);
  });

  describe.each(ALL_CLOCK_TRANSITIONS)('with transition mode "%s"', (transitionMode) => {
    beforeEach(() => {
      TestBed.overrideProvider(heroClockTransitionPicker, {
        useValue: () => transitionMode,
      });
    });

    it(`binds hero-clock--${transitionMode} modifier class and excludes other transition classes`, () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      const element = renderHero().nativeElement as HTMLElement;
      const clockElement = element.querySelector<HTMLElement>('.hero-clock');

      expect(clockElement?.classList.contains(`hero-clock--${transitionMode}`)).toBe(true);

      for (const otherMode of ALL_CLOCK_TRANSITIONS.filter((m) => m !== transitionMode)) {
        expect(clockElement?.classList.contains(`hero-clock--${otherMode}`)).toBe(false);
      }
    });

    it('alternates tick animation classes and updates timestamp across one-second ticks', () => {
      vi.setSystemTime(new Date('2026-01-02T10:59:58.000Z'));
      const heroFixture = renderHero();
      const clockElement = (heroFixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
        '.hero-clock',
      );

      expect(clockElement?.classList.contains(`hero-clock--${transitionMode}`)).toBe(true);
      expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(true);
      expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(false);
      expect(normalizedText(clockElement)).toBe('2026-01-02 17:59:58');

      vi.advanceTimersByTime(1_000);
      heroFixture.detectChanges();

      expect(clockElement?.classList.contains(`hero-clock--${transitionMode}`)).toBe(true);
      expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(true);
      expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(false);
      expect(normalizedText(clockElement)).toBe('2026-01-02 17:59:59');

      vi.advanceTimersByTime(1_000);
      heroFixture.detectChanges();

      expect(clockElement?.classList.contains(`hero-clock--${transitionMode}`)).toBe(true);
      expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(true);
      expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(false);
      expect(normalizedText(clockElement)).toBe('2026-01-02 18:00:00');
    });
  });

  it('alternates tick animation classes and updates timestamp across repeated one-second ticks', () => {
    vi.setSystemTime(new Date('2026-01-02T10:59:58.000Z'));
    const heroFixture = renderHero();
    const clockElement = (heroFixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.hero-clock',
    );

    expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(true);
    expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(false);
    expect(normalizedText(clockElement)).toBe('2026-01-02 17:59:58');

    // First tick: toggles to tick-a and advances by one second
    vi.advanceTimersByTime(1_000);
    heroFixture.detectChanges();

    expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(true);
    expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(false);
    expect(normalizedText(clockElement)).toBe('2026-01-02 17:59:59');

    // Second tick: toggles back to tick-b and advances by another second
    vi.advanceTimersByTime(1_000);
    heroFixture.detectChanges();

    expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(true);
    expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(false);
    expect(normalizedText(clockElement)).toBe('2026-01-02 18:00:00');

    // Third tick: toggles to tick-a again and advances by another second
    vi.advanceTimersByTime(1_000);
    heroFixture.detectChanges();

    expect(clockElement?.classList.contains('hero-clock-tick-a')).toBe(true);
    expect(clockElement?.classList.contains('hero-clock-tick-b')).toBe(false);
    expect(normalizedText(clockElement)).toBe('2026-01-02 18:00:01');
  });

  it('uses the UTC+7 calendar date when it differs from UTC', () => {
    vi.setSystemTime(new Date('2026-12-31T18:02:03.000Z'));

    const element = renderHero().nativeElement as HTMLElement;

    expect(normalizedText(element.querySelector('.hero-clock'))).toBe('2027-01-01 01:02:03');
  });

  it('refreshes from the current system time on each one-second tick', () => {
    vi.setSystemTime(new Date('2026-01-02T10:59:58.000Z'));
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    expect(normalizedText(element.querySelector('.hero-clock'))).toBe('2026-01-02 17:59:58');
    expect(renderedStatusColor(element)).toBe(AVAILABLE_COLOR);

    vi.setSystemTime(new Date('2026-01-02T11:04:30.000Z'));
    vi.advanceTimersByTime(1_000);
    heroFixture.detectChanges();

    expect(normalizedText(element.querySelector('.hero-clock'))).toBe('2026-01-02 18:04:31');
    expect(renderedStatusColor(element)).toBe(LIMITED_COLOR);
  });

  it.each(AVAILABILITY_BOUNDARIES)(
    'changes the rendered status color at $label UTC+7',
    ({ instantBeforeBoundary, colorBeforeBoundary, colorAtBoundary }) => {
      vi.setSystemTime(new Date(instantBeforeBoundary));
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      expect(renderedStatusColor(element)).toBe(colorBeforeBoundary);

      vi.advanceTimersByTime(1_000);
      heroFixture.detectChanges();

      expect(renderedStatusColor(element)).toBe(colorAtBoundary);
    },
  );

  describe('dynamic favicon synchronization', () => {
    it('sets the available favicon on initial render during workday working hours', () => {
      vi.setSystemTime(new Date('2026-01-05T10:00:00+07:00'));
      renderHero();

      expect(renderedFaviconHref()).toBe(AVAILABLE_FAVICON);
    });

    it('sets the limited favicon on initial render during off-hours or weekends', () => {
      vi.setSystemTime(new Date('2026-01-05T07:00:00+07:00'));
      renderHero();

      expect(renderedFaviconHref()).toBe(LIMITED_FAVICON);

      vi.setSystemTime(new Date('2026-01-10T14:00:00+07:00'));
      fixture?.destroy();
      renderHero();

      expect(renderedFaviconHref()).toBe(LIMITED_FAVICON);
    });

    it('sets the unavailable favicon on initial render during night hours', () => {
      vi.setSystemTime(new Date('2026-01-05T23:00:00+07:00'));
      renderHero();

      expect(renderedFaviconHref()).toBe(UNAVAILABLE_FAVICON);
    });

    it.each(AVAILABILITY_BOUNDARIES)(
      'synchronizes the document favicon at $label UTC+7',
      ({ instantBeforeBoundary, colorBeforeBoundary, colorAtBoundary }) => {
        vi.setSystemTime(new Date(instantBeforeBoundary));
        const heroFixture = renderHero();

        expect(renderedFaviconHref()).toBe(COLOR_TO_FAVICON[colorBeforeBoundary]);

        vi.advanceTimersByTime(1_000);
        heroFixture.detectChanges();

        expect(renderedFaviconHref()).toBe(COLOR_TO_FAVICON[colorAtBoundary]);
      },
    );

    it('updates existing link[rel="icon"] element in place without creating duplicates', () => {
      const initialLink = document.createElement('link');
      initialLink.setAttribute('rel', 'icon');
      initialLink.setAttribute('type', 'image/svg+xml');
      initialLink.setAttribute('href', '/favicon.svg');
      document.head.appendChild(initialLink);

      vi.setSystemTime(new Date('2026-01-05T10:00:00+07:00'));
      renderHero();

      const iconLinks = document.head.querySelectorAll<HTMLLinkElement>('link[rel="icon"]');
      expect(iconLinks.length).toBe(1);
      expect(iconLinks[0].getAttribute('href')).toBe(AVAILABLE_FAVICON);
      expect(renderedFaviconHref()).toBe(AVAILABLE_FAVICON);
    });

    it('refreshes the favicon when system time updates across clock ticks', () => {
      vi.setSystemTime(new Date('2026-01-02T10:59:58.000Z'));
      const heroFixture = renderHero();

      expect(renderedFaviconHref()).toBe(AVAILABLE_FAVICON);

      vi.setSystemTime(new Date('2026-01-02T11:04:30.000Z'));
      vi.advanceTimersByTime(1_000);
      heroFixture.detectChanges();

      expect(renderedFaviconHref()).toBe(LIMITED_FAVICON);
    });
  });

  describe('status dot luminance oscillation and custom property binding', () => {
    it('binds both --status-dot-color and --status-dot-luminance custom properties to .status-dot', () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      const element = renderHero().nativeElement as HTMLElement;
      const statusDot = element.querySelector<HTMLElement>('.status-dot');

      expect(statusDot).not.toBeNull();
      expect(renderedStatusColor(element)).toBeTruthy();
      expect(renderedStatusLuminance(element)).toBe('1');
    });

    it('oscillates luminance across time advances adhering to 0.5 Hz sinusoidal cycle', () => {
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      // Initial at t = 0 ms: peak L(0) = 1.0
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(1.0, 5);

      // Advance 5 frames (80 ms): beginning descent L(0.08) ≈ 0.98
      vi.advanceTimersByTime(80);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.98, 2);

      // Advance 5 more frames (total 160 ms): continuing gradual descent L(0.16) ≈ 0.94
      vi.advanceTimersByTime(80);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.9, 1);

      // Advance 11 more frames (total 336 ms / 21 frames): descending toward midpoint L(0.336) ≈ 0.75
      vi.advanceTimersByTime(176);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.7, 1);
    });

    it('alters oscillation amplitude when STATUS_LUMINANCE_A is overridden', () => {
      TestBed.overrideProvider(STATUS_LUMINANCE_A, { useValue: 0.2 });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      // Initial peak at t = 0: 0.5 + 0.2 = 0.7
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.7, 5);

      // Advance 160 ms (10 frames): 0.5 + 0.2 * cos(0.16pi) ≈ 0.68
      vi.advanceTimersByTime(160);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.7, 1);
    });

    it('alters starting phase when STATUS_LUMINANCE_PHI is overridden', () => {
      TestBed.overrideProvider(STATUS_LUMINANCE_PHI, { useValue: Math.PI });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      // Initial at t = 0 with PHI = PI: 0.5 + 0.5 * cos(PI) = 0.0 (starts at trough)
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.0, 5);

      // Advance 160 ms (10 frames): 0.5 + 0.5 * cos(0.16pi + pi) ≈ 0.06
      vi.advanceTimersByTime(160);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.1, 1);
    });

    it('alters oscillation period when STATUS_LUMINANCE_F is overridden', () => {
      TestBed.overrideProvider(STATUS_LUMINANCE_F, { useValue: 1 });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      // Initial peak at t = 0: 1.0
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(1.0, 5);

      // At f = 1 Hz, half-period trough is at ~500 ms (32 frames / 512 ms): L ≈ 0.0
      vi.advanceTimersByTime(512);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.0, 1);

      // Full period peak at ~1000 ms (63 frames / 1008 ms): L ≈ 1.0
      vi.advanceTimersByTime(496);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(1.0, 1);
    });

    it('alters oscillation period when STATUS_LUMINANCE_OMEGA is overridden directly', () => {
      TestBed.overrideProvider(STATUS_LUMINANCE_OMEGA, { useValue: 4 * Math.PI });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      // OMEGA = 4*PI implies f = 2 Hz, half-period is 250 ms (16 frames / 256 ms, trough L ≈ 0.0)
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(1.0, 5);

      vi.advanceTimersByTime(256);
      heroFixture.detectChanges();
      expect(renderedStatusLuminanceNumber(element)).toBeCloseTo(0.0, 1);
    });

    it('declares reduced-motion style rule overriding luminance to a static midpoint', () => {
      renderHero();
      const styleElements = Array.from(document.querySelectorAll('style'));
      const combinedCss = styleElements.map((el) => el.textContent).join('\n');

      expect(combinedCss).toContain('prefers-reduced-motion');
      expect(combinedCss).toContain('--status-dot-luminance');
      expect(combinedCss).toContain('0.5');
    });
  });

  describe('hero code badges circular orbital motion and custom property bindings', () => {
    it('binds initial circular orbital coordinates to .hero-code-left and .hero-code-right at current Unix time', () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      const element = renderHero().nativeElement as HTMLElement;
      const leftBadge = element.querySelector<HTMLElement>('.hero-code-left');
      const rightBadge = element.querySelector<HTMLElement>('.hero-code-right');

      expect(leftBadge).not.toBeNull();
      expect(rightBadge).not.toBeNull();

      const calcHeroPos = TestBed.inject(calculateHeroCodePosition);
      const expectedPos = calcHeroPos(Date.now() / 1000);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(expectedPos.left.x, 2);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(expectedPos.left.y, 2);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(expectedPos.right.x, 2);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(expectedPos.right.y, 2);
    });

    it('evolves orbital coordinates smoothly over time adhering to angular frequency', () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      TestBed.overrideProvider(HERO_CODE_F, { useValue: 1 });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      // Initial coordinates anchored to current Unix time Date.now() / 1000
      const initialSeconds = Date.now() / 1000;
      const calcHeroPos = TestBed.inject(calculateHeroCodePosition);
      const initialPos = calcHeroPos(initialSeconds);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(initialPos.left.x, 2);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(initialPos.left.y, 2);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(initialPos.right.x, 2);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(initialPos.right.y, 2);

      // Advance 16 frames (256 ms, approx quarter cycle)
      vi.advanceTimersByTime(256);
      heroFixture.detectChanges();
      const pos256 = calcHeroPos(initialSeconds + 0.256);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(pos256.left.x, -1);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(pos256.left.y, -1);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(pos256.right.x, -1);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(pos256.right.y, -1);

      // Advance 16 more frames (total 512 ms / 32 frames, approx half cycle)
      vi.advanceTimersByTime(256);
      heroFixture.detectChanges();
      const pos512 = calcHeroPos(initialSeconds + 0.512);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(pos512.left.x, -1);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(pos512.left.y, -1);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(pos512.right.x, -1);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(pos512.right.y, -1);

      // Advance 31 more frames (total 1008 ms / 63 frames, approx full cycle for right badge)
      vi.advanceTimersByTime(496);
      heroFixture.detectChanges();
      const pos1008 = calcHeroPos(initialSeconds + 1.008);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(pos1008.left.x, -1);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(pos1008.left.y, -1);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(pos1008.right.x, -1);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(pos1008.right.y, -1);
    });

    it.each([
      { date: '2026-01-01T00:00:00+07:00', expectedDay: 1 },
      { date: '2026-01-15T12:00:00+07:00', expectedDay: 15 },
      { date: '2026-01-31T23:59:59+07:00', expectedDay: 31 },
      { date: '2026-12-31T18:00:00.000Z', expectedDay: 1 }, // 2027-01-01 01:00:00 UTC+7
    ])(
      'derives orbital frequency from current UTC+7 day of month ($date -> day $expectedDay)',
      ({ date, expectedDay }) => {
        vi.setSystemTime(new Date(date));
        const expectedFrequency = expectedDay / 3600;
        const expectedOmega = (2 * Math.PI * expectedDay) / 3600;

        expect(TestBed.inject(HERO_CODE_F)).toBeCloseTo(expectedFrequency, 8);
        expect(TestBed.inject(HERO_CODE_OMEGA)).toBeCloseTo(expectedOmega, 8);
      },
    );

    it('alters orbital radius when HERO_CODE_R_LEFT is overridden', () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      TestBed.overrideProvider(HERO_CODE_R_LEFT, { useValue: 80 });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      const calcHeroPos = TestBed.inject(calculateHeroCodePosition);
      const expectedPos = calcHeroPos(Date.now() / 1000);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(expectedPos.left.x, 2);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(expectedPos.left.y, 2);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(expectedPos.right.x, 2);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(expectedPos.right.y, 2);
    });

    it('alters orbital radius when HERO_CODE_R_RIGHT is overridden', () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      TestBed.overrideProvider(HERO_CODE_R_RIGHT, { useValue: 100 });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      const calcHeroPos = TestBed.inject(calculateHeroCodePosition);
      const expectedPos = calcHeroPos(Date.now() / 1000);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(expectedPos.left.x, 2);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(expectedPos.left.y, 2);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(expectedPos.right.x, 2);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(expectedPos.right.y, 2);
    });

    it('alters starting phase when HERO_CODE_PHI_LEFT and HERO_CODE_PHI_RIGHT are overridden', () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      TestBed.overrideProvider(HERO_CODE_PHI_LEFT, { useValue: 0 });
      TestBed.overrideProvider(HERO_CODE_PHI_RIGHT, { useValue: Math.PI });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      const calcHeroPos = TestBed.inject(calculateHeroCodePosition);
      const expectedPos = calcHeroPos(Date.now() / 1000);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(expectedPos.left.x, 2);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(expectedPos.left.y, 2);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(expectedPos.right.x, 2);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(expectedPos.right.y, 2);
    });

    it('alters orbital period when HERO_CODE_OMEGA is overridden directly', () => {
      vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
      TestBed.overrideProvider(HERO_CODE_OMEGA, { useValue: Math.PI });
      const heroFixture = renderHero();
      const element = heroFixture.nativeElement as HTMLElement;

      const initialSeconds = Date.now() / 1000;
      const calcHeroPos = TestBed.inject(calculateHeroCodePosition);
      const initialPos = calcHeroPos(initialSeconds);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(initialPos.left.x, 2);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(initialPos.left.y, 2);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(initialPos.right.x, 2);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(initialPos.right.y, 2);

      // Advance 63 frames (1008 ms, phase advanced by 1.008 * PI = 181.44°): positions invert across origin
      vi.advanceTimersByTime(1008);
      heroFixture.detectChanges();
      const advancedPos = calcHeroPos(initialSeconds + 1.008);
      expect(renderedHeroCodeLeftX(element)).toBeCloseTo(advancedPos.left.x, -1);
      expect(renderedHeroCodeLeftY(element)).toBeCloseTo(advancedPos.left.y, -1);
      expect(renderedHeroCodeRightX(element)).toBeCloseTo(advancedPos.right.x, -1);
      expect(renderedHeroCodeRightY(element)).toBeCloseTo(advancedPos.right.y, -1);
    });

    it('declares reduced-motion style rule overriding hero code coordinates to static default values', () => {
      renderHero();
      const styleElements = Array.from(document.querySelectorAll('style'));
      const combinedCss = styleElements.map((el) => el.textContent).join('\n');

      expect(combinedCss).toContain('prefers-reduced-motion');
      expect(combinedCss).toContain('--hero-code-left-x');
      expect(combinedCss).toContain('-32.04%');
      expect(combinedCss).toContain('--hero-code-left-y');
      expect(combinedCss).toContain('-18.5%');
      expect(combinedCss).toContain('--hero-code-right-x');
      expect(combinedCss).toContain('43.3%');
      expect(combinedCss).toContain('25%');
    });

    it('renders left and right hero code badges intact on a single line with exact text content', () => {
      const element = renderHero().nativeElement as HTMLElement;
      const leftBadge = element.querySelector<HTMLElement>('.hero-code-left');
      const rightBadge = element.querySelector<HTMLElement>('.hero-code-right');

      expect(leftBadge).not.toBeNull();
      expect(rightBadge).not.toBeNull();

      if (leftBadge && rightBadge) {
        expect(leftBadge.textContent).toBe('</>');
        expect(leftBadge.textContent.length).toBe(3);
        expect(leftBadge.textContent).not.toContain('\n');

        expect(rightBadge.textContent).toBe('{ }');
        expect(rightBadge.textContent.length).toBe(3);
        expect(rightBadge.textContent).not.toContain('\n');
      }
    });

    it('declares non-wrapping and 3ch minimum width style rules for hero code badges', () => {
      renderHero();
      const styleElements = Array.from(document.querySelectorAll('style'));
      const combinedCss = styleElements.map((el) => el.textContent).join('\n');

      expect(combinedCss).toContain('white-space: nowrap');
      expect(combinedCss).toContain('min-width: 3ch');
    });
  });

  it('renders the introduction and every summary statement as accessible carousel slides', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const section = element.querySelector<HTMLElement>('#about');
    const slides = Array.from(
      element.querySelectorAll<HTMLElement>('.hero-slide:not(.hero-slide--clone)'),
    );
    const clones = Array.from(element.querySelectorAll<HTMLElement>('.hero-slide--clone'));
    const track = element.querySelector<HTMLElement>('.hero-track');
    const tabs = Array.from(element.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panel = element.querySelector<HTMLElement>('.hero-viewport[role="tabpanel"]');
    const shineTriggers = heroFixture.debugElement.queryAll(By.directive(CardShineDirective));
    const shineDirectives = shineTriggers.map((trigger) =>
      trigger.injector.get(CardShineDirective),
    );
    const introSlides = heroFixture.debugElement.queryAll(By.directive(HeroIntroSlide));

    expect(section?.getAttribute('aria-roledescription')).toBe('carousel');
    expect(section?.getAttribute('aria-labelledby')).toBe('hero-page-title');
    expect(slides).toHaveLength(resumeProfileFixture.summary.length + 1);
    expect(clones).toHaveLength(5);
    expect(shineTriggers).toHaveLength(element.querySelectorAll('.hero-slide').length);
    expect(new Set(shineDirectives).size).toBe(shineTriggers.length);
    expect(introSlides).toHaveLength(element.querySelectorAll('ohm-hero-intro-slide').length);
    expect(clones.every((clone) => clone.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(clones.every((clone) => clone.firstElementChild?.hasAttribute('inert'))).toBe(true);
    expect(element.querySelectorAll('#hero-title')).toHaveLength(1);
    expect(
      element.querySelector('.hero-slide--clone ohm-hero-intro-slide h1')?.hasAttribute('id'),
    ).toBe(false);
    expect(
      element.querySelector('.hero-slide--clone ohm-hero-intro-slide')?.querySelectorAll('a')
        .length,
    ).toBeGreaterThan(0);
    expect(track?.style.getPropertyValue('--hero-leading-clones')).toBe('2');
    expect(
      element.querySelector('.hero-slide--intro')?.classList.contains('hero-slide--clone'),
    ).toBe(false);
    expect(tabs.map((tab) => tab.getAttribute('aria-label'))).toEqual([
      'Show introduction',
      ...resumeProfileFixture.summary.map(
        (_, index) =>
          `Show summary ${String(index + 1)} of ${String(resumeProfileFixture.summary.length)}`,
      ),
    ]);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(element.querySelector('[role="tablist"]')).not.toBeNull();
    expect(panel).not.toBeNull();
    expect(slides.filter((slide) => slide.getAttribute('aria-hidden') === 'true')).toHaveLength(
      slides.length - 1,
    );
    expect(slides.filter((slide) => slide.firstElementChild?.hasAttribute('inert'))).toHaveLength(
      slides.length - 1,
    );
  });

  it('constrains shine corners to each slide position as the carousel moves', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const track = element.querySelector<HTMLElement>('.hero-track');
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const cornerSides = () =>
      heroFixture.debugElement
        .queryAll(By.directive(CardShineDirective))
        .map((slide) => slide.injector.get(CardShineDirective).ohmCardShineSide());
    const expectPeekSides = () => {
      const centerIndex =
        Number(track?.style.getPropertyValue('--hero-active-index')) +
        Number(track?.style.getPropertyValue('--hero-leading-clones'));
      const sides = cornerSides();

      expect(sides[centerIndex - 1]).toBe('right');
      expect(sides[centerIndex]).toBeNull();
      expect(sides[centerIndex + 1]).toBe('left');
    };

    expectPeekSides();

    tabs[1].click();
    heroFixture.detectChanges();

    expectPeekSides();
  });

  it('keeps a level-one heading available while a summary slide is active', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const pageHeading = element.querySelector<HTMLElement>('#hero-page-title');

    expect(pageHeading?.textContent.trim()).toBe(resumeProfileFixture.name);
    expect(pageHeading?.getAttribute('aria-hidden')).toBe('true');

    element.querySelector<HTMLButtonElement>('[role="tab"][aria-label^="Show summary"]')?.click();
    heroFixture.detectChanges();

    expect(activeCarouselIndex(element)).toBe(1);
    expect(pageHeading?.getAttribute('aria-hidden')).toBeNull();
  });

  it('renders cyclic neighbors before and after the real slides', () => {
    const element = renderHero().nativeElement as HTMLElement;
    const leadingClones = Array.from(
      element.querySelectorAll<HTMLElement>('.hero-slide--clone'),
    ).slice(0, 2);
    const trailingClones = Array.from(
      element.querySelectorAll<HTMLElement>('.hero-slide--clone'),
    ).slice(2);

    expect(
      leadingClones.map((slide) => slide.querySelector('.summary-kicker')?.textContent.trim()),
    ).toEqual(['03', '04']);
    expect(trailingClones[0]?.querySelector('ohm-hero-intro-slide')).not.toBeNull();
    expect(
      trailingClones
        .slice(1)
        .map((slide) => slide.querySelector('.summary-kicker')?.textContent.trim()),
    ).toEqual(['01', '02']);
    expect(
      element.querySelectorAll<HTMLElement>('.hero-slide--intro:not(.hero-slide--clone)'),
    ).toHaveLength(1);
  });

  it('renders summary titles and details in order', () => {
    const element = renderHero().nativeElement as HTMLElement;
    const titles = Array.from(
      element.querySelectorAll('.hero-slide:not(.hero-slide--clone) .summary-title'),
      (title) => title.textContent.trim(),
    );
    const details = Array.from(
      element.querySelectorAll(
        '.hero-slide:not(.hero-slide--clone) .summary-card mat-card-content > p',
      ),
      (detail) => detail.textContent.trim(),
    );

    expect(titles).toEqual(resumeProfileFixture.summary.map(({ title }) => title));
    expect(details).toEqual(resumeProfileFixture.summary.map(({ detail }) => detail));
  });

  it('creates a valid repeated edge cycle for a single summary statement', () => {
    const profile = { ...resumeProfileFixture, summary: [resumeProfileFixture.summary[0]] };
    const element = renderHero(profile).nativeElement as HTMLElement;
    const clones = Array.from(element.querySelectorAll<HTMLElement>('.hero-slide--clone'));

    expect(clones).toHaveLength(5);
    expect(
      clones.map((slide) => slide.querySelector('.summary-kicker')?.textContent.trim()),
    ).toEqual([undefined, '01', undefined, '01', undefined]);
    expect(clones.filter((slide) => slide.querySelector('ohm-hero-intro-slide'))).toHaveLength(3);
    expect(clones.every((clone) => clone.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(clones.every((clone) => clone.firstElementChild?.hasAttribute('inert'))).toBe(true);
  });

  it('auto-advances every nine seconds and wraps back to the introduction', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;

    expect(activeCarouselIndex(element)).toBe(0);
    vi.advanceTimersByTime(8_900);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(0);

    vi.advanceTimersByTime(100);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(1);

    vi.advanceTimersByTime(36_000);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(0);
  });

  it('wraps forward onto the intro clone and snaps back before the next advance', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const track = element.querySelector<HTMLElement>('.hero-track');

    if (!track) {
      throw new Error('Hero track not found');
    }

    tabs[tabs.length - 1].click();
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(resumeProfileFixture.summary.length);
    expect(track.style.getPropertyValue('--hero-active-index')).toBe(
      String(resumeProfileFixture.summary.length),
    );

    vi.advanceTimersByTime(9_000);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(0);
    expect(track.style.getPropertyValue('--hero-active-index')).toBe(
      String(resumeProfileFixture.summary.length + 1),
    );

    dispatchTransitionEnd(track);
    heroFixture.detectChanges();
    expect(track.style.getPropertyValue('--hero-active-index')).toBe('0');
    expect(track.classList.contains('hero-track--snapping')).toBe(true);

    vi.advanceTimersByTime(9_000);
    heroFixture.detectChanges();
    expect(track.classList.contains('hero-track--snapping')).toBe(false);
    expect(track.style.getPropertyValue('--hero-active-index')).toBe('1');
  });

  it('uses the forward clone only for a last-card to intro-dot selection', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const track = element.querySelector<HTMLElement>('.hero-track');

    tabs[tabs.length - 1].click();
    heroFixture.detectChanges();
    tabs[0].click();
    heroFixture.detectChanges();

    expect(activeCarouselIndex(element)).toBe(0);
    expect(track?.style.getPropertyValue('--hero-active-index')).toBe(
      String(resumeProfileFixture.summary.length + 1),
    );

    tabs[tabs.length - 1].click();
    heroFixture.detectChanges();
    tabs[2].click();
    heroFixture.detectChanges();

    expect(activeCarouselIndex(element)).toBe(2);
    expect(track?.style.getPropertyValue('--hero-active-index')).toBe('2');
  });

  it('ignores transition ends from other properties or descendants', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const track = element.querySelector<HTMLElement>('.hero-track');

    if (!track) {
      throw new Error('Hero track not found');
    }

    tabs[tabs.length - 1].click();
    heroFixture.detectChanges();
    tabs[0].click();
    heroFixture.detectChanges();

    dispatchTransitionEnd(track, 'opacity');
    heroFixture.detectChanges();
    expect(track.style.getPropertyValue('--hero-active-index')).toBe(
      String(resumeProfileFixture.summary.length + 1),
    );
    expect(track.classList.contains('hero-track--snapping')).toBe(false);

    const clone = track.querySelector<HTMLElement>('.hero-slide--clone');
    if (!clone) {
      throw new Error('Clone slide not found');
    }
    dispatchTransitionEnd(clone);
    heroFixture.detectChanges();
    expect(track.style.getPropertyValue('--hero-active-index')).toBe(
      String(resumeProfileFixture.summary.length + 1),
    );
    expect(track.classList.contains('hero-track--snapping')).toBe(false);
  });

  it('fills progress over nine seconds and resets the countdown after selecting a slide', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');

    tabs[2].click();
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(2);
    expect(activeCarouselProgress(element)).toBe(0);

    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    expect(activeCarouselProgress(element)).toBeCloseTo(0.5, 1);

    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(3);
    expect(activeCarouselProgress(element)).toBe(0);
  });

  it('pauses and resumes playback without losing elapsed progress', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const playback = element.querySelector<HTMLButtonElement>('.hero-carousel-playback');

    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    playback?.click();
    heroFixture.detectChanges();

    expect(playback?.getAttribute('aria-label')).toBe('Play carousel');
    expect(playback?.getAttribute('aria-pressed')).toBe('true');
    expect(playback?.querySelector('mat-icon')?.textContent.trim()).toBe('play_arrow');

    vi.advanceTimersByTime(5_000);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(0);
    expect(activeCarouselProgress(element)).toBeCloseTo(0.5, 1);

    playback?.click();
    heroFixture.detectChanges();
    expect(playback?.getAttribute('aria-label')).toBe('Pause carousel');
    expect(playback?.getAttribute('aria-pressed')).toBe('false');
    expect(playback?.querySelector('mat-icon')?.textContent.trim()).toBe('pause');

    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(1);
  });

  it('pauses progress on pointer hover and focus, then resumes when disengaged', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const carousel = element.querySelector<HTMLElement>('.hero-carousel-content');
    const track = element.querySelector<HTMLElement>('.hero-track');

    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    carousel?.dispatchEvent(new Event('pointerenter'));
    heroFixture.detectChanges();
    expect(track?.getAttribute('aria-live')).toBe('polite');

    vi.advanceTimersByTime(2_000);
    heroFixture.detectChanges();
    expect(activeCarouselProgress(element)).toBeCloseTo(0.5, 1);

    carousel?.dispatchEvent(new Event('pointerleave'));
    heroFixture.detectChanges();
    expect(track?.getAttribute('aria-live')).toBe('off');
    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(1);

    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    carousel?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    heroFixture.detectChanges();
    expect(track?.getAttribute('aria-live')).toBe('polite');
    vi.advanceTimersByTime(2_000);
    heroFixture.detectChanges();
    expect(activeCarouselProgress(element)).toBeCloseTo(0.5, 1);

    carousel?.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }),
    );
    heroFixture.detectChanges();
    expect(track?.getAttribute('aria-live')).toBe('off');
    vi.advanceTimersByTime(4_500);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(2);
  });

  it('starts paused and does not advance when reduced motion is preferred', () => {
    setMotionPreference(true);
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const playback = element.querySelector<HTMLButtonElement>('.hero-carousel-playback');

    expect(playback?.getAttribute('aria-label')).toBe('Play carousel');
    expect(playback?.querySelector('mat-icon')?.textContent.trim()).toBe('play_arrow');
    vi.advanceTimersByTime(9_000);
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(0);
  });

  it('wraps directly to the real introduction when reduced motion is preferred', () => {
    setMotionPreference(true);
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const track = element.querySelector<HTMLElement>('.hero-track');
    const playback = element.querySelector<HTMLButtonElement>('.hero-carousel-playback');

    playback?.click();
    heroFixture.detectChanges();
    tabs[tabs.length - 1].click();
    heroFixture.detectChanges();
    tabs[0].click();
    heroFixture.detectChanges();

    expect(activeCarouselIndex(element)).toBe(0);
    expect(track?.style.getPropertyValue('--hero-active-index')).toBe('0');
    expect(track?.classList.contains('hero-track--snapping')).toBe(false);
  });

  it('keeps a single introduction slide without controls or a progress timer for an empty summary', () => {
    setMotionPreference(undefined);
    const setInterval = vi.spyOn(window, 'setInterval');
    const heroFixture = renderHero({ ...resumeProfileFixture, summary: [] });
    const element = heroFixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.hero-slide')).toHaveLength(1);
    expect(element.querySelector('[role="tablist"]')).toBeNull();
    expect(element.querySelector('.hero-carousel-playback')).toBeNull();
    expect(setInterval.mock.calls.some(([, delay]) => delay === 100)).toBe(false);
  });

  it('clamps the active index when the summary list shrinks', () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const lastTab = element.querySelectorAll<HTMLButtonElement>('[role="tab"]')[3];

    lastTab.click();
    heroFixture.detectChanges();
    expect(activeCarouselIndex(element)).toBe(3);

    resumeDataStub.profile.set({
      ...resumeProfileFixture,
      summary: [resumeProfileFixture.summary[0]],
    });
    heroFixture.detectChanges();

    expect(
      element
        .querySelector<HTMLElement>('.hero-track')
        ?.style.getPropertyValue('--hero-active-index'),
    ).toBe('1');
    expect(activeCarouselIndex(element)).toBe(1);
  });

  it('honors print and reduced-motion styles and has no axe violations while playing or paused', async () => {
    const heroFixture = renderHero();
    const element = heroFixture.nativeElement as HTMLElement;
    const main = document.createElement('main');
    main.append(element);
    document.body.append(main);

    try {
      const combinedCss = Array.from(document.querySelectorAll('style'))
        .map((style) => style.textContent)
        .join('\n');
      expect(combinedCss).toContain('@media print');
      expect(combinedCss).toContain('prefers-reduced-motion');
      expect(combinedCss).toContain('margin-inline: calc(50% - 50vw)');
      expect(combinedCss).toContain('padding-inline: calc(50vw - 50%)');
      expect(combinedCss).not.toMatch(/min-height:\s*min\(40rem/);

      vi.useRealTimers();
      expect((await axe.run(main)).violations).toEqual([]);
      element.querySelector<HTMLButtonElement>('.hero-carousel-playback')?.click();
      heroFixture.detectChanges();
      expect((await axe.run(main)).violations).toEqual([]);
    } finally {
      main.remove();
    }
  });

  it('clears the clock and carousel intervals and animation frame when destroyed', () => {
    vi.setSystemTime(new Date('2026-01-02T01:04:05.000Z'));
    const originalSetInterval = window.setInterval.bind(window);
    let clockUpdateCallback: ReturnType<typeof vi.fn> | undefined;
    let carouselUpdateCallback: ReturnType<typeof vi.fn> | undefined;
    const setInterval = vi.spyOn(window, 'setInterval').mockImplementation((handler, delay) => {
      if (delay === 1_000 && typeof handler === 'function') {
        const trackedCallback = vi.fn(handler as () => void);
        clockUpdateCallback = trackedCallback;
        return originalSetInterval(trackedCallback, delay);
      }

      if (delay === 100 && typeof handler === 'function') {
        const trackedCallback = vi.fn(handler as () => void);
        carouselUpdateCallback = trackedCallback;
        return originalSetInterval(trackedCallback, delay);
      }

      return originalSetInterval(handler, delay);
    });
    const clearInterval = vi.spyOn(window, 'clearInterval');
    const requestAnimationFrame = vi.spyOn(window, 'requestAnimationFrame');
    const cancelAnimationFrame = vi.spyOn(window, 'cancelAnimationFrame');
    const heroFixture = renderHero();
    const clockTimerIndex = setInterval.mock.calls.findIndex(([, delay]) => delay === 1_000);
    const clockTimerId: unknown = setInterval.mock.results[clockTimerIndex]?.value;
    const carouselTimerIndex = setInterval.mock.calls.findIndex(([, delay]) => delay === 100);
    const carouselTimerId: unknown = setInterval.mock.results[carouselTimerIndex]?.value;
    const animationFrameIndex = requestAnimationFrame.mock.calls.findIndex(([callback]) => {
      const callbackName: unknown = Object.getOwnPropertyDescriptor(callback, 'name')?.value;
      return callbackName === 'animateHeroVisuals';
    });
    const animationFrameCallback = requestAnimationFrame.mock.calls[animationFrameIndex]?.[0];
    const initialAnimationFrameId: unknown =
      requestAnimationFrame.mock.results[animationFrameIndex]?.value;

    expect(clockTimerIndex).toBeGreaterThanOrEqual(0);
    expect(clockTimerId).toBeDefined();
    expect(clockUpdateCallback).toBeDefined();
    expect(carouselTimerIndex).toBeGreaterThanOrEqual(0);
    expect(carouselTimerId).toBeDefined();
    expect(carouselUpdateCallback).toBeDefined();
    expect(animationFrameIndex).toBeGreaterThanOrEqual(0);
    expect(animationFrameCallback).toBeDefined();
    expect(initialAnimationFrameId).toBeDefined();

    vi.advanceTimersToNextFrame();

    const latestAnimationFrameIndex = requestAnimationFrame.mock.calls.reduce(
      (latestIndex, [callback], index) =>
        callback === animationFrameCallback ? index : latestIndex,
      -1,
    );
    const latestAnimationFrameId: unknown =
      requestAnimationFrame.mock.results[latestAnimationFrameIndex]?.value;

    expect(latestAnimationFrameIndex).toBeGreaterThan(animationFrameIndex);
    expect(latestAnimationFrameId).toBeDefined();

    heroFixture.destroy();
    fixture = null;

    expect(clearInterval).toHaveBeenCalledWith(clockTimerId);
    expect(clearInterval).toHaveBeenCalledWith(carouselTimerId);
    expect(cancelAnimationFrame).toHaveBeenCalledWith(latestAnimationFrameId);

    const scheduledAnimationFrameCount = requestAnimationFrame.mock.calls.filter(
      ([callback]) => callback === animationFrameCallback,
    ).length;
    vi.advanceTimersByTime(2_000);
    expect(clockUpdateCallback).not.toHaveBeenCalled();
    expect(carouselUpdateCallback).not.toHaveBeenCalled();
    expect(
      requestAnimationFrame.mock.calls.filter(([callback]) => callback === animationFrameCallback),
    ).toHaveLength(scheduledAnimationFrameCount);
  });
});

describe('heroClockTransitionPicker', () => {
  it('selects each transition style across Math.random distribution ranges', () => {
    const mathRandomSpy = vi.spyOn(Math, 'random');
    const picker = TestBed.inject(heroClockTransitionPicker);

    mathRandomSpy.mockReturnValue(0.0);
    expect(TestBed.runInInjectionContext(() => picker())).toBe('slide-fade');

    mathRandomSpy.mockReturnValue(0.4);
    expect(TestBed.runInInjectionContext(() => picker())).toBe('opacity-pulse');

    mathRandomSpy.mockReturnValue(0.8);
    expect(TestBed.runInInjectionContext(() => picker())).toBe('soft-glow');
  });
});

describe('calculateHeroCodePosition', () => {
  it('computes exact orbital coordinates given elapsed seconds and injected parameters', () => {
    const calcFn = TestBed.inject(calculateHeroCodePosition);

    const pos0 = calcFn(0);
    expect(pos0.left.x).toBeCloseTo(37.0, 4);
    expect(pos0.left.y).toBeCloseTo(0.0, 4);
    expect(pos0.right.x).toBeCloseTo(50.0, 4);
    expect(pos0.right.y).toBeCloseTo(0.0, 4);

    const pos1 = calcFn(10);
    expect(typeof pos1.left.x).toBe('number');
    expect(typeof pos1.left.y).toBe('number');
    expect(typeof pos1.right.x).toBe('number');
    expect(typeof pos1.right.y).toBe('number');
  });

  it('computes orbital coordinates when radius tokens are overridden', () => {
    TestBed.overrideProvider(HERO_CODE_R_LEFT, { useValue: 80 });
    TestBed.overrideProvider(HERO_CODE_R_RIGHT, { useValue: 100 });
    const calcFn = TestBed.inject(calculateHeroCodePosition);

    const pos0 = calcFn(0);
    expect(pos0.left.x).toBeCloseTo(80.0, 3);
    expect(pos0.left.y).toBeCloseTo(0.0, 3);
    expect(pos0.right.x).toBeCloseTo(100.0, 4);
    expect(pos0.right.y).toBeCloseTo(0.0, 4);
  });
});
