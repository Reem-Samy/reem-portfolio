import { ASTERISK_HUB as HUB, ASTERISK_SPOKES as SPOKES } from '../../../../components/BrandAsterisk/asteriskPaths'
import styles from './AsteriskDisc.module.css'

export type DiscVariant = 'orange' | 'ink' | 'paper'

export function AsteriskDisc({ variant }: { variant: DiscVariant }) {
  return (
    <svg className={styles.disc} data-variant={variant} viewBox="-50 -50 100 100" focusable="false">
      <circle className={styles.face} r="49.4" />
      <circle className={styles.ring} r="44" />
      <path className={styles.mark} d={SPOKES} />
      <path className={styles.mark} d={HUB} />
    </svg>
  )
}
