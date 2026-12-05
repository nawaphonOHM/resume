import type { LogoPresentation } from '../logo-presentation/logo-presentation.interface.ts';
import type { HexColor } from '../../type/hex-color.type.ts';

export interface OnlineLinkEnhancement {
  readonly presentation: LogoPresentation;
  readonly tracedSvg?: string;
  readonly enhancedSurface?: HexColor;
}
