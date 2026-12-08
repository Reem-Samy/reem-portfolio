import { gsap } from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { BrandAsterisk } from '../../../components/BrandAsterisk/BrandAsterisk'
import styles from './SentCurtain.module.css'

interface SentCurtainProps {
  mode: 'cover' | 'reveal'
  onDone?: () => void
}

export function SentCurtain({ mode, onDone }: SentCurtainProps) {
  const curtainRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const curtain = curtainRef.current
    if (!curtain) return
    const star = curtain.querySelector('[data-curtain-star]')
    const timeline = gsap.timeline({ onComplete: () => onDone?.() })
    if (mode === 'cover') {
      timeline
        .fromTo(curtain, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'expo.inOut' })
        .fromTo(star, { scale: 0, rotation: -140 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.8)' }, 0.3)
    } else {
      timeline
        .to(star, { scale: 0, rotation: 200, duration: 0.6, ease: 'back.in(1.7)' }, 0.15)
        .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: 'expo.inOut' }, 0.4)
        .set(curtain, { display: 'none' })
    }
    return () => {
      timeline.kill()
    }
  }, [mode, onDone])

  return createPortal(
    <div ref={curtainRef} className={styles.curtain} data-mode={mode} aria-hidden="true">
      <span className={styles.star} data-curtain-star>
        <BrandAsterisk />
      </span>
    </div>,
    document.body,
  )
}
