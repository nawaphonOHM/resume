import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { MatTabNavPanel } from '@angular/material/tabs';

import { HeroTabPanelRegistry } from '../service/hero-tab-panel-registry.service.ts';

@Directive({
  selector: '[appHeroPanelDirective]',
})
export class HeroPanelDirective {
  /** Material tab panel instance associated with this host element. */
  readonly tabPanel = inject(MatTabNavPanel);

  private readonly _heroPanelElement = inject<ElementRef<HTMLElement>>(ElementRef);

  get heroPanelElement(): ElementRef<HTMLElement> {
    return this._heroPanelElement;
  }

  constructor() {
    const registry = inject(HeroTabPanelRegistry);
    registry.register(this.tabPanel);
    inject(DestroyRef).onDestroy(() => {
      registry.unregister(this.tabPanel);
    });
  }
}
