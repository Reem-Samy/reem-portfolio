import type { ShowcaseImage, Swatch } from '../showcase/types'

export type WireKind =
  | 'nav'
  | 'title'
  | 'text'
  | 'image'
  | 'button'
  | 'field'
  | 'card'
  | 'circle'
  | 'chart'
  | 'donut'
  | 'bars'
  | 'icon'

export interface WireItem {
  k: WireKind
  x: number
  y: number
  w: number
  h: number
  n?: number
}

export type WireDevice = 'browser' | 'phone' | 'watch' | 'landscape' | 'screen'

export interface Wireframe {
  name: string
  device: WireDevice
  ratio: number
  items: WireItem[]
  ground?: string
}

export interface Persona {
  name: string
  role: string
  quote: string
  goals: string[]
  frustrations: string[]
  needs: string
}

export interface JourneyStage {
  stage: string
  doing: string
  thinking: string
  level: number
  opportunity: string
}

export type FlowNodeKind = 'start' | 'screen' | 'decision' | 'end' | 'step'

export interface FlowNode {
  id: string
  label: string
  kind: FlowNodeKind
  col: number
  row: number
  image?: ShowcaseImage
}

export interface FlowEdge {
  from: string
  to: string
  label?: string
}

export interface TreeBranch {
  title: string
  children: string[]
}

export interface GoalItem {
  title: string
  detail: string
}

export interface DecisionItem {
  title: string
  decision: string
  reason: string
  tradeoff?: string
}

export interface ProcessStep {
  phase: string
  title: string
  detail: string
  outputs: string[]
}

export interface LoopStep {
  title: string
  detail: string
}

export interface NeedLink {
  need: string
  features: number[]
}

export interface Tier {
  label: string
  detail: string
  items: string[]
}

export interface TypeTier {
  role: string
  sample: string
  size: number
  weight: number
  serif?: boolean
  spacing?: number
}

export interface KitSpec {
  ground: string
  surface: string
  ink: string
  muted: string
  primary: string
  onPrimary: string
  radius: number
  button: string
  ghost?: string
  chips: string[]
  field: string
  card: { title: string; meta: string; value?: string }
  serif?: boolean
}

export interface ScaleItem {
  image: ShowcaseImage
  label: string
  note: string
}

export interface Note {
  x: number
  y: number
  title: string
  detail: string
}

export type CaseBlock =
  | { type: 'statement'; text: string; accent: string[] }
  | { type: 'brief'; problem: string; question: string; goals: GoalItem[] }
  | { type: 'personas'; personas: Persona[]; note: string }
  | {
      type: 'empathy'
      subject: string
      says: string[]
      thinks: string[]
      does: string[]
      feels: string[]
    }
  | { type: 'journey'; curve: string; stages: JourneyStage[] }
  | { type: 'flow'; cols: number; rows: number; nodes: FlowNode[]; edges: FlowEdge[] }
  | { type: 'tree'; root: string; branches: TreeBranch[] }
  | { type: 'wireframes'; frames: Wireframe[] }
  | { type: 'reveal'; wireframe: Wireframe; image: ShowcaseImage; notes: Note[] }
  | { type: 'system'; swatches: Swatch[]; typography: TypeTier[]; kit: KitSpec }
  | { type: 'decisions'; items: DecisionItem[] }
  | { type: 'process'; steps: ProcessStep[] }
  | { type: 'loop'; core: string; steps: LoopStep[] }
  | { type: 'needs'; features: string[]; links: NeedLink[] }
  | { type: 'tiers'; tiers: Tier[] }
  | { type: 'moodboard'; images: ShowcaseImage[]; words: string[]; colors: string[] }
  | {
      type: 'build'
      model: string
      tone: 'studio' | 'glass'
      poster: ShowcaseImage
      stages: GoalItem[]
      specs: { label: string; value: string }[]
    }
  | { type: 'scale'; items: ScaleItem[] }
  | { type: 'reflection'; text: string; next: string[] }

export interface CaseChapter {
  id: string
  nav: string
  kicker: string
  title: [string, string]
  intro?: string
  tone?: 'dark' | 'deep' | 'paper'
  block: CaseBlock
}

export interface CaseFact {
  label: string
  value: string
}

export interface CaseStudy {
  slug: string
  accent: string
  hero: {
    title: [string, string]
    lede: string
    image?: ShowcaseImage
    fit?: 'cover' | 'contain'
  }
  facts: CaseFact[]
  chapters: CaseChapter[]
}
