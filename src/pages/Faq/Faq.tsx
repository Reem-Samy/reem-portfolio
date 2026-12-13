import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { SectionLabel } from '../../components/SectionLabel/SectionLabel'
import { ROUTES } from '../../config/navigation'
import { faqTopics, type FaqTopic } from '../../data/faq'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { scrollToPosition } from '../../hooks/useSmoothScroll'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { allDeliverables, fetchServicesContent } from '../../services/services'
import { createParticleField, type ParticleField } from '../Services/ServicesWorkflow/particleField'
import styles from './Faq.module.css'
import { FaqList } from './FaqList/FaqList'

gsap.registerPlugin(ScrollTrigger)

const TITLE = ['Questions,', 'answered.']
const pad = (value: number) => String(value).padStart(2, '0')

function matchingItems(topic: FaqTopic, query: string): number[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return topic.items.flatMap((item, index) => {
    const text = `${item.question} ${item.answer.join(' ')}`.toLowerCase()
    return words.every((word) => text.includes(word)) ? [index] : []
  })
}

export function FaqPage() {
  const pageRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fieldRef = useRef<ParticleField | null>(null)
  const targetRef = useRef(0)
  const { isRevealed } = useRootOutletContext()
  const reduced = useReducedMotion()
  const services = useAsyncData(fetchServicesContent, 'services-content')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set())
  const [active, setActive] = useState(0)

  const topics = useMemo(
    () =>
      faqTopics({
        services: services.data?.services.map((service) => service.title) ?? [],
        deliverables: services.data ? allDeliverables(services.data.services) : [],
      }),
    [services.data],
  )
  const trimmed = query.trim()
  const visible = useMemo(
    () =>
      topics
        .map((topic, index) => ({ topic, index, shown: matchingItems(topic, trimmed) }))
        .filter(({ shown }) => shown.length > 0),
    [topics, trimmed],
  )
  const total = topics.reduce((sum, topic) => sum + topic.items.length, 0)
  const found = visible.reduce((sum, { shown }) => sum + shown.length, 0)

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const words = page.querySelectorAll('[data-faq-hero="word"]')
      const fades = page.querySelectorAll('[data-faq-hero="fade"]')
      if (!isRevealed) {
        gsap.set(words, { yPercent: 120, rotate: 4 })
        gsap.set(fades, { autoAlpha: 0, y: 18 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(words, { yPercent: 120, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.12 })
        .fromTo(fades, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.3)
    })
    return () => mm.revert()
  }, [isRevealed])

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-faq-reveal="line"]', page).forEach((line) => {
        gsap.fromTo(
          line,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: line, start: 'top 92%', once: true },
          },
        )
      })
      ScrollTrigger.batch(gsap.utils.toArray<HTMLElement>('[data-faq-reveal="item"]', page), {
        start: 'top 94%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { autoAlpha: 0, y: 34, clipPath: 'inset(0% 0% 100% 0%)' },
            {
              autoAlpha: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.9,
              ease: 'expo.out',
              stagger: 0.07,
              clearProps: 'clipPath,transform',
            },
          ),
      })
    })
    return () => mm.revert()
  }, [visible.length])

  useEffect(() => {
    const page = pageRef.current
    if (!page) return
    const sections = Array.from(page.querySelectorAll<HTMLElement>('[data-topic]'))
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) setActive(Number((hit.target as HTMLElement).dataset.topic))
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [visible])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const field = createParticleField(
      canvas,
      topics.map((topic) => topic.icon),
      { interactive: !reduced },
    )
    fieldRef.current = field
    let position = targetRef.current
    let built = false
    const build = () => {
      if (!canvas.clientWidth) return
      field.build('centre')
      built = true
      field.draw(position + 0.0001, 16)
    }
    const tick = (_time: number, deltaMs: number) => {
      if (!built) build()
      const target = targetRef.current
      position = reduced ? target : position + (target - position) * Math.min(1, (deltaMs / 1000) * 3.2)
      if (Math.abs(target - position) < 0.001) position = target
      field.draw(position, deltaMs)
    }
    gsap.ticker.add(tick)
    const resize = new ResizeObserver(() => build())
    resize.observe(canvas)
    return () => {
      gsap.ticker.remove(tick)
      resize.disconnect()
      fieldRef.current = null
    }
  }, [topics, reduced])

  useEffect(() => {
    targetRef.current = active
  }, [active])

  const handleQuery = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
    if (event.target.value.trim()) {
      setOpen(new Set())
    }
  }

  const jumpTo = (id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    scrollToPosition(window.scrollY + target.getBoundingClientRect().top - 120)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current
    if (!canvas || event.pointerType === 'touch') return
    const rect = canvas.getBoundingClientRect()
    fieldRef.current?.setPointer(event.clientX - rect.left, event.clientY - rect.top)
  }

  return (
    <main ref={pageRef} className={styles.page}>
      <title>FAQ — Reem Samy</title>
      <section className={`container ${styles.hero}`} aria-labelledby="faq-title">
        <div data-faq-hero="fade">
          <SectionLabel>Frequently asked questions</SectionLabel>
        </div>
        <h1 id="faq-title" className={styles.title}>
          {TITLE.map((word, index) => (
            <span key={word} className={styles.mask}>
              <span className={index === 1 ? `${styles.word} text-accent` : styles.word} data-faq-hero="word">
                {word}
              </span>
            </span>
          ))}
        </h1>
        <div className={styles.intro} data-faq-hero="fade">
          <p>
            Everything people usually ask before we work together: what I do, how a project runs, and how to get
            started. Can’t find your answer? <Link to={ROUTES.contact}>Ask me directly</Link>.
          </p>
          <label className={styles.search}>
            <span className="visually-hidden">Search the questions</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.2 15.2 20 20" />
            </svg>
            <input type="search" value={query} onChange={handleQuery} placeholder="Search the questions" />
            <span className={styles.found} aria-live="polite">
              {trimmed ? `${pad(found)} / ${pad(total)}` : `${pad(total)} questions`}
            </span>
          </label>
        </div>
      </section>

      <div className={`container ${styles.body}`}>
        <aside className={styles.rail} aria-label="FAQ topics">
          <div className={styles.art} onPointerMove={handlePointerMove} onPointerLeave={() => fieldRef.current?.clearPointer()}>
            <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
            <span className={styles.artIndex} aria-hidden="true">
              {pad(active + 1)} <i>/ {pad(topics.length)}</i>
            </span>
          </div>
          <ol className={styles.topics}>
            {topics.map((topic, index) => {
              const shown = visible.find((entry) => entry.index === index)
              return (
                <li key={topic.id}>
                  <button
                    type="button"
                    className={styles.topicLink}
                    data-active={index === active || undefined}
                    disabled={!shown}
                    onClick={() => jumpTo(topic.id)}
                  >
                    <span className={styles.topicNumber}>{pad(index + 1)}</span>
                    <span className={styles.topicTitle}>{topic.title}</span>
                    <span className={styles.topicCount}>{pad(shown?.shown.length ?? 0)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </aside>

        <div className={styles.topicsBody}>
          {visible.map(({ topic, index, shown }) => (
            <FaqList key={topic.id} topic={topic} topicIndex={index} shown={shown} open={open} onToggle={toggle} />
          ))}
          {visible.length === 0 && (
            <div className={styles.empty} role="status">
              <p>No question matches “{trimmed}”.</p>
              <p>
                Try another word, or <Link to={ROUTES.contact}>send me your question</Link>.
              </p>
            </div>
          )}
        </div>
      </div>

      <ContactCta />
    </main>
  )
}
