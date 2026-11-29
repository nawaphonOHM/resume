import { inject, InjectionToken } from '@angular/core';
import { HAS_ONLY_ATTRIBUTES } from '../../has-only-attributes.function.ts';
import { PATH_ATTRIBUTES } from '../../path-attributes.variable.ts';
import { IS_SAFE_COLOR } from './is-safe-color.function.ts';
import { IS_NON_NEGATIVE_NUMBER } from './is-non-negative-number.function.ts';
import { IS_OPACITY } from './is-opacity.function.ts';

/** Checks a traced path against the intentionally limited SVG path subset. */
export const IS_SAFE_TRACER_PATH = new InjectionToken<(path: Element) => boolean>(
  'IS_SAFE_TRACER_PATH',
  {
    providedIn: 'root',
    factory: () => {
      const fn = (
        hasOnlyAttributes: (element: Element, allowedAttributes: ReadonlySet<string>) => boolean,
        PATH_ATTRIBUTES_: Set<string>,
        isSafeColor: (value: string | null) => boolean,
        isNonNegativeNumber: (value: string) => boolean,
        isOpacity: (value: string) => boolean,
      ) => {
        return (path: Element) => {
          const fill = path.getAttribute('fill');
          const stroke = path.getAttribute('stroke');
          const strokeWidth = path.getAttribute('stroke-width');
          const opacity = path.getAttribute('opacity');
          const data = path.getAttribute('d');

          // Require the tracer's presentation attributes rather than relying on browser defaults.
          return (
            hasOnlyAttributes(path, PATH_ATTRIBUTES_) &&
            path.childNodes.length === 0 &&
            isSafeColor(fill) &&
            isSafeColor(stroke) &&
            strokeWidth !== null &&
            isNonNegativeNumber(strokeWidth) &&
            opacity !== null &&
            isOpacity(opacity) &&
            data !== null &&
            // Geometry is limited to path commands and numbers; CSS references, markup, and entities are excluded.
            /^[MmLlHhVvCcSsQqTtAaZz0-9.,+\-\sEe]+$/.test(data) &&
            // A moveto command must occur in the data, but it is not required to be the first command.
            /[Mm]/.test(data)
          );
        };
      };

      return fn(
        inject(HAS_ONLY_ATTRIBUTES),
        inject(PATH_ATTRIBUTES),
        inject(IS_SAFE_COLOR),
        inject(IS_NON_NEGATIVE_NUMBER),
        inject(IS_OPACITY),
      );
    },
  },
);
