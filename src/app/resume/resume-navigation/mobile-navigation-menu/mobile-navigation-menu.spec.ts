import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { MatMenuTrigger } from '@angular/material/menu';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ResumeNavigationSection } from '../../../helper/interface/resume-navigation-section/resume-navigation-section.interface.ts';
import type { ResumeSectionId } from '../../../helper/type/resume-section-id.type.ts';
import { ResumeNavigationContext } from '../strategy/context/resume-navigation-context.ts';
import { MobileNavigationMenu } from './mobile-navigation-menu.ts';

class TestNavigationContext extends ResumeNavigationContext {
  readonly sections: readonly ResumeNavigationSection[] = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
  ];
  readonly activeSection = signal<ResumeSectionId>('experience');
  readonly downloadPending = signal(false);
  readonly downloadAvailable = signal<boolean | null>(true);
  readonly downloadProgress = signal<number | null>(null);
  readonly downloadSpinnerMode = signal<'indeterminate'>('indeterminate');
  readonly downloadControlLabel = signal('Download résumé as PDF');
  readonly downloadControlText = signal('Download PDF');
  readonly requestDownload = vi.fn();
}

describe('MobileNavigationMenu', () => {
  let context: TestNavigationContext;
  let fixture: ComponentFixture<MobileNavigationMenu>;

  beforeEach(async () => {
    context = new TestNavigationContext();

    await TestBed.configureTestingModule({
      imports: [MobileNavigationMenu],
      providers: [{ provide: ResumeNavigationContext, useValue: context }, provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MobileNavigationMenu);
    fixture.detectChanges();
  });

  it('opens the encapsulated menu with active section links and the download item', async () => {
    const trigger = fixture.debugElement
      .query(By.directive(MatMenuTrigger))
      .injector.get(MatMenuTrigger);
    trigger.openMenu();
    fixture.detectChanges();
    await fixture.whenStable();

    const menu = document.querySelector<HTMLElement>('[role="menu"]');
    expect(menu).not.toBeNull();
    if (!menu) {
      throw new Error('Menu element not found');
    }

    const sectionLinks = Array.from(menu.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]'));
    expect(sectionLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/#about',
      '/#experience',
    ]);
    expect(sectionLinks[0].textContent).toContain('About');
    expect(sectionLinks[1].textContent).toContain('Experience');
    expect(sectionLinks[1].getAttribute('aria-current')).toBe('location');
    expect(menu.querySelector('[role="separator"]')).not.toBeNull();

    const downloadItem = menu.querySelector<HTMLButtonElement>('button[role="menuitem"]');
    expect(downloadItem).not.toBeNull();
    if (!downloadItem) {
      throw new Error('Download item not found');
    }
    expect(downloadItem.getAttribute('aria-label')).toBe('Download résumé as PDF');
    expect(downloadItem.textContent).toContain('Download PDF');

    downloadItem.click();
    expect(context.requestDownload).toHaveBeenCalledOnce();
  });

  it('keeps the menu trigger accessibly named', () => {
    const trigger = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[aria-label="Open section menu"]',
    );

    expect(trigger).not.toBeNull();
  });
});
