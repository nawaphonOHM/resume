import { InjectionToken } from '@angular/core';

/** Time a hero or summary slide remains active before the carousel advances. */
export const HERO_CAROUSEL_AUTO_ADVANCE_MS = new InjectionToken('HERO_CAROUSEL_AUTO_ADVANCE_MS', {
  providedIn: 'root',
  factory: () => 9_000,
});

/** Frequency at which the hero carousel updates its progress. */
export const HERO_CAROUSEL_PROGRESS_TICK_MS = new InjectionToken('HERO_CAROUSEL_PROGRESS_TICK_MS', {
  providedIn: 'root',
  factory: () => 100,
});
