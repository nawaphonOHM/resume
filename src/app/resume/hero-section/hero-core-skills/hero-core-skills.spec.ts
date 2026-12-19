import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';
import { vi } from 'vitest';

import type { ResumeSkill } from '../../../helper/interface/resume-skill/resume-skill.interface.ts';
import { OnlineLinkArtworkService } from '../../resume-navigation/online-link-icon/online-link-artwork.service.ts';
import { HeroCoreSkills } from './hero-core-skills.ts';

const SKILLS: readonly ResumeSkill[] = [
  { name: 'Spring Boot', iconSrc: 'https://assets.example.com/assets/spring.svg' },
  { name: 'RDBMS', iconSrc: 'https://assets.example.com/assets/rdbms.svg' },
];
const TRACED_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path fill="rgb(0,0,0)" stroke="rgb(0,0,0)" stroke-width="0" opacity="1" d="M 0 0 L 1 1 Z" /></svg>';

describe('HeroCoreSkills', () => {
  let enhance: ReturnType<typeof vi.fn<OnlineLinkArtworkService['enhance']>>;

  beforeEach(() => {
    enhance = vi.fn<OnlineLinkArtworkService['enhance']>((logo) =>
      Promise.resolve({
        presentation: {
          logo: { ...logo, src: 'data:image/png;base64,optimized', surface: 'dark' },
          backgroundColor: '#0d1b2d',
        },
        tracedSvg: TRACED_SVG,
      }),
    );

    TestBed.configureTestingModule({
      imports: [HeroCoreSkills],
      providers: [{ provide: OnlineLinkArtworkService, useValue: { enhance } }],
    });
  });

  it('renders optimized decorative icons and skill names in order', async () => {
    const fixture = TestBed.createComponent(HeroCoreSkills);
    fixture.componentRef.setInput('skills', SKILLS);
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const list = host.querySelector('ul');
    const items = Array.from(host.querySelectorAll('li'));
    const skillIcons = Array.from(host.querySelectorAll('ohm-hero-skill-icon'));
    const images = Array.from(host.querySelectorAll<HTMLImageElement>('ohm-hero-skill-icon img'));

    expect(list?.getAttribute('aria-label')).toBe('Core skills');
    expect(items.map((item) => item.textContent.trim())).toEqual(['Spring Boot', 'RDBMS']);
    expect(skillIcons).toHaveLength(SKILLS.length);
    expect(enhance).toHaveBeenCalledTimes(SKILLS.length);
    expect(enhance.mock.calls.map(([logo]) => logo)).toEqual(
      SKILLS.map((skill) => ({
        src: skill.iconSrc,
        width: 24,
        height: 24,
        surface: 'light',
      })),
    );
    expect(images.map((image) => image.getAttribute('src'))).toEqual(
      SKILLS.map(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(TRACED_SVG)}`),
    );
    expect(images.every((image) => image.getAttribute('alt') === '')).toBe(true);
    expect(skillIcons.every((icon) => icon.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(skillIcons.every((icon) => icon.classList.contains('hero-skill-icon--dark'))).toBe(true);
    expect(
      skillIcons.every((icon) => (icon as HTMLElement).style.backgroundColor === 'rgb(13, 27, 45)'),
    ).toBe(true);
    expect(host.querySelector('[id]')).toBeNull();
  });

  it('does not render a skills block for an empty list', async () => {
    const fixture = TestBed.createComponent(HeroCoreSkills);
    fixture.componentRef.setInput('skills', []);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('.hero-core-skills')).toBeNull();
    expect(enhance).not.toHaveBeenCalled();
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
