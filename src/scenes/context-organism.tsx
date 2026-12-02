import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Accent, Title, type SceneProps } from './shared'

type Edge = [number, number]
type Point = { x: number; y: number; distance: number }
const width = 1060
const height = 440

function semanticLayout(size: number, edges: Edge[], center: number): Point[] {
  const distances = Array<number>(size).fill(-1)
  distances[center] = 0
  const queue = [center]
  for (const node of queue) {
    for (const [a, b] of edges) {
      const neighbor = a === node ? b : b === node ? a : -1
      if (neighbor < 0 || distances[neighbor] >= 0) continue
      distances[neighbor] = distances[node] + 1
      queue.push(neighbor)
    }
  }
  const maxDistance = Math.max(...distances)
  return distances.map((distance, node) => {
    if (!distance) return { x: width / 2, y: height / 2, distance }
    const ring = queue.filter(member => distances[member] === distance)
    const angle = Math.PI * (2 * ring.indexOf(node) / ring.length + center * 0.127 + distance * 0.33)
    const spread = maxDistance === 1 ? 0.64 : 0.4 + 0.55 * ((distance - 1) / (maxDistance - 1))
    return {
      x: width / 2 + Math.cos(angle) * (width / 2 - 38) * spread,
      y: height / 2 + Math.sin(angle) * (height / 2 - 30) * spread,
      distance,
    }
  })
}

function useLayoutAnimation(target: Point[], instant: boolean) {
  const [points, setPoints] = useState(target)
  const latest = useRef(points)
  useLayoutEffect(() => {
    const initial = latest.current
    if (instant || initial === target) {
      latest.current = target
      setPoints(target)
      return
    }
    let frame = 0
    const begin = performance.now()
    function update(now: number) {
      const progress = Math.min(1, (now - begin) / 900)
      const eased = 1 - (1 - progress) ** 3
      latest.current = target.map(({ x, y, distance }, index) => ({
        x: initial[index].x + (x - initial[index].x) * eased,
        y: initial[index].y + (y - initial[index].y) * eased,
        distance,
      }))
      setPoints(latest.current)
      if (progress < 1) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [target, instant])
  return points
}

export function ContextOrganism({ slide, step, instant }: SceneProps<'context-organism'>) {
  const { focus, nodes, edges } = slide.params
  const [choice, setChoice] = useState({ step, center: focus[step] })
  const center = choice.step === step ? choice.center : focus[step]
  useLayoutEffect(() => {
    setChoice({ step, center: focus[step] })
  }, [focus, step])
  const stable = useMemo(() => semanticLayout(nodes.length, edges, center), [nodes, edges, center])
  const points = useLayoutAnimation(stable, instant)

  return <div className="composition context-scene">
    <Title className="top-title"><Accent text={slide.steps[0]} accent={slide.accent} /></Title>
    <div className="semantic-network" data-interactive>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        {edges.map(([a, b], index) => <line key={index}
          className={a === center || b === center ? 'edge-near' : 'edge-far'}
          x1={points[a].x} y1={points[a].y} x2={points[b].x} y2={points[b].y} />)}
      </svg>
      {nodes.map((label, node) => {
        const point = points[node]
        return <button className={`semantic-node ${node === center ? 'node-center' : point.distance === 1 ? 'node-neighbor' : 'node-distant'}`}
          type="button" key={node} aria-label={label} aria-pressed={center === node} data-node={node}
          style={{ left: 100 * point.x / width + '%', top: 100 * point.y / height + '%' }}
          onClick={() => setChoice({ step, center: node })}>
          <span className="node-dot" aria-hidden="true" />
          {point.distance <= 1 && <span className="node-label" aria-hidden="true">{label}</span>}
        </button>
      })}
    </div>
  </div>
}
