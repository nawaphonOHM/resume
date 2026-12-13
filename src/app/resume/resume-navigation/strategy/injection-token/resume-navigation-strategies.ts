import { InjectionToken } from '@angular/core';
import { inject } from '@angular/core';
import type { Provider } from '@angular/core';
import { DESKTOP_NAVIGATION_STRATEGY } from './resume-navigation-desktop.strategy.ts';
import { MOBILE_NAVIGATION_STRATEGY } from './resume-navigation-mobile.strategy.ts';
import type { ResumeNavigationStrategy } from '../interface/resume-navigation-strategy.interface.ts';

/** Registry provided by the lazy-loaded ResumePage with the desktop and mobile presentations. */
export const RESUME_NAVIGATION_STRATEGIES = new InjectionToken<
  Readonly<Record<ResumeNavigationStrategy['id'], ResumeNavigationStrategy>>
>('RESUME_NAVIGATION_STRATEGIES');

export function provideResumeNavigationStrategies(): Provider {
  return {
    provide: RESUME_NAVIGATION_STRATEGIES,
    useFactory: () => ({
      desktop: inject(DESKTOP_NAVIGATION_STRATEGY),
      mobile: inject(MOBILE_NAVIGATION_STRATEGY),
    }),
  };
}
