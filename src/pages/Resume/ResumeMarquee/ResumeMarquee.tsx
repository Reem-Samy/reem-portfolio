import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import styles from './ResumeMarquee.module.css'

gsap.registerPlugin(ScrollTrigger)

const SPEED = 70
const MAX_BOOST = 4

interface ResumeMarqueeProps {
  items: string[]
}

export function ResumeMarquee({ items }: ResumeMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let offset = 0
    let direction = 1
    let boost = 1
    let visible = false
    const setX = gsap.quickSetter(track, 'x', 'px') as (value: number) => void

    const tick = (_time: number, deltaMs: number) => {
      if (!visible || document.hidden) return
      const loop = track.scrollWidth / 2
      if (loop <= 0) return
      offset -= (SPEED * boost * direction * deltaMs) / 1000
      offset = ((offset % loop) - loop) % loop
      setX(offset)
      boost += (1 - boost) * Math.min(1, deltaMs / 400)
    }

    const scroll = ScrollTrigger.create({
      trigger: track,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        direction = self.direction
        boost = Math.max(boost, Math.min(MAX_BOOST, 1 + Math.abs(self.getVelocity()) / 900))
      },
    })
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    onScreen.observe(track)
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      onScreen.disconnect()
      scroll.kill()
    }
  }, [])

  const list = (copy: number) => (
    <ul className={styles.list} aria-hidden={copy > 0 || undefined}>
      {items.map((item) => (
        <li key={item} className={styles.item}>
          {item}
          <span className={styles.star} aria-hidden="true" />
        </li>
      ))}
    </ul>
  )

  return (
    <section className={styles.section} aria-label="Disciplines">
      <div className={styles.strip}>
        <div ref={trackRef} className={styles.track}>
          {list(0)}
          {list(1)}
        </div>
      </div>
    </section>
  )
}
