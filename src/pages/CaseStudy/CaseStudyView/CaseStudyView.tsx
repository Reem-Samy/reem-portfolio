import { useRef, type CSSProperties } from 'react'
import { ContactCta } from '../../../components/ContactCta/ContactCta'
import type { CaseStudy } from '../../../data/caseStudies/types'
import { useScrollReveal } from '../../../hooks/useScrollReveal'
import { hasCaseStudy } from '../../../services/caseStudies'
import type { ProjectDetail } from '../../../services/projectDetails'
import type { ProjectListing } from '../../../services/projects'
import { CaseBlocks } from '../blocks/CaseBlocks'
import { CaseChapter } from '../CaseChapter/CaseChapter'
import { CaseFinale } from '../CaseFinale/CaseFinale'
import { CaseHero } from '../CaseHero/CaseHero'
import { CaseNav } from '../CaseNav/CaseNav'
import styles from './CaseStudyView.module.css'

interface CaseStudyViewProps {
  project: ProjectDetail
  study: CaseStudy
  projects: ProjectListing[]
}

export function CaseStudyView({ project, study, projects }: CaseStudyViewProps) {
  const pageRef = useRef<HTMLElement>(null)
  useScrollReveal(pageRef, project.slug)
  const studies = projects.filter((item) => hasCaseStudy(item.slug))
  const index = studies.findIndex((item) => item.slug === project.slug)
  const theme = { '--case-accent': study.accent } as CSSProperties

  return (
    <main ref={pageRef} className={styles.page} style={theme}>
      <title>{`${project.title} — Case study — Reem Samy`}</title>
      <CaseHero project={project} study={study} position={index >= 0 ? index + 1 : null} total={studies.length} />
      {study.chapters.map((chapter, position) => (
        <CaseChapter key={chapter.id} chapter={chapter} index={position + 1}>
          <CaseBlocks block={chapter.block} />
        </CaseChapter>
      ))}
      <CaseFinale project={project} studies={studies} />
      <ContactCta />
      <CaseNav chapters={study.chapters} title={project.title} />
    </main>
  )
}
