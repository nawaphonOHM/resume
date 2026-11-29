import { inject, InjectionToken } from '@angular/core';
import type { ApiResponse } from '../interface/api-response/api-response.interface.ts';
import { IS_API_RESPONSE } from './prefix/is/is-api-response.function.ts';

/**
 * Defensive parser function to extract domain data from an API envelope or raw input.
 *
 * @remarks
 * Accepts and returns `unknown` so it can be passed directly as an `httpResource` `parse` option.
 * If the payload is a full `ApiResponse<T>` envelope, the inner `data` payload is returned.
 * Otherwise, the input is returned as-is for graceful fallback and backward compatibility.
 * The input is never mutated, and no runtime validation of the domain payload is performed.
 * @param response - Payload received from the network or static fallback, typed as `unknown`.
 * @returns The inner `data` payload if wrapped in an `ApiResponse`, or the input as-is, typed as `unknown`.
 */
export const UNWRAP_API_RESPONSE = new InjectionToken<(response: unknown) => unknown>(
  'UNWRAP_API_RESPONSE',
  {
    providedIn: 'root',
    factory: () => {
      const fn = (isApiResponse: (value: unknown) => value is ApiResponse<unknown>) => {
        return (response: unknown): unknown => {
          if (isApiResponse(response)) {
            return response.data;
          }
          return response;
        };
      };

      return fn(inject(IS_API_RESPONSE));
    },
  },
);
