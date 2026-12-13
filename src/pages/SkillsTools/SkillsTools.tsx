import { useRef } from 'react'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { useRootOutletContext } from '../../layouts/RootLayout/rootOutletContext'
import { SkillChapters } from './SkillChapters/SkillChapters'
import { SkillsHero } from './SkillsHero/SkillsHero'
import styles from './SkillsTools.module.css'
import { SoftSkills } from './SoftSkills/SoftSkills'
import { ToolMap } from './ToolMap/ToolMap'

export function SkillsToolsPage() {
  const pageRef = useRef<HTMLElement>(null)
  const { isRevealed } = useRootOutletContext()
  useScrollReveal(pageRef)

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Skills & Tools — Reem Samy</title>
      <SkillsHero revealed={isRevealed} />
      <SkillChapters />
      <ToolMap />
      <SoftSkills />
      <ContactCta />
    </main>
  )
}
