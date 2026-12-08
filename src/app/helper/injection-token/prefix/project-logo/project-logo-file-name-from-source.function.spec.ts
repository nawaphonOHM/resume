import { TestBed } from '@angular/core/testing';

import { PROJECT_LOGO_FILE_NAME_FROM_SOURCE } from './project-logo-file-name-from-source.function.ts';
import { PROJECT_LOGO_FILE_NAMES_BY_PATH } from './project-logo-file-names-by-path.variable.ts';
import { PROJECT_LOGO_ORIGIN } from './project-logo-origin.variable.ts';

describe('PROJECT_LOGO_FILE_NAME_FROM_SOURCE', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('resolves known logo paths when called outside an injection context', () => {
    TestBed.configureTestingModule({});
    const fileNameFromSource = TestBed.inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE);

    expect(fileNameFromSource('/company-logos/accord-innovations.png')).toBe(
      'accord-innovations.png',
    );
    expect(fileNameFromSource('https://ohm-mho.space/company-logos/accord-innovations.png')).toBe(
      'accord-innovations.png',
    );
  });

  it('resolves root-relative and configured-origin company-logo filenames', () => {
    TestBed.configureTestingModule({});
    const fileNameFromSource = TestBed.inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE);

    expect(fileNameFromSource('/company-logos/lionbridge.png')).toBe('lionbridge.png');
    expect(fileNameFromSource('/company-logos/future-client.svg')).toBe('future-client.svg');
    expect(fileNameFromSource('https://ohm-mho.space/company-logos/future-client.svg')).toBe(
      'future-client.svg',
    );
  });

  it('uses overridden path mappings and logo origin', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: PROJECT_LOGO_FILE_NAMES_BY_PATH,
          useValue: new Map([
            ['/custom-logos/custom.svg', 'custom.svg'],
            ['/company-logos/lionbridge.png', 'overridden-lionbridge.svg'],
          ]),
        },
        { provide: PROJECT_LOGO_ORIGIN, useValue: 'https://logos.example.com' },
      ],
    });
    const fileNameFromSource = TestBed.inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE);

    expect(fileNameFromSource('/custom-logos/custom.svg')).toBe('custom.svg');
    expect(fileNameFromSource('https://logos.example.com/custom-logos/custom.svg')).toBe(
      'custom.svg',
    );
    expect(fileNameFromSource('/company-logos/lionbridge.png')).toBe('overridden-lionbridge.svg');
    expect(fileNameFromSource('https://logos.example.com/company-logos/future-client.svg')).toBe(
      'future-client.svg',
    );
  });

  it('decodes safe encoded company-logo filenames once', () => {
    TestBed.configureTestingModule({});
    const fileNameFromSource = TestBed.inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE);

    expect(fileNameFromSource('/company-logos/future%2Dclient%2Esvg')).toBe('future-client.svg');
  });

  it('rejects untrusted, malformed, and non-string sources', () => {
    TestBed.configureTestingModule({});
    const fileNameFromSource = TestBed.inject(PROJECT_LOGO_FILE_NAME_FROM_SOURCE);

    expect(
      fileNameFromSource('https://untrusted.example.com/company-logos/accord-innovations.png'),
    ).toBeUndefined();
    expect(
      fileNameFromSource('https://ohm-mho.space/company-logos/accord-innovations.png?size=large'),
    ).toBeUndefined();
    expect(fileNameFromSource('https://[invalid')).toBeUndefined();
    expect(fileNameFromSource(42)).toBeUndefined();

    for (const source of [
      '/company-logos/',
      '/company-logos/nested/logo.png',
      '/company-logos/..',
      '/company-logos/../logo.png',
      '/company-logos/./logo.png',
      '/company-logos/bad\\name.png',
      '/company-logos/bad%2Fname.png',
      '/company-logos/bad%5Cname.png',
      '/company-logos/bad%252Fname.png',
      '/company-logos/bad%ZZname.png',
      '/company-logos/bad name.png',
      '/company-logos/logo.png?size=large',
      '/company-logos/logo.png#preview',
      '/other-logos/future-client.svg',
    ]) {
      expect(fileNameFromSource(source)).toBeUndefined();
    }
  });
});
