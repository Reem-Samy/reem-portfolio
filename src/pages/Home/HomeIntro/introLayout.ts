export const DESIGN_FRAME = { width: 1728, height: 1117 } as const;
export const DESKTOP_MIN_WIDTH = 1200;

export const CARD_SIZE = { width: 340, height: 480 } as const;

const DESKTOP_CARD = { height: 480, centerY: 560 } as const;
const OPEN_HEIGHT_SHARE = 0.74;
const OPEN_WIDTH_SHARE = 0.84;
const COMPACT_HEIGHT_SHARE = 0.42;
const COMPACT_WIDTH_SHARE = 0.62;
const COMPACT_TOP_GAP = 16;

export const desktopUnit = (width: number, height: number) =>
  Math.min(width / DESIGN_FRAME.width, height / DESIGN_FRAME.height);

interface CardPose {
  scale: number;
  centerY: number;
}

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
