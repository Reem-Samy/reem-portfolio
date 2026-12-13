import { carScreensShowcase } from './projects/carScreens'
import { cookingGameShowcase } from './projects/cookingGame'
import { cybershieldShowcase } from './projects/cybershield'
import { dashboardPlatformShowcase } from './projects/dashboardPlatform'
import { homexEgyptShowcase } from './projects/homexEgypt'
import { logoRebrandingShowcase } from './projects/logoRebranding'
import { roboRaShowcase } from './projects/roboRa'
import { smartWatchShowcase } from './projects/smartWatch'
import { glassBottlesShowcase, lowPolyCarShowcase } from './projects/threeD'
import { wellnessHubShowcase } from './projects/wellnessHub'
import type { LocalProject, ProjectShowcase } from './types'

const reemIdentityShowcase: ProjectShowcase = {
  slug: 'reem-identity',
  blocks: [
    {
      type: 'identity',
      heading: {
        label: 'The identity system',
        title: ['The brand', 'you are looking at.'],
        intro:
          'This portfolio is the identity in use. The wordmark, the asterisk, the colours and the two typefaces below are the same ones that run through every page of the site.',
      },
    },
  ],
}

const SHOWCASE_LIST: ProjectShowcase[] = [
  homexEgyptShowcase,
  logoRebrandingShowcase,
  carScreensShowcase,
  glassBottlesShowcase,
  cookingGameShowcase,
  dashboardPlatformShowcase,
  reemIdentityShowcase,
  wellnessHubShowcase,
  cybershieldShowcase,
  roboRaShowcase,
  smartWatchShowcase,
  lowPolyCarShowcase,
]

export const SHOWCASES: Record<string, ProjectShowcase> = Object.fromEntries(
  SHOWCASE_LIST.map((showcase) => [showcase.slug, showcase]),
)

export const LOCAL_PROJECTS: LocalProject[] = [
  {
    id: -1,
    slug: 'cybershield',
    title: 'CyberShield',
    category: { name: 'Data Visualization / Dashboard', slug: 'data-visualization-dashboard' },
    projectType: 'Dashboard · UI/UX',
    sortOrder: 1,
  },
  {
    id: -2,
    slug: 'robo-ra',
    title: 'ROBO-RA',
    category: { name: 'Game Design / Development', slug: 'game-design-development' },
    projectType: 'Mobile Game · UI/UX',
    sortOrder: 2,
  },
  {
    id: -3,
    slug: 'smart-watch',
    title: 'Smart Watch Interface',
    category: { name: 'UI/UX Design', slug: 'ui-ux-design' },
    projectType: 'Wearable UI',
    sortOrder: 3,
  },
  {
    id: -4,
    slug: 'low-poly-car',
    title: 'Low-Poly Car',
    category: { name: '3D Modeling / 3D Art', slug: '3d-modeling-art' },
    projectType: '3D Modeling · Web',
    sortOrder: 4,
  },
]

export const HIDDEN_PROJECT_SLUGS: ReadonlySet<string> = new Set(['reem-identity', 'maison-elise', 'neon-rings-series'])

export const HIDDEN_CATEGORY_SLUGS: ReadonlySet<string> = new Set([
  'motion-graphics-animation',
  'photography',
  'digital-illustration-concept-art',
])

export const isPublicCategory = (slug: string | null | undefined) => Boolean(slug) && !HIDDEN_CATEGORY_SLUGS.has(slug as string)

export const isPublicProject = (slug: string | null | undefined) => Boolean(slug) && !HIDDEN_PROJECT_SLUGS.has(slug as string)

export const localProject = (slug: string) => LOCAL_PROJECTS.find((project) => project.slug === slug) ?? null

export type { ProjectShowcase, ShowcaseBlock, ShowcaseImage } from './types'
