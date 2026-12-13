import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CaseChapter } from '../../../data/caseStudies/types'
import { scrollToPosition } from '../../../hooks/useSmoothScroll'
import { padIndex } from '../../ProjectDetails/projectFormat'
import styles from './CaseNav.module.css'

gsap.registerPlugin(ScrollTrigger)

interface CaseNavProps {
  chapters: CaseChapter[]
  title: string
}

const RING = 2 * Math.PI * 15

export function CaseNav({ chapters, title }: CaseNavProps) {
  const [active, setActive] = useState(-1)
  const [visible, setVisible] = useState(false)
  const [open, setOpen] = useState(false)
  const barRef = useRef<HTMLSpanElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useLayoutEffect(() => {
    const triggers: ScrollTrigger[] = []
    const first = document.getElementById(chapters[0]?.id ?? '')
    const finale = document.getElementById('case-finale')
    if (!first) return
    triggers.push(
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`
          if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING * (1 - self.progress))
        },
      }),
      ScrollTrigger.create({
        trigger: first,
        start: 'top 70%',
        endTrigger: finale ?? first,
        end: finale ? 'top 70%' : 'bottom top',
        onToggle: (self) => {
          setVisible(self.isActive)
          if (!self.isActive) setOpen(false)
        },
      }),
    )
    chapters.forEach((chapter, index) => {
      const element = document.getElementById(chapter.id)
      if (!element) return
      triggers.push(
        ScrollTrigger.create({
          trigger: element,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive) setActive(index)
          },
        }),
      )
    })
    return () => triggers.forEach((trigger) => trigger.kill())
  }, [chapters])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const jump = (id: string) => {
    const element = document.getElementById(id)
    if (!element) return
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--site-header-h')) || 0
    scrollToPosition(element.getBoundingClientRect().top + window.scrollY - header)
    setOpen(false)
  }

  const current = chapters[Math.max(0, active)]

  return (
    <>
      <span className={styles.progress} aria-hidden="true">
        <span ref={barRef} className={styles.bar} />
      </span>
      <div ref={rootRef} className={styles.dock} data-visible={visible || open} data-open={open}>
        <nav id={menuId} className={styles.menu} aria-label={`${title} case study chapters`} hidden={!open}>
          <ol className={styles.list}>
            {chapters.map((chapter, index) => (
              <li key={chapter.id}>
                <button
                  type="button"
                  className={styles.item}
                  aria-current={index === active ? 'true' : undefined}
                  onClick={() => jump(chapter.id)}
                >
                  <span className={styles.itemIndex}>{padIndex(index + 1)}</span>
                  {chapter.nav}
                </button>
              </li>
            ))}
            <li>
              <button type="button" className={styles.item} onClick={() => jump('case-finale')}>
                <span className={styles.itemIndex}>→</span>
                Next case study
              </button>
            </li>
          </ol>
        </nav>
        <button
          type="button"
          className={styles.pill}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((value) => !value)}
          tabIndex={visible || open ? 0 : -1}
        >
          <span className={styles.dial}>
          <svg className={styles.ring} viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15" className={styles.ringTrack} />
            <circle
              ref={ringRef}
              cx="18"
              cy="18"
              r="15"
              className={styles.ringFill}
              strokeDasharray={RING}
              strokeDashoffset={RING}
            />
          </svg>
          <span className={styles.pillIndex}>{padIndex(Math.max(0, active) + 1)}</span>
          </span>
          <span className={styles.pillLabel}>
            <span className="visually-hidden">Chapter: </span>
            {current?.nav}
          </span>
          <span className={styles.pillIcon} aria-hidden="true" />
        </button>
      </div>
    </>
  )
}
