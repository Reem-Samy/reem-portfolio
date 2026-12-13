import type { CSSProperties } from 'react'
import type { FaqTopic } from '../../../data/faq'
import styles from './FaqList.module.css'

interface FaqListProps {
  topic: FaqTopic
  topicIndex: number
  shown: number[]
  open: ReadonlySet<string>
  onToggle: (id: string) => void
}

const pad = (value: number) => String(value).padStart(2, '0')

const questionId = (topicId: string, index: number) => `${topicId}-${index + 1}`

export function FaqList({ topic, topicIndex, shown, open, onToggle }: FaqListProps) {
  return (
    <section id={topic.id} className={styles.topic} data-topic={topicIndex} aria-labelledby={`${topic.id}-title`}>
      <header className={styles.head}>
        <span className={styles.index} aria-hidden="true">
          {pad(topicIndex + 1)}
        </span>
        <h2 id={`${topic.id}-title`} className={styles.title}>
          <span className={styles.mask}>
            <span data-faq-reveal="line">{topic.title}</span>
          </span>
        </h2>
        <span className={styles.count}>
          {pad(shown.length)} {shown.length === 1 ? 'question' : 'questions'}
        </span>
      </header>

      <ul className={styles.list}>
        {shown.map((index) => {
          const item = topic.items[index]
          const id = questionId(topic.id, index)
          const isOpen = open.has(id)
          return (
            <li key={item.question} className={styles.item} data-open={isOpen || undefined} data-faq-reveal="item">
              <h3 className={styles.question}>
                <button
                  type="button"
                  id={`${id}-button`}
                  className={styles.toggle}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-answer`}
                  onClick={() => onToggle(id)}
                >
                  <span className={styles.number} aria-hidden="true">
                    {pad(topicIndex + 1)}.{pad(index + 1)}
                  </span>
                  <span className={styles.text}>{item.question}</span>
                  <span className={styles.icon} aria-hidden="true" />
                </button>
              </h3>
              <div
                id={`${id}-answer`}
                role="region"
                aria-labelledby={`${id}-button`}
                className={styles.answer}
                inert={!isOpen}
              >
                <div className={styles.answerInner}>
                  {item.answer.map((paragraph, line) => (
                    <p key={paragraph} style={{ '--line': line } as CSSProperties}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
