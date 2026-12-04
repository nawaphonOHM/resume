import { isPlatformBrowser, NgOptimizedImage } from '@angular/common';
import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  PLATFORM_ID,
  resource,
  signal,
} from '@angular/core';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer } from '@angular/platform-browser';

import { TechnologyIconContrastService } from '../../experience-timeline/technology-icon/service/technology-icon-contrast/technology-icon-contrast.service.ts';
import { ThemeService } from '../../../helper/core/theme.service.ts';
import type { ResumeLink } from '../../../helper/interface/ressume-link/resume-link.interface.ts';
import type { OnlineLinkArtwork } from '../../../helper/interface/online-link-artwork/online-link-artwork.interface.ts';
import { SURFACE_BACKGROUND } from '../../../helper/injection-token/surface-background.ts';
import { ONLINE_LINK_IMAGE_TRACER_LOADER } from '../../../helper/injection-token/prefix/online-link-image-tracer/online-link-image-tracer-loader.function.ts';
import { LOAD_ONLINE_LINK_IMAGE_TRACER } from '../../../helper/injection-token/load-online-link-image-tracer.function.ts';
import type { OptimizedOnlineLinkArtwork } from '../../../helper/interface/optimized-online-link-artwork/optimized-online-link-artwork.interface.ts';
import { IS_SAFE_TRACED_SVG } from '../../../helper/injection-token/prefix/is/is-safe-traced-svg.function.ts';
import { DECODE_PNG_TO_IMAGE_DATA } from '../../../helper/injection-token/decode-png-to-image-data.function.ts';
import { TRACE_IMAGE_DATA } from '../../../helper/injection-token/trace-image-data.function.ts';
import { SAMPLE_IMAGE_BACKGROUND } from '../../../helper/injection-token/sample-image-background.function.ts';

/** Renders one accessible external destination with its logo or a generic link mark. */
@Component({
  selector: 'app-online-link-icon',
  imports: [NgOptimizedImage, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  providers: [MatIconRegistry],
  templateUrl: './online-link-icon.html',
  styleUrl: './online-link-icon.scss',
})
export class OnlineLinkIcon {
  /** Destination and optional decorative logo displayed by this icon link. */
  readonly link = input.required<ResumeLink>();
  readonly isGitHubLink = computed(() => this.link().label.trim().toLowerCase() === 'github');

  private readonly surfaceBackground = inject(SURFACE_BACKGROUND);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly imageTracerLoader = inject(ONLINE_LINK_IMAGE_TRACER_LOADER);
  private readonly decodePngToImageData = inject(DECODE_PNG_TO_IMAGE_DATA);
  private readonly loadImageTracer = inject(LOAD_ONLINE_LINK_IMAGE_TRACER);
  private readonly traceImageData = inject(TRACE_IMAGE_DATA);
  private readonly sampleImageBackground = inject(SAMPLE_IMAGE_BACKGROUND);
  private readonly nextIconNameIndex = signal(0);
  private readonly isSafeTracedSvg = inject(IS_SAFE_TRACED_SVG);

  private readonly contrastService = inject(TechnologyIconContrastService);
  private readonly theme = inject(ThemeService, { optional: true });
  private readonly surfaceTone = computed<'light' | 'dark' | undefined>(() =>
    this.theme ? (this.theme.isDark() ? 'dark' : 'light') : undefined,
  );
  /**
   * Builds enhanced artwork in order: optimize, decode, load the tracer, trace, then register.
   * Failed or stale enhancements leave the SVG unset so `artwork` can retain its original-logo fallback.
   */
  private readonly optimizedPresentation = resource({
    params: () => {
      const logo = this.link().logo;
      return logo ? { logo, tone: this.surfaceTone() } : undefined;
    },
    loader: async ({
      params: { logo, tone },
      abortSignal,
    }): Promise<OptimizedOnlineLinkArtwork> => {
      const presentation = await this.contrastService.optimize(logo, tone);
      const isCurrentRequest = () =>
        !abortSignal.aborted && this.link().logo === logo && this.surfaceTone() === tone;
      // Optimization can finish after the selected logo changes; stop stale work before loading the CDN module.
      if (!this.isBrowser || presentation.logo.src === logo.src || !isCurrentRequest()) {
        return { presentation };
      }

      // Tracing is optional enhancement work; every unsuccessful path preserves the presentation fallback.
      try {
        const imageData = await this.decodePngToImageData(presentation.logo.src);
        // Decoding is asynchronous, so discard this run before it can trigger a needless remote import.
        if (!isCurrentRequest()) {
          return { presentation };
        }

        const imageTracer = await this.loadImageTracer(this.imageTracerLoader);
        // The CDN load may outlive this logo selection; stale work must never reach tracing or registration.
        if (!isCurrentRequest()) {
          return { presentation };
        }

        const svg = this.traceImageData(imageData, imageTracer);
        if (!svg || !isCurrentRequest()) {
          return { presentation };
        }

        const enhancedSurface = this.sampleImageBackground(imageData);
        const svgIcon = this.registerSvgIcon(svg);
        return svgIcon ? { presentation, svgIcon, enhancedSurface } : { presentation };
      } catch {
        return { presentation };
      }
    },
  });
  /** Tracks source-image failures independently; a failed enhancement must not hide valid original art. */
  private readonly originalArtworkFailed = linkedSignal({
    source: () => this.link().logo,
    computation: () => false,
  });
  /** Resets with the source logo so a new enhancement attempt does not inherit an old image failure. */
  private readonly enhancedArtworkFailed = linkedSignal({
    source: () => this.link().logo,
    computation: () => false,
  });

  /**
   * Chooses the visible artwork in fallback-first order.
   *
   * @remarks
   * Missing or failed original artwork yields no image; otherwise the original is used until a
   * distinct enhanced image is ready, and an enhanced-image failure falls back to the original.
   */
  readonly artwork = computed<OnlineLinkArtwork | undefined>(() => {
    const original = this.link().logo;
    if (!original || this.originalArtworkFailed()) {
      return undefined;
    }

    const originalSurface = this.surfaceBackground[original.surface];
    const fallback: OnlineLinkArtwork = {
      original,
      originalSurface,
      enhancedSurface: originalSurface,
    };
    const optimized: OptimizedOnlineLinkArtwork | undefined = this.optimizedPresentation.hasValue()
      ? this.optimizedPresentation.value()
      : undefined;

    if (!optimized?.svgIcon || optimized.presentation.logo.src === original.src) {
      return fallback;
    }

    return {
      ...fallback,
      svgIcon: optimized.svgIcon,
      enhancedSurface: optimized.enhancedSurface ?? optimized.presentation.backgroundColor,
    };
  });

  /** True while a visible original logo is still being enhanced in the browser. */
  readonly isEnhancing = computed(
    () =>
      this.isBrowser &&
      !!this.link().logo &&
      !this.originalArtworkFailed() &&
      this.optimizedPresentation.isLoading(),
  );

  private onOriginalArtworkError(): void {
    this.originalArtworkFailed.set(true);
  }

  /**
   * Registers only SVG that passes `IS_SAFE_TRACED_SVG` before calling `bypassSecurityTrustHtml`.
   * This bypasses Angular's sanitizer, so unvalidated tracer output must never reach it.
   * `MatIcon` reloads only when its `svgIcon` name changes, so alternating names forces a fresh registry lookup.
   */
  private registerSvgIcon(svg: string): string | undefined {
    if (!this.isBrowser || !this.isSafeTracedSvg(svg)) {
      return undefined;
    }

    const suffix = this.nextIconNameIndex() === 0 ? 'a' : 'b';
    const name = `online-link-enhanced-${suffix}`;
    try {
      this.iconRegistry.addSvgIconLiteral(name, this.sanitizer.bypassSecurityTrustHtml(svg));
      this.nextIconNameIndex.update((index) => 1 - index);
      return name;
    } catch {
      return undefined;
    }
  }
}
