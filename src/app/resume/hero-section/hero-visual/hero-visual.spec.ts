import { TestBed } from '@angular/core/testing';

import type { HeroCodeOrbitPositions } from '../../../helper/interface/hero-code-orbit-positions/hero-code-orbit-positions.interface.ts';
import { HeroVisual } from './hero-visual.ts';

const ORBIT_POSITIONS: HeroCodeOrbitPositions = {
  left: { x: -12.5, y: 7.25 },
  right: { x: 41.5, y: -23.75 },
};

describe('HeroVisual', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroVisual] });
  });

  it('marks its host as decorative and keeps the hero visual class on the host', () => {
    const fixture = TestBed.createComponent(HeroVisual);
    fixture.componentRef.setInput('positions', ORBIT_POSITIONS);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;

    expect(host.classList.contains('hero-visual')).toBe(true);
    expect(host.getAttribute('aria-hidden')).toBe('true');
  });

  it('binds both orbit coordinates to percentage custom properties', () => {
    const fixture = TestBed.createComponent(HeroVisual);
    fixture.componentRef.setInput('positions', ORBIT_POSITIONS);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const leftBadge = host.querySelector<HTMLElement>('.hero-code-left');
    const rightBadge = host.querySelector<HTMLElement>('.hero-code-right');

    expect(leftBadge?.style.getPropertyValue('--hero-code-left-x')).toBe('-12.5%');
    expect(leftBadge?.style.getPropertyValue('--hero-code-left-y')).toBe('7.25%');
    expect(rightBadge?.style.getPropertyValue('--hero-code-right-x')).toBe('41.5%');
    expect(rightBadge?.style.getPropertyValue('--hero-code-right-y')).toBe('-23.75%');
  });
});
