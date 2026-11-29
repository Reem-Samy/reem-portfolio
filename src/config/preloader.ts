/**
 * Preloader configuration.
 *
 * `CRITICAL_ASSETS` lists the image URLs the site needs before it is shown
 * (for example hero images). The preloader's percentage reflects their real
 * loading progress, together with web fonts and the window `load` event.
 * Add entries here as pages are built.
 */
export const CRITICAL_ASSETS: readonly string[] = []

export const PRELOADER_TIMING = {
  /** Minimum time the progress takes to reach 100%, so the animation always reads clearly. */
  minProgressMs: 2200,
  /** Safety limit: the site is revealed after this time even if an asset never finishes. */
  maxWaitMs: 10000,
} as const
