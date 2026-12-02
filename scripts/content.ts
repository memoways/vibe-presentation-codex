import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { parse } from 'yaml'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { deckSchema, httpUrl, slideSchema, type Deck, type SlideData } from '../src/engine/content'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function media(path: string, inline: boolean) {
  const file = resolve('public', path)
  assert(existsSync(file), `Média introuvable dans public/ : ${path}`)
  if (!inline) return path
  const type = path.endsWith('.jpg') ? 'jpeg' : path.split('.').at(-1)
  return `data:image/${type};base64,${readFileSync(file).toString('base64')}`
}

function readQr({ label, image }: { label: string; image: string | null }, inline: boolean) {
  if (!image) return { label, image: null, url: null }
  const source = media(image, inline)
  let pixels: PNG
  try {
    pixels = PNG.sync.read(readFileSync(resolve('public', image)))
  } catch {
    throw new Error(`${label} : impossible de lire le PNG ${image}`)
  }
  const { data, width, height } = pixels
  const opaque = new Uint8ClampedArray(data)
  for (let offset = 0; offset < opaque.length; offset += 4) {
    const alpha = opaque[offset + 3] / 255
    if (alpha === 1) continue
    for (let channel = 0; channel < 3; channel++) {
      opaque[offset + channel] = opaque[offset + channel] * alpha + 255 * (1 - alpha)
    }
    opaque[offset + 3] = 255
  }
  const result = jsQR(opaque, width, height)
  assert(result, `${label} : aucun QR code lisible dans ${image}`)
  const url = httpUrl.safeParse(result.data)
  assert(url.success, `${label} : le QR code de ${image} doit contenir une URL HTTP ou HTTPS`)
  return { label, image: source, url: url.data }
}

function validateSlide(slide: SlideData) {
  const { id, context, accent, steps, params } = slide
  const wordCount = [...context.replace(/\]\([^)]+\)/g, ']')
    .matchAll(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)].length
  assert(wordCount >= 80 && wordCount <= 150, `${id} : contexte de ${wordCount} mots, attendu 80 à 150`)
  if (accent) {
    const strings = [...steps, ...Object.values(params).flat()].filter((value): value is string => typeof value === 'string')
    const occurrences = strings.reduce((count, value) => count + value.split(accent).length - 1, 0)
    assert(occurrences === 1, `${id} : l’accent doit désigner un seul texte affiché`)
  }
  if (slide.scene === 'backoffice-zones') {
    assert(steps.length === slide.params.zones.length + 3, `${id} : prévoir une étape par zone, plus les trois états d’ouverture et de conclusion`)
    for (const { rect: [x, y, width, height] } of slide.params.zones) {
      assert(width > 0 && height > 0 && x + width <= 100 && y + height <= 100, `${id} : zone hors cadre`)
    }
  }
  if (slide.scene === 'context-organism') {
    const { nodes, edges, focus } = slide.params
    assert(focus.length === steps.length && [...focus, ...edges.flat()].every(value => value < nodes.length),
      `${id} : indices du réseau ou nombre d’étapes invalides`)
    const reached = new Set([0])
    for (let pass = 0; pass < nodes.length; pass++) {
      for (const [a, b] of edges) {
        if (reached.has(a) || reached.has(b)) { reached.add(a); reached.add(b) }
      }
    }
    assert(reached.size === nodes.length, `${id} : le réseau doit rester connexe`)
  }
  if (slide.scene === 'accordion-cycle') {
    for (const values of [slide.params.initial, slide.params.loop]) {
      assert(values.every(value => Number.isInteger(value) && value >= 8) &&
        values.reduce((sum, value) => sum + value, 0) === 100 && values[1] < values[2],
      `${id} : le total doit rester à 100 %, avec au moins 8 % par phase et produire inférieur à finir`)
    }
    slide.params.phases.slice(0, 3).forEach(({ range }, index) => {
      assert(range && range[0] <= range[1] && slide.params.initial[index] >= range[0] &&
        slide.params.initial[index] <= range[1], `${id} : intervalle initial invalide`)
    })
  }
}

export async function readDeck({ inline = false, release = false } = {}): Promise<Deck> {
  const deck = deckSchema.parse(JSON.parse(readFileSync('content/deck.json', 'utf8')))
  const byId = new Map<string, SlideData>()
  assert(new Set(deck.order).size === deck.order.length, 'Identifiants répétés dans deck.order')
  assert(new Set(deck.acts.map(act => act.id)).size === deck.acts.length, 'Identifiants d’acte répétés')
  for (const file of readdirSync('content/slides').filter(name => name.endsWith('.md'))) {
    const raw = readFileSync(`content/slides/${file}`, 'utf8').replace(/\r\n/g, '\n')
    const frontMatter = /^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(raw)
    assert(frontMatter, `${file} : en-tête YAML manquant`)
    const parsed = slideSchema.safeParse(parse(frontMatter[1]))
    assert(parsed.success, `${file} : ${parsed.error?.message}`)
    const slide = { ...parsed.data, context: frontMatter[2].trim() }
    assert(file === `${slide.id}.md` && !byId.has(slide.id), `${file} : identifiant dupliqué ou différent du nom de fichier`)
    assert(deck.acts.some(act => act.id === slide.act), `${file} : acte inconnu ${slide.act}`)
    validateSlide(slide)
    if ('image' in slide.params && slide.params.image) slide.params.image = media(slide.params.image, inline)
    byId.set(slide.id, slide)
  }
  const slides = deck.order.map(slideId => {
    const slide = byId.get(slideId)
    assert(slide, `Slide introuvable : ${slideId}`)
    if (release && 'image' in slide.params) assert(slide.params.image, `${slideId} : média final manquant`)
    return slide
  })
  media(deck.openGraph.image, false)
  if (release) {
    const missing = deck.qr.filter(({ image }) => !image).map(({ label }) => label)
    assert(missing.length === 0, `Images QR manquantes : ${missing.join(', ')}`)
  }
  const qr: Deck['qr'] = [readQr(deck.qr[0], inline), readQr(deck.qr[1], inline)]
  assert(!qr[0].url || !qr[1].url || new URL(qr[0].url).href !== new URL(qr[1].url).href,
    'Les deux images QR pointent vers la même destination')
  return {
    ...deck, slides, qr,
    acts: deck.acts.map(act => ({ ...act, slides: slides.filter(slide => slide.act === act.id).map(slide => slide.id) })),
  }
}
