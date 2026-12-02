import type { TechnologyIconPresentation } from '../technology-icon-presentation/technology-icon-presentation.interface.ts';
import type { HexColor } from '../../type/hex-color.type.ts';

export interface OptimizedOnlineLinkArtwork {
  readonly presentation: TechnologyIconPresentation;
  readonly svgIcon?: string;
  readonly enhancedSurface?: HexColor;
}
