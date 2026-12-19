/**
 * Verifies ResumeDataService HTTP resource instantiation, base URL injection,
 * request headers, partial/full progress aggregation, error handling, and reloadAll.
 */
import { ApplicationRef } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ResumeDataService } from './resume-data.service.ts';
import { resumeApiRetryInterceptor } from '../interceptor/resume-api-retry.interceptor.ts';
import { RESUME_API_RETRY_COUNT } from '../injection-token/prefix/resume/resume-api-retry-count.variable.ts';
import { RESUME_API_RETRY_DELAY_MS } from '../injection-token/prefix/resume/resume-api-retry-delay-ms.variable.ts';
import { RESUME_API_RETRY_DELAY_MULTIPLIER } from '../injection-token/prefix/resume/resume-api-retry-delay-multiplier.variable.ts';
import { RESUME_DATA_API_BASE_URL } from '../injection-token/prefix/resume/resume-data-api-base-url.variable.ts';
import { IMAGE_ASSET_ORIGIN } from '../injection-token/prefix/image-asset/image-asset-origin.variable.ts';
import type { ResumeDetails } from '../interface/resume-details/resume-details.interface.ts';
import type { ResumeLink } from '../interface/ressume-link/resume-link.interface.ts';
import type { Experience } from '../interface/experience/experience.interface.ts';
import type { ResumeEducation } from '../interface/resume-education/resume-education.interface.ts';
import type { ResumeProfile } from '../interface/resume-profile/resume-profile.interface.ts';
import type { ResumeSummary } from '../interface/resume-summary/resume-summary.interface.ts';
import type { ResumeSkill } from '../interface/resume-skill/resume-skill.interface.ts';
import type { ResumeSkillAsset } from '../interface/resume-skill/resume-skill-asset.interface.ts';
import type { ApiResponse } from '../interface/api-response/api-response.interface.ts';

describe('ResumeDataService', () => {
  let service: ResumeDataService;
  let httpMock: HttpTestingController;
  let appRef: ApplicationRef;

  const mockName = 'Jane Doe';
  const mockTitle = 'Staff Engineer';
  const mockExperienceSummary = 'An experienced engineer building reliable financial systems.';
  const mockSummaries: readonly ResumeSummary[] = [
    {
      title: 'Frontend Engineering',
      detail: 'Build accessible, responsive application interfaces.',
      order_number: 2,
    },
    {
      title: 'Backend Engineering',
      detail: 'Design reliable services and data integrations.',
      order_number: 1,
    },
  ];
  const expectedSummaries: readonly ResumeSummary[] = [
    {
      title: 'Backend Engineering',
      detail: 'Design reliable services and data integrations.',
      order_number: 1,
    },
    {
      title: 'Frontend Engineering',
      detail: 'Build accessible, responsive application interfaces.',
      order_number: 2,
    },
  ];
  const mockDetails: ResumeDetails = {
    location: 'Bangkok, Thailand',
    phoneLabel: 'Available on request',
    email: 'jane@example.com',
    nationality: 'Thai',
    birthDate: '1 January 1995',
  };
  const mockLinks: readonly ResumeLink[] = [
    {
      label: 'GitHub',
      url: 'https://github.com/janedoe',
    },
  ];
  const mockSkillAssets: readonly ResumeSkillAsset[] = [
    { url: 'spring.svg' },
    { url: 'RDBMS.svg' },
    { url: 'apache-kafka.svg' },
    { url: 'redis.svg' },
    { url: 'angular.svg' },
    { url: 'react.svg' },
    { url: 'go.svg' },
  ];
  const expectedSkills: readonly ResumeSkill[] = [
    {
      label: 'Spring',
      icon: {
        src: 'https://ohm-mho.space/assets/spring.svg',
        width: 24,
        height: 24,
        surface: 'light',
      },
    },
    {
      label: 'RDBMS',
      icon: {
        src: 'https://ohm-mho.space/assets/RDBMS.svg',
        width: 24,
        height: 24,
        surface: 'light',
      },
    },
    {
      label: 'Apache Kafka',
      icon: {
        src: 'https://ohm-mho.space/assets/apache-kafka.svg',
        width: 24,
        height: 24,
        surface: 'light',
      },
    },
    {
      label: 'Redis',
      icon: {
        src: 'https://ohm-mho.space/assets/redis.svg',
        width: 24,
        height: 24,
        surface: 'light',
      },
    },
    {
      label: 'Angular',
      icon: {
        src: 'https://ohm-mho.space/assets/angular.svg',
        width: 24,
        height: 24,
        surface: 'light',
      },
    },
    {
      label: 'React',
      icon: {
        src: 'https://ohm-mho.space/assets/react.svg',
        width: 24,
        height: 24,
        surface: 'light',
      },
    },
    {
      label: 'Go',
      icon: {
        src: 'https://ohm-mho.space/assets/go.svg',
        width: 24,
        height: 24,
        surface: 'light',
      },
    },
  ];
  const mockExperiences: readonly Experience[] = [
    {
      role: 'Staff Engineer',
      company: 'Acme Corp',
      companyLogo: {
        src: 'https://example.com/logo.png',
        width: 100,
        height: 100,
        surface: 'light',
      },
      location: 'Bangkok',
      period: '2022 — Present',
      employmentTypes: ['Permanent'],
      highlights: ['Led core architecture.'],
      technologies: ['Angular', 'TypeScript'],
    },
  ];
  const mockEducation: ResumeEducation = {
    degree: 'B.Eng.',
    institution: 'University',
    institutionLogo: {
      src: 'https://example.com/uni.png',
      width: 100,
      height: 100,
      surface: 'light',
    },
    period: '2015 — 2019',
    gpax: '3.50',
    seniorProject: {
      name: 'Senior Project',
      url: 'https://github.com/janedoe/project',
    },
  };

  const createEnvelope = <T>(data: T): ApiResponse<T> => ({
    success: true,
    data,
    timestamp: '2026-11-02T19:44:20Z',
  });

  const setupService = (baseUrl = '', assetOrigin = 'https://ohm-mho.space'): void => {
    TestBed.configureTestingModule({
      providers: [
        ResumeDataService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: RESUME_DATA_API_BASE_URL, useValue: baseUrl },
        { provide: IMAGE_ASSET_ORIGIN, useValue: assetOrigin },
      ],
    });

    service = TestBed.inject(ResumeDataService);
    httpMock = TestBed.inject(HttpTestingController);
    appRef = TestBed.inject(ApplicationRef);
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('dispatches GET requests to all 9 résumé endpoints with X-Api-Type header', () => {
    setupService();
    TestBed.tick();

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

    const requests = [
      reqNames,
      reqTitles,
      reqSummaries,
      reqDetails,
      reqLinks,
      reqSkills,
      reqExperiences,
      reqEducations,
      reqExperienceSummary,
    ];

    for (const req of requests) {
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('X-Api-Type')).toBe('resume-data');
    }

    expect(service.isLoading()).toBe(true);
    expect(service.hasError()).toBe(false);
    expect(service.error()).toBeUndefined();
    expect(service.progress()).toBe(0);
    expect(service.profile()).toBeUndefined();
    expect(service.isReady()).toBe(false);
    expect(service.links()).toEqual([]);
    expect(service.skills()).toBeUndefined();
    expect(service.experience()).toBeUndefined();
    expect(service.experienceSummary()).toBeUndefined();
    expect(service.education()).toBeUndefined();

    // Clean up open requests with valid ApiResponse envelopes
    reqNames.flush(createEnvelope(mockName));
    reqTitles.flush(createEnvelope(mockTitle));
    reqSummaries.flush(createEnvelope(mockSummaries));
    reqDetails.flush(createEnvelope(mockDetails));
    reqLinks.flush(createEnvelope(mockLinks));
    reqSkills.flush(createEnvelope(mockSkillAssets));
    reqExperiences.flush(createEnvelope(mockExperiences));
    reqEducations.flush(createEnvelope(mockEducation));
    reqExperienceSummary.flush(createEnvelope(mockExperienceSummary));
  });

  it('prepends configured RESUME_DATA_API_BASE_URL to endpoint paths', () => {
    setupService('https://api.resume.example.com');
    TestBed.tick();

    const req = httpMock.expectOne('https://api.resume.example.com/api/v1/names');
    expect(req.request.method).toBe('GET');

    // Flush remaining requests with wrapped ApiResponse envelopes
    req.flush(createEnvelope(mockName));
    httpMock
      .expectOne('https://api.resume.example.com/api/v1/titles')
      .flush(createEnvelope(mockTitle));
    httpMock
      .expectOne('https://api.resume.example.com/api/v2/summaries')
      .flush(createEnvelope(mockSummaries));
    httpMock
      .expectOne('https://api.resume.example.com/api/v1/details')
      .flush(createEnvelope(mockDetails));
    httpMock
      .expectOne('https://api.resume.example.com/api/v1/links')
      .flush(createEnvelope(mockLinks));
    httpMock
      .expectOne('https://api.resume.example.com/api/v2/skills')
      .flush(createEnvelope(mockSkillAssets));
    httpMock
      .expectOne('https://api.resume.example.com/api/v1/experiences')
      .flush(createEnvelope(mockExperiences));
    httpMock
      .expectOne('https://api.resume.example.com/api/v1/educations')
      .flush(createEnvelope(mockEducation));
    httpMock
      .expectOne('https://api.resume.example.com/api/v1/experiences/summary')
      .flush(createEnvelope(mockExperienceSummary));
  });

  it('aggregates wrapped resources and sorts summaries by order_number', async () => {
    setupService();
    TestBed.tick();

    const apiLinks: readonly ResumeLink[] = [
      {
        label: 'GitHub',
        url: 'https://github.com/janedoe',
        logo: { src: 'github.svg', width: 100, height: 100, surface: 'dark' },
      },
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/janedoe',
        logo: { src: 'linkedin.svg', width: 80, height: 80, surface: 'light' },
      },
    ];

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

    reqNames.flush(createEnvelope(mockName));
    reqTitles.flush(createEnvelope(mockTitle));
    reqSummaries.flush(createEnvelope(mockSummaries));
    reqDetails.flush(createEnvelope(mockDetails));
    reqLinks.flush(createEnvelope(apiLinks));
    reqSkills.flush(
      createEnvelope([
        ...mockSkillAssets,
        { url: '../x.svg' },
        { url: 'https://evil.com/x.svg' },
        { url: '' },
        { url: 42 },
        null,
      ]),
    );
    reqExperiences.flush(createEnvelope(mockExperiences));
    reqEducations.flush(createEnvelope(mockEducation));
    reqExperienceSummary.flush(createEnvelope(mockExperienceSummary));

    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    expect(service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(false);
    expect(service.error()).toBeUndefined();
    expect(service.progress()).toBe(100);

    const expectedProfile: ResumeProfile = {
      name: mockName,
      title: mockTitle,
      summary: expectedSummaries,
      details: mockDetails,
      links: [
        {
          label: 'GitHub',
          url: 'https://github.com/janedoe',
          logo: {
            src: 'https://ohm-mho.space/assets/github.svg',
            width: 100,
            height: 100,
            surface: 'dark',
          },
        },
        {
          label: 'LinkedIn',
          url: 'https://www.linkedin.com/in/janedoe',
          logo: {
            src: 'https://ohm-mho.space/assets/linkedin.svg',
            width: 80,
            height: 80,
            surface: 'light',
          },
        },
      ],
      skills: expectedSkills,
      experience: mockExperiences,
      experienceSummary: mockExperienceSummary,
      education: mockEducation,
    };

    const profile = service.profile();
    expect(profile).toEqual(expectedProfile);
    expect(service.isReady()).toBe(true);
    expect(service.links()).toBe(profile?.links);
    expect(service.skills()).toBe(profile?.skills);
    expect(service.experience()).toBe(profile?.experience);
    expect(service.experienceSummary()).toBe(profile?.experienceSummary);
    expect(service.education()).toBe(profile?.education);
  });

  it('normalizes only recognized project logos in the canonical profile', async () => {
    setupService('', 'https://assets.example.com/');
    TestBed.tick();

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');
    const logo = (src: string) => ({ src, width: 100, height: 100, surface: 'light' as const });
    const malformedLogo = logo(42 as unknown as string);
    const recognizedLogoMappings = [
      { source: 'github.svg', fileName: 'github.svg' },
      { source: 'linkedin.svg', fileName: 'linkedin.svg' },
      { source: 'custom-mark.webp', fileName: 'custom-mark.webp' },
      {
        source: 'https://ohm-mho.space/link-logos/github.svg',
        fileName: 'github.svg',
      },
      {
        source: '/link-logos/linkedin.svg',
        fileName: 'linkedin.svg',
      },
      {
        source: '/company-logos/accord-innovations.png',
        fileName: 'accord-innovations.png',
      },
      { source: '/company-logos/innovestx.png', fileName: 'innovestx.png' },
      { source: '/company-logos/saitech-solution.png', fileName: 'saitech-solution.png' },
      { source: '/company-logos/krungsri.png', fileName: 'krungsri.png' },
      { source: '/company-logos/nityo-infotech.svg', fileName: 'nityo-infotech.svg' },
      { source: '/company-logos/tisco.svg', fileName: 'tisco.svg' },
      { source: '/company-logos/line-man-wongnai.webp', fileName: 'line-man-wongnai.webp' },
      { source: '/company-logos/wisesoft.png', fileName: 'wisesoft.png' },
      {
        source: '/university-logos/prince-of-songkla-university.webp',
        fileName: 'prince-of-songkla-university.webp',
      },
    ] as const;
    const apiLinks: readonly ResumeLink[] = [
      ...recognizedLogoMappings.map(({ source, fileName }) => ({
        label: fileName,
        url: `https://example.com/${fileName}` as const,
        logo: logo(source),
      })),
      {
        label: 'External image',
        url: 'https://example.com' as const,
        logo: logo('https://third-party.example.com/link-logos/github.svg'),
      },
      {
        label: 'Query string',
        url: 'https://example.com/query' as const,
        logo: logo('/link-logos/github.svg?version=1'),
      },
      {
        label: 'Fragment',
        url: 'https://example.com/fragment' as const,
        logo: logo('https://ohm-mho.space/link-logos/github.svg#mark'),
      },
      {
        label: 'Unknown path',
        url: 'https://example.com/unknown' as const,
        logo: logo('/link-logos/unknown.svg'),
      },
      {
        label: 'Already migrated',
        url: 'https://example.com/migrated' as const,
        logo: logo('https://ohm-mho.space/assets/github.svg'),
      },
      {
        label: 'Malformed URL',
        url: 'https://example.com/malformed' as const,
        logo: logo('https://[invalid'),
      },
      {
        label: 'Malformed source value',
        url: 'https://example.com/malformed-source' as const,
        logo: malformedLogo,
      },
      {
        label: 'Credentialed URL',
        url: 'https://example.com/credentialed' as const,
        logo: logo('https://user:password@ohm-mho.space/link-logos/github.svg'),
      },
      {
        label: 'Path traversal',
        url: 'https://example.com/traversal' as const,
        logo: logo('../github.svg'),
      },
    ];
    const apiExperiences: readonly Experience[] = [
      {
        ...mockExperiences[0],
        companyLogo: logo('/company-logos/lionbridge.png'),
        client: {
          name: 'InnovestX',
          logo: logo('https://ohm-mho.space/company-logos/future-client-mark.svg'),
        },
      },
      {
        ...mockExperiences[0],
        company: 'Third-party logo',
        companyLogo: logo('https://third-party.example.com/company-logos/saitech-solution.png'),
        client: { name: 'Client without logo' } as unknown as NonNullable<Experience['client']>,
      },
      {
        ...mockExperiences[0],
        company: 'Unexpected query',
        companyLogo: logo('https://ohm-mho.space/company-logos/krungsri.png?size=large'),
      },
    ];
    const apiEducation: ResumeEducation = {
      ...mockEducation,
      institutionLogo: logo('/university-logos/prince-of-songkla-university.webp'),
    };

    reqNames.flush(createEnvelope(mockName));
    reqTitles.flush(createEnvelope(mockTitle));
    reqSummaries.flush(createEnvelope(mockSummaries));
    reqDetails.flush(createEnvelope(mockDetails));
    reqLinks.flush(createEnvelope(apiLinks));
    reqSkills.flush(createEnvelope(mockSkillAssets));
    reqExperiences.flush(createEnvelope(apiExperiences));
    reqEducations.flush(createEnvelope(apiEducation));
    reqExperienceSummary.flush(mockExperienceSummary);

    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    const profile = service.profile();
    expect(profile?.links.map(({ logo }) => logo?.src)).toEqual([
      ...recognizedLogoMappings.map(
        ({ fileName }) => `https://assets.example.com/assets/${fileName}`,
      ),
      'https://third-party.example.com/link-logos/github.svg',
      '/link-logos/github.svg?version=1',
      'https://ohm-mho.space/link-logos/github.svg#mark',
      '/link-logos/unknown.svg',
      'https://ohm-mho.space/assets/github.svg',
      'https://[invalid',
      42,
      'https://user:password@ohm-mho.space/link-logos/github.svg',
      '../github.svg',
    ]);
    expect(profile?.links[0].logo).toEqual({
      src: 'https://assets.example.com/assets/github.svg',
      width: 100,
      height: 100,
      surface: 'light',
    });
    expect(profile?.experience.map(({ companyLogo }) => companyLogo.src)).toEqual([
      'https://assets.example.com/assets/lionbridge.png',
      'https://third-party.example.com/company-logos/saitech-solution.png',
      'https://ohm-mho.space/company-logos/krungsri.png?size=large',
    ]);
    expect(profile?.experience[0].client?.logo.src).toBe(
      'https://assets.example.com/assets/future-client-mark.svg',
    );
    expect(profile?.experience[0].companyLogo).toEqual({
      src: 'https://assets.example.com/assets/lionbridge.png',
      width: 100,
      height: 100,
      surface: 'light',
    });
    expect(profile?.experience[0].client?.logo).toEqual({
      src: 'https://assets.example.com/assets/future-client-mark.svg',
      width: 100,
      height: 100,
      surface: 'light',
    });
    expect(profile?.experience[1].client?.name).toBe('Client without logo');
    expect(profile?.education.institutionLogo.src).toBe(
      'https://assets.example.com/assets/prince-of-songkla-university.webp',
    );
    expect(profile?.skills.map(({ icon }) => icon.src)).toEqual(
      mockSkillAssets.map(({ url }) => `https://assets.example.com/assets/${url}`),
    );

    expect(service.links()).toBe(profile?.links);
    expect(service.experience()).toBe(profile?.experience);
    expect(service.education()).toBe(profile?.education);
  });

  it('updates nine-resource progress incrementally and keeps profile undefined until all resolve', async () => {
    setupService();
    TestBed.tick();

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

    expect(service.progress()).toBe(0);

    // Flush 3 of 9
    reqNames.flush(createEnvelope(mockName));
    reqTitles.flush(createEnvelope(mockTitle));
    reqExperienceSummary.flush(createEnvelope(mockExperienceSummary));
    await Promise.resolve();
    TestBed.tick();

    expect(service.progress()).toBeCloseTo((3 / 9) * 100);
    expect(service.isLoading()).toBe(true);
    expect(service.profile()).toBeUndefined();

    // Flush next 3 (6 of 9)
    reqSummaries.flush(createEnvelope(mockSummaries));
    reqDetails.flush(createEnvelope(mockDetails));
    reqLinks.flush(createEnvelope(mockLinks));
    await Promise.resolve();
    TestBed.tick();

    expect(service.progress()).toBeCloseTo((6 / 9) * 100);
    expect(service.isLoading()).toBe(true);
    expect(service.profile()).toBeUndefined();

    // Flush remaining 3
    reqSkills.flush(createEnvelope(mockSkillAssets));
    reqExperiences.flush(createEnvelope(mockExperiences));
    reqEducations.flush(createEnvelope(mockEducation));
    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    expect(service.progress()).toBe(100);
    expect(service.isLoading()).toBe(false);
    expect(service.profile()).toBeDefined();
  });

  it('sets hasError to true and exposes error when any endpoint fails', async () => {
    setupService();
    TestBed.tick();

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

    reqNames.flush(createEnvelope(mockName));
    reqTitles.flush('Internal Server Error', { status: 500, statusText: 'Server Error' });
    reqSummaries.flush(createEnvelope(mockSummaries));
    reqDetails.flush(createEnvelope(mockDetails));
    reqLinks.flush(createEnvelope(mockLinks));
    reqSkills.flush(createEnvelope(mockSkillAssets));
    reqExperiences.flush(createEnvelope(mockExperiences));
    reqEducations.flush(createEnvelope(mockEducation));
    reqExperienceSummary.flush(createEnvelope(mockExperienceSummary));
    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    expect(service.hasError()).toBe(true);
    expect(service.error()).toBeDefined();
    expect(service.profile()).toBeUndefined();
  });

  it.each([
    ['number', 42],
    ['null', null],
    ['object', { summary: mockExperienceSummary }],
  ])('rejects a non-string experience summary payload (%s)', async (_type, payload: unknown) => {
    setupService();
    TestBed.tick();

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

    reqNames.flush(createEnvelope(mockName));
    reqTitles.flush(createEnvelope(mockTitle));
    reqSummaries.flush(createEnvelope(mockSummaries));
    reqDetails.flush(createEnvelope(mockDetails));
    reqLinks.flush(createEnvelope(mockLinks));
    reqSkills.flush(createEnvelope(mockSkillAssets));
    reqExperiences.flush(createEnvelope(mockExperiences));
    reqEducations.flush(createEnvelope(mockEducation));
    reqExperienceSummary.flush(createEnvelope(payload));

    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    expect(service.error()).toBeInstanceOf(TypeError);
    expect(service.hasError()).toBe(true);
    expect(service.progress()).toBeCloseTo((8 / 9) * 100);
    expect(service.profile()).toBeUndefined();
  });

  it('reloads all 9 resources when reloadAll() is invoked', async () => {
    setupService();
    TestBed.tick();

    const initialRequests = [
      httpMock.expectOne('/api/v1/names'),
      httpMock.expectOne('/api/v1/titles'),
      httpMock.expectOne('/api/v2/summaries'),
      httpMock.expectOne('/api/v1/details'),
      httpMock.expectOne('/api/v1/links'),
      httpMock.expectOne('/api/v2/skills'),
      httpMock.expectOne('/api/v1/experiences'),
      httpMock.expectOne('/api/v1/educations'),
      httpMock.expectOne('/api/v1/experiences/summary'),
    ];

    initialRequests[0].flush(createEnvelope(mockName));
    initialRequests[1].flush(createEnvelope(mockTitle));
    initialRequests[2].flush(createEnvelope(mockSummaries));
    initialRequests[3].flush(createEnvelope(mockDetails));
    initialRequests[4].flush(createEnvelope(mockLinks));
    initialRequests[5].flush(createEnvelope(mockSkillAssets));
    initialRequests[6].flush(createEnvelope(mockExperiences));
    initialRequests[7].flush(createEnvelope(mockEducation));
    initialRequests[8].flush(createEnvelope(mockExperienceSummary));

    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    service.reloadAll();
    TestBed.tick();

    const reloadRequests = [
      httpMock.expectOne('/api/v1/names'),
      httpMock.expectOne('/api/v1/titles'),
      httpMock.expectOne('/api/v2/summaries'),
      httpMock.expectOne('/api/v1/details'),
      httpMock.expectOne('/api/v1/links'),
      httpMock.expectOne('/api/v2/skills'),
      httpMock.expectOne('/api/v1/experiences'),
      httpMock.expectOne('/api/v1/educations'),
      httpMock.expectOne('/api/v1/experiences/summary'),
    ];

    expect(reloadRequests.length).toBe(9);

    for (const req of reloadRequests) {
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('X-Api-Type')).toBe('resume-data');
    }

    reloadRequests[0].flush(createEnvelope(mockName));
    reloadRequests[1].flush(createEnvelope(mockTitle));
    reloadRequests[2].flush(createEnvelope(mockSummaries));
    reloadRequests[3].flush(createEnvelope(mockDetails));
    reloadRequests[4].flush(createEnvelope(mockLinks));
    reloadRequests[5].flush(createEnvelope(mockSkillAssets));
    reloadRequests[6].flush(createEnvelope(mockExperiences));
    reloadRequests[7].flush(createEnvelope(mockEducation));
    reloadRequests[8].flush(createEnvelope(mockExperienceSummary));

    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();
  });

  it('handles raw un-enveloped fallback payloads gracefully for backward compatibility', async () => {
    setupService();
    TestBed.tick();

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

    // Flush raw data directly without ApiResponse envelope
    reqNames.flush(mockName);
    reqTitles.flush(mockTitle);
    reqSummaries.flush(mockSummaries);
    reqDetails.flush(mockDetails);
    reqLinks.flush(mockLinks);
    reqSkills.flush(mockSkillAssets);
    reqExperiences.flush(mockExperiences);
    reqEducations.flush(mockEducation);
    reqExperienceSummary.flush(mockExperienceSummary);

    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    expect(service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(false);
    expect(service.error()).toBeUndefined();
    expect(service.progress()).toBe(100);

    const expectedProfile: ResumeProfile = {
      name: mockName,
      title: mockTitle,
      summary: expectedSummaries,
      details: mockDetails,
      links: mockLinks,
      skills: expectedSkills,
      experience: mockExperiences,
      experienceSummary: mockExperienceSummary,
      education: mockEducation,
    };

    expect(service.profile()).toEqual(expectedProfile);
    expect(service.links()).toEqual(expectedProfile.links);
    expect(service.skills()).toEqual(expectedProfile.skills);
    expect(service.experience()).toEqual(expectedProfile.experience);
    expect(service.experienceSummary()).toBe(expectedProfile.experienceSummary);
    expect(service.education()).toEqual(expectedProfile.education);
  });

  it('handles mixed responses where some endpoints return envelopes and others return raw payloads', async () => {
    setupService();
    TestBed.tick();

    const reqNames = httpMock.expectOne('/api/v1/names');
    const reqTitles = httpMock.expectOne('/api/v1/titles');
    const reqSummaries = httpMock.expectOne('/api/v2/summaries');
    const reqDetails = httpMock.expectOne('/api/v1/details');
    const reqLinks = httpMock.expectOne('/api/v1/links');
    const reqSkills = httpMock.expectOne('/api/v2/skills');
    const reqExperiences = httpMock.expectOne('/api/v1/experiences');
    const reqEducations = httpMock.expectOne('/api/v1/educations');
    const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

    // Alternate between wrapped and raw responses
    reqNames.flush(createEnvelope(mockName));
    reqTitles.flush(mockTitle);
    reqSummaries.flush(createEnvelope(mockSummaries));
    reqDetails.flush(mockDetails);
    reqLinks.flush(createEnvelope(mockLinks));
    reqSkills.flush(mockSkillAssets);
    reqExperiences.flush(createEnvelope(mockExperiences));
    reqEducations.flush(mockEducation);
    reqExperienceSummary.flush(mockExperienceSummary);

    await Promise.resolve();
    TestBed.tick();
    await appRef.whenStable();

    expect(service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(false);
    expect(service.progress()).toBe(100);

    const expectedProfile: ResumeProfile = {
      name: mockName,
      title: mockTitle,
      summary: expectedSummaries,
      details: mockDetails,
      links: mockLinks,
      skills: expectedSkills,
      experience: mockExperiences,
      experienceSummary: mockExperienceSummary,
      education: mockEducation,
    };

    expect(service.profile()).toEqual(expectedProfile);
    expect(service.links()).toEqual(expectedProfile.links);
    expect(service.skills()).toEqual(expectedProfile.skills);
    expect(service.experience()).toEqual(expectedProfile.experience);
    expect(service.experienceSummary()).toBe(expectedProfile.experienceSummary);
    expect(service.education()).toEqual(expectedProfile.education);
  });

  describe('integration with resumeApiRetryInterceptor', () => {
    const setupServiceWithRetry = (retryCount = 2, delayMs = 20, multiplier = 2): void => {
      TestBed.configureTestingModule({
        providers: [
          ResumeDataService,
          provideHttpClient(withInterceptors([resumeApiRetryInterceptor])),
          provideHttpClientTesting(),
          { provide: RESUME_DATA_API_BASE_URL, useValue: '' },
          { provide: RESUME_API_RETRY_COUNT, useValue: retryCount },
          { provide: RESUME_API_RETRY_DELAY_MS, useValue: delayMs },
          { provide: RESUME_API_RETRY_DELAY_MULTIPLIER, useValue: multiplier },
        ],
      });

      service = TestBed.inject(ResumeDataService);
      httpMock = TestBed.inject(HttpTestingController);
      appRef = TestBed.inject(ApplicationRef);
    };

    it('recovers and resolves profile when transient failure is resolved on retry', async () => {
      setupServiceWithRetry(2, 20);
      TestBed.tick();

      const reqNames = httpMock.expectOne('/api/v1/names');
      const reqTitles = httpMock.expectOne('/api/v1/titles');
      const reqSummaries = httpMock.expectOne('/api/v2/summaries');
      const reqDetails = httpMock.expectOne('/api/v1/details');
      const reqLinks = httpMock.expectOne('/api/v1/links');
      const reqSkills = httpMock.expectOne('/api/v2/skills');
      const reqExperiences = httpMock.expectOne('/api/v1/experiences');
      const reqEducations = httpMock.expectOne('/api/v1/educations');
      const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

      reqTitles.flush(createEnvelope(mockTitle));
      reqSummaries.flush(createEnvelope(mockSummaries));
      reqDetails.flush(createEnvelope(mockDetails));
      reqLinks.flush(createEnvelope(mockLinks));
      reqSkills.flush(createEnvelope(mockSkillAssets));
      reqExperiences.flush(createEnvelope(mockExperiences));
      reqEducations.flush(createEnvelope(mockEducation));

      reqNames.flush(createEnvelope(mockName));

      // Experience summary endpoint fails transiently with 500 error
      reqExperienceSummary.flush('Server Error', {
        status: 500,
        statusText: 'Internal Server Error',
      });

      // Delay passes (20ms)
      vi.advanceTimersByTime(20);
      TestBed.tick();

      const retryExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary?retry=1');
      expect(retryExperienceSummary.request.headers.get('X-Api-Type')).toBe('resume-data');
      retryExperienceSummary.flush(createEnvelope(mockExperienceSummary));

      await Promise.resolve();
      TestBed.tick();
      await appRef.whenStable();

      expect(service.isLoading()).toBe(false);
      expect(service.hasError()).toBe(false);
      expect(service.profile()).toEqual({
        name: mockName,
        title: mockTitle,
        summary: expectedSummaries,
        details: mockDetails,
        links: mockLinks,
        skills: expectedSkills,
        experience: mockExperiences,
        experienceSummary: mockExperienceSummary,
        education: mockEducation,
      });
    });

    it('sets hasError to true when retries are exhausted across multiple attempts', async () => {
      setupServiceWithRetry(2, 20);
      TestBed.tick();

      const reqNames = httpMock.expectOne('/api/v1/names');
      const reqTitles = httpMock.expectOne('/api/v1/titles');
      const reqSummaries = httpMock.expectOne('/api/v2/summaries');
      const reqDetails = httpMock.expectOne('/api/v1/details');
      const reqLinks = httpMock.expectOne('/api/v1/links');
      const reqSkills = httpMock.expectOne('/api/v2/skills');
      const reqExperiences = httpMock.expectOne('/api/v1/experiences');
      const reqEducations = httpMock.expectOne('/api/v1/educations');
      const reqExperienceSummary = httpMock.expectOne('/api/v1/experiences/summary');

      reqNames.flush(createEnvelope(mockName));
      reqSummaries.flush(createEnvelope(mockSummaries));
      reqDetails.flush(createEnvelope(mockDetails));
      reqLinks.flush(createEnvelope(mockLinks));
      reqSkills.flush(createEnvelope(mockSkillAssets));
      reqExperiences.flush(createEnvelope(mockExperiences));
      reqEducations.flush(createEnvelope(mockEducation));
      reqExperienceSummary.flush(createEnvelope(mockExperienceSummary));

      // Attempt 0 fails
      reqTitles.flush('500', { status: 500, statusText: 'Server Error' });

      // Attempt 1 fails (retry 1: 20ms)
      vi.advanceTimersByTime(20);
      TestBed.tick();
      const retry1 = httpMock.expectOne('/api/v1/titles?retry=1');
      retry1.flush('500', { status: 500, statusText: 'Server Error' });

      // Attempt 2 fails (retry 2: 40ms)
      vi.advanceTimersByTime(40);
      TestBed.tick();
      const retry2 = httpMock.expectOne('/api/v1/titles?retry=2');
      retry2.flush('500', { status: 500, statusText: 'Server Error' });

      await Promise.resolve();
      TestBed.tick();
      await appRef.whenStable();

      expect(service.hasError()).toBe(true);
      expect(service.profile()).toBeUndefined();
    });
  });
});
