import type { GalleryPose } from '../../../components/CircularGallery/CircularGallery'

/**
 * Selected Work gallery geometry, following the React Bits Circular Gallery:
 * evenly spaced items (gap 0.26 × item width) along a circular arc whose
 * depth comes from `bend`, each tilted to the arc's angle, with the edges of
 * the stage faded out. Items are sized from the available area so the whole
 * gallery (images and captions) fits the screen.
 */

/** Portrait image proportion (width / height); covers are about 0.58–0.59. */
const ITEM_ASPECT = 0.6
const GAP = 0.26
const BEND = 3
/** React Bits' reference height for bend depth. */
const WORLD_HEIGHT = 16.57
const FADE_EDGES = 0.1

const smoother = (x: number) => {
  const t = Math.min(Math.max(x, 0), 1)
  return t * t * t * (t * (t * 6 - 15) + 10)
}

export interface WorkLayout {
  itemWidth: number
  imageHeight: number
  titleSize: number
  labelSize: number
  /** Cards rendered on each side of the centre (never more than the projects, so no repeats show). */
  range: number
  slotWidth: number
  cardHeight: number
  pose: (offset: number) => GalleryPose
}

/**
 * Layout for a gallery area (`width` × `height` CSS px) and project count.
 * Desktop (≥ 1200px) shows up to five items; tablet one large item with its
 * neighbours alongside; mobile one
 * prominent item with its neighbours peeking in at the edges (proposed).
 */
export function workLayout(width: number, height: number, count: number): WorkLayout {
  const titleSize = Math.min(Math.max(width * 0.0125, 15), 22)
  const labelSize = Math.min(Math.max(width * 0.0105, 13), 18)
  const captionHeight = (titleSize + labelSize) * 1.35 + 12
  // Leave room under the centre item for the arc's drop at the sides.
  const heightBased = Math.max((height - captionHeight) * 0.84, 160) * ITEM_ASPECT

  let itemWidth: number
  if (width >= 1200) itemWidth = Math.min(heightBased, width / 6.1)
  else if (width >= 768) itemWidth = Math.min(heightBased, width * 0.38)
  else itemWidth = Math.min(heightBased, width * 0.56)
  itemWidth = Math.max(itemWidth, 140)

  const imageHeight = itemWidth / ITEM_ASPECT
  const spacing = itemWidth * (1 + GAP)
  const cardHeight = imageHeight + captionHeight

  // React Bits arc: a circle through the stage edges at `depth` below the centre.
  const depth = (BEND * height) / WORLD_HEIGHT
  const half = Math.max(width, height * 1.9) / 2
  const radius = (half * half + depth * depth) / (2 * depth)
  const arcAt = (x: number) => {
    const reach = Math.min(Math.abs(x), half, radius * 0.999)
    return radius - Math.sqrt(radius * radius - reach * reach)
  }

  const unique = Math.max(0, Math.floor((count - 1) / 2))
  const range = Math.min(width >= 1200 ? 2 : width >= 768 ? 2 : 1, unique)

  // The arc (centre item plus the drop of the outermost items in view) is centred vertically in the stage.
  const inView = Math.min(range, Math.floor((width / 2 + itemWidth / 2) / spacing))
  const drop = arcAt(inView * spacing)
  const top = Math.max(4, (height - cardHeight - drop) / 2)
  const lift = cardHeight / 2 - height / 2 + top
  // Fade the edges a little outside the stage, so neighbours still peek in on narrow screens.
  const fadeWidth = width + itemWidth

  return {
    itemWidth,
    imageHeight,
    titleSize,
    labelSize,
    range,
    slotWidth: spacing,
    cardHeight,
    pose: (offset) => {
      const x = offset * spacing
      const reach = Math.min(Math.abs(x), half, radius * 0.999)
      const arc = arcAt(x)
      const angle = Math.sign(x) * Math.asin(reach / radius)
      const u = (fadeWidth / 2 + x) / fadeWidth
      const edge = smoother(u / FADE_EDGES) * smoother((1 - u) / FADE_EDGES)
      const distance = Math.abs(offset)
      return {
        x,
        y: arc + lift,
        rotate: (angle * 180) / Math.PI,
        scale: 1,
        opacity: edge,
        focus: Math.max(0, 1 - distance * 0.6),
        side: Math.max(-1, Math.min(1, offset)),
      }
    },
  }
}
