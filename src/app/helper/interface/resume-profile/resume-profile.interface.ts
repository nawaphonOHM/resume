import type { ResumeLink } from '../ressume-link/resume-link.interface.ts';
import type { ResumeDetails } from '../resume-details/resume-details.interface.ts';
import type { ResumeEducation } from '../resume-education/resume-education.interface.ts';
import type { ResumeSummary } from '../resume-summary/resume-summary.interface.ts';
import type { Experience } from '../experience/experience.interface.ts';
import type { ResumeSkill } from '../resume-skill/resume-skill.interface.ts';

/** Canonical data contract consumed by the résumé's presentation sections. */
export interface ResumeProfile {
  /** Candidate's display name. */
  readonly name: string;

  /** Current professional headline. */
  readonly title: string;

  /** Ordered summary records describing the candidate's experience. */
  readonly summary: readonly ResumeSummary[];

  /** Public personal and contact details. */
  readonly details: ResumeDetails;

  /** Ordered external profile and portfolio destinations. */
  readonly links: readonly ResumeLink[];

  /** Curated skills with their display labels and icons, in display order. */
  readonly skills: readonly ResumeSkill[];

  /** Employment records ordered from newest to oldest. */
  readonly experience: readonly Experience[];

  /** Lead text shown above the experience timeline. */
  readonly experienceSummary: string;

  /** Highest-education record shown in the résumé. */
  readonly education: ResumeEducation;
}
