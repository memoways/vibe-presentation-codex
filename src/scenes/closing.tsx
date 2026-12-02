import { Film } from './film-strip'
import { Accent, Title, TypeLine, type SceneProps } from './shared'

export function TShape({ slide, step }: SceneProps<'t-shape'>) {
  const { boxes, topics, why } = slide.params
  return <div className={`composition t-scene ${step ? 't-expanded' : ''}`}>
    <Title className="top-title">{slide.steps[step]}</Title>
    <div className="why-structure">
      {step > 0 && <div className="why-topics">{topics.map(topic => <span key={topic}>{topic}</span>)}</div>}
      <div className="why-column">
        {[0, 1, 2, 3].map(index => <span key={index} className={step && index === 0 ? 'accent' : ''}>{why}</span>)}
      </div>
    </div>
    <div className="old-boxes" aria-hidden={step > 0}>
      {boxes.map(box => <span key={box}><i aria-hidden="true" />{box}</span>)}
    </div>
  </div>
}

function oceanPoints(layer: number) {
  let seed = 1859 + layer * 307
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  return Array.from({ length: 410 }, () => {
    const x = (random() * 1200).toFixed(1)
    const y = (270 - random() ** (2.45 - layer * 0.25) * (190 + layer * 20)).toFixed(1)
    const dot = (0.7 + random() * 1.2).toFixed(1)
    return `M${x} ${y}h${dot}v${dot}h-${dot}Z`
  }).join('')
}
const oceanLayers = [0, 1, 2].map(oceanPoints)

export function StruckWordOcean({ slide, step }: SceneProps<'struck-word-ocean'>) {
  return <div className={`composition ocean-scene ocean-${step}`}>
    <div className="ocean-copy">
      <p className="struck"><TypeLine text={slide.steps[0]} /></p>
      {step > 0 && <Title className="enter">{slide.steps[1]}</Title>}
      {step === 2 && <p className="ocean-question scene-title enter">{slide.steps[2]}</p>}
    </div>
    <svg className="ocean" viewBox="0 0 1200 270" preserveAspectRatio="none" aria-hidden="true">
      {oceanLayers.map((d, index) => <path key={index} className={`ocean-layer ocean-layer-${index}`} d={d} />)}
      {step === 2 && <circle className="ocean-drop" cx="919" cy="81" r="3.7" />}
    </svg>
  </div>
}

function costCurve(start: number, midpoint: number) {
  const points: string[] = []
  for (let x = start; x <= 952; x += 3) {
    const y = 55 + 270 / (1 + Math.exp(-(x - midpoint) / 52))
    points.push(`${points.length ? 'L' : 'M'}${x} ${y.toFixed(1)}`)
  }
  return points.join(' ')
}

export function CostCurves({ slide, step }: SceneProps<'cost-curves'>) {
  const { axes, years, curveLabels, asymptote } = slide.params
  const yearMarker = 83 + (years[1] - years[0]) / (years[2] - years[0]) * 867
  return <div className="composition costs-scene">
    {step === 2 && <Title className="top-title enter">{slide.steps[2]}</Title>}
    <svg className="cost-chart" viewBox="0 0 1000 450" role="img" aria-label={slide.title}>
      <path className="chart-axis" d="M83 47V365H950" />
      <g className="chart-labels">
        <text x="82" y="29">{axes[0]}</text>
        <text x="83" y="395">{years[0]}</text>
        <text x={yearMarker} y="395" textAnchor="middle">{years[1]}</text>
        <text x="950" y="395" textAnchor="end">{years[2]}</text>
        <text x="514" y="425" textAnchor="middle">{axes[1]}</text>
      </g>
      {step >= 1 && <>
        <path className="chart-asymptote enter" d="M83 332H950" />
        <path pathLength="1" className="chart-curve chart-cinema" d={costCurve(83, 305)} />
        <g className="chart-labels enter">
          <text x="142" y="89">{curveLabels[0]}</text>
          <text x="327" y="213">{curveLabels[1]}</text>
          <text x="610" y="303">{curveLabels[2]}</text>
          <text x="951" y="354" textAnchor="end" className="chart-muted">{asymptote}</text>
        </g>
      </>}
      {step === 2 && <>
        <path pathLength="1" className="chart-curve chart-software" d={costCurve(527, 762)} />
        <text x="647" y="82" className="chart-labels enter">{curveLabels[3]}</text>
      </>}
    </svg>
  </div>
}

const positions = [[50, 49], [18, 26], [80, 24], [28, 79], [75, 76]]

export function ValueNetwork({ deck, slide, step }: SceneProps<'value-network'>) {
  return <div className={`composition values-scene values-${step}`}>
    <Title className="top-title">{slide.steps[0]}</Title>
    <div className="values-film" aria-hidden="true"><Film spliced /></div>
    {step >= 1 && <div className="values-graph">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M18 26 50 49 80 24 M28 79 50 49 75 76 M18 26 28 79 M80 24 75 76 M2 8 18 26 M98 90 75 76" />
      </svg>
      {slide.params.nodes.map((label, index) => <span key={label} className="value-node"
        style={{ left: positions[index][0] + '%', top: positions[index][1] + '%' }}>
        <Accent text={label} accent={slide.accent} />
      </span>)}
    </div>}
    {step >= 2 && <p className="closing-line enter">{slide.steps[2]}</p>}
    {step >= 3 && <div className="qr-pair enter" data-interactive>
      {deck.qr.map(({ label, url, image }) => url && image
        ? <a href={url} target="_blank" rel="noopener noreferrer" className="qr-item" key={label}>
            <img src={image} alt="" draggable={false} /><span>{label}</span>
          </a>
        : <div className="qr-item qr-pending" key={label}><span>{label}</span><small>{deck.interface.pendingQr}</small></div>,
      )}
    </div>}
  </div>
}

export function TextScene({ slide, step }: SceneProps<'text'>) {
  return <div className="composition simple-text">
    <Title key={step} className="enter"><Accent text={slide.steps[step] || slide.title} accent={slide.accent} /></Title>
  </div>
}
