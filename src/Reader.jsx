import { useLayoutEffect, useRef, useState } from 'react'
import Bookmark from './Bookmark'
import Verse from './Verse'
import { dateTime } from './catalogue'
import { LIBRARY, href, poemPath } from './routes'

export default function Reader({
  poem, previous, next, saved, toggleFavorite, reading, setReading, animate, kinetic, navigate, lite,
}) {
  const article = useRef(null)
  const [motionAtOpen] = useState(animate)
  const [skipped, setSkipped] = useState(false)
  const [shareStatus, setShareStatus] = useState('')
  const shareField = useRef(null)
  const [manualShare, setManualShare] = useState('')
  const characterMotion = motionAtOpen && animate && !skipped

  useLayoutEffect(() => {
    if (!animate && motionAtOpen) setSkipped(true)
  }, [animate, motionAtOpen])

  useLayoutEffect(() => {
    if (!characterMotion || kinetic) return
    let cancelled = false
    let cleanup
    const showPlainText = () => {
      if (cancelled) return
      cancelled = true
      clearTimeout(deadline)
      setSkipped(true)
    }
    const deadline = setTimeout(showPlainText, 150)

    import('./characters').then(({ playCharacters }) => {
      if (cancelled) return
      clearTimeout(deadline)
      cleanup = playCharacters(article.current, lite)
    }).catch(showPlainText)

    const skipOnEscape = (event) => {
      if (event.key === 'Escape') showPlainText()
    }
    window.addEventListener('keydown', skipOnEscape)
    return () => {
      cancelled = true
      clearTimeout(deadline)
      cleanup?.()
      window.removeEventListener('keydown', skipOnEscape)
    }
  }, [characterMotion, kinetic, lite])

  async function share() {
    const url = new URL(href(poemPath(poem.id)), window.location.origin).href
    try {
      if (navigator.share) {
        await navigator.share({ title: poem.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setShareStatus('Ссылка скопирована')
    } catch (error) {
      if (error.name === 'AbortError') return
      setManualShare(url)
      setShareStatus('copy')
      requestAnimationFrame(() => shareField.current?.select())
    }
  }

  return (
    <main id="content" tabIndex="-1" className="interior reader">
      <div className="reader__return">
        <a className="text-button" href={href(LIBRARY)} onClick={navigate(LIBRARY)}>К библиотеке</a>
      </div>
      <article className="reading-page" ref={article} data-character-motion={characterMotion ? '' : undefined}>
        <header className="reading-page__heading">
          <div className="reading-page__folio">
            <p className="eyebrow">{poem.category}</p>
            <time dateTime={dateTime(poem)} title={`${poem.date} ${poem.time}`}>{poem.date}</time>
          </div>
          <h1 tabIndex="-1" data-character-line="title"><span className="character-source">{poem.title}</span></h1>
        </header>
        <div className="reading-tools" role="group" aria-label="Настройки чтения">
          <div className="font-size">
            <button className="icon-button" aria-label="А− Уменьшить размер текста" disabled={reading.size <= 18}
              onClick={() => setReading({ ...reading, size: reading.size - 2 })}>А−</button>
            <output aria-label="Размер текста">{reading.size}</output>
            <button className="icon-button" aria-label="А+ Увеличить размер текста" disabled={reading.size >= 40}
              onClick={() => setReading({ ...reading, size: reading.size + 2 })}>А+</button>
          </div>
          {characterMotion && (
            <button className="text-button reader__skip" onClick={() => setSkipped(true)}>Пропустить анимацию</button>
          )}
          <div className="reading-quick-actions">
            <button className="icon-button" aria-pressed={saved} title={saved ? 'Убрать из избранного' : 'В избранное'}
              aria-label={saved ? 'Убрать из избранного' : 'В избранное'} onClick={() => toggleFavorite(poem)}>
              <Bookmark active={saved} />
            </button>
            <button className="icon-button" title="Поделиться" aria-label="Поделиться" onClick={share}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M12 16V3m-4 4 4-4 4 4M5 11v9h14v-9" />
              </svg>
            </button>
          </div>
        </div>
        {shareStatus === 'copy'
          ? <input className="share-url" ref={shareField} aria-label="Ссылка на стихотворение" readOnly value={manualShare} />
          : <p className="share-status" role="status">{shareStatus}</p>}
        <Verse text={poem.text} size={reading.size} />
        <div className="reading-actions">
          <a className="text-button" href={poem.source} target="_blank" rel="noreferrer">Оригинал на Стихи.ру</a>
        </div>
      </article>
      <nav className="reading-nav" aria-label="Другие стихотворения">
        {[['Предыдущее', previous], ['Следующее', next]].map(([label, item]) => {
          const path = item && poemPath(item.id)
          return path ? <a key={label} href={href(path)} onClick={navigate(path)}><span>{label}</span>{item.title}</a> : <span key={label} />
        })}
      </nav>
    </main>
  )
}
