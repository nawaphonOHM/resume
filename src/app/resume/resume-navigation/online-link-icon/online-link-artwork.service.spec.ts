import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LogoContrastService } from '../../../helper/core/logo-contrast.service.ts';
import type { BrandLogo } from '../../../helper/interface/brand-logo/brand-logo.interface.ts';
import type { LogoPresentation } from '../../../helper/interface/logo-presentation/logo-presentation.interface.ts';
import type { OnlineLinkImageTracer } from '../../../helper/interface/online-link-image-tracer/online-link-image-tracer.interface.ts';
import { DECODE_PNG_TO_IMAGE_DATA } from '../../../helper/injection-token/decode-png-to-image-data.function.ts';
import { LOAD_ONLINE_LINK_IMAGE_TRACER } from '../../../helper/injection-token/load-online-link-image-tracer.function.ts';
import { SAMPLE_IMAGE_BACKGROUND } from '../../../helper/injection-token/sample-image-background.function.ts';
import { ONLINE_LINK_IMAGE_TRACER_LOADER } from '../../../helper/injection-token/prefix/online-link-image-tracer/online-link-image-tracer-loader.function.ts';
import { TRACE_IMAGE_DATA } from '../../../helper/injection-token/trace-image-data.function.ts';
import type { OnlineLinkImageTracerLoader } from '../../../helper/type/online-link-image-tracer-loader.type.ts';
import { OnlineLinkArtworkService } from './online-link-artwork.service.ts';

const GITHUB_LOGO: BrandLogo = {
  src: '/assets/github.svg',
  width: 64,
  height: 64,
  surface: 'dark',
};

const PORTFOLIO_LOGO: BrandLogo = {
  src: '/assets/portfolio.svg',
  width: 72,
  height: 48,
  surface: 'light',
};

const ENHANCED_LOGO: BrandLogo = {
  src: 'data:image/png;base64,ZW5oYW5jZWQ=',
  width: 64,
  height: 64,
  surface: 'light',
};

const PRESENTATION: LogoPresentation = {
  logo: ENHANCED_LOGO,
  backgroundColor: '#0d1b2d',
};

const IMAGE_DATA = {
  width: 2,
  height: 2,
  data: new Uint8ClampedArray(16),
} as ImageData;

const TRACED_SVG = '<svg xmlns="http://www.w3.org/2000/svg" />';
const IMAGE_TRACER: OnlineLinkImageTracer = { imagedataToSVG: () => TRACED_SVG };

interface Deferred<T> {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

describe('OnlineLinkArtworkService', () => {
  let optimize: ReturnType<typeof vi.fn<LogoContrastService['optimize']>>;
  let decodePngToImageData: ReturnType<typeof vi.fn<(source: string) => Promise<ImageData>>>;
  let imageTracerLoader: OnlineLinkImageTracerLoader;
  let loadImageTracer: ReturnType<
    typeof vi.fn<(loader: OnlineLinkImageTracerLoader) => Promise<OnlineLinkImageTracer>>
  >;
  let traceImageData: ReturnType<
    typeof vi.fn<(imageData: ImageData, tracer: OnlineLinkImageTracer) => string | undefined>
  >;
  let sampleImageBackground: ReturnType<typeof vi.fn<(imageData: ImageData) => string | undefined>>;

  beforeEach(() => {
    optimize = vi.fn<LogoContrastService['optimize']>(() => Promise.resolve(PRESENTATION));
    decodePngToImageData = vi.fn(() => Promise.resolve(IMAGE_DATA));
    imageTracerLoader = vi.fn(() => Promise.resolve({ default: IMAGE_TRACER }));
    loadImageTracer = vi.fn(() => Promise.resolve(IMAGE_TRACER));
    traceImageData = vi.fn(() => TRACED_SVG);
    sampleImageBackground = vi.fn(() => '#071a2e');

    TestBed.configureTestingModule({
      providers: [
        { provide: LogoContrastService, useValue: { optimize } },
        { provide: DECODE_PNG_TO_IMAGE_DATA, useValue: decodePngToImageData },
        { provide: ONLINE_LINK_IMAGE_TRACER_LOADER, useValue: imageTracerLoader },
        { provide: LOAD_ONLINE_LINK_IMAGE_TRACER, useValue: loadImageTracer },
        { provide: TRACE_IMAGE_DATA, useValue: traceImageData },
        { provide: SAMPLE_IMAGE_BACKGROUND, useValue: sampleImageBackground },
      ],
    });
  });

  afterEach(() => TestBed.resetTestingModule());

  it.each([
    ['GitHub', GITHUB_LOGO],
    ['an unrelated portfolio', PORTFOLIO_LOGO],
  ])('enhances %s logos through the same pipeline', async (_label, logo) => {
    const service = TestBed.inject(OnlineLinkArtworkService);

    await expect(service.enhance(logo, 'dark', new AbortController().signal)).resolves.toEqual({
      presentation: PRESENTATION,
      tracedSvg: TRACED_SVG,
      enhancedSurface: '#071a2e',
    });

    expect(optimize).toHaveBeenCalledExactlyOnceWith(logo, 'dark');
    expect(decodePngToImageData).toHaveBeenCalledExactlyOnceWith(ENHANCED_LOGO.src);
    expect(loadImageTracer).toHaveBeenCalledExactlyOnceWith(imageTracerLoader);
    expect(traceImageData).toHaveBeenCalledExactlyOnceWith(IMAGE_DATA, IMAGE_TRACER);
    expect(sampleImageBackground).toHaveBeenCalledExactlyOnceWith(IMAGE_DATA);
  });

  it('keeps only the optimized presentation when the PNG cannot be decoded', async () => {
    decodePngToImageData.mockRejectedValue(new Error('Invalid PNG'));

    await expect(
      TestBed.inject(OnlineLinkArtworkService).enhance(
        GITHUB_LOGO,
        undefined,
        new AbortController().signal,
      ),
    ).resolves.toEqual({ presentation: PRESENTATION });

    expect(loadImageTracer).not.toHaveBeenCalled();
  });

  it('keeps only the optimized presentation when tracer loading fails', async () => {
    loadImageTracer.mockRejectedValue(new Error('CDN unavailable'));

    await expect(
      TestBed.inject(OnlineLinkArtworkService).enhance(
        GITHUB_LOGO,
        undefined,
        new AbortController().signal,
      ),
    ).resolves.toEqual({ presentation: PRESENTATION });

    expect(traceImageData).not.toHaveBeenCalled();
  });

  it('keeps only the optimized presentation when tracing fails or returns no SVG', async () => {
    traceImageData.mockImplementationOnce(() => {
      throw new Error('Trace failed');
    });

    await expect(
      TestBed.inject(OnlineLinkArtworkService).enhance(
        GITHUB_LOGO,
        undefined,
        new AbortController().signal,
      ),
    ).resolves.toEqual({ presentation: PRESENTATION });

    traceImageData.mockReturnValue(undefined);
    await expect(
      TestBed.inject(OnlineLinkArtworkService).enhance(
        PORTFOLIO_LOGO,
        undefined,
        new AbortController().signal,
      ),
    ).resolves.toEqual({ presentation: PRESENTATION });
    expect(sampleImageBackground).not.toHaveBeenCalled();
  });

  it('uses the presentation background when no opaque surface can be sampled', async () => {
    sampleImageBackground.mockReturnValue(undefined);

    await expect(
      TestBed.inject(OnlineLinkArtworkService).enhance(
        GITHUB_LOGO,
        undefined,
        new AbortController().signal,
      ),
    ).resolves.toEqual({ presentation: PRESENTATION, tracedSvg: TRACED_SVG });
  });

  it('does not decode, trace, or sample logos during server rendering', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });

    await expect(
      TestBed.inject(OnlineLinkArtworkService).enhance(
        GITHUB_LOGO,
        'dark',
        new AbortController().signal,
      ),
    ).resolves.toEqual({ presentation: PRESENTATION });

    expect(optimize).toHaveBeenCalledExactlyOnceWith(GITHUB_LOGO, 'dark');
    expect(decodePngToImageData).not.toHaveBeenCalled();
    expect(loadImageTracer).not.toHaveBeenCalled();
    expect(traceImageData).not.toHaveBeenCalled();
    expect(sampleImageBackground).not.toHaveBeenCalled();
  });

  it('does not trace when optimization leaves the original image unchanged', async () => {
    optimize.mockResolvedValue({ ...PRESENTATION, logo: GITHUB_LOGO });

    await expect(
      TestBed.inject(OnlineLinkArtworkService).enhance(
        GITHUB_LOGO,
        undefined,
        new AbortController().signal,
      ),
    ).resolves.toEqual({ presentation: { ...PRESENTATION, logo: GITHUB_LOGO } });

    expect(decodePngToImageData).not.toHaveBeenCalled();
  });

  it('stops before decoding when cancellation happens during optimization', async () => {
    const optimization = deferred<LogoPresentation>();
    const controller = new AbortController();
    optimize.mockReturnValue(optimization.promise);
    const enhancement = TestBed.inject(OnlineLinkArtworkService).enhance(
      GITHUB_LOGO,
      undefined,
      controller.signal,
    );

    controller.abort();
    optimization.resolve(PRESENTATION);
    await expect(enhancement).resolves.toEqual({ presentation: PRESENTATION });

    expect(decodePngToImageData).not.toHaveBeenCalled();
  });

  it('stops before loading the tracer when cancellation happens during PNG decoding', async () => {
    const decoding = deferred<ImageData>();
    const controller = new AbortController();
    decodePngToImageData.mockReturnValue(decoding.promise);
    const enhancement = TestBed.inject(OnlineLinkArtworkService).enhance(
      GITHUB_LOGO,
      undefined,
      controller.signal,
    );
    await vi.waitFor(() => {
      expect(decodePngToImageData).toHaveBeenCalled();
    });

    controller.abort();
    decoding.resolve(IMAGE_DATA);
    await expect(enhancement).resolves.toEqual({ presentation: PRESENTATION });

    expect(loadImageTracer).not.toHaveBeenCalled();
  });

  it('stops before tracing when cancellation happens during tracer loading', async () => {
    const tracerLoading = deferred<OnlineLinkImageTracer>();
    const controller = new AbortController();
    loadImageTracer.mockReturnValue(tracerLoading.promise);
    const enhancement = TestBed.inject(OnlineLinkArtworkService).enhance(
      GITHUB_LOGO,
      undefined,
      controller.signal,
    );
    await vi.waitFor(() => {
      expect(loadImageTracer).toHaveBeenCalled();
    });

    controller.abort();
    tracerLoading.resolve(IMAGE_TRACER);
    await expect(enhancement).resolves.toEqual({ presentation: PRESENTATION });

    expect(traceImageData).not.toHaveBeenCalled();
  });
});
