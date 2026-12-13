import { smartWatchMedia as media } from '../media/smart-watch'
import type { ProjectShowcase } from '../types'

const home = {
  ...media.home,
  alt: 'Watch home screen with apps arranged in a ring around a central Home button',
  caption: 'Home',
}
const favorites = {
  ...media.favorites,
  alt: 'Favourites screen with Music, Messages, Camera and Health tiles',
  caption: 'Favourites',
}
const controlCenter = {
  ...media.controlCenter,
  alt: 'Control centre with Wi-Fi, Bluetooth, flashlight, focus, sound and brightness toggles',
  caption: 'Control centre',
}
const heartRate = {
  ...media.heartRate,
  alt: 'Heart rate screen reading 72 beats per minute, status normal, resting zone',
  caption: 'Heart rate',
}
const workouts = {
  ...media.workouts,
  alt: 'Workouts list with running, cycling, strength, swimming, hiking and HIIT',
  caption: 'Workouts',
}
const voice = {
  ...media.voiceMessage,
  alt: 'Voice message screen with a glowing microphone button',
  caption: 'Voice message',
}
const sent = {
  ...media.messageSent,
  alt: 'Message sent confirmation with a green check and a Delivered label',
  caption: 'Message sent',
}
const volume = {
  ...media.volume,
  alt: 'Volume screen with a dial at 65 and preset buttons',
  caption: 'Volume',
}
const notifications = {
  ...media.notifications,
  alt: 'Watch face at 21:43 with message and meeting notifications and a priority alerts toggle',
  caption: 'Notifications',
}

const onWatch = (screen: { alt: string; caption: string }, image: (typeof media)[keyof typeof media]) => ({
  ...image,
  alt: `${screen.alt}, on a smartwatch`,
  caption: screen.caption,
  device: true,
})

const homeWatch = onWatch(home, media.mockupHome)
const favoritesWatch = onWatch(favorites, media.mockupFavorites)
const controlCenterWatch = onWatch(controlCenter, media.mockupControlCenter)
const heartRateWatch = onWatch(heartRate, media.mockupHeartRate)
const workoutsWatch = onWatch(workouts, media.mockupWorkouts)
const voiceWatch = onWatch(voice, media.mockupVoiceMessage)
const sentWatch = onWatch(sent, media.mockupMessageSent)
const volumeWatch = onWatch(volume, media.mockupVolume)
const notificationsWatch = onWatch(notifications, media.mockupNotifications)

const grid = {
  ...media.mockupGrid,
  alt: 'Nine smartwatch mockups in a three by three grid, from the home screen to notifications',
  caption: 'All nine screens',
  device: true,
}

const watchScreens = [notifications, home, favorites, controlCenter, heartRate, workouts, voice, sent, volume]
const watchMockups = [
  notificationsWatch,
  homeWatch,
  favoritesWatch,
  controlCenterWatch,
  heartRateWatch,
  workoutsWatch,
  voiceWatch,
  sentWatch,
  volumeWatch,
]

export const smartWatchShowcase: ProjectShowcase = {
  slug: 'smart-watch',
  copy: {
    summary: 'A smartwatch interface for apps, health, workouts, messages and quick settings.',
    description:
      'A set of watch screens designed for a small, glanceable display. The home screen arranges the apps in a ring around a central button, favourites put music, messages, camera and health one tap away, and the control centre gathers the everyday toggles. Health and fitness get their own space, with a live heart-rate ring and six workout types, while messaging runs from a voice note to a delivered confirmation. Each app keeps its own neon colour against a dark ground, so it can be recognised before it is read.',
    objectives: 'Fit everyday tasks onto a small screen without losing clarity or touch comfort.',
    audience: 'Smartwatch wearers who check their wrist in short, frequent moments.',
    role: 'UI/UX design',
    deliverables: ['Home', 'Favourites', 'Control centre', 'Heart rate', 'Workouts', 'Messaging', 'Volume', 'Notifications'],
  },
  preview: grid,
  cover: heartRateWatch,
  stage: { type: 'watch', screens: watchScreens, posters: watchMockups },
  gallery: [
    grid,
    homeWatch,
    favoritesWatch,
    controlCenterWatch,
    heartRateWatch,
    workoutsWatch,
    voiceWatch,
    sentWatch,
    volumeWatch,
    notificationsWatch,
  ],
  features: [
    { title: 'Ring home screen', detail: 'Eight apps around one button' },
    { title: 'Health', detail: 'Live heart rate with status and zone' },
    { title: 'Workouts', detail: 'Six activity types' },
    { title: 'Voice messages', detail: 'Record, send, delivered' },
    { title: 'Control centre', detail: 'Toggles and brightness' },
  ],
  blocks: [
    {
      type: 'wall',
      heading: {
        label: 'The collection',
        title: ['Nine screens,', 'one wrist.'],
        intro: 'Every screen on the watch, from the home ring to the notification face. Each app keeps its own glow against the dark case.',
      },
      images: [homeWatch, favoritesWatch, controlCenterWatch, heartRateWatch, workoutsWatch, voiceWatch, sentWatch, volumeWatch, notificationsWatch],
    },
    {
      type: 'flow',
      heading: {
        label: 'Task flow',
        title: ['Reply without', 'reaching for a phone.'],
      },
      steps: [
        { label: 'Notification', detail: 'A message arrives on the watch face.', image: notificationsWatch },
        { label: 'Favourites', detail: 'Messages is one tap away.', image: favoritesWatch },
        { label: 'Record', detail: 'Hold the microphone to speak.', image: voiceWatch },
        { label: 'Delivered', detail: 'A clear confirmation, then back to the day.', image: sentWatch },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Neon', 'on ink.'],
        intro: 'Sampled from the screens. Every app has its own colour, so you can tell them apart at a glance.',
      },
      swatches: [
        { hex: '#0E0C19', name: 'Ink', role: 'Background' },
        { hex: '#302E5F', name: 'Indigo', role: 'Home and surfaces' },
        { hex: '#732A4C', name: 'Plum', role: 'Health and music' },
        { hex: '#684A78', name: 'Lavender', role: 'Messages' },
        { hex: '#57BA68', name: 'Mint', role: 'Confirmations' },
      ],
    },
  ],
}
