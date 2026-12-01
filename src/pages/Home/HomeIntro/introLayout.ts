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

/** Badge scale at the end of the scroll sequence, relative to the intro (Figma "Home S2" / "Home S1"). */
const DESKTOP_FINAL_RATIO = 0.515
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
    return unit * mix(1, DESKTOP_FINAL_RATIO, progress)
  }
  // Tablet / mobile (proposed): the holder spans ~62% of the width at first,
  // then shrinks so it ends above the top 36% of the screen, leaving room for the role groups.
  const start = Math.min((width * 0.62) / 527, (height * 0.74) / HOLDER_BOTTOM_DESIGN_Y)
  const end = Math.min(start, (height * 0.36) / HOLDER_BOTTOM_DESIGN_Y)
  return mix(start, end, progress)
}
