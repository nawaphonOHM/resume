import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { SKILL_LABEL_FROM_FILE_NAME } from './skill-label-from-file-name.function.ts';

describe('SKILL_LABEL_FROM_FILE_NAME', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it.each([
    ['spring.svg', 'Spring'],
    ['RDBMS.svg', 'RDBMS'],
    ['apache-kafka.svg', 'Apache Kafka'],
    ['go.svg', 'Go'],
    ['my_tool.webp', 'My Tool'],
  ])('humanizes %s', (fileName, expectedLabel) => {
    TestBed.configureTestingModule({});

    expect(TestBed.inject(SKILL_LABEL_FROM_FILE_NAME)(fileName)).toBe(expectedLabel);
  });
});
