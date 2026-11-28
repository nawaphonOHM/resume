import { InjectionToken } from '@angular/core';

export const IS_OPACITY = new InjectionToken<(value: string) => boolean>('IS_OPACITY', {
  providedIn: 'root',
  factory: () => {
    return (value: string) => {
      const opacity = Number(value);
      return Number.isFinite(opacity) && opacity >= 0 && opacity <= 1;
    };
  },
});
