import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CardShineDirective } from '../../../helper/directive/card-shine/card-shine.directive.ts';
import type { ResumeSummary } from '../../../helper/interface/resume-summary/resume-summary.interface.ts';

@Component({
  selector: 'ohm-hero-summary-card',
  imports: [CardShineDirective, MatCardModule],
  templateUrl: './hero-summary-card.html',
  styleUrl: './hero-summary-card.scss',
})
export class HeroSummaryCard {
  readonly summary = input.required<ResumeSummary>();

  protected readonly orderLabel = computed(() =>
    this.summary().order_number.toString().padStart(2, '0'),
  );
}
