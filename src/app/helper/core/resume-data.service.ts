import { httpResource } from '@angular/common/http';
import { computed, inject, Service } from '@angular/core';
import type { BrandLogo } from '../interface/brand-logo/brand-logo.interface.ts';
import type { Experience } from '../interface/experience/experience.interface.ts';
import type { ResumeDetails } from '../interface/resume-details/resume-details.interface.ts';
import type { ResumeEducation } from '../interface/resume-education/resume-education.interface.ts';
import type { ResumeLink } from '../interface/ressume-link/resume-link.interface.ts';
import type { ResumeProfile } from '../interface/resume-profile/resume-profile.interface.ts';
import type { ResumeSummary } from '../interface/resume-summary/resume-summary.interface.ts';
import { assetUrlBuilder } from '../injection-token/asset-url-builder.function.ts';
import { RESUME_DATA_API_BASE_URL } from '../injection-token/prefix/resume/resume-data-api-base-url.variable.ts';
import { PROJECT_LOGO_FILE_NAME_FROM_SOURCE } from '../injection-token/prefix/project-logo/project-logo-file-name-from-source.function.ts';
import { LINK_LOGO_FILE_NAME_FROM_SOURCE } from '../injection-token/prefix/project-logo/link-logo-file-name-from-source.function.ts';
import { UNWRAP_API_RESPONSE } from '../injection-token/prefix/unwrap/unwrap-api-response.function.ts';

/**
 * Fetches and aggregates individual résumé sections from REST API endpoints.
 *
 * @remarks
 * Dispatches concurrent HTTP GET requests to 9 résumé REST endpoints
 * using Angular's `httpResource` API. Requests carry the `X-Api-Type: resume-data` header
 * and aggregate into a unified `profile` signal once all resources resolve.
 */
@Service()
export class ResumeDataService {
  private readonly baseUrl = inject(RESUME_DATA_API_BASE_URL);
  private readonly urlBuilder = inject(assetUrlBuilder);
  private readonly projectLogoFileNameFromSource = inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE);
  private readonly linkLogoFileNameFromSource = inject(LINK_LOGO_FILE_NAME_FROM_SOURCE);

  private readonly unwrapResponse = inject(UNWRAP_API_RESPONSE);

  /** Resource for candidate display name. */
  readonly names = httpResource<string>(
    () => ({
      url: `${this.baseUrl}/api/v1/names`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as string },
  );

  /** Resource for candidate professional headline. */
  readonly titles = httpResource<string>(
    () => ({
      url: `${this.baseUrl}/api/v1/titles`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as string },
  );

  /** Resource for candidate professional summary records. */
  readonly summaries = httpResource<readonly ResumeSummary[]>(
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
  readonly details = httpResource<ResumeDetails>(
    () => ({
      url: `${this.baseUrl}/api/v1/details`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as ResumeDetails },
  );

  /** Resource for candidate external links and brand metadata. */
  readonly links = httpResource<readonly ResumeLink[]>(
    () => ({
      url: `${this.baseUrl}/api/v1/links`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as readonly ResumeLink[] },
  );

  /** Resource for candidate curated skill tags. */
  readonly skills = httpResource<readonly string[]>(
    () => ({
      url: `${this.baseUrl}/api/v1/skills`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as readonly string[] },
  );

  /** Resource for candidate employment experiences. */
  readonly experiences = httpResource<readonly Experience[]>(
    () => ({
      url: `${this.baseUrl}/api/v1/experiences`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as readonly Experience[] },
  );

  /** Resource for candidate highest education record. */
  readonly educations = httpResource<ResumeEducation>(
    () => ({
      url: `${this.baseUrl}/api/v1/educations`,
      headers: { 'X-Api-Type': 'resume-data' },
    }),
    { parse: (raw) => this.unwrapResponse(raw) as ResumeEducation },
  );

  /** Resource for the experience timeline lead. */
  readonly experienceSummary = httpResource<string>(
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
      this.names.isLoading() ||
      this.titles.isLoading() ||
      this.summaries.isLoading() ||
      this.details.isLoading() ||
      this.links.isLoading() ||
      this.skills.isLoading() ||
      this.experiences.isLoading() ||
      this.educations.isLoading() ||
      this.experienceSummary.isLoading(),
  );

  /** Whether any resource encountered an error during fetch. */
  readonly hasError = computed<boolean>(
    () =>
      this.names.error() !== undefined ||
      this.titles.error() !== undefined ||
      this.summaries.error() !== undefined ||
      this.details.error() !== undefined ||
      this.links.error() !== undefined ||
      this.skills.error() !== undefined ||
      this.experiences.error() !== undefined ||
      this.educations.error() !== undefined ||
      this.experienceSummary.error() !== undefined,
  );

  /**
   * The first error encountered across all resources, or undefined if none.
   *
   * @remarks
   * Nullish coalescing preserves a deterministic priority based on resource declaration order.
   */
  readonly error = computed<unknown>(
    () =>
      this.names.error() ??
      this.titles.error() ??
      this.summaries.error() ??
      this.details.error() ??
      this.links.error() ??
      this.skills.error() ??
      this.experiences.error() ??
      this.educations.error() ??
      this.experienceSummary.error(),
  );

  /**
   * Progress percentage (0..100) based on resolved resources count.
   *
   * @remarks
   * Each resource with a value contributes one ninth of the total progress.
   */
  readonly progress = computed<number>(() => {
    const loadedCount =
      Number(this.names.hasValue()) +
      Number(this.titles.hasValue()) +
      Number(this.summaries.hasValue()) +
      Number(this.details.hasValue()) +
      Number(this.links.hasValue()) +
      Number(this.skills.hasValue()) +
      Number(this.experiences.hasValue()) +
      Number(this.educations.hasValue()) +
      Number(this.experienceSummary.hasValue());

    return (loadedCount / 9) * 100;
  });

  /**
   * Aggregated canonical résumé profile.
   * Emits undefined until all 9 resources have successfully resolved.
   */
  readonly profile = computed<ResumeProfile | undefined>(() => {
    if (
      !this.names.hasValue() ||
      !this.titles.hasValue() ||
      !this.summaries.hasValue() ||
      !this.details.hasValue() ||
      !this.links.hasValue() ||
      !this.skills.hasValue() ||
      !this.experiences.hasValue() ||
      !this.educations.hasValue() ||
      !this.experienceSummary.hasValue()
    ) {
      return undefined;
    }

    // Keep canonical records referentially stable so dependent computeds and @for tracking stay quiet.
    const links = this.links.value().map((link) => {
      if (!link.logo || typeof link.logo !== 'object') {
        return link;
      }

      const logo = this.normalizeLinkLogo(link.logo);
      return logo === link.logo ? link : { ...link, logo };
    });
    const experience = this.experiences.value().map((record) => {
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
    const education = this.educations.value();
    const institutionLogo = this.normalizeProjectLogo(education.institutionLogo);

    return {
      name: this.names.value(),
      title: this.titles.value(),
      summary: this.summaries.value(),
      details: this.details.value(),
      links,
      skills: this.skills.value(),
      experience,
      experienceSummary: this.experienceSummary.value(),
      education:
        institutionLogo === education.institutionLogo
          ? education
          : { ...education, institutionLogo },
    };
  });

  private normalizeProjectLogo<T extends BrandLogo>(logo: T): T {
    const fileName = this.projectLogoFileNameFromSource(logo.src);
    return fileName ? { ...logo, src: this.urlBuilder.file(fileName) } : logo;
  }

  private normalizeLinkLogo<T extends BrandLogo>(logo: T): T {
    const fileName = this.linkLogoFileNameFromSource(logo.src);
    return fileName ? { ...logo, src: this.urlBuilder.file(fileName) } : logo;
  }

  /**
   * Triggers a reload on all 9 underlying HTTP resources.
   */
  reloadAll(): void {
    this.names.reload();
    this.titles.reload();
    this.summaries.reload();
    this.details.reload();
    this.links.reload();
    this.skills.reload();
    this.experiences.reload();
    this.educations.reload();
    this.experienceSummary.reload();
  }
}
