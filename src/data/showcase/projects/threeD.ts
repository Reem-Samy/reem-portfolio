import bottleModel from '../../../assets/models/projects/glass-potion-bottle.glb?url'
import carModel from '../../../assets/models/projects/low-poly-car.glb?url'
import { glassBottlesMedia } from '../media/3d-glass-bottles'
import { lowPolyCarMedia } from '../media/low-poly-car'
import type { ProjectShowcase } from '../types'

const studio = {
  ...glassBottlesMedia.renderStudio,
  alt: 'Rendered glass bottle with a cork and a wine glass on a white table in a wood-panelled room',
  caption: 'Render, sharp focus',
}
const depth = {
  ...glassBottlesMedia.renderDepth,
  alt: 'The same glass bottle and wine glass rendered with a shallow depth of field',
  caption: 'Render, depth of field',
}
const carRender = {
  ...lowPolyCarMedia.render,
  alt: 'Low-poly blue sports car rendered on a pale ground plane',
  caption: 'Blender render',
}

export const glassBottlesShowcase: ProjectShowcase = {
  slug: '3d-glass-bottles',
  copy: {
    summary: 'A glass bottle and wine glass, modelled and rendered in Blender as a 3D game asset.',
    description:
      'Created as a 3D game asset study, the scene pairs a tall glass bottle and its cork with a short wine glass on a simple table. Both pieces were modelled with subdivision surfaces, the wine glass given real wall thickness, and rendered with glass shaders under an indoor environment light, so the warm wood and window light of the room bend through the glass. A second render adds depth of field to pull the focus onto the glassware.',
    objectives: 'Model clean, believable glassware and light it so the material reads as glass.',
    role: '3D modelling, materials and rendering',
    deliverables: ['Bottle, cork and glass models', 'Sharp render', 'Depth-of-field render', 'Interactive web model'],
    tools: ['Blender'],
  },
  gallery: [studio, depth],
  blocks: [
    {
      type: 'model',
      tone: 'glass',
      model: bottleModel,
      poster: studio,
      heading: {
        label: 'Interactive model',
        title: ['Turn it', 'in the light.'],
        intro:
          'The original Blender geometry, exported for the web with its subdivision and glass thickness applied. Drag to turn it, or switch to the wireframe to see how it is built.',
      },
      views: [
        { label: 'Front', azimuth: 0, elevation: 8 },
        { label: 'Three-quarter', azimuth: 42, elevation: 18 },
        { label: 'Side', azimuth: 90, elevation: 6 },
        { label: 'Top', azimuth: 0, elevation: 72 },
      ],
      specs: [
        { label: 'Objects', value: 'Bottle, cork, glass, table' },
        { label: 'Modifiers', value: 'Subdivision ×2, Solidify' },
        { label: 'Glass IOR', value: '1.5 bottle · 1.3 glass' },
        { label: 'Web mesh', value: '23,244 triangles' },
      ],
    },
    {
      type: 'compare',
      heading: {
        label: 'The renders',
        title: ['Sharp, then', 'shallow.'],
        intro: 'Drag across to compare the two final renders, with and without depth of field.',
      },
      before: studio,
      after: depth,
      labels: ['Sharp focus', 'Depth of field'],
    },
  ],
}

export const lowPolyCarShowcase: ProjectShowcase = {
  slug: 'low-poly-car',
  copy: {
    summary: 'A low-poly sports car, modelled in Blender and published on the web as an interactive model.',
    description:
      'A final assignment on taking 3D work to the web. The car is a single low-poly mesh of 2,138 faces with nine flat materials for the body, trim, lights, glass and wheels, which keeps it light enough to load fast in a browser while the faceted style still reads clearly as a sports car. The finished model was published online as its own interactive page.',
    objectives: 'Build a 3D model light enough for the web without losing its character.',
    role: '3D modelling and web integration',
    deliverables: ['Low-poly car model', 'Blender render', 'Web page with the interactive model'],
    tools: ['Blender'],
  },
  preview: carRender,
  cover: carRender,
  gallery: [carRender],
  links: [{ kind: 'live', url: 'https://reem-samy.com/3d%20car/' }],
  blocks: [
    {
      type: 'model',
      tone: 'studio',
      model: carModel,
      poster: carRender,
      heading: {
        label: 'Interactive model',
        title: ['Take it', 'for a spin.'],
        intro:
          'The car exactly as it was modelled, read from the Blender file. Drag to orbit, pick a camera angle, or switch to the wireframe to see every face.',
      },
      views: [
        { label: 'Three-quarter', azimuth: 35, elevation: 14 },
        { label: 'Side', azimuth: 90, elevation: 4 },
        { label: 'Front', azimuth: 0, elevation: 6 },
        { label: 'Rear', azimuth: 180, elevation: 10 },
        { label: 'Top', azimuth: 0, elevation: 80 },
      ],
      specs: [
        { label: 'Faces', value: '2,138' },
        { label: 'Vertices', value: '2,140' },
        { label: 'Materials', value: '9 flat colours' },
        { label: 'Web file', value: '310 KB' },
      ],
    },
    {
      type: 'palette',
      heading: {
        label: 'Materials',
        title: ['Nine', 'flat colours.'],
        intro: 'Read straight from the Blender materials. No textures, just colour on each face.',
      },
      swatches: [
        { hex: '#12259F', name: 'Car body', role: 'Paint' },
        { hex: '#04005F', name: 'Car edges', role: 'Trim' },
        { hex: '#0A003F', name: 'Car edges 2', role: 'Deep trim' },
        { hex: '#676767', name: 'Windows', role: 'Glass' },
        { hex: '#C34851', name: 'Headlight', role: 'Light housings' },
        { hex: '#E9BC4F', name: 'Light', role: 'Lamps' },
        { hex: '#000000', name: 'Wheels', role: 'Tyres' },
        { hex: '#A0A0A0', name: 'Interior wheels', role: 'Rims' },
        { hex: '#F8FFEE', name: 'Material', role: 'Details' },
      ],
    },
  ],
}
