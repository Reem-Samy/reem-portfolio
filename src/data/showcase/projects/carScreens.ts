import { carScreensDesignMedia as media } from '../media/car-screens-design'
import type { ProjectShowcase } from '../types'

const pair = (name: 'drive' | 'cameras' | 'call' | 'modes' | 'status', cluster: string, center: string) => ({
  cluster: { ...media[`${name}Cluster`], alt: cluster },
  center: { ...media[`${name}Center`], alt: center },
})

const drive = pair(
  'drive',
  'Instrument cluster with rev and power dials around a rear view of the car',
  'Centre display with navigation, climate, calendar, music and quick controls',
)
const cameras = pair(
  'cameras',
  'Instrument cluster showing camera options and parking sensor status around the car',
  'Centre display with a 360-degree camera view and front, rear and side camera options',
)
const call = pair(
  'call',
  'Instrument cluster showing an incoming call with answer, decline and video buttons',
  'Centre display showing an incoming call with contacts and missed calls tabs',
)
const modes = pair(
  'modes',
  'Instrument cluster with a carousel of drive modes and Eco Pro selected',
  'Centre display with six drive modes and sliders for engine, suspension and steering',
)
const status = pair(
  'status',
  'Instrument cluster with a low tire pressure warning, battery and charging readings',
  'Centre display with vehicle status gauges for battery, turbo, engine and oil temperature',
)

export const carScreensShowcase: ProjectShowcase = {
  slug: 'car-screens-design',
  copy: {
    summary: 'A digital instrument cluster and centre touchscreen, designed as one in-car system.',
    description:
      'A dual-screen interface for a BMW-styled cockpit. The driver’s cluster keeps speed, power, gear and fuel readable at a glance, while the centre display handles navigation, media, calls, cameras and drive modes. Every scenario updates both screens together, so what the driver sees ahead always matches what is on the touchscreen.',
    objectives: 'Keep driving information readable at a glance and put every key task one tap away.',
    audience: 'Drivers who want clear information while driving and quick control of the car’s features.',
    role: 'UI/UX design',
    deliverables: ['Instrument cluster', 'Centre display', 'Five driving scenarios', 'Welcome screen'],
  },
  gallery: [drive.cluster, drive.center, cameras.cluster, cameras.center, call.cluster, call.center, modes.cluster, modes.center, status.cluster, status.center],
  features: [
    { title: 'Navigation & media', detail: 'Turn-by-turn route, music and calendar' },
    { title: 'Hands-free calls', detail: 'Shown on both screens at once' },
    { title: 'Camera views', detail: 'Front, rear, side and 360°' },
    { title: 'Drive modes', detail: 'Eco Pro to Sport+ and Individual' },
    { title: 'Vehicle status', detail: 'Battery, turbo, oil and warnings' },
  ],
  blocks: [
    {
      type: 'cockpit',
      heading: {
        label: 'The cockpit',
        title: ['Two screens,', 'one story.'],
        intro: 'Scroll through five driving scenarios and watch the cluster and centre display change together.',
      },
      modes: [
        {
          name: 'Drive',
          detail: 'Navigation, music, climate and quick controls in the centre, with revs and power ahead.',
          ...drive,
        },
        {
          name: 'Cameras',
          detail: 'Front, rear, side and 360° views, with the parking sensors repeated on the cluster.',
          ...cameras,
        },
        { name: 'Call', detail: 'An incoming call appears on both screens, ready to answer, decline or switch to video.', ...call },
        {
          name: 'Drive modes',
          detail: 'Six modes from Eco Pro to Individual, with sliders for engine response, suspension and steering.',
          ...modes,
        },
        {
          name: 'Status',
          detail: 'Battery, turbo, engine and oil readings, with a low tire pressure warning on the cluster.',
          ...status,
        },
      ],
    },
    {
      type: 'annotated',
      frame: 'display',
      heading: {
        label: 'Centre display',
        title: ['Everything', 'within reach.'],
        intro: 'The home screen groups the most used controls into cards a driver can hit without hunting.',
      },
      image: { ...drive.center, caption: 'Centre display, home' },
      notes: [
        { x: 7, y: 51.5, title: 'Side rail', detail: 'Home, cameras, calls, media and settings, always in the same place.' },
        { x: 28, y: 48, title: 'Navigation', detail: 'The next turn and distance, readable in a glance.' },
        { x: 42, y: 28, title: 'Climate', detail: 'Cabin temperature beside the calendar for the day ahead.' },
        { x: 60, y: 42, title: 'Now playing', detail: 'Album art and playback controls in one card.' },
        { x: 78, y: 24.5, title: 'Emergency', detail: 'A dedicated toggle that never moves.' },
        { x: 30, y: 78, title: 'Quick controls', detail: 'Humidity, music, Bluetooth, messages and calls.' },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Built for', 'the dark.'],
        intro: 'Near-black surfaces cut glare at night, and teal marks what is live.',
      },
      swatches: [
        { hex: '#0A0A0B', name: 'Midnight', role: 'Screen background' },
        { hex: '#242629', name: 'Graphite', role: 'Cards and panels' },
        { hex: '#63CAB2', name: 'Teal', role: 'Active states and dials' },
        { hex: '#2E4666', name: 'Steel', role: 'Secondary dials' },
        { hex: '#9A442B', name: 'Ember', role: 'High revs and warnings' },
      ],
    },
  ],
}
