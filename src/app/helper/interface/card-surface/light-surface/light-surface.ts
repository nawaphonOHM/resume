import type { CardSurface } from '../card-surface.interface.ts';
import type { LogoBackgroundColor } from '../../../type/logo-background-color.type.ts';
import { Service } from '@angular/core';

@Service()
export class LightSurface implements CardSurface {
  readonly backgroundColor: LogoBackgroundColor = '#ffffff';
  readonly rgb: [number, number, number] = [255, 255, 255];
  readonly tone: 'light' | 'dark' = 'light';
}
