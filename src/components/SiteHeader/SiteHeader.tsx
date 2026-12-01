import { SiteNav } from '../SiteNav/SiteNav'
import styles from './SiteHeader.module.css'

interface SiteHeaderProps {
  /** Hidden headers slide up out of view and can't be focused. */
  visible: boolean
}

/**
 * The site's single fixed header: the main navigation pinned to the top of
 * the viewport, above page content. Its height is exposed as
 * `--site-header-h` so sections can keep their content clear of it.
 */
export function SiteHeader({ visible }: SiteHeaderProps) {
  return (
    <div className={styles.header} data-visible={visible || undefined} inert={!visible || undefined}>
      <SiteNav />
    </div>
  )
}
