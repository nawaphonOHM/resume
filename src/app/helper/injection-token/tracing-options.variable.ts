import { InjectionToken } from '@angular/core';
import type { OnlineLinkImageTracerOptions } from '../interface/online-link-image-tracer-options/online-link-image-tracer-options.interface.ts';

export const TRACING_OPTIONS = new InjectionToken<Readonly<OnlineLinkImageTracerOptions>>(
  'TRACING_OPTIONS',
  {
    providedIn: 'root',
    factory: () =>
      ({
        viewbox: true,
        colorsampling: 2,
        numberofcolors: 16,
        colorquantcycles: 3,
        pathomit: 0,
        strokewidth: 0,
        rightangleenhance: true,
        scale: 1,
        roundcoords: 1,
        desc: false,
      }) as const satisfies OnlineLinkImageTracerOptions,
  },
);
