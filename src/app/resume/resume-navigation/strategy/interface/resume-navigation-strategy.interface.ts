import type { Type } from '@angular/core';

export interface ResumeNavigationStrategy {
  readonly id: 'desktop' | 'mobile';
  /** Rendered before the toolbar spacer; null renders nothing. */
  readonly sectionsComponent: Type<unknown> | null;
  /** Rendered inside the controls group after the theme toggle. */
  readonly controlsComponent: Type<unknown>;
}
