/** Deferred OpenCV module loader, replaceable at the browser boundary in tests. */
export type OpenCvLoader = (sourceUrl: string) => Promise<unknown>;
