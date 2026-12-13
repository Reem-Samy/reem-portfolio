import type { CSSProperties, RefObject } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../../config/navigation'
import { exploreLabel, type ShowroomStation } from '../../../data/gallery/showroom'
import styles from './StationInfo.module.css'

interface StationInfoProps {
  station: ShowroomStation
  index: number
  total: number
  ready: boolean
  hidden: boolean
  reduced: boolean
  exploreRef: RefObject<HTMLButtonElement | null>
  onExplore: () => void
}

const pad = (value: number) => String(value).padStart(2, '0')

export function StationInfo({ station, index, total, ready, hidden, reduced, exploreRef, onExplore }: StationInfoProps) {
  const words = station.title.split(' ').map((word, wordIndex, all) => ({
    word,
    start: all.slice(0, wordIndex).reduce((sum, item) => sum + item.length, 0),
  }))
  const action = exploreLabel(station)

  return (
    <div className={styles.caption} data-ready={ready} data-hidden={hidden} data-reduced={reduced} aria-live="polite">
      <p className={styles.number}>
        <span className={styles.digits} aria-hidden="true">
          <span key={station.slug} className={styles.digit}>
            {pad(index + 1)}
          </span>
        </span>
        <span className={styles.srOnly}>Project {index + 1} of {total}</span>
        <span className={styles.of} aria-hidden="true">
          / {pad(total)}
        </span>
        <span key={`${station.slug}-device`} className={styles.device}>
          {station.deviceName}
        </span>
      </p>

      <h2 key={station.slug} className={styles.title} aria-label={station.title}>
        {words.map(({ word, start }, wordIndex) => (
          <span key={`${word}-${wordIndex}`} className={styles.word} aria-hidden="true">
            {Array.from(word).map((character, characterIndex) => (
              <span key={`${character}-${characterIndex}`} className={styles.letter} style={{ '--i': start + characterIndex + 1 } as CSSProperties}>
                {character}
              </span>
            ))}
          </span>
        ))}
      </h2>

      <p key={`${station.slug}-meta`} className={styles.meta}>
        <span className={styles.dot} aria-hidden="true" />
        {station.category}
      </p>
      <p key={`${station.slug}-text`} className={styles.description}>
        {station.description}
      </p>

      <div key={`${station.slug}-actions`} className={styles.actions}>
        <Link to={ROUTES.project(station.slug)} className={styles.primary} tabIndex={hidden ? -1 : undefined}>
          <span>View project details</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M8.5 7H17v8.5" />
          </svg>
        </Link>
        {action && (
          <button ref={exploreRef} type="button" className={styles.secondary} onClick={onExplore} tabIndex={hidden ? -1 : undefined}>
            <span>{action}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12h15M13 6l6 6-6 6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
