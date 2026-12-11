export interface ResumeSummary {
  /** Short headline shown in the large accent line. */
  readonly title: string;
  /** Summary paragraph. */
  readonly detail: string;
  /** 1-based display order; rendered zero-padded in the kicker. */
  readonly order_number: number;
}
