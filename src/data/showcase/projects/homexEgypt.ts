import { homexEgyptMedia as media } from '../media/homex-egypt'
import type { ProjectShowcase } from '../types'

const popup = {
  ...media.homePopup,
  alt: 'Homex Egypt home page with a pop-up announcing the exhibition dates and a Book Now button',
  caption: 'Home, with the launch announcement',
}
const exhibitors = {
  ...media.exhibitors,
  alt: 'Our Exhibitors page with a search field over a furnished living room',
  caption: 'Exhibitors',
}
const about = {
  ...media.about,
  alt: 'About Homex Egypt section beside a photo of an exhibition stand',
  caption: 'About the exhibition',
}
const booking = {
  ...media.booking,
  alt: 'Book Your Visit form with name, contact details, city, tickets, date and interest categories',
  caption: 'Book your visit',
}
const arabic = {
  ...media.homeArabic,
  alt: 'Arabic version of the Homex Egypt hero with a search bar and category filters',
  caption: 'Arabic home',
}
const arabicFull = {
  ...media.homeArabicFull,
  alt: 'The full Arabic Homex Egypt home page, from the hero to the exhibition gallery',
  caption: 'Arabic home page, full length',
}

export const homexEgyptShowcase: ProjectShowcase = {
  slug: 'homex-egypt',
  excludeRemoteMedia: ['Object.png', 'Object-1.png', 'Object-2.png'],
  stage: {
    type: 'device',
    device: 'laptop',
    ratio: media.homePopup.width / media.homePopup.height,
    motion: 'gallery',
    screens: [
      { image: popup, label: 'Home' },
      { image: exhibitors, label: 'Exhibitors' },
      { image: about, label: 'About', fill: '#ece3d6' },
      { image: booking, label: 'Booking' },
      { image: arabicFull, label: 'Arabic home page', fill: '#efe4d5' },
    ],
  },
  gallery: [popup, exhibitors, about, booking, arabic, arabicFull],
  features: [
    { title: 'Event details & schedule' },
    { title: 'Exhibitors directory' },
    { title: 'Online booking' },
    { title: 'Categories', detail: 'Bathroom, kitchen, doors and more' },
    { title: 'Event information' },
  ],
  blocks: [
    {
      type: 'laptop',
      label: 'homex.eg',
      image: arabicFull,
      heading: {
        label: 'The website',
        title: ['Two languages,', 'one layout.'],
        intro:
          'The site was designed in English and Arabic from the start. The Arabic home page mirrors the layout right to left, keeping the same rhythm of hero, story and gallery.',
      },
    },
    {
      type: 'flow',
      heading: {
        label: 'User flow',
        title: ['From first look', 'to booked visit.'],
        intro: 'The journey a visitor takes, mapped from the final screens.',
      },
      steps: [
        { label: 'Land on the home page', detail: 'A pop-up announces the dates and offers Book Now.', image: popup },
        { label: 'Browse exhibitors', detail: 'Search the brands taking part in the show.', image: exhibitors },
        { label: 'Learn about the show', detail: 'What Homex is and who it brings together.', image: about },
        { label: 'Book a visit', detail: 'Pick a date, tickets and the categories to explore.', image: booking },
      ],
    },
    {
      type: 'deck',
      heading: {
        label: 'The screens',
        title: ['Every page,', 'side by side.'],
        intro: 'Warm neutrals and real interiors keep the focus on the products on show.',
      },
      screens: [popup, exhibitors, about, booking],
    },
    {
      type: 'sitemap',
      heading: {
        label: 'Information architecture',
        title: ['How the site', 'is organised.'],
        intro: 'Five pages in the main navigation, with sign-in and a language switch always within reach.',
      },
      root: 'Homex Egypt',
      branches: [
        { label: 'Home', children: ['Exhibition dates', 'Exhibition gallery'] },
        { label: 'Exhibitors', children: ['Search exhibitors'] },
        { label: 'About', children: ['The exhibition story'] },
        { label: 'Booking', children: ['Visit booking form'] },
        { label: 'Contact' },
        { label: 'Login · EN / AR' },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Materials', 'of a home.'],
        intro: 'Sampled from the final screens: sand, walnut and oak, the tones of the finishes on show.',
      },
      swatches: [
        { hex: '#ECE3D6', name: 'Sand', role: 'Page background' },
        { hex: '#8A5B35', name: 'Walnut', role: 'Buttons and calls to action' },
        { hex: '#B9956C', name: 'Oak', role: 'Highlights' },
        { hex: '#22211D', name: 'Charcoal', role: 'Navigation and headings' },
        { hex: '#766E65', name: 'Taupe', role: 'Secondary text' },
        { hex: '#FFFFFF', name: 'White', role: 'Cards and forms' },
      ],
    },
    {
      type: 'audience',
      heading: {
        label: 'Who it’s for',
        title: ['Designed for', 'four visitors.'],
      },
      groups: [
        { title: 'Homeowners', need: 'Planning a finish or a renovation and looking for ideas and brands.' },
        { title: 'Interior designers', need: 'Sourcing suppliers and new materials for their projects.' },
        { title: 'Exhibitors', need: 'Showing their brand to the right audience before the doors open.' },
        { title: 'Visitors', need: 'Finding the dates, the exhibitors and a quick way to book.' },
      ],
    },
  ],
}
