import { TestBed } from '@angular/core/testing';
import type { ApiResponse } from '../../../interface/api-response/api-response.interface.ts';
import { IS_API_RESPONSE } from '../is/is-api-response.function.ts';
import { UNWRAP_API_RESPONSE } from './unwrap-api-response.function.ts';

describe('UNWRAP_API_RESPONSE', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('extracts string data from a valid envelope', () => {
    const unwrapResponse = TestBed.inject(UNWRAP_API_RESPONSE);
    const envelope: ApiResponse<string> = {
      success: true,
      data: 'Jane Doe',
      timestamp: '2026-11-02T19:44:20Z',
    };

    expect(unwrapResponse(envelope)).toBe('Jane Doe');
  });

  it('extracts array and object data without changing their identity', () => {
    const unwrapResponse = TestBed.inject(UNWRAP_API_RESPONSE);
    const summaries = ['Summary 1', 'Summary 2'];
    const details = { location: 'Bangkok, Thailand' };

    expect(
      unwrapResponse({
        success: true,
        data: summaries,
        timestamp: '2026-11-02T19:44:20Z',
      }),
    ).toBe(summaries);
    expect(
      unwrapResponse({
        success: true,
        data: details,
        timestamp: '2026-11-02T19:44:20Z',
      }),
    ).toBe(details);
  });

  it('extracts falsy values from envelope data', () => {
    const unwrapResponse = TestBed.inject(UNWRAP_API_RESPONSE);

    for (const data of [0, '', false, null]) {
      expect(
        unwrapResponse({
          success: true,
          data,
          timestamp: '2026-11-02T19:44:20Z',
        }),
      ).toBe(data);
    }
  });

  it('returns raw fallback values unchanged when they are not envelopes', () => {
    const unwrapResponse = TestBed.inject(UNWRAP_API_RESPONSE);
    const rawArray = ['Skill 1', 'Skill 2'];
    const rawObject = { custom: 'value', nested: { a: 1 } };
    const values: unknown[] = [
      'Direct String',
      rawArray,
      rawObject,
      { data: 'some data' },
      { success: true },
      { data: 'some data', success: true },
      { data: 1, success: 'yes', timestamp: '2026-11-02T19:44:20Z' },
      { data: 1, success: true, timestamp: 1730576660 },
      null,
      undefined,
      42,
      true,
      false,
    ];

    for (const value of values) {
      expect(unwrapResponse(value)).toBe(value);
    }
  });

  it('handles unknown JSON input and does not mutate an envelope', () => {
    const unwrapResponse = TestBed.inject(UNWRAP_API_RESPONSE);
    const parsed: unknown = JSON.parse(
      '{"success":true,"data":"Nawaphon Isarathanachaikul","timestamp":"2026-11-02T19:44:20Z"}',
    );
    const envelope: unknown = {
      success: true,
      data: ['Summary 1'],
      timestamp: '2026-11-02T19:44:20Z',
    };
    const snapshot = JSON.stringify(envelope);

    expect(unwrapResponse(parsed)).toBe('Nawaphon Isarathanachaikul');
    unwrapResponse(envelope);
    expect(JSON.stringify(envelope)).toBe(snapshot);
  });

  it('uses the injected IS_API_RESPONSE predicate', () => {
    const envelope: ApiResponse<string> = {
      success: true,
      data: 'payload',
      timestamp: '2026-11-02T19:44:20Z',
    };
    let predicateWasCalled = false;

    TestBed.overrideProvider(IS_API_RESPONSE, {
      useValue: (value: unknown): value is ApiResponse<unknown> => {
        predicateWasCalled = value === envelope;
        return false;
      },
    });

    const unwrapResponse = TestBed.inject(UNWRAP_API_RESPONSE);

    expect(unwrapResponse(envelope)).toBe(envelope);
    expect(predicateWasCalled).toBe(true);
  });
});
