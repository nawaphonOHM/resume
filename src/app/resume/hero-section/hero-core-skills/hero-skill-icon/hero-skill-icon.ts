import { Component, computed, inject, input, resource } from '@angular/core';

import { IS_SAFE_TRACED_SVG } from '../../../../helper/injection-token/prefix/is/is-safe-traced-svg.function.ts';
import type { BrandLogo } from '../../../../helper/interface/brand-logo/brand-logo.interface.ts';
import type { LogoPresentation } from '../../../../helper/interface/logo-presentation/logo-presentation.interface.ts';
import { OnlineLinkArtworkService } from '../../../resume-navigation/online-link-icon/online-link-artwork.service.ts';

@Component({
  selector: 'ohm-hero-skill-icon',
  templateUrl: './hero-skill-icon.html',
  styleUrl: './hero-skill-icon.scss',
  host: {
    class: 'hero-skill-icon',
    '[class.hero-skill-icon--light]': "presentation().backgroundColor === '#ffffff'",
    '[class.hero-skill-icon--dark]': "presentation().backgroundColor === '#0d1b2d'",
    '[style.background-color]': 'presentation().backgroundColor',
    'aria-hidden': 'true',
  },
})
export class HeroSkillIcon {
  readonly src = input.required<string>();

  private readonly artworkService = inject(OnlineLinkArtworkService);
  private readonly isSafeTracedSvg = inject(IS_SAFE_TRACED_SVG);
  private readonly logo = computed<BrandLogo>(() => ({
    src: this.src(),
    width: 24,
    height: 24,
    surface: 'light',
  }));
  private readonly optimized = resource({
    params: () => this.logo(),
    loader: ({ params, abortSignal }) =>
      this.artworkService.enhance(params, undefined, abortSignal),
  });
  private readonly presentation = computed<LogoPresentation>(() =>
    this.optimized.hasValue()
      ? this.optimized.value().presentation
      : { logo: this.logo(), backgroundColor: '#ffffff' },
  );
  private readonly displaySource = computed(() => {
    const tracedSvg = this.optimized.hasValue() ? this.optimized.value().tracedSvg : undefined;
    return tracedSvg && this.isSafeTracedSvg(tracedSvg)
      ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(tracedSvg)}`
      : this.presentation().logo.src;
  });
}
