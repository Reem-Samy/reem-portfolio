import carModel from '../../../assets/models/projects/low-poly-car.glb?url'
import { lowPolyCarMedia as media } from '../../showcase/media/low-poly-car'
import type { CaseStudy } from '../types'

const render = { ...media.render, alt: 'Low-poly blue sports car rendered on a pale ground plane' }

export const study: CaseStudy = {
  slug: 'low-poly-car',
  accent: '#4F6BEF',
  hero: {
    title: ['Fewer faces,', 'more character.'],
    lede: 'How I built a sports car that is light enough for the web and still unmistakably a sports car, using 2,138 faces and nine flat colours.',
    image: render,
  },
  facts: [
    { label: 'Role', value: '3D modelling and web integration' },
    { label: 'Tool', value: 'Blender' },
    { label: 'Mesh', value: '2,138 faces' },
    { label: 'Web file', value: '310 KB' },
  ],
  chapters: [
    {
      id: 'overview',
      nav: 'Overview',
      kicker: 'The challenge',
      title: ['Built to', 'load fast.'],
      block: {
        type: 'statement',
        text: 'On the web, every polygon has a cost. The brief was to take a 3D model all the way to a browser, so the question became: how few faces can a car have before it stops looking like a car?',
        accent: ['browser,', 'few', 'car?'],
      },
    },
    {
      id: 'brief',
      nav: 'The brief',
      kicker: 'The brief',
      title: ['Light, but', 'not lifeless.'],
      tone: 'deep',
      block: {
        type: 'brief',
        problem: 'Detailed 3D models look great in a render but can be slow to download and heavy to display in a browser, especially on phones.',
        question: 'How might a car keep its character with a small fraction of the usual geometry?',
        goals: [
          { title: 'Small file', detail: 'Fast to download on any connection.' },
          { title: 'Clear silhouette', detail: 'Recognisably a sports car from every angle.' },
          { title: 'No textures', detail: 'Colour carried by flat materials alone.' },
          { title: 'Interactive', detail: 'Something to explore, not just look at.' },
        ],
      },
    },
    {
      id: 'build',
      nav: 'Interactive build',
      kicker: 'Interactive model',
      title: ['Watch it', 'come together.'],
      intro: 'This is the real model, loaded from the exported file. Scroll and a scanner fills in the solid car over its wire mesh, turning it as it goes.',
      block: {
        type: 'build',
        model: carModel,
        tone: 'studio',
        poster: render,
        stages: [
          { title: 'Silhouette', detail: 'A simple block set the stance: long bonnet, low roof, short rear.' },
          { title: 'Facets', detail: 'Edges were cut only where the shape needed them, so every face is visible and intentional.' },
          { title: 'Details', detail: 'Lights, windows and wheels were modelled as separate faceted parts.' },
          { title: 'Colour', detail: 'Nine flat materials painted the body, trim, glass, lights and wheels.' },
        ],
        specs: [
          { label: 'Faces', value: '2,138' },
          { label: 'Vertices', value: '2,140' },
          { label: 'Materials', value: '9 flat colours' },
          { label: 'Web file', value: '310 KB' },
        ],
      },
    },
    {
      id: 'pipeline',
      nav: 'Pipeline',
      kicker: 'From Blender to browser',
      title: ['Three steps', 'to the web.'],
      intro: 'The pipeline used to bring the model onto this portfolio.',
      tone: 'deep',
      block: {
        type: 'flow',
        cols: 5,
        rows: 1,
        nodes: [
          { id: 'blender', label: 'Model in Blender', kind: 'start', col: 1, row: 1 },
          { id: 'clean', label: 'Clean mesh and materials', kind: 'step', col: 2, row: 1 },
          { id: 'export', label: 'Export to glTF', kind: 'step', col: 3, row: 1 },
          { id: 'three', label: 'Load in a WebGL viewer', kind: 'step', col: 4, row: 1 },
          { id: 'live', label: 'Interactive in the browser', kind: 'end', col: 5, row: 1 },
        ],
        edges: [
          { from: 'blender', to: 'clean' },
          { from: 'clean', to: 'export' },
          { from: 'export', to: 'three', label: '310 KB' },
          { from: 'three', to: 'live' },
        ],
      },
    },
    {
      id: 'decisions',
      nav: 'Decisions',
      kicker: 'Design decisions',
      title: ['Style as', 'a strategy.'],
      block: {
        type: 'decisions',
        items: [
          {
            title: 'Low poly on purpose',
            decision: 'The faceted look is the style, not a compromise.',
            reason: 'Visible faces make a small polygon count look deliberate and give the car a clean, graphic character.',
          },
          {
            title: 'Flat colours, no textures',
            decision: 'Nine solid materials instead of image textures.',
            reason: 'Textures are often the heaviest part of a 3D file. Flat colours keep the model small and sharp at any zoom.',
            tradeoff: 'No surface detail like decals or scratches, which suits the low-poly style anyway.',
          },
          {
            title: 'Silhouette first',
            decision: 'Geometry was spent where the outline changes: wheel arches, roofline, spoiler.',
            reason: 'People recognise a car by its outline long before its details.',
          },
        ],
      },
    },
    {
      id: 'reflection',
      nav: 'Reflection',
      kicker: 'Looking back',
      title: ['What I', 'took away.'],
      tone: 'deep',
      block: {
        type: 'reflection',
        text: 'Working within a tight budget made every face a decision. It taught me that constraints don’t limit a style; they often define it.',
        next: [
          'Wheels that spin and a body that can be recoloured live in the viewer.',
          'A lower-detail version for older phones.',
          'Baked ambient occlusion to add depth without textures.',
          'A small low-poly scene for the car to drive through.',
        ],
      },
    },
  ],
}
