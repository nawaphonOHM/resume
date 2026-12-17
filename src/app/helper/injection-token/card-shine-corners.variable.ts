import { InjectionToken } from '@angular/core';
import type { CardShineCorners } from '../type/card-shine-corners.type.ts';

export const CARD_SHINE_CORNERS = new InjectionToken<CardShineCorners>('CARD_SHINE_CORNERS', {
  providedIn: 'root',
  factory: () =>
    [
      { angle: '115deg', position: 'top left', side: 'left' },
      { angle: '245deg', position: 'top right', side: 'right' },
      { angle: '65deg', position: 'bottom left', side: 'left' },
      { angle: '295deg', position: 'bottom right', side: 'right' },
    ] as const,
});
