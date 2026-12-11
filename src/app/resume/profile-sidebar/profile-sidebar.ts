import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

import type { ResumeProfile } from '../../helper/interface/resume-profile/resume-profile.interface.ts';

/** Presents the candidate's core skills. */
@Component({
  selector: 'ohm-profile-sidebar',
  imports: [MatCardModule, MatChipsModule],
  templateUrl: './profile-sidebar.html',
  styleUrl: './profile-sidebar.scss',
})
export class ProfileSidebar {
  /** Profile data supplying the skills list. */
  readonly profile = input.required<ResumeProfile>();
}
