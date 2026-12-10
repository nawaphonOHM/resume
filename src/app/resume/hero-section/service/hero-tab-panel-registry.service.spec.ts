import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatTabNavPanel, MatTabsModule } from '@angular/material/tabs';
import { By } from '@angular/platform-browser';

import { HeroTabPanelRegistry } from './hero-tab-panel-registry.service.ts';

@Component({
  imports: [MatTabsModule],
  template: `
    <mat-tab-nav-panel [attr.aria-label]="panelLabels[0]"></mat-tab-nav-panel>
    <mat-tab-nav-panel [attr.aria-label]="panelLabels[1]"></mat-tab-nav-panel>
  `,
})
class TestHost {
  readonly panelLabels = ['First panel', 'Second panel'] as const;
}

describe('HeroTabPanelRegistry', () => {
  let registry: HeroTabPanelRegistry;
  let panels: MatTabNavPanel[];

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHost], providers: [HeroTabPanelRegistry] });
    registry = TestBed.inject(HeroTabPanelRegistry);

    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    panels = fixture.debugElement
      .queryAll(By.directive(MatTabNavPanel))
      .map((panelElement) => panelElement.injector.get(MatTabNavPanel));
  });

  it('exposes a registered panel', () => {
    const panel = panels[0];

    registry.register(panel);

    expect(registry.panel()).toBe(panel);
  });

  it('only unregisters the panel that is currently registered', () => {
    const panel = panels[0];
    const otherPanel = panels[1];
    registry.register(panel);

    registry.unregister(otherPanel);

    expect(registry.panel()).toBe(panel);

    registry.unregister(panel);

    expect(registry.panel()).toBeUndefined();
  });
});
