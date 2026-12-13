import type { CaseBlock } from '../../../data/caseStudies/types'
import { Brief } from './Brief/Brief'
import { Build } from './Build/Build'
import { Decisions } from './Decisions/Decisions'
import { Empathy } from './Empathy/Empathy'
import { Flow } from './Flow/Flow'
import { Journey } from './Journey/Journey'
import { Loop } from './Loop/Loop'
import { Moodboard } from './Moodboard/Moodboard'
import { Needs } from './Needs/Needs'
import { Personas } from './Personas/Personas'
import { Process } from './Process/Process'
import { Reflection } from './Reflection/Reflection'
import { Reveal } from './Reveal/Reveal'
import { Scale } from './Scale/Scale'
import { Statement } from './Statement/Statement'
import { System } from './System/System'
import { Tiers } from './Tiers/Tiers'
import { Tree } from './Tree/Tree'
import { Wireframes } from './Wireframes/Wireframes'

interface CaseBlocksProps {
  block: CaseBlock
}

export function CaseBlocks({ block }: CaseBlocksProps) {
  switch (block.type) {
    case 'statement':
      return <Statement text={block.text} accent={block.accent} />
    case 'brief':
      return <Brief problem={block.problem} question={block.question} goals={block.goals} />
    case 'personas':
      return <Personas personas={block.personas} note={block.note} />
    case 'empathy':
      return (
        <Empathy subject={block.subject} says={block.says} thinks={block.thinks} does={block.does} feels={block.feels} />
      )
    case 'journey':
      return <Journey curve={block.curve} stages={block.stages} />
    case 'flow':
      return <Flow cols={block.cols} rows={block.rows} nodes={block.nodes} edges={block.edges} />
    case 'tree':
      return <Tree root={block.root} branches={block.branches} />
    case 'wireframes':
      return <Wireframes frames={block.frames} />
    case 'reveal':
      return <Reveal wireframe={block.wireframe} image={block.image} notes={block.notes} />
    case 'system':
      return <System swatches={block.swatches} typography={block.typography} kit={block.kit} />
    case 'decisions':
      return <Decisions items={block.items} />
    case 'process':
      return <Process steps={block.steps} />
    case 'loop':
      return <Loop core={block.core} steps={block.steps} />
    case 'needs':
      return <Needs features={block.features} links={block.links} />
    case 'tiers':
      return <Tiers tiers={block.tiers} />
    case 'moodboard':
      return <Moodboard images={block.images} words={block.words} colors={block.colors} />
    case 'build':
      return <Build model={block.model} tone={block.tone} poster={block.poster} stages={block.stages} specs={block.specs} />
    case 'scale':
      return <Scale items={block.items} />
    case 'reflection':
      return <Reflection text={block.text} next={block.next} />
  }
}
