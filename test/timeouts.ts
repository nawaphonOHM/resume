/**
 * Per-test timeout for the first test in a spec file that renders the full ResumePage tree.
 * Its one-off cold render takes ~3–4 s alone and can exceed Vitest's 5 s default under parallel
 * load; if test order changes, move this timeout to whichever test pays that cold-start cost.
 */
export const COLD_START_TEST_TIMEOUT_MS = 15_000;
