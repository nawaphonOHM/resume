import type { BrandLogo } from '../brand-logo/brand-logo.interface.ts';
import type { LogoBackgroundColor } from '../../type/logo-background-color.type.ts';

/** Resolved artwork and the exact card surface on which it was evaluated. */
export interface LogoPresentation {
  readonly logo: BrandLogo;
  readonly backgroundColor: LogoBackgroundColor;
}
