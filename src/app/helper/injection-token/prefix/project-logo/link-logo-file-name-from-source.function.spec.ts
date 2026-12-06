import { TestBed } from '@angular/core/testing';

import { LINK_LOGO_FILE_NAME_FROM_SOURCE } from './link-logo-file-name-from-source.function.ts';

describe('LINK_LOGO_FILE_NAME_FROM_SOURCE', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('resolves safe filenames', () => {
    TestBed.configureTestingModule({});
    const fileNameFromSource = TestBed.inject(LINK_LOGO_FILE_NAME_FROM_SOURCE);

    expect(fileNameFromSource('github.svg')).toBe('github.svg');
    expect(fileNameFromSource('linkedin.svg')).toBe('linkedin.svg');
    expect(fileNameFromSource('custom-logo.webp')).toBe('custom-logo.webp');
  });

  it('resolves trusted legacy paths through the project-logo resolver', () => {
    TestBed.configureTestingModule({});
    const fileNameFromSource = TestBed.inject(LINK_LOGO_FILE_NAME_FROM_SOURCE);

    expect(fileNameFromSource('/link-logos/github.svg')).toBe('github.svg');
    expect(fileNameFromSource('/link-logos/linkedin.svg')).toBe('linkedin.svg');
    expect(fileNameFromSource('https://ohm-mho.space/link-logos/linkedin.svg')).toBe(
      'linkedin.svg',
    );
  });

  it('rejects unsafe filenames and unsupported sources', () => {
    TestBed.configureTestingModule({});
    const fileNameFromSource = TestBed.inject(LINK_LOGO_FILE_NAME_FROM_SOURCE);

    for (const source of [
      '',
      '.',
      '..',
      '../github.svg',
      'folder/github.svg',
      'folder\\github.svg',
      'github.svg?size=large',
      'github.svg#icon',
      'bad\u0000name.svg',
      'https://user:password@ohm-mho.space/link-logos/linkedin.svg',
      'https://untrusted.example.com/link-logos/linkedin.svg',
      'https://ohm-mho.space/link-logos/linkedin.svg?size=large',
      'https://ohm-mho.space/link-logos/linkedin.svg#icon',
      'https://[invalid',
      42,
      null,
    ]) {
      expect(fileNameFromSource(source)).toBeUndefined();
    }
  });
});
