import { useId } from 'react'

export default function Signature({ writing = false }) {
  const mask = useId()
  return (
    <svg viewBox="0 0 585 108" role="img" aria-label="Анжела Федоренко" className="signature">
      {writing && (
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="585" height="108">
            <path className="signature-stroke" pathLength="1"
              d="M9 59 C17 66 23 53 31 37 S56 34 59 54 S73 81 84 64
                 S100 43 106 60 S122 74 131 64 S147 48 154 61
                 S171 73 181 59 S197 63 208 64 S224 49 231 64 S246 64 256 62"
              fill="none" stroke="white" strokeWidth="68" strokeLinecap="round" strokeLinejoin="round" />
            <path className="signature-stroke" pathLength="1"
              d="M267 62 C282 77 289 25 312 39 S329 79 343 65
                 S362 44 369 61 S385 70 394 62 S411 53 419 64
                 S435 76 445 63 S460 47 470 63 S486 68 496 60
                 S515 53 522 64 S540 70 548 60 S567 65 577 62"
              fill="none" stroke="white" strokeWidth="72" strokeLinecap="round" strokeLinejoin="round" />
          </mask>
        </defs>
      )}
      <text x="18" y="73" textLength="549" lengthAdjust="spacing" mask={writing ? `url(#${mask})` : undefined}>
        Анжела Федоренко
      </text>
    </svg>
  )
}
