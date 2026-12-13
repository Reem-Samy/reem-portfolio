import { ROUTES } from '../../config/navigation'
import { hasCaseStudy } from '../../data/caseStudies'
import type { ProjectListing } from '../../services/projects'

export type NodeKind = 'root' | 'primary' | 'supporting' | 'group' | 'project' | 'case' | 'flow'

export interface SiteNode {
  id: string
  label: string
  kind: NodeKind
  to?: string
  note?: string
  image?: string | null
  collapsible?: boolean
  children?: SiteNode[]
}

export function buildSiteTree(projects: ProjectListing[]): SiteNode {
  const projectNodes: SiteNode[] = projects.map((project) => ({
    id: `project-${project.slug}`,
    label: project.title,
    kind: 'project',
    to: ROUTES.project(project.slug),
    image: project.previewUrl ?? project.coverUrl,
    children: hasCaseStudy(project.slug)
      ? [{ id: `case-${project.slug}`, label: 'Case study', kind: 'case', to: ROUTES.caseStudy(project.slug) }]
      : undefined,
  }))

  return {
    id: 'home',
    label: 'Home',
    kind: 'root',
    to: ROUTES.home,
    children: [
      {
        id: 'work',
        label: 'Work',
        kind: 'primary',
        to: ROUTES.projects,
        children: [
          { id: 'categories', label: 'Categories', kind: 'supporting', to: ROUTES.categories },
          {
            id: 'projects',
            label: 'Projects',
            kind: 'group',
            note: `${projectNodes.length} project pages`,
            collapsible: true,
            children: projectNodes,
          },
        ],
      },
      {
        id: 'about',
        label: 'About',
        kind: 'primary',
        to: ROUTES.about,
        children: [
          { id: 'resume', label: 'Resume', kind: 'supporting', to: ROUTES.resume },
          { id: 'skills', label: 'Skills & Tools', kind: 'supporting', to: ROUTES.skills },
        ],
      },
      {
        id: 'services',
        label: 'Services',
        kind: 'primary',
        to: ROUTES.services,
        children: [{ id: 'faq', label: 'FAQ', kind: 'supporting', to: ROUTES.faq }],
      },
      { id: 'gallery', label: 'Gallery', kind: 'primary', to: ROUTES.gallery, note: 'Digital art gallery' },
      {
        id: 'contact',
        label: 'Contact',
        kind: 'primary',
        to: ROUTES.contact,
        children: [{ id: 'sent', label: 'Message sent', kind: 'flow', note: 'Opens after the form is sent' }],
      },
      {
        id: 'info',
        label: 'Information',
        kind: 'group',
        children: [
          { id: 'privacy', label: 'Privacy Policy', kind: 'supporting', to: ROUTES.privacy },
          { id: 'sitemap', label: 'Sitemap', kind: 'supporting', to: ROUTES.sitemap },
          { id: 'not-found', label: '404', kind: 'supporting', to: ROUTES.notFound, note: 'Page not found' },
        ],
      },
    ],
  }
}

export function parentMap(root: SiteNode) {
  const parents = new Map<string, string>()
  const walk = (node: SiteNode) => {
    node.children?.forEach((child) => {
      parents.set(child.id, node.id)
      walk(child)
    })
  }
  walk(root)
  return parents
}

export function countNodes(root: SiteNode) {
  const counts = { pages: 0, projects: 0, cases: 0 }
  const walk = (node: SiteNode) => {
    if (node.to || node.kind === 'flow') counts.pages += 1
    if (node.kind === 'project') counts.projects += 1
    if (node.kind === 'case') counts.cases += 1
    node.children?.forEach(walk)
  }
  walk(root)
  return counts
}
