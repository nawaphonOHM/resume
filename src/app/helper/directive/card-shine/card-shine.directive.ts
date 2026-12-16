import { Directive, inject, signal } from '@angular/core';
import type { CardShineCorner } from '../../interface/card-shine-corner/card-shine-corner.interface.ts';
import { CARD_SHINE_CORNERS } from '../../injection-token/card-shine-corners.variable.ts';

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

  private readonly cardShineCorners = inject(CARD_SHINE_CORNERS);

  private handlePointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
      return;
    }

    const cornerIndex = Math.floor(Math.random() * this.cardShineCorners.length);
    this.selectedCorner.set(this.cardShineCorners.at(cornerIndex) ?? null);
  }
}
