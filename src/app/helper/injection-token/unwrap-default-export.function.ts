import { InjectionToken } from '@angular/core';

/**
 * Normalizes module interop shapes where an ESM/CJS wrapper exposes the tracer under `default`.
 * Direct exports remain unchanged so callers can validate either loader representation.
 */
export const unwrapDefaultExport = new InjectionToken<(value: unknown) => unknown>(
  'unwrapDefaultExport',
  {
    providedIn: 'root',
    factory: () => {
      return (value: unknown): unknown => {
        if (typeof value !== 'object' || value === null || !('default' in value)) {
          return value;
        }

        const defaultExport = (value as { readonly default?: unknown }).default;
        return defaultExport === undefined || defaultExport === value ? value : defaultExport;
      };
    },
  },
);
