import {
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  effect,
  inject,
  linkedSignal,
  signal,
  type WritableSignal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';

import { ResumeDataService } from '../../helper/core/resume-data.service.ts';
import { CardShineDirective } from '../../helper/directive/card-shine/card-shine.directive.ts';
import { CLOCK_UPDATE_INTERVAL_MS } from '../../helper/injection-token/clock-update-interval-ms.variable.ts';
import {
  HERO_CAROUSEL_AUTO_ADVANCE_MS,
  HERO_CAROUSEL_PROGRESS_TICK_MS,
} from '../../helper/injection-token/hero-carousel-auto-advance-ms.variable.ts';
import { statusColorForUtcPlusSeven } from '../../helper/injection-token/prefix/status/status-color-for-utc-plus-seven.function.ts';
import { heroClockTransitionPicker } from '../../helper/injection-token/prefix/hero-clock/hero-clock-transition-picker.variable.ts';
import { calculateStatusLuminance } from '../../helper/injection-token/prefix/status/status-luminance.function.ts';
import { calculateHeroCodePosition } from '../../helper/injection-token/prefix/hero-code/hero-code-position.function.ts';
import { FaviconService } from '../../helper/core/favicon.service.ts';
import type { HeroCodeOrbitPositions } from '../../helper/interface/hero-code-orbit-positions/hero-code-orbit-positions.interface.ts';
import type { HeroTrackSlide } from '../../helper/interface/hero-track-slide/hero-track-slide.interface.ts';
import type { CardShineSide } from '../../helper/type/card-shine-side.type.ts';
import { statusFaviconForStatusColor } from '../../helper/injection-token/prefix/status/status-favicon-for-status-color.function.ts';
import { HeroCarouselControls } from './hero-carousel-controls/hero-carousel-controls.ts';
import { HeroControlsDock } from './hero-controls-dock/hero-controls-dock.ts';
import { HeroPanelDirective } from './directive/hero-panel.directive.ts';
import { HeroTabPanelRegistry } from './service/hero-tab-panel-registry.service.ts';
import { HeroIntroSlide } from './hero-intro-slide/hero-intro-slide.ts';
import { HeroSummaryCard } from './hero-summary-card/hero-summary-card.ts';
import { HERO_EDGE_CLONE_COUNT } from '../../helper/injection-token/hero-edge-clone-count.variable.ts';

/**
 * Hero section component presenting the candidate introduction and professional summary in an
 * accessible endless filmstrip with animated orbital code badges, live Bangkok availability, and contact actions.
 *
 * ### Dual-Rate Temporal Architecture
 * The component coordinates three asynchronous timing subsystems:
 * 1. **Discrete Clock Loop (1 Hz)**: Runs on a `setInterval` timer governed by `CLOCK_UPDATE_INTERVAL_MS`
 *    (default: 1000ms). Updates `currentInstant` and flips `isTickAlternate`; one transition is randomly
 *    selected per component instance from `HERO_CLOCK_TRANSITIONS`, while the alternating classes retrigger
 *    the clock's CSS animation on each second boundary.
 * 2. **Carousel Progress Loop**: Updates the active slide progress at `HERO_CAROUSEL_PROGRESS_TICK_MS`
 *    intervals, pauses while the visitor engages with the carousel, and advances after
 *    `HERO_CAROUSEL_AUTO_ADVANCE_MS`.
 * 3. **Continuous Physics Animation Loop (60/120 Hz)**: Driven by `requestAnimationFrame` and
 *    anchored against high-resolution timer baseline `performance.now()`. Initial orbital starter coordinates
 *    are established at component instantiation using current Unix time in seconds ($t_{\text{unixStart}} = \text{Date.now()} / 1000$),
 *    and subsequent continuous updates evaluate $t = t_{\text{unixStart}} + t_{\text{elapsed}}$ (where $t_{\text{elapsed}} = (t_{\text{current}} - t_{\text{start}}) / 1000$) to compute:
 *    - Signal updates for luminance and orbital coordinates are consumed by template style bindings.
 *    - Harmonic luminance pulsation: $L(t_{\text{elapsed}}) = \text{clamp}(0.5 + A \cos(\omega t_{\text{elapsed}} + \phi), 0, 1)$
 *    - Circular orbital badge paths:
 *      - Left: $\theta_{\text{left}}(t) = \omega \cdot \frac{r_{\text{right}}}{r_{\text{left}}} \cdot t$, $x_{\text{left}}(t) = r_{\text{left}} \cos(\theta_{\text{left}}(t))$, $y_{\text{left}}(t) = r_{\text{left}} \sin(\theta_{\text{left}}(t))$
 *      - Right: $\theta_{\text{right}}(t) = \omega \cdot t$, $x_{\text{right}}(t) = r_{\text{right}} \cos(\theta_{\text{right}}(t))$, $y_{\text{right}}(t) = r_{\text{right}} \sin(\theta_{\text{right}}(t))$
 *
 * ### Reactive State Coordination
 * - Derives availability status (`statusColor`) via `statusColorForUtcPlusSeven(currentInstant)`.
 * - Synchronizes the browser tab favicon reactively via `effect()` and `FaviconService`.
 * - Cleans up all active timer intervals and animation frame requests via `DestroyRef.onDestroy`.
 */
@Component({
  selector: 'ohm-hero-section',
  imports: [
    MatTabsModule,
    HeroCarouselControls,
    HeroControlsDock,
    HeroPanelDirective,
    CardShineDirective,
    HeroIntroSlide,
    HeroSummaryCard,
  ],
  templateUrl: './hero-section.html',
  styleUrl: './hero-section.scss',
  providers: [HeroTabPanelRegistry],
})
export class HeroSection {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly currentInstant = signal(new Date());
  private readonly clockUpdateIntervalMs = inject(CLOCK_UPDATE_INTERVAL_MS);
  private readonly carouselDurationMs = inject(HERO_CAROUSEL_AUTO_ADVANCE_MS);
  private readonly carouselProgressTickMs = inject(HERO_CAROUSEL_PROGRESS_TICK_MS);
  private readonly statusColorForUtcPlusSeven = inject(statusColorForUtcPlusSeven);
  private readonly calculateStatusLuminanceFn = inject(calculateStatusLuminance);
  private readonly calculateHeroCodePositionFn = inject(calculateHeroCodePosition);
  private readonly faviconService = inject(FaviconService);
  private readonly statusFaviconForStatusColor = inject(statusFaviconForStatusColor);
  private readonly theDocument = inject(DOCUMENT);

  /** Transition style selected once for this component instance. */
  protected readonly clockTransition = inject(heroClockTransitionPicker)();

  private readonly resumeData = inject(ResumeDataService);

  /** Complete profile supplying the candidate identity and public contact details. */
  protected readonly profile = this.resumeData.profile;

  private readonly heroEdgeCloneCount = inject(HERO_EDGE_CLONE_COUNT);

  protected readonly slideCount = computed(() => (this.profile()?.summary.length ?? 0) + 1);
  protected readonly leadingClones = computed(() =>
    this.cloneIndexes(-this.heroEdgeCloneCount, this.heroEdgeCloneCount),
  );
  private readonly trailingClones = computed(() =>
    this.cloneIndexes(0, this.heroEdgeCloneCount + 1),
  );
  /** Every rendered track slide in order: leading clones, real slides, then trailing clones. */
  protected readonly trackSlides = computed<readonly HeroTrackSlide[]>(() => [
    ...this.leadingClones().map((slide, offset) => ({
      key: `leading-${offset.toString()}`,
      slide,
      isClone: true,
    })),
    ...Array.from({ length: this.slideCount() }, (_, slide) => ({
      key: `slide-${slide.toString()}`,
      slide,
      isClone: false,
    })),
    ...this.trailingClones().map((slide, offset) => ({
      key: `trailing-${offset.toString()}`,
      slide,
      isClone: true,
    })),
  ]);
  protected readonly activeIndex = linkedSignal<number, number>({
    source: this.slideCount,
    computation: (slideCount, previous) => Math.min(previous?.value ?? 0, slideCount - 1),
  });
  protected readonly trackPosition = linkedSignal(() => this.activeIndex());
  private readonly centerTrackIndex = computed(
    () => this.trackPosition() + this.leadingClones().length,
  );
  protected readonly isSnapping = signal(false);
  protected readonly isPlaying = signal(true);
  protected readonly isHovered = signal(false);
  protected readonly hasFocusWithin = signal(false);
  private readonly prefersReducedMotion = signal(false);
  private readonly elapsedMs = signal(0);

  protected readonly hasControls = computed(() => (this.profile()?.summary.length ?? 0) > 0);
  protected readonly isRunning = computed(
    () => this.hasControls() && this.isPlaying() && !this.isHovered() && !this.hasFocusWithin(),
  );
  protected readonly progress = computed(() =>
    Math.min(this.elapsedMs() / this.carouselDurationMs, 1),
  );

  /** Slide indexes (0 = intro, k = summary k) for a cyclic run starting at `start`. */
  private cloneIndexes(start: number, length: number): readonly number[] {
    const count = this.slideCount();
    if (count < 2) {
      return [];
    }

    return Array.from({ length }, (_, offset) => (((start + offset) % count) + count) % count);
  }

  protected peekShineSide(index: number): CardShineSide | null {
    const centerIndex = this.centerTrackIndex();
    if (index === centerIndex - 1) {
      return 'right';
    }
    if (index === centerIndex + 1) {
      return 'left';
    }
    return null;
  }

  /** Alternates on each clock tick to re-trigger the clock's CSS update classes. */
  protected readonly isTickAlternate = signal(false);

  /** Availability color for the same current instant as the visible UTC+7 clock. */
  protected readonly statusColor = computed(() =>
    this.statusColorForUtcPlusSeven(this.currentInstant()),
  );

  /** Oscillating luminance level of the availability status indicator. */
  protected readonly statusLuminance = signal(this.calculateStatusLuminanceFn(0));

  /** Orbital coordinates for both hero code badges. */
  protected readonly codePositions: WritableSignal<HeroCodeOrbitPositions>;

  /**
   * Initializes reactive status effects, sets initial starter orbital code badge positions
   * based on the current Unix epoch timestamp in seconds (`unixStartSeconds = Date.now() / 1000`), and registers
   * DOM-dependent timer and animation loops after the initial client-side render (advancing continuous animation
   * as `unixAnimationSeconds = unixStartSeconds + elapsedSeconds`), releasing all resources upon component destruction.
   */
  constructor() {
    const unixStartSeconds = Date.now() / 1000;

    this.codePositions = signal(this.calculateHeroCodePositionFn(unixStartSeconds));

    // Reactively update the browser favicon whenever the computed availability status color changes
    effect(() => {
      this.faviconService.setFavicon(this.statusFaviconForStatusColor(this.statusColor()));
    });

    // Defer DOM/Window-dependent timers and requestAnimationFrame until after initial client render
    afterNextRender(() => {
      const browserWindow = this.theDocument.defaultView;
      if (!browserWindow) {
        return;
      }

      if (
        typeof browserWindow.matchMedia === 'function' &&
        browserWindow.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        this.prefersReducedMotion.set(true);
        this.isPlaying.set(false);
      }

      // 1. Discrete clock ticker: updates time instant and toggles animation state every second
      const intervalId = browserWindow.setInterval(() => {
        this.currentInstant.set(new Date());
        this.isTickAlternate.update((v) => !v);
      }, this.clockUpdateIntervalMs);

      const carouselIntervalId = this.hasControls()
        ? browserWindow.setInterval(() => {
            if (!this.isRunning()) {
              return;
            }

            const nextElapsedMs = this.elapsedMs() + this.carouselProgressTickMs;
            if (nextElapsedMs >= this.carouselDurationMs) {
              this.advance();
              return;
            }

            this.elapsedMs.set(nextElapsedMs);
          }, this.carouselProgressTickMs)
        : undefined;

      let animationFrameId: number;
      // Capture high-resolution millisecond timestamp baseline for smooth delta-time kinematics
      const startTimestamp = performance.now();

      // 2. High-frequency continuous physics loop running on every display refresh (e.g. 60Hz/120Hz)
      const animateHeroVisuals = (currentTimestamp: DOMHighResTimeStamp) => {
        // Compute continuous elapsed time in seconds: t = (t_current - t_start) / 1000
        const elapsedSeconds = (currentTimestamp - startTimestamp) / 1000;
        const unixAnimationSeconds = unixStartSeconds + elapsedSeconds;

        // Update harmonic luminance oscillation signal
        this.statusLuminance.set(this.calculateStatusLuminanceFn(elapsedSeconds));

        // Update 2D orbital trajectory coordinates for both floating code badges
        this.codePositions.set(this.calculateHeroCodePositionFn(unixAnimationSeconds));

        // Schedule next animation frame if the window environment remains active
        if (this.theDocument.defaultView) {
          animationFrameId = this.theDocument.defaultView.requestAnimationFrame(animateHeroVisuals);
        }
      };

      // Kick off the initial animation loop frame
      animationFrameId = browserWindow.requestAnimationFrame(animateHeroVisuals);

      // Teardown lifecycle listener: clear interval and cancel pending animation frame to prevent leaks
      this.destroyRef.onDestroy(() => {
        browserWindow.clearInterval(intervalId);
        if (carouselIntervalId !== undefined) {
          browserWindow.clearInterval(carouselIntervalId);
        }
        browserWindow.cancelAnimationFrame(animationFrameId);
      });
    });
  }

  protected select(index: number): void {
    const wrapsForward =
      index === 0 &&
      this.slideCount() > 1 &&
      this.activeIndex() === this.slideCount() - 1 &&
      !this.prefersReducedMotion();
    this.isSnapping.set(false);
    this.activeIndex.set(index);
    if (wrapsForward) {
      this.trackPosition.set(this.slideCount());
    }
    this.elapsedMs.set(0);
  }

  protected onTrackTransitionEnd(event: TransitionEvent): void {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== 'transform' ||
      this.trackPosition() !== this.slideCount()
    ) {
      return;
    }

    this.isSnapping.set(true);
    this.trackPosition.set(0);
  }

  protected onFocusOut(event: FocusEvent): void {
    const currentTarget = event.currentTarget;
    if (
      !(currentTarget instanceof Element) ||
      !currentTarget.contains(event.relatedTarget as Node | null)
    ) {
      this.hasFocusWithin.set(false);
    }
  }

  private advance(): void {
    this.select((this.activeIndex() + 1) % this.slideCount());
  }
}
