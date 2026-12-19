import { computed, signal, type Provider } from '@angular/core';
import { vi } from 'vitest';

import { ResumeDataService } from '../../src/app/helper/core/resume-data.service.ts';
import type { ResumeProfile } from '../../src/app/helper/interface/resume-profile/resume-profile.interface.ts';
import type { ResumeLink } from '../../src/app/helper/interface/ressume-link/resume-link.interface.ts';
import type { ResumeSkill } from '../../src/app/helper/interface/resume-skill/resume-skill.interface.ts';

export function createResumeDataServiceStub(profile?: ResumeProfile) {
  const profileSignal = signal<ResumeProfile | undefined>(profile);

  return {
    profile: profileSignal,
    isReady: computed(() => profileSignal() !== undefined),
    links: computed<readonly ResumeLink[]>(() => profileSignal()?.links ?? []),
    skills: computed<readonly ResumeSkill[] | undefined>(() => profileSignal()?.skills),
    experience: computed(() => profileSignal()?.experience),
    experienceSummary: computed(() => profileSignal()?.experienceSummary),
    education: computed(() => profileSignal()?.education),
    isLoading: signal(false),
    hasError: signal(false),
    reloadAll: vi.fn<ResumeDataService['reloadAll']>(),
  };
}

export type ResumeDataServiceStub = ReturnType<typeof createResumeDataServiceStub>;

export function provideResumeDataServiceStub(stub: ResumeDataServiceStub): Provider {
  return { provide: ResumeDataService, useValue: stub };
}
