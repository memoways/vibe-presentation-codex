import { useEffect, useId, useRef, useState } from 'react'
import { Title, type SceneProps } from './shared'

const pitch = 7.62
const frameLength = 7.49
const filmWidth = 16
const frameWidth = 10.26
const perforationLength = 1.27
const perforationWidth = 1.829
const edgeClearance = 0.9

export function Film({ cut = false, spliced = false, moving = false, marked = false, wheel = 0, label }: {
  cut?: boolean; spliced?: boolean; moving?: boolean; marked?: boolean; wheel?: number; label?: string
}) {
  const pattern = useId()
  const tape = useId()
  const halfLength = pitch * 6
  const frameOffset = (pitch - frameLength) / 2
  return <svg className="film" viewBox="-42 -1 84 18" role={label ? 'img' : undefined}
    aria-label={label} aria-hidden={!label || undefined}>
    <defs>
      <pattern id={pattern} width={pitch} height={filmWidth} patternUnits="userSpaceOnUse">
        <rect width={pitch} height={filmWidth} className="film-base" />
        <rect className="film-image" x={frameOffset} y={(filmWidth - frameWidth) / 2} width={frameLength} height={frameWidth} />
        {[0, pitch].flatMap(x => [edgeClearance, filmWidth - perforationWidth - edgeClearance].map(y =>
          <rect key={`${x}-${y}`} className="film-perforation" x={x - perforationLength / 2}
            y={y} width={perforationLength} height={perforationWidth} rx=".2" />,
        ))}
      </pattern>
      <pattern id={tape} width=".55" height=".55" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <path d="M0 0v.55" className="tape-stripe" strokeWidth=".17" />
      </pattern>
    </defs>
    <g className={moving ? 'film-moving' : undefined} style={{ translate: `${wheel * pitch * 100 / 84}% 0` }}>
      <g className={cut ? 'film-cut' : undefined}>
        <rect className="film-left" x={-halfLength} width={halfLength} height={filmWidth} fill={`url(#${pattern})`} />
        <rect className="film-right" width={halfLength} height={filmWidth} fill={`url(#${pattern})`} />
      </g>
    </g>
    {spliced && <rect x="-1.1" y=".05" width="2.2" height="15.9" fill={`url(#${tape})`} />}
    {marked && !cut && <path className="grease-mark" pathLength="1" d="M-.1-.1 .18 2 -.15 5 .12 8 -.14 11 .18 14 0 16.1" />}
    {(marked || cut) && <path className={cut ? 'blade blade-drop' : 'blade blade-ready'} d="M.15-.8V16.7" />}
  </svg>
}

export function FilmStrip({ slide, step, instant }: SceneProps<'film-strip'>) {
  const [wheel, setWheel] = useState(0)
  const [cut, setCut] = useState(step === 2)
  const segment = useRef<HTMLDivElement>(null)
  useEffect(() => { if (step === 2) setCut(true) }, [step])

  useEffect(() => {
    const element = segment.current
    if (!element || cut || step === 2) return
    const roll = (event: WheelEvent) => {
      event.preventDefault()
      setWheel(value => value + (Math.sign(event.deltaX || event.deltaY)) * 0.3)
    }
    element.addEventListener('wheel', roll, { passive: false })
    return () => element.removeEventListener('wheel', roll)
  }, [cut, step])

  return <div className="composition film-scene">
    <Title className="top-title">{slide.steps[0]}</Title>
    <div className="film-stage" data-interactive ref={segment} tabIndex={cut || step === 2 ? undefined : 0}
      aria-label={slide.params.wheel} onKeyDown={event => {
        if (cut || step === 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        event.stopPropagation()
        setWheel(value => value + (event.key === 'ArrowRight' ? 0.3 : -0.3))
      }}>
      <Film cut={cut || step === 2} marked={step === 1} moving={!instant && step === 0 && !cut && wheel === 0}
        wheel={step === 0 && !cut ? wheel % 1 : 0} label={slide.params.label} />
    </div>
    {step === 2 && <p className="closing-line enter">{slide.steps[2]}</p>}
  </div>
}
