import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { Bookmark, dateTime } from './Library'
import { revealStanza } from './motion'

function AnimatedStanza({ text, animate }) {
  const stanza = useRef(null)
  const [settled, setSettled] = useState(false)

  useLayoutEffect(() => {
    if (!animate || settled) return
    const element = stanza.current
    let tween
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      tween = revealStanza(element, () => setSettled(true))
    }, { rootMargin: '0px 0px 48px 0px' })
    observer.observe(element)
    return () => {
      observer.disconnect()
      tween?.kill()
    }
  }, [animate, settled])

  if (!animate || settled) return text
  return (
    <span ref={stanza}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(/(\s+)/u).map((word, wordIndex) => (
          /^\s*$/u.test(word) ? word : (
            <span className="verse-word" key={wordIndex}>
              {Array.from(word).map((char, index) => (
                <span className="verse-char-mask" key={index}><span className="verse-char">{char}</span></span>
              ))}
            </span>
          )
        ))}
      </span>
    </span>
  )
}

export default function Reader({
  poem, previous, next, saved, toggleFavorite, reading, setReading, animate, navigate,
}) {
  const [shareStatus, setShareStatus] = useState('')
  const shareField = useRef(null)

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
      <article className="reading-page">
        <header className="reading-page__heading">
          <p className="eyebrow">{poem.category}</p>
          <h1 tabIndex="-1">{poem.title}</h1>
          <time dateTime={dateTime(poem)} title={`${poem.date} ${poem.time}`}>{poem.date}</time>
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
        <div className="verse" style={{ '--verse-size': `${reading.size / 16}rem` }}>
          {poem.text.split(/(\n[\t \u00a0]*\n(?:[\t \u00a0]*\n)*)/u).map((part, index) => (
            <Fragment key={index}>{index % 2 ? part : <AnimatedStanza text={part} animate={animate && Boolean(part.trim())} />}</Fragment>
          ))}
        </div>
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
