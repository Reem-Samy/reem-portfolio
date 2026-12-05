/**
 * Layout maths for the Home intro's profile card.
 *
 * Desktop (≥ 1200px) keeps the original Figma composition: the 1728 × 1117
 * artboard is scaled to fit the viewport (`--u` in CSS), and the four role
 * groups keep their Figma positions. The settled card takes the centre of
 * that composition: 480 design px tall, centred at design y 560, which keeps
 * it clear of every group. Tablet and mobile values are proposed (the design
 * has desktop frames only).
 */

export const DESIGN_FRAME = { width: 1728, height: 1117 } as const;
export const DESKTOP_MIN_WIDTH = 1200;

/** The official Profile Card's natural size in CSS px (340px wide; 4:5 tile + footer = 480px tall). */
export const CARD_SIZE = { width: 340, height: 480 } as const;

/** Desktop: the settled card's height and centre on the artboard (design px). */
const DESKTOP_CARD = { height: 480, centerY: 560 } as const;
/** Opening size: share of the free height (below the header) and of the width the card may take. */
const OPEN_HEIGHT_SHARE = 0.74;
const OPEN_WIDTH_SHARE = 0.84;
/** Tablet / mobile: the settled card's share of the screen height and width, and its gap below the header. */
const COMPACT_HEIGHT_SHARE = 0.42;
const COMPACT_WIDTH_SHARE = 0.62;
const COMPACT_TOP_GAP = 16;

/** CSS px per design px of the scaled desktop artboard. */
export const desktopUnit = (width: number, height: number) =>
  Math.min(width / DESIGN_FRAME.width, height / DESIGN_FRAME.height);

interface CardPose {
  scale: number;
  /** Card centre, in px from the top of the stage. */
  centerY: number;
}

/** Where the card starts (as the iris opens) and where it settles, for a stage size. */
export function cardPlacement(
  width: number,
  height: number,
  header: number,
): { start: CardPose; end: CardPose } {
  const free = height - header;
  const openScale = Math.min(
    (free * OPEN_HEIGHT_SHARE) / CARD_SIZE.height,
    (width * OPEN_WIDTH_SHARE) / CARD_SIZE.width,
  );
  const start = { scale: openScale, centerY: header + free / 2 };

  if (width >= DESKTOP_MIN_WIDTH) {
    const unit = desktopUnit(width, height);
    return {
      start,
      end: {
        scale: (DESKTOP_CARD.height * unit) / CARD_SIZE.height,
        centerY: DESKTOP_CARD.centerY * unit,
      },
    };
  }

  const endScale = Math.min(
    openScale,
    (height * COMPACT_HEIGHT_SHARE) / CARD_SIZE.height,
    (width * COMPACT_WIDTH_SHARE) / CARD_SIZE.width,
  );
  return {
    start,
    end: {
      scale: endScale,
      centerY: header + COMPACT_TOP_GAP + (CARD_SIZE.height * endScale) / 2,
    },
  };
}
