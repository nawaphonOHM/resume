import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';
import { vi } from 'vitest';

import type { BrandLogo } from '../../../../helper/interface/brand-logo/brand-logo.interface.ts';
import type { LogoPresentation } from '../../../../helper/interface/logo-presentation/logo-presentation.interface.ts';
import type { OnlineLinkEnhancement } from '../../../../helper/interface/optimized-online-link-artwork/optimized-online-link-artwork.interface.ts';
import { OnlineLinkArtworkService } from '../../../resume-navigation/online-link-icon/online-link-artwork.service.ts';
import { HeroSkillIcon } from './hero-skill-icon.ts';

const ICON_SRC = 'https://assets.example.com/assets/spring.svg';
const ICON: BrandLogo = { src: ICON_SRC, width: 24, height: 24, surface: 'light' };
const OPTIMIZED_DARK_PRESENTATION: LogoPresentation = {
  logo: { src: 'data:image/png;base64,optimized-dark', width: 24, height: 24, surface: 'dark' },
  backgroundColor: '#0d1b2d',
};
const OPTIMIZED_LIGHT_PRESENTATION: LogoPresentation = {
  logo: { src: 'data:image/png;base64,optimized-light', width: 24, height: 24, surface: 'light' },
  backgroundColor: '#ffffff',
};
const TRACED_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path fill="rgb(0,0,0)" stroke="rgb(0,0,0)" stroke-width="0" opacity="1" d="M 0 0 L 1 1 Z" /></svg>';
const UNSAFE_TRACED_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><script>alert(1)</script></svg>';

interface PendingEnhancement {
  resolve: (enhancement: OnlineLinkEnhancement) => void;
  reject: (reason: unknown) => void;
}

describe('HeroSkillIcon', () => {
  let fixture: ComponentFixture<HeroSkillIcon> | undefined;
  let pendingEnhancements: PendingEnhancement[];
  let enhance: ReturnType<typeof vi.fn<OnlineLinkArtworkService['enhance']>>;

  beforeEach(() => {
    pendingEnhancements = [];
    enhance = vi.fn<OnlineLinkArtworkService['enhance']>(
      () =>
        new Promise<OnlineLinkEnhancement>((resolve, reject) => {
          pendingEnhancements.push({ resolve, reject });
        }),
    );

    TestBed.configureTestingModule({
      imports: [HeroSkillIcon],
      providers: [{ provide: OnlineLinkArtworkService, useValue: { enhance } }],
    });
  });

  afterEach(() => {
    fixture?.destroy();
    fixture = undefined;
    TestBed.resetTestingModule();
  });

  it('shows the original SVG on the white tile while enhancement is pending', () => {
    fixture = createComponent(ICON_SRC);
    const host = fixture.nativeElement as HTMLElement;
    const image = requireImage(host);

    expect(enhance).toHaveBeenCalledOnce();
    expect(enhance.mock.calls[0]?.[0]).toEqual(ICON);
    expect(enhance.mock.calls[0]?.[1]).toBeUndefined();
    expect(enhance.mock.calls[0]?.[2]).toBeInstanceOf(AbortSignal);
    expect(host.classList.contains('hero-skill-icon')).toBe(true);
    expect(host.classList.contains('hero-skill-icon--light')).toBe(true);
    expect(host.classList.contains('hero-skill-icon--dark')).toBe(false);
    expect(host.style.backgroundColor).toBe('rgb(255, 255, 255)');
    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(image.getAttribute('src')).toBe(ICON_SRC);
    expect(image.getAttribute('width')).toBe('24');
    expect(image.getAttribute('height')).toBe('24');
    expect(image.getAttribute('alt')).toBe('');
  });

  it('uses the traced SVG and dark surface after enhancement resolves', async () => {
    fixture = createComponent(ICON_SRC);
    const host = fixture.nativeElement as HTMLElement;
    const image = requireImage(host);

    getPendingEnhancement(0).resolve({
      presentation: OPTIMIZED_DARK_PRESENTATION,
      tracedSvg: TRACED_SVG,
    });
    await Promise.resolve();
    await fixture.whenStable();

    expect(image.getAttribute('src')).toBe(
      `data:image/svg+xml;charset=utf-8,${encodeURIComponent(TRACED_SVG)}`,
    );
    expect(host.classList.contains('hero-skill-icon--light')).toBe(false);
    expect(host.classList.contains('hero-skill-icon--dark')).toBe(true);
    expect(host.style.backgroundColor).toBe('rgb(13, 27, 45)');
  });

  it('uses the optimized PNG when tracing is unavailable', async () => {
    fixture = createComponent(ICON_SRC);
    const host = fixture.nativeElement as HTMLElement;
    const image = requireImage(host);

    getPendingEnhancement(0).resolve({ presentation: OPTIMIZED_LIGHT_PRESENTATION });
    await Promise.resolve();
    await fixture.whenStable();

    expect(image.getAttribute('src')).toBe(OPTIMIZED_LIGHT_PRESENTATION.logo.src);
    expect(host.classList.contains('hero-skill-icon--light')).toBe(true);
    expect(host.style.backgroundColor).toBe('rgb(255, 255, 255)');
  });

  it('uses the optimized PNG when traced SVG is rejected as unsafe', async () => {
    fixture = createComponent(ICON_SRC);
    const host = fixture.nativeElement as HTMLElement;
    const image = requireImage(host);

    getPendingEnhancement(0).resolve({
      presentation: OPTIMIZED_DARK_PRESENTATION,
      tracedSvg: UNSAFE_TRACED_SVG,
    });
    await Promise.resolve();
    await fixture.whenStable();

    expect(image.getAttribute('src')).toBe(OPTIMIZED_DARK_PRESENTATION.logo.src);
    expect(host.classList.contains('hero-skill-icon--dark')).toBe(true);
  });

  it('restarts enhancement when the source changes and uses the latest result', async () => {
    fixture = createComponent(ICON_SRC);
    const host = fixture.nativeElement as HTMLElement;
    const image = requireImage(host);

    const replacementSrc = 'https://assets.example.com/assets/angular.svg';
    fixture.componentRef.setInput('src', replacementSrc);
    TestBed.tick();

    expect(enhance).toHaveBeenCalledTimes(2);
    expect(enhance.mock.calls[1]?.[0]).toEqual({
      src: replacementSrc,
      width: 24,
      height: 24,
      surface: 'light',
    });
    expect(image.getAttribute('src')).toBe(replacementSrc);

    getPendingEnhancement(1).resolve({ presentation: OPTIMIZED_DARK_PRESENTATION });
    getPendingEnhancement(0).resolve({ presentation: OPTIMIZED_LIGHT_PRESENTATION });
    await Promise.resolve();
    await Promise.resolve();
    await fixture.whenStable();

    expect(image.getAttribute('src')).toBe(OPTIMIZED_DARK_PRESENTATION.logo.src);
    expect(host.classList.contains('hero-skill-icon--dark')).toBe(true);
  });

  it('passes axe checks for a decorative icon on the dark chip', async () => {
    fixture = createComponent(ICON_SRC);
    const host = fixture.nativeElement as HTMLElement;
    host.style.backgroundColor = '#0c3155';

    const { violations } = await axe.run(host);

    expect(violations).toEqual([]);
  });

  function createComponent(src: string): ComponentFixture<HeroSkillIcon> {
    const componentFixture = TestBed.createComponent(HeroSkillIcon);
    componentFixture.componentRef.setInput('src', src);
    TestBed.tick();
    return componentFixture;
  }

  function requireImage(host: HTMLElement): HTMLImageElement {
    const image = host.querySelector<HTMLImageElement>('img');
    expect(image).not.toBeNull();
    if (!image) {
      throw new Error('Image element not found');
    }
    return image;
  }

  function getPendingEnhancement(index: number): PendingEnhancement {
    const pending = pendingEnhancements[index];
    expect(pending).toBeDefined();
    return pending;
  }
});
