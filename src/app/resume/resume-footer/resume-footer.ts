import { Component, inject } from '@angular/core';

import { ResumeDataService } from '../../helper/core/resume-data.service.ts';

@Component({
  selector: 'ohm-resume-footer',
  template: `
    @if (profile(); as profile) {
      <footer class="border-t border-outline bg-surface text-muted text-[0.88rem]">
        <div
          class="mx-auto flex w-full max-w-resume flex-col gap-1 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"
        >
          <p class="m-0">{{ profile.name }} · {{ profile.title }}</p>
          <p class="m-0">{{ profile.details.location }}</p>
        </div>
      </footer>
    }
  `,
})
export class ResumeFooter {
  private readonly resumeData = inject(ResumeDataService);

  protected readonly profile = this.resumeData.profile;
}
