import { Directive, inject } from '@angular/core';
import { MatTabNav } from '@angular/material/tabs';

import { HeroTabPanelRegistry } from '../service/hero-tab-panel-registry.service.ts';

/**
 * Links a Material tab nav bar to the panel registered by `HeroPanelDirective`.
 *
 * The panel must be rendered statically before the nav bar so it registers before this directive is
 * constructed.
 */
@Directive({
  selector: '[mat-tab-nav-bar][appHeroTabNavDirective]',
})
export class HeroTabNavDirective {
  private readonly registry = inject(HeroTabPanelRegistry);
  private readonly tabNav = inject(MatTabNav);

  constructor() {
    const panel = this.registry.panel();
    if (!panel) {
      throw new Error('appHeroTabNavDirective requires a registered appHeroPanelDirective panel.');
    }

    this.tabNav.tabPanel = panel;
  }
}
