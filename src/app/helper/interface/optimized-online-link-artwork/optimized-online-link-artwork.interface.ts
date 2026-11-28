import type { TechnologyIconPresentation } from '../technology-icon-presentation/technology-icon-presentation.interface.ts';

export interface OptimizedOnlineLinkArtwork {
  readonly presentation: TechnologyIconPresentation;
  readonly svgIcon?: string;
}
