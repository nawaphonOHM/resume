import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-hero-summary-card',
  imports: [MatCardModule],
  templateUrl: './hero-summary-card.html',
  styleUrl: './hero-summary-card.scss',
})
export class HeroSummaryCard {
  readonly statement = input.required<string>();
  readonly position = input.required<number>();

  protected readonly label = computed(() => this.position().toString().padStart(2, '0'));
}
