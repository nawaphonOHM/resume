/**
 * Verifies ProfileSidebar rendering of skills chips and its accessible landmark.
 */
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';

import { ProfileSidebar } from './profile-sidebar';
import { CardShineDirective } from '../../helper/directive/card-shine/card-shine.directive.ts';
import { resumeProfileFixture } from '../../../../test/fixtures/resume-profile.ts';
import {
  createResumeDataServiceStub,
  provideResumeDataServiceStub,
  type ResumeDataServiceStub,
} from '../../../../test/fixtures/resume-data-service-stub.ts';

describe('ProfileSidebar', () => {
  let resumeDataStub: ResumeDataServiceStub;

  beforeEach(() => {
    resumeDataStub = createResumeDataServiceStub(resumeProfileFixture);
    TestBed.configureTestingModule({
      providers: [provideResumeDataServiceStub(resumeDataStub)],
    });
  });

  it('renders skill chips matching the profile skills array', () => {
    const fullData = resumeProfileFixture;
    const fixture = TestBed.createComponent(ProfileSidebar);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const chips = Array.from(element.querySelectorAll('mat-chip'));
    const panel = element.querySelector('.skills-panel');
    const shineDirectiveHost = fixture.debugElement.query(By.directive(CardShineDirective));

    expect(chips.length).toBe(fullData.skills.length);
    expect(chips.map((chip) => chip.textContent.trim())).toEqual(fullData.skills);
    expect(panel?.classList.contains('card-shine')).toBe(true);
    expect(panel?.classList.contains('card-shine--dark')).toBe(true);
    expect(shineDirectiveHost.nativeElement).toBe(panel);
  });

  it('renders skills without profile details or external links', () => {
    const fullData = resumeProfileFixture;
    const fixture = TestBed.createComponent(ProfileSidebar);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.links-list')).toBeNull();
    expect(element.querySelector('section#profile')).toBeNull();
    expect(element.querySelector('dl')).toBeNull();
    expect(element.textContent).not.toContain(fullData.details.email);
    expect(element.textContent).not.toContain(fullData.details.phoneLabel);
    expect(element.querySelector('mat-card-title')).toBeNull();
    expect(element.querySelectorAll('a[target="_blank"]')).toHaveLength(0);
    expect(element.querySelectorAll('a[href^="mailto:"]')).toHaveLength(0);
  });

  it('preserves section landmark and ARIA label associations', () => {
    const fixture = TestBed.createComponent(ProfileSidebar);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const aside = element.querySelector('aside');
    expect(aside?.getAttribute('aria-label')).toBe('Core skills');

    const skillsSection = element.querySelector('section#skills');
    expect(skillsSection?.getAttribute('data-resume-section')).toBe('');
    expect(skillsSection?.getAttribute('aria-labelledby')).toBe('skills-title');
    expect(element.querySelector('#profile')).toBeNull();
  });

  it('passes axe checks for the Skills landmark', async () => {
    const fixture = TestBed.createComponent(ProfileSidebar);
    fixture.detectChanges();

    const main = document.createElement('main');
    main.append(fixture.nativeElement as HTMLElement);
    document.body.append(main);
    const { violations } = await axe.run(main);
    main.remove();

    expect(violations).toEqual([]);
  });

  it('renders nothing while skills data is unavailable', () => {
    resumeDataStub.profile.set(undefined);
    const fixture = TestBed.createComponent(ProfileSidebar);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('aside')).toBeNull();
  });
});
