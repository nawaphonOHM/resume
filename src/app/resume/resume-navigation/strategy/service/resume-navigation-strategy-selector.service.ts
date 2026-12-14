import { BreakpointObserver } from '@angular/cdk/layout';
import { computed, inject, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { RESUME_NAVIGATION_DESKTOP_QUERY } from '../../../../helper/injection-token/prefix/resume/resume-navigation-desktop-query.variable.ts';
import type { ResumeNavigationStrategy } from '../interface/resume-navigation-strategy.interface.ts';
import { RESUME_NAVIGATION_STRATEGIES } from '../injection-token/resume-navigation-strategies.ts';

@Service({ autoProvided: false })
export class ResumeNavigationStrategySelector {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly desktopQuery = inject(RESUME_NAVIGATION_DESKTOP_QUERY);
  private readonly strategies = inject(RESUME_NAVIGATION_STRATEGIES);
  private readonly isDesktop = toSignal(
    this.breakpointObserver.observe(this.desktopQuery).pipe(map(({ matches }) => matches)),
    { initialValue: this.breakpointObserver.isMatched(this.desktopQuery) },
  );

  readonly strategy = computed<ResumeNavigationStrategy>(
    () => this.strategies[this.isDesktop() ? 'desktop' : 'mobile'],
  );
}
