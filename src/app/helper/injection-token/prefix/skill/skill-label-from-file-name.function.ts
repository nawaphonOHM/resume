import { InjectionToken } from '@angular/core';

export const SKILL_LABEL_FROM_FILE_NAME = new InjectionToken<(fileName: string) => string>(
  'SKILL_LABEL_FROM_FILE_NAME',
  {
    providedIn: 'root',
    factory: () => (fileName) => {
      const baseName = fileName.replace(/\.[^.]+$/, '');

      return baseName
        .split(/[-_]/)
        .filter(Boolean)
        .map((word) =>
          word.toUpperCase() === word
            ? word
            : `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`,
        )
        .join(' ');
    },
  },
);
