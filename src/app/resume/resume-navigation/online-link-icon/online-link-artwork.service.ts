import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service } from '@angular/core';

import { LogoContrastService } from '../../../helper/core/logo-contrast.service.ts';
import type { BrandLogo } from '../../../helper/interface/brand-logo/brand-logo.interface.ts';
import type { CardSurface } from '../../../helper/interface/card-surface/card-surface.interface.ts';
import type { OnlineLinkEnhancement } from '../../../helper/interface/optimized-online-link-artwork/optimized-online-link-artwork.interface.ts';
import { DECODE_PNG_TO_IMAGE_DATA } from '../../../helper/injection-token/decode-png-to-image-data.function.ts';
import { LOAD_ONLINE_LINK_IMAGE_TRACER } from '../../../helper/injection-token/load-online-link-image-tracer.function.ts';
import { SAMPLE_IMAGE_BACKGROUND } from '../../../helper/injection-token/sample-image-background.function.ts';
import { ONLINE_LINK_IMAGE_TRACER_LOADER } from '../../../helper/injection-token/prefix/online-link-image-tracer/online-link-image-tracer-loader.function.ts';
import { TRACE_IMAGE_DATA } from '../../../helper/injection-token/trace-image-data.function.ts';

/** Produces optional traced artwork for an optimized online-link logo. */
@Service()
export class OnlineLinkArtworkService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly contrastService = inject(LogoContrastService);
  private readonly decodePngToImageData = inject(DECODE_PNG_TO_IMAGE_DATA);
  private readonly imageTracerLoader = inject(ONLINE_LINK_IMAGE_TRACER_LOADER);
  private readonly loadImageTracer = inject(LOAD_ONLINE_LINK_IMAGE_TRACER);
  private readonly traceImageData = inject(TRACE_IMAGE_DATA);
  private readonly sampleImageBackground = inject(SAMPLE_IMAGE_BACKGROUND);

  /** Optimizes, decodes, and traces a logo without registering rendering-specific SVG icons. */
  async enhance(
    logo: BrandLogo,
    tone: CardSurface['tone'] | undefined,
    abortSignal: AbortSignal,
  ): Promise<OnlineLinkEnhancement> {
    const presentation = await this.contrastService.optimize(logo, tone);
    const fallback: OnlineLinkEnhancement = { presentation };
    const isAborted = () => abortSignal.aborted;

    if (isAborted() || !this.isBrowser || presentation.logo.src === logo.src) {
      return fallback;
    }

    try {
      const imageData = await this.decodePngToImageData(presentation.logo.src);
      if (isAborted()) {
        return fallback;
      }

      const imageTracer = await this.loadImageTracer(this.imageTracerLoader);
      if (isAborted()) {
        return fallback;
      }

      const tracedSvg = this.traceImageData(imageData, imageTracer);
      if (isAborted() || !tracedSvg) {
        return fallback;
      }

      const enhancedSurface = this.sampleImageBackground(imageData);
      if (isAborted()) {
        return fallback;
      }

      return enhancedSurface
        ? { presentation, tracedSvg, enhancedSurface }
        : { presentation, tracedSvg };
    } catch {
      return fallback;
    }
  }
}
