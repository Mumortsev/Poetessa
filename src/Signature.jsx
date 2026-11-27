import { useId } from 'react'

const words = [
  {
    text: 'Анжела', x: 24, width: 210,
    trace: 'M0 84 C24 99 55 15 78 30 C102 47 67 111 91 85 S112 56 119 81 S137 94 147 79 S161 63 168 82 S184 91 197 78 S213 72 238 83',
  },
  {
    text: 'Федоренко', x: 255, width: 357,
    trace: 'M232 79 C252 90 284 19 312 34 C331 45 292 100 323 83 S350 68 360 83 S382 67 394 80 S409 109 426 81 S444 69 454 83 S473 76 487 83 S508 65 524 82 S546 70 564 82 S595 86 626 76',
  },
]

export default function Signature({ writing = false }) {
  const id = useId()
  return (
    <svg viewBox="0 0 640 130" role="img" aria-label="Анжела Федоренко" className="signature">
      {words.map(({ text, x, width, trace }, index) => {
        const mask = `${id}-${index}`
        return (
          <g key={text}>
            {writing && (
              <defs>
                <mask id={mask} maskUnits="userSpaceOnUse" x="-20" y="-10" width="680" height="150">
                  <path className="signature-stroke" pathLength="1" d={trace} fill="none"
                    stroke="white" strokeWidth="73" strokeLinecap="round" strokeLinejoin="round" />
                </mask>
              </defs>
            )}
            <text x={x} y="88" textLength={width} lengthAdjust="spacingAndGlyphs" mask={writing ? `url(#${mask})` : undefined}>
              {text}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
