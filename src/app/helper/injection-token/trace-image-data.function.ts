import { inject, InjectionToken } from '@angular/core';
import type { OnlineLinkImageTracer } from '../interface/online-link-image-tracer/online-link-image-tracer.interface.ts';
import type { OnlineLinkImageTracerOptions } from '../interface/online-link-image-tracer-options/online-link-image-tracer-options.interface.ts';
import { TRACING_OPTIONS } from './tracing-options.variable.ts';
import { IS_SAFE_TRACED_SVG } from './prefix/is/is-safe-traced-svg.function.ts';

export const TRACE_IMAGE_DATA = new InjectionToken<
  (imageData: ImageData, imageTracer: OnlineLinkImageTracer) => string | undefined
>('TRACE_IMAGE_DATA', {
  providedIn: 'root',
  factory: () => {
    const fn = (
      TRACING_OPTIONS_: Readonly<OnlineLinkImageTracerOptions>,
      isSafeTracedSvg: (svg: string) => boolean,
    ) => {
      return (imageData: ImageData, imageTracer: OnlineLinkImageTracer) => {
        const svg = imageTracer.imagedataToSVG(imageData, TRACING_OPTIONS_);
        return isSafeTracedSvg(svg) ? svg : undefined;
      };
    };

    return fn(inject(TRACING_OPTIONS), inject(IS_SAFE_TRACED_SVG));
  },
});
