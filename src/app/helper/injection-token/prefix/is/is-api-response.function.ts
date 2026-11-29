import { InjectionToken } from '@angular/core';
import type { ApiResponse } from '../../../interface/api-response/api-response.interface.ts';

/**
 * Checks whether an unknown payload is a full backend envelope.
 *
 * @remarks
 * Requires `data`, a boolean `success`, and a string `timestamp`, so that a raw
 * domain object which merely contains `data` or `success` is not unwrapped.
 */
export const IS_API_RESPONSE = new InjectionToken<
  (value: unknown) => value is ApiResponse<unknown>
>('IS_API_RESPONSE', {
  providedIn: 'root',
  factory: () => {
    return (value: unknown): value is ApiResponse<unknown> => {
      return (
        typeof value === 'object' &&
        value !== null &&
        'data' in value &&
        'success' in value &&
        'timestamp' in value &&
        typeof value.success === 'boolean' &&
        typeof value.timestamp === 'string'
      );
    };
  },
});
