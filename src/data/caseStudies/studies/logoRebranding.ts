import { logoRebrandingMedia as media } from '../../showcase/media/logo-rebranding'
import type { CaseStudy } from '../types'

const billboardDark = { ...media.billboardDark, alt: 'Night billboard with three chandeliers and the Asfour Crystal wordmark' }
const posterChandelier = { ...media.posterChandelier, alt: 'Black poster with a crystal chandelier' }
const posterPattern = { ...media.posterPattern, alt: 'Brown patterned poster with a chandelier' }
const keychainMark = { ...media.keychainMark, alt: 'Bird mark on a keychain' }
const keychainWordmark = { ...media.keychainWordmark, alt: 'Wordmark on a keychain' }
const mug = { ...media.mug, alt: 'Mug with the bird mark and wordmark' }
const busIvory = { ...media.busIvory, alt: 'Coach bus in an ivory livery patterned with the bird mark' }
const giftBox = { ...media.giftBox, alt: 'Gift box tied with a ribbon, printed with the logo' }
const trophy = { ...media.trophy, alt: 'Crystal award engraved with the logo' }
const jewelryBox = { ...media.jewelryBox, alt: 'Presentation boxes printed with the logo' }

export const study: CaseStudy = {
  slug: 'logo-rebranding',
  accent: '#91714F',
  hero: {
    title: ['A bird made', 'of light.'],
    lede: 'How I rebranded Asfour Crystal, an Egyptian crystal maker founded in 1961, with a mark that holds the company’s name and its craft in one shape.',
    image: billboardDark,
  },
  facts: [
    { label: 'Role', value: 'Brand identity and advertising design' },
    { label: 'Context', value: 'University final project' },
    { label: 'Brand', value: 'Asfour Crystal, Egypt' },
    { label: 'Scope', value: 'Logo, campaign, packaging' },
  ],
  chapters: [
    {
      id: 'overview',
      nav: 'Overview',
      kicker: 'The starting point',
      title: ['Heritage,', 'made current.'],
      block: {
        type: 'statement',
        text: 'Asfour Crystal has six decades of craft behind it. The challenge wasn’t to invent a new story but to find a mark that tells the existing one, in a form refined enough for a jewellery box and strong enough for a billboard.',
        accent: ['tells', 'existing', 'refined', 'strong'],
      },
    },
    {
      id: 'brief',
      nav: 'The brief',
      kicker: 'The brief',
      title: ['One mark,', 'every surface.'],
      tone: 'deep',
      block: {
        type: 'brief',
        problem: 'A crystal brand lives on very different surfaces: tiny engravings, printed packaging, posters, and vehicles seen from across a road. The identity had to feel luxurious and current without losing the heritage behind the name.',
        question: 'How might a single mark express both the name Asfour, “bird”, and the craft of crystal, and hold up at every size?',
        goals: [
          { title: 'Meaningful', detail: 'The mark should carry the name and the product.' },
          { title: 'Refined', detail: 'Elegant enough for gifts and presentation boxes.' },
          { title: 'Scalable', detail: 'Clear from a keychain to the side of a bus.' },
          { title: 'Flexible', detail: 'Works as a symbol alone, a wordmark alone, or together.' },
        ],
      },
    },
    {
      id: 'audience',
      nav: 'Audience',
      kicker: 'Who it speaks to',
      title: ['Three kinds', 'of buyer.'],
      intro: 'The identity has to work for each audience in the brief. These profiles turn each one into a person to design for.',
      block: {
        type: 'personas',
        note: 'Audience profiles built from the brief’s three groups. They guide decisions; they are not research findings.',
        personas: [
          {
            name: 'Nadia Hosny',
            role: 'Gift shopper',
            quote: 'When I give crystal, the box should already feel special.',
            goals: ['Find a decorative piece that feels luxurious', 'Give a gift that is presented beautifully'],
            frustrations: ['Packaging that feels generic'],
            needs: 'A brand that feels premium at first touch: box, ribbon and mark.',
          },
          {
            name: 'Tarek Salem',
            role: 'Interior designer',
            quote: 'I recommend brands that look as good as the room I design.',
            goals: ['Specify statement lighting for clients', 'Present suppliers with confidence'],
            frustrations: ['Brands whose identity looks dated next to modern interiors'],
            needs: 'A contemporary identity he is proud to put in front of clients.',
          },
          {
            name: 'Hala Fathy',
            role: 'Procurement for hotels and venues',
            quote: 'For large projects, I need to trust the name behind the product.',
            goals: ['Source large-scale lighting', 'Work with established suppliers'],
            frustrations: ['Brands that look small and unreliable'],
            needs: 'An identity that signals scale, heritage and reliability.',
          },
        ],
      },
    },
    {
      id: 'mood',
      nav: 'Creative direction',
      kicker: 'Creative direction',
      title: ['Light, curves,', 'warm metal.'],
      intro: 'The direction comes from the product itself: the sweep of a chandelier, crystal drops catching light, warm bronze fittings against deep shadow.',
      tone: 'deep',
      block: {
        type: 'moodboard',
        images: [posterChandelier, keychainMark, posterPattern, trophy, giftBox],
        words: ['Luminous', 'Graceful', 'Heritage', 'Crafted', 'Timeless'],
        colors: ['#5D3C2A', '#91714F', '#A3978E', '#DFDFDD', '#1B1A1A'],
      },
    },
    {
      id: 'concept',
      nav: 'Concept',
      kicker: 'Concept development',
      title: ['From a name', 'to a mark.'],
      block: {
        type: 'decisions',
        items: [
          {
            title: 'The name is a bird',
            decision: 'Asfour means bird in Arabic, so the mark is a bird with its wings spread wide.',
            reason: 'Tying the symbol to the name makes it memorable and gives it meaning for Arabic speakers.',
          },
          {
            title: 'The bird is a chandelier',
            decision: 'The wings are drawn from the flowing curves of a chandelier, with curls that hang like drops of crystal.',
            reason: 'One shape now holds both the name and the product, so the mark explains the brand without words.',
            tradeoff: 'Fine curls lose detail at very small sizes, so the wordmark is available on its own for the smallest uses.',
          },
          {
            title: 'A calm, wide serif',
            decision: 'A widely spaced serif wordmark sits beneath the bird.',
            reason: 'Serifs carry heritage and luxury, and generous spacing gives the name the quiet confidence of a premium brand.',
          },
          {
            title: 'Warm metal, not cold glass',
            decision: 'Walnut and bronze for the mark, with taupe, ivory and onyx around it.',
            reason: 'Crystal is clear, so it takes its colour from its fittings and surroundings. Warm metals suggest craftsmanship and value.',
          },
        ],
      },
    },
    {
      id: 'system',
      nav: 'Identity system',
      kicker: 'Identity system',
      title: ['Colour and', 'type, defined.'],
      intro: 'Tap a colour to copy it.',
      tone: 'paper',
      block: {
        type: 'system',
        swatches: [
          { hex: '#5D3C2A', name: 'Walnut', role: 'Heritage, the bird mark' },
          { hex: '#91714F', name: 'Bronze', role: 'Craft, the wordmark' },
          { hex: '#A3978E', name: 'Taupe', role: 'Calm, livery and grounds' },
          { hex: '#DFDFDD', name: 'Ivory', role: 'Clarity, paper and boxes' },
          { hex: '#1B1A1A', name: 'Onyx', role: 'Drama, poster grounds' },
        ],
        typography: [
          { role: 'Wordmark', sample: 'ASFOUR CRYSTAL', size: 40, weight: 400, serif: true, spacing: 0.3 },
          { role: 'Headline', sample: 'Crystal never goes out of style', size: 30, weight: 400, serif: true },
          { role: 'Tagline', sample: 'Illuminating elegance, shaping dreams', size: 18, weight: 400, serif: true, spacing: 0.06 },
          { role: 'Detail', sample: 'SINCE 1961', size: 12, weight: 500, spacing: 0.24 },
        ],
        kit: {
          ground: '#DFDFDD',
          surface: '#FFFFFF',
          ink: '#1B1A1A',
          muted: '#91714F',
          primary: '#5D3C2A',
          onPrimary: '#DFDFDD',
          radius: 2,
          button: 'Discover the collection',
          ghost: 'Find a showroom',
          chips: ['Lighting', 'Decor', 'Gifts', 'Projects'],
          field: 'Since 1961',
          card: { meta: 'Collection', title: 'Crystal never goes out of style.' },
          serif: true,
        },
      },
    },
    {
      id: 'scale',
      nav: 'Applications',
      kicker: 'Brand applications',
      title: ['Keychain to', 'coach bus.'],
      intro: 'The real test of an identity is range. Scroll from the smallest application to the largest.',
      block: {
        type: 'scale',
        items: [
          { image: keychainWordmark, label: 'Keychain', note: 'Wordmark alone at its smallest size.' },
          { image: mug, label: 'Mug', note: 'Mark and wordmark together.' },
          { image: jewelryBox, label: 'Packaging', note: 'Quiet logo on ivory.' },
          { image: posterPattern, label: 'Poster', note: 'Pattern and tagline.' },
          { image: billboardDark, label: 'Billboard', note: 'Three chandeliers, one name.' },
          { image: busIvory, label: 'Bus livery', note: 'The bird becomes a pattern.' },
        ],
      },
    },
    {
      id: 'process',
      nav: 'Process',
      kicker: 'How it came together',
      title: ['Three', 'phases.'],
      tone: 'deep',
      block: {
        type: 'process',
        steps: [
          {
            phase: 'Phase 1',
            title: 'Research and the mark',
            detail: 'I studied the company’s history and products from public sources, then explored how bird and chandelier could become one shape.',
            outputs: ['Brand research', 'Logo', 'Wordmark'],
          },
          {
            phase: 'Phase 2',
            title: 'Advertising',
            detail: 'Posters, billboards and a bus livery tested the mark in public, each paired with a short line about light and elegance.',
            outputs: ['Posters', 'Billboards', 'Bus livery'],
          },
          {
            phase: 'Phase 3',
            title: 'Products and packaging',
            detail: 'Giveaways, gift and shipping boxes and a crystal award tested the identity up close, where people hold it.',
            outputs: ['Giveaways', 'Packaging', 'Crystal award'],
          },
        ],
      },
    },
    {
      id: 'reflection',
      nav: 'Reflection',
      kicker: 'Looking back',
      title: ['What I', 'took away.'],
      block: {
        type: 'reflection',
        text: 'This rebrand taught me that the strongest marks come from the brand’s own story. Once the bird and the chandelier became the same shape, every later decision, from colour to spacing to packaging, had something to answer to.',
        next: [
          'A full brand guidelines book with clear space, minimum sizes and misuse examples.',
          'An Arabic wordmark paired with the Latin one.',
          'Motion for the mark, with light travelling through the wings.',
          'A digital rollout: website, social templates and email.',
        ],
      },
    },
  ],
}
