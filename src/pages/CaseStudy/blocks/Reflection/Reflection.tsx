import { padIndex } from '../../../ProjectDetails/projectFormat'
import { LitText } from '../LitText/LitText'
import styles from './Reflection.module.css'

interface ReflectionProps {
  text: string
  next: string[]
}

export function Reflection({ text, next }: ReflectionProps) {
  return (
    <div className={`container ${styles.grid}`}>
      <LitText text={text} className={styles.text} as="blockquote" />
      <div className={styles.next}>
        <p className={styles.label} data-reveal="fade">
          Where it could go next
        </p>
        <ol className={styles.list}>
          {next.map((item, index) => (
            <li key={item} className={styles.item} data-reveal="fade">
              <span className={styles.index}>{padIndex(index + 1)}</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
