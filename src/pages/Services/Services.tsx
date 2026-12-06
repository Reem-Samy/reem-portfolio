import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useMemo, useRef } from 'react'
import { Button } from '../../components/Button/Button'
import { ContactCta } from '../../components/ContactCta/ContactCta'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { fetchPublishedProjects, getCachedPublishedProjects } from '../../services/projects'
import { allDeliverables, fetchServicesContent } from '../../services/services'
import styles from './Services.module.css'
import { ServicesDeliverables } from './ServicesDeliverables/ServicesDeliverables'
import { ServicesHero } from './ServicesHero/ServicesHero'
import { ServicesList } from './ServicesList/ServicesList'
import { ServicesWork } from './ServicesWork/ServicesWork'
import { ServicesWorkflow } from './ServicesWorkflow/ServicesWorkflow'

/** Projects shown in Selected work (two per column). */
const WORK_COUNT = 4

/**
 * Services page (`/services`; layout and motion reference:
 * duo-studio.co/services), with Reem's content from Supabase:
 * 1. Hero — WHAT I CAN CREATE FOR YOU. with the label and a line of text.
 * 2. What I offer — the services as oversized hover rows (`public.services`).
 * 3. What's included — every deliverable of the services.
 * 4. My workflow — the five stages, held on screen while a field of dots
 *    draws each stage's icon (ServicesWorkflow).
 * 5. Selected work — published projects with images, featured first.
 * 6. The shared closing call to action; the footer follows from the layout.
 *
 * Elements marked `data-reveal` reveal with the scroll (useScrollReveal),
 * set up again once the content has loaded.
 */
export function ServicesPage() {
  const pageRef = useRef<HTMLElement>(null)
  const content = useAsyncData(fetchServicesContent, 'services-content')
  const projectsResult = useAsyncData(fetchPublishedProjects, 'published-projects')
  const cachedProjects = getCachedPublishedProjects()

  const services = useMemo(() => content.data?.services ?? [], [content.data])
  const deliverables = useMemo(() => allDeliverables(services), [services])
  const projects = useMemo(() => {
    const all = projectsResult.status === 'ready' ? projectsResult.data : (cachedProjects ?? [])
    return all.filter((project) => project.previewUrl).slice(0, WORK_COUNT)
  }, [projectsResult.status, projectsResult.data, cachedProjects])

  const contentKey = `${content.status}|${projects.map((project) => project.id).join(',')}`
  useScrollReveal(pageRef, contentKey)

  // Loaded content changes the page's length: re-measure every scroll trigger.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [contentKey])

  let status = null
  if (content.status === 'loading') {
    status = (
      <p className={`container ${styles.status}`} role="status">
        Loading services…
      </p>
    )
  } else if (content.status === 'error') {
    status = (
      <div className={`container ${styles.status}`} role="alert">
        <p>The services couldn’t be loaded right now.</p>
        <Button variant="outline" icon="none" onClick={content.retry}>
          Try again
        </Button>
      </div>
    )
  }

  return (
    <main ref={pageRef} className={styles.page}>
      <title>Services — Reem Samy</title>
      <ServicesHero />
      <ServicesList services={services} status={status} />
      <ServicesDeliverables deliverables={deliverables} />
      <ServicesWorkflow />
      <ServicesWork projects={projects} />
      <ContactCta />
    </main>
  )
}
