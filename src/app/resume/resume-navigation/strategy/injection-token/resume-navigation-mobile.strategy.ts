import { MobileNavigationMenu } from '../../mobile-navigation-menu/mobile-navigation-menu.ts';
import type { ResumeNavigationStrategy } from '../interface/resume-navigation-strategy.interface.ts';
import { InjectionToken } from '@angular/core';

export const MOBILE_NAVIGATION_STRATEGY = new InjectionToken<Readonly<ResumeNavigationStrategy>>(
  'MOBILE_NAVIGATION_STRATEGY',
  {
    factory: () =>
      ({
        id: 'mobile',
        sectionsComponent: null,
        controlsComponent: MobileNavigationMenu,
      }) as const satisfies ResumeNavigationStrategy,
  },
);
