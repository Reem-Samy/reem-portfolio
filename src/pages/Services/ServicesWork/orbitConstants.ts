/**
 * The ring's proportions (Selected work, see orbitScene.ts), shared with the
 * section so it can size its scroll without loading Three.js.
 */

/** Ring radius (world units). */
export const RADIUS = 6
/** Arc length of a screen round the ring, and the angle it spans (radians). */
export const SCREEN_ARC = 5.6
export const SCREEN_ANGLE = SCREEN_ARC / RADIUS
/** Angle between neighbouring screens (radians). */
export const STEP = 1.2
/** Round the sides: where a screen starts to break into dots, and where it is gone (radians from the front). */
export const FADE_FROM = 1.15
export const FADE_TO = 1.62
/**
 * How far the ring turns before the first screen arrives and after the last
 * one: far enough that the whole screen, trailing edge included, is gone.
 */
export const LEAD = SCREEN_ANGLE / 2 + FADE_TO + 0.05
