import { NgComponentOutlet } from '@angular/common';
import { computed, Component, forwardRef, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';

import type { ResumeTheme } from '../../helper/type/resume-theme.type.ts';
import type { ResumeSectionId } from '../../helper/type/resume-section-id.type.ts';
import { RESUME_SECTIONS } from '../../helper/injection-token/prefix/resume/resume-sections.variable.ts';
import { ResumeDataService } from '../../helper/core/resume-data.service.ts';
import { OnlineLinkIcon } from './online-link-icon/online-link-icon.ts';
import { ResumeNavigationContext } from './strategy/context/resume-navigation-context.ts';
import { ResumeNavigationStrategySelector } from './strategy/service/resume-navigation-strategy-selector.service.ts';
/**
 * Renders responsive section links and résumé-level theme and download controls.
 *
 * @remarks Section anchors delegate fragment URL, history, and scroll behavior to the Router. The
 * parent supplies active styling from routed fragments and observed viewport sections.
 */
@Component({
  selector: 'ohm-resume-navigation',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatTooltipModule,
    NgComponentOutlet,
    OnlineLinkIcon,
    RouterLink,
  ],
  providers: [
    { provide: ResumeNavigationContext, useExisting: forwardRef(() => ResumeNavigation) },
  ],
  templateUrl: './resume-navigation.html',
  styleUrl: './resume-navigation.scss',
})
export class ResumeNavigation implements ResumeNavigationContext {
  /** Section whose desktop and mobile links receive the active presentation. */
  readonly activeSection = input.required<ResumeSectionId>();

  /** Current theme used to derive the opposite-theme control label and icon. */
  readonly theme = input.required<ResumeTheme>();

  /** Whether the remote PDF asset is known to be available (null = checking/unknown, true = available, false = unavailable). */
  readonly downloadAvailable = input<boolean | null>(null);

  /** Ordered external destinations supplied by the loaded profile. */
  protected readonly links = inject(ResumeDataService).links;

  /** Whether a PDF request is running and both responsive controls must remain disabled. */
  readonly downloadPending = input(false);

  /** Current download progress percentage (0..100) or null if indeterminate/idle. */
  readonly downloadProgress = input<number | null>(null);

  /** Requests that the parent switch to the opposite theme. */
  readonly themeToggled = output();

  /** Requests on-demand PDF download without coupling navigation to the browser runtime. */
  readonly downloadRequested = output();

  /** Progress spinner mode based on whether determinate progress is known. */
  readonly downloadSpinnerMode = computed(() =>
    typeof this.downloadProgress() === 'number' ? 'determinate' : 'indeterminate',
  );

  /** Shared section registry exposed to both desktop and mobile templates. */
  readonly sections = inject(RESUME_SECTIONS);

  /** Active responsive navigation presentation. */
  protected readonly strategy = inject(ResumeNavigationStrategySelector).strategy;

  /** @returns An accessible action label naming the theme that will be selected. */
  private themeControlLabel(): string {
    return this.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  }

  /** @returns The Material icon representing the theme that will be selected. */
  private themeIcon(): string {
    return this.theme() === 'dark' ? 'light_mode' : 'dark_mode';
  }

  /** Accessible label describing the current PDF download state. */
  readonly downloadControlLabel = computed(() => {
    if (!this.downloadPending()) {
      return this.downloadAvailable() === false
        ? 'Download résumé as PDF (file may be unavailable)'
        : 'Download résumé as PDF';
    }

    const progress = this.downloadProgress();
    return typeof progress === 'number'
      ? `Downloading résumé PDF (${String(progress)}%)`
      : 'Downloading résumé PDF';
  });

  /** Concise mobile-menu label for the current PDF download state. */
  readonly downloadControlText = computed(() => {
    if (!this.downloadPending()) {
      return this.downloadAvailable() === false ? 'Download PDF (unavailable)' : 'Download PDF';
    }

    const progress = this.downloadProgress();
    return typeof progress === 'number'
      ? `Downloading PDF (${String(progress)}%)`
      : 'Downloading PDF…';
  });

  /** Emits the existing public download request event for either presentation. */
  requestDownload(): void {
    this.downloadRequested.emit();
  }
}
