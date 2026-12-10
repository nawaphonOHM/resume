import { Component, ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatTabNavPanel, MatTabsModule } from '@angular/material/tabs';
import { By } from '@angular/platform-browser';

import { HeroTabPanelRegistry } from '../service/hero-tab-panel-registry.service.ts';
import { HeroPanelDirective } from './hero-panel.directive';

@Component({
  imports: [MatTabsModule, HeroPanelDirective],
  providers: [HeroTabPanelRegistry],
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
    const registry = fixture.debugElement.injector.get(HeroTabPanelRegistry);

    expect(directive.tabPanel).toBe(panel);
    expect(directive.heroPanelElement).toBeInstanceOf(ElementRef);
    expect(directive.heroPanelElement.nativeElement).toBe(host.nativeElement);
    expect(registry.panel()).toBe(panel);

    fixture.destroy();

    expect(registry.panel()).toBeUndefined();
  });
});
