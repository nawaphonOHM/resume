import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import { ImageZoomDirective } from '../../helper/directive/image-zome/image-zoom.directive.ts';
import { ResumeDataService } from '../../helper/core/resume-data.service.ts';

/** Presents the academic record, institution branding, and capstone link. */
@Component({
  selector: 'ohm-education-section',
  imports: [
    ImageZoomDirective,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatIconModule,
    NgOptimizedImage,
  ],
  templateUrl: './education-section.html',
  styleUrl: './education-section.scss',
})
export class EducationSection {
  private readonly resumeData = inject(ResumeDataService);

  /** Academic record required to render the complete education section. */
  protected readonly education = this.resumeData.education;
}
