import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { ResumeNavigationContext } from '../strategy/context/resume-navigation-context.ts';

@Component({
  selector: 'ohm-desktop-section-links',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './desktop-section-links.html',
  styleUrl: './desktop-section-links.scss',
})
export class DesktopSectionLinks {
  protected readonly context = inject(ResumeNavigationContext);
}
