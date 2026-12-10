import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatTabNav, MatTabNavPanel, MatTabsModule } from '@angular/material/tabs';
import { By } from '@angular/platform-browser';

import { HeroPanelDirective } from './hero-panel.directive.ts';
import { HeroTabNavDirective } from './hero-tab-nav.directive.ts';
import { HeroTabPanelRegistry } from '../service/hero-tab-panel-registry.service.ts';

@Component({
  imports: [HeroPanelDirective, HeroTabNavDirective, MatTabsModule],
  providers: [HeroTabPanelRegistry],
  template: `
    <mat-tab-nav-panel appHeroPanelDirective [attr.aria-label]="panelLabel"></mat-tab-nav-panel>
    <div mat-tab-nav-bar appHeroTabNavDirective [attr.aria-label]="controlsLabel">
      <button mat-tab-link [active]="true" aria-label="Test slide">Slide</button>
    </div>
  `,
})
class LinkedNavTestHost {
  readonly panelLabel = 'Test carousel panel';
  readonly controlsLabel = 'Test carousel controls';
}

@Component({
  imports: [HeroTabNavDirective, MatTabsModule],
  providers: [HeroTabPanelRegistry],
  template: `
    <div mat-tab-nav-bar appHeroTabNavDirective [attr.aria-label]="controlsLabel">
      <button mat-tab-link [active]="true" aria-label="Test slide">Slide</button>
    </div>
  `,
})
class MissingPanelTestHost {
  readonly controlsLabel = 'Test carousel controls';
}

describe('HeroTabNavDirective', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [LinkedNavTestHost, MissingPanelTestHost] });
  });

  it('links the nav bar to the earlier panel and preserves Material ARIA wiring', () => {
    const fixture = TestBed.createComponent(LinkedNavTestHost);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const panelElement = host.querySelector<HTMLElement>('[role="tabpanel"]');
    const tabElement = host.querySelector<HTMLElement>('[role="tab"]');
    const navDebugElement = fixture.debugElement.query(By.directive(HeroTabNavDirective));
    const panelDebugElement = fixture.debugElement.query(By.directive(HeroPanelDirective));
    const nav = navDebugElement.injector.get(MatTabNav);
    const panel = panelDebugElement.injector.get(MatTabNavPanel);

    expect(nav.tabPanel).toBe(panel);
    expect(host.querySelector('[role="tablist"]')).not.toBeNull();
    expect(panelElement?.id).toBeTruthy();
    expect(tabElement?.getAttribute('aria-controls')).toBe(panelElement?.id);
  });

  it('throws a clear error when no panel has been registered', () => {
    expect(() => {
      const fixture = TestBed.createComponent(MissingPanelTestHost);
      fixture.detectChanges();
    }).toThrow('appHeroTabNavDirective requires a registered appHeroPanelDirective panel.');
  });
});
