import { AboutHero } from './AboutHero/AboutHero'
import { AboutJourney } from './AboutJourney/AboutJourney'
import { AboutSkills } from './AboutSkills/AboutSkills'
import styles from './About.module.css'
import { AboutStory } from './AboutStory/AboutStory'
import { AboutValues } from './AboutValues/AboutValues'
import { SharedKnot } from './SharedKnot/SharedKnot'

/**
 * About page (Figma `251:48`), built section by section:
 * 1. Hero — "I DESIGN EXPERIENCES WITH PURPOSE.", the portrait and the neon note.
 * 2. My Story — the ribbon knot gliding in, the story text and DOWNLOAD RESUME.
 * 3. My Skills — the eight skill cards orbiting the knot.
 * 4. Education & Experience — the gold timeline and three holo journey cards.
 * 5. My Values — the VR character, the light curves and four value cards.
 * The ribbon knot is one shared element travelling through 2 and 3 (`SharedKnot`).
 * Further sections are added as each one is approved.
 */
export function AboutPage() {
  return (
    <main className={styles.page}>
      <title>About — Reem Samy</title>
      <AboutHero />
      <AboutStory />
      <AboutSkills />
      <AboutJourney />
      <AboutValues />
      {/* After the sections, so it measures them once they're laid out. */}
      <SharedKnot />
    </main>
  )
}
