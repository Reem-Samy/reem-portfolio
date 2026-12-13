import { cookingGameMedia as media } from '../../showcase/media/cooking-game'
import type { CaseStudy, Wireframe } from '../types'

const start = { ...media.start, alt: 'Yalla Cook start screen with Play and Help buttons in a warm kitchen' }
const menu = { ...media.menu, alt: 'Menu book with main dishes, desserts and juices' }
const ingredients = { ...media.ingredients, alt: 'Ingredients card asking the player to remember the recipe' }
const pantry = { ...media.pantry, alt: 'Pantry shelves where the player picks ingredients' }
const cooking = { ...media.cooking, alt: 'Cooking step at the stove with a prompt' }
const result = { ...media.result, alt: 'Results screen with a star rating' }

const startWire: Wireframe = {
  name: 'Start',
  device: 'browser',
  ratio: media.start.width / media.start.height,
  ground: '#efe7da',
  items: [
    { k: 'circle', x: 84, y: 5, w: 4.5, h: 7 },
    { k: 'circle', x: 90, y: 5, w: 4.5, h: 7 },
    { k: 'image', x: 33, y: 9, w: 34, h: 38 },
    { k: 'button', x: 41.5, y: 61.5, w: 16.5, h: 8 },
    { k: 'button', x: 41.5, y: 72, w: 16.5, h: 8 },
  ],
}

const ingredientsWire: Wireframe = {
  name: 'Remember the ingredients',
  device: 'browser',
  ratio: media.ingredients.width / media.ingredients.height,
  ground: '#efe7da',
  items: [
    { k: 'circle', x: 84, y: 5, w: 5, h: 8 },
    { k: 'circle', x: 90, y: 5, w: 5, h: 8 },
    { k: 'card', x: 27, y: 4, w: 45, h: 90 },
    { k: 'icon', x: 40, y: 6, w: 6, h: 9 },
    { k: 'icon', x: 47, y: 6, w: 6, h: 9 },
    { k: 'icon', x: 54, y: 6, w: 6, h: 9 },
    { k: 'button', x: 32, y: 17, w: 35, h: 10 },
    { k: 'text', x: 41, y: 30.5, w: 17, h: 2.5, n: 1 },
    { k: 'card', x: 31.5, y: 34, w: 36, h: 44 },
    { k: 'icon', x: 34, y: 37, w: 4, h: 5 },
    { k: 'icon', x: 34, y: 44.5, w: 4, h: 5 },
    { k: 'icon', x: 34, y: 52, w: 4, h: 5 },
    { k: 'icon', x: 34, y: 59.5, w: 4, h: 5 },
    { k: 'icon', x: 34, y: 67, w: 4, h: 5 },
    { k: 'text', x: 39, y: 37, w: 11, h: 35, n: 5 },
    { k: 'icon', x: 54, y: 37, w: 4, h: 5 },
    { k: 'icon', x: 54, y: 44.5, w: 4, h: 5 },
    { k: 'icon', x: 54, y: 52, w: 4, h: 5 },
    { k: 'text', x: 59, y: 37, w: 6, h: 20, n: 3 },
    { k: 'button', x: 39.5, y: 80.5, w: 21, h: 7 },
    { k: 'card', x: 69.5, y: 18, w: 5, h: 8 },
    { k: 'card', x: 69.5, y: 28, w: 5, h: 7 },
  ],
}

export const study: CaseStudy = {
  slug: 'cooking-game',
  accent: '#ECBE6F',
  hero: {
    title: ['Recipes,', 'but playful.'],
    lede: 'How I designed Yalla Cook, a cooking game that turns following a recipe into a short, satisfying loop: remember, shop, cook and score.',
    image: pantry,
  },
  facts: [
    { label: 'Role', value: 'Game UI/UX design' },
    { label: 'Genre', value: 'Casual cooking game' },
    { label: 'Screens', value: '6, from start to score' },
    { label: 'Focus', value: 'Game loop and diegetic UI' },
  ],
  chapters: [
    {
      id: 'overview',
      nav: 'Overview',
      kicker: 'The idea',
      title: ['A recipe', 'with a pulse.'],
      block: {
        type: 'statement',
        text: 'Following a recipe is a list of instructions. Playing a game is a series of small wins. Yalla Cook sits between the two: every step of a real recipe becomes a moment of play, with instant feedback and a reason to try again.',
        accent: ['instructions.', 'wins.', 'again.'],
      },
    },
    {
      id: 'loop',
      nav: 'Core loop',
      kicker: 'Game design',
      title: ['Read, shop,', 'cook, repeat.'],
      intro: 'The whole game rests on one loop. Scroll to travel around it, or tap a step.',
      tone: 'deep',
      block: {
        type: 'loop',
        core: 'One dish, five steps',
        steps: [
          { title: 'Choose', detail: 'Open the menu book and pick a main dish, a dessert or a juice. Choice gives the player ownership of the round.' },
          { title: 'Remember', detail: 'The ingredients card says “remember this well!” before it disappears. A light memory challenge adds tension without punishing anyone.' },
          { title: 'Shop', detail: 'Pick the right ingredients from the pantry shelves. This is where memory is tested and mistakes become visible.' },
          { title: 'Cook', detail: 'Follow the prompts at the stove, one step at a time, so the recipe is never overwhelming.' },
          { title: 'Score', detail: 'Up to three stars. The rating closes the loop and invites another try or a new dish.' },
        ],
      },
    },
    {
      id: 'players',
      nav: 'Player profiles',
      kicker: 'Who it’s for',
      title: ['Players who', 'want to unwind.'],
      block: {
        type: 'personas',
        note: 'Player archetypes for the brief’s audience, casual players who enjoy short, relaxed games.',
        personas: [
          {
            name: 'Laila Mahmoud',
            role: 'Casual player, plays on breaks',
            quote: 'I want a game I can finish in five minutes and feel good about.',
            goals: ['Short sessions with a clear end', 'A sense of progress'],
            frustrations: ['Timers that feel stressful', 'Long tutorials'],
            needs: 'A loop that is understood in one round, with gentle feedback.',
          },
          {
            name: 'Omar Tarek',
            role: 'Curious home cook, learning recipes',
            quote: 'If it teaches me what goes into a dish, even better.',
            goals: ['Discover dishes', 'Remember ingredients'],
            frustrations: ['Games with no connection to real cooking'],
            needs: 'Real ingredients and real steps, presented playfully.',
          },
        ],
      },
    },
    {
      id: 'journey',
      nav: 'Player journey',
      kicker: 'Player journey',
      title: ['Tension,', 'then reward.'],
      intro: 'A good round has rhythm. Mapping excitement across the screens showed where to add a little pressure and where to let the player breathe.',
      block: {
        type: 'journey',
        curve: 'Excitement',
        stages: [
          { stage: 'Start', doing: 'Lands in the warm kitchen and taps Play.', thinking: 'This looks cosy.', level: 0, opportunity: 'A welcoming scene and only two buttons: Play and Help.' },
          { stage: 'Choose', doing: 'Flips through the menu book.', thinking: 'What should I cook?', level: 0.8, opportunity: 'Illustrated dishes in three tabs: mains, desserts and juices.' },
          { stage: 'Remember', doing: 'Studies the ingredients card.', thinking: 'Spaghetti, tomato, garlic… got it.', level: 1.4, opportunity: 'A playful warning that raises the stakes.' },
          { stage: 'Shop', doing: 'Picks items from the shelves.', thinking: 'Was it basil or parsley?', level: 1.8, opportunity: 'Peak tension, eased by a clear basket and clear feedback.' },
          { stage: 'Cook', doing: 'Follows prompts at the stove.', thinking: 'Almost there.', level: 1, opportunity: 'One prompt at a time to slow the pace.' },
          { stage: 'Score', doing: 'Sees the star rating.', thinking: 'Three stars! One more?', level: 2, opportunity: 'A celebratory result with an obvious way to play again.' },
        ],
      },
    },
    {
      id: 'wireframes',
      nav: 'Wireframes',
      kicker: 'Structure first',
      title: ['Layouts that', 'feel like props.'],
      intro: 'Every panel was planned as an object in the kitchen, like a wooden sign or a recipe card, rather than a menu laid on top of the scene.',
      tone: 'paper',
      block: { type: 'wireframes', frames: [startWire, ingredientsWire] },
    },
    {
      id: 'card',
      nav: 'Wireframe to UI',
      kicker: 'Wireframe to final',
      title: ['The card', 'to remember.'],
      intro: 'Scroll to wipe the ingredients wireframe into the illustrated final screen.',
      block: {
        type: 'reveal',
        wireframe: ingredientsWire,
        image: ingredients,
        notes: [
          { x: 36, y: 40, title: 'Picture and word', detail: 'Each ingredient pairs an illustration with its name.' },
          { x: 47, y: 10, title: 'Stars on top', detail: 'The goal of the round, visible from the first second.' },
          { x: 52, y: 31, title: 'A playful warning', detail: '“Remember this well!” sets up the challenge.' },
          { x: 58, y: 84, title: 'One way forward', detail: 'A single glossy Go Shopping button.' },
          { x: 90, y: 9, title: 'Settings and pause', detail: 'Always in the corner, never in the way.' },
        ],
      },
    },
    {
      id: 'mood',
      nav: 'Visual direction',
      kicker: 'Visual direction',
      title: ['Warm wood,', 'golden light.'],
      intro: 'The world sets the tone: an evening kitchen lit by warm lamps, with wood, parchment and honey-coloured buttons.',
      tone: 'deep',
      block: {
        type: 'moodboard',
        images: [start, menu, cooking, result, pantry],
        words: ['Cosy', 'Golden hour', 'Hand-made', 'Playful', 'Inviting'],
        colors: ['#421B07', '#9E6A33', '#C59151', '#ECBE6F', '#EED0A2'],
      },
    },
    {
      id: 'decisions',
      nav: 'Decisions',
      kicker: 'Design rationale',
      title: ['Why it plays', 'like this.'],
      block: {
        type: 'decisions',
        items: [
          {
            title: 'Interface as part of the world',
            decision: 'Menus are wooden signs, recipe cards and a menu book on the counter.',
            reason: 'When the interface belongs to the scene, the player stays immersed instead of switching between a game and a form.',
            tradeoff: 'Illustrated panels take more production time than flat UI, and text has to be checked for legibility on textured paper.',
          },
          {
            title: 'Memory, not a stopwatch',
            decision: 'The challenge comes from remembering ingredients, not from racing a clock.',
            reason: 'It keeps the game relaxed for casual players while still asking something of them.',
          },
          {
            title: 'One prompt at a time',
            decision: 'Cooking steps appear one by one at the stove.',
            reason: 'A recipe shown all at once is a wall of text. Step by step, it becomes a rhythm.',
          },
          {
            title: 'Big, glossy buttons',
            decision: 'Primary actions are rounded honey buttons with bold labels.',
            reason: 'They read instantly against busy illustrations and are comfortable to tap.',
          },
        ],
      },
    },
    {
      id: 'system',
      nav: 'Design system',
      kicker: 'UI kit',
      title: ['Honey,', 'clay, parchment.'],
      intro: 'Tap a colour to copy it.',
      tone: 'deep',
      block: {
        type: 'system',
        swatches: [
          { hex: '#421B07', name: 'Ember', role: 'Shadows, wood' },
          { hex: '#9E6A33', name: 'Clay', role: 'Shelves, frames' },
          { hex: '#C59151', name: 'Caramel', role: 'Panels, signs' },
          { hex: '#ECBE6F', name: 'Honey', role: 'Buttons, stars' },
          { hex: '#EED0A2', name: 'Parchment', role: 'Cards, menus' },
        ],
        typography: [
          { role: 'Title', sample: 'Ingredients', size: 44, weight: 700 },
          { role: 'Button', sample: 'Go Shopping', size: 26, weight: 800 },
          { role: 'Prompt', sample: 'remember this well !', size: 18, weight: 700 },
          { role: 'Body', sample: 'Spaghetti Pasta · Tomato Paste · Garlic', size: 16, weight: 500 },
        ],
        kit: {
          ground: '#EED0A2',
          surface: '#F6E3C2',
          ink: '#421B07',
          muted: '#9E6A33',
          primary: '#ECBE6F',
          onPrimary: '#421B07',
          radius: 22,
          button: 'Go Shopping',
          ghost: 'Help',
          chips: ['Main dishes', 'Desserts', 'Juices'],
          field: 'Basket: 3 of 8',
          card: { meta: 'Result', title: 'Spaghetti', value: '★★★' },
        },
      },
    },
    {
      id: 'reflection',
      nav: 'Reflection',
      kicker: 'Looking back',
      title: ['What I', 'took away.'],
      block: {
        type: 'reflection',
        text: 'Yalla Cook taught me that in games, the interface is part of the fun. Every screen had two jobs: to explain what to do next, and to make doing it feel good.',
        next: [
          'A recipe collection that unlocks new dishes as players earn stars.',
          'Gentle hints in the pantry after a wrong pick.',
          'Arabic localisation, to match the game’s name and audience.',
          'Playtesting with casual players to tune the memory challenge.',
        ],
      },
    },
  ],
}
