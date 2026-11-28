import { InjectionToken } from '@angular/core';

export const ONLINE_LINK_IMAGE_TRACER_URL = new InjectionToken<string>(
  'ONLINE_LINK_IMAGE_TRACER_URL',
  {
    providedIn: 'root',
    factory: () => 'https://cdn.jsdelivr.net/npm/imagetracerjs/+esm',
  },
);
