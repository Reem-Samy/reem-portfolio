import { logoRebrandingMedia as media } from '../media/logo-rebranding'
import type { ProjectShowcase } from '../types'

const keychainMark = { ...media.keychainMark, alt: 'Asfour Crystal bird mark printed on a white keychain', caption: 'Keychain, mark' }
const keychainWordmark = {
  ...media.keychainWordmark,
  alt: 'Asfour Crystal wordmark printed on a white keychain',
  caption: 'Keychain, wordmark',
}
const mug = { ...media.mug, alt: 'White mug with the Asfour Crystal bird mark and wordmark', caption: 'Mug' }
const posterChandelier = {
  ...media.posterChandelier,
  alt: 'Black poster with a crystal chandelier and the line Crystal never goes out of style',
  caption: 'Poster, “Crystal never goes out of style”',
}
const posterPattern = {
  ...media.posterPattern,
  alt: 'Brown patterned poster with a chandelier and the line Illuminating elegance, shaping dreams',
  caption: 'Poster, “Illuminating elegance, shaping dreams”',
}
const billboardDark = {
  ...media.billboardDark,
  alt: 'Roadside billboard showing three chandeliers and the Asfour Crystal wordmark',
  caption: 'Billboard, night edition',
}
const billboardLight = {
  ...media.billboardLight,
  alt: 'Roadside billboard with a light Asfour Crystal layout',
  caption: 'Billboard, day edition',
}
const busIvory = {
  ...media.busIvory,
  alt: 'Coach bus wrapped in an ivory livery patterned with the bird mark',
  caption: 'Bus livery, ivory',
}
const busTaupe = {
  ...media.busTaupe,
  alt: 'Coach bus wrapped in a taupe livery with the Asfour Crystal wordmark',
  caption: 'Bus livery, taupe',
}
const trophy = {
  ...media.trophy,
  alt: 'Crystal award engraved with the Asfour Crystal logo on a wooden and gold base',
  caption: 'Crystal award',
}
const jewelryBox = {
  ...media.jewelryBox,
  alt: 'Open and closed white gift boxes printed with the Asfour Crystal logo',
  caption: 'Presentation box',
}
const shippingBox = {
  ...media.shippingBox,
  alt: 'Kraft shipping box taped and printed with the Asfour Crystal logo',
  caption: 'Shipping box',
}
const giftBox = {
  ...media.giftBox,
  alt: 'White gift box tied with a ribbon and printed with the bird mark and wordmark',
  caption: 'Gift box',
}

export const logoRebrandingShowcase: ProjectShowcase = {
  slug: 'logo-rebranding',
  copy: {
    summary: 'A new identity for Asfour Crystal, carried from the logo to posters, packaging and a branded bus.',
    description:
      'A university final project to rebrand a local company. I chose Asfour Crystal, the Egyptian crystal maker, and drew a new mark: a spread-winged bird, a nod to the name, built from the flowing curves of a chandelier. A widely spaced serif wordmark sits beneath it. The identity was then tested in two phases, first in advertising and then across product and packaging mockups.',
    objectives:
      'Give a six-decade-old crystal brand an identity that feels refined and current, and that holds up from a keychain to a billboard.',
    audience:
      'Shoppers looking for decorative crystal pieces, interior design clients, and businesses and institutions that need large-scale lighting.',
    role: 'Brand identity and advertising design',
    contributions: ['Brand research', 'Logo and wordmark', 'Advertising campaign', 'Packaging and merchandise'],
    deliverables: ['Logo and wordmark', 'Posters', 'Billboards', 'Bus livery', 'Giveaways', 'Packaging', 'Crystal award'],
    outcome: 'A complete identity presented across outdoor, print, merchandise and packaging mockups.',
  },
  gallery: [
    keychainMark,
    keychainWordmark,
    mug,
    posterChandelier,
    posterPattern,
    billboardDark,
    billboardLight,
    busIvory,
    busTaupe,
    trophy,
    jewelryBox,
    shippingBox,
    giftBox,
  ],
  blocks: [
    {
      type: 'facts',
      heading: {
        label: 'Brand research',
        title: ['A heritage', 'worth keeping.'],
        intro: 'The rebrand started with the company’s story, gathered from public sources.',
      },
      facts: [
        {
          text: 'Founded in Egypt in 1961, Asfour Crystal grew into a global name in crystal, known for lighting fixtures, decorative pieces and accessories.',
          source: 'Asfour Crystal',
        },
        {
          text: 'In 2015 it was recognised as Egypt’s largest glass exporter, accounting for 26% of the country’s glass exports.',
          source: 'GlassOnline',
        },
        {
          text: 'In 2018 the company announced plans to expand production by 50% over the following four years.',
          source: 'Daily News Egypt',
        },
      ],
    },
    {
      type: 'mosaic',
      heading: {
        label: 'The mark',
        title: ['A bird made', 'of crystal.'],
        intro:
          'Asfour means bird in Arabic. The mark spreads its wings like a chandelier, its curls hanging like drops of crystal, above a calm, widely spaced serif.',
      },
      images: [keychainMark, mug, keychainWordmark],
    },
    {
      type: 'palette',
      heading: {
        label: 'Colour',
        title: ['Warm metal,', 'soft stone.'],
        intro: 'Sampled from the applications: walnut and bronze for the mark, taupe and ivory for the surfaces around it.',
      },
      swatches: [
        { hex: '#5D3C2A', name: 'Walnut', role: 'Bird mark' },
        { hex: '#91714F', name: 'Bronze', role: 'Wordmark and accents' },
        { hex: '#A3978E', name: 'Taupe', role: 'Livery and backgrounds' },
        { hex: '#DFDFDD', name: 'Ivory', role: 'Paper and packaging' },
        { hex: '#1B1A1A', name: 'Onyx', role: 'Poster grounds' },
      ],
    },
    {
      type: 'filmstrip',
      surface: 'dark',
      heading: {
        label: 'Phase 2 · Advertising',
        title: ['Out in', 'the city.'],
        intro: 'Posters, billboards and a branded coach, each paired with a short line about light and elegance.',
      },
      images: [posterChandelier, billboardDark, busIvory, posterPattern, billboardLight, busTaupe],
    },
    {
      type: 'mosaic',
      heading: {
        label: 'Phase 3 · Mockups',
        title: ['Packed', 'with care.'],
        intro: 'Boxes, gifts and a crystal award, where the brand meets the product.',
      },
      images: [trophy, jewelryBox, giftBox, shippingBox],
    },
  ],
}
