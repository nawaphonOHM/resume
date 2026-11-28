import { InjectionToken } from '@angular/core';

export const ROOT_ATTRIBUTES = new InjectionToken<Set<string>>('ROOT_ATTRIBUTES', {
  providedIn: 'root',
  factory: () => new Set(['xmlns', 'viewBox', 'version', 'width', 'height', 'desc']),
});
