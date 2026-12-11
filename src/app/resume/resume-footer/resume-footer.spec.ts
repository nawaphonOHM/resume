import { TestBed } from '@angular/core/testing';
import axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  createResumeDataServiceStub,
  provideResumeDataServiceStub,
  type ResumeDataServiceStub,
} from '../../../../test/fixtures/resume-data-service-stub.ts';
import { resumeProfileFixture } from '../../../../test/fixtures/resume-profile.ts';
import { ResumeFooter } from './resume-footer';

describe('ResumeFooter', () => {
  let resumeDataStub: ResumeDataServiceStub;

  beforeEach(() => {
    resumeDataStub = createResumeDataServiceStub(resumeProfileFixture);
    TestBed.configureTestingModule({
      imports: [ResumeFooter],
      providers: [provideResumeDataServiceStub(resumeDataStub)],
    });
  });

  it('renders the candidate name, title, and location in a footer landmark', () => {
    const fixture = TestBed.createComponent(ResumeFooter);
    fixture.detectChanges();

    const footer = (fixture.nativeElement as HTMLElement).querySelector('footer');

    expect(footer).not.toBeNull();
    expect(footer?.textContent).toContain(resumeProfileFixture.name);
    expect(footer?.textContent).toContain(resumeProfileFixture.title);
    expect(footer?.textContent).toContain(resumeProfileFixture.details.location);
  });

  it('renders nothing while the profile is unavailable', () => {
    resumeDataStub.profile.set(undefined);
    const fixture = TestBed.createComponent(ResumeFooter);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('footer')).toBeNull();
  });

  it('passes axe checks for the footer landmark', async () => {
    const fixture = TestBed.createComponent(ResumeFooter);
    fixture.detectChanges();

    const { violations } = await axe.run(fixture.nativeElement as HTMLElement);

    expect(violations).toEqual([]);
  });
});
