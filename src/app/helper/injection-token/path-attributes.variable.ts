import { InjectionToken } from '@angular/core';

export const PATH_ATTRIBUTES = new InjectionToken<Set<string>>('PATH_ATTRIBUTES', {
  providedIn: 'root',
  factory: () => new Set(['fill', 'stroke', 'stroke-width', 'opacity', 'd']),
});
