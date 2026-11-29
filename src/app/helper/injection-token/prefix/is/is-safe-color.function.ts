import { InjectionToken } from '@angular/core';

/** Accepts only `none`, short or long hex colors, and `rgb()` channels in the byte range. */
export const IS_SAFE_COLOR = new InjectionToken<(value: string | null) => boolean>(
  'IS_SAFE_COLOR',
  {
    providedIn: 'root',
    factory: () => {
      return (value: string | null) => {
        if (!value) {
          return false;
        }
        if (value === 'none' || /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)) {
          return true;
        }

        const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(value);
        return rgb?.slice(1).every((channel) => Number(channel) <= 255) ?? false;
      };
    },
  },
);
