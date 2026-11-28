import { InjectionToken } from '@angular/core';

/**
 * Decodes the optimizer's PNG data-URL output into pixels for ImageTracer.
 * Restricting the input format keeps arbitrary URLs and non-PNG content out of the image decoder.
 */
export const DECODE_PNG_TO_IMAGE_DATA = new InjectionToken<(source: string) => Promise<ImageData>>(
  'DECODE_PNG_TO_IMAGE_DATA',
  {
    providedIn: 'root',
    factory: () => {
      return async (source: string) => {
        if (!/^data:image\/png;base64,[\da-z+/]+=*$/i.test(source)) {
          throw new Error('Expected optimizer PNG data URL');
        }

        const image = new Image();
        await new Promise<void>((resolve, reject) => {
          image.onload = () => {
            resolve();
          };
          image.onerror = () => {
            reject(new Error('Could not decode optimized PNG'));
          };
          image.src = source;
        });

        const width = image.naturalWidth;
        const height = image.naturalHeight;
        // A decoded image with no natural area cannot produce meaningful raster input for tracing.
        if (width <= 0 || height <= 0) {
          throw new Error('Optimized PNG has invalid dimensions');
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) {
          throw new Error('Could not create optimized PNG canvas context');
        }

        // ImageTracer consumes pixel data, so read back the decoded image rather than passing it a URL.
        context.drawImage(image, 0, 0, width, height);
        return context.getImageData(0, 0, width, height);
      };
    },
  },
);
