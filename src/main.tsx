import { createRoot } from 'react-dom/client'
import '@fontsource-variable/newsreader/wght.css'
import '@fontsource-variable/source-sans-3/wght.css'
import deck from 'virtual:deck'
import { DeckApp, PrintDeck } from './engine/DeckApp'
import './styles/tokens.css'
import './styles/deck.css'
import './styles/scenes.css'

const print = new URLSearchParams(location.search).has('print')
createRoot(document.getElementById('root')!).render(print ? <PrintDeck deck={deck} /> : <DeckApp deck={deck} />)

if (import.meta.env.PROD && import.meta.env.MODE !== 'offline' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(new URL('./sw.js', location.href), { updateViaCache: 'none' }).catch(() => {})
  }, { once: true })
}
