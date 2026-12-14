import {
  computed,
  inject,
  Injector,
  type Provider,
  type ProviderToken,
  type Signal,
} from '@angular/core';
import { DESKTOP_NAVIGATION_STRATEGY } from '../injection-token/resume-navigation-desktop.strategy.ts';
import { MOBILE_NAVIGATION_STRATEGY } from '../injection-token/resume-navigation-mobile.strategy.ts';
import { RESUME_NAVIGATION_STRATEGIES } from '../injection-token/resume-navigation-strategies.ts';
import type { ResumeNavigationStrategy } from '../interface/resume-navigation-strategy.interface.ts';
import { ResumeNavigationStrategySelector } from '../service/resume-navigation-strategy-selector.service.ts';

export function provideResumeNavigationStrategies(): Provider {
  return {
    provide: RESUME_NAVIGATION_STRATEGIES,
    useFactory: () => ({
      desktop: inject(DESKTOP_NAVIGATION_STRATEGY),
      mobile: inject(MOBILE_NAVIGATION_STRATEGY),
    }),
  };
}

export function provideResumeNavigationStrategyStub(
  selected: Signal<ProviderToken<ResumeNavigationStrategy>>,
): Provider {
  return {
    provide: ResumeNavigationStrategySelector,
    useFactory: () => {
      const injector = inject(Injector);
      return { strategy: computed(() => injector.get(selected())) };
    },
  };
}
