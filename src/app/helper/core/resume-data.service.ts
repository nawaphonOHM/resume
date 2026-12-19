import { httpResource } from '@angular/common/http';
import { computed, inject, Service } from '@angular/core';
import type { BrandLogo } from '../interface/brand-logo/brand-logo.interface.ts';
import type { Experience } from '../interface/experience/experience.interface.ts';
import type { ResumeDetails } from '../interface/resume-details/resume-details.interface.ts';
import type { ResumeEducation } from '../interface/resume-education/resume-education.interface.ts';
import type { ResumeLink } from '../interface/ressume-link/resume-link.interface.ts';
import type { ResumeProfile } from '../interface/resume-profile/resume-profile.interface.ts';
import type { ResumeSummary } from '../interface/resume-summary/resume-summary.interface.ts';
import type { ResumeSkill } from '../interface/resume-skill/resume-skill.interface.ts';
import type { ResumeSkillAsset } from '../interface/resume-skill/resume-skill-asset.interface.ts';
import { assetUrlBuilder } from '../injection-token/asset-url-builder.function.ts';
import { RESUME_DATA_API_BASE_URL } from '../injection-token/prefix/resume/resume-data-api-base-url.variable.ts';
import { PROJECT_LOGO_FILE_NAME_FROM_SOURCE } from '../injection-token/prefix/project-logo/project-logo-file-name-from-source.function.ts';
import { LINK_LOGO_FILE_NAME_FROM_SOURCE } from '../injection-token/prefix/project-logo/link-logo-file-name-from-source.function.ts';
import { SKILL_LABEL_FROM_FILE_NAME } from '../injection-token/prefix/skill/skill-label-from-file-name.function.ts';
import { UNWRAP_API_RESPONSE } from '../injection-token/prefix/unwrap/unwrap-api-response.function.ts';

const isResumeSkillAsset = (value: unknown): value is ResumeSkillAsset =>
  typeof value === 'object' && value !== null && 'url' in value && typeof value.url === 'string';

/**
 * Fetches and aggregates individual résumé sections from REST API endpoints.
 *
 * @remarks
 * Dispatches concurrent HTTP GET requests to 9 résumé REST endpoints
 * using Angular's `httpResource` API. Requests carry the `X-Api-Type: resume-data` header
 * and aggregate into a unified `profile` signal once all resources resolve.
 */
@Service({ autoProvided: false })
export class ResumeDataService {
  private readonly baseUrl = inject(RESUME_DATA_API_BASE_URL);
  private readonly urlBuilder = inject(assetUrlBuilder);
  private readonly projectLogoFileNameFromSource = inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE);
  private readonly linkLogoFileNameFromSource = inject(LINK_LOGO_FILE_NAME_FROM_SOURCE);
  private readonly skillLabelFromFileName = inject(SKILL_LABEL_FROM_FILE_NAME);

  private readonly unwrapResponse = inject(UNWRAP_API_RESPONSE);

  /** Resource for candidate display name. */
  private readonly namesResource = httpResource<string>(
    () => ({
      url: `${this.baseUrl}/api/v1/names`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as string },
  );

  /** Resource for candidate professional headline. */
  private readonly titlesResource = httpResource<string>(
    () => ({
      url: `${this.baseUrl}/api/v1/titles`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as string },
  );

  /** Resource for candidate professional summary records. */
  private readonly summariesResource = httpResource<readonly ResumeSummary[]>(
    () => ({
      url: `${this.baseUrl}/api/v2/summaries`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    {
      parse: (raw) =>
        [...(this.unwrapResponse(raw) as readonly ResumeSummary[])].sort(
          (a, b) => a.order_number - b.order_number,
        ),
    },
  );

  /** Resource for candidate contact and personal details. */
  private readonly detailsResource = httpResource<ResumeDetails>(
    () => ({
      url: `${this.baseUrl}/api/v1/details`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as ResumeDetails },
  );

  /** Resource for candidate external links and brand metadata. */
  private readonly linksResource = httpResource<readonly ResumeLink[]>(
    () => ({
      url: `${this.baseUrl}/api/v1/links`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as readonly ResumeLink[] },
  );

  /** Resource for candidate skill icon assets. */
  private readonly skillsResource = httpResource<readonly ResumeSkill[]>(
    () => ({
      url: `${this.baseUrl}/api/v2/skills`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.toSkills(this.unwrapResponse(raw)) },
  );

  /** Resource for candidate employment experiences. */
  private readonly experiencesResource = httpResource<readonly Experience[]>(
    () => ({
      url: `${this.baseUrl}/api/v1/experiences`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as readonly Experience[] },
  );

  /** Resource for candidate highest education record. */
  private readonly educationsResource = httpResource<ResumeEducation>(
    () => ({
      url: `${this.baseUrl}/api/v1/educations`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as ResumeEducation },
  );

  /** Resource for the experience timeline lead. */
  private readonly experienceSummaryResource = httpResource<string>(
    () => ({
      url: `${this.baseUrl}/api/v1/experiences/summary`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    {
      parse: (raw) => {
        const summary = this.unwrapResponse(raw);
        if (typeof summary !== 'string') {
          throw new TypeError('Experience summary response must be a string');
        }

        return summary;
      },
    },
  );

  /** Whether any resource is currently loading. */
  readonly isLoading = computed<boolean>(
    () =>
      this.namesResource.isLoading() ||
      this.titlesResource.isLoading() ||
      this.summariesResource.isLoading() ||
      this.detailsResource.isLoading() ||
      this.linksResource.isLoading() ||
      this.skillsResource.isLoading() ||
      this.experiencesResource.isLoading() ||
      this.educationsResource.isLoading() ||
      this.experienceSummaryResource.isLoading(),
  );

  /** Whether any resource encountered an error during fetch. */
  readonly hasError = computed<boolean>(
    () =>
      this.namesResource.error() !== undefined ||
      this.titlesResource.error() !== undefined ||
      this.summariesResource.error() !== undefined ||
      this.detailsResource.error() !== undefined ||
      this.linksResource.error() !== undefined ||
      this.skillsResource.error() !== undefined ||
      this.experiencesResource.error() !== undefined ||
      this.educationsResource.error() !== undefined ||
      this.experienceSummaryResource.error() !== undefined,
  );

  /**
   * The first error encountered across all resources, or undefined if none.
   *
   * @remarks
   * Nullish coalescing preserves a deterministic priority based on resource declaration order.
   */
  readonly error = computed<unknown>(
    () =>
      this.namesResource.error() ??
      this.titlesResource.error() ??
      this.summariesResource.error() ??
      this.detailsResource.error() ??
      this.linksResource.error() ??
      this.skillsResource.error() ??
      this.experiencesResource.error() ??
      this.educationsResource.error() ??
      this.experienceSummaryResource.error(),
  );

  /**
   * Progress percentage (0..100) based on resolved resources count.
   *
   * @remarks
   * Each resource with a value contributes one ninth of the total progress.
   */
  readonly progress = computed<number>(() => {
    const loadedCount =
      Number(this.namesResource.hasValue()) +
      Number(this.titlesResource.hasValue()) +
      Number(this.summariesResource.hasValue()) +
      Number(this.detailsResource.hasValue()) +
      Number(this.linksResource.hasValue()) +
      Number(this.skillsResource.hasValue()) +
      Number(this.experiencesResource.hasValue()) +
      Number(this.educationsResource.hasValue()) +
      Number(this.experienceSummaryResource.hasValue());

    return (loadedCount / 9) * 100;
  });

  /**
   * Aggregated canonical résumé profile.
   * Emits undefined until all 9 resources have successfully resolved.
   */
  readonly profile = computed<ResumeProfile | undefined>(() => {
    if (
      !this.namesResource.hasValue() ||
      !this.titlesResource.hasValue() ||
      !this.summariesResource.hasValue() ||
      !this.detailsResource.hasValue() ||
      !this.linksResource.hasValue() ||
      !this.skillsResource.hasValue() ||
      !this.experiencesResource.hasValue() ||
      !this.educationsResource.hasValue() ||
      !this.experienceSummaryResource.hasValue()
    ) {
      return undefined;
    }

    // Keep canonical records referentially stable so dependent computeds and @for tracking stay quiet.
    const links = this.linksResource.value().map((link) => {
      if (!link.logo || typeof link.logo !== 'object') {
        return link;
      }

      const logo = this.normalizeLinkLogo(link.logo);
      return logo === link.logo ? link : { ...link, logo };
    });
    const experience = this.experiencesResource.value().map((record) => {
      const companyLogo = record.companyLogo;
      const normalizedCompanyLogo = this.normalizeProjectLogo(companyLogo);
      const client = record.client;
      const clientLogo = client?.logo;
      let normalizedClient = client;
      if (client && clientLogo) {
        // Clone the nested client only when its own logo URL actually changes.
        const normalizedClientLogo = this.normalizeProjectLogo(clientLogo);
        if (clientLogo !== normalizedClientLogo) {
          normalizedClient = { ...client, logo: normalizedClientLogo };
        }
      }

      if (companyLogo === normalizedCompanyLogo && client === normalizedClient) {
        return record;
      }

      return {
        ...record,
        companyLogo: normalizedCompanyLogo,
        ...(normalizedClient ? { client: normalizedClient } : {}),
      };
    });
    const education = this.educationsResource.value();
    const institutionLogo = this.normalizeProjectLogo(education.institutionLogo);

    return {
      name: this.namesResource.value(),
      title: this.titlesResource.value(),
      summary: this.summariesResource.value(),
      details: this.detailsResource.value(),
      links,
      skills: this.skillsResource.value(),
      experience,
      experienceSummary: this.experienceSummaryResource.value(),
      education:
        institutionLogo === education.institutionLogo
          ? education
          : { ...education, institutionLogo },
    };
  });

  /** Whether all résumé resources have resolved into the canonical profile. */
  readonly isReady = computed(() => this.profile() !== undefined);

  /** Candidate's external links, or an empty list until the profile is ready. */
  readonly links = computed<readonly ResumeLink[]>(() => this.profile()?.links ?? []);

  /** Candidate's skill tags, or undefined until the profile is ready. */
  readonly skills = computed(() => this.profile()?.skills);

  /** Candidate's normalized work history, or undefined until the profile is ready. */
  readonly experience = computed(() => this.profile()?.experience);

  /** Candidate's experience section summary, or undefined until the profile is ready. */
  readonly experienceSummary = computed(() => this.profile()?.experienceSummary);

  /** Candidate's normalized education record, or undefined until the profile is ready. */
  readonly education = computed(() => this.profile()?.education);

  private normalizeProjectLogo<T extends BrandLogo>(logo: T): T {
    const fileName = this.projectLogoFileNameFromSource(logo.src);
    return fileName ? { ...logo, src: this.urlBuilder.file(fileName) } : logo;
  }

  private normalizeLinkLogo<T extends BrandLogo>(logo: T): T {
    const fileName = this.linkLogoFileNameFromSource(logo.src);
    return fileName ? { ...logo, src: this.urlBuilder.file(fileName) } : logo;
  }

  private toSkills(raw: unknown): readonly ResumeSkill[] {
    if (!Array.isArray(raw)) {
      return [];
    }

    return raw.flatMap((item: unknown) => {
      if (!isResumeSkillAsset(item)) {
        return [];
      }

      const fileName = this.linkLogoFileNameFromSource(item.url);
      if (!fileName) {
        return [];
      }

      return [
        {
          label: this.skillLabelFromFileName(fileName),
          icon: {
            src: this.urlBuilder.file(fileName),
            width: 24,
            height: 24,
            surface: 'light',
          },
        },
      ];
    });
  }

  /**
   * Triggers a reload on all 9 underlying HTTP resources.
   */
  reloadAll(): void {
    this.namesResource.reload();
    this.titlesResource.reload();
    this.summariesResource.reload();
    this.detailsResource.reload();
    this.linksResource.reload();
    this.skillsResource.reload();
    this.experiencesResource.reload();
    this.educationsResource.reload();
    this.experienceSummaryResource.reload();
  }
}
