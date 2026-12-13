import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import type { SectionHeading, ShowcaseImage } from '../../../../data/showcase/types'
import { ShowcaseImg } from '../ShowcaseImg/ShowcaseImg'
import { ShowcaseSection } from '../ShowcaseSection/ShowcaseSection'
import styles from './LaptopStage.module.css'

gsap.registerPlugin(ScrollTrigger)

interface LaptopStageProps {
  id: string
  heading: SectionHeading
  image: ShowcaseImage
  label: string
}

export function LaptopStage({ id, heading, image, label }: LaptopStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const lid = stage.querySelector<HTMLElement>('[data-laptop="lid"]')
    const body = stage.querySelector<HTMLElement>('[data-laptop="body"]')
    const screen = stage.querySelector<HTMLElement>('[data-laptop="screen"]')
    const page = stage.querySelector<HTMLElement>('[data-laptop="page"]')
    if (!lid || !body || !screen || !page) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      stage.dataset.mode = 'pinned'
      const travel = () => -Math.max(0, page.offsetHeight - screen.clientHeight)
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2.4}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })
      timeline
        .fromTo(lid, { rotateX: -84 }, { rotateX: 0, duration: 0.3, ease: 'power2.out' }, 0)
        .fromTo(body, { scale: 0.74, yPercent: 14 }, { scale: 1, yPercent: 0, duration: 0.3, ease: 'power2.out' }, 0)
        .fromTo(page, { y: 0 }, { y: travel, duration: 0.62 }, 0.34)
        .to({}, { duration: 0.04 })
      const refresh = () => ScrollTrigger.refresh()
      const img = page.querySelector('img')
      if (img && !img.complete) img.addEventListener('load', refresh, { once: true })
      return () => {
        delete stage.dataset.mode
        img?.removeEventListener('load', refresh)
      }
    })
    return () => mm.revert()
  }, [image.src])

  return (
    <ShowcaseSection id={id} heading={heading} bleed>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.body} data-laptop="body">
          <div className={styles.lid} data-laptop="lid">
            <div className={styles.bezel}>
              <span className={styles.camera} aria-hidden="true" />
              <div className={styles.screen} data-laptop="screen" data-lenis-prevent tabIndex={0} aria-label={`${image.caption ?? image.alt}, scrollable`}>
                <div className={styles.page} data-laptop="page">
                  <ShowcaseImg image={image} sizes="(max-width: 768px) 92vw, 64vw" />
                </div>
              </div>
            </div>
          </div>
          <div className={styles.base} aria-hidden="true">
            <span className={styles.notch} />
          </div>
        </div>
        <p className={styles.label} aria-hidden="true">
          <span>{label}</span>
          <span className={styles.scrollHint}>Scroll</span>
        </p>
      </div>
    </ShowcaseSection>
  )
}
