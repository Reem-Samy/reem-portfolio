import { useEffect, useMemo, useState, type Ref } from 'react'
import { DriftWall, type DriftWallHandle, type DriftWallProps } from '../../../components/DriftWall/DriftWall'
import styles from './HomeShowcase.module.css'
import { showcaseColumns } from './projects'

interface HomeShowcaseProps {
  /** True once the preloader starts revealing the page: the wall starts drifting. */
  revealed: boolean
  /** True while the wall is fully opened away (its drift pauses). */
  parked?: boolean
  /** Control of the wall's iris opening (driven by the scroll in `Home`). */
  wallRef?: Ref<DriftWallHandle>
}

/** Every tile shares this proportion (16:10), so the wall reads as an even gallery grid. */
const TILE_ASPECT = 1.6

interface WallLayout extends Pick<
  DriftWallProps,
  'tileWidth' | 'tileHeight' | 'gap' | 'radius' | 'lift' | 'parallax'
> {
  columnCount: 3 | 5 | 7
}

/**
 * Wall density per viewport (proposed — the wall is not in the Figma file):
 * enough columns to cover the screen edge to edge at every size.
 */
const wallLayoutFor = (width: number): WallLayout => {
  const sized = (columnCount: WallLayout['columnCount'], cover: number, gap: number) => {
    const tileWidth = Math.round((width * cover) / columnCount - gap)
    return { columnCount, tileWidth, tileHeight: Math.round(tileWidth / TILE_ASPECT), gap }
  }
  if (width >= 1200) return { ...sized(7, 1.1, 20), radius: 14, lift: 64, parallax: 0.6 }
  if (width >= 768) return { ...sized(5, 1.15, 16), radius: 12, lift: 48, parallax: 0.5 }
  return { ...sized(3, 1.25, 12), radius: 10, lift: 32, parallax: 0 }
}

const useWallLayout = () => {
  const [layout, setLayout] = useState(() => wallLayoutFor(window.innerWidth))
  useEffect(() => {
    let frame = 0
    const onResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setLayout(wallLayoutFor(window.innerWidth)))
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [])
  return layout
}

/**
 * Home showcase: a full-screen React Bits Drift Wall of Reem's projects, the
 * first thing seen after the preloader. It starts drifting as the preloader
 * lifts. Scrolling opens a circular iris through it to reveal the profile card
 * intro behind it (see `Home`).
 */
export function HomeShowcase({ revealed, parked = false, wallRef }: HomeShowcaseProps) {
  const { columnCount, ...layout } = useWallLayout()
  const columns = useMemo(() => showcaseColumns(columnCount), [columnCount])

  return (
    <section className={styles.showcase} aria-label="Selected projects" data-home="showcase">
      <div className={styles.wall} data-showcase="wall">
        <DriftWall
          columns={columns}
          ref={wallRef}
          active={revealed && !parked}
          background="var(--color-bg)"
          {...layout}
          speed={36}
          fade={0.45}
          dim={0.92}
          overlayOpacity={0.12}
          overlayColor="var(--color-bg)"
          label="Selected projects by Reem"
        />
      </div>
    </section>
  )
}
