import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

import { ResumeNavigationContext } from '../strategy/context/resume-navigation-context.ts';

@Component({
  selector: 'ohm-download-status-icon',
  imports: [MatIconModule, MatProgressSpinner],
  templateUrl: './download-status-icon.html',
  styleUrl: './download-status-icon.scss',
})
export class DownloadStatusIcon {
  protected readonly context = inject(ResumeNavigationContext);
}
