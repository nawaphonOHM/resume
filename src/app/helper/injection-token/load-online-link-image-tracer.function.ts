import type { OnlineLinkImageTracer } from '../interface/online-link-image-tracer/online-link-image-tracer.interface.ts';
import { inject, InjectionToken } from '@angular/core';
import { ONLINE_LINK_IMAGE_TRACER_URL } from './prefix/online-link-image-tracer/online-link-image-tracer-url.variable.ts';
import type { OnlineLinkImageTracerLoader } from '../type/online-link-image-tracer-loader.type.ts';
import { IS_RECORD } from './prefix/is/is-record.function.ts';
import { IS_ONLINE_LINK_IMAGE_TRACER } from './prefix/is/is-online-link-image-tracer.function.ts';

/** Loads the CDN module and rejects shapes that do not satisfy the callable tracer contract. */
export const LOAD_ONLINE_LINK_IMAGE_TRACER = new InjectionToken<
  (loader: OnlineLinkImageTracerLoader) => Promise<OnlineLinkImageTracer>
>('LOAD_ONLINE_LINK_IMAGE_TRACER', {
  providedIn: 'root',
  factory: () => {
    const fn = (
      onlineLinkImageTRacerUrl: string,
      isRecord: (value: unknown) => value is Record<string, unknown>,
      isOnlineLinkImageTracer: (value: unknown) => value is OnlineLinkImageTracer,
    ) => {
      return async (loader: OnlineLinkImageTracerLoader) => {
        const module: unknown = await loader(onlineLinkImageTRacerUrl);
        if (!isRecord(module) || !isOnlineLinkImageTracer(module['default'])) {
          throw new TypeError('ImageTracer CDN module has no callable default tracer');
        }

        return module['default'];
      };
    };

    return fn(
      inject(ONLINE_LINK_IMAGE_TRACER_URL),
      inject(IS_RECORD),
      inject(IS_ONLINE_LINK_IMAGE_TRACER),
    );
  },
});
