import { InjectionToken } from '@angular/core';

/** Media query separating the desktop and mobile résumé navigation presentations. */
export const RESUME_NAVIGATION_DESKTOP_QUERY = new InjectionToken<string>(
  'RESUME_NAVIGATION_DESKTOP_QUERY',
  {
    providedIn: 'root',
    factory: () => '(min-width: 48rem)',
  },
);
