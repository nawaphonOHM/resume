import { InjectionToken } from '@angular/core';

export const IS_NON_NEGATIVE_NUMBER = new InjectionToken<(value: string) => boolean>(
  'IS_NON_NEGATIVE_NUMBER',
  {
    providedIn: 'root',
    factory: () => {
      return (value: string | null) => {
        return Number.isFinite(Number(value)) && Number(value) >= 0;
      };
    },
  },
);
