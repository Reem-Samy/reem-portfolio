import type { ShowcaseAsset } from './asset'

export interface ShowcaseImage extends ShowcaseAsset {
  alt: string
  caption?: string
  device?: boolean
}

export interface ScreenRect {
  top: number
  right: number
  bottom: number
  left: number
  radiusX: number
  radiusY: number
}

export interface StageScreen {
  image: ShowcaseImage
  label: string
  fill?: string
}

export type StageDevice = 'laptop' | 'phone'

export type StageMotion = 'gallery' | 'playful' | 'orbit' | 'scan' | 'arcade'

export type HeroStage =
  | { type: 'mockup'; image: ShowcaseImage }
  | { type: 'device'; device: StageDevice; ratio: number; screens: StageScreen[]; motion: StageMotion }
  | { type: 'phone'; frames: ShowcaseImage[]; screen: ScreenRect }
  | { type: 'watch'; screens: ShowcaseImage[]; posters: ShowcaseImage[] }

export interface SectionHeading {
  label: string
  title: [string, string]
  intro?: string
}

export interface FlowStep {
  label: string
  detail?: string
  image?: ShowcaseImage
}

export interface SiteBranch {
  label: string
  children?: string[]
}

export interface Swatch {
  hex: string
  name: string
  role: string
}

export interface UiState {
  label: string
  detail: string
  image: ShowcaseImage
}

export interface Annotation {
  x: number
  y: number
  title: string
  detail: string
}

export interface CockpitMode {
  name: string
  detail: string
  cluster: ShowcaseImage
  center: ShowcaseImage
}

export interface StoryPanel {
  image: ShowcaseImage
  text: string
}

export interface ModelSpec {
  label: string
  value: string
}

export interface ModelView {
  label: string
  azimuth: number
  elevation: number
}

export interface Fact {
  text: string
  source?: string
}

export interface AudienceGroup {
  title: string
  need: string
}

export type ShowcaseBlock =
  | { type: 'laptop'; heading: SectionHeading; image: ShowcaseImage; label: string }
  | { type: 'deck'; heading: SectionHeading; screens: ShowcaseImage[] }
  | { type: 'phones'; heading: SectionHeading; screens: ShowcaseImage[] }
  | { type: 'cockpit'; heading: SectionHeading; modes: CockpitMode[] }
  | { type: 'device'; heading: SectionHeading; device: 'watch' | 'landscape' | 'tablet'; screens: ShowcaseImage[] }
  | { type: 'storyboard'; heading: SectionHeading; panels: StoryPanel[] }
  | { type: 'flow'; heading: SectionHeading; steps: FlowStep[] }
  | { type: 'sitemap'; heading: SectionHeading; root: string; branches: SiteBranch[] }
  | { type: 'palette'; heading: SectionHeading; swatches: Swatch[] }
  | { type: 'states'; heading: SectionHeading; states: UiState[] }
  | { type: 'annotated'; heading: SectionHeading; image: ShowcaseImage; notes: Annotation[]; frame?: 'browser' | 'display' }
  | {
      type: 'model'
      heading: SectionHeading
      model: string
      tone: 'studio' | 'glass'
      views: ModelView[]
      specs: ModelSpec[]
      poster: ShowcaseImage
    }
  | { type: 'compare'; heading: SectionHeading; before: ShowcaseImage; after: ShowcaseImage; labels: [string, string] }
  | { type: 'filmstrip'; heading: SectionHeading; images: ShowcaseImage[]; surface: 'dark' | 'paper' }
  | { type: 'mosaic'; heading: SectionHeading; images: ShowcaseImage[] }
  | { type: 'wall'; heading: SectionHeading; images: ShowcaseImage[] }
  | { type: 'facts'; heading: SectionHeading; facts: Fact[] }
  | { type: 'audience'; heading: SectionHeading; groups: AudienceGroup[] }
  | { type: 'identity'; heading: SectionHeading }
  | { type: 'features' }

export type ShowcaseBlockType = ShowcaseBlock['type']

export interface ProjectFeature {
  title: string
  detail?: string
}

export interface ProjectCopy {
  summary?: string
  description?: string
  objectives?: string
  audience?: string
  role?: string
  contributions?: string[]
  outcome?: string
  deliverables?: string[]
  duration?: string
  tools?: string[]
}

export interface ProjectShowcase {
  slug: string
  copy?: ProjectCopy
  preview?: ShowcaseImage
  cover?: ShowcaseImage
  stage?: HeroStage
  gallery?: ShowcaseImage[]
  excludeRemoteMedia?: string[]
  features?: ProjectFeature[]
  links?: { kind: 'live' | 'behance' | 'github'; url: string }[]
  blocks: ShowcaseBlock[]
}

export interface LocalProject {
  id: number
  slug: string
  title: string
  category: { name: string; slug: string }
  projectType: string
  sortOrder: number
}
