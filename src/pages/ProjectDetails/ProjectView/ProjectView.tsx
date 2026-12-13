import { useRef } from 'react'
import { ContactCta } from '../../../components/ContactCta/ContactCta'
import { useScrollReveal } from '../../../hooks/useScrollReveal'
import type { ProjectDetail } from '../../../services/projectDetails'
import type { ProjectListing } from '../../../services/projects'
import { presentationFor } from '../presentation'
import { ProjectBrief } from '../ProjectBrief/ProjectBrief'
import { ProjectFeatures } from '../ProjectFeatures/ProjectFeatures'
import { briefRows } from '../projectFormat'
import { ProjectGallery } from '../ProjectGallery/ProjectGallery'
import { ProjectHero } from '../ProjectHero/ProjectHero'
import { ProjectNav } from '../ProjectNav/ProjectNav'
import { ProjectOutcome } from '../ProjectOutcome/ProjectOutcome'
import { ProjectOverview } from '../ProjectOverview/ProjectOverview'
import { ShowcaseBlocks } from '../showcase/ShowcaseBlocks'
import styles from './ProjectView.module.css'

const RELATED_LIMIT = 3

interface ProjectViewProps {
  project: ProjectDetail
  projects: ProjectListing[]
}

function browserAddress(project: ProjectDetail) {
  const live = project.links.find((link) => link.kind === 'live')
  if (live) {
    try {
      return new URL(live.url).host.replace(/^www\./, '')
    } catch {
      return project.slug
    }
  }
  return project.slug
}

function neighbours(project: ProjectDetail, projects: ProjectListing[]) {
  const index = projects.findIndex((item) => item.slug === project.slug)
  if (index < 0 || projects.length < 2) {
    return { position: null, previous: null, next: null, related: [] as ProjectListing[] }
  }
  const previous = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const related = projects
    .filter(
      (item) =>
        item.slug !== project.slug &&
        item.slug !== next.slug &&
        project.category !== null &&
        item.category?.slug === project.category.slug,
    )
    .slice(0, RELATED_LIMIT)
  return { position: index + 1, previous, next, related }
}

export function ProjectView({ project, projects }: ProjectViewProps) {
  const pageRef = useRef<HTMLElement>(null)
  useScrollReveal(pageRef, project.slug)
  const basePresentation = presentationFor(project.category?.slug)
  const hasBlocks = project.blocks.length > 0
  const presentation = hasBlocks
    ? { ...basePresentation, galleryLabel: 'Every frame', galleryTitle: ['The complete', 'set.'] as [string, string] }
    : basePresentation
  const placesFeatures = project.blocks.some((block) => block.type === 'features')
  const { position, previous, next, related } = neighbours(project, projects)
  const brief = briefRows(project)
  const hasOutcome = Boolean(project.outcome) || project.deliverables.length > 0 || project.links.length > 0

  return (
    <main ref={pageRef} className={styles.page} data-kind={presentation.kind}>
      <title>{`${project.title} — Reem Samy`}</title>
      <ProjectHero project={project} presentation={presentation} position={position} total={projects.length} />
      {project.description && <ProjectOverview text={project.description} />}
      {brief.length > 0 && <ProjectBrief rows={brief} />}
      {project.features.length > 0 && !placesFeatures && <ProjectFeatures features={project.features} />}
      {hasBlocks && (
        <ShowcaseBlocks
          blocks={project.blocks}
          address={browserAddress(project)}
          features={project.features.length > 0 ? <ProjectFeatures features={project.features} /> : null}
        />
      )}
      {project.gallery.length > 0 && (
        <ProjectGallery media={project.gallery} presentation={presentation} title={project.title} />
      )}
      {hasOutcome && (
        <ProjectOutcome outcome={project.outcome} deliverables={project.deliverables} links={project.links} />
      )}
      <ProjectNav previous={previous} next={next} related={related} categoryName={project.category?.name ?? null} />
      <ContactCta />
    </main>
  )
}
