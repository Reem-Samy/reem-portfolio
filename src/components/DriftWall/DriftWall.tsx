/*
 * Drift Wall: an endless, perspective-tilted wall of image tiles drifting in
 * alternating directions, lifting the tile under the pointer.
 *
 * Adapted from the React Bits "Drift Wall" component by David Haz
 * (https://reactbits.dev/components/drift-wall), MIT + Commons Clause license —
 * see THIRD_PARTY_NOTICES.md. The perspective plane, per-column drift,
 * hover lift, and pointer parallax follow the original. Changes for this
 * portfolio:
 * - columns are curated by the caller (explicit lists) instead of dealt
 *   round-robin, so the wall can be arranged like a gallery;
 * - every tile has the same size; images fill it (cover) around a focal point;
 * - motion starts only when `active`, and pauses off-screen or in hidden tabs;
 * - tiles are presentational (not focusable), duplicates are hidden from
 *   assistive technology, and styles are a CSS Module;
 * - an iris opening (`ref.setOpening(progress)`): a circular hole opens at
 *   the centre and grows until it uncovers the four corners, showing what is
 *   behind the wall. The wall around it gives way physically — the whole
 *   plane eases towards the viewer, and the tiles near the rim are pushed
 *   outward, lifted and turned away from the centre, fading off with
 *   distance — while a faint orange and grey light runs along the moving
 *   edge and dims as it widens. The drift keeps running throughout.
 */
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from 'react'
import styles from './DriftWall.module.css'

export interface DriftWallItem {
  image: string
  /** Intrinsic image size (sets the img's aspect ratio hint). */
  width: number
  height: number
  /** Accessible description of the image. */
  title: string
  /** Focal point kept in view when the image is cropped to the tile (CSS object-position). */
  focus?: string
}

export interface DriftWallProps {
  /** The wall's columns, each a list of items from top to bottom (repeated endlessly). */
  columns: readonly (readonly DriftWallItem[])[]
  /** Motion starts when true (for example once the preloader lifts). */
  active?: boolean
  tileWidth?: number
  /** Every tile shares this height, so the wall reads as an even grid. */
  tileHeight?: number
  gap?: number
  radius?: number
  tilt?: number
  turn?: number
  roll?: number
  perspective?: number
  depth?: number
  /** Drift speed in px/s. */
  speed?: number
  direction?: 'up' | 'down'
  /** 0–1 speed difference between columns. */
  variance?: number
  /** 0–1 tilt toward the pointer. */
  parallax?: number
  /** Hover lift distance in px. */
  lift?: number
  /** 0–1 edge fade. */
  fade?: number
  /** Opacity of tiles at rest (1 = fully visible). */
  dim?: number
  /** Opacity of the colour overlay on tiles at rest. */
  overlayOpacity?: number
  overlayColor?: string
  label?: string
  /** Background behind the tiles (the iris opens through it too). */
  background?: string
  className?: string
  style?: CSSProperties
  ref?: Ref<DriftWallHandle>
}

/** Imperative control, for scroll-driven transitions. */
export interface DriftWallHandle {
  /** Iris opening, 0 (closed, the full wall) to 1 (open past the corners). */
  setOpening: (progress: number) => void
}

interface Column {
  items: readonly DriftWallItem[]
  /** Height of one full run of the column's tiles (the loop length). */
  copyHeight: number
  copies: number
}

/** Golden-ratio spread so neighbouring columns drift at different speeds (React Bits). */
const columnFactor = (index: number, variance: number) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1
  return 1 + variance * pseudo
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Iris tuning: how far the opening overshoots the corners (past its soft edge), and how the rim gives way. */
const IRIS_OVERSHOOT = 1.06
/** Extra plane zoom when fully open (the wall moves outward, towards the viewer). */
const IRIS_ZOOM = 0.22
const RIM_PUSH = 0.12
const RIM_PUSH_MIN = 28
const RIM_LIFT = 70
const RIM_TURN = 20
const PLANE_SCALE = 1.18

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

interface RimTile {
  element: HTMLElement
  col: number
  /** Position down its column's track. */
  row: number
  /** Whether the iris has moved it (so it is reset only once). */
  moved: boolean
}

/** Moves a tile for the iris rim, or puts it back (`null`). */
const placeRimTile = (tile: RimTile, transform: string | null) => {
  if (transform === null) {
    if (!tile.moved) return
    tile.element.style.transform = ''
    tile.moved = false
    return
  }
  tile.element.style.transform = transform
  tile.moved = true
}

export function DriftWall({
  columns,
  active = true,
  tileWidth = 200,
  tileHeight = 132,
  gap = 18,
  radius = 14,
  tilt = 16,
  turn = -14,
  roll = 0,
  perspective = 1200,
  depth = 120,
  speed = 42,
  direction = 'up',
  variance = 0.45,
  parallax = 0.6,
  lift = 64,
  fade = 0.6,
  dim = 0.55,
  overlayOpacity = 0.42,
  overlayColor = '#060010',
  label = 'Project showcase',
  background = 'transparent',
  className,
  style,
  ref,
}: DriftWallProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const planeRef = useRef<HTMLDivElement>(null)
  const trackRefs = useRef<(HTMLDivElement | null)[]>([])
  /** Every tile with its place in the wall, for the iris rim. */
  const tilesRef = useRef<RimTile[]>([])
  const openingRef = useRef(0)
  const offsetsRef = useRef<number[]>([])
  const velocitiesRef = useRef<number[]>([])
  const hoveredColRef = useRef(-1)
  const pointerRef = useRef({ x: 0, y: 0 })
  const pointerDampedRef = useRef({ x: 0, y: 0 })
  const activeIdRef = useRef<string | null>(null)

  const [containerHeight, setContainerHeight] = useState(800)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [reduced, setReduced] = useState(prefersReducedMotion)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(([entry]) => setContainerHeight(entry.contentRect.height || 800))
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  /** Loop length per column: every tile is the same height. */
  const columnData = useMemo<Column[]>(() => {
    const unit = tileHeight + gap
    return columns.map((items) => {
      const copyHeight = Math.max(unit, items.length * unit)
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1)
      return { items, copyHeight, copies }
    })
  }, [columns, tileHeight, gap, containerHeight])

  const baseVelocities = useMemo(() => {
    const directionSign = direction === 'up' ? 1 : -1
    return columnData.map(
      (_, c) => speed * columnFactor(c, variance) * directionSign * (c % 2 === 0 ? 1 : -1),
    )
  }, [columnData, speed, direction, variance])

  useEffect(() => {
    offsetsRef.current = columnData.map((column, c) => column.copyHeight * ((c * 0.37) % 1))
    velocitiesRef.current = columnData.map(() => 0)
  }, [columnData])

  useLayoutEffect(() => {
    tilesRef.current = Array.from(
      containerRef.current?.querySelectorAll<HTMLElement>('[data-tile-id]') ?? [],
      (element) => ({
        element,
        col: Number(element.dataset.col),
        row: Number(element.dataset.row),
        moved: false,
      }),
    )
  }, [columnData])

  const applyPlaneTransform = useCallback(
    (px: number, py: number) => {
      const plane = planeRef.current
      if (!plane) return
      const scale = PLANE_SCALE + IRIS_ZOOM * openingRef.current
      plane.style.transform =
        `translate(-50%, -50%) scale(${scale.toFixed(4)}) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) translateZ(${-depth}px)`
    },
    [tilt, turn, roll, depth],
  )

  const placeTracks = useCallback(() => {
    trackRefs.current.forEach((track, c) => {
      if (track) track.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`
    })
  }, [])

  /**
   * The iris: the hole and its edge light (CSS variables on the wall), and the
   * rim tiles giving way. Tile positions are worked out on the flat plane
   * (centred on the screen centre) from each column's drift offset, so nothing
   * is measured from the DOM per frame.
   */
  const applyIris = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    const open = openingRef.current
    const width = container.clientWidth
    const height = container.clientHeight
    const radius = open * Math.hypot(width / 2, height / 2) * IRIS_OVERSHOOT
    container.toggleAttribute('data-iris', open > 0)
    container.style.setProperty('--dw-iris', `${radius.toFixed(1)}px`)
    // The edge light comes up as the hole appears and fades as it widens.
    container.style.setProperty('--dw-iris-glow', (clamp01(open / 0.06) * (1 - open) ** 1.6).toFixed(3))
    container.style.setProperty('--dw-iris-turn', `${(open * 140).toFixed(1)}deg`)

    const unit = tileHeight + gap
    const columnWidth = tileWidth + gap
    const planeWidth = columnData.length * columnWidth
    const planeHeight = Math.max(0, ...columnData.map((column) => column.copies * column.copyHeight))
    const scale = PLANE_SCALE + IRIS_ZOOM * open
    const rim = radius / scale
    const band = Math.max(unit * 2.2, 220)
    // Nothing moves while closed; the give ramps in over the first moments of the opening.
    const envelope = clamp01(open / 0.08)

    for (const tile of tilesRef.current) {
      const x = tile.col * columnWidth + columnWidth / 2 - planeWidth / 2
      const y = tile.row * unit + unit / 2 - (offsetsRef.current[tile.col] ?? 0) - planeHeight / 2
      const distance = Math.hypot(x, y) || 1
      const near = distance <= rim ? 1 : (1 - clamp01((distance - rim) / band)) ** 2
      const give = near * envelope
      if (give < 0.002) {
        placeRimTile(tile, null)
        continue
      }
      const ux = x / distance
      const uy = y / distance
      const push = give * (RIM_PUSH_MIN + rim * RIM_PUSH)
      // Turned about the axis along the rim, so each tile faces away from the centre.
      placeRimTile(
        tile,
        `translate3d(${(ux * push).toFixed(1)}px, ${(uy * push).toFixed(1)}px, ${(give * RIM_LIFT).toFixed(1)}px) ` +
          `rotate3d(${(-uy).toFixed(3)}, ${ux.toFixed(3)}, 0, ${(give * RIM_TURN).toFixed(2)}deg)`,
      )
    }
  }, [columnData, tileWidth, tileHeight, gap])

  useImperativeHandle(
    ref,
    () => ({
      setOpening: (progress: number) => {
        openingRef.current = clamp01(progress)
        applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y)
        applyIris()
      },
    }),
    [applyPlaneTransform, applyIris],
  )

  // Keep the iris in step with size changes (its radius reaches the corners).
  useLayoutEffect(() => {
    if (openingRef.current > 0) applyIris()
  }, [applyIris, containerHeight])

  // Animation loop: runs only while active, on screen, and the tab is visible.
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    applyPlaneTransform(0, 0)
    placeTracks()
    if (!active || reduced) return

    let raf = 0
    let last: number | null = null
    let onScreen = true

    const animate = (now: number) => {
      raf = 0
      const dt = last === null ? 0 : Math.min(0.05, Math.max(0, now - last) / 1000)
      last = now

      const maxTilt = parallax * 8
      const damp = 1 - Math.exp(-dt / 0.12)
      const damped = pointerDampedRef.current
      damped.x += (pointerRef.current.x * maxTilt - damped.x) * damp
      damped.y += (-pointerRef.current.y * maxTilt - damped.y) * damp
      applyPlaneTransform(damped.x, damped.y)

      columnData.forEach((column, c) => {
        const target = hoveredColRef.current === c ? 0 : baseVelocities[c]
        const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28))
        velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease
        const next = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt
        offsetsRef.current[c] = ((next % column.copyHeight) + column.copyHeight) % column.copyHeight
      })
      placeTracks()
      // Tiles drift through the rim while the iris is open, so it follows them.
      if (openingRef.current > 0) applyIris()

      if (onScreen && !document.hidden) raf = requestAnimationFrame(animate)
    }

    const resume = () => {
      if (raf || !onScreen || document.hidden) return
      last = null
      raf = requestAnimationFrame(animate)
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) resume()
    })
    observer.observe(container)
    document.addEventListener('visibilitychange', resume)
    resume()

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      document.removeEventListener('visibilitychange', resume)
    }
  }, [active, reduced, parallax, columnData, baseVelocities, applyPlaneTransform, placeTracks, applyIris])

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'touch') return
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      if (!reduced) {
        pointerRef.current = {
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
        }
      }
      const tile = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-tile-id]')
      const id = tile?.dataset.tileId ?? null
      if (!tile || id === activeIdRef.current) return
      activeIdRef.current = id
      hoveredColRef.current = Number(tile.dataset.col)
      setActiveId(id)
    },
    [reduced],
  )

  const handlePointerLeave = useCallback(() => {
    pointerRef.current = { x: 0, y: 0 }
    activeIdRef.current = null
    hoveredColRef.current = -1
    setActiveId(null)
  }, [])

  const cssVars = {
    '--dw-tile-w': `${tileWidth}px`,
    '--dw-tile-h': `${tileHeight}px`,
    '--dw-gap': `${gap}px`,
    '--dw-radius': `${radius}px`,
    '--dw-perspective': `${perspective}px`,
    '--dw-lift': `${lift}px`,
    '--dw-dim': dim,
    '--dw-overlay': overlayColor,
    '--dw-overlay-opacity': overlayOpacity,
    '--dw-edge': `${Math.max(0, (1 - fade) * 100)}%`,
    '--dw-background': background,
    ...style,
  } as CSSProperties

  return (
    <div
      ref={containerRef}
      className={[styles.wall, className].filter(Boolean).join(' ')}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="group"
      aria-label={label}
    >
      <div className={styles.layer}>
        <div className={styles.surface}>
          <div ref={planeRef} className={styles.plane}>
            {columnData.map((column, c) => (
              <div className={styles.column} key={c}>
                <div
                  className={styles.track}
                  ref={(element) => {
                    trackRefs.current[c] = element
                  }}
                >
                  {Array.from({ length: column.copies }, (_, copy) =>
                    column.items.map((item, index) => {
                      const id = `${c}-${copy}-${index}`
                      // Only the first column's first run is announced; repeats are decorative.
                      const announced = c === 0 && copy === 0
                      return (
                        <div
                          key={id}
                          className={`${styles.tile}${activeId === id ? ` ${styles.isActive}` : ''}`}
                          data-tile-id={id}
                          data-col={c}
                          data-row={copy * column.items.length + index}
                          aria-hidden={announced ? undefined : true}
                        >
                          <span className={styles.inner}>
                            <img
                              src={item.image}
                              alt={announced ? item.title : ''}
                              width={item.width}
                              height={item.height}
                              style={item.focus ? { objectPosition: item.focus } : undefined}
                              decoding="async"
                              draggable={false}
                            />
                            <span className={styles.overlay} aria-hidden="true" />
                          </span>
                        </div>
                      )
                    }),
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Faint orange and grey light along the iris edge. */}
      <span className={styles.irisEdge} aria-hidden="true" />
    </div>
  )
}
