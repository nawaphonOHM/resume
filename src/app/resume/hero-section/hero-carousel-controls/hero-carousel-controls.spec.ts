import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatTabsModule } from '@angular/material/tabs';
import axe from 'axe-core';

import { HeroCarouselControls } from './hero-carousel-controls.ts';
import { HeroPanelDirective } from '../directive/hero-panel.directive.ts';
import { HeroTabPanelRegistry } from '../service/hero-tab-panel-registry.service.ts';

@Component({
  imports: [HeroCarouselControls, HeroPanelDirective, MatTabsModule],
  providers: [HeroTabPanelRegistry],
  template: `
    <mat-tab-nav-panel appHeroPanelDirective aria-label="Test carousel panel"></mat-tab-nav-panel>
    <app-hero-carousel-controls
      [summaryCount]="2"
      [activeIndex]="1"
      [progress]="0.4"
      [(isPlaying)]="isPlaying"
      (slideSelected)="selectedIndex = $event"
    />
  `,
})
class TestHost {
  readonly isPlaying = signal(true);
  selectedIndex = -1;
}

describe('HeroCarouselControls', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHost] });
  });

  it('renders labeled tabs and marks the active slide', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const panel = host.querySelector<HTMLElement>('[role="tabpanel"]');

    expect(host.querySelector('[role="tablist"]')).not.toBeNull();
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-label')).toBe('Show introduction');
    expect(tabs[1].getAttribute('aria-label')).toBe('Show summary 1 of 2');
    expect(tabs[2].getAttribute('aria-label')).toBe('Show summary 2 of 2');
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(panel).not.toBeNull();
    expect(tabs[1].getAttribute('aria-controls')).toBe(panel?.id);
  });

  it('emits the selected slide index when a tab is activated', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    host.querySelector<HTMLButtonElement>('[aria-label="Show summary 2 of 2"]')?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedIndex).toBe(2);
  });

  it('toggles the playing model, accessible state, and playback icon', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector<HTMLButtonElement>('.hero-carousel-playback');

    expect(button?.getAttribute('aria-label')).toBe('Pause carousel');
    expect(button?.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('mat-icon')?.textContent.trim()).toBe('pause');

    button?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.isPlaying()).toBe(false);
    expect(button?.getAttribute('aria-label')).toBe('Play carousel');
    expect(button?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('mat-icon')?.textContent.trim()).toBe('play_arrow');
  });

  it('binds progress only to the active tab dot', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const fills = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      '.hero-carousel-dot-fill',
    );

    expect(fills[0].style.getPropertyValue('--hero-carousel-progress')).toBe('0');
    expect(fills[1].style.getPropertyValue('--hero-carousel-progress')).toBe('0.4');
    expect(fills[2].style.getPropertyValue('--hero-carousel-progress')).toBe('0');
  });

  it('has no accessibility violations', async () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const main = document.createElement('main');
    main.append(fixture.nativeElement as HTMLElement);
    document.body.append(main);

    try {
      expect((await axe.run(main)).violations).toEqual([]);
    } finally {
      main.remove();
    }
  });
});
