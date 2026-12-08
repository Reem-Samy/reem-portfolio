import { useCallback, useState } from 'react'
import { PREVIEW_DETAILS } from './sentDetails'
import { SentCurtain } from './SentCurtain/SentCurtain'
import { SentScene } from './SentScene/SentScene'
import styles from './ContactSentPreview.module.css'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export function ContactSentPreview() {
  const [run, setRun] = useState(0)
  const [covering, setCovering] = useState(false)
  const [details, setDetails] = useState(PREVIEW_DETAILS)

  const restart = useCallback(() => {
    setDetails({ ...PREVIEW_DETAILS, sentAt: new Date().toISOString() })
    setRun((current) => current + 1)
    setCovering(false)
  }, [])

  const replay = () => {
    if (covering) return
    if (window.matchMedia(REDUCED_MOTION).matches) restart()
    else setCovering(true)
  }

  return (
    <>
      <SentScene key={run} details={details} />
      {covering && <SentCurtain mode="cover" onDone={restart} />}
      <aside className={styles.chip} aria-label="Preview controls">
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.text}>
          Preview <span aria-hidden="true">·</span> sample data<span className={styles.extra}>, nothing was sent</span>
        </span>
        <button type="button" className={styles.replay} onClick={replay} disabled={covering}>
          Replay
        </button>
      </aside>
    </>
  )
}
