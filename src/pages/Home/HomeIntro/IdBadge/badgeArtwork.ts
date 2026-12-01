import cardArrowUrl from '../../../../assets/images/home/card-arrow.svg'
import badgeRenderUrl from '../../../../assets/images/home/id-badge.webp'
import portraitUrl from '../../../../assets/images/home/portrait.webp'

/**
 * Artwork for Reem's ID badge, composed from the Figma "Home S1" frame:
 * the glass-holder render (holder, gold ring, strap, and orbit ribbons),
 * Reem's original portrait on its gradient panel, and the badge text.
 *
 * All positions below are in pixels of the holder render (1114 × 1411), which
 * Figma shows at 921 × 1166 — so 1 Figma px = 1.20955 render px.
 */

/** Images the badge needs; the preloader waits for them. */
export const BADGE_ASSET_URLS = [badgeRenderUrl, portraitUrl, cardArrowUrl] as const

const RENDER = { width: 1114, height: 1411 } as const
/** Render pixels per Figma pixel. */
export const RENDER_PX_PER_FIGMA_PX = RENDER.width / 921

/** The glass holder's outer edge in the render. */
export const HOLDER = { x: 243, y: 328, width: 637, height: 972, radius: 44 } as const
/** The lanyard slot cut through the top of the holder. */
export const HOLDER_SLOT = { centerY: 370, width: 113, height: 30 } as const
/** Where the 3D strap meets the render's gold ring (the strap is cut off above this line). */
export const RING_TOP_Y = 236
/** Point the physics strap pulls on: just inside the ring. */
export const HANG_POINT = { x: 557, y: 290 } as const
/** The fabric strap in the render, used as the 3D strap's texture. */
const STRAP_CROP = { x: 504, y: 24, width: 106, height: 196 } as const
export const STRAP_WIDTH = 110

/** Text and portrait placement, converted from Figma (frame px → render px). */
const figma = (value: number) => value * RENDER_PX_PER_FIGMA_PX
const figmaX = (value: number) => figma(value - 403.197) // the render starts at x 403.197 in the frame
const CONTENT = {
  panel: { x: figmaX(678), y: figma(416), width: figma(371), height: figma(275), radius: figma(19) },
  portrait: {
    x: figmaX(678),
    y: figma(297),
    width: figma(371),
    height: figma(394),
    imageWidth: figma(371 * 1.0635),
  },
  name: { x: figmaX(706.197), y: figma(701), size: figma(64) },
  surname: { x: figmaX(706.197), y: figma(775), size: figma(32), boxHeight: figma(44) },
  roles: { x: figmaX(706.197), y: figma(829), size: figma(20), lineHeight: figma(20 * 1.6) },
  arrow: { x: figmaX(706.197), y: figma(906), width: figma(52), height: figma(55) },
} as const

/** Badge text. Kept here so the 3D card and its accessible text never drift apart. */
export const BADGE_TEXT = {
  name: 'REEM',
  surname: 'MOHAMED SAMY',
  roles: ['UI/UX DESIGNER', 'FRONTEND DEVELOPER'],
} as const

export interface BadgeArtwork {
  /** Front of the card: holder render (from the ring down) with portrait and text. */
  front: HTMLCanvasElement
  /** Back of the card: the empty glass holder. */
  back: HTMLCanvasElement
  /** A tile of the fabric strap. */
  strap: HTMLCanvasElement
  /** The complete badge including the strap, for the no-WebGL fallback. */
  still: HTMLCanvasElement
  /** Size of the front/back artwork in render pixels. */
  faceSize: { width: number; height: number }
}

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${url}`))
    image.src = url
  })

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('2D canvas is not available.')
  }
  return { canvas, context }
}

const roundedRectPath = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radii: number | number[],
) => {
  context.beginPath()
  context.roundRect(x, y, width, height, radii)
}

/** Draws text with its box top at `top`, matching CSS `line-height: normal` placement. */
const fillTextFromTop = (context: CanvasRenderingContext2D, text: string, x: number, top: number) => {
  const metrics = context.measureText(text)
  context.fillText(text, x, top + metrics.fontBoundingBoxAscent)
}

/** Portrait, gradient panel, name, roles, and arrow button, in render coordinates. */
const paintContent = (
  context: CanvasRenderingContext2D,
  portrait: HTMLImageElement,
  arrow: HTMLImageElement,
) => {
  const { panel, portrait: photo, name, surname, roles, arrow: button } = CONTENT

  // Gradient panel behind the portrait (Figma "Rectangle 1").
  const panelFill = context.createLinearGradient(0, panel.y, 0, panel.y + panel.height)
  panelFill.addColorStop(0, '#c07eff')
  panelFill.addColorStop(0.50343, '#9864f8')
  panelFill.addColorStop(1, '#db1fff')
  context.fillStyle = panelFill
  roundedRectPath(context, panel.x, panel.y, panel.width, panel.height, panel.radius)
  context.fill()

  // Portrait, unaltered, clipped to its frame (rounded at the bottom like the panel).
  context.save()
  roundedRectPath(context, photo.x, photo.y, photo.width, photo.height, [0, 0, panel.radius, panel.radius])
  context.clip()
  context.drawImage(portrait, photo.x, photo.y, photo.imageWidth, photo.height)
  context.restore()

  context.textBaseline = 'alphabetic'

  context.font = `700 ${name.size}px "Space Grotesk"`
  context.fillStyle = '#d387fe'
  fillTextFromTop(context, BADGE_TEXT.name, name.x, name.y)

  context.font = `700 ${surname.size}px "Space Grotesk"`
  const surnameFill = context.createLinearGradient(0, surname.y, 0, surname.y + surname.boxHeight)
  surnameFill.addColorStop(0, '#ccb5ff')
  surnameFill.addColorStop(1, '#e040ff')
  context.fillStyle = surnameFill
  fillTextFromTop(context, BADGE_TEXT.surname, surname.x, surname.y)

  context.font = `500 ${roles.size}px Montserrat`
  context.fillStyle = '#d387fe'
  BADGE_TEXT.roles.forEach((role, index) => {
    const metrics = context.measureText(role)
    const glyphHeight = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent
    const lineTop = roles.y + index * roles.lineHeight
    const baseline = lineTop + (roles.lineHeight - glyphHeight) / 2 + metrics.fontBoundingBoxAscent
    context.fillText(role, roles.x, baseline)
  })

  context.drawImage(arrow, button.x, button.y, button.width, button.height)
}

/** Softens the cut line where the 3D strap takes over from the render's strap. */
const featherTop = (context: CanvasRenderingContext2D, height: number) => {
  context.save()
  context.globalCompositeOperation = 'destination-out'
  const fade = context.createLinearGradient(0, 0, 0, height)
  fade.addColorStop(0, 'rgba(0, 0, 0, 1)')
  fade.addColorStop(1, 'rgba(0, 0, 0, 0)')
  context.fillStyle = fade
  context.fillRect(0, 0, context.canvas.width, height)
  context.restore()
}

/**
 * Loads the badge images and brand fonts, then paints the card artwork.
 * `scale` sets the texture resolution relative to the render (text is drawn
 * as vectors, so it stays sharp above the render's own resolution).
 */
export async function paintBadgeArtwork(scale = 1.5): Promise<BadgeArtwork> {
  const [render, portrait, arrow] = await Promise.all([
    loadImage(badgeRenderUrl),
    loadImage(portraitUrl),
    loadImage(cardArrowUrl),
    document.fonts.load(`700 ${CONTENT.name.size}px "Space Grotesk"`),
    document.fonts.load(`500 ${CONTENT.roles.size}px Montserrat`),
  ])

  const faceSize = { width: RENDER.width, height: RENDER.height - RING_TOP_Y }

  const paintFace = (withContent: boolean) => {
    const { canvas, context } = createCanvas(faceSize.width * scale, faceSize.height * scale)
    context.scale(scale, scale)
    context.translate(0, -RING_TOP_Y)
    context.drawImage(render, 0, 0, RENDER.width, RENDER.height)
    if (withContent) {
      paintContent(context, portrait, arrow)
    }
    context.setTransform(1, 0, 0, 1, 0, 0)
    featherTop(context, 10 * scale)
    return canvas
  }

  const strap = createCanvas(STRAP_CROP.width * 2, STRAP_CROP.height * 2)
  strap.context.drawImage(
    render,
    STRAP_CROP.x,
    STRAP_CROP.y,
    STRAP_CROP.width,
    STRAP_CROP.height,
    0,
    0,
    strap.canvas.width,
    strap.canvas.height,
  )

  const still = createCanvas(RENDER.width, RENDER.height)
  still.context.drawImage(render, 0, 0)
  paintContent(still.context, portrait, arrow)

  return {
    front: paintFace(true),
    back: paintFace(false),
    strap: strap.canvas,
    still: still.canvas,
    faceSize,
  }
}
