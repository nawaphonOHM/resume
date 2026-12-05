import type { BrandLogo } from '../brand-logo/brand-logo.interface.ts';
import type { LogoBackgroundColor } from '../../type/logo-background-color.type.ts';
import type { HexColor } from '../../type/hex-color.type.ts';

export interface OnlineLinkArtwork {
  readonly original: BrandLogo;
  readonly svgIcon?: string;
  readonly originalSurface: LogoBackgroundColor;
  readonly enhancedSurface: HexColor;
}
