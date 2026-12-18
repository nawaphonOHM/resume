import { Directive, computed, inject, input, signal } from '@angular/core';
import type { CardShineCorner } from '../../interface/card-shine-corner/card-shine-corner.interface.ts';
import { CARD_SHINE_CORNERS } from '../../injection-token/card-shine-corners.variable.ts';
import type { CardShineSide } from '../../type/card-shine-side.type.ts';

@Directive({
  selector: '[ohm-card-shine]',
  host: {
    class: 'card-shine-trigger',
    '(pointerenter)': 'handlePointerEnter($event)',
    '[style.--card-shine-angle]': 'selectedCorner()?.angle',
    '[style.--card-shine-position]': 'selectedCorner()?.position',
  },
})
export class CardShineDirective {
  readonly selectedCorner = signal<CardShineCorner | null>(null);
  readonly ohmCardShineSide = input<CardShineSide | null>(null);

  private readonly cardShineCorners = inject(CARD_SHINE_CORNERS);
  private readonly availableCorners = computed(() => {
    const side = this.ohmCardShineSide();
    return side
      ? this.cardShineCorners.filter((corner) => corner.side === side)
      : this.cardShineCorners;
  });

  private handlePointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
      return;
    }

    const availableCorners = this.availableCorners();
    const cornerIndex = Math.floor(Math.random() * availableCorners.length);
    this.selectedCorner.set(availableCorners.at(cornerIndex) ?? null);
  }
}
