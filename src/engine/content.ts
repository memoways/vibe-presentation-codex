import { z } from 'zod'

const words = z.string().trim().min(1)
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
export const httpUrl = z.url({ protocol: /^https?$/ })
const percentage = z.number().min(0).max(100)
const index = z.number().int().nonnegative()
const mediaPath = z.string().regex(/^media\/[\w.-]+\.(avif|webp|jpe?g|png)$/i)
const imageFields = { image: mediaPath.nullable(), alt: words }
const zone = z.object({
  label: words,
  rect: z.tuple([percentage, percentage, percentage, percentage]),
  labelAt: z.tuple([percentage, percentage]).optional(),
})
const phase = z.object({ label: words, range: z.tuple([percentage, percentage]).optional() })

const fields = {
  id, title: words, act: id, duration: words, accent: words.nullable(),
}
const scene = <Name extends string, Shape extends z.ZodRawShape>(
  name: Name, params: Shape, steps?: number,
) => z.object({
  ...fields,
  scene: z.literal(name),
  params: z.strictObject(params),
  steps: steps === undefined ? z.array(z.string()).min(1) : z.array(z.string()).length(steps),
})

export const slideSchema = z.discriminatedUnion('scene', [
  scene('typewriter', {}, 3),
  scene('film-strip', { wheel: words, label: words }, 3),
  scene('atoms-bits', { captions: z.tuple([words, words]), discovery: words }, 3),
  scene('buttons-to-flow', { buttons: z.array(words).min(2).max(8), conclusion: words }, 2),
  scene('image-veil', { ...imageFields, pipeline: words }, 2),
  scene('backoffice-zones', { ...imageFields, closed: words, zones: z.array(zone).min(1).max(6) }),
  scene('context-organism', {
    nodes: z.array(words).min(3).max(28),
    focus: z.array(index).min(1),
    edges: z.array(z.tuple([index, index])).min(1),
  }),
  scene('t-shape', { boxes: z.array(words).length(3), why: words, topics: z.array(words).length(4) }, 2),
  scene('accordion-cycle', {
    phases: z.tuple([phase, phase, phase, phase]),
    initial: z.tuple([percentage, percentage, percentage]),
    loop: z.tuple([percentage, percentage, percentage, percentage]),
    instruction: words,
  }, 2),
  scene('struck-word-ocean', {}, 3),
  scene('cost-curves', {
    axes: z.tuple([words, words]),
    years: z.tuple([index, index, index]).refine(([first, middle, last]) => first < middle && middle < last),
    curveLabels: z.tuple([words, words, words, words]),
    asymptote: words,
  }, 3),
  scene('value-network', { nodes: z.array(words).length(5) }, 4),
  scene('text', {}),
])

const qrSchema = z.object({
  label: words,
  image: z.string().regex(/^media\/[\w.-]+\.png$/i).nullable(),
})

const actSchema = z.object({ id, title: words, transition: z.enum(['cut', 'fade']) })
export const deckSchema = z.object({
  title: words,
  subtitle: words,
  author: words,
  organization: words,
  event: words,
  language: words.regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/),
  order: z.array(id).min(1),
  acts: z.array(actSchema).min(1),
  qr: z.tuple([qrSchema, qrSchema]),
  openGraph: z.object({
    title: words, description: words,
    image: z.string().regex(/^(?:media\/)?[\w.-]+\.(png|jpe?g|webp)$/i),
    site: httpUrl,
  }),
  interface: z.object({
    contextHint: words, rotateHint: words, contextTitle: words, contextClose: words,
    previous: words, next: words, fullscreen: words, exitFullscreen: words,
    pendingQr: words, noScript: words,
  }),
})

export type SlideData = z.infer<typeof slideSchema> & { context: string }
export type SlideOf<Name extends SlideData['scene']> = Extract<SlideData, { scene: Name }>
type Qr = z.infer<typeof qrSchema> & { url: string | null }

export type Deck = Omit<z.infer<typeof deckSchema>, 'qr'> & {
  qr: [Qr, Qr]
  acts: (z.infer<typeof actSchema> & { slides: string[] })[]
  slides: SlideData[]
}
