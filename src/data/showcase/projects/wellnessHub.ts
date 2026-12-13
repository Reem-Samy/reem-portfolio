import { wellnessHubMedia as media } from '../media/wellness-hub'
import type { ProjectShowcase } from '../types'

const screens = {
  splash: {
    alt: 'MindFlow splash screen with a cloud and heart logo and the line Breath, Reflect, Heal',
    caption: 'Splash',
  },
  welcome: {
    alt: 'Onboarding screen, Welcome to MindFlow, over a photo of a smiling woman',
    caption: 'Welcome',
  },
  feelings: {
    alt: 'Onboarding screen, Understand your feelings, over a close portrait',
    caption: 'Understand your feelings',
  },
  support: {
    alt: 'Onboarding screen, Find your support, with a Let’s Start button',
    caption: 'Find your support',
  },
  mood: {
    alt: 'How is your mood today screen with a row of emoji faces',
    caption: 'Mood check-in',
  },
  login: {
    alt: 'Login screen with username, password, fingerprint and face sign-in options',
    caption: 'Log in',
  },
  home: {
    alt: 'Home screen with a mood picker, daily affirmations, videos and soundtracks',
    caption: 'Home',
  },
  explore: {
    alt: 'Explore screen with breathing exercises, meditation, calming sounds and other activities',
    caption: 'Explore',
  },
}

const phone = (key: keyof typeof screens, image: (typeof media)[keyof typeof media]) => ({
  ...image,
  alt: `${screens[key].alt}, shown on a phone`,
  caption: screens[key].caption,
  device: true,
})

const splash = phone('splash', media.phoneSplash)
const welcome = phone('welcome', media.phoneWelcome)
const feelings = phone('feelings', media.phoneFeelings)
const support = phone('support', media.phoneSupport)
const mood = phone('mood', media.phoneMood)
const login = phone('login', media.phoneLogin)
const home = phone('home', media.phoneHome)
const explore = phone('explore', media.phoneExplore)
const homeScreen = { ...media.home, ...screens.home }

export const wellnessHubShowcase: ProjectShowcase = {
  slug: 'wellness-hub',
  preview: homeScreen,
  cover: home,
  stage: {
    type: 'phone',
    frames: [splash, welcome, feelings, support, mood, login, home, explore],
    screen: { top: 2.13, right: 4.8, bottom: 2.35, left: 4.8, radiusX: 8.43, radiusY: 4.26 },
  },
  gallery: [splash, welcome, feelings, support, mood, login, home, explore],
  features: [
    { title: 'Mood check-in', detail: 'Angry, sad, neutral, happy or excited' },
    { title: 'Daily affirmations', detail: 'A message for you each day' },
    { title: 'Guided videos', detail: 'Breathing and relaxation' },
    { title: 'Calm activities', detail: 'Meditation, sounds and creative outlets' },
    { title: 'Journal & insights', detail: 'Always in the tab bar' },
  ],
  blocks: [
    {
      type: 'phones',
      heading: {
        label: 'Meet MindFlow',
        title: ['Breathe. Reflect.', 'Heal.'],
        intro:
          'The wellness concept took shape as MindFlow, a mobile app for tracking mood, easing stress and taking small steps toward feeling better.',
      },
      screens: [welcome, splash, home, explore, mood],
    },
    {
      type: 'flow',
      heading: {
        label: 'User flow',
        title: ['A gentle', 'first five minutes.'],
        intro: 'From the first launch to the home screen, mapped from the final designs.',
      },
      steps: [
        { label: 'Splash', detail: 'Breath, reflect, heal.', image: splash },
        { label: 'Welcome', detail: 'What MindFlow is for.', image: welcome },
        { label: 'Feelings', detail: 'Tools to manage stress.', image: feelings },
        { label: 'Support', detail: 'Let’s start.', image: support },
        { label: 'Mood', detail: 'How are you today?', image: mood },
        { label: 'Log in', detail: 'Password, fingerprint or face.', image: login },
        { label: 'Home', detail: 'Affirmations, videos and sounds.', image: home },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Soft lavender,', 'quiet light.'],
        intro: 'Sampled from the screens: calm purples and airy whites, with one warm accent for affirmations.',
      },
      swatches: [
        { hex: '#6B4DA4', name: 'Violet', role: 'Buttons and tab bar' },
        { hex: '#A185CE', name: 'Lavender', role: 'Logo and highlights' },
        { hex: '#D7D5F7', name: 'Lilac', role: 'Backgrounds' },
        { hex: '#E9EDFD', name: 'Mist', role: 'Cards and fields' },
        { hex: '#D13662', name: 'Rose', role: 'Affirmation cards' },
      ],
    },
  ],
}
