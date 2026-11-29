import { TestBed } from '@angular/core/testing';
import type { ApiResponse } from '../../../interface/api-response/api-response.interface.ts';
import { IS_API_RESPONSE } from './is-api-response.function.ts';

describe('IS_API_RESPONSE', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('recognizes a valid API response envelope', () => {
    const isApiResponse = TestBed.inject(IS_API_RESPONSE);
    const envelope: ApiResponse<string> = {
      success: true,
      data: 'payload',
      timestamp: '2026-11-02T19:44:20Z',
    };

    expect(isApiResponse(envelope)).toBe(true);
  });

  it('rejects envelopes with missing or invalid required fields', () => {
    const isApiResponse = TestBed.inject(IS_API_RESPONSE);
    const invalidValues: unknown[] = [
      { data: 'payload', timestamp: '2026-11-02T19:44:20Z' },
      { success: true, data: 'payload' },
      { success: 'yes', data: 'payload', timestamp: '2026-11-02T19:44:20Z' },
      { success: true, data: 'payload', timestamp: 1730576660 },
      { success: true, timestamp: '2026-11-02T19:44:20Z' },
    ];

    expect(invalidValues.every((value) => !isApiResponse(value))).toBe(true);
  });

  it('rejects null and primitive values', () => {
    const isApiResponse = TestBed.inject(IS_API_RESPONSE);
    const values: unknown[] = [null, undefined, 'payload', 42, true, false];

    expect(values.every((value) => !isApiResponse(value))).toBe(true);
  });

  it('does not treat a domain object with only data as an API response', () => {
    const isApiResponse = TestBed.inject(IS_API_RESPONSE);
    const domainObject = { data: 'domain value' };

    expect(isApiResponse(domainObject)).toBe(false);
  });
});
