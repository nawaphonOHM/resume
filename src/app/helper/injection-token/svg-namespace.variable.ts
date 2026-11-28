import { InjectionToken } from '@angular/core';

export const SVG_NAMESPACE = new InjectionToken<string>('SVG_NAMESPACE', {
  providedIn: 'root',
  factory: () => 'http://www.w3.org/2000/svg',
});
