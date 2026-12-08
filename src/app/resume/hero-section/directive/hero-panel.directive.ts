import { Directive, ElementRef, inject } from '@angular/core';
import { MatTabNavPanel } from '@angular/material/tabs';

@Directive({
  selector: '[appHeroPanelDirective]',
  exportAs: 'appHeroPanel',
})
export class HeroPanelDirective {
  /** Material tab panel instance associated with this host element. */
  readonly tabPanel = inject(MatTabNavPanel);

  private readonly _heroPanelElement = inject<ElementRef<HTMLElement>>(ElementRef);

  get heroPanelElement(): ElementRef<HTMLElement> {
    return this._heroPanelElement;
  }
}
