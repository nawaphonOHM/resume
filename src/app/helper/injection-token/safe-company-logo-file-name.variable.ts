import { InjectionToken } from '@angular/core';

export const SAFE_COMPANY_LOGO_FILE_NAME = new InjectionToken<RegExp>(
  'SAFE_COMPANY_LOGO_FILE_NAME',
  {
    providedIn: 'root',
    factory: () => /^[a-z\d._-]+$/i,
  },
);
