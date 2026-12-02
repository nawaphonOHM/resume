import { InjectionToken } from '@angular/core';
import type { HexColor } from '../type/hex-color.type.ts';

export const SAMPLE_IMAGE_BACKGROUND = new InjectionToken<
  (imageData: ImageData) => HexColor | undefined
>('SAMPLE_IMAGE_BACKGROUND', {
  providedIn: 'root',
  factory:
    () =>
    (imageData: ImageData): HexColor | undefined => {
      const { data, width, height } = imageData;
      if (width <= 0 || height <= 0 || data.length === 0) {
        return undefined;
      }

      const cornerOffsets = [
        0,
        (width - 1) * 4,
        (height - 1) * width * 4,
        (width * height - 1) * 4,
      ];
      const colorCounts = new Map<HexColor, number>();

      for (const offset of cornerOffsets) {
        const red = data[offset];
        const green = data[offset + 1];
        const blue = data[offset + 2];
        const alpha = data[offset + 3];
        if (alpha !== 255) {
          continue;
        }

        const color = `#${red.toString(16).padStart(2, '0')}${green
          .toString(16)
          .padStart(2, '0')}${blue.toString(16).padStart(2, '0')}` as HexColor;
        colorCounts.set(color, (colorCounts.get(color) ?? 0) + 1);
      }

      let mostFrequentColor: HexColor | undefined;
      let highestCount = 0;
      for (const [color, count] of colorCounts) {
        if (count > highestCount) {
          mostFrequentColor = color;
          highestCount = count;
        }
      }

      return mostFrequentColor;
    },
});
