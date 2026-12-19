import { Component, input } from '@angular/core';

import type { ResumeSkill } from '../../../helper/interface/resume-skill/resume-skill.interface.ts';
import { HeroSkillIcon } from './hero-skill-icon/hero-skill-icon.ts';

@Component({
  selector: 'ohm-hero-core-skills',
  imports: [HeroSkillIcon],
  templateUrl: './hero-core-skills.html',
  styleUrl: './hero-core-skills.scss',
})
export class HeroCoreSkills {
  readonly skills = input.required<readonly ResumeSkill[]>();
}
