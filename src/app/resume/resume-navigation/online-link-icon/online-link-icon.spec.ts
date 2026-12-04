import { PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import axe from 'axe-core';
import { MatIconRegistry } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TechnologyIconContrastService } from '../../experience-timeline/technology-icon/service/technology-icon-contrast/technology-icon-contrast.service.ts';
import { ThemeService } from '../../../helper/core/theme.service.ts';
import type { BrandLogo } from '../../../helper/interface/brand-logo/brand-logo.interface.ts';
import type { ResumeLink } from '../../../helper/interface/ressume-link/resume-link.interface.ts';
import type { TechnologyIconPresentation } from '../../../helper/interface/technology-icon-presentation/technology-icon-presentation.interface.ts';
import { IS_SAFE_TRACED_SVG } from '../../../helper/injection-token/prefix/is/is-safe-traced-svg.function.ts';
import { LOAD_ONLINE_LINK_IMAGE_TRACER } from '../../../helper/injection-token/load-online-link-image-tracer.function.ts';
import { ONLINE_LINK_IMAGE_TRACER_LOADER } from '../../../helper/injection-token/prefix/online-link-image-tracer/online-link-image-tracer-loader.function.ts';
import { ONLINE_LINK_IMAGE_TRACER_URL } from '../../../helper/injection-token/prefix/online-link-image-tracer/online-link-image-tracer-url.variable.ts';
import type { OnlineLinkImageTracerLoader } from '../../../helper/type/online-link-image-tracer-loader.type.ts';
import { resumeProfileFixture } from '../../../../../test/fixtures/resume-profile.ts';
import { OnlineLinkIcon } from './online-link-icon';

const ORIGINAL_LOGO: BrandLogo = {
  src: '/assets/original-logo.svg',
  width: 64,
  height: 64,
  surface: 'dark',
};

const ENHANCED_LOGO: BrandLogo = {
  src: 'data:image/png;base64,ZW5oYW5jZWQ=',
  width: 64,
  height: 64,
  surface: 'light',
};

const LINK_WITH_LOGO: ResumeLink = {
  ...resumeProfileFixture.links[0],
  logo: ORIGINAL_LOGO,
};

const VALID_TRACED_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path fill="rgb(0,0,0)" stroke="rgb(0,0,0)" stroke-width="0" opacity="1" d="M 0 0 L 1 1 Z" /></svg>';

let decodedImageData: ImageData;

describe('online-link ImageTracer CDN boundary', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  afterEach(() => TestBed.resetTestingModule());

  it('loads a callable default tracer from the exact CDN URL', async () => {
    const tracer = { imagedataToSVG: vi.fn(() => '<svg />') };
    const loader = vi.fn<OnlineLinkImageTracerLoader>(() => Promise.resolve({ default: tracer }));
    const loadOnlineLinkImageTracer = TestBed.inject(LOAD_ONLINE_LINK_IMAGE_TRACER);

    await expect(loadOnlineLinkImageTracer(loader)).resolves.toBe(tracer);

    expect(TestBed.inject(ONLINE_LINK_IMAGE_TRACER_URL)).toBe(
      'https://cdn.jsdelivr.net/npm/imagetracerjs/+esm',
    );
    expect(loader).toHaveBeenCalledExactlyOnceWith(
      'https://cdn.jsdelivr.net/npm/imagetracerjs/+esm',
    );
  });

  it('propagates a rejected module load', async () => {
    const failure = new Error('CDN unavailable');
    const loader = vi.fn<OnlineLinkImageTracerLoader>(() => Promise.reject(failure));
    const loadOnlineLinkImageTracer = TestBed.inject(LOAD_ONLINE_LINK_IMAGE_TRACER);

    await expect(loadOnlineLinkImageTracer(loader)).rejects.toBe(failure);
  });

  it.each([
    undefined,
    null,
    {},
    { default: null },
    { default: {} },
    { default: { imagedataToSVG: 'not callable' } },
  ])('rejects a malformed tracer module: %o', async (module) => {
    const loader = vi.fn<OnlineLinkImageTracerLoader>(() => Promise.resolve(module));
    const loadOnlineLinkImageTracer = TestBed.inject(LOAD_ONLINE_LINK_IMAGE_TRACER);

    await expect(loadOnlineLinkImageTracer(loader)).rejects.toThrow(
      'ImageTracer CDN module has no callable default tracer',
    );
  });
});

interface PendingOptimization {
  readonly logo: BrandLogo;
  readonly resolve: (presentation: TechnologyIconPresentation) => void;
  readonly reject: (reason: unknown) => void;
}

interface PendingTracerLoad {
  readonly resolve: (module: unknown) => void;
  readonly reject: (reason: unknown) => void;
}

describe('OnlineLinkIcon', () => {
  let pendingOptimizations: PendingOptimization[];
  let optimizedLogos: BrandLogo[];
  let optimizedTones: ('light' | 'dark' | undefined)[];
  let requestedTracerUrls: string[];
  let pendingTracerLoads: PendingTracerLoad[];
  let tracerOutput: string;
  let tracerThrows: boolean;
  let tracerLoadFailure: Error | undefined;
  let tracerModule: unknown;
  let deferTracerLoading: boolean;
  let tracerCalls: number;
  let tracerLoader: OnlineLinkImageTracerLoader;

  beforeEach(async () => {
    decodedImageData = {
      width: 2,
      height: 2,
      data: new Uint8ClampedArray([7, 26, 46, 255, 7, 26, 46, 255, 7, 26, 46, 255, 7, 26, 46, 255]),
    } as ImageData;
    pendingOptimizations = [];
    optimizedLogos = [];
    optimizedTones = [];
    requestedTracerUrls = [];
    pendingTracerLoads = [];
    tracerOutput = VALID_TRACED_SVG;
    tracerThrows = false;
    tracerLoadFailure = undefined;
    deferTracerLoading = false;
    tracerCalls = 0;
    tracerModule = {
      default: {
        imagedataToSVG: () => {
          tracerCalls++;
          if (tracerThrows) {
            throw new Error('Tracing failed');
          }
          return tracerOutput;
        },
      },
    };
    tracerLoader = (sourceUrl) => {
      requestedTracerUrls.push(sourceUrl);
      if (deferTracerLoading) {
        return new Promise((resolve, reject) => {
          pendingTracerLoads.push({ resolve, reject });
        });
      }
      if (tracerLoadFailure !== undefined) {
        return Promise.reject(tracerLoadFailure);
      }
      return Promise.resolve(tracerModule);
    };
    MockImage.shouldFail = false;
    vi.stubGlobal('Image', MockImage);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      createImageContext() as unknown as CanvasRenderingContext2D,
    );

    await TestBed.configureTestingModule({
      imports: [OnlineLinkIcon],
      providers: [
        {
          provide: TechnologyIconContrastService,
          useValue: {
            optimize: (logo: BrandLogo, tone?: 'light' | 'dark') => {
              optimizedLogos.push(logo);
              optimizedTones.push(tone);
              return new Promise<TechnologyIconPresentation>((resolve, reject) => {
                pendingOptimizations.push({ logo, resolve, reject });
              });
            },
          },
        },
        { provide: ONLINE_LINK_IMAGE_TRACER_LOADER, useValue: tracerLoader },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders an accessible, secure link and reveals the traced SVG icon', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    const anchor = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a');
    const original = anchor?.querySelector<HTMLImageElement>('.online-link-artwork--original');
    const tooltip = fixture.debugElement.query(By.directive(MatTooltip)).injector.get(MatTooltip);

    expect(anchor?.getAttribute('href')).toBe(LINK_WITH_LOGO.url);
    expect(anchor?.getAttribute('target')).toBe('_blank');
    expect(anchor?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(anchor?.getAttribute('aria-label')).toBe(LINK_WITH_LOGO.label);
    expect(tooltip.message).toBe(`Open ${LINK_WITH_LOGO.label} in a new tab`);
    expect(original?.getAttribute('alt')).toBe('');
    expect(original?.getAttribute('src')).toBe(ORIGINAL_LOGO.src);
    expect(original?.getAttribute('width')).toBe(String(ORIGINAL_LOGO.width));
    expect(original?.getAttribute('height')).toBe(String(ORIGINAL_LOGO.height));
    expect(anchor?.querySelector('.online-link-artwork--enhanced')).toBeNull();
    expect(optimizedLogos).toEqual([ORIGINAL_LOGO]);
    expect(optimizedTones).toEqual([undefined]);

    pendingOptimizations[0].resolve({
      logo: ENHANCED_LOGO,
      backgroundColor: '#0d1b2d',
    });
    await fixture.whenStable();
    expect(requestedTracerUrls).toEqual([TestBed.inject(ONLINE_LINK_IMAGE_TRACER_URL)]);

    const enhanced = anchor?.querySelector<HTMLElement>('.online-link-artwork--enhanced');
    const tracedSvg = enhanced?.querySelector('svg');
    expect(enhanced?.tagName).toBe('MAT-ICON');
    expect(enhanced?.getAttribute('aria-hidden')).toBe('true');
    expect(enhanced?.getAttribute('focusable')).toBe('false');
    expect(tracedSvg?.getAttribute('viewBox')).toBe('0 0 2 2');
    expect(tracedSvg?.querySelector('path')?.getAttribute('opacity')).toBeTruthy();
    expect(fixture.componentInstance.artwork()?.svgIcon).toBe('online-link-enhanced-a');
    expect(fixture.componentInstance.artwork()?.enhancedSurface).toBe('#071a2e');
    expect(
      anchor
        ?.querySelector('.online-link-artwork-frame')
        ?.classList.contains('online-link-artwork-frame--enhanced'),
    ).toBe(true);
    expect(anchor?.querySelector('.online-link-artwork-frame')?.getAttribute('style')).toContain(
      '--online-link-enhanced-surface: #071a2e',
    );
  });

  it('enhances on the active theme surface and re-enhances when the theme changes', async () => {
    const isDark = signal(true);
    TestBed.overrideProvider(ThemeService, { useValue: { isDark } });
    const fixture = createFixture(LINK_WITH_LOGO);

    expect(optimizedTones).toEqual(['dark']);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();
    expect(fixture.componentInstance.artwork()?.enhancedSurface).toBe('#071a2e');

    isDark.set(false);
    TestBed.tick();

    expect(optimizedTones).toEqual(['dark', 'light']);
    decodedImageData.data.fill(255);
    pendingOptimizations[1].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#ffffff' });
    await fixture.whenStable();

    expect(fixture.componentInstance.artwork()?.enhancedSurface).toBe('#ffffff');
  });

  it('discards enhancement work started for a stale theme tone', async () => {
    const isDark = signal(true);
    TestBed.overrideProvider(ThemeService, { useValue: { isDark } });
    const fixture = createFixture(LINK_WITH_LOGO);

    isDark.set(false);
    TestBed.tick();
    expect(optimizedTones).toEqual(['dark', 'light']);

    decodedImageData.data.fill(255);
    pendingOptimizations[1].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#ffffff' });
    await fixture.whenStable();
    expect(tracerCalls).toBe(1);
    expect(fixture.componentInstance.artwork()?.enhancedSurface).toBe('#ffffff');

    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(tracerCalls).toBe(1);
    expect(fixture.componentInstance.artwork()?.enhancedSurface).toBe('#ffffff');
  });

  it('uses automatic surface selection when ThemeService is not available', () => {
    createFixture(LINK_WITH_LOGO);

    expect(optimizedTones).toEqual([undefined]);
  });

  it('falls back to the presentation background when no opaque corner can be sampled', async () => {
    decodedImageData.data.fill(0);
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(fixture.componentInstance.artwork()?.enhancedSurface).toBe('#0d1b2d');
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('.online-link-artwork-frame')
        ?.getAttribute('style'),
    ).toContain('--online-link-enhanced-surface: #0d1b2d');
  });

  it.each(['GitHub', ' github ', 'GITHUB'])('marks the %s link as GitHub', (label) => {
    const fixture = createFixture({ label, url: 'https://code.example.com/profile' });
    const anchor = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a');

    expect(anchor?.classList.contains('online-link-icon--github')).toBe(true);
  });

  it('does not mark other links as GitHub', () => {
    const fixture = createFixture({ label: 'Portfolio', url: 'https://portfolio.example.com' });
    const anchor = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a');

    expect(anchor?.classList.contains('online-link-icon--github')).toBe(false);
  });

  it('updates GitHub classification when the link input changes', () => {
    const fixture = createFixture({ label: 'GitHub', url: 'https://code.example.com/profile' });
    const anchor = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a');

    expect(anchor?.classList.contains('online-link-icon--github')).toBe(true);

    fixture.componentRef.setInput('link', {
      label: 'Portfolio',
      url: 'https://portfolio.example.com',
    });
    TestBed.tick();
    expect(anchor?.classList.contains('online-link-icon--github')).toBe(false);

    fixture.componentRef.setInput('link', {
      label: ' GitHub ',
      url: 'https://code.example.com/profile',
    });
    TestBed.tick();
    expect(anchor?.classList.contains('online-link-icon--github')).toBe(true);
  });

  it('passes axe checks with the traced decorative icon', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    const main = document.createElement('main');
    main.append(fixture.nativeElement as HTMLElement);
    document.body.append(main);
    const { violations } = await axe.run(main);
    main.remove();

    expect(violations).toEqual([]);
  });

  it('rings the link with a decorative progress spinner while enhancement is processing', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    const anchor = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a');
    const spinner = anchor?.querySelector('mat-progress-spinner.online-link-progress');

    expect(spinner).not.toBeNull();
    expect(spinner?.getAttribute('mode')).toBe('indeterminate');
    expect(spinner?.getAttribute('aria-hidden')).toBe('true');
    expect(anchor?.getAttribute('aria-busy')).toBe('true');
    expect(anchor?.querySelector('.online-link-artwork--original')).not.toBeNull();

    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(anchor?.querySelector('mat-progress-spinner')).toBeNull();
    expect(anchor?.hasAttribute('aria-busy')).toBe(false);
  });

  it('removes the progress spinner when enhancement fails', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].reject(new Error('Enhancement failed'));
    await fixture.whenStable();

    const anchor = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a');
    expect(anchor?.querySelector('mat-progress-spinner')).toBeNull();
    expect(anchor?.hasAttribute('aria-busy')).toBe(false);
  });

  it('does not show a progress spinner for links without a logo', () => {
    const fixture = createFixture({ label: 'Portfolio', url: 'https://portfolio.example.com' });

    expect((fixture.nativeElement as HTMLElement).querySelector('mat-progress-spinner')).toBeNull();
  });

  it('does not show a progress spinner during server rendering', () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const fixture = createFixture(LINK_WITH_LOGO);

    expect((fixture.nativeElement as HTMLElement).querySelector('mat-progress-spinner')).toBeNull();

    pendingOptimizations[0].resolve({ logo: ORIGINAL_LOGO, backgroundColor: '#ffffff' });
  });

  it('passes axe checks while the progress spinner is visible', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);

    const main = document.createElement('main');
    main.append(fixture.nativeElement as HTMLElement);
    document.body.append(main);
    const { violations } = await axe.run(main);
    main.remove();

    expect(violations).toEqual([]);
    pendingOptimizations[0].resolve({ logo: ORIGINAL_LOGO, backgroundColor: '#ffffff' });
  });

  it('keeps the original image and declared surface available while enhancement is pending', () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    const element = fixture.nativeElement as HTMLElement;
    const frame = element.querySelector<HTMLElement>('.online-link-artwork-frame');

    const anchor = element.querySelector<HTMLAnchorElement>('a');

    expect(anchor?.querySelector('.online-link-artwork--original')).not.toBeNull();
    expect(anchor?.querySelector('.online-link-artwork--enhanced')).toBeNull();
    expect(frame?.classList.contains('online-link-artwork-frame--enhanced')).toBe(false);
    expect(frame?.style.getPropertyValue('--online-link-original-surface')).toBe('#0d1b2d');

    pendingOptimizations[0].resolve({
      logo: ORIGINAL_LOGO,
      backgroundColor: '#ffffff',
    });
  });

  it('does not load the tracer when optimization returns the original logo', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ORIGINAL_LOGO, backgroundColor: '#ffffff' });
    await fixture.whenStable();

    expect(requestedTracerUrls).toEqual([]);
    expect(fixture.componentInstance.artwork()?.original).toBe(ORIGINAL_LOGO);
  });

  it('does not load the tracer during server rendering', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(requestedTracerUrls).toEqual([]);
    expect(fixture.componentInstance.artwork()?.svgIcon).toBeUndefined();
  });

  it('falls back to the original logo and its declared surface when enhancement fails', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].reject(new Error('Enhancement failed'));
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const frame = element.querySelector<HTMLElement>('.online-link-artwork-frame');

    expect(element.querySelector('.online-link-artwork--original')).not.toBeNull();
    expect(element.querySelector('.online-link-artwork--enhanced')).toBeNull();
    expect(frame?.classList.contains('online-link-artwork-frame--enhanced')).toBe(false);
    expect(frame?.style.getPropertyValue('--online-link-original-surface')).toBe('#0d1b2d');
  });

  it('falls back to the original when the CDN module load rejects', async () => {
    tracerLoadFailure = new Error('CDN unavailable');
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(requestedTracerUrls).toEqual([TestBed.inject(ONLINE_LINK_IMAGE_TRACER_URL)]);
    expect(fixture.componentInstance.artwork()?.svgIcon).toBeUndefined();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.online-link-artwork--original'),
    ).not.toBeNull();
  });

  it('falls back to the original when the CDN module has a malformed default export', async () => {
    tracerModule = { default: {} };
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(fixture.componentInstance.artwork()?.svgIcon).toBeUndefined();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.online-link-artwork--original'),
    ).not.toBeNull();
  });

  it('keeps the original visible while the CDN module is pending', async () => {
    deferTracerLoading = true;
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await vi.waitFor(() => {
      expect(pendingTracerLoads).toHaveLength(1);
    });

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.online-link-artwork--original')).not.toBeNull();
    expect(element.querySelector('.online-link-artwork--enhanced')).toBeNull();

    pendingTracerLoads[0].resolve(tracerModule);
    await fixture.whenStable();

    expect(element.querySelector('.online-link-artwork--enhanced svg')).not.toBeNull();
  });

  it('falls back to the original when optimized PNG decoding fails', async () => {
    MockImage.shouldFail = true;
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance.artwork()?.svgIcon).toBeUndefined();
    expect(element.querySelector('.online-link-artwork--original')).not.toBeNull();
    expect(element.querySelector('.online-link-artwork--enhanced')).toBeNull();
  });

  it('falls back to the original when canvas access is unavailable', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(fixture.componentInstance.artwork()?.svgIcon).toBeUndefined();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.online-link-artwork--original'),
    ).not.toBeNull();
  });

  it('falls back to the original when tracing throws or produces invalid markup', async () => {
    tracerThrows = true;
    const failedTrace = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await failedTrace.whenStable();
    expect(failedTrace.componentInstance.artwork()?.svgIcon).toBeUndefined();

    tracerThrows = false;
    tracerOutput =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path fill="rgb(0,0,0)" stroke="rgb(0,0,0)" stroke-width="0" opacity="1" d="M 0 0 L 1 1 Z"><script /></path></svg>';
    const invalidTrace = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[1].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await invalidTrace.whenStable();

    expect(invalidTrace.componentInstance.artwork()?.svgIcon).toBeUndefined();
    expect(
      (invalidTrace.nativeElement as HTMLElement).querySelector('.online-link-artwork--original'),
    ).not.toBeNull();
  });

  it('accepts tracer output but rejects unexpected markup and external references', () => {
    const isSafeTracedSvg = TestBed.inject(IS_SAFE_TRACED_SVG);
    const valid =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path fill="rgb(0,0,0)" stroke="rgb(0,0,0)" stroke-width="0" opacity="1" d="M 0 0 L 1 1 Z" /></svg>';

    expect(isSafeTracedSvg(valid)).toBe(true);
    expect(isSafeTracedSvg(valid.replace('<path ', '<script '))).toBe(false);
    expect(
      isSafeTracedSvg(valid.replace('fill="rgb(0,0,0)"', 'fill="url(https://example.test/x)"')),
    ).toBe(false);
    expect(
      isSafeTracedSvg(valid.replace('stroke-width="0"', 'onload="alert(1)" stroke-width="0"')),
    ).toBe(false);
    expect(isSafeTracedSvg(valid.replace('fill="rgb(0,0,0)"', 'fill="#12345"'))).toBe(false);
    expect(
      isSafeTracedSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path fill="rgb(0,0,0)" stroke="rgb(0,0,0)" stroke-width="0" opacity="1" d="M 0 0 L 1 1 Z"><script>alert(1)</script></path></svg>',
      ),
    ).toBe(false);
    expect(isSafeTracedSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2" />')).toBe(
      false,
    );
  });

  it('uses the generic link icon when a logo is missing', () => {
    const link = resumeProfileFixture.links[1];
    const fixture = createFixture(link);
    const element = fixture.nativeElement as HTMLElement;
    const anchor = element.querySelector<HTMLAnchorElement>('a');

    expect(anchor?.getAttribute('aria-label')).toBe(link.label);
    expect(anchor?.getAttribute('href')).toBe(link.url);
    expect(anchor?.querySelector('mat-icon')?.textContent.trim()).toBe('link');
    expect(anchor?.querySelector('img')).toBeNull();
    expect(optimizedLogos).toEqual([]);
  });

  it('uses the generic icon when the original logo fails to load without losing the link', () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    const element = fixture.nativeElement as HTMLElement;
    const original = element.querySelector<HTMLImageElement>('.online-link-artwork--original');

    original?.dispatchEvent(new Event('error'));
    TestBed.tick();

    expect(element.querySelector<HTMLAnchorElement>('a')?.getAttribute('href')).toBe(
      LINK_WITH_LOGO.url,
    );
    expect(element.querySelector('mat-icon')?.textContent.trim()).toBe('link');
    expect(element.querySelector('img')).toBeNull();

    pendingOptimizations[0].resolve({ logo: ORIGINAL_LOGO, backgroundColor: '#ffffff' });
  });

  it('falls back to the original when SVG registration fails', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    const registry = fixture.componentRef.injector.get(MatIconRegistry);
    vi.spyOn(registry, 'addSvgIconLiteral').mockImplementation(() => {
      throw new Error('Registration failed');
    });
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.online-link-artwork--original')).not.toBeNull();
    expect(element.querySelector('.online-link-artwork--enhanced')).toBeNull();
    expect(fixture.componentInstance.artwork()?.svgIcon).toBeUndefined();
  });

  it('ignores a stale enhancement when the link input changes', async () => {
    const fixture = createFixture(LINK_WITH_LOGO);
    const replacementLogo: BrandLogo = {
      ...ORIGINAL_LOGO,
      src: '/assets/replacement-logo.svg',
      surface: 'light',
    };
    const replacementLink: ResumeLink = { ...LINK_WITH_LOGO, logo: replacementLogo };

    fixture.componentRef.setInput('link', replacementLink);
    TestBed.tick();
    expect(optimizedLogos).toEqual([ORIGINAL_LOGO, replacementLogo]);

    pendingOptimizations[0].resolve({
      logo: { ...ENHANCED_LOGO, src: 'data:image/png;base64,c3RhbGU=' },
      backgroundColor: '#0d1b2d',
    });
    TestBed.tick();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.online-link-artwork--enhanced'),
    ).toBeNull();

    const replacementEnhancedLogo: BrandLogo = {
      ...ENHANCED_LOGO,
      src: 'data:image/png;base64,cmVwbGFjZW1lbnQ=',
    };
    pendingOptimizations[1].resolve({ logo: replacementEnhancedLogo, backgroundColor: '#ffffff' });
    await fixture.whenStable();

    expect(fixture.componentInstance.artwork()?.svgIcon).toBe('online-link-enhanced-a');
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.online-link-artwork--enhanced svg'),
    ).not.toBeNull();

    const nextLogo: BrandLogo = { ...replacementLogo, src: '/assets/next-logo.svg' };
    fixture.componentRef.setInput('link', { ...replacementLink, logo: nextLogo });
    TestBed.tick();
    pendingOptimizations[2].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await fixture.whenStable();

    expect(fixture.componentInstance.artwork()?.svgIcon).toBe('online-link-enhanced-b');
  });

  it('ignores a stale CDN load when the link input changes', async () => {
    deferTracerLoading = true;
    const fixture = createFixture(LINK_WITH_LOGO);
    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    await vi.waitFor(() => {
      expect(pendingTracerLoads).toHaveLength(1);
    });

    const replacementLogo: BrandLogo = { ...ORIGINAL_LOGO, src: '/assets/replacement-logo.svg' };
    fixture.componentRef.setInput('link', { ...LINK_WITH_LOGO, logo: replacementLogo });
    TestBed.tick();
    pendingOptimizations[1].resolve({ logo: replacementLogo, backgroundColor: '#ffffff' });
    pendingTracerLoads[0].resolve(tracerModule);
    await fixture.whenStable();

    expect(tracerCalls).toBe(0);
    expect(fixture.componentInstance.artwork()?.original).toBe(replacementLogo);
    expect(fixture.componentInstance.artwork()?.svgIcon).toBeUndefined();
  });

  it('keeps icon names isolated between component-scoped registries', async () => {
    const first = createFixture(LINK_WITH_LOGO);
    const secondLink: ResumeLink = {
      ...LINK_WITH_LOGO,
      logo: { ...ORIGINAL_LOGO, src: '/assets/another-logo.svg' },
    };
    const second = createFixture(secondLink);

    pendingOptimizations[0].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#0d1b2d' });
    pendingOptimizations[1].resolve({ logo: ENHANCED_LOGO, backgroundColor: '#ffffff' });
    await Promise.all([first.whenStable(), second.whenStable()]);

    const firstRegistry = first.componentRef.injector.get(MatIconRegistry);
    const secondRegistry = second.componentRef.injector.get(MatIconRegistry);
    expect(firstRegistry).not.toBe(secondRegistry);
    expect(first.componentInstance.artwork()?.svgIcon).toBe('online-link-enhanced-a');
    expect(second.componentInstance.artwork()?.svgIcon).toBe('online-link-enhanced-a');
    expect((first.nativeElement as HTMLElement).querySelector('mat-icon svg')).not.toBeNull();
    expect((second.nativeElement as HTMLElement).querySelector('mat-icon svg')).not.toBeNull();
  });
});

function createFixture(link: ResumeLink) {
  const fixture = TestBed.createComponent(OnlineLinkIcon);
  fixture.componentRef.setInput('link', link);
  TestBed.tick();
  return fixture;
}

class MockImage {
  static shouldFail = false;

  onload: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  readonly naturalWidth = 2;
  readonly naturalHeight = 2;

  set src(_source: string) {
    queueMicrotask(() => {
      if (MockImage.shouldFail) {
        this.onerror?.(new Event('error'));
      } else {
        this.onload?.(new Event('load'));
      }
    });
  }
}

function createImageContext() {
  return {
    drawImage: vi.fn(),
    getImageData: vi.fn(() => decodedImageData),
  };
}
