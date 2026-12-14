import { BreakpointObserver, type BreakpointState } from '@angular/cdk/layout';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RESUME_NAVIGATION_DESKTOP_QUERY } from '../../../../helper/injection-token/prefix/resume/resume-navigation-desktop-query.variable.ts';
import type { ResumeNavigationStrategy } from '../interface/resume-navigation-strategy.interface.ts';
import { DesktopDownloadButton as ActualDesktopDownloadButton } from '../../desktop-download-button/desktop-download-button.ts';
import { DesktopSectionLinks as ActualDesktopSectionLinks } from '../../desktop-section-links/desktop-section-links.ts';
import { MobileNavigationMenu as ActualMobileNavigationMenu } from '../../mobile-navigation-menu/mobile-navigation-menu.ts';
import { RESUME_NAVIGATION_STRATEGIES } from '../injection-token/resume-navigation-strategies.ts';
import { provideResumeNavigationStrategies } from '../provider/provider.ts';
import { ResumeNavigationStrategySelector } from './resume-navigation-strategy-selector.service.ts';

class DesktopSectionLinks {
  readonly testStub = true;
}

class DesktopDownloadButton {
  readonly testStub = true;
}

class MobileNavigationMenu {
  readonly testStub = true;
}

const DESKTOP_STRATEGY = {
  id: 'desktop',
  sectionsComponent: DesktopSectionLinks,
  controlsComponent: DesktopDownloadButton,
} as const satisfies ResumeNavigationStrategy;

const MOBILE_STRATEGY = {
  id: 'mobile',
  sectionsComponent: null,
  controlsComponent: MobileNavigationMenu,
} as const satisfies ResumeNavigationStrategy;

const DESKTOP_QUERY = '(min-width: 48rem)';

describe('ResumeNavigationStrategySelector', () => {
  let breakpointChanges: Subject<BreakpointState>;
  let breakpointObserver: Pick<BreakpointObserver, 'observe' | 'isMatched'>;

  beforeEach(() => {
    breakpointChanges = new Subject<BreakpointState>();
    breakpointObserver = {
      observe: vi.fn(() => breakpointChanges.asObservable()),
      isMatched: vi.fn(() => false),
    };

    TestBed.configureTestingModule({
      providers: [
        ResumeNavigationStrategySelector,
        { provide: BreakpointObserver, useValue: breakpointObserver },
        {
          provide: RESUME_NAVIGATION_STRATEGIES,
          useValue: { desktop: DESKTOP_STRATEGY, mobile: MOBILE_STRATEGY },
        },
      ],
    });
  });

  it('uses the initial match from BreakpointObserver.isMatched', () => {
    vi.mocked(breakpointObserver.isMatched).mockReturnValue(true);

    const selector = TestBed.inject(ResumeNavigationStrategySelector);

    expect(breakpointObserver.isMatched).toHaveBeenCalledWith(DESKTOP_QUERY);
    expect(breakpointObserver.observe).toHaveBeenCalledWith(DESKTOP_QUERY);
    expect(selector.strategy()).toBe(DESKTOP_STRATEGY);
  });

  it('switches strategies as the breakpoint observer reports viewport changes', () => {
    const selector = TestBed.inject(ResumeNavigationStrategySelector);

    expect(selector.strategy()).toBe(MOBILE_STRATEGY);

    breakpointChanges.next({ matches: true, breakpoints: { [DESKTOP_QUERY]: true } });
    expect(selector.strategy()).toBe(DESKTOP_STRATEGY);

    breakpointChanges.next({ matches: false, breakpoints: { [DESKTOP_QUERY]: false } });
    expect(selector.strategy()).toBe(MOBILE_STRATEGY);
  });

  it('uses the configured desktop media-query token', () => {
    expect(TestBed.inject(RESUME_NAVIGATION_DESKTOP_QUERY)).toBe(DESKTOP_QUERY);
  });

  it('resolves the registry to real desktop and mobile strategies', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideResumeNavigationStrategies()] });

    const strategies = TestBed.inject(RESUME_NAVIGATION_STRATEGIES);

    expect(strategies.desktop).toEqual({
      id: 'desktop',
      sectionsComponent: ActualDesktopSectionLinks,
      controlsComponent: ActualDesktopDownloadButton,
    });
    expect(strategies.mobile).toEqual({
      id: 'mobile',
      sectionsComponent: null,
      controlsComponent: ActualMobileNavigationMenu,
    });
  });
});
