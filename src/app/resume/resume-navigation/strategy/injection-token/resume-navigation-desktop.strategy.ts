import { InjectionToken } from '@angular/core';
import type { ResumeNavigationStrategy } from '../interface/resume-navigation-strategy.interface.ts';
import { DesktopSectionLinks } from '../../desktop-section-links/desktop-section-links.ts';
import { DesktopDownloadButton } from '../../desktop-download-button/desktop-download-button.ts';

export const DESKTOP_NAVIGATION_STRATEGY = new InjectionToken<Readonly<ResumeNavigationStrategy>>(
  'DESKTOP_NAVIGATION_STRATEGY',
  {
    factory: () =>
      ({
        id: 'desktop',
        sectionsComponent: DesktopSectionLinks,
        controlsComponent: DesktopDownloadButton,
      }) as const satisfies ResumeNavigationStrategy,
  },
);
