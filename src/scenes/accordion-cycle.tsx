import { useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Title, type SceneProps } from './shared'

function possibleSplits(loop: boolean, ranges: [number, number][]) {
  const [framing, producing, finishing] = ranges
  const splits: number[][] = []
  for (let a = loop ? 8 : framing[0]; a <= framing[1]; a++) {
    for (let b = loop ? 8 : producing[0]; b <= producing[1]; b++) {
      for (let c = Math.max(b + 1, loop ? 8 : finishing[0]); c <= finishing[1]; c++) {
        const remaining = 100 - a - b - c
        if (loop && remaining >= 8) splits.push([a, b, c, remaining])
        if (!loop && remaining === 0) splits.push([a, b, c])
      }
    }
  }
  return splits
}

function adjust(splits: number[][], original: number[], index: number, goal: number) {
  let nearest = original
  let best = Infinity
  for (const split of splits) {
    const penalty = Math.abs(split[index] - goal) * 10000
    if (penalty >= best) continue
    const score = split.reduce((sum, value, i) => sum + (value - original[i]) ** 2, penalty)
    if (score < best) {
      nearest = split
      best = score
    }
  }
  return nearest
}

const radius = 114
const circumference = Math.PI * radius * 2
function phaseArc(offset: number, value: number, phase: number) {
  const start = (offset + 0.85) / 100 * Math.PI * 2
  const end = (offset + value - 0.85) / 100 * Math.PI * 2
  return Array.from({ length: 31 }, (_, i) => {
    const angle = start + (end - start) * i / 30
    const wave = 3.1 * Math.sin(angle * 8 + phase * 1.4) + 2.5 * Math.sin(angle * 5)
    return `${i ? 'L' : 'M'}${(160 + (radius + wave) * Math.sin(angle)).toFixed(2)} ${(160 - (radius + wave) * Math.cos(angle)).toFixed(2)}`
  }).join(' ')
}

function pointerAngle(event: PointerEvent<SVGPathElement>) {
  const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect()
  return Math.atan2(event.clientY - box.y - box.height / 2, event.clientX - box.x - box.width / 2)
}

function angleDelta(angle: number, previous: number) {
  return Math.atan2(Math.sin(angle - previous), Math.cos(angle - previous))
}

function useArcTransition(values: number[], step: number, instant: boolean) {
  const previousStep = useRef(step)
  const previousValues = useRef(values)
  const [animation, setAnimation] = useState<number[] | null>(null)
  useLayoutEffect(() => {
    const changedStep = previousStep.current !== step
    const from = previousValues.current
    previousStep.current = step
    previousValues.current = values
    if (instant || !changedStep) {
      setAnimation(null)
      return
    }
    let frame = 0
    const start = performance.now()
    function update(now: number) {
      const progress = Math.min(1, (now - start) / 620)
      const eased = 1 - (1 - progress) ** 3
      setAnimation(progress === 1 ? null : values.map((value, i) => {
        const initial = from[i] ?? 0
        return initial + (value - initial) * eased
      }))
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    update(start)
    return () => cancelAnimationFrame(frame)
  }, [instant, step, values])
  return animation ?? values
}

export function AccordionCycle({ slide, step, instant }: SceneProps<'accordion-cycle'>) {
  const { phases, initial, loop, instruction } = slide.params
  const [custom, setCustom] = useState<Record<number, number[]>>({})
  const values = custom[step] ?? (step ? loop : initial)
  const visual = useArcTransition(values, step, instant)
  const description = useId()
  const { splits, bounds } = useMemo(() => {
    const ranges = phases.slice(0, 3).map(phase => phase.range!)
    const splits = possibleSplits(step > 0, ranges)
    const bounds = phases.slice(0, step ? 4 : 3).map((_, index) => {
      const values = splits.map(split => split[index])
      return [Math.min(...values), Math.max(...values)]
    })
    return { splits, bounds }
  }, [step, phases])
  const drag = useRef<{ id: number; original: number[]; angle: number; travel: number } | null>(null)
  const dragValue = (index: number, goal: number, original = values) => {
    setCustom(current => ({ ...current, [step]: adjust(splits, original, index, goal) }))
  }
  return <div className="composition cycle-scene">
    <div className="cycle-art" data-interactive>
      <svg viewBox="0 0 320 320" aria-label={slide.title} role="group">
        <circle cx="160" cy="160" r="139" className="cycle-guide" />
        {values.map((value, index) => {
          const offset = visual.slice(0, index).reduce((sum, amount) => sum + amount, 0)
          const [minimum, maximum] = bounds[index]
          return <path key={phases[index].label} className={`cycle-arc cycle-arc-${index} ${instant ? '' : 'cycle-breathe'}`}
            d={visual[index] > 1.7 ? phaseArc(offset, visual[index], index) : undefined} role="slider" tabIndex={0}
            aria-label={phases[index].label} aria-describedby={description} aria-valuemin={minimum} aria-valuemax={maximum} aria-valuenow={value}
            aria-valuetext={`${value} %`}
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
              event.stopPropagation()
              event.preventDefault()
              const goal = { Home: minimum, End: maximum, ArrowLeft: value - 1, ArrowDown: value - 1,
                ArrowRight: value + 1, ArrowUp: value + 1 }[event.key]
              if (goal !== undefined) dragValue(index, goal)
            }}
            onPointerDown={event => {
              if (event.button !== 0) return
              event.currentTarget.setPointerCapture(event.pointerId)
              drag.current = { id: event.pointerId, original: values, angle: pointerAngle(event), travel: 0 }
            }}
            onPointerMove={event => {
              const movement = drag.current
              if (!movement || movement.id !== event.pointerId) return
              const angle = pointerAngle(event)
              movement.travel += angleDelta(angle, movement.angle)
              movement.angle = angle
              dragValue(index, movement.original[index] + Math.round(movement.travel / (2 * Math.PI) * 100), movement.original)
            }}
            onLostPointerCapture={() => { drag.current = null }} />
        })}
        {step > 0 && <g className="cycle-orbit" aria-hidden="true">
          <path d="M153 16l11 5-11 5" />
        </g>}
        <circle cx="160" cy="160" r="99" className="cycle-inner" strokeDasharray={`1 ${circumference / 72}`}/>
      </svg>
      <div className="cycle-total">{values.reduce((sum, value) => sum + value, 0)}<span> %</span></div>
    </div>
    <div className="cycle-copy">
      <Title>{slide.steps[0]}</Title>
      {step > 0 && <p className="cycle-reveal scene-title enter">{slide.steps[step]}</p>}
      <dl className="cycle-legend">
        {values.map((value, index) => <div key={phases[index].label} className={`cycle-legend-${index}`}>
          <dt>{phases[index].label}</dt><dd>{value} %</dd>
          {!step && phases[index].range && <dd className="cycle-range">{phases[index].range?.join('–')} %</dd>}
        </div>)}
      </dl>
      <p className="sr-only" id={description}>{instruction}</p>
    </div>
  </div>
}
