import { TestBed } from '@angular/core/testing';

import { SAMPLE_IMAGE_BACKGROUND } from './sample-image-background.function.ts';

type Pixel = readonly [red: number, green: number, blue: number, alpha: number];

function createImageData(pixels: readonly Pixel[], width = 2, height = 2): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  pixels.forEach((pixel, index) => {
    data.set(pixel, index * 4);
  });
  return { data, width, height } as ImageData;
}

describe('SAMPLE_IMAGE_BACKGROUND', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('returns the uniform opaque corner color', () => {
    TestBed.configureTestingModule({});
    const sampleImageBackground = TestBed.inject(SAMPLE_IMAGE_BACKGROUND);
    const darkNavy: Pixel = [7, 26, 46, 255];

    expect(sampleImageBackground(createImageData([darkNavy, darkNavy, darkNavy, darkNavy]))).toBe(
      '#071a2e',
    );
  });

  it('returns the most frequent opaque corner color', () => {
    TestBed.configureTestingModule({});
    const sampleImageBackground = TestBed.inject(SAMPLE_IMAGE_BACKGROUND);

    expect(
      sampleImageBackground(
        createImageData([
          [7, 26, 46, 255],
          [255, 255, 255, 255],
          [7, 26, 46, 255],
          [7, 26, 46, 255],
        ]),
      ),
    ).toBe('#071a2e');
  });

  it('returns undefined when all corner pixels are transparent', () => {
    TestBed.configureTestingModule({});
    const sampleImageBackground = TestBed.inject(SAMPLE_IMAGE_BACKGROUND);
    const transparent: Pixel = [7, 26, 46, 0];

    expect(
      sampleImageBackground(createImageData([transparent, transparent, transparent, transparent])),
    ).toBeUndefined();
  });

  it('returns undefined for empty image data', () => {
    TestBed.configureTestingModule({});
    const sampleImageBackground = TestBed.inject(SAMPLE_IMAGE_BACKGROUND);
    const emptyImageData = {
      data: new Uint8ClampedArray(),
      width: 0,
      height: 0,
    } as ImageData;

    expect(sampleImageBackground(emptyImageData)).toBeUndefined();
  });

  it('formats sampled channels as lowercase hexadecimal', () => {
    TestBed.configureTestingModule({});
    const sampleImageBackground = TestBed.inject(SAMPLE_IMAGE_BACKGROUND);

    expect(
      sampleImageBackground(
        createImageData([
          [175, 188, 205, 255],
          [175, 188, 205, 255],
          [175, 188, 205, 255],
          [175, 188, 205, 255],
        ]),
      ),
    ).toBe('#afbccd');
  });
});
