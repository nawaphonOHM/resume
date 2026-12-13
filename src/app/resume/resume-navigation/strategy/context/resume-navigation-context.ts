import type { Signal } from '@angular/core';
import type { ProgressSpinnerMode } from '@angular/material/progress-spinner';

import type { ResumeNavigationSection } from '../../../../helper/interface/resume-navigation-section/resume-navigation-section.interface.ts';
import type { ResumeSectionId } from '../../../../helper/type/resume-section-id.type.ts';

export abstract class ResumeNavigationContext {
  abstract readonly sections: readonly ResumeNavigationSection[];
  abstract readonly activeSection: Signal<ResumeSectionId>;
  abstract readonly downloadPending: Signal<boolean>;
  abstract readonly downloadAvailable: Signal<boolean | null>;
  abstract readonly downloadProgress: Signal<number | null>;
  abstract readonly downloadSpinnerMode: Signal<ProgressSpinnerMode>;
  abstract readonly downloadControlLabel: Signal<string>;
  abstract readonly downloadControlText: Signal<string>;
  abstract requestDownload(): void;
}
