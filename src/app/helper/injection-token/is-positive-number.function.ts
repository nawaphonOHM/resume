import { InjectionToken } from '@angular/core';

export const IS_POSITIVE_NUMBER = new InjectionToken<(value: string) => boolean>(
  'IS_POSITIVE_NUMBER',
  {
    providedIn: 'root',
    factory: () => {
      return (value: string) => {
        return Number.isFinite(Number(value)) && Number(value) > 0;
      };
    },
  },
);
