import { signal, Service } from '@angular/core';
import type { MatTabNavPanel } from '@angular/material/tabs';

/** Stores the tab panel associated with one hero section instance. */
@Service({ autoProvided: false })
export class HeroTabPanelRegistry {
  private readonly _panel = signal<MatTabNavPanel | undefined>(undefined);

  /** Currently registered hero tab panel, if any. */
  readonly panel = this._panel.asReadonly();

  /** Registers a panel for the hero carousel navigation controls. */
  register(panel: MatTabNavPanel): void {
    this._panel.set(panel);
  }

  /** Unregisters the panel only if it is still the currently registered panel. */
  unregister(panel: MatTabNavPanel): void {
    if (this._panel() === panel) {
      this._panel.set(undefined);
    }
  }
}
