import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

import { CardShineDirective } from '../../helper/directive/card-shine/card-shine.directive.ts';
import { ResumeDataService } from '../../helper/core/resume-data.service.ts';

/** Presents the candidate's core skills. */
@Component({
  selector: 'ohm-profile-sidebar',
  imports: [CardShineDirective, MatCardModule, MatChipsModule],
  templateUrl: './profile-sidebar.html',
  styleUrl: './profile-sidebar.scss',
})
export class ProfileSidebar {
  private readonly resumeData = inject(ResumeDataService);

  /** Skills displayed in the core skills section. */
  protected readonly skills = this.resumeData.skills;
}
