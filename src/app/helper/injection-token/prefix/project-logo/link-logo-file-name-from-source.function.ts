import { inject, InjectionToken } from '@angular/core';
import { PROJECT_LOGO_FILE_NAME_FROM_SOURCE } from './project-logo-file-name-from-source.function.ts';

const containsControlCharacter = (source: string): boolean => {
  for (let index = 0; index < source.length; index += 1) {
    const charCode = source.charCodeAt(index);
    if (charCode < 0x20 || charCode === 0x7f) {
      return true;
    }
  }

  return false;
};

/**
 * Resolves safe link-logo filenames and accepted legacy project-logo sources.
 */
export const LINK_LOGO_FILE_NAME_FROM_SOURCE = new InjectionToken<
  (source: unknown) => string | undefined
>('LINK_LOGO_FILE_NAME_FROM_SOURCE', {
  providedIn: 'root',
  factory: () => {
    const fn = (projectLogoFileNameFromSource: (source: unknown) => string | undefined) => {
      return (source: unknown) => {
        if (typeof source !== 'string') {
          return undefined;
        }

        if (
          source.length > 0 &&
          source !== '.' &&
          source !== '..' &&
          !/[\\/?#]/.test(source) &&
          !containsControlCharacter(source)
        ) {
          return source;
        }

        return projectLogoFileNameFromSource(source);
      };
    };

    return fn(inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE));
  },
});
