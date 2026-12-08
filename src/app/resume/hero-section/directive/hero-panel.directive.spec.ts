import { Component, ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatTabNavPanel, MatTabsModule } from '@angular/material/tabs';
import { By } from '@angular/platform-browser';

import { HeroPanelDirective } from './hero-panel.directive';

@Component({
  imports: [MatTabsModule, HeroPanelDirective],
  template:
    '<mat-tab-nav-panel appHeroPanelDirective [attr.aria-label]="panelLabel"></mat-tab-nav-panel>',
})
class TestHost {
  readonly panelLabel = 'Test panel';
}

describe('HeroPanelDirective', () => {
  it('exposes its Material tab panel and host element', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const host = fixture.debugElement.query(By.directive(HeroPanelDirective));
    const panel = host.injector.get(MatTabNavPanel);
    const directive = host.injector.get(HeroPanelDirective);

    expect(directive.tabPanel).toBe(panel);
    expect(directive.heroPanelElement).toBeInstanceOf(ElementRef);
    expect(directive.heroPanelElement.nativeElement).toBe(host.nativeElement);
  });
});
