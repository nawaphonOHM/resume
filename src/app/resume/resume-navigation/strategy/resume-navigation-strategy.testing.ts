import { computed, inject, Injector } from '@angular/core';
import type { Provider, ProviderToken, Signal } from '@angular/core';

import type { ResumeNavigationStrategy } from './interface/resume-navigation-strategy.interface.ts';
import { ResumeNavigationStrategySelector } from './service/resume-navigation-strategy-selector.service.ts';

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
