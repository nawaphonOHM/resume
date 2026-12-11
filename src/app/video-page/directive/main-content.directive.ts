import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[ohm-main-content]',
})
export class MainContentDirective {
  private readonly _mainContent = inject<ElementRef<HTMLElement>>(ElementRef);

  get mainContent(): ElementRef<HTMLElement> {
    return this._mainContent;
  }
}
