import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';

import type { ResumeSkill } from '../../../helper/interface/resume-skill/resume-skill.interface.ts';
import { HeroCoreSkills } from './hero-core-skills.ts';

const SKILLS: readonly ResumeSkill[] = [
  { name: 'Spring Boot', iconSrc: 'https://assets.example.com/assets/spring.svg' },
  { name: 'RDBMS', iconSrc: 'https://assets.example.com/assets/rdbms.svg' },
];

describe('HeroCoreSkills', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroCoreSkills] });
  });

  it('renders skills in order with decorative, explicitly sized icons', async () => {
    const fixture = TestBed.createComponent(HeroCoreSkills);
    fixture.componentRef.setInput('skills', SKILLS);
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const list = host.querySelector('ul');
    const items = Array.from(host.querySelectorAll('li'));
    const images = Array.from(host.querySelectorAll<HTMLImageElement>('img'));

    expect(list?.getAttribute('aria-label')).toBe('Core skills');
    expect(items.map((item) => item.textContent.trim())).toEqual(['Spring Boot', 'RDBMS']);
    expect(
      images.map((image) => ({
        src: image.getAttribute('src'),
        alt: image.getAttribute('alt'),
        width: image.getAttribute('width'),
        height: image.getAttribute('height'),
      })),
    ).toEqual(
      SKILLS.map((skill) => ({
        src: skill.iconSrc,
        alt: '',
        width: '16',
        height: '16',
      })),
    );
    expect(host.querySelector('[id]')).toBeNull();
  });

  it('does not render a skills block for an empty list', async () => {
    const fixture = TestBed.createComponent(HeroCoreSkills);
    fixture.componentRef.setInput('skills', []);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('.hero-core-skills')).toBeNull();
  });

  it('passes axe checks for the named skills list and decorative icons', async () => {
    const fixture = TestBed.createComponent(HeroCoreSkills);
    fixture.componentRef.setInput('skills', SKILLS);
    (fixture.nativeElement as HTMLElement).style.backgroundColor = '#0c3155';
    await fixture.whenStable();

    const { violations } = await axe.run(fixture.nativeElement as HTMLElement);

    expect(violations).toEqual([]);
  });
});
