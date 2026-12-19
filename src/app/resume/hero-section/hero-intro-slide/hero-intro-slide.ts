import { Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import type { HeroCodeOrbitPositions } from '../../../helper/interface/hero-code-orbit-positions/hero-code-orbit-positions.interface.ts';
import type { ResumeProfile } from '../../../helper/interface/resume-profile/resume-profile.interface.ts';
import type { HeroClockTransition } from '../../../helper/type/hero-clock-transistion.type.ts';
import type { StatusColor } from '../../../helper/type/status-color.type.ts';
import { TechnologyIconComponent } from '../../experience-timeline/technology-icon/technology-icon.ts';
import { HeroVisual } from '../hero-visual/hero-visual.ts';

@Component({
  selector: 'ohm-hero-intro-slide',
  imports: [
    MatButtonModule,
    MatIconModule,
    RouterLink,
    DatePipe,
    HeroVisual,
    TechnologyIconComponent,
  ],
  templateUrl: './hero-intro-slide.html',
  styleUrl: './hero-intro-slide.scss',
  host: { class: 'hero-section card-shine card-shine--dark' },
})
export class HeroIntroSlide {
  readonly profile = input.required<ResumeProfile>();
  readonly currentInstant = input.required<Date>();
  readonly statusColor = input.required<StatusColor>();
  readonly statusLuminance = input.required<number>();
  readonly clockTransition = input.required<HeroClockTransition>();
  readonly isTickAlternate = input.required<boolean>();
  readonly codePositions = input.required<HeroCodeOrbitPositions>();
  readonly isClone = input(false);

  protected readonly emailHref = computed(() => `mailto:${this.profile().details.email}`);
  protected readonly titleId = computed(() => (this.isClone() ? null : 'hero-title'));
  protected readonly skills = computed(() => this.profile().skills);
  protected readonly skillsLabelId = computed(() => (this.isClone() ? null : 'hero-skills-label'));
}
