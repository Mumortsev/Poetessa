import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { Bookmark, dateTime } from './Library'
import { playCharacters } from './characters'

function Verse({ text, size }) {
  let line = 0
  return (
    <div className="verse" style={{ '--verse-size': `${size / 16}rem` }}>
      {text.split(/(\n[\t \u00a0]*\n(?:[\t \u00a0]*\n)*)/u).map((part, index) => (
        <Fragment key={index}>{index % 2 ? part : (
          <span className="verse-stanza">
            {part.split(/(\n)/u).map((segment, segmentIndex) => (
              <Fragment key={segmentIndex}>
                {segment.trim() ? <span className="verse-line" data-character-line={line++}>{segment}</span> : segment}
              </Fragment>
            ))}
          </span>
        )}</Fragment>
      ))}
    </div>
  )
}

export default function Reader({
  poem, previous, next, saved, toggleFavorite, reading, setReading, animate, kinetic, navigate,
}) {
  const article = useRef(null)
  const [skipped, setSkipped] = useState(false)
  const [shareStatus, setShareStatus] = useState('')
  const shareField = useRef(null)
  const characterMotion = animate && !skipped

  useLayoutEffect(() => {
    if (!characterMotion || kinetic) return
    const cleanup = playCharacters(article.current)
    const skipOnEscape = (event) => {
      if (event.key === 'Escape') setSkipped(true)
    }
    window.addEventListener('keydown', skipOnEscape)
    return () => {
      cleanup()
      window.removeEventListener('keydown', skipOnEscape)
    }
  }, [characterMotion, kinetic])

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: poem.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setShareStatus('Ссылка скопирована')
    } catch (error) {
      if (error.name === 'AbortError') return
      setShareStatus('copy')
      requestAnimationFrame(() => shareField.current?.select())
    }
  }

  return (
    <main id="content" className="interior reader">
      <div className="reader__return">
        <a className="text-button" href="#/library" onClick={navigate('#/library')}>К библиотеке</a>
      </div>
      <article className="reading-page" ref={article} data-character-motion={characterMotion}>
        <header className="reading-page__heading">
          <div className="reading-page__folio">
            <p className="eyebrow">{poem.category}</p>
            <time dateTime={dateTime(poem)} title={`${poem.date} ${poem.time}`}>{poem.date}</time>
          </div>
          <h1 tabIndex="-1" data-character-line="title">{poem.title}</h1>
        </header>
        <div className="reading-tools" aria-label="Настройки чтения">
          <div className="font-size">
            <button className="icon-button" aria-label="Уменьшить размер текста" disabled={reading.size <= 18}
              onClick={() => setReading({ ...reading, size: reading.size - 2 })}>А−</button>
            <output aria-label="Размер текста">{reading.size}</output>
            <button className="icon-button" aria-label="Увеличить размер текста" disabled={reading.size >= 40}
              onClick={() => setReading({ ...reading, size: reading.size + 2 })}>А+</button>
          </div>
          <label className="motion-choice">
            <input type="checkbox" checked={reading.still} onChange={(event) => setReading({ ...reading, still: event.target.checked })} />
            Без анимации
          </label>
        </div>
        {characterMotion && (
          <button className="text-button reader__skip" onClick={() => setSkipped(true)}>Пропустить анимацию</button>
        )}
        <Verse text={poem.text} size={reading.size} />
        <div className="reading-actions">
          <button className="text-button" aria-pressed={saved} onClick={toggleFavorite}>
            <Bookmark active={saved} /> {saved ? 'В избранном' : 'В избранное'}
          </button>
          <button className="text-button" onClick={share}>Поделиться</button>
          <a className="text-button" href={poem.source} target="_blank" rel="noreferrer">Оригинал на Стихи.ру</a>
        </div>
        {shareStatus === 'copy'
          ? <input className="share-url" ref={shareField} aria-label="Ссылка на стихотворение" readOnly value={window.location.href} />
          : <p className="share-status" role="status">{shareStatus}</p>}
      </article>
      <nav className="reading-nav" aria-label="Другие стихотворения">
        {[['Предыдущее', previous], ['Следующее', next]].map(([label, item]) => {
          const path = item && `#/poem/${item.id}`
          return path ? <a key={label} href={path} onClick={navigate(path)}><span>{label}</span>{item.title}</a> : <span key={label} />
        })}
      </nav>
    </main>
  )
}
