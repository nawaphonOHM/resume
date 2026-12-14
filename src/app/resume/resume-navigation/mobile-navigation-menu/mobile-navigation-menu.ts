import { Component, inject, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenu, MatMenuModule } from '@angular/material/menu';
import { RouterLink } from '@angular/router';

import { DownloadStatusIcon } from '../download-status-icon/download-status-icon.ts';
import { ResumeNavigationContext } from '../strategy/context/resume-navigation-context.ts';

@Component({
  selector: 'ohm-mobile-navigation-menu',
  imports: [
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    RouterLink,
    DownloadStatusIcon,
  ],
  templateUrl: './mobile-navigation-menu.html',
  styleUrl: './mobile-navigation-menu.scss',
})
export class MobileNavigationMenu {
  protected readonly context = inject(ResumeNavigationContext);
  readonly menu = viewChild.required(MatMenu);
}
