import { InjectionToken } from '@angular/core';

export const IS_RECORD = new InjectionToken<(value: unknown) => value is Record<string, unknown>>(
  'IS_RECORD',
  {
    providedIn: 'root',
    factory: () => {
      return (value: unknown): value is Record<string, unknown> => {
        return typeof value === 'object' && value !== null;
      };
    },
  },
);
