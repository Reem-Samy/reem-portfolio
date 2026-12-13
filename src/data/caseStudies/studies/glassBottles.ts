import bottleModel from '../../../assets/models/projects/glass-potion-bottle.glb?url'
import { glassBottlesMedia as media } from '../../showcase/media/3d-glass-bottles'
import type { CaseStudy } from '../types'

const studio = { ...media.renderStudio, alt: 'Rendered glass bottle with a cork and a wine glass on a table' }
const depth = { ...media.renderDepth, alt: 'The same glassware rendered with a shallow depth of field' }

export const study: CaseStudy = {
  slug: '3d-glass-bottles',
  accent: '#9FC6C2',
  hero: {
    title: ['Making glass', 'read as glass.'],
    lede: 'How I modelled and lit a glass bottle and wine glass in Blender, and what it takes for a 3D material to be believed.',
    image: depth,
  },
  facts: [
    { label: 'Role', value: '3D modelling, materials and rendering' },
    { label: 'Tool', value: 'Blender' },
    { label: 'Context', value: '3D game asset study' },
    { label: 'Output', value: 'Two renders and a web model' },
  ],
  chapters: [
    {
      id: 'overview',
      nav: 'Overview',
      kicker: 'The challenge',
      title: ['Glass is', 'mostly light.'],
      block: {
        type: 'statement',
        text: 'Glass is one of the hardest materials to fake. It has almost no colour of its own. It is defined by what it bends, reflects and lets through, so getting it right depends as much on the room around it as on the object itself.',
        accent: ['bends,', 'reflects', 'room'],
      },
    },
    {
      id: 'mood',
      nav: 'Visual direction',
      kicker: 'Visual direction',
      title: ['Warm room,', 'cool glass.'],
      intro: 'I placed the glassware in a warm, wood-panelled room with window light, so the glass has something rich to refract.',
      tone: 'deep',
      block: {
        type: 'moodboard',
        images: [studio, depth],
        words: ['Refraction', 'Window light', 'Warm wood', 'Still life', 'Clarity'],
        colors: ['#2A1F17', '#6B4A30', '#B98C5E', '#DCD6CC', '#9FC6C2'],
      },
    },
    {
      id: 'build',
      nav: 'Interactive build',
      kicker: 'Interactive model',
      title: ['From wireframe', 'to glass.'],
      intro: 'This is the real exported model, not a render. Scroll and a scanner builds it from the wire mesh up to the finished glass, turning it as it goes.',
      block: {
        type: 'build',
        model: bottleModel,
        tone: 'glass',
        poster: studio,
        stages: [
          { title: 'Block out', detail: 'Simple cylinders set the proportions of the bottle, cork and glass.' },
          { title: 'Shape', detail: 'Edge loops pull in the neck, shoulder and the stem of the glass.' },
          { title: 'Subdivide', detail: 'Two levels of subdivision turn the low cage into smooth curves.' },
          { title: 'Thicken', detail: 'A Solidify modifier gives the glass real walls, so light refracts through two surfaces.' },
          { title: 'Shade', detail: 'Glass shaders with their own refraction values finish the look.' },
        ],
        specs: [
          { label: 'Objects', value: 'Bottle, cork, glass, table' },
          { label: 'Modifiers', value: 'Subdivision ×2, Solidify' },
          { label: 'Glass IOR', value: '1.5 bottle · 1.3 glass' },
          { label: 'Web mesh', value: '23,244 triangles' },
        ],
      },
    },
    {
      id: 'process',
      nav: 'Pipeline',
      kicker: 'Pipeline',
      title: ['Model, light,', 'render.'],
      tone: 'deep',
      block: {
        type: 'process',
        steps: [
          { phase: 'Model', title: 'Clean, low cage', detail: 'Each object starts as a simple mesh with even quads, so subdivision gives smooth, predictable curves.', outputs: ['Bottle', 'Cork', 'Wine glass', 'Table'] },
          { phase: 'Materials', title: 'Glass and cork', detail: 'Glass shaders with tuned refraction; a natural material for the cork and a wood finish for the table.', outputs: ['Shaders'] },
          { phase: 'Light', title: 'An environment, not a lamp', detail: 'An indoor environment map lights the scene, giving the glass a whole room to reflect.', outputs: ['Lighting'] },
          { phase: 'Camera', title: 'Two looks', detail: 'One render in sharp focus, one with a shallow depth of field.', outputs: ['Sharp render', 'Depth render'] },
          { phase: 'Web', title: 'Export for the browser', detail: 'The model was exported to glTF and shown in a WebGL viewer on this portfolio.', outputs: ['Interactive model'] },
        ],
      },
    },
    {
      id: 'decisions',
      nav: 'Decisions',
      kicker: 'Technical decisions',
      title: ['Small numbers,', 'big difference.'],
      block: {
        type: 'decisions',
        items: [
          {
            title: 'Two refraction values',
            decision: 'The bottle uses an index of refraction of 1.5; the wine glass uses 1.3.',
            reason: 'Varying the values keeps the two objects from looking like copies and changes how strongly each one bends the room behind it.',
          },
          {
            title: 'Real wall thickness',
            decision: 'The wine glass was given walls with a Solidify modifier.',
            reason: 'Light passing through two surfaces is what makes glass look solid. A single-sided surface reads as a soap bubble.',
            tradeoff: 'More geometry and longer render times, which was worth it for a close-up still life.',
          },
          {
            title: 'Depth of field as storytelling',
            decision: 'The second render uses a shallow focus.',
            reason: 'Blurring the room pulls the eye to the glassware and makes the scene feel photographed rather than computed.',
          },
          {
            title: 'Light from the environment',
            decision: 'An environment map instead of individual lamps.',
            reason: 'Glass reflects its surroundings. A full room of light gives it rich, believable highlights.',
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
        text: 'This project taught me to light the world around an object, not just the object. With glass, the room is half the material.',
        next: [
          'Apply the table bevel and smooth shading by angle in the web export, which are missing from it today.',
          'Bake the cork texture instead of a flat colour.',
          'Bring the original environment lighting into the web viewer.',
          'Add liquid inside the bottle to study refraction through two materials.',
        ],
      },
    },
  ],
}
