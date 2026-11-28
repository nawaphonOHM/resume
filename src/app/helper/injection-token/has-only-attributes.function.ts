import { InjectionToken } from '@angular/core';

export const HAS_ONLY_ATTRIBUTES = new InjectionToken<
  (element: Element, allowedAttributes: ReadonlySet<string>) => boolean
>('HAS_ONLY_ATTRIBUTES', {
  providedIn: 'root',
  factory: () => {
    return (element: Element, allowedAttributes: ReadonlySet<string>) => {
      return [...element.attributes].every((attribute) => allowedAttributes.has(attribute.name));
    };
  },
});
