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

import { ThemeService } from '../../../helper/core/theme.service.ts';
import type { ResumeLink } from '../../../helper/interface/ressume-link/resume-link.interface.ts';
import type { OnlineLinkArtwork } from '../../../helper/interface/online-link-artwork/online-link-artwork.interface.ts';
import type { OnlineLinkEnhancement } from '../../../helper/interface/optimized-online-link-artwork/optimized-online-link-artwork.interface.ts';
import { SURFACE_BACKGROUND } from '../../../helper/injection-token/surface-background.ts';
import { IS_SAFE_TRACED_SVG } from '../../../helper/injection-token/prefix/is/is-safe-traced-svg.function.ts';
import { OnlineLinkArtworkService } from './online-link-artwork.service.ts';

type RegisteredOnlineLinkArtwork = Omit<OnlineLinkEnhancement, 'tracedSvg'> & {
  readonly svgIcon?: string;
};

/** Renders one accessible external destination with its logo or a generic link mark. */
@Component({
  selector: 'ohm-online-link-icon',
  imports: [NgOptimizedImage, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  providers: [MatIconRegistry],
  templateUrl: './online-link-icon.html',
  styleUrl: './online-link-icon.scss',
})
export class OnlineLinkIcon {
  /** Destination and optional decorative logo displayed by this icon link. */
  readonly link = input.required<ResumeLink>();

  private readonly surfaceBackground = inject(SURFACE_BACKGROUND);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly nextIconNameIndex = signal(0);
  private readonly isSafeTracedSvg = inject(IS_SAFE_TRACED_SVG);

  private readonly onlineLinkArtworkService = inject(OnlineLinkArtworkService);
  private readonly theme = inject(ThemeService, { optional: true });
  private readonly surfaceTone = computed<'light' | 'dark' | undefined>(() =>
    this.theme ? (this.theme.isDark() ? 'dark' : 'light') : undefined,
  );
  /**
   * Builds enhanced artwork through the pipeline, then registers only a current, validated SVG.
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
    }): Promise<RegisteredOnlineLinkArtwork> => {
      const enhancement = await this.onlineLinkArtworkService.enhance(logo, tone, abortSignal);
      const isCurrentRequest = () =>
        !abortSignal.aborted && this.link().logo === logo && this.surfaceTone() === tone;
      const { tracedSvg, ...artwork } = enhancement;
      // The pipeline can finish after the selected logo changes; stale or server-side SVG is never registered.
      if (!this.isBrowser || !tracedSvg || !isCurrentRequest()) {
        return artwork;
      }

      const svgIcon = this.registerSvgIcon(tracedSvg);
      return svgIcon ? { ...artwork, svgIcon } : artwork;
    },
  });
  /** Tracks source-image failures independently; a failed enhancement must not hide valid original art. */
  private readonly originalArtworkFailed = linkedSignal({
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
    const optimized: RegisteredOnlineLinkArtwork | undefined = this.optimizedPresentation.hasValue()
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
