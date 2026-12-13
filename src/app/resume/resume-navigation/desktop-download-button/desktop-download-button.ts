import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

import { DownloadStatusIcon } from '../download-status-icon/download-status-icon.ts';
import { ResumeNavigationContext } from '../strategy/context/resume-navigation-context.ts';

@Component({
  selector: 'ohm-desktop-download-button',
  imports: [MatButtonModule, MatTooltipModule, DownloadStatusIcon],
  templateUrl: './desktop-download-button.html',
})
export class DesktopDownloadButton {
  protected readonly context = inject(ResumeNavigationContext);
}
