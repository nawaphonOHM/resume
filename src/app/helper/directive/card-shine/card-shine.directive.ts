import { Directive, signal } from '@angular/core';

const CARD_SHINE_CORNERS = [
  { angle: '115deg', position: 'top left' },
  { angle: '245deg', position: 'top right' },
  { angle: '65deg', position: 'bottom left' },
  { angle: '295deg', position: 'bottom right' },
] as const;

type CardShineCorner = (typeof CARD_SHINE_CORNERS)[number];

@Directive({
  selector: '[ohm-card-shine]',
  host: {
    '(pointerenter)': 'handlePointerEnter($event)',
    '[style.--card-shine-angle]': 'selectedCorner()?.angle',
    '[style.--card-shine-position]': 'selectedCorner()?.position',
  },
})
export class CardShineDirective {
  readonly selectedCorner = signal<CardShineCorner | null>(null);

  private handlePointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
      return;
    }

    const cornerIndex = Math.floor(Math.random() * CARD_SHINE_CORNERS.length);
    this.selectedCorner.set(CARD_SHINE_CORNERS[cornerIndex]);
  }
}
