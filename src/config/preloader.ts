import portraitUrl from '../assets/images/brand/portrait-black.webp'
import iconPatternUrl from '../assets/images/profile-card/iconpattern.png'
import { SHOWCASE_IMAGE_URLS } from '../pages/Home/HomeShowcase/projects'

/**
 * Preloader configuration.
 *
 * `CRITICAL_ASSETS` lists the image URLs the site needs before it is shown.
 * The preloader's logo fill reflects their real loading progress, together
 * with web fonts and the window `load` event. Add entries
 * here as pages are built.
 */
export const CRITICAL_ASSETS: readonly string[] = [
  // Home showcase: the project images on the Drift Wall (seen first).
  ...SHOWCASE_IMAGE_URLS,
  // Home intro: the profile card's portrait and holographic pattern.
  portraitUrl,
  iconPatternUrl,
]

export const PRELOADER_TIMING = {
  /**
   * Shortest time the logo fill takes from 0% to 100%. The fill follows a
   * gentle ease-in-out over this time, and never runs ahead of the real
   * loading progress, so slow loads simply take longer.
   */
  minProgressMs: 5000,
  /**
   * Fastest the fill may move (share of the logo per second) when it catches
   * up after waiting for a slow asset, so progress never jumps.
   */
  maxFillRatePerS: 0.4,
  /** How long the completed logo stays on screen before the exit transition (seconds). */
  completeHoldS: 0.5,
  /** Total length of the exit transition into the page (seconds). */
  exitDurationS: 0.8,
  /** Safety limit: the site is revealed after this time even if an asset never finishes. */
  maxWaitMs: 15000,
} as const
