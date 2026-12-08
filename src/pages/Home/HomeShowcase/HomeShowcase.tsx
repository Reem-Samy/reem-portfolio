import { useEffect, useMemo, useState, type Ref } from 'react'
import { DriftWall, type DriftWallHandle, type DriftWallProps } from '../../../components/DriftWall/DriftWall'
import styles from './HomeShowcase.module.css'
import { showcaseColumns } from './projects'

interface HomeShowcaseProps {
  revealed: boolean
  parked?: boolean
  wallRef?: Ref<DriftWallHandle>
}

const TILE_ASPECT = 1.6

interface WallLayout extends Pick<
  DriftWallProps,
  'tileWidth' | 'tileHeight' | 'gap' | 'radius' | 'lift' | 'parallax'
> {
  columnCount: 3 | 5 | 7
}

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
