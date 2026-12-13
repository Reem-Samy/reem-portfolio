import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { Annotation, SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { BrowserFrame, DisplayFrame } from '../DeviceFrames/DeviceFrames'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './AnnotatedShot.module.css'

gsap.registerPlugin(ScrollTrigger)

interface AnnotatedShotProps {
  id: string
  heading: SectionHeading
  image: ShowcaseImage
  notes: Annotation[]
  address: string
  frame?: 'browser' | 'display'
}

export function AnnotatedShot({ id, heading, image, notes, address, frame = 'browser' }: AnnotatedShotProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const shot = root.querySelector('[data-annotated="shot"]')
      const pins = root.querySelectorAll('[data-annotated="pin"]')
      if (shot) {
        gsap.fromTo(
          shot,
          { rotateX: 14, scale: 0.92, transformPerspective: 1600 },
          { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'top 30%', scrub: 0.6 } },
        )
      }
      gsap.fromTo(
        pins,
        { scale: 0, autoAlpha: 0 },
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.5,
          stagger: 0.12,
          ease: 'back.out(2.2)',
          scrollTrigger: { trigger: root, start: 'top 45%', toggleActions: 'play none none none' },
        },
      )
    })
    return () => mm.revert()
  }, [notes.length])

  const content = (
    <>
      <ShowcaseImg image={image} sizes="(max-width: 1023px) 92vw, 64vw" />
      {notes.map((note, index) => (
        <button
          key={note.title}
          type="button"
          className={styles.pin}
          data-annotated="pin"
          data-active={active === index || undefined}
          style={{ '--x': `${note.x}%`, '--y': `${note.y}%` } as CSSProperties}
          onPointerEnter={() => setActive(index)}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(index)}
          onBlur={() => setActive(null)}
          aria-label={`${note.title}: ${note.detail}`}
        >
          {index + 1}
        </button>
      ))}
    </>
  )

  return (
    <ShowcaseSection id={id} heading={heading}>
      <div ref={rootRef} className={styles.layout}>
        <div className={styles.shot} data-annotated="shot">
          {frame === 'display' ? (
            <DisplayFrame>{content}</DisplayFrame>
          ) : (
            <BrowserFrame address={address}>{content}</BrowserFrame>
          )}
        </div>
        <ol className={styles.notes}>
          {notes.map((note, index) => (
            <li
              key={note.title}
              className={styles.note}
              data-active={active === index || undefined}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
              data-reveal="fade"
            >
              <span className={styles.noteIndex}>{index + 1}</span>
              <span>
                <span className={styles.noteTitle}>{note.title}</span>
                <span className={styles.noteDetail}>{note.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </ShowcaseSection>
  )
}
