import type { ShowcaseAsset } from '../showcase/asset'
import { SHOWCASES } from '../showcase'
import { logoRebrandingMedia as brand } from '../showcase/media/logo-rebranding'
import type { HeroStage, ModelView, ProjectShowcase, ScreenRect, ShowcaseBlock } from '../showcase/types'

export type StationDevice = 'laptop' | 'tablet' | 'phone' | 'landscape' | 'watch' | 'cockpit' | 'prints' | 'model' | 'card'

export interface ScreenCrop {
  x: number
  y: number
  width: number
  height: number
}

export interface StationScreen {
  label: string
  image: ShowcaseAsset
  secondary?: ShowcaseAsset
  fill?: string
  crop?: ScreenCrop
}

export interface StationModel {
  url: string
  tone: 'studio' | 'glass'
  views: ModelView[]
  poster: ShowcaseAsset
}

export interface ShowroomStation {
  slug: string
  title: string
  category: string
  description: string
  device: StationDevice
  deviceName: string
  ratio: number
  screens: StationScreen[]
  model?: StationModel
  thumb?: ShowcaseAsset
}

export interface StationTemplate {
  device: StationDevice
  deviceName: string
  ratio?: number
  screens: StationScreen[]
  model?: StationModel
}

const showcase = (slug: string): ProjectShowcase | undefined => SHOWCASES[slug]

const deviceScreens = (stage: HeroStage | undefined): StationScreen[] =>
  stage?.type === 'device' ? stage.screens.map((screen) => ({ label: screen.label, image: screen.image, fill: screen.fill })) : []

const cropFrom = (rect: ScreenRect): ScreenCrop => ({
  x: rect.left / 100,
  y: rect.bottom / 100,
  width: 1 - (rect.left + rect.right) / 100,
  height: 1 - (rect.top + rect.bottom) / 100,
})

function phoneScreens(stage: HeroStage | undefined): StationScreen[] {
  if (stage?.type !== 'phone') return []
  const crop = cropFrom(stage.screen)
  return stage.frames.map((frame) => ({ label: frame.caption ?? frame.alt, image: frame, crop }))
}

function watchScreens(stage: HeroStage | undefined): StationScreen[] {
  if (stage?.type !== 'watch') return []
  return stage.screens.map((screen) => ({ label: screen.caption ?? screen.alt, image: screen, fill: '#000000' }))
}

const findBlock = <T extends ShowcaseBlock['type']>(slug: string, type: T) =>
  showcase(slug)?.blocks.find((block): block is Extract<ShowcaseBlock, { type: T }> => block.type === type)

function cockpitScreens(slug: string): StationScreen[] {
  const block = findBlock(slug, 'cockpit')
  return (block?.modes ?? []).map((mode) => ({ label: mode.name, image: mode.cluster, secondary: mode.center, fill: '#000000' }))
}

function modelOf(slug: string): StationModel | undefined {
  const block = findBlock(slug, 'model')
  return block ? { url: block.model, tone: block.tone, views: block.views, poster: block.poster } : undefined
}

const ratioOf = (screens: StationScreen[], fallback: number) => {
  const first = screens[0]?.image
  return first ? first.width / first.height : fallback
}

const brandPrints: StationScreen[] = [
  { label: 'Billboard', image: brand.billboardDark },
  { label: 'Poster, Never Goes Out of Style', image: brand.posterChandelier },
  { label: 'Poster, Illuminating Elegance', image: brand.posterPattern },
  { label: 'Gift box', image: brand.giftBox },
  { label: 'Jewellery box', image: brand.jewelryBox },
  { label: 'Shipping box', image: brand.shippingBox },
  { label: 'Bus livery', image: brand.busIvory },
  { label: 'Crystal award', image: brand.trophy },
  { label: 'Mug', image: brand.mug },
  { label: 'Keychains', image: brand.keychainMark },
]

export const STATION_TEMPLATES: Record<string, () => StationTemplate> = {
  'homex-egypt': () => {
    const stage = showcase('homex-egypt')?.stage
    const screens = deviceScreens(stage)
    return { device: 'laptop', deviceName: 'Laptop', ratio: stage?.type === 'device' ? stage.ratio : 1.6, screens }
  },
  'logo-rebranding': () => ({ device: 'prints', deviceName: 'Print table', screens: brandPrints }),
  'car-screens-design': () => {
    const screens = cockpitScreens('car-screens-design')
    return { device: 'cockpit', deviceName: 'Cockpit displays', ratio: ratioOf(screens, 2.8), screens }
  },
  '3d-glass-bottles': () => ({ device: 'model', deviceName: '3D model', screens: [], model: modelOf('3d-glass-bottles') }),
  'cooking-game': () => {
    const screens = deviceScreens(showcase('cooking-game')?.stage)
    return { device: 'tablet', deviceName: 'Tablet', ratio: ratioOf(screens, 1.54), screens }
  },
  'dashboard-platform': () => {
    const stage = showcase('dashboard-platform')?.stage
    return { device: 'laptop', deviceName: 'Laptop', ratio: stage?.type === 'device' ? stage.ratio : 1.6, screens: deviceScreens(stage) }
  },
  'wellness-hub': () => {
    const screens = phoneScreens(showcase('wellness-hub')?.stage)
    const first = screens[0]
    const ratio = first?.crop ? (first.image.width * first.crop.width) / (first.image.height * first.crop.height) : 0.47
    return { device: 'phone', deviceName: 'Smartphone', ratio, screens }
  },
  cybershield: () => {
    const stage = showcase('cybershield')?.stage
    return { device: 'laptop', deviceName: 'Laptop', ratio: stage?.type === 'device' ? stage.ratio : 1.6, screens: deviceScreens(stage) }
  },
  'robo-ra': () => {
    const screens = deviceScreens(showcase('robo-ra')?.stage)
    return { device: 'landscape', deviceName: 'Smartphone, landscape', ratio: ratioOf(screens, 2.17), screens }
  },
  'smart-watch': () => ({
    device: 'watch',
    deviceName: 'Smartwatch',
    ratio: 560 / 668,
    screens: watchScreens(showcase('smart-watch')?.stage),
  }),
  'low-poly-car': () => ({ device: 'model', deviceName: '3D model', screens: [], model: modelOf('low-poly-car') }),
  'wanas-pet-care-app': () => ({ device: 'card', deviceName: 'Smartphone', ratio: 0.47, screens: [] }),
}

export const stationSummary = (slug: string) => showcase(slug)?.copy?.summary ?? null

export function buildStation(slug: string, title: string, category: string, description: string): ShowroomStation | null {
  const template = STATION_TEMPLATES[slug]?.()
  if (!template) return null
  const hasContent = template.screens.length > 0 || template.model || template.device === 'card'
  if (!hasContent) return null
  const thumb = template.screens[0]?.image ?? template.model?.poster
  return { slug, title, category, description, ...template, ratio: template.ratio ?? 1, thumb }
}

export const exploreLabel = (station: ShowroomStation) => {
  if (station.device === 'model') return 'Inspect the model'
  if (station.device === 'prints') return 'Browse the prints'
  if (station.device === 'card') return null
  return station.screens.length > 1 ? 'Explore the screens' : 'Explore the screen'
}
