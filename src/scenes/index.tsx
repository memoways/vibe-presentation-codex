import type { Deck, SlideData } from '../engine/content'
import { AccordionCycle } from './accordion-cycle'
import { ContextOrganism } from './context-organism'
import { CostCurves, StruckWordOcean, TShape, TextScene, ValueNetwork } from './closing'
import { FilmStrip } from './film-strip'
import { AtomsBits, BackofficeZones, ButtonsToFlow, ImageVeil, Typewriter } from './opening'

export function Scene({ slide, deck, step, instant }: { slide: SlideData; deck: Deck; step: number; instant: boolean }) {
  const props = { deck, step, instant }
  switch (slide.scene) {
    case 'typewriter': return <Typewriter slide={slide} {...props} />
    case 'film-strip': return <FilmStrip slide={slide} {...props} />
    case 'atoms-bits': return <AtomsBits slide={slide} {...props} />
    case 'buttons-to-flow': return <ButtonsToFlow slide={slide} {...props} />
    case 'image-veil': return <ImageVeil slide={slide} {...props} />
    case 'backoffice-zones': return <BackofficeZones slide={slide} {...props} />
    case 'context-organism': return <ContextOrganism slide={slide} {...props} />
    case 't-shape': return <TShape slide={slide} {...props} />
    case 'accordion-cycle': return <AccordionCycle slide={slide} {...props} />
    case 'struck-word-ocean': return <StruckWordOcean slide={slide} {...props} />
    case 'cost-curves': return <CostCurves slide={slide} {...props} />
    case 'value-network': return <ValueNetwork slide={slide} {...props} />
    case 'text': return <TextScene slide={slide} {...props} />
  }
}
