import { dashboardPlatformMedia as media } from '../media/dashboard-platform'
import type { ProjectShowcase } from '../types'

const overview = {
  ...media.overview,
  alt: 'Aaditya Realty dashboard greeting the admin with property totals, a featured villa and recent activity',
  caption: 'Dashboard',
}
const addProperty = {
  ...media.addProperty,
  alt: 'Add new property form with images, floor plan, amenities, map location and status',
  caption: 'Add property',
}
const analytics = {
  ...media.analytics,
  alt: 'Analytics and reports with revenue and lead conversion charts and top performing properties',
  caption: 'Analytics',
}
const inquiries = {
  ...media.inquiries,
  alt: 'Inquiries management with a message thread and a schedule a viewing panel',
  caption: 'Inquiries',
}
const properties = {
  ...media.properties,
  alt: 'Properties management table with photos, location, price, type and status',
  caption: 'Properties',
}

export const dashboardPlatformShowcase: ProjectShowcase = {
  slug: 'dashboard-platform',
  preview: overview,
  cover: analytics,
  stage: {
    type: 'device',
    device: 'laptop',
    ratio: 1.6,
    motion: 'orbit',
    screens: [
      { image: overview, label: 'Dashboard', fill: '#f6f8fa' },
      { image: properties, label: 'Properties', fill: '#f6f8fa' },
      { image: addProperty, label: 'Add property', fill: '#f6f8fa' },
      { image: inquiries, label: 'Inquiries', fill: '#f6f8fa' },
      { image: analytics, label: 'Analytics', fill: '#f8fafb' },
    ],
  },
  gallery: [overview, properties, addProperty, inquiries, analytics],
  features: [
    { title: 'Property summary', detail: 'Totals and month-on-month change' },
    { title: 'Listings', detail: 'Search, filter and edit every property' },
    { title: 'Add property', detail: 'Photos, floor plan, amenities and map' },
    { title: 'Inquiries', detail: 'Reply and schedule viewings' },
    { title: 'Analytics', detail: 'Revenue, leads and top performers' },
  ],
  blocks: [
    {
      type: 'annotated',
      heading: {
        label: 'Aaditya Realty',
        title: ['A morning', 'briefing.'],
        intro: 'Designed for a real-estate company, the dashboard opens with what an admin needs to know before the day starts.',
      },
      image: overview,
      notes: [
        { x: 14, y: 8, title: 'Navigation', detail: 'Dashboard, properties, clients, inquiries and analytics.' },
        { x: 40, y: 14, title: 'Property summary', detail: 'Totals and units, with the change since last month.' },
        { x: 94, y: 23.5, title: 'Balance overview', detail: 'The portfolio value in one dark card.' },
        { x: 40, y: 30, title: 'Featured property', detail: 'A photo-led card for the listing in focus.' },
        { x: 90, y: 39.8, title: 'Recent activity', detail: 'New listings and requests as they happen.' },
        { x: 34.5, y: 67.5, title: 'Compliance', detail: 'Licences and certificates at a glance.' },
      ],
    },
    {
      type: 'deck',
      heading: {
        label: 'The screens',
        title: ['Built around', 'the property.'],
        intro: 'Listing, adding, answering and measuring, each with its own page.',
      },
      screens: [properties, addProperty, inquiries, analytics],
    },
    {
      type: 'sitemap',
      heading: {
        label: 'Information architecture',
        title: ['Six places', 'to work.'],
        intro: 'The sidebar, as it appears in the product.',
      },
      root: 'Aaditya Realty',
      branches: [
        { label: 'Dashboard' },
        { label: 'Properties', children: ['Search and filters', 'Edit and status'] },
        { label: 'Add Property', children: ['Images and floor plan', 'Amenities', 'Location on map'] },
        { label: 'Clients' },
        { label: 'Inquiries', children: ['Schedule a viewing'] },
        { label: 'Analytics', children: ['Revenue trend', 'Lead conversion'] },
      ],
    },
    { type: 'features' },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Gold on', 'clean white.'],
        intro: 'Sampled from the screens: the brand’s gold leads, everything else stays light and quiet.',
      },
      swatches: [
        { hex: '#D9AF5D', name: 'Realty gold', role: 'Active navigation and buttons' },
        { hex: '#1D2B4A', name: 'Ink navy', role: 'Logo and balance card' },
        { hex: '#F6F8FA', name: 'Fog', role: 'Page background' },
        { hex: '#FFFFFF', name: 'White', role: 'Cards' },
        { hex: '#597746', name: 'Growth green', role: 'Positive change' },
      ],
    },
  ],
}
