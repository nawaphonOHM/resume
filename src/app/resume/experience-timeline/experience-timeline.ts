import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import { CardShineDirective } from '../../helper/directive/card-shine/card-shine.directive.ts';
import { ImageZoomDirective } from '../../helper/directive/image-zome/image-zoom.directive.ts';
import { ResumeDataService } from '../../helper/core/resume-data.service.ts';
import { TechnologyIconComponent } from './technology-icon/technology-icon.ts';
import { resolveTechnologyIcon } from '../../helper/injection-token/resolve-technology-icon.function.ts';

/** Renders ordered employment records with client relationships and technology metadata. */
@Component({
  selector: 'ohm-experience-timeline',
  imports: [
    CardShineDirective,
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
  private readonly resumeData = inject(ResumeDataService);

  /** Employment history and lead text displayed in the timeline. */
  protected readonly experience = this.resumeData.experience;
  protected readonly experienceSummary = this.resumeData.experienceSummary;

  /** Exact-label icon lookup exposed to the template; absence selects its generic fallback. */
  private readonly resolveTechnologyIcon = inject(resolveTechnologyIcon);
}
