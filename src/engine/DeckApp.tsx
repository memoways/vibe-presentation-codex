import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import Markdown from 'react-markdown'
import { Scene } from '../scenes'
import type { Deck } from './content'

type Cursor = { slide: number; step: number; fade: boolean }
const sessionKey = 'vibe-deck:context'
const forward = new Set(['ArrowRight', 'ArrowDown', ' ', 'PageDown'])
const backward = new Set(['ArrowLeft', 'ArrowUp', 'PageUp'])

function linkedSlide(count: number) {
  const match = /^#\/(\d+)$/.exec(location.hash)
  const index = match ? Number(match[1]) - 1 : 0
  return index >= 0 && index < count ? index : 0
}

function sessionContext(value?: boolean) {
  try {
    if (value !== undefined) sessionStorage.setItem(sessionKey, String(value))
    return sessionStorage.getItem(sessionKey) === 'true'
  } catch {
    return false
  }
}

function isInteractive(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest('[data-interactive], button, a, input, textarea, select'))
}

function useReducedMotion() {
  const preference = useRef(matchMedia('(prefers-reduced-motion: reduce)')).current
  const [reduced, setReduced] = useState(preference.matches)
  useEffect(() => {
    const listen = (event: MediaQueryListEvent) => setReduced(event.matches)
    preference.addEventListener('change', listen)
    return () => preference.removeEventListener('change', listen)
  }, [preference])
  return reduced
}

export function PrintDeck({ deck }: { deck: Deck }) {
  return <main className="print-deck">{deck.slides.map(slide =>
    <article className="stage print-slide" key={slide.id}>
      <Scene slide={slide} deck={deck} step={slide.steps.length - 1} instant />
    </article>,
  )}</main>
}

export function DeckApp({ deck }: { deck: Deck }) {
  const count = deck.slides.length
  const [cursor, setCursor] = useState<Cursor>(() => ({ slide: linkedSlide(count), step: 0, fade: false }))
  const cursorRef = useRef(cursor)
  const stage = useRef<HTMLElement>(null)
  const panel = useRef<HTMLElement>(null)
  const contextButton = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [chrome, setChrome] = useState(false)
  const [full, setFull] = useState(Boolean(document.fullscreenElement))
  const [savedContext, setSavedContext] = useState(() => sessionContext())
  const [stageContext, setStageContext] = useState(false)
  const context = full ? stageContext : savedContext
  const reduced = useReducedMotion()
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null)
  const ignoreClick = useRef(0)
  const currentSlide = deck.slides[cursor.slide]
  const copy = deck.interface

  const showChrome = useCallback(() => {
    setChrome(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setChrome(false), 2800)
  }, [])
  const hideChrome = useCallback(() => {
    clearTimeout(timer.current)
    setChrome(false)
  }, [])

  const go = useCallback((slide: number, step: number, writeUrl = true) => {
    const previous = cursorRef.current.slide
    const act = deck.slides[slide].act
    const fade = previous !== slide && deck.slides[previous].act !== act &&
      deck.acts.find(item => item.id === (previous < slide ? act : deck.slides[previous].act))?.transition === 'fade'
    const next = { slide, step, fade }
    if (writeUrl && previous !== slide) history.pushState(null, '', '#/' + (slide + 1))
    cursorRef.current = next
    setCursor(next)
  }, [deck])

  const move = useCallback((direction: -1 | 1) => {
    const { slide, step } = cursorRef.current
    const lastStep = deck.slides[slide].steps.length - 1
    if (direction === 1) {
      if (step < lastStep) go(slide, step + 1)
      else if (slide < count - 1) go(slide + 1, 0)
    } else if (step > 0) go(slide, step - 1)
    else if (slide > 0) go(slide - 1, deck.slides[slide - 1].steps.length - 1)
  }, [count, deck, go])

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {})
      return
    }
    void stage.current?.requestFullscreen?.().then(async () => {
      // Chromium lets the slide handle Escape before the native fullscreen fallback.
      const keyboard = (navigator as Navigator & { keyboard?: { lock(keys: string[]): Promise<void> } }).keyboard
      await keyboard?.lock(['Escape']).catch(() => {})
    }).catch(() => {})
  }, [])

  const toggleContext = useCallback((value = !context) => {
    if (full) setStageContext(value)
    else {
      setSavedContext(value)
      sessionContext(value)
    }
    if (!value && panel.current?.contains(document.activeElement)) contextButton.current?.focus()
  }, [context, full])

  useEffect(() => {
    history.replaceState(null, '', '#/' + (linkedSlide(count) + 1))
    const readUrl = () => {
      const slide = linkedSlide(count)
      if (location.hash !== '#/' + (slide + 1)) history.replaceState(null, '', '#/' + (slide + 1))
      if (slide !== cursorRef.current.slide) go(slide, 0, false)
    }
    addEventListener('popstate', readUrl)
    addEventListener('hashchange', readUrl)
    const syncFullscreen = () => {
      setFull(Boolean(document.fullscreenElement))
      setStageContext(false)
      hideChrome()
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => {
      removeEventListener('popstate', readUrl)
      removeEventListener('hashchange', readUrl)
      document.removeEventListener('fullscreenchange', syncFullscreen)
      clearTimeout(timer.current)
    }
  }, [count, go, hideChrome])

  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey || event.isComposing) return
      if (event.key === 'Escape') {
        if (context) { event.preventDefault(); toggleContext(false) }
        else if (full) { event.preventDefault(); toggleFullscreen() }
        return
      }
      if (event.key.toLowerCase() === 'i') {
        if (!event.repeat) { event.preventDefault(); toggleContext() }
      } else if (event.key.toLowerCase() === 'f') {
        if (!event.repeat) { event.preventDefault(); toggleFullscreen() }
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        if (event.key === 'Home') go(0, 0)
        else go(count - 1, deck.slides[count - 1].steps.length - 1)
      } else if (forward.has(event.key) || backward.has(event.key)) {
        if (event.key === ' ' && isInteractive(event.target)) return
        event.preventDefault()
        if (!event.repeat) move(forward.has(event.key) ? 1 : -1)
      }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [context, count, deck, full, go, move, toggleContext, toggleFullscreen])

  useEffect(() => {
    const next = deck.slides[cursor.slide + 1]
    if (next && 'image' in next.params && next.params.image) {
      const image = new Image()
      image.src = next.params.image
    }
  }, [cursor.slide, deck])

  const leftmost = cursor.slide === 0 && cursor.step === 0
  const rightmost = cursor.slide === count - 1 && cursor.step === currentSlide.steps.length - 1

  function tap(event: MouseEvent<HTMLElement>) {
    if (isInteractive(event.target) || performance.now() < ignoreClick.current) return
    const frame = event.currentTarget.querySelector('.slide')!
    const bounds = frame.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) return
    move(event.clientX - bounds.left >= bounds.width / 2 ? 1 : -1)
  }

  function touchStart(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'touch' || !event.isPrimary) return
    showChrome()
    if (!isInteractive(event.target) && event.target instanceof Element && event.target.closest('.slide')) swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  function touchEnd(event: PointerEvent<HTMLElement>) {
    const start = swipe.current
    swipe.current = null
    if (!start || event.pointerId !== start.id) return
    const x = event.clientX - start.x
    if (Math.abs(x) < 30 || Math.abs(x) < Math.abs(event.clientY - start.y) * 1.2) return
    ignoreClick.current = performance.now() + 400
    move(x < 0 ? 1 : -1)
  }

  return <div className="viewport">
    <main className={`stage ${chrome ? 'chrome-visible' : 'chrome-idle'} ${context ? 'context-open' : ''}`}
      ref={stage} onClick={tap} onPointerMove={event => { if (event.pointerType === 'mouse') showChrome() }}
      onPointerLeave={hideChrome} onPointerDown={touchStart} onPointerUp={touchEnd} onPointerCancel={() => { swipe.current = null }}>
      <section className={`slide ${cursor.fade ? 'act-transition' : ''}`} key={currentSlide.id} aria-label={currentSlide.title}
        data-slide={cursor.slide + 1} data-step={cursor.step} data-steps={currentSlide.steps.length}>
        <Scene slide={currentSlide} step={cursor.step} deck={deck} instant={reduced} />
      </section>
      {cursor.slide === 0 && !full && !context && <p className="context-hint">{copy.contextHint}</p>}
      {context && <aside id="context-panel" className="context-panel" data-interactive ref={panel} aria-label={copy.contextTitle}>
        <div className="panel-header">
          <span>{copy.contextTitle}</span>
          <button className="panel-close icon-button" type="button" onClick={() => toggleContext(false)} aria-label={copy.contextClose}>×</button>
        </div>
        <h2>{currentSlide.title}</h2>
        <div className="panel-prose" tabIndex={0} onKeyDown={event => {
          if (event.target === event.currentTarget && ['ArrowDown', 'ArrowUp'].includes(event.key) &&
              event.currentTarget.scrollHeight > event.currentTarget.clientHeight) event.stopPropagation()
        }}>
          <Markdown components={{ a: props => <a {...props} target="_blank" rel="noopener noreferrer" /> }}>
            {currentSlide.context}
          </Markdown>
          {cursor.slide === count - 1 && <ul>{deck.qr.filter(qr => qr.url).map(qr =>
            <li key={qr.label}><a href={qr.url!} target="_blank" rel="noopener noreferrer">{qr.label}</a></li>,
          )}</ul>}
        </div>
      </aside>}
      <nav className="deck-controls" data-interactive>
        <div className="deck-arrows">
          <button type="button" className="icon-button" aria-label={copy.previous} disabled={leftmost} onClick={() => move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></button>
          <button type="button" className="icon-button" aria-label={copy.next} disabled={rightmost} onClick={() => move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg></button>
        </div>
        <span className="slide-index" aria-label={`${cursor.slide + 1} / ${count}`}>{cursor.slide + 1} / {count}</span>
        {document.fullscreenEnabled && <button type="button" className="icon-button" aria-label={full ? copy.exitFullscreen : copy.fullscreen} onClick={toggleFullscreen}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={full ? 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5' : 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5'} /></svg>
        </button>}
        <button type="button" className="icon-button info-button" aria-expanded={context} aria-controls={context ? 'context-panel' : undefined}
          ref={contextButton} aria-label={copy.contextTitle} onClick={() => toggleContext()}>i</button>
      </nav>
    </main>
    <p className="rotate-hint">{copy.rotateHint}</p>
  </div>
}
