import type { BrandLogo } from '../brand-logo/brand-logo.interface.ts';
import type { TechnologyIconBackgroundColor } from '../../type/technology-icon-background-color.type.ts';
import type { HexColor } from '../../type/hex-color.type.ts';

export interface OnlineLinkArtwork {
  readonly original: BrandLogo;
  readonly svgIcon?: string;
  readonly originalSurface: TechnologyIconBackgroundColor;
  readonly enhancedSurface: HexColor;
}
