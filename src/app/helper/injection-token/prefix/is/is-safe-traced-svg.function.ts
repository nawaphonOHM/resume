import { inject, InjectionToken } from '@angular/core';
import { ROOT_ATTRIBUTES } from '../../root-attributes.variable.ts';
import { SVG_NAMESPACE } from '../../svg-namespace.variable.ts';
import { HAS_ONLY_ATTRIBUTES } from '../../has-only-attributes.function.ts';
import { IS_TRACER_DESCRIPTION } from './is-tracer-description.function.ts';
import { IS_VALID_VIEW_BOX } from './is-valid-view-box.function.ts';
import { IS_POSITIVE_NUMBER } from './is-positive-number.function.ts';
import { IS_SAFE_TRACER_PATH } from './is-safe-tracer-path.function.ts';

/**
 * Validates generated SVG before callers pass it to `bypassSecurityTrustHtml`.
 * The deliberately narrow allowlist keeps third-party tracing output to inert path artwork.
 */
export const IS_SAFE_TRACED_SVG = new InjectionToken<(svg: string) => boolean>(
  'IS_SAFE_TRACED_SVG',
  {
    providedIn: 'root',
    factory: () => {
      const fn = (
        SVG_NAMESPACE_: string,
        ROOT_ATTRIBUTES_: ReadonlySet<string>,
        hasOnlyAttributes: (element: Element, allowedAttributes: ReadonlySet<string>) => boolean,
        isTracerDescription: (value: string | null) => boolean,
        isValidViewBox: (value: string | null) => boolean,
        isPositiveNumber: (value: string) => boolean,
        isSafeTracerPath: (path: Element) => boolean,
      ) => {
        return (svg: string) => {
          // Reject DTD declarations before parsing because they can introduce entity definitions.
          if (!svg.trim() || /<!doctype/i.test(svg)) {
            return false;
          }

          try {
            const document = new DOMParser().parseFromString(svg, 'image/svg+xml');
            const root = document.documentElement;
            // Well-formed XML is not necessarily safe SVG: require one namespaced root and its attribute allowlist.
            if (
              document.childNodes.length !== 1 ||
              document.doctype ||
              root.localName !== 'svg' ||
              root.namespaceURI !== SVG_NAMESPACE_ ||
              !hasOnlyAttributes(root, ROOT_ATTRIBUTES_) ||
              root.getAttribute('xmlns') !== SVG_NAMESPACE_ ||
              !isTracerDescription(root.getAttribute('desc')) ||
              !isValidViewBox(root.getAttribute('viewBox'))
            ) {
              return false;
            }

            for (const attribute of ['width', 'height']) {
              const value = root.getAttribute(attribute);
              if (value && !isPositiveNumber(value)) {
                return false;
              }
            }

            let pathCount = 0;
            for (const child of root.childNodes) {
              // Ignore formatting only; every meaningful child must pass the path-only policy below.
              if (child.nodeType === 3 && !child.textContent?.trim()) {
                continue;
              }
              // Other SVG elements can introduce references or behavior, so only validated paths are admitted.
              if (
                child.nodeType !== 1 ||
                (child as Element).localName !== 'path' ||
                (child as Element).namespaceURI !== SVG_NAMESPACE_ ||
                !isSafeTracerPath(child as Element)
              ) {
                return false;
              }
              pathCount++;
            }

            // Do not let an empty trace replace the original artwork with a blank icon.
            return pathCount > 0;
          } catch {
            // Parser failures must fail closed because a true result permits a sanitizer bypass downstream.
            return false;
          }
        };
      };

      return fn(
        inject(SVG_NAMESPACE),
        inject(ROOT_ATTRIBUTES),
        inject(HAS_ONLY_ATTRIBUTES),
        inject(IS_TRACER_DESCRIPTION),
        inject(IS_VALID_VIEW_BOX),
        inject(IS_POSITIVE_NUMBER),
        inject(IS_SAFE_TRACER_PATH),
      );
    },
  },
);
