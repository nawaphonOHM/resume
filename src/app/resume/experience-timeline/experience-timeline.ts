import { NgOptimizedImage } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import { ImageZoomDirective } from '../../helper/directive/image-zome/image-zoom.directive.ts';
import { TechnologyIconComponent } from './technology-icon/technology-icon.ts';
import type { Experience } from '../../helper/interface/experience/experience.interface.ts';
import { resolveTechnologyIcon } from '../../helper/injection-token/resolve-technology-icon.function.ts';

/** Renders ordered employment records with client relationships and technology metadata. */
@Component({
  selector: 'ohm-experience-timeline',
  imports: [
    ImageZoomDirective,
    MatCardModule,
    MatChipsModule,
    MatDividerModule,
    MatIconModule,
    NgOptimizedImage,
    TechnologyIconComponent,
  ],
  templateUrl: './experience-timeline.html',
  styleUrl: './experience-timeline.scss',
})
export class ExperienceTimeline {
  /** Employment history to display in its supplied, typically newest-first order. */
  readonly experience = input.required<readonly Experience[]>();

  /** Lead text displayed above the employment history. */
  readonly experienceSummary = input.required<string>();

  /** Exact-label icon lookup exposed to the template; absence selects its generic fallback. */
  private readonly resolveTechnologyIcon = inject(resolveTechnologyIcon);
}
