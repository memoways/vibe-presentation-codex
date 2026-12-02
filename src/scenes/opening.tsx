import { Accent, FrameImage, Title, TypeLine, type SceneProps } from './shared'
import { Film } from './film-strip'

export function Typewriter({ deck, slide, step }: SceneProps<'typewriter'>) {
  return <div className="composition opening">
    <div className="opening-copy">
      {step >= 1 && <p className="opening-line">{step === 1 ? <TypeLine text={slide.steps[1]} /> : slide.steps[1]}</p>}
      {step >= 2 && <Title className="opening-title enter"><Accent text={slide.steps[2]} accent={slide.accent} /></Title>}
    </div>
    {step >= 1 && <div className="signature"><span>{deck.author}</span><span>{deck.organization}</span><span>{deck.event}</span></div>}
  </div>
}

export function AtomsBits({ slide, step }: SceneProps<'atoms-bits'>) {
  const clips = [
    [10, 36, 107], [123, 36, 72], [201, 36, 155], [362, 36, 97],
    [32, 85, 89], [128, 85, 121], [256, 85, 53], [316, 85, 139],
    [18, 134, 152], [178, 134, 74], [260, 134, 172],
  ]
  return <div className="composition atoms">
    {step >= 1 && <Title className="top-title enter">{slide.steps[1]}</Title>}
    <div className="atoms-pair">
      <figure className="atom-film enter">
        <Film spliced />
        <figcaption>{slide.params.captions[0]}</figcaption>
      </figure>
      <figure className="bits-timeline enter">
        <svg viewBox="0 0 470 185" aria-hidden="true" className={`timeline timeline-${step}`}>
          <path className="timeline-track" d="M0 26h470M0 76h470M0 125h470M0 175h470" />
          {clips.map(([x, y, width], index) => <rect key={index} x={x} y={y} width={width} height="30" rx="2"
            className={`timeline-clip track-${index % 4}`} />)}
          {step > 0 && <rect className="timeline-clip timeline-duplicate" x="81" y="134" width="152" height="30" rx="2" />}
          <path className="playhead" d="M16 6h16l-8 10Zm8 10v165" />
        </svg>
        <figcaption>{slide.params.captions[1]}</figcaption>
      </figure>
    </div>
    {step >= 1 && <div className="closing-line atoms-conclusion">
      <p className="enter">{slide.params.discovery}</p>
      {step === 2 && <p className="scene-caption enter">{slide.steps[2]}</p>}
    </div>}
  </div>
}

export function ButtonsToFlow({ slide, step }: SceneProps<'buttons-to-flow'>) {
  return <div className={`composition buttons-scene ${step ? 'flowing' : ''}`}>
    <Title className="top-title" key={step}>{slide.steps[step]}</Title>
    <div className="edit-palette" aria-hidden={step > 0}>
      {slide.params.buttons.map(label => <span key={label}>{label}</span>)}
    </div>
    {step > 0 && <>
      <svg className="flow-lines" viewBox="0 0 840 230" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((line) => <path key={line} pathLength="1"
          d={`M-35 ${95 + line * 10} C 140 ${266 - line * 24}, 255 ${-145 + line * 13}, 470 ${100 + line * 14} S 735 ${260 - line * 24}, 875 ${54 + line * 16}`} />)}
      </svg>
      <p className="closing-line enter"><Accent text={slide.params.conclusion} accent={slide.accent} /></p>
    </>}
  </div>
}

export function ImageVeil({ slide, step }: SceneProps<'image-veil'>) {
  return <div className="composition narration">
    <FrameImage src={slide.params.image} alt={slide.params.alt} className="veil-image" />
    <div className="narration-copy">
      <Title className="enter">{slide.steps[0]}</Title>
      {step > 0 && <>
        <p className="narration-reveal scene-title enter"><Accent text={slide.steps[1]} accent={slide.accent} /></p>
        <p className="scene-caption enter">{slide.params.pipeline}</p>
      </>}
    </div>
  </div>
}

export function BackofficeZones({ slide, step }: SceneProps<'backoffice-zones'>) {
  const { image, alt, closed, zones } = slide.params
  const activeZones = zones.slice(0, Math.max(0, step - 1))
  const geometry = activeZones.map(({ rect: [x, y, width, height], labelAt, label }) => ({
    x, y, width, height, label,
    center: [x + width / 2, y + height / 2],
    caption: labelAt ?? [x + width / 2, Math.min(96, y + height + 4)],
  }))
  const final = step === slide.steps.length - 1
  return <div className={`composition backoffice ${final ? 'backoffice-final' : ''}`}>
    {step === 0 ? <>
      <Title className="top-title">{slide.steps[0]}</Title>
      <div className="closed-block"><span>{closed}</span></div>
    </> : <>
      <FrameImage src={image} alt={alt} className="office-image" />
      {!image && step === 1 && <Title className="top-title">{slide.steps[0]}</Title>}
      <div className="office-zones">
        <svg className="zone-links" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline fill="none" points={geometry.map(({ center }) => center.join(',')).join(' ')} />
          {geometry.map(({ label, center, caption }) => <line key={label} x1={center[0]} y1={center[1]} x2={caption[0]} y2={caption[1]} />)}
        </svg>
        {geometry.map(({ label, x, y, width, height, caption }) => <div key={label}>
          <div className="office-zone enter" style={{ left: x + '%', top: y + '%', width: width + '%', height: height + '%' }}>
            {image && <FrameImage src={image} alt="" className="office-lit" style={{
              width: 10000 / width + '%', height: 10000 / height + '%',
              left: -100 * x / width + '%', top: -100 * y / height + '%',
            }} />}
          </div>
          <span className="office-caption enter" style={{ left: caption[0] + '%', top: caption[1] + '%' }}>{label}</span>
        </div>)}
      </div>
      {final && <div className="backoffice-summary enter">
        <Title>{slide.steps[0]}</Title>
        <p className="scene-title">{slide.steps[step]}</p>
      </div>}
    </>}
  </div>
}
