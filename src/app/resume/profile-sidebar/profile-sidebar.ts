import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

import { ResumeDataService } from '../../helper/core/resume-data.service.ts';

/** Presents the candidate's core skills. */
@Component({
  selector: 'ohm-profile-sidebar',
  imports: [MatCardModule, MatChipsModule],
  templateUrl: './profile-sidebar.html',
  styleUrl: './profile-sidebar.scss',
})
export class ProfileSidebar {
  private readonly resumeData = inject(ResumeDataService);

  /** Skills displayed in the core skills section. */
  protected readonly skills = this.resumeData.skills;
}
