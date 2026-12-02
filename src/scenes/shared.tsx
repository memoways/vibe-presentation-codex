import type { CSSProperties, ReactNode } from 'react'
import type { Deck, SlideData, SlideOf } from '../engine/content'

export type SceneProps<Name extends SlideData['scene']> = {
  slide: SlideOf<Name>
  step: number
  deck: Deck
  instant: boolean
}

export function Accent({ text, accent }: { text: string; accent: string | null }) {
  if (!accent || !text.includes(accent)) return text
  const start = text.indexOf(accent)
  return <>{text.slice(0, start)}<span className="accent">{accent}</span>{text.slice(start + accent.length)}</>
}

export function Title({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h1 className={`scene-title ${className}`}>{children}</h1>
}

export function TypeLine({ text, className = '' }: { text: string; className?: string }) {
  const count = [...text].length
  return <span className={`type-line ${className}`} style={{
    '--letters': count, '--typing': `${Math.min(2.7, count * 0.064)}s`,
  } as CSSProperties}>
    <span className="sr-only">{text}</span>
    <span className="type-letters" aria-hidden="true">{[...text].map((letter, index) =>
      <span className="type-letter" key={index} style={{ '--letter': index } as CSSProperties}>{letter}</span>,
    )}</span>
    <span className="type-caret" aria-hidden="true" />
  </span>
}

export function FrameImage({ src, alt, className = '', style }: { src: string | null; alt: string; className?: string; style?: CSSProperties }) {
  return src ? <img className={`frame-image ${className}`} src={src} alt={alt} style={style} draggable={false} /> : null
}
