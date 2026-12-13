import { cookingGameMedia as media } from '../media/cooking-game'
import type { ProjectShowcase } from '../types'

const start = {
  ...media.start,
  alt: 'Yalla Cook start screen with Play and Help buttons in a warm kitchen',
  caption: 'Start',
}
const menu = {
  ...media.menu,
  alt: 'Open menu book listing main dishes, desserts and juices',
  caption: 'Menu book',
}
const ingredients = {
  ...media.ingredients,
  alt: 'Ingredients card for a pasta dish with a Go Shopping button',
  caption: 'Ingredients',
}
const pantry = {
  ...media.pantry,
  alt: 'Pantry shelves stocked with ingredients and a basket ready for cooking',
  caption: 'Pantry',
}
const cooking = {
  ...media.cooking,
  alt: 'Pasta cooking in a pan on the stove with the prompt Put some spices',
  caption: 'Cooking',
}
const result = {
  ...media.result,
  alt: 'Finished pasta dish with three stars and the message Voila, your dish is ready',
  caption: 'Result',
}
const laptop = {
  ...media.mockupLaptop,
  alt: 'Yalla Cook title screen with Play and Help buttons, shown on a laptop in a warm kitchen',
  caption: 'Title screen on a laptop',
  device: true,
}

export const cookingGameShowcase: ProjectShowcase = {
  slug: 'cooking-game',
  copy: {
    summary: 'Yalla Cook, a cooking game where players pick a dish, gather the ingredients and cook it step by step.',
    description:
      'Yalla Cook turns a recipe into a short game. Players open a menu book of main dishes, desserts and juices, memorise the ingredients, shop for them from the pantry shelves, then cook while the game prompts each step, ending with a star rating. Everything happens in one warm, illustrated kitchen, where wooden signs and parchment cards make the instructions feel part of the world.',
    objectives: 'Make following a recipe playful, with clear steps and instant feedback.',
    audience: 'Casual players who enjoy short, relaxed games.',
    role: 'Game UI/UX design',
    deliverables: ['Start screen', 'Menu book', 'Ingredients card', 'Pantry', 'Cooking steps', 'Results screen'],
  },
  stage: {
    type: 'device',
    device: 'laptop',
    ratio: media.start.width / media.start.height,
    motion: 'playful',
    screens: [
      { image: start, label: 'Start' },
      { image: menu, label: 'Menu book' },
      { image: ingredients, label: 'Ingredients' },
      { image: pantry, label: 'Pantry' },
      { image: cooking, label: 'Cooking' },
      { image: result, label: 'Result' },
    ],
  },
  gallery: [laptop, start, menu, ingredients, pantry, cooking, result],
  features: [
    { title: 'Menu book', detail: 'Main dishes, desserts and juices' },
    { title: 'Memory challenge', detail: '“Remember this well!”' },
    { title: 'Pantry shopping', detail: 'Pick the right ingredients' },
    { title: 'Guided cooking', detail: 'One prompt at a time' },
    { title: 'Star rating', detail: 'Up to three stars per dish' },
  ],
  blocks: [
    {
      type: 'device',
      device: 'landscape',
      heading: {
        label: 'The game',
        title: ['A kitchen', 'in your hands.'],
        intro: 'One dish from start to finish. Scroll to play through the screens in order.',
      },
      screens: [start, menu, ingredients, pantry, cooking, result],
    },
    {
      type: 'flow',
      heading: {
        label: 'Game loop',
        title: ['Read, shop,', 'cook, repeat.'],
        intro: 'Every dish follows the same short loop, so players learn it once and enjoy it every time.',
      },
      steps: [
        { label: 'Play', detail: 'Start from the kitchen.', image: start },
        { label: 'Choose a dish', detail: 'Browse the menu book.', image: menu },
        { label: 'Remember', detail: 'Study the ingredients card.', image: ingredients },
        { label: 'Shop', detail: 'Fill the basket from the shelves.', image: pantry },
        { label: 'Cook', detail: 'Follow each prompt at the stove.', image: cooking },
        { label: 'Score', detail: 'Earn up to three stars.', image: result },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Warm wood,', 'golden light.'],
        intro: 'Sampled from the kitchen scenes: browns and honey tones that make the game feel cosy.',
      },
      swatches: [
        { hex: '#421B07', name: 'Ember', role: 'Shadows and wood' },
        { hex: '#9E6A33', name: 'Clay', role: 'Shelves and frames' },
        { hex: '#C59151', name: 'Caramel', role: 'Panels and signs' },
        { hex: '#ECBE6F', name: 'Honey', role: 'Buttons and stars' },
        { hex: '#EED0A2', name: 'Parchment', role: 'Cards and menus' },
      ],
    },
  ],
}
