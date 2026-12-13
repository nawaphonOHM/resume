import { ScrollDispatcher, ViewportRuler } from '@angular/cdk/scrolling';
import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  ErrorHandler,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom, merge } from 'rxjs';

import { ThemeService } from '../../helper/core/theme.service';
import { EducationSection } from '../education-section/education-section';
import { ExperienceTimeline } from '../experience-timeline/experience-timeline';
import { HeroSection } from '../hero-section/hero-section';
import { ProfileSidebar } from '../profile-sidebar/profile-sidebar';
import { ResumeFooter } from '../resume-footer/resume-footer';
import { ResumeNavigation } from '../resume-navigation/resume-navigation';
import { provideResumeNavigationStrategies } from '../resume-navigation/strategy/injection-token/resume-navigation-strategies.ts';
import { ResumeNavigationStrategySelector } from '../resume-navigation/strategy/service/resume-navigation-strategy-selector.service.ts';
import type { ResumeSectionId } from '../../helper/type/resume-section-id.type.ts';
import { RESUME_SECTIONS } from '../../helper/injection-token/prefix/resume/resume-sections.variable.ts';
import { ResumeDataService } from '../../helper/core/resume-data.service.ts';
import { ResumePdfConfirmDialog } from './dialog/resume-pdf-confirm-dialog/resume-pdf-confirm-dialog.ts';
import { ResumePdfService } from './service/resume-pdf/resume-pdf.service.ts';
import { VIEWPORT_EVENT_THROTTLE_MS } from '../../helper/injection-token/viewport-event-throttle-ms.variable.ts';
import { SECTION_ACTIVATION_RATIO } from '../../helper/injection-token/section-activation-ratio.variable.ts';
import type { ResumePdfConfirmDialogResult } from '../../helper/type/resume-pdf-confirm-dialog-result.type.ts';

/**
 * Composes the canonical résumé and coordinates navigation, theme, and streaming PDF download.
 *
 * @remarks
 * ### Viewport Section Spy Architecture
 * Tracks user scroll position and responsive navigation using an activation scanline model.
 * Combines URL anchor fragments (`ActivatedRoute.fragment`) with throttled scroll and resize streams
 * (`ScrollDispatcher.scrolled` and `ViewportRuler.change`).
 *
 * ### Activation Scanline Algorithm
 * The active section is determined by projecting a virtual scanline at a fixed ratio from the top
 * of the visible viewport:
 * ```
 * scanline = viewport.top + (viewport.height * sectionActivationRatio)
 * ```
 * Sections are evaluated for collision with the scanline, falling back to minimum Euclidean distance
 * to ensure continuous active-state feedback across boundaries and tall viewport sizes.
 *
 * ### Print Lifecycle & PDF Streaming
 * - **Print Interception**: Intercepts `window:beforeprint` to force eager rendering of all deferred section
 *   components (`renderAllSections.set(true)`).
 * - **PDF Download Stream**: Executes asynchronous HTTP event streaming with live progress reporting,
 *   handling missing remote assets via an accessible confirmation dialog.
 */
@Component({
  selector: 'ohm-resume-page',
  imports: [
    EducationSection,
    ExperienceTimeline,
    HeroSection,
    MatProgressBar,
    MatProgressSpinner,
    ProfileSidebar,
    ResumeFooter,
    ResumeNavigation,
    RouterLink,
  ],
  providers: [
    ResumeDataService,
    ResumeNavigationStrategySelector,
    provideResumeNavigationStrategies(),
  ],
  templateUrl: './resume-page.html',
  styleUrl: './resume-page.scss',
  host: {
    '(window:beforeprint)': 'prepareForNativePrint()',
  },
})
export default class ResumePage {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly errorHandler = inject(ErrorHandler);
  private readonly resumePdfService = inject(ResumePdfService);
  private readonly scrollDispatcher = inject(ScrollDispatcher);
  private readonly themeService = inject(ThemeService);
  private readonly viewportRuler = inject(ViewportRuler);
  private readonly sections = inject(RESUME_SECTIONS);
  private readonly viewportEventThrottleMs = inject(VIEWPORT_EVENT_THROTTLE_MS);
  private readonly sectionActivationRatio = inject(SECTION_ACTIVATION_RATIO);
  private readonly resumeDataService = inject(ResumeDataService);

  /** Whether all résumé data has resolved successfully. */
  protected readonly isReady = this.resumeDataService.isReady;

  /** Whether resume data resources are currently being fetched. */
  protected readonly isLoading = this.resumeDataService.isLoading;

  /** Whether an error occurred loading resume data resources. */
  protected readonly hasError = this.resumeDataService.hasError;

  /** Section currently represented as active in responsive navigation. */
  private readonly activeSection = signal<ResumeSectionId>('about');

  /** Availability of the remote PDF asset for download. */
  private readonly downloadAvailable = this.resumePdfService.isAvailable;

  /** Whether one user-triggered PDF download request is currently running. */
  private readonly downloadPending = signal(false);

  /** Current download progress percentage (0..100) or null if indeterminate/idle. */
  private readonly downloadProgress = signal<number | null>(null);

  /** Forces every post-hero boundary to render when a later app-controlled action requires it. */
  private readonly renderAllSections = signal(false);

  /** Template-facing reference to the theme service's selected preference. */
  private readonly theme = this.themeService.theme;

  /** Synchronizes routed fragments immediately and defers viewport tracking until initial render. */
  constructor() {
    this.activatedRoute.fragment.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((fragment) => {
      if (this.isSectionId(fragment)) {
        this.activeSection.set(fragment);
      }
    });

    afterNextRender(() => {
      merge(
        this.scrollDispatcher.scrolled(this.viewportEventThrottleMs),
        this.viewportRuler.change(this.viewportEventThrottleMs),
      )
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          this.updateActiveSection();
        });
    });
  }

  /** Delegates explicit theme switching and persistence to the theme service. */
  private toggleTheme(): void {
    this.themeService.toggle();
  }

  /** Triggers reload across all résumé data endpoints after error. */
  protected reloadResumeData(): void {
    this.resumeDataService.reloadAll();
  }

  /**
   * Starts loading all deferred content as a best effort before a native print dialog opens.
   *
   * @remarks
   * Setting `renderAllSections` to `true` forces all lazy `@defer` section blocks and virtualized
   * content containers to render immediately into the DOM so the browser's print layout engine
   * captures the complete resume rather than unrendered placeholder boundaries.
   */
  private prepareForNativePrint(): void {
    this.renderAllSections.set(true);
  }

  /**
   * Streams the PDF once per request while preserving retry behavior after any outcome.
   *
   * @remarks
   * ### Execution Flow
   * 1. **Single-Flight Lock**: Guards against concurrent invocations using `downloadPending()`.
   * 2. **Pre-flight Availability Check**: If `downloadAvailable()` is `false`, prompts the user with an
   *    accessible alert dialog (`ResumePdfConfirmDialog`) to confirm whether to proceed despite the missing asset.
   * 3. **Progress Streaming**: Invokes `ResumePdfService.download` with a progress callback that updates
   *    `downloadProgress` (0..100) for UI spinner binding.
   * 4. **Cleanup & Error Handling**: Resets pending and progress state in a `finally` block, routing unexpected
   *    exceptions to `ErrorHandler`.
   */
  private async downloadResume(): Promise<void> {
    if (this.downloadPending()) {
      return;
    }

    if (this.downloadAvailable() === false) {
      const dialogRef = this.dialog.open<
        ResumePdfConfirmDialog,
        undefined,
        ResumePdfConfirmDialogResult
        // Keep this partial so MatDialog can merge MAT_DIALOG_DEFAULT_OPTIONS, including panelClass.
        // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment -- Preserve injected defaults.
      >(ResumePdfConfirmDialog, {
        role: 'alertdialog',
        disableClose: true,
      });
      const confirmed = await firstValueFrom(dialogRef.afterClosed());
      if (!confirmed) {
        return;
      }
    }

    this.downloadPending.set(true);
    this.downloadProgress.set(null);
    try {
      await this.resumePdfService.download((progress) => {
        this.downloadProgress.set(progress);
      });
    } catch (error: unknown) {
      this.errorHandler.handleError(error);
    } finally {
      this.downloadPending.set(false);
      this.downloadProgress.set(null);
    }
  }

  /**
   * Re-queries registered sections so deferred replacements participate immediately, then selects
   * the visible section containing the activation line or whose top is nearest to it.
   *
   * @remarks
   * ### Algorithmic Steps
   * 1. **Scanline Calculation**:
   *    Projects a virtual horizontal line across the viewport:
   *    ```
   *    activationLine = viewport.top + (viewport.height * sectionActivationRatio)
   *    ```
   * 2. **Bounding Box Collection & Frustum Culling**:
   *    Iterates through registered `RESUME_SECTIONS`, queries their DOM elements, and computes
   *    document-relative coordinates:
   *    ```
   *    top = viewport.top + bounds.top
   *    bottom = viewport.top + bounds.bottom
   *    ```
   *    A section is deemed visible if its vertical span intersects the current viewport:
   *    ```
   *    bottom > viewport.top && top < viewport.bottom
   *    ```
   * 3. **Collision Detection & Nearest-Neighbor Fallback**:
   *    - **Direct Intersection**: Selects the section spanning across the scanline:
   *      ```
   *      top <= activationLine && bottom >= activationLine
   *      ```
   *    - **Distance Sorting**: If no section directly intersects the scanline (e.g. during rapid scrolling
   *      or in interstitial spacing), sorts visible sections by absolute distance $|top - activationLine|$
   *      and selects the nearest one.
   * 4. **Signal Update**: Sets `activeSection` signal to update navigation UI highlights.
   */
  private updateActiveSection(): void {
    const viewport = this.viewportRuler.getViewportRect();
    const activationLine = viewport.top + viewport.height * this.sectionActivationRatio;
    const visibleSections: {
      readonly id: ResumeSectionId;
      readonly top: number;
      readonly bottom: number;
    }[] = [];

    for (const section of this.sections) {
      const element = this.document.getElementById(section.id);

      if (!element) {
        continue;
      }

      const bounds = element.getBoundingClientRect();
      const top = viewport.top + bounds.top;
      const bottom = viewport.top + bounds.bottom;

      if (bottom > viewport.top && top < viewport.bottom) {
        visibleSections.push({ id: section.id, top, bottom });
      }
    }

    if (visibleSections.length === 0) {
      return;
    }

    const activeSection =
      visibleSections.find(
        ({ top, bottom }) => top <= activationLine && bottom >= activationLine,
      ) ??
      visibleSections.sort(
        (first, second) =>
          Math.abs(first.top - activationLine) - Math.abs(second.top - activationLine),
      )[0];

    this.activeSection.set(activeSection.id);
  }

  /** @returns Whether a fragment value belongs to the shared section registry. */
  private isSectionId(value: string | null | undefined): value is ResumeSectionId {
    return this.sections.some((section) => section.id === value);
  }
}
