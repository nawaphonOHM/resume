import { Component } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { CardShineDirective } from './card-shine.directive.ts';

@Component({
  imports: [CardShineDirective],
  template: `
    @if (isReady) {
      <div class="card-shine" ohm-card-shine></div>
      <div class="card-shine" ohm-card-shine></div>
      <div class="card-shine" data-side="right" ohm-card-shine [ohmCardShineSide]="'right'"></div>
      <div class="card-shine" data-side="left" ohm-card-shine [ohmCardShineSide]="'left'"></div>
    }
  `,
})
class CardShineTestHost {
  protected readonly isReady = true;
}

describe('CardShineDirective', () => {
  let fixture: ComponentFixture<CardShineTestHost>;
  let cards: HTMLElement[];

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [CardShineTestHost] });
    fixture = TestBed.createComponent(CardShineTestHost);
    fixture.detectChanges();
    const hostElement = fixture.nativeElement as HTMLElement;
    cards = Array.from(hostElement.querySelectorAll<HTMLElement>('[ohm-card-shine]'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not choose a corner or call randomness before pointer entry', () => {
    const random = vi.spyOn(Math, 'random');

    fixture.detectChanges();

    expect(random).not.toHaveBeenCalled();
    expect(cards[0].style.getPropertyValue('--card-shine-angle')).toBe('');
    expect(cards[0].style.getPropertyValue('--card-shine-position')).toBe('');
  });

  it.each([
    { randomValue: 0.125, angle: '115deg', position: 'top left' },
    { randomValue: 0.375, angle: '245deg', position: 'top right' },
    { randomValue: 0.625, angle: '65deg', position: 'bottom left' },
    { randomValue: 0.875, angle: '295deg', position: 'bottom right' },
  ])(
    'binds the selected corner to the host styles ($position)',
    ({ randomValue, angle, position }) => {
      vi.spyOn(Math, 'random').mockReturnValue(randomValue);

      cards[0].dispatchEvent(pointerEvent('pointerenter', 'mouse'));
      fixture.detectChanges();

      expect(cards[0].style.getPropertyValue('--card-shine-angle')).toBe(angle);
      expect(cards[0].style.getPropertyValue('--card-shine-position')).toBe(position);
    },
  );

  it('selects independently for each card instance', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValueOnce(0.125).mockReturnValueOnce(0.875);

    cards[0].dispatchEvent(pointerEvent('pointerenter', 'mouse'));
    cards[1].dispatchEvent(pointerEvent('pointerenter', 'pen'));
    fixture.detectChanges();

    expect(cards[0].style.getPropertyValue('--card-shine-position')).toBe('top left');
    expect(cards[1].style.getPropertyValue('--card-shine-position')).toBe('bottom right');
    expect(random).toHaveBeenCalledTimes(2);
  });

  it('makes a fresh choice on each hover entry, including the same corner again', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.375);

    cards[0].dispatchEvent(pointerEvent('pointerenter', 'mouse'));
    fixture.detectChanges();
    cards[0].dispatchEvent(pointerEvent('pointerenter', 'mouse'));
    fixture.detectChanges();

    expect(cards[0].style.getPropertyValue('--card-shine-angle')).toBe('245deg');
    expect(cards[0].style.getPropertyValue('--card-shine-position')).toBe('top right');
    expect(random).toHaveBeenCalledTimes(2);
  });

  it('keeps the selection stable on pointer movement and leave', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.625);

    cards[0].dispatchEvent(pointerEvent('pointerenter', 'mouse'));
    fixture.detectChanges();
    cards[0].dispatchEvent(pointerEvent('pointermove', 'mouse'));
    cards[0].dispatchEvent(pointerEvent('pointerleave', 'mouse'));
    fixture.detectChanges();

    expect(cards[0].style.getPropertyValue('--card-shine-angle')).toBe('65deg');
    expect(cards[0].style.getPropertyValue('--card-shine-position')).toBe('bottom left');
    expect(random).toHaveBeenCalledTimes(1);
  });

  it('ignores touch pointer entry', () => {
    const random = vi.spyOn(Math, 'random');

    cards[0].dispatchEvent(pointerEvent('pointerenter', 'touch'));
    fixture.detectChanges();

    expect(random).not.toHaveBeenCalled();
    expect(cards[0].style.getPropertyValue('--card-shine-angle')).toBe('');
    expect(cards[0].style.getPropertyValue('--card-shine-position')).toBe('');
  });

  it.each([
    { side: 'right', randomValue: 0.125, position: 'top right' },
    { side: 'right', randomValue: 0.875, position: 'bottom right' },
    { side: 'left', randomValue: 0.125, position: 'top left' },
    { side: 'left', randomValue: 0.875, position: 'bottom left' },
  ] as const)(
    'limits the $side side selection to the visible corners ($position)',
    ({ side, randomValue, position }) => {
      const hostElement = fixture.nativeElement as HTMLElement;
      const card = hostElement.querySelector<HTMLElement>(`[data-side="${side}"]`);
      vi.spyOn(Math, 'random').mockReturnValue(randomValue);

      card?.dispatchEvent(pointerEvent('pointerenter', 'mouse'));
      fixture.detectChanges();

      expect(card?.style.getPropertyValue('--card-shine-position')).toBe(position);
    },
  );

  it('adds the card shine trigger class to its host', () => {
    expect(cards[0].classList).toContain('card-shine-trigger');
  });
});

function pointerEvent(type: string, pointerType: 'mouse' | 'pen' | 'touch'): PointerEvent {
  const event = new Event(type, { bubbles: true }) as PointerEvent;
  Object.defineProperty(event, 'pointerType', { configurable: true, value: pointerType });
  return event;
}
