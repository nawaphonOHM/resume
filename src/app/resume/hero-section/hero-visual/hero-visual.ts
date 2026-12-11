import { Component, input } from '@angular/core';

import type { HeroCodeOrbitPositions } from '../../../helper/interface/hero-code-orbit-positions/hero-code-orbit-positions.interface.ts';

@Component({
  selector: 'ohm-hero-visual',
  host: {
    class: 'hero-visual',
    'aria-hidden': 'true',
  },
  templateUrl: './hero-visual.html',
  styleUrl: './hero-visual.scss',
})
export class HeroVisual {
  readonly positions = input.required<HeroCodeOrbitPositions>();
}
