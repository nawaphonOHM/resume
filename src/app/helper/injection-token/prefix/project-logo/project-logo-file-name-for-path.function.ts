import { inject, InjectionToken } from '@angular/core';
import { PROJECT_LOGO_FILE_NAMES_BY_PATH } from './project-logo-file-names-by-path.variable.ts';
import { COMPANY_LOGO_PATH_PREFIX } from '../../company-logo.variable.ts';
import { SAFE_COMPANY_LOGO_FILE_NAME } from '../../safe-company-logo-file-name.variable.ts';

export const PROJECT_LOGO_FILE_NAME_FOR_PATH = new InjectionToken<
  (path: string) => string | undefined
>('projectLogoFileNameForPath', {
  providedIn: 'root',
  factory: () => {
    const fn = (
      fileNames: Map<string, string>,
      companyLogoPathPrefix: string,
      safeCompanyLogoFileName: RegExp,
    ) => {
      return (path: string) => {
        const mappedFileName = fileNames.get(path);
        if (mappedFileName !== undefined) {
          return mappedFileName;
        }

        if (!path.startsWith(companyLogoPathPrefix)) {
          return undefined;
        }

        try {
          const fileName = decodeURIComponent(path.slice(companyLogoPathPrefix.length));
          if (
            fileName === '.' ||
            fileName === '..' ||
            fileName.includes('%') ||
            !safeCompanyLogoFileName.test(fileName)
          ) {
            return undefined;
          }

          return fileName;
        } catch {
          return undefined;
        }
      };
    };

    return fn(
      inject(PROJECT_LOGO_FILE_NAMES_BY_PATH),
      inject(COMPANY_LOGO_PATH_PREFIX),
      inject(SAFE_COMPANY_LOGO_FILE_NAME),
    );
  },
});
