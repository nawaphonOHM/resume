import { InjectionToken } from '@angular/core';

export const HERO_EDGE_CLONE_COUNT = new InjectionToken<number>('HERO_EDGE_CLONE_COUNT', {
  providedIn: 'root',
  factory: () => 2,
});
