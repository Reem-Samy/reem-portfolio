/**
 * Preloader configuration.
 *
 * `CRITICAL_ASSETS` lists the image URLs the site needs before it is shown
 * (for example hero images). The preloader's logo fill reflects their real
 * loading progress, together with web fonts, the logo itself, and the window
 * `load` event. Add entries here as pages are built.
 */
export const CRITICAL_ASSETS: readonly string[] = []

export const PRELOADER_TIMING = {
  /**
   * Shortest time the fill takes to reach 100%. On a fast or cached load the
   * real progress is instant, so this keeps the fill readable without holding
   * slow loads back (they follow the real progress).
   */
  minProgressMs: 1500,
  /** How long the completed logo stays on screen before the exit transition (seconds). */
  completeHoldS: 0.45,
  /** Safety limit: the site is revealed after this time even if an asset never finishes. */
  maxWaitMs: 10000,
} as const
