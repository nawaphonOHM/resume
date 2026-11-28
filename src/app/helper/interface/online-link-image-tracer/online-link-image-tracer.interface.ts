import type { OnlineLinkImageTracerOptions } from '../online-link-image-tracer-options/online-link-image-tracer-options.interface.ts';

export interface OnlineLinkImageTracer {
  imagedataToSVG(imageData: ImageData, options: OnlineLinkImageTracerOptions): string;
}
