import { Component, computed, input, model, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';

import { HeroTabNavDirective } from '../directive/hero-tab-nav.directive.ts';

@Component({
  selector: 'app-hero-carousel-controls',
  imports: [MatButtonModule, MatIconModule, MatTabsModule, HeroTabNavDirective],
  templateUrl: './hero-carousel-controls.html',
  styleUrl: './hero-carousel-controls.scss',
  host: { class: 'hero-carousel-controls' },
})
export class HeroCarouselControls {
  readonly summaryCount = input.required<number>();
  readonly activeIndex = input.required<number>();
  readonly progress = input.required<number>();
  readonly isPlaying = model.required<boolean>();
  readonly slideSelected = output<number>();

  protected readonly slides = computed(() => {
    const summaryCount = this.summaryCount();
    return Array.from({ length: summaryCount + 1 }, (_, index) => ({
      index,
      label:
        index === 0
          ? 'Show introduction'
          : `Show summary ${index.toString()} of ${summaryCount.toString()}`,
    }));
  });

  protected togglePlayback(): void {
    this.isPlaying.update((isPlaying) => !isPlaying);
  }
}
