import { InjectionToken } from '@angular/core';

export const IS_TRACER_DESCRIPTION = new InjectionToken<(value: string | null) => boolean>(
  'IS_TRACER_DESCRIPTION',
  {
    factory: () => {
      return (value: string | null) => {
        return value === null || /^Created with imagetracer\.js version \d+\.\d+\.\d+$/.test(value);
      };
    },
  },
);
