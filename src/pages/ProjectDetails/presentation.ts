export type PresentationKind = 'interface' | 'identity' | 'render'

export interface Presentation {
  kind: PresentationKind
  galleryLabel: string
  galleryTitle: [string, string]
  itemLabel: string
}

const PRESENTATIONS: Record<PresentationKind, Presentation> = {
  interface: {
    kind: 'interface',
    galleryLabel: 'The screens',
    galleryTitle: ['Inside the', 'interface.'],
    itemLabel: 'Screen',
  },
  identity: {
    kind: 'identity',
    galleryLabel: 'The identity',
    galleryTitle: ['Brand in', 'use.'],
    itemLabel: 'Plate',
  },
  render: {
    kind: 'render',
    galleryLabel: 'The renders',
    galleryTitle: ['Light, form', 'and material.'],
    itemLabel: 'Render',
  },
}

const KIND_BY_CATEGORY: Record<string, PresentationKind> = {
  'ui-ux-design': 'interface',
  'web-development-coding': 'interface',
  'data-visualization-dashboard': 'interface',
  'game-design-development': 'interface',
  'ar-vr-interactive': 'interface',
  'graphic-design-branding': 'identity',
  'digital-illustration-concept-art': 'identity',
  '3d-modeling-art': 'render',
  'motion-graphics-animation': 'render',
  photography: 'render',
}

export function presentationFor(categorySlug: string | null | undefined): Presentation {
  const kind = (categorySlug && KIND_BY_CATEGORY[categorySlug]) || 'interface'
  return PRESENTATIONS[kind]
}
