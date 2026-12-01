/**
 * Shared layout maths for the Home intro, used by both CSS-driven text and
 * the 3D badge so they stay aligned.
 *
 * Desktop (≥ 1200px) reproduces the Figma frames: the 1728 × 1117 artboard is
 * scaled to fit the viewport and pinned to the top, so the badge and the role
 * groups keep their exact proportions. Tablet and mobile values are proposed
 * (the design has desktop frames only).
 */

export const DESIGN_FRAME = { width: 1728, height: 1117 } as const
export const DESKTOP_MIN_WIDTH = 1200

/** Badge scale at the end of the scroll sequence, relative to the Figma intro frame ("Home S2" / "Home S1"). */
const DESKTOP_FINAL_RATIO = 0.515
/**
 * Starting size of the badge relative to the Figma intro frame (Reem's request:
 * about 15% smaller before scrolling). The final size is unaffected.
 */
const INTRO_SIZE = 0.85
/** Bottom edge of the glass holder in the intro frame (design px). */
const HOLDER_BOTTOM_DESIGN_Y = 1075

const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** CSS px per design px of the scaled desktop artboard. */
export const desktopUnit = (width: number, height: number) =>
  Math.min(width / DESIGN_FRAME.width, height / DESIGN_FRAME.height)

/**
 * CSS px per design px for the badge at a scroll progress (0 = intro, 1 = final).
 */
export function badgeScale(width: number, height: number, progress: number) {
  if (width >= DESKTOP_MIN_WIDTH) {
    const unit = desktopUnit(width, height)
    return unit * mix(INTRO_SIZE, DESKTOP_FINAL_RATIO, progress)
  }
  // Tablet / mobile (proposed): at first the holder spans up to 62% of the width
  // (and 74% of the height), at 85% of that size; it then shrinks so the holder
  // ends at 40% of the screen height, with the role groups flowing below it.
  // Mirrored in HomeIntro.module.css (--badge-end) to place the groups.
  const fullIntro = Math.min((width * 0.62) / 527, (height * 0.74) / HOLDER_BOTTOM_DESIGN_Y)
  const start = fullIntro * INTRO_SIZE
  const end = Math.min(start, (height * 0.4) / HOLDER_BOTTOM_DESIGN_Y)
  return mix(start, end, progress)
}
