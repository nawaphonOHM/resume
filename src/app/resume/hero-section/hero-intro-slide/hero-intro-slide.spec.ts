import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { CardShineDirective } from '../../../helper/directive/card-shine/card-shine.directive.ts';
import type { HeroCodeOrbitPositions } from '../../../helper/interface/hero-code-orbit-positions/hero-code-orbit-positions.interface.ts';
import { OnlineLinkArtworkService } from '../../resume-navigation/online-link-icon/online-link-artwork.service.ts';
import { resumeProfileFixture } from '../../../../../test/fixtures/resume-profile.ts';
import { HeroIntroSlide } from './hero-intro-slide.ts';

const CODE_POSITIONS: HeroCodeOrbitPositions = {
  left: { x: 1, y: 2 },
  right: { x: 3, y: 4 },
};

describe('HeroIntroSlide', () => {
  function renderIntroSlide(): ReturnType<typeof TestBed.createComponent<HeroIntroSlide>> {
    const fixture = TestBed.createComponent(HeroIntroSlide);
    fixture.componentRef.setInput('profile', resumeProfileFixture);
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
    TestBed.configureTestingModule({
      imports: [HeroIntroSlide],
      providers: [
        provideRouter([]),
        {
          provide: OnlineLinkArtworkService,
          useValue: {
            enhance: vi.fn<OnlineLinkArtworkService['enhance']>((logo) =>
              Promise.resolve({ presentation: { logo, backgroundColor: '#ffffff' } }),
            ),
          },
        },
      ],
    });
  });

  it('renders the title ID only when the slide is not a clone', () => {
    const fixture = renderIntroSlide();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('h1')?.id).toBe('hero-title');

    fixture.componentRef.setInput('isClone', true);
    fixture.detectChanges();
    expect(host.querySelector('h1')?.hasAttribute('id')).toBe(false);
  });

  it('renders the profile email as a mailto link', () => {
    const host = renderIntroSlide().nativeElement as HTMLElement;

    expect(
      host.querySelector<HTMLAnchorElement>('.hero-primary-action')?.getAttribute('href'),
    ).toBe('mailto:taylor@example.com');
  });

  it('places core skills between the candidate name and role', () => {
    const host = renderIntroSlide().nativeElement as HTMLElement;
    const title = host.querySelector('h1');
    const skills = host.querySelector('ohm-hero-core-skills');
    const role = host.querySelector('.hero-role');

    expect(title?.nextElementSibling).toBe(skills);
    expect(skills?.nextElementSibling).toBe(role);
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
