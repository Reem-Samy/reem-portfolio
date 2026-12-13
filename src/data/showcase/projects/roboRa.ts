import { roboRaMedia as media } from '../media/robo-ra'
import type { ProjectShowcase } from '../types'

const loading = { ...media.loading, alt: 'ROBO-RA logo with a gold winged frame above a loading bar', caption: 'Loading' }
const title = {
  ...media.title,
  alt: 'ROBO-RA title screen in a temple lab with a Play button, level progress and stars',
  caption: 'Title',
}
const puzzle = {
  ...media.storyPuzzle,
  alt: 'The robot facing a glowing puzzle panel of hieroglyph tiles',
  caption: 'Story, the puzzle appears',
}
const memory = {
  ...media.storyMemory,
  alt: 'Matching hieroglyph cards restoring pieces of a glowing memory board',
  caption: 'Story, memory returns',
}
const hope = {
  ...media.storyHope,
  alt: 'The robot waving beside a Start button',
  caption: 'Story, ready to begin',
}
const gameplay = {
  ...media.gameplay,
  alt: 'Card-matching board with lives, a timer and the robot saying I trust you will restore my memory',
  caption: 'Game board',
}
const win = {
  ...media.winPhone,
  alt: 'You Win screen with three stars, score, moves and time, shown on a phone',
  caption: 'You win',
}

export const roboRaShowcase: ProjectShowcase = {
  slug: 'robo-ra',
  copy: {
    summary: 'ROBO-RA, a mobile memory game about a pharaoh-styled robot rebuilding its lost memory.',
    description:
      'ROBO-RA is a card-matching game wrapped in a story. A small robot in pharaonic gold wakes in a temple lab with no memory. Every matched pair of hieroglyph cards restores a piece of it, and with each level it grows more confident. The interface comes from the same world: gold frames, lapis glows and carved stone make the HUD, buttons and story cards feel like temple artefacts rather than a menu laid on top.',
    objectives: 'Make a memory game feel like an adventure, using story to give every round a reason.',
    audience: 'Mobile players who enjoy puzzle games and stories set in ancient Egypt.',
    role: 'Game UI/UX design',
    deliverables: ['Loading screen', 'Title screen', 'Story sequence', 'Game board', 'Win screen'],
  },
  preview: title,
  cover: gameplay,
  stage: {
    type: 'device',
    device: 'phone',
    ratio: media.title.width / media.title.height,
    motion: 'arcade',
    screens: [
      { image: loading, label: 'Loading' },
      { image: title, label: 'Title screen' },
      { image: puzzle, label: 'Story: the puzzle' },
      { image: memory, label: 'Story: memory returns' },
      { image: hope, label: 'Story: ready to begin' },
      { image: gameplay, label: 'Game board' },
    ],
  },
  gallery: [loading, title, puzzle, memory, hope, gameplay, win],
  features: [
    { title: 'Story-led levels', detail: 'Each level restores a memory' },
    { title: 'Hieroglyph cards', detail: 'Ankh, Eye of Horus, scarab and more' },
    { title: 'Lives and timer', detail: 'Two lives, one clock' },
    { title: 'Hints and reshuffle', detail: 'Help when a board gets stuck' },
    { title: 'Three-star scoring', detail: 'Score, moves and time' },
  ],
  blocks: [
    {
      type: 'storyboard',
      heading: {
        label: 'Storyboard',
        title: ['A robot', 'who forgot.'],
        intro: 'The story in the game’s own words, told across three illustrated scenes.',
      },
      panels: [
        {
          image: puzzle,
          text: 'As the robot struggles to understand the situation, a glowing puzzle interface appears nearby. The symbols begin to light up softly, as if guiding it.',
        },
        {
          image: memory,
          text: 'Through a matching cards game, pieces of memory start to come back. With each correct match, a small part of the robot’s memory is restored.',
        },
        {
          image: hope,
          text: 'By solving the puzzles and completing levels, the robot slowly rebuilds its memory, and becomes more confident and hopeful, knowing it is not alone.',
        },
      ],
    },
    {
      type: 'device',
      device: 'landscape',
      heading: {
        label: 'The game',
        title: ['Played', 'sideways.'],
        intro: 'Designed for a phone held in landscape, from the first loading bar to the board itself.',
      },
      screens: [loading, title, gameplay],
    },
    {
      type: 'flow',
      heading: {
        label: 'Player journey',
        title: ['Five steps', 'to a memory.'],
      },
      steps: [
        { label: 'Load', detail: 'The winged logo sets the tone.', image: loading },
        { label: 'Start', detail: 'Progress and stars at a glance.', image: title },
        { label: 'Story', detail: 'Why the robot needs you.', image: puzzle },
        { label: 'Match', detail: 'Two lives and a timer.', image: gameplay },
        { label: 'Win', detail: 'Stars, score and the next level.', image: win },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Gold, lapis', 'and stone.'],
        intro: 'Sampled from the game: temple gold for anything you can press, lapis blue for what glows.',
      },
      swatches: [
        { hex: '#081419', name: 'Tomb', role: 'Backgrounds' },
        { hex: '#403824', name: 'Sandstone', role: 'Walls and panels' },
        { hex: '#7D5018', name: 'Bronze', role: 'Frames and borders' },
        { hex: '#E1AF47', name: 'Gold', role: 'Buttons and titles' },
        { hex: '#00B0E0', name: 'Lapis glow', role: 'Gems, eyes and highlights' },
      ],
    },
  ],
}
