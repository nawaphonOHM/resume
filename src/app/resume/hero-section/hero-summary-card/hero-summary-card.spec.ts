import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import axe from 'axe-core';

import { CardShineDirective } from '../../../helper/directive/card-shine/card-shine.directive.ts';
import type { ResumeSummary } from '../../../helper/interface/resume-summary/resume-summary.interface.ts';
import { HeroSummaryCard } from './hero-summary-card.ts';

describe('HeroSummaryCard', () => {
  const summary: ResumeSummary = {
    title: 'Reliable Software Engineering',
    detail: 'I build reliable software for business systems.',
    order_number: 2,
  };

  function renderCard(value = summary): HTMLElement {
    const fixture = TestBed.createComponent(HeroSummaryCard);
    fixture.componentRef.setInput('summary', value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroSummaryCard] });
  });

  it('renders the order number, title and detail in a Material card', () => {
    const host = renderCard();

    expect(host.querySelector('.summary-card')?.classList.contains('card-shine')).toBe(true);
    expect(host.querySelector('.summary-card mat-card-content > p')?.textContent.trim()).toBe(
      summary.detail,
    );
    expect(host.querySelector('.summary-kicker')?.textContent.trim()).toBe('02');
    const title = host.querySelector('.summary-title');
    expect(title?.textContent.trim()).toBe(summary.title);
    expect(title?.hasAttribute('aria-hidden')).toBe(false);
  });

  it('keeps shine styling on the summary card without attaching the directive', () => {
    const fixture = TestBed.createComponent(HeroSummaryCard);
    fixture.componentRef.setInput('summary', summary);
    fixture.detectChanges();

    const directiveHost = fixture.debugElement.query(By.directive(CardShineDirective));
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.summary-card')?.classList.contains('card-shine')).toBe(true);
    expect(directiveHost).toBeNull();
  });

  it('keeps two-digit order numbers unchanged', () => {
    const host = renderCard({ ...summary, order_number: 12 });

    expect(host.querySelector('.summary-kicker')?.textContent.trim()).toBe('12');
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
    const titleCss = /\.summary-title[^{}]*\{[^}]*\}/.exec(combinedCss)?.[0] ?? '';
    const printTitleCss =
      /\.summary-title[^{}]*\{(?=[^}]*grid-column:\s*1\s*\/\s*-1)(?=[^}]*font-size:\s*9pt)[^}]*\}/.exec(
        combinedCss,
      )?.[0] ?? '';

    expect(hostCss).toMatch(/display:\s*flex/);
    expect(hostCss).toMatch(/width:\s*100%/);
    expect(cardCss).toMatch(/flex:\s*1\s+1\s+auto/);
    expect(contentCss).toMatch(/flex:\s*1\s+1\s+auto/);
    expect(titleCss).toMatch(/font-size:\s*clamp\(1\.75rem,\s*3\.5vw,\s*3rem\)/);
    expect(titleCss).toMatch(/text-wrap:\s*balance/);
    expect(titleCss).toMatch(/overflow-wrap:\s*anywhere/);
    expect(printTitleCss).toMatch(/font-weight:\s*800/);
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
