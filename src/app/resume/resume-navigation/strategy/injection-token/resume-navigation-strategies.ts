import { InjectionToken } from '@angular/core';
import type { ResumeNavigationStrategy } from '../interface/resume-navigation-strategy.interface.ts';

/** Registry provided by the lazy-loaded ResumePage with the desktop and mobile presentations. */
export const RESUME_NAVIGATION_STRATEGIES = new InjectionToken<
  Readonly<Record<ResumeNavigationStrategy['id'], ResumeNavigationStrategy>>
>('RESUME_NAVIGATION_STRATEGIES');
