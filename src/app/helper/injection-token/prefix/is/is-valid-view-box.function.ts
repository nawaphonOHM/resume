import { InjectionToken } from '@angular/core';

export const IS_VALID_VIEW_BOX = new InjectionToken<(value: string | null) => boolean>(
  'IS_VALID_VIEW_BOX',
  {
    factory: () => {
      return (value: string | null) => {
        if (!value) {
          return false;
        }

        const values = value
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        return (
          values.length === 4 && values.every(Number.isFinite) && values[2] > 0 && values[3] > 0
        );
      };
    },
  },
);
