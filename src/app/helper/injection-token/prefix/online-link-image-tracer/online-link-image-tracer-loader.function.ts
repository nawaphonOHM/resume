import { InjectionToken } from '@angular/core';
import type { OnlineLinkImageTracerLoader } from '../../../type/online-link-image-tracer-loader.type.ts';

export const ONLINE_LINK_IMAGE_TRACER_LOADER = new InjectionToken<OnlineLinkImageTracerLoader>(
  'ONLINE_LINK_IMAGE_TRACER_LOADER',
  {
    providedIn: 'root',
    factory: () => (sourceUrl) => import(sourceUrl) as Promise<unknown>,
  },
);
