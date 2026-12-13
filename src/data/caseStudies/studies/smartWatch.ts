import { smartWatchMedia as media } from '../../showcase/media/smart-watch'
import type { CaseStudy, Wireframe } from '../types'

const home = { ...media.home, alt: 'Watch home screen with apps arranged in a ring' }
const workouts = { ...media.workouts, alt: 'Watch workouts screen with six workout types' }
const heartRate = { ...media.heartRate, alt: 'Watch heart rate screen showing 72 BPM' }
const controlCenter = { ...media.controlCenter, alt: 'Watch control centre with everyday toggles' }
const volume = { ...media.volume, alt: 'Watch volume control' }
const grid = { ...media.mockupGrid, alt: 'All nine smartwatch screens shown on watch mockups' }

const homeWire: Wireframe = {
  name: 'Home ring',
  device: 'watch',
  ratio: media.home.width / media.home.height,
  ground: '#e8e7ee',
  items: [
    { k: 'circle', x: 33, y: 5, w: 24, h: 20 },
    { k: 'circle', x: 61, y: 9, w: 24, h: 20 },
    { k: 'circle', x: 5, y: 20, w: 24, h: 20 },
    { k: 'circle', x: 74, y: 34, w: 24, h: 20 },
    { k: 'circle', x: 1, y: 46, w: 24, h: 20 },
    { k: 'circle', x: 33, y: 36, w: 34, h: 28 },
    { k: 'icon', x: 44, y: 44, w: 12, h: 10 },
    { k: 'circle', x: 72, y: 61, w: 24, h: 20 },
    { k: 'circle', x: 17, y: 72, w: 24, h: 20 },
    { k: 'circle', x: 47, y: 74, w: 24, h: 20 },
    { k: 'text', x: 40, y: 68, w: 20, h: 3, n: 1 },
  ],
}

const heartWire: Wireframe = {
  name: 'Heart rate',
  device: 'watch',
  ratio: media.heartRate.width / media.heartRate.height,
  ground: '#e8e7ee',
  items: [
    { k: 'icon', x: 11, y: 4, w: 5, h: 4 },
    { k: 'title', x: 29, y: 4, w: 43, h: 4, n: 1 },
    { k: 'circle', x: 12, y: 16, w: 76, h: 44 },
    { k: 'circle', x: 25, y: 23.5, w: 50, h: 29 },
    { k: 'icon', x: 43, y: 25, w: 13, h: 7 },
    { k: 'title', x: 40, y: 35, w: 20, h: 7, n: 1 },
    { k: 'text', x: 43, y: 46, w: 14, h: 2.5, n: 1 },
    { k: 'card', x: 7, y: 66, w: 86, h: 15 },
    { k: 'icon', x: 12, y: 69, w: 13, h: 9 },
    { k: 'text', x: 29, y: 72, w: 58, h: 3, n: 1 },
    { k: 'card', x: 7, y: 84, w: 86, h: 13 },
    { k: 'text', x: 12, y: 89, w: 76, h: 3, n: 1 },
  ],
}

const controlWire: Wireframe = {
  name: 'Control centre',
  device: 'watch',
  ratio: media.controlCenter.width / media.controlCenter.height,
  ground: '#e8e7ee',
  items: [
    { k: 'title', x: 22, y: 6, w: 56, h: 5, n: 1 },
    { k: 'circle', x: 10, y: 20, w: 22, h: 18 },
    { k: 'circle', x: 39, y: 20, w: 22, h: 18 },
    { k: 'circle', x: 68, y: 20, w: 22, h: 18 },
    { k: 'circle', x: 10, y: 44, w: 22, h: 18 },
    { k: 'circle', x: 39, y: 44, w: 22, h: 18 },
    { k: 'circle', x: 68, y: 44, w: 22, h: 18 },
    { k: 'button', x: 14, y: 72, w: 72, h: 12 },
    { k: 'text', x: 30, y: 89, w: 40, h: 3, n: 1 },
  ],
}

export const study: CaseStudy = {
  slug: 'smart-watch',
  accent: '#57BA68',
  hero: {
    title: ['Small screen,', 'big decisions.'],
    lede: 'How I designed a smartwatch interface where every screen can be read in a glance and every common action takes one or two taps.',
    image: grid,
    fit: 'contain',
  },
  facts: [
    { label: 'Role', value: 'UI/UX design' },
    { label: 'Device', value: 'Smartwatch' },
    { label: 'Screens', value: '9' },
    { label: 'Focus', value: 'Glanceability and touch comfort' },
  ],
  chapters: [
    {
      id: 'brief',
      nav: 'The brief',
      kicker: 'The brief',
      title: ['A phone', 'won’t fit here.'],
      block: {
        type: 'brief',
        problem: 'A watch is checked in seconds, often mid-step, mid-run or mid-conversation. The patterns that work on a phone, like long lists, small text and nested menus, fall apart on a screen this size.',
        question: 'How might everyday tasks fit on a wrist without losing clarity or touch comfort?',
        goals: [
          { title: 'Glanceable', detail: 'The key information on every screen reads in a second.' },
          { title: 'Two taps', detail: 'Any common action is reachable in one or two taps.' },
          { title: 'Recognisable', detail: 'Every app has its own colour and icon.' },
          { title: 'Confirmed', detail: 'Every action ends with clear feedback.' },
        ],
      },
    },
    {
      id: 'moments',
      nav: 'Interaction model',
      kicker: 'Interaction model',
      title: ['Glance, tap,', 'stay.'],
      intro: 'I grouped every feature by how long someone looks at the watch to use it. Shorter moments get bigger type and fewer choices.',
      tone: 'deep',
      block: {
        type: 'tiers',
        tiers: [
          { label: 'Glance', detail: 'Read without touching.', items: ['Heart rate', 'Notifications', 'Message sent'] },
          { label: 'Tap', detail: 'Done in one or two taps.', items: ['Favourites', 'Volume', 'Control centre'] },
          { label: 'Stay', detail: 'Short sessions, still under a minute.', items: ['Workouts', 'Voice message'] },
        ],
      },
    },
    {
      id: 'people',
      nav: 'Personas',
      kicker: 'Who it’s for',
      title: ['Wrists', 'in motion.'],
      block: {
        type: 'personas',
        note: 'Archetypes for the brief’s audience: people who check their wrist in short, frequent moments.',
        personas: [
          {
            name: 'Hana Mostafa',
            role: 'Runner, trains four mornings a week',
            quote: 'Mid-run, I have one second to look. Make it count.',
            goals: ['Track heart rate during a workout', 'Change the volume without stopping'],
            frustrations: ['Tiny tap targets', 'Menus that need two hands'],
            needs: 'Big numbers, large targets and workouts that are two taps away.',
          },
          {
            name: 'Adham Sherif',
            role: 'Commuter, rides the metro daily',
            quote: 'I want to answer my mum without pulling out my phone.',
            goals: ['Reply to messages quickly', 'Silence the watch in a meeting'],
            frustrations: ['Notifications he can see but can’t act on'],
            needs: 'A voice reply and a control centre with everyday toggles.',
          },
        ],
      },
    },
    {
      id: 'structure',
      nav: 'App structure',
      kicker: 'Information architecture',
      title: ['Everything', 'one ring away.'],
      intro: 'The home ring is the root of the whole system. Every app sits on it, and the most-used ones are mirrored in Favourites.',
      block: {
        type: 'tree',
        root: 'Home ring',
        branches: [
          { title: 'Favourites', children: ['Music', 'Messages', 'Camera', 'Health'] },
          { title: 'Health', children: ['Heart rate', 'Workouts'] },
          { title: 'Chat', children: ['Notifications', 'Voice message', 'Message sent'] },
          { title: 'Control centre', children: ['Everyday toggles', 'Volume'] },
          { title: 'More on the ring', children: ['Search', 'Maps', 'Music', 'Camera', 'Settings'] },
        ],
      },
    },
    {
      id: 'needs',
      nav: 'Needs to features',
      kicker: 'From needs to features',
      title: ['What the', 'wrist needs.'],
      intro: 'Hover a need to see which screens answer it.',
      tone: 'deep',
      block: {
        type: 'needs',
        features: [
          'Ring of apps around a central button',
          'Favourites',
          'Control centre',
          'Live heart-rate ring',
          'Six workout types',
          'Voice reply',
          'Delivered confirmation',
          'A colour for each app',
        ],
        links: [
          { need: 'Find an app without reading', features: [0, 7] },
          { need: 'Act in one or two taps', features: [1, 2] },
          { need: 'Check health mid-workout', features: [3, 4] },
          { need: 'Reply without the phone', features: [5, 6] },
        ],
      },
    },
    {
      id: 'flow',
      nav: 'User flow',
      kicker: 'Task flow',
      title: ['A workout,', 'start to finish.'],
      intro: 'Two paths that start from the same ring: going into a workout, and reaching the quick settings.',
      block: {
        type: 'flow',
        cols: 5,
        rows: 2,
        nodes: [
          { id: 'raise', label: 'Raises wrist', kind: 'start', col: 1, row: 1 },
          { id: 'home', label: 'Home ring', kind: 'screen', col: 2, row: 1, image: home },
          { id: 'workouts', label: 'Pick a workout', kind: 'screen', col: 3, row: 1, image: workouts },
          { id: 'heart', label: 'Live heart rate', kind: 'screen', col: 4, row: 1, image: heartRate },
          { id: 'done', label: 'Workout logged', kind: 'end', col: 5, row: 1 },
          { id: 'control', label: 'Control centre', kind: 'screen', col: 2, row: 2, image: controlCenter },
          { id: 'volume', label: 'Volume', kind: 'screen', col: 3, row: 2, image: volume },
        ],
        edges: [
          { from: 'raise', to: 'home' },
          { from: 'home', to: 'workouts', label: 'Health' },
          { from: 'workouts', to: 'heart', label: 'Start' },
          { from: 'heart', to: 'done', label: 'Finish' },
          { from: 'home', to: 'control', label: 'Quick settings' },
          { from: 'control', to: 'volume' },
        ],
      },
    },
    {
      id: 'wireframes',
      nav: 'Wireframes',
      kicker: 'Structure first',
      title: ['Circles,', 'not lists.'],
      intro: 'Early layouts tested how much fits before touch gets uncomfortable. Circles became the system’s shape: easy to hit, and at home on a small screen.',
      tone: 'paper',
      block: { type: 'wireframes', frames: [homeWire, heartWire, controlWire] },
    },
    {
      id: 'heart',
      nav: 'Wireframe to UI',
      kicker: 'Wireframe to final',
      title: ['One number,', 'loud and clear.'],
      intro: 'Scroll to wipe the heart-rate wireframe into the final screen.',
      block: {
        type: 'reveal',
        wireframe: heartWire,
        image: heartRate,
        notes: [
          { x: 12, y: 6, title: 'Way back', detail: 'A back arrow in the same place on every screen.' },
          { x: 45, y: 38, title: 'The number is the hero', detail: '72 BPM in the largest type on the watch.' },
          { x: 70, y: 38, title: 'Rings as a gauge', detail: 'Concentric rings frame the reading like a dial.' },
          { x: 88, y: 74, title: 'Context underneath', detail: 'Status and zone explain what the number means.' },
        ],
      },
    },
    {
      id: 'decisions',
      nav: 'Decisions',
      kicker: 'Design rationale',
      title: ['Why it looks', 'like this.'],
      tone: 'deep',
      block: {
        type: 'decisions',
        items: [
          {
            title: 'Apps in a ring',
            decision: 'The home screen arranges the apps in a ring around a central Home button.',
            reason: 'Every app sits at a similar distance from the centre, so nothing is buried at the bottom of a list.',
          },
          {
            title: 'A colour for every app',
            decision: 'Each app keeps its own neon colour: orange favourites, pink music, red health.',
            reason: 'Colour is recognised before text is read, which matters when the look lasts a second.',
            tradeoff: 'Colour can’t carry meaning alone, so every app also has a distinct icon and a label.',
          },
          {
            title: 'Dark ground',
            decision: 'Every screen sits on an ink background.',
            reason: 'Bright colours stand out against it, and dark pixels use less power on OLED watch displays.',
          },
          {
            title: 'Confirm every action',
            decision: 'Sending a voice message ends on a clear “sent” screen.',
            reason: 'With no keyboard and a tiny screen, people need certainty that the action worked.',
          },
        ],
      },
    },
    {
      id: 'system',
      nav: 'Design system',
      kicker: 'Visual language',
      title: ['Neon', 'on ink.'],
      intro: 'Tap a colour to copy it.',
      block: {
        type: 'system',
        swatches: [
          { hex: '#0E0C19', name: 'Ink', role: 'Background' },
          { hex: '#302E5F', name: 'Indigo', role: 'Home, surfaces' },
          { hex: '#732A4C', name: 'Plum', role: 'Health, music' },
          { hex: '#684A78', name: 'Lavender', role: 'Messages' },
          { hex: '#57BA68', name: 'Mint', role: 'Confirmations' },
        ],
        typography: [
          { role: 'Data', sample: '72 BPM', size: 48, weight: 700 },
          { role: 'Title', sample: 'HEART RATE', size: 28, weight: 700, spacing: 0.04 },
          { role: 'Label', sample: 'Status · Normal', size: 18, weight: 500 },
          { role: 'Caption', sample: 'FAVORITE', size: 13, weight: 600, spacing: 0.08 },
        ],
        kit: {
          ground: '#0E0C19',
          surface: '#302E5F',
          ink: '#FFFFFF',
          muted: '#A9A6C9',
          primary: '#57BA68',
          onPrimary: '#0E0C19',
          radius: 24,
          button: 'Send',
          ghost: 'Cancel',
          chips: ['Music', 'Messages', 'Camera', 'Health'],
          field: 'Hold to record',
          card: { meta: 'Heart rate', title: 'Zone: Resting', value: '72 BPM' },
        },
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
        text: 'Designing for the wrist was an exercise in restraint. With so little space, every element had to justify itself, and I learned to treat colour, shape and position as information rather than decoration.',
        next: [
          'Watch-face complications for heart rate, weather and the next event.',
          'Haptic patterns that tell notifications apart without looking.',
          'An always-on mode with dimmed colours.',
          'Testing tap accuracy while walking and running.',
        ],
      },
    },
  ],
}
