import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { RESUME } from '../../data/resume'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { scrollToPosition } from '../../hooks/useSmoothScroll'
import { fetchContactDetails } from '../../services/profile'
import { PrivacyClosing } from './PrivacyClosing/PrivacyClosing'
import { PrivacyContents } from './PrivacyContents/PrivacyContents'
import { PrivacyHero } from './PrivacyHero/PrivacyHero'
import { PrivacyModeSwitch, type ReadingMode } from './PrivacyModeSwitch/PrivacyModeSwitch'
import { PrivacySection } from './PrivacySection/PrivacySection'
import { POLICY_SECTIONS, type PolicyContext } from './privacyPolicy'
import styles from './Privacy.module.css'

gsap.registerPlugin(ScrollTrigger)

const WORDS_PER_MINUTE = 200

const number = (index: number) => String(index + 1).padStart(2, '0')

const sectionOffset = (target: HTMLElement) =>
  target.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0)

export function PrivacyPage() {
  const pageRef = useRef<HTMLElement>(null)
  const articleRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<string | null>(null)
  const [mode, setMode] = useState<ReadingMode>('full')
  const [activeId, setActiveId] = useState(POLICY_SECTIONS[0].id)
  const [readMinutes, setReadMinutes] = useState<number | null>(null)
  const details = useAsyncData(fetchContactDetails, 'privacy-contact-details')

  const context: PolicyContext = {
    email: details.data?.email ?? RESUME.contact.email ?? '',
    location: details.data?.location ?? RESUME.contact.location ?? '',
  }

  useScrollReveal(pageRef, `${details.status}|${mode}`)

  const measureReading = useCallback((node: HTMLDivElement | null) => {
    articleRef.current = node
    if (!node) return
    const words = (node.textContent ?? '').trim().split(/\s+/).length
    setReadMinutes(Math.max(1, Math.round(words / WORDS_PER_MINUTE)))
  }, [])

  useEffect(() => {
    const article = articleRef.current
    if (!article) return
    const page = pageRef.current
    const triggers = POLICY_SECTIONS.map((section) =>
      ScrollTrigger.create({
        trigger: `#${section.id}`,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) setActiveId(section.id)
        },
      }),
    )
    const progress = ScrollTrigger.create({
      trigger: article,
      start: 'top 45%',
      end: 'bottom 45%',
      onUpdate: (self) => page?.style.setProperty('--privacy-progress', self.progress.toFixed(4)),
    })
    return () => {
      triggers.forEach((trigger) => trigger.kill())
      progress.kill()
    }
  }, [])

  useLayoutEffect(() => {
    ScrollTrigger.refresh()
    const anchor = anchorRef.current
    anchorRef.current = null
    const target = anchor ? document.getElementById(anchor) : null
    if (target) scrollToPosition(sectionOffset(target), true)
  }, [mode])

  useEffect(() => {
    ScrollTrigger.refresh()
  }, [details.status])

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-spin]', page).forEach((star) => {
        gsap.fromTo(
          star,
          { rotate: -90 },
          { rotate: 180, ease: 'none', scrollTrigger: { trigger: star, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    })
    return () => mm.revert()
  }, [])

  const changeMode = (next: ReadingMode) => {
    if (next === mode) return
    const article = articleRef.current
    anchorRef.current = article && article.getBoundingClientRect().top < 0 ? activeId : null
    setMode(next)
  }

  const navigateTo = useCallback((id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    scrollToPosition(sectionOffset(target))
    target.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    window.history.replaceState(window.history.state, '', `#${id}`)
  }, [])

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Privacy Policy — Reem Samy</title>
      <PrivacyHero sectionCount={POLICY_SECTIONS.length} readMinutes={readMinutes} />

      <div className={`container ${styles.layout}`}>
        <div className={styles.aside}>
          <PrivacyModeSwitch mode={mode} onChange={changeMode} />
          <PrivacyContents sections={POLICY_SECTIONS} activeId={activeId} onNavigate={navigateTo} />
        </div>

        <div className={styles.content}>
          <div ref={measureReading} className={styles.article}>
            {POLICY_SECTIONS.map((section, index) => (
              <PrivacySection
                key={section.id}
                section={section}
                number={number(index)}
                context={context}
                mode={mode}
              />
            ))}
          </div>
        </div>
      </div>

      <PrivacyClosing email={context.email} />
    </main>
  )
}
