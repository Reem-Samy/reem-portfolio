import { Fragment, type ReactNode } from 'react'
import type { ShowcaseBlock } from '../../../data/showcase/types'
import { AnnotatedShot } from './AnnotatedShot/AnnotatedShot'
import { AudienceCards } from './AudienceCards/AudienceCards'
import { Cockpit } from './Cockpit/Cockpit'
import { CompareSlider } from './CompareSlider/CompareSlider'
import { DeviceSequence } from './DeviceSequence/DeviceSequence'
import { FactList } from './FactList/FactList'
import { Filmstrip } from './Filmstrip/Filmstrip'
import { FlowMap } from './FlowMap/FlowMap'
import { IdentitySystem } from './IdentitySystem/IdentitySystem'
import { LaptopStage } from './LaptopStage/LaptopStage'
import { MockupWall } from './MockupWall/MockupWall'
import { ModelStage } from './ModelStage/ModelStage'
import { Mosaic } from './Mosaic/Mosaic'
import { PaletteStrip } from './PaletteStrip/PaletteStrip'
import { PhoneLineup } from './PhoneLineup/PhoneLineup'
import { ScreenDeck } from './ScreenDeck/ScreenDeck'
import { SiteMap } from './SiteMap/SiteMap'
import { StateSwitcher } from './StateSwitcher/StateSwitcher'
import { Storyboard } from './Storyboard/Storyboard'

interface ShowcaseBlocksProps {
  blocks: ShowcaseBlock[]
  address: string
  features: ReactNode
}

function renderBlock(block: ShowcaseBlock, id: string, address: string, features: ReactNode) {
  switch (block.type) {
    case 'laptop':
      return <LaptopStage id={id} heading={block.heading} image={block.image} label={block.label} />
    case 'deck':
      return <ScreenDeck id={id} heading={block.heading} screens={block.screens} address={address} />
    case 'phones':
      return <PhoneLineup id={id} heading={block.heading} screens={block.screens} />
    case 'cockpit':
      return <Cockpit id={id} heading={block.heading} modes={block.modes} />
    case 'device':
      return <DeviceSequence id={id} heading={block.heading} device={block.device} screens={block.screens} />
    case 'storyboard':
      return <Storyboard id={id} heading={block.heading} panels={block.panels} />
    case 'flow':
      return <FlowMap id={id} heading={block.heading} steps={block.steps} />
    case 'sitemap':
      return <SiteMap id={id} heading={block.heading} root={block.root} branches={block.branches} />
    case 'palette':
      return <PaletteStrip id={id} heading={block.heading} swatches={block.swatches} />
    case 'states':
      return <StateSwitcher id={id} heading={block.heading} states={block.states} address={address} />
    case 'annotated':
      return <AnnotatedShot id={id} heading={block.heading} image={block.image} notes={block.notes} address={address} frame={block.frame} />
    case 'model':
      return (
        <ModelStage
          id={id}
          heading={block.heading}
          model={block.model}
          tone={block.tone}
          views={block.views}
          specs={block.specs}
          poster={block.poster}
        />
      )
    case 'compare':
      return <CompareSlider id={id} heading={block.heading} before={block.before} after={block.after} labels={block.labels} />
    case 'filmstrip':
      return <Filmstrip id={id} heading={block.heading} images={block.images} surface={block.surface} />
    case 'mosaic':
      return <Mosaic id={id} heading={block.heading} images={block.images} />
    case 'wall':
      return <MockupWall id={id} heading={block.heading} images={block.images} />
    case 'facts':
      return <FactList id={id} heading={block.heading} facts={block.facts} />
    case 'audience':
      return <AudienceCards id={id} heading={block.heading} groups={block.groups} />
    case 'identity':
      return <IdentitySystem id={id} heading={block.heading} />
    case 'features':
      return features
  }
}

export function ShowcaseBlocks({ blocks, address, features }: ShowcaseBlocksProps) {
  return blocks.map((block, index) => {
    const id = `showcase-${index}-${block.type}`
    return <Fragment key={id}>{renderBlock(block, id, address, features)}</Fragment>
  })
}
