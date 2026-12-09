import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';

import { HeroSummaryCard } from './hero-summary-card.ts';

describe('HeroSummaryCard', () => {
  function renderCard(): HTMLElement {
    const fixture = TestBed.createComponent(HeroSummaryCard);
    fixture.componentRef.setInput('statement', 'I build reliable software for business systems.');
    fixture.componentRef.setInput('position', 2);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroSummaryCard] });
  });

  it('renders the statement and a zero-padded hidden position in a Material card', () => {
    const host = renderCard();

    expect(host.querySelector('.summary-card mat-card-content > p')?.textContent.trim()).toBe(
      'I build reliable software for business systems.',
    );
    expect(host.querySelector('.summary-number')?.textContent.trim()).toBe('02');
    expect(host.querySelector('.summary-number')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('stretches the card to fill its slide and keeps its content top-aligned', () => {
    renderCard();
    const combinedCss = Array.from(document.querySelectorAll('style'))
      .map((element) => element.textContent)
      .join('\n');
    const hostCss = /\[_nghost-[^\]]+\]\s*\{[^}]*\}/.exec(combinedCss)?.[0] ?? '';
    const cardCss = /\.summary-card[^{}]*\{[^}]*\}/.exec(combinedCss)?.[0] ?? '';
    const contentCss =
      /\.summary-card[^{}]*mat-card-content[^{}]*\{[^}]*\}/.exec(combinedCss)?.[0] ?? '';

    expect(hostCss).toMatch(/display:\s*flex/);
    expect(hostCss).toMatch(/width:\s*100%/);
    expect(cardCss).toMatch(/flex:\s*1\s+1\s+auto/);
    expect(contentCss).toMatch(/flex:\s*1\s+1\s+auto/);
    expect(combinedCss).toMatch(/justify-content:\s*flex-start/);
    expect(combinedCss).not.toMatch(/min-height:\s*20rem/);
  });

  it('has no accessibility violations', async () => {
    const main = document.createElement('main');
    main.append(renderCard());
    document.body.append(main);

    try {
      expect((await axe.run(main)).violations).toEqual([]);
    } finally {
      main.remove();
    }
  });
});
