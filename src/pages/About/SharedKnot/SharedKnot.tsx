import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef } from 'react'
import knotUrl from '../../../assets/images/about/story-knot.webp'
import styles from './SharedKnot.module.css'

gsap.registerPlugin(ScrollTrigger)

const KNOT_RATIO = 1075 / 1463
const WIDE_QUERY = '(min-width: 1200px) and (min-height: 600px)'

/** An element's layout box relative to an ancestor (offsets, so transforms never skew it). */
const boxIn = (element: HTMLElement, ancestor: HTMLElement) => {
  let left = 0
  let top = 0
  for (
    let el: HTMLElement | null = element;
    el && el !== ancestor;
    el = el.offsetParent as HTMLElement | null
  ) {
    left += el.offsetLeft
    top += el.offsetTop
  }
  const width = element.offsetWidth
  const height = element.offsetHeight
  return { left, top, width, height, cx: left + width / 2, cy: top + height / 2 }
}

/** An element's top in page coordinates. */
const pageTop = (element: HTMLElement) => {
  let top = 0
  for (let el: HTMLElement | null = element; el; el = el.offsetParent as HTMLElement | null)
    top += el.offsetTop
  return top
}

/**
 * The About page's ribbon knot: one element that travels through two
 * sections, its position following the scroll at every moment (and
 * reversing with it).
 *
 * 1. Into My Story: from just above the screen, over the right-hand side,
 *    it glides diagonally down to its place on the left
 *    (`[data-knot-slot="story"]`), turning slightly and growing a little —
 *    a screen-space curve that lands exactly as the section settles.
 * 2. On to My Skills: from there it glides down the page to the centre of
 *    the skills orbit (`[data-knot-slot="skills"]`), resizing to fit — again
 *    a screen-space curve, settling as the orbit's centre reaches just below
 *    the middle of the screen.
 * 3. On arrival it hands over to the orbit's own knot, drawn at the exact
 *    same place, size and float — so the orbiting cards can pass in front of
 *    and behind it. Scrolling back hands it back the same way. Only one knot
 *    is ever visible.
 *
 * It floats very gently throughout. Reduced motion: it rests in My Story
 * and the orbit shows its own knot, with no motion.
 */
export function SharedKnot() {
  const knotRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const knot = knotRef.current
    const main = knot?.parentElement
    const inner = knot?.firstElementChild as HTMLElement | null | undefined
    if (!knot || !main || !inner) return

    const storySlot = () => main.querySelector<HTMLElement>('[data-knot-slot="story"]')
    const skillsSlot = () => main.querySelector<HTMLElement>('[data-knot-slot="skills"]')
    /** The orbit's own knot (its float wrapper). */
    const restingKnot = () => skillsSlot()?.firstElementChild as HTMLElement | null | undefined

    const mm = gsap.matchMedia()
    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
      (context) => {
        if (context.conditions?.reduce) {
          const rest = () => {
            const story = storySlot()
            if (!story) return
            const box = boxIn(story, main)
            gsap.set(knot, { width: box.width, x: box.left, y: box.top, scale: 1, rotation: 0, autoAlpha: 1 })
            const resting = restingKnot()
            if (resting) gsap.set(resting, { autoAlpha: 1 })
          }
          rest()
          const trigger = ScrollTrigger.create({ start: 0, end: 'max', onRefresh: rest })
          return () => trigger.kill()
        }

        // Path data, measured on every refresh (the layout changes with the screen size).
        const path = {
          aStart: 0,
          aEnd: 1,
          bEnd: 2,
          startCx: 0,
          story: { cx: 0, cy: 0, top: 0, width: 1 },
          skills: { cx: 0, cy: 0, width: 1 },
          mainTop: 0,
          ready: false,
        }

        const measure = () => {
          const story = storySlot()
          const skills = skillsSlot()
          const storySection = story?.closest('section')
          if (!story || !skills || !storySection) {
            path.ready = false
            return
          }
          const vh = window.innerHeight
          const max = ScrollTrigger.maxScroll(window)
          const fit = (value: number) => Math.min(Math.max(value, 0), max)
          path.mainTop = pageTop(main)
          const storyBox = boxIn(story, main)
          const skillsBox = boxIn(skills, main)
          const sectionTop = pageTop(storySection)
          path.story = { cx: storyBox.cx, cy: storyBox.cy, top: storyBox.top, width: storyBox.width }
          path.skills = { cx: skillsBox.cx, cy: skillsBox.cy, width: skillsBox.width }
          // 1. While My Story rises in (until it settles; on stacked layouts, until the slot is well on screen).
          path.aStart = fit(sectionTop - vh)
          const settled = window.matchMedia(WIDE_QUERY).matches
            ? sectionTop + storySection.offsetHeight - vh
            : path.mainTop + storyBox.top - vh * 0.22
          path.aEnd = Math.max(path.aStart + 1, fit(settled))
          // 2. Until the orbit's centre is just below the middle of the screen (so the glide reads as downward).
          path.bEnd = Math.max(path.aEnd + 1, fit(path.mainTop + skillsBox.cy - vh * 0.6))
          // Start over the right-hand side of the screen.
          path.startCx = Math.max(storyBox.cx, main.clientWidth * 0.72)
          gsap.set(knot, { width: storyBox.width })
          path.ready = true
        }

        const sineInOut = gsap.parseEase('sine.inOut')
        const handOver = (arrived: boolean) => {
          const resting = restingKnot()
          if (resting) gsap.set(resting, { autoAlpha: arrived ? 1 : 0 })
        }

        const place = (scroll: number) => {
          if (!path.ready) return
          const { aStart, aEnd, bEnd, story, skills, mainTop, startCx } = path
          const width = story.width
          const height = width * KNOT_RATIO

          if (scroll <= aStart) {
            gsap.set(knot, { autoAlpha: 0 })
            handOver(false)
            return
          }
          const pA = Math.min(1, (scroll - aStart) / (aEnd - aStart))
          const pB = Math.min(1, Math.max(0, (scroll - aEnd) / (bEnd - aEnd)))

          if (pB >= 1) {
            // Arrived: the orbit's own knot takes over at the same place.
            gsap.set(knot, { autoAlpha: 0 })
            handOver(true)
            return
          }
          handOver(false)

          if (pB <= 0) {
            // 1. Screen-space curve from above the right side to the story slot, landing as the section settles.
            const e = sineInOut(pA)
            const startTop = -height * 0.75
            const landTop = mainTop + story.top - aEnd
            const screenTop = startTop + (landTop - startTop) * e
            const cx = startCx + (story.cx - startCx) * e
            gsap.set(knot, {
              x: cx - width / 2,
              y: screenTop + scroll - mainTop,
              scale: 0.88 + 0.12 * e,
              rotation: 14 * (1 - e),
              autoAlpha: Math.min(1, pA / 0.12),
            })
            return
          }

          // 2. Screen-space curve from the story slot to the orbit centre, resizing on the way; it settles on
          // the orbit centre as that reaches just below the middle of the screen.
          const e = sineInOut(pB)
          const fromCy = mainTop + story.cy - aEnd
          const toCy = mainTop + skills.cy - bEnd
          const cx = story.cx + (skills.cx - story.cx) * e
          const cy = fromCy + (toCy - fromCy) * e + scroll - mainTop
          gsap.set(knot, {
            x: cx - width / 2,
            y: cy - height / 2,
            scale: 1 + (skills.width / width - 1) * e,
            rotation: -8 * Math.sin(Math.PI * e),
            autoAlpha: 1,
          })
        }

        const trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          // Measure after every other trigger (pins included) has been laid out.
          refreshPriority: -10,
          onUpdate: (self) => place(self.scroll()),
          onRefresh: (self) => {
            measure()
            place(self.scroll())
          },
        })
        measure()
        place(trigger.scroll())

        // One gentle float, shared by both knots so the hand-over is seamless.
        const float = () => {
          const t = gsap.ticker.time
          const values = { yPercent: Math.sin(t * 0.85) * 1.6, rotation: Math.sin(t * 0.7 + 1) * 0.9 }
          gsap.set(inner, values)
          const resting = restingKnot()
          if (resting) gsap.set(resting, values)
        }
        gsap.ticker.add(float)

        return () => {
          gsap.ticker.remove(float)
          trigger.kill()
          handOver(true)
        }
      },
    )

    return () => mm.revert()
  }, [])

  return (
    <div ref={knotRef} className={styles.knot} aria-hidden="true">
      <div className={styles.float}>
        <img src={knotUrl} alt="" width={1463} height={1075} decoding="async" />
      </div>
    </div>
  )
}
