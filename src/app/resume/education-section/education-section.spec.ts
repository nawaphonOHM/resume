/**
 * Verifies EducationSection rendering of degree, institution, study period, GPAX,
 * senior project links, and accessibility semantics.
 */
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';

import { CardShineDirective } from '../../helper/directive/card-shine/card-shine.directive.ts';
import { EducationSection } from './education-section';
import { resumeProfileFixture } from '../../../../test/fixtures/resume-profile.ts';
import {
  createResumeDataServiceStub,
  provideResumeDataServiceStub,
  type ResumeDataServiceStub,
} from '../../../../test/fixtures/resume-data-service-stub.ts';

describe('EducationSection', () => {
  let resumeDataStub: ResumeDataServiceStub;

  beforeEach(() => {
    resumeDataStub = createResumeDataServiceStub(resumeProfileFixture);
    TestBed.configureTestingModule({
      providers: [provideResumeDataServiceStub(resumeDataStub)],
    });
  });

  it('renders degree, institution, period, and GPAX correctly', () => {
    const fullData = resumeProfileFixture;
    const fixture = TestBed.createComponent(EducationSection);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const card = element.querySelector('.education-card');
    const cardText = card?.textContent ?? '';
    const shineDirectiveHost = fixture.debugElement.query(By.directive(CardShineDirective));

    expect(card?.classList.contains('card-shine')).toBe(true);
    expect(card?.classList.contains('card-shine--dark')).toBe(false);
    expect(shineDirectiveHost.nativeElement).toBe(card);
    expect(cardText).toContain(fullData.education.degree);
    expect(cardText).toContain(fullData.education.institution);
    expect(cardText).toContain(fullData.education.period);
    expect(cardText).toContain(fullData.education.gpax);
    expect(cardText).not.toContain('[object Object]');
  });

  it('renders senior project name and external repository link', () => {
    const fullData = resumeProfileFixture;
    const fixture = TestBed.createComponent(EducationSection);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const projectTitle = element.querySelector('.project-title');
    expect(projectTitle?.textContent).toContain(fullData.education.seniorProject.name);

    const projectLink = element.querySelector<HTMLAnchorElement>('.project-link');
    expect(projectLink).not.toBeNull();
    expect(projectLink?.getAttribute('href')).toBe(fullData.education.seniorProject.url);
    expect(projectLink?.getAttribute('target')).toBe('_blank');
    expect(projectLink?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(projectLink?.getAttribute('aria-label')).toContain(
      fullData.education.seniorProject.name,
    );
  });

  it('preserves section landmark and ARIA heading associations', () => {
    const fixture = TestBed.createComponent(EducationSection);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const section = element.querySelector('section#education');

    expect(section).not.toBeNull();
    expect(section?.getAttribute('data-resume-section')).toBe('');
    expect(section?.getAttribute('aria-labelledby')).toBe('education-title');

    const heading = element.querySelector('#education-title');
    expect(heading?.textContent.trim()).toBe('Education');
  });

  it('renders nothing while education data is unavailable', () => {
    resumeDataStub.profile.set(undefined);
    const fixture = TestBed.createComponent(EducationSection);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('section#education')).toBeNull();
  });
});
