import { readDeck } from './content'

try {
  const deck = await readDeck({ release: process.argv.includes('--release') })
  const steps = deck.slides.reduce((total, slide) => total + slide.steps.length, 0)
  console.log(`Contenu valide : ${deck.slides.length} slides, ${steps} états, ${deck.acts.length} actes.`)
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
