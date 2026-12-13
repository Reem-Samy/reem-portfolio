import { BrandAsterisk } from '../../../../components/BrandAsterisk/BrandAsterisk'
import { BrandLogo } from '../../../../components/BrandLogo/BrandLogo'
import type { SectionHeading } from '../../../../data/showcase/types'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './IdentitySystem.module.css'

interface IdentitySystemProps {
  id: string
  heading: SectionHeading
}

const COLORS = [
  { name: 'Ink', hex: '#0E1015', token: '--color-ink-950' },
  { name: 'Graphite', hex: '#1D2027', token: '--color-ink-900' },
  { name: 'Orange', hex: '#FF641C', token: '--color-orange-500' },
  { name: 'Ember', hex: '#A93900', token: '--color-orange-800' },
  { name: 'Lime', hex: '#D7FF3F', token: '--color-lime-300' },
  { name: 'Paper', hex: '#FDFDFD', token: '--color-paper' },
]

export function IdentitySystem({ id, heading }: IdentitySystemProps) {
  return (
    <ShowcaseSection id={id} heading={heading}>
      <div className={styles.board}>
        <div className={styles.logoTile} data-reveal="fade">
          <BrandLogo className={styles.logo} />
          <span className={styles.tileLabel}>Wordmark</span>
        </div>
        <div className={styles.asteriskTile} data-reveal="fade">
          <BrandAsterisk className={styles.asterisk} />
          <span className={styles.tileLabel}>Asterisk</span>
        </div>
        <ul className={styles.colors} data-reveal="fade">
          {COLORS.map((color) => (
            <li key={color.token} className={styles.color} style={{ background: `var(${color.token})` }}>
              <span className={styles.colorName}>{color.name}</span>
              <span className={styles.colorHex}>{color.hex}</span>
            </li>
          ))}
        </ul>
        <div className={styles.typeTile} data-reveal="fade">
          <span className={styles.tileLabel}>Display · Space Grotesk</span>
          <p className={styles.display} aria-hidden="true">
            Aa
          </p>
          <p className={styles.displayLine}>Reem Samy</p>
        </div>
        <div className={styles.typeTile} data-reveal="fade">
          <span className={styles.tileLabel}>Body · Montserrat</span>
          <p className={styles.bodySample} aria-hidden="true">
            Aa
          </p>
          <p className={styles.bodyLine}>
            ABCDEFGHIJKLMNOPQRSTUVWXYZ
            <br />
            abcdefghijklmnopqrstuvwxyz 0123456789
          </p>
        </div>
      </div>
    </ShowcaseSection>
  )
}
