import { memo } from 'react'
import Bookmark from './Bookmark'
import { coverGlyphs, dateTime } from './catalogue'
import { href, poemPath } from './routes'

const CoverArt = memo(function CoverArt({ title }) {
  const glyphs = coverGlyphs(title)
  return (
    <div className="cover-art" aria-hidden="true">
      <div className="cover-art__type">
        {Array.from({ length: 5 }, (_, index) => (
          <div className="cover-art__line" key={index}>{glyphs} {glyphs} {glyphs} {glyphs}</div>
        ))}
      </div>
    </div>
  )
})

export default function Cover({ poem, navigate, saved = false, toggleFavorite, heading: Heading = 'h2' }) {
  const { number, title } = poem
  const path = poemPath(poem.id)
  return (
    <li className="cover" data-poem={poem.id} data-cover-tone={(number - 1) % 6}
      data-cover-layout={(number - 1) % 3} data-long-title={title.length > 24 ? '' : undefined}>
      <a className="cover__link" href={href(path)} onClick={navigate?.(path)}>
        <CoverArt title={title} />
        <span className="cover__serial">№ {String(number).padStart(3, '0')}</span>
        <Heading className="cover__title" style={{ '--title-word': poem.longest }}>{title}</Heading>
        <span className="cover__details">
          <span className="cover__genre">{poem.category}</span>
          <time className="cover__date" dateTime={dateTime(poem)}>{poem.date}</time>
        </span>
      </a>
      {toggleFavorite && <button className="icon-button cover__save" aria-pressed={saved}
        title={saved ? 'Убрать из избранного' : 'В избранное'} aria-label={`Избранное: ${title}`}
        onClick={() => toggleFavorite(poem)}>
        <Bookmark active={saved} />
      </button>}
    </li>
  )
}
