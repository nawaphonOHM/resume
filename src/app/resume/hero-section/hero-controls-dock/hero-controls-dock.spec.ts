import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';

import { MockIntersectionObserver } from '../../../../test-setup';
import { HeroControlsDock } from './hero-controls-dock.ts';

@Component({
  imports: [HeroControlsDock],
  template: `
    <ohm-hero-controls-dock>
      <button type="button" class="projected-control">{{ label }}</button>
    </ohm-hero-controls-dock>
  `,
})
class TestHost {
  readonly label = 'Pause carousel';
}

let observer: MockIntersectionObserver;

function createMockObserver(
  callback: IntersectionObserverCallback,
  options?: IntersectionObserverInit,
): IntersectionObserver {
  observer = new MockIntersectionObserver(callback, options);
  return observer;
}

describe('HeroControlsDock', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'IntersectionObserver').mockImplementation(createMockObserver);
    TestBed.configureTestingModule({ imports: [TestHost] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function createFixture() {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  function notify(isIntersecting: boolean, top: number): void {
    const entry = {
      isIntersecting,
      boundingClientRect: { top } as DOMRectReadOnly,
      rootBounds: { bottom: 700 } as DOMRectReadOnly,
    } as IntersectionObserverEntry;

    observer.callback?.([entry], observer);
  }

  function dockFrame(fixture: { nativeElement: unknown }): HTMLElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector('.hero-controls-dock');
  }

  it('projects the decorated controls and observes a hidden anchor after them', async () => {
    const fixture = await createFixture();
    const host = fixture.nativeElement as HTMLElement;
    const anchor = host.querySelector('.hero-controls-dock-anchor');

    expect(dockFrame(fixture)?.querySelector('.projected-control')).not.toBeNull();
    expect(anchor?.getAttribute('aria-hidden')).toBe('true');
    expect(anchor?.previousElementSibling).toBe(dockFrame(fixture));
    fixture.destroy();
  });

  it('floats while the anchor is below the viewport', async () => {
    const fixture = await createFixture();

    notify(false, 701);
    fixture.detectChanges();

    expect(dockFrame(fixture)?.classList.contains('hero-controls-dock--floating')).toBe(true);
    fixture.destroy();
  });

  it('docks when the anchor intersects the viewport', async () => {
    const fixture = await createFixture();

    notify(false, 701);
    notify(true, 699);
    fixture.detectChanges();

    expect(dockFrame(fixture)?.classList.contains('hero-controls-dock--floating')).toBe(false);
    fixture.destroy();
  });

  it('does not float when the anchor is above the viewport', async () => {
    const fixture = await createFixture();

    notify(false, -1);
    fixture.detectChanges();

    expect(dockFrame(fixture)?.classList.contains('hero-controls-dock--floating')).toBe(false);
    fixture.destroy();
  });

  it('disconnects its observer when destroyed', async () => {
    const fixture = await createFixture();
    const disconnect = vi.spyOn(observer, 'disconnect');

    fixture.destroy();

    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('has no accessibility violations while floating', async () => {
    const fixture = await createFixture();
    notify(false, 701);
    fixture.detectChanges();

    const main = document.createElement('main');
    main.append(fixture.nativeElement as HTMLElement);
    document.body.append(main);

    try {
      expect((await axe.run(main)).violations).toEqual([]);
    } finally {
      main.remove();
      fixture.destroy();
    }
  });
});
