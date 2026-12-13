import { Component, inject } from '@angular/core';

import { ResumeDataService } from '../../helper/core/resume-data.service.ts';

@Component({
  selector: 'ohm-resume-footer',
  templateUrl: './resume-footer.html',
})
export class ResumeFooter {
  private readonly resumeData = inject(ResumeDataService);

  protected readonly profile = this.resumeData.profile;
}
