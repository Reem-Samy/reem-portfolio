import portraitUrl from '../assets/images/brand/portrait-black.webp'
import iconPatternUrl from '../assets/images/profile-card/iconpattern.png'
import { SHOWCASE_IMAGE_URLS } from '../pages/Home/HomeShowcase/projects'

export const CRITICAL_ASSETS: readonly string[] = [
  ...SHOWCASE_IMAGE_URLS,
  portraitUrl,
  iconPatternUrl,
]

export const PRELOADER_TIMING = {
  minProgressMs: 5000,
  maxFillRatePerS: 0.4,
  completeHoldS: 0.5,
  exitDurationS: 0.8,
  maxWaitMs: 15000,
} as const
