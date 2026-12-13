import type { CaseStudy } from './types'

type StudyLoader = () => Promise<CaseStudy>

export const CASE_STUDY_LOADERS: Record<string, StudyLoader> = {
  'homex-egypt': () => import('./studies/homexEgypt').then((module) => module.study),
  'logo-rebranding': () => import('./studies/logoRebranding').then((module) => module.study),
  'car-screens-design': () => import('./studies/carScreens').then((module) => module.study),
  '3d-glass-bottles': () => import('./studies/glassBottles').then((module) => module.study),
  'cooking-game': () => import('./studies/cookingGame').then((module) => module.study),
  'dashboard-platform': () => import('./studies/dashboardPlatform').then((module) => module.study),
  'wellness-hub': () => import('./studies/wellnessHub').then((module) => module.study),
  'wanas-pet-care-app': () => import('./studies/wanas').then((module) => module.study),
  cybershield: () => import('./studies/cybershield').then((module) => module.study),
  'robo-ra': () => import('./studies/roboRa').then((module) => module.study),
  'smart-watch': () => import('./studies/smartWatch').then((module) => module.study),
  'low-poly-car': () => import('./studies/lowPolyCar').then((module) => module.study),
}

export const hasCaseStudy = (slug: string) => Object.hasOwn(CASE_STUDY_LOADERS, slug)
