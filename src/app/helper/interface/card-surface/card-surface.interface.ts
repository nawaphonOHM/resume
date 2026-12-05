import type { LogoBackgroundColor } from '../../type/logo-background-color.type.ts';

export interface CardSurface {
  readonly backgroundColor: LogoBackgroundColor;
  readonly rgb: readonly [number, number, number];
  readonly tone: 'light' | 'dark';
}
