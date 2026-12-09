/** One rendered slide of the hero filmstrip track, either a real slide or a decorative edge clone. */
export interface HeroTrackSlide {
  /** Stable `@for` tracking key, unique within the track. */
  readonly key: string;
  /** Logical slide index: 0 is the introduction, k is summary statement k. */
  readonly slide: number;
  /** Whether this entry is a decorative, `aria-hidden` and `inert` edge clone. */
  readonly isClone: boolean;
}
