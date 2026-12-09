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
