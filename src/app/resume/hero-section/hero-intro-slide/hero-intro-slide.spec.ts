import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { CardShineDirective } from '../../../helper/directive/card-shine/card-shine.directive.ts';
import { LogoContrastService } from '../../../helper/core/logo-contrast.service.ts';
import type { HeroCodeOrbitPositions } from '../../../helper/interface/hero-code-orbit-positions/hero-code-orbit-positions.interface.ts';
import type { ResumeProfile } from '../../../helper/interface/resume-profile/resume-profile.interface.ts';
import { resumeProfileFixture } from '../../../../../test/fixtures/resume-profile.ts';
import { HeroIntroSlide } from './hero-intro-slide.ts';

const CODE_POSITIONS: HeroCodeOrbitPositions = {
  left: { x: 1, y: 2 },
  right: { x: 3, y: 4 },
};

describe('HeroIntroSlide', () => {
  function renderIntroSlide(
    profile: ResumeProfile = resumeProfileFixture,
  ): ReturnType<typeof TestBed.createComponent<HeroIntroSlide>> {
    const fixture = TestBed.createComponent(HeroIntroSlide);
    fixture.componentRef.setInput('profile', profile);
    fixture.componentRef.setInput('currentInstant', new Date('2026-01-02T01:04:05.000Z'));
    fixture.componentRef.setInput('statusColor', '#92C353');
    fixture.componentRef.setInput('statusLuminance', 0.75);
    fixture.componentRef.setInput('clockTransition', 'soft-glow');
    fixture.componentRef.setInput('isTickAlternate', true);
    fixture.componentRef.setInput('codePositions', CODE_POSITIONS);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    const optimize = vi.fn<LogoContrastService['optimize']>((icon) =>
      Promise.resolve({ logo: icon, backgroundColor: '#ffffff' }),
    );

    TestBed.configureTestingModule({
      imports: [HeroIntroSlide],
      providers: [provideRouter([]), { provide: LogoContrastService, useValue: { optimize } }],
    });
  });

  it('renders the title ID only when the slide is not a clone', () => {
    const fixture = renderIntroSlide();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('h1')?.id).toBe('hero-title');

    fixture.componentRef.setInput('isClone', true);
    fixture.detectChanges();
    expect(host.querySelector('h1')?.hasAttribute('id')).toBe(false);
    expect(host.querySelector('#hero-skills-label')).toBeNull();
    expect(host.querySelector('.hero-skills')?.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('renders the skills as labelled icon and text chips', () => {
    const host = renderIntroSlide().nativeElement as HTMLElement;
    const group = host.querySelector<HTMLElement>('.hero-skills');
    const chips = host.querySelectorAll<HTMLElement>('.hero-skill-chip');

    expect(group?.getAttribute('role')).toBe('group');
    expect(group?.getAttribute('aria-labelledby')).toBe('hero-skills-label');
    expect(host.querySelector('#hero-skills-label')?.textContent.trim()).toBe('Core skills');
    expect(chips).toHaveLength(resumeProfileFixture.skills.length);
    expect([...chips].map((chip) => chip.querySelector('span')?.textContent.trim())).toEqual(
      resumeProfileFixture.skills.map(({ label }) => label),
    );
    expect(host.querySelectorAll('ohm-technology-icon')).toHaveLength(
      resumeProfileFixture.skills.length,
    );
    expect(host.querySelector('ohm-technology-icon')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('does not render a skills group when the profile has no skills', () => {
    const host = renderIntroSlide({ ...resumeProfileFixture, skills: [] })
      .nativeElement as HTMLElement;

    expect(host.querySelector('.hero-skills')).toBeNull();
  });

  it('renders the profile email as a mailto link', () => {
    const host = renderIntroSlide().nativeElement as HTMLElement;

    expect(
      host.querySelector<HTMLAnchorElement>('.hero-primary-action')?.getAttribute('href'),
    ).toBe('mailto:taylor@example.com');
  });

  it('renders the supplied clock transition, tick class, and UTC+7 time', () => {
    const host = renderIntroSlide().nativeElement as HTMLElement;
    const clock = host.querySelector<HTMLElement>('.hero-clock');

    expect(clock?.classList.contains('hero-clock--soft-glow')).toBe(true);
    expect(clock?.classList.contains('hero-clock-tick-a')).toBe(true);
    expect(clock?.classList.contains('hero-clock-tick-b')).toBe(false);
    expect(clock?.textContent.trim()).toBe('2026-01-02 08:04:05');
  });

  it('applies the supplied status color and luminance to the status dot', () => {
    const host = renderIntroSlide().nativeElement as HTMLElement;
    const statusDot = host.querySelector<HTMLElement>('.status-dot');

    expect(statusDot?.style.getPropertyValue('--status-dot-color')).toBe('#92C353');
    expect(statusDot?.style.getPropertyValue('--status-dot-luminance')).toBe('0.75');
  });

  it('uses the hero-section host class', () => {
    const host = renderIntroSlide().nativeElement as HTMLElement;

    expect(host.classList.contains('hero-section')).toBe(true);
    expect(host.classList.contains('card-shine')).toBe(true);
    expect(host.classList.contains('card-shine--dark')).toBe(true);
  });

  it('keeps shine styling on the intro host without attaching the directive', () => {
    const fixture = renderIntroSlide();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.classList.contains('card-shine')).toBe(true);
    expect(host.classList.contains('card-shine--dark')).toBe(true);
    expect(fixture.debugElement.injector.get(CardShineDirective, null)).toBeNull();
  });
});
