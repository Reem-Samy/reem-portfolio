import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import styles from './SectionHead.module.css'

interface SectionHeadProps {
  id: string
  title: string
  subtitle: string
}

export function SectionHead({ id, title, subtitle }: SectionHeadProps) {
  return (
    <header className={styles.head}>
      <span className={styles.star} data-spin aria-hidden="true">
        <BrandAsterisk />
      </span>
      <h2 id={id} className={styles.title}>
        <span className={styles.mask}>
          <span className={styles.line} data-reveal="line">
            {title}
          </span>
        </span>
      </h2>
      <p className={styles.subtitle} data-reveal="fade">
        {subtitle}
      </p>
    </header>
  )
}
