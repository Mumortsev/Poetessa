import { Fragment } from 'react'

export default function Verse({ text, size = 24 }) {
  let line = 0
  const parts = text.split(/(\n[\t \u00a0]*\n(?:[\t \u00a0]*\n)*)/u)
  return (
    <div className="verse" style={{ '--verse-size': `${size / 16}rem` }}>
      {parts.map((part, index) => {
        if (index % 2 || !part) return <Fragment key={index}>{part}</Fragment>
        const breaks = index ? parts[index - 1].split('\n').length - 2 : 0
        return (
          <div className="verse-stanza" key={index} style={{ '--stanza-break': breaks }}>
            {part.split(/(\n)/u).map((segment, segmentIndex) => (
              <Fragment key={segmentIndex}>
                {segment.trim() ? (
                  <span className="verse-line" data-character-line={line++}>
                    <span className="character-source">{segment}</span>
                  </span>
                ) : segment}
              </Fragment>
            ))}
          </div>
        )
      })}
    </div>
  )
}
