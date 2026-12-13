import { LitText } from '../LitText/LitText'
import styles from './Statement.module.css'

interface StatementProps {
  text: string
  accent: string[]
}

export function Statement({ text, accent }: StatementProps) {
  return (
    <div className="container">
      <div className={styles.wrap}>
        <span className={styles.mark} aria-hidden="true" data-reveal="fade" />
        <LitText text={text} accent={accent} className={styles.text} />
      </div>
    </div>
  )
}
