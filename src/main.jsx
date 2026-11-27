import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import gsap from 'gsap'
import Hero, { Portrait } from './Hero'
import Signature from './Signature'
import Library from './Library'
import Reader from './Reader'
import { playIntro } from './motion'
import { captureCover, clearKinetic, kineticTransition } from './kinetic'
import './fonts.css'
import './styles.css'

const PROFILE = 'https://stihi.ru/avtor/anzhela25'
const HOME = '#/'
const LIBRARY = '#/library'
const ABOUT = '#/about'
const POEM_PATH = '#/poem/'
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)')

function currentPath() {
  return location.hash.startsWith('#/') ? location.hash : HOME
}

function useStoredValue(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback
    } catch {
      return fallback
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage can be blocked by the browser. */ }
  }, [key, value])
  return [value, setValue]
}

function About() {
  return (
    <main id="content" className="interior about">
      <div className="about__text">
        <p className="eyebrow">Об авторе</p>
        <h1 tabIndex="-1">Анжела<br />Федоренко</h1>
        <p>Автор стихотворений о любви, отношениях и внутренней жизни. На её странице на Стихи.ру опубликованы любовная и философская лирика.</p>
        <a className="text-button" href={PROFILE} target="_blank" rel="noreferrer">Страница автора на Стихи.ру</a>
      </div>
      <figure className="about__portrait"><Portrait /></figure>
      <figure className="about__landscape"><Portrait landscape /></figure>
    </main>
  )
}

function App() {
  const [path, setPath] = useState(currentPath)
  const [reduced, setReduced] = useState(motionQuery.matches)
  const [intro, setIntro] = useState(() => currentPath() === HOME && !motionQuery.matches)
  const [favorites, setFavorites] = useStoredValue('poetessa-favorites', [])
  const [reading, setReading] = useStoredValue('poetessa-reading', { size: 24, still: false })
  const [filters, setFilters] = useState({ query: '', category: '', order: 'newest', savedOnly: false })
  const [kinetic, setKinetic] = useState(false)
  const [poems, setPoems] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const root = useRef(null)
  const curtain = useRef(null)
  const activeTransition = useRef(null)
  const pathRef = useRef(path)
  const initialPath = useRef(path)
  const libraryScroll = useRef(0)
  const libraryCover = useRef(null)
  const viewed = useRef(false)
  const home = path === HOME
  const about = path === ABOUT
  const library = path === LIBRARY
  const poemId = path.startsWith(POEM_PATH) ? path.slice(POEM_PATH.length) : null

  useEffect(() => {
    const onChange = (event) => {
      setReduced(event.matches)
      if (event.matches) {
        setIntro(false)
        activeTransition.current?.progress(1)
      }
    }
    motionQuery.addEventListener('change', onChange)
    return () => motionQuery.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => {
    if (!intro || !home || reduced) return
    const context = gsap.context(() => playIntro(root.current, () => setIntro(false)), root.current)
    return () => context.revert()
  }, [home, intro, reduced])

  function openCatalogue() {
    setLoadError(false)
    return import('./data/poems.json')
      .then(({ default: items }) => setPoems(items))
      .catch(() => setLoadError(true))
  }

  useEffect(() => {
    if ((library || poemId) && !poems && !loadError) openCatalogue()
  }, [library, poemId, poems, loadError])

  function changePath(next, push, clickedCover) {
    const previous = pathRef.current
    if (previous === next || (push && activeTransition.current)) return
    if (activeTransition.current) {
      activeTransition.current.kill()
      activeTransition.current = null
      clearKinetic(curtain.current)
      setKinetic(false)
    }
    const opening = previous === LIBRARY && next.startsWith(POEM_PATH)
    const returning = previous.startsWith(POEM_PATH) && next === LIBRARY
    if (previous === LIBRARY) {
      libraryScroll.current = window.scrollY
      if (opening) {
        const poem = next.slice(POEM_PATH.length)
        libraryCover.current = captureCover(clickedCover || document.querySelector(`.cover[data-poem="${CSS.escape(poem)}"]`))
      }
    }
    const apply = () => {
      if (push && currentPath() !== next) history.pushState(null, '', next)
      pathRef.current = next
      setPath(next)
      setIntro(false)
    }
    if (next === LIBRARY && previous !== LIBRARY && !returning) {
      libraryScroll.current = 0
      libraryCover.current = null
    }
    if (next === LIBRARY && !poems && !loadError) openCatalogue()
    const origin = (opening || returning) && libraryCover.current
    if (origin && !reduced && !intro) {
      setKinetic(true)
      activeTransition.current = kineticTransition(curtain.current, origin, opening, () => flushSync(apply), () => {
        activeTransition.current = null
        setKinetic(false)
      })
    } else {
      apply()
    }
  }

  useEffect(() => {
    const sync = () => changePath(currentPath(), false)
    window.addEventListener('hashchange', sync)
    const restoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => {
      window.removeEventListener('hashchange', sync)
      history.scrollRestoration = restoration
    }
  })

  useLayoutEffect(() => {
    if (path === initialPath.current && !viewed.current) return
    viewed.current = true
    if ((library || poemId) && !poems && !loadError) return
    window.scrollTo(0, library ? libraryScroll.current : 0)
    const origin = library && libraryCover.current
    const focus = origin?.visible && document.querySelector(`.cover[data-poem="${CSS.escape(origin.id)}"] a`)
    ;(focus || document.querySelector('main h1'))?.focus({ preventScroll: true })
  }, [path, library, poemId, poems, loadError])

  function navigate(next) {
    return (event) => {
      if (event && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return
      event?.preventDefault()
      changePath(next, true, event?.currentTarget.closest('.cover'))
    }
  }

  function toggleFavorite(id) {
    setFavorites((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id])
  }

  const poemIndex = poemId && poems ? poems.findIndex(({ id }) => id === poemId) : -1
  const poem = poems?.[poemIndex]
  useEffect(() => {
    document.title = poem ? `${poem.title} — Анжела Федоренко`
      : library ? 'Библиотека — География чувств'
      : about ? 'Об авторе — География чувств' : 'География чувств — Анжела Федоренко'
  }, [poem, library, about])

  return (
    <div ref={root} className={`site${home ? ' site--hero' : ''}${intro ? ' is-intro' : ''}`}>
      <header className="site-header">
        <a href={HOME} onClick={navigate(HOME)} className="brand" aria-label="Анжела Федоренко — главная"><Signature /></a>
        <nav className="site-nav" aria-label="Основная навигация" data-hero-interface={home ? '' : undefined}>
          <a href={LIBRARY} onClick={navigate(LIBRARY)} aria-current={library || poemId ? 'page' : undefined}>Стихи</a>
          <a href={ABOUT} onClick={navigate(ABOUT)} aria-current={about ? 'page' : undefined}>Об авторе</a>
        </nav>
      </header>
      {home && <Hero ready={!intro} instant={reduced} navigate={navigate} />}
      {about && <About />}
      {library && poems && <Library {...{ poems, favorites, filters, setFilters, toggleFavorite, navigate }} />}
      {poem && (
        <Reader key={poem.id} poem={poem} previous={poems[poemIndex - 1]} next={poems[poemIndex + 1]}
          saved={favorites.includes(poem.id)} toggleFavorite={() => toggleFavorite(poem.id)} reading={reading}
          setReading={setReading} animate={!reduced && !reading.still} kinetic={kinetic} navigate={navigate} />
      )}
      {(library || poemId) && !poems && (
        <main id="content" className="interior message">
          <h1 tabIndex="-1">{loadError ? 'Библиотека не загрузилась' : 'Библиотека'}</h1>
          {loadError ? <button className="outline-button" onClick={openCatalogue}>Повторить</button> : <p role="status">Загрузка стихотворений…</p>}
        </main>
      )}
      {!home && !about && !library && !(poemId && !poems) && !poem && (
        <main id="content" className="interior message">
          <h1 tabIndex="-1">Страница не найдена</h1>
          <a className="outline-button" href={LIBRARY} onClick={navigate(LIBRARY)}>В библиотеку</a>
        </main>
      )}
      {!home && (
        <footer className="site-footer">
          <span>© Анжела Федоренко</span>
          <a href={PROFILE} target="_blank" rel="noreferrer">Стихи.ру</a>
        </footer>
      )}
      <div className="kinetic" ref={curtain} aria-hidden="true" />
      {intro && <div className="intro" aria-hidden="true"><div className="intro__autograph"><Signature writing /></div></div>}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
