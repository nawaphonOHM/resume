import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';

/**
 * Decorates projected carousel controls with sticky float-then-dock behavior: the content floats
 * over the cards at the bottom of the viewport while its docked spot is below the fold, and shows
 * an elevated frosted pill only while floating.
 */
@Component({
  selector: 'ohm-hero-controls-dock',
  templateUrl: './hero-controls-dock.html',
  styleUrl: './hero-controls-dock.scss',
})
export class HeroControlsDock {
  private readonly _isFloating = signal(false);
  /** Whether the docked spot is below the viewport, so the projected content floats over the cards. */
  readonly isFloating = this._isFloating.asReadonly();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const anchor = this.element.nativeElement.querySelector('.hero-controls-dock-anchor');
      if (!anchor) {
        return;
      }

      const observer = new IntersectionObserver(([entry]) => {
        this._isFloating.set(
          !entry.isIntersecting && entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? 0),
        );
      });

      observer.observe(anchor);
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
      });
    });
  }
}
