import { InjectionToken } from '@angular/core';

export const COMPANY_LOGO_PATH_PREFIX = new InjectionToken<string>('COMPANY_LOGO_PATH_PREFIX', {
  providedIn: 'root',
  factory: () => '/company-logos/',
});
