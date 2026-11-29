import { inject, InjectionToken } from '@angular/core';
import type { OnlineLinkImageTracer } from '../../../interface/online-link-image-tracer/online-link-image-tracer.interface.ts';
import { IS_RECORD } from './is-record.function.ts';

export const IS_ONLINE_LINK_IMAGE_TRACER = new InjectionToken<
  (value: unknown) => value is OnlineLinkImageTracer
>('IS_ONLINE_LINK_IMAGE_TRACER', {
  providedIn: 'root',
  factory: () => {
    const fn = (isRecord: (value: unknown) => value is Record<string, unknown>) => {
      return (value: unknown): value is OnlineLinkImageTracer => {
        return isRecord(value) && typeof value['imagedataToSVG'] === 'function';
      };
    };

    return fn(inject(IS_RECORD));
  },
});
