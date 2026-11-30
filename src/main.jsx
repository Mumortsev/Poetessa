import { Component, lazy, startTransition, Suspense, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import Home from './Home'
import Library from './Library'
import useTheme from './theme'
import { libraryContext, poemIds, read, readingSettings, store, useStoredValue } from './preferences'
import { homeAnchor, restoreViewport as restorePageViewport } from './viewport'
import { About, SiteFooter, SiteHeader } from './Site'
import { PAGE_SIZE, defaultFilters, indexCatalogue, selectPoems } from './catalogue'
import { ABOUT, BASE, HOME, LIBRARY, currentPath, getPoemId, href } from './routes'
import './fonts.css'
import './styles.css'

const loadReader = () => import('./Reader')
const loadMotion = () => import('./kinetic')
const Reader = lazy(loadReader)
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
const lite = Boolean(navigator.connection?.saveData || (navigator.deviceMemory || 8) < 4
  || (navigator.hardwareConcurrency || 8) < 4)
const LIST_SESSION = 'poetessa-library'
const emptyCatalogue = []
const publishedPage = document.getElementById('published-poem')
const inlinePoem = publishedPage ? JSON.parse(publishedPage.textContent) : null

function ClientPageReady({ onReady, preserve = false }) {
  useLayoutEffect(() => {
    if (!preserve) document.getElementById('static-page')?.remove()
    document.getElementById('root').hidden = false
    onReady?.()
  })
  return null
}

class ViewBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <><CatalogueError retry={() => window.location.reload()} /><ClientPageReady preserve /></>
  }
}

function CatalogueError({ retry }) {
  return (
    <main id="content" tabIndex="-1" className="interior message">
      <h1 tabIndex="-1">Библиотека не загрузилась</h1>
      <button className="outline-button" onClick={retry}>Повторить</button>
    </main>
  )
}

function Pending() {
  return <main id="content" tabIndex="-1" className="interior message"><p role="status">Загрузка стихотворений…</p></main>
}

function App() {
  const { themeMode, changeTheme } = useTheme()
  const [path, setPath] = useState(currentPath)
  const [systemReduced, setSystemReduced] = useState(false)
  const [motionOff, setMotionOff] = useState(false)
  const [favorites, setFavorites] = useStoredValue('poetessa-favorites', poemIds)
  const [hydrated, setHydrated] = useState(false)
  const [reading, setReading] = useStoredValue('poetessa-reading', readingSettings)
  const [initialContext] = useState(() => libraryContext(read('sessionStorage', LIST_SESSION, {})))
  const [filters, setFilterState] = useState(() => ({ ...defaultFilters, ...initialContext.filters }))
  const [limit, setLimit] = useState(initialContext.limit || PAGE_SIZE)
  const [feedback, setFeedback] = useState('')
  const [kinetic, setKinetic] = useState(false)
  const [poems, setPoems] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const stage = useRef(null)
  const active = useRef(null)
  const pathRef = useRef(path)
  const [introPlayed, setIntroPlayed] = useState(() => read('sessionStorage', 'poetessa-intro', false) === true || path !== HOME || Boolean(location.hash))
  const navigation = useRef({ path, restore: true, entered: false })
  const context = useRef({ scroll: 0, selection: [], ...initialContext })
  const libraryCover = useRef(null)
  const catalogueRequest = useRef(null)
  const home = path === HOME
  const about = path === ABOUT
  const library = path === LIBRARY
  const poemId = getPoemId(path)
  const disabledMotion = motionOff || systemReduced
  const disabledRef = useRef(disabledMotion)
  disabledRef.current = disabledMotion

  const catalogue = poems || emptyCatalogue
  const query = useDeferredValue(filters.query)
  const { category, year, order, savedOnly } = filters
  const results = useMemo(() => selectPoems(catalogue, { query, category, year, order, savedOnly }, favorites),
    [catalogue, query, category, year, order, savedOnly, favorites])
  const byId = useMemo(() => new Map(catalogue.map((poem) => [poem.id, poem])), [catalogue])
  const poem = byId.get(poemId) || (inlinePoem?.id === poemId ? inlinePoem : null)
  const selection = context.current.selection.includes(poemId) ? context.current.selection : catalogue.map((item) => item.id)
  const number = selection.indexOf(poemId)
  const persist = () => store('sessionStorage', LIST_SESSION, { ...context.current, filters, limit })

  useEffect(() => {
    setHydrated(true)
    const storedMotion = read('localStorage', 'poetessa-motion', readingSettings(read('localStorage', 'poetessa-reading', null)).still) === true
    setMotionOff(storedMotion)
    setSystemReduced(motionQuery.matches)
    const change = (event) => setSystemReduced(event.matches)
    motionQuery.addEventListener('change', change)
    return () => motionQuery.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (disabledMotion) queueMicrotask(() => active.current?.finish())
  }, [disabledMotion])

  useEffect(() => {
    if (!home || introPlayed) return
    const timer = setTimeout(() => store('sessionStorage', 'poetessa-intro', true), 2100)
    return () => clearTimeout(timer)
  }, [home, introPlayed])

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 2600)
    return () => clearTimeout(timer)
  }, [feedback])

  function openCatalogue() {
    if (catalogueRequest.current) return catalogueRequest.current
    setLoadError(false)
    const location = import.meta.env.DEV ? `${BASE}src/data/poems.json` : `${BASE}data/poems.json`
    const request = fetch(location, { priority: poem ? 'low' : 'auto' })
      .then((response) => {
        if (!response.ok) throw new Error('Catalogue unavailable')
        return response.json()
      })
      .then((items) => {
        const indexed = indexCatalogue(items)
        setPoems(indexed)
        return indexed
      })
      .catch(() => { setLoadError(true) })
      .finally(() => { catalogueRequest.current = null })
    catalogueRequest.current = request
    return request
  }

  useEffect(() => {
    if ((library || poemId || (home && favorites.length)) && !poems && !loadError) openCatalogue()
  }, [library, poemId, home, favorites.length, poems, loadError])

  useEffect(() => {
    if (disabledMotion || !poems || (!library && !poemId)) return
    const preload = () => {
      loadMotion().catch(() => {})
      import('./characters').catch(() => {})
    }
    if (typeof requestIdleCallback === 'function') {
      const callback = requestIdleCallback(preload, { timeout: 1400 })
      return () => cancelIdleCallback(callback)
    }
    const timer = setTimeout(preload, 400)
    return () => clearTimeout(timer)
  }, [library, poemId, poems, disabledMotion])

  function updateScroll() {
    const page = pathRef.current
    if (page === HOME) context.current.homeScroll = window.scrollY
    if (page === LIBRARY) context.current.scroll = window.scrollY
    if (getPoemId(page)) {
      context.current.readingPositions = { ...context.current.readingPositions, [page]: window.scrollY }
    }
  }

  useEffect(() => {
    persist()
    const save = () => { updateScroll(); persist() }
    window.addEventListener('pagehide', save)
    return () => window.removeEventListener('pagehide', save)
  }, [filters, limit, path])

  function openLibraryWithTitle(apply, anchor) {
    anchor.classList.add('library-transition-source')
    const root = document.documentElement
    let transition
    let deadline
    const ticket = {
      to: LIBRARY,
      cancel() {
        clearTimeout(deadline)
        transition?.skipTransition()
        root.classList.remove('library-transition')
        anchor.classList.remove('library-transition-source')
      },
      finish() {
        if (active.current !== ticket) return
        ticket.cancel()
        active.current = null
        flushSync(apply)
      },
    }
    active.current = ticket
    deadline = setTimeout(ticket.finish, 850)
    const ready = poems || openCatalogue()
    Promise.resolve(ready).then((items) => {
      if (active.current !== ticket) return
      if (!items || disabledRef.current || document.hidden) return ticket.finish()
      root.classList.add('library-transition')
      transition = document.startViewTransition(() => {
        if (active.current !== ticket) return
        clearTimeout(deadline)
        flushSync(() => {
          setPoems(items)
          apply()
        })
      })
      return transition.finished
    }).then(() => {
      if (active.current !== ticket) return
      ticket.cancel()
      active.current = null
    }).catch(ticket.finish)
  }

  function changePath(next, push, anchor) {
    const previous = pathRef.current
    if (active.current && (push || active.current.to === next)) return
    if (active.current) {
      active.current.cancel()
      active.current = null
      setKinetic(false)
    }
    if (previous === next) {
      if (!push && next === HOME) {
        const anchor = homeAnchor()
        if (anchor) anchor.scrollIntoView()
        else window.scrollTo(0, 0)
      }
      return
    }
    const departingPoem = getPoemId(previous)
    const incomingPoem = getPoemId(next)
    const returning = Boolean(departingPoem && next === LIBRARY)
    const enteringLibrary = previous === HOME && next === LIBRARY && anchor?.hasAttribute('data-library-entry')
    const incoming = byId.get(incomingPoem)
    const isOpening = Boolean(incoming)
    const clickedCover = anchor?.closest('.cover')
    updateScroll()
    if (previous === LIBRARY && incomingPoem) {
      context.current.selection = results.map((item) => item.id)
      context.current.anchor = clickedCover?.dataset.poem || incomingPoem
      libraryCover.current = null
    }
    if (enteringLibrary) {
      context.current.scroll = 0
      context.current.anchor = null
    }
    if (previous === HOME && incomingPoem) context.current.selection = favorites.filter((id) => byId.has(id))
    const restoredPoemScroll = !push ? context.current.readingPositions?.[next] || 0 : 0
    persist()
    if ((next === LIBRARY || incomingPoem) && !poems && !loadError) openCatalogue()

    let applied = false
    const apply = () => {
      if (applied) return
      applied = true
      if (push && currentPath() !== next) history.pushState(null, '', href(next))
      if (previous === HOME || next === HOME) {
        setIntroPlayed(true)
        store('sessionStorage', 'poetessa-intro', true)
      }
      pathRef.current = next
      navigation.current = {
        path: next, restore: true, entered: true, poemScroll: restoredPoemScroll,
        homeScroll: !push ? context.current.homeScroll : 0,
      }
      setPath(next)
    }
    if (enteringLibrary && !disabledMotion && !lite && document.startViewTransition) {
      openLibraryWithTitle(apply, anchor)
      return
    }
    if (disabledMotion || (!isOpening && !(returning && libraryCover.current))) {
      apply()
      return
    }

    let module
    let timeline
    let deadline
    const ticket = {
      to: next,
      finish() {
        ticket.cancel()
        active.current = null
        flushSync(apply)
        setKinetic(false)
      },
      cancel() {
        clearTimeout(deadline)
        timeline?.kill()
        if (module && stage.current) module.clearKinetic(stage.current)
      },
    }
    active.current = ticket
    if (isOpening) import('./characters').catch(() => {})
    const view = isOpening ? loadReader() : Promise.resolve()
    Promise.all([loadMotion(), view]).then(([motion]) => {
      if (active.current !== ticket) return
      module = motion
      if (disabledRef.current || document.hidden) return ticket.finish()
      const origin = returning ? libraryCover.current
        : motion.captureCover(clickedCover) || motion.coverFromPoem(incoming, anchor)
      if (previous === LIBRARY && origin.visible) libraryCover.current = origin
      setKinetic(true)
      timeline = motion.kineticTransition(stage.current, origin, !returning, () => startTransition(apply), () => {
        clearTimeout(deadline)
        active.current = null
        setKinetic(false)
      }, lite, Boolean(departingPoem && incomingPoem))
      clearTimeout(deadline)
      deadline = setTimeout(ticket.finish, 2300)
    }).catch(() => {
      if (active.current === ticket) ticket.finish()
    })
    deadline = setTimeout(ticket.finish, 850)
  }

  useEffect(() => {
    const sync = () => changePath(currentPath(), false)
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  })

  useEffect(() => {
    const restoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const settle = () => { if (document.hidden) active.current?.finish() }
    document.addEventListener('visibilitychange', settle)
    return () => {
      history.scrollRestoration = restoration
      document.removeEventListener('visibilitychange', settle)
      active.current?.cancel()
    }
  }, [])

  function restoreViewport() {
    const target = navigation.current
    if (!target.restore || target.path !== path) return
    target.restore = false
    restorePageViewport(target, context.current, library)
  }

  function navigate(next) {
    return (event) => {
      if (event && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return
      event?.preventDefault()
      changePath(next, true, event?.currentTarget)
    }
  }

  function toggleFavorite(item) {
    const saved = favorites.includes(item.id)
    setFavorites((previous) => saved ? previous.filter((id) => id !== item.id) : [...new Set([...previous, item.id])])
    setFeedback(saved ? `«${item.title}» убрано из избранного` : `«${item.title}» в избранном`)
  }

  function toggleMotion() {
    const value = !motionOff
    store('localStorage', 'poetessa-motion', value)
    setMotionOff(value)
    document.documentElement.dataset.motion = value ? 'off' : 'on'
    setFeedback(value ? 'Анимация отключена' : systemReduced ? 'Действует настройка устройства «Уменьшить движение»' : 'Анимация включена')
  }

  useEffect(() => {
    document.title = poem ? `${poem.title}${poem.sharedTitle ? ` · ${poem.date}` : ''} — Анжела Федоренко`
      : library ? 'Библиотека — География чувств'
      : about ? 'Между строк — Анжела Федоренко' : 'Анжела Федоренко — стихи | География чувств'
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical?.dataset.siteBase) canonical.href = canonical.dataset.siteBase + (about ? HOME : path)
  }, [poem, path, library, about])

  return (
    <div className={`site${home ? ' site--hero' : ''}${home && hydrated && introPlayed ? ' site--returning' : ''}`}>
      <a className="skip-content" href="#content">Перейти к содержимому</a>
      <SiteHeader {...{ home, about, navigate, motionOff, toggleMotion, themeMode, changeTheme, disabledMotion }} library={library || Boolean(poemId)} />
      {home && <><Home instant={disabledMotion || introPlayed} navigate={navigate} poems={catalogue} favorites={hydrated ? favorites : emptyCatalogue} toggleFavorite={toggleFavorite} loadError={loadError} retry={openCatalogue}
        prepareLibrary={() => { if (!poems && !lite) openCatalogue() }} /><ClientPageReady onReady={restoreViewport} /></>}
      {about && <><About /><ClientPageReady onReady={restoreViewport} /></>}
      <ViewBoundary key={path}><Suspense fallback={<Pending />}>
        {library && poems && <><Library poems={poems} {...{ results, favorites, filters, limit, toggleFavorite, navigate }}
          setFilters={(value) => { setFilterState(value); setLimit(PAGE_SIZE); context.current.scroll = 0; context.current.anchor = null }}
          showMore={() => setLimit((current) => current + PAGE_SIZE)} /><ClientPageReady onReady={restoreViewport} /></>}
        {poem && <><Reader key={poem.id} poem={poem} previous={byId.get(selection[number - 1])} next={byId.get(selection[number + 1])}
          saved={favorites.includes(poem.id)} {...{ lite, reading, setReading, kinetic, navigate, toggleFavorite }}
          animate={!disabledMotion && navigation.current.entered} /><ClientPageReady onReady={restoreViewport} /></>}
      </Suspense></ViewBoundary>
      {(library || (poemId && !poem)) && !poems && (loadError
        ? <><CatalogueError retry={openCatalogue} /><ClientPageReady /></>
        : <Pending />)}
      {!home && !about && !library && !(poemId && !poems) && !poem && (
        <main id="content" tabIndex="-1" className="interior message">
          <h1 tabIndex="-1">Страница не найдена</h1>
          <a className="outline-button" href={href(LIBRARY)} onClick={navigate(LIBRARY)}>В библиотеку</a>
          <ClientPageReady onReady={restoreViewport} />
        </main>
      )}
      {poem && loadError && <div className="interior catalogue-retry">
        <p role="status">Стихотворение доступно. Остальная библиотека не загрузилась.</p>
        <button className="text-button" onClick={openCatalogue}>Повторить</button>
      </div>}
      <SiteFooter motionOff={disabledMotion} withTop />
      <div className="kinetic" ref={stage} aria-hidden="true" />
      <div className={feedback ? 'site-feedback' : 'sr-only'} role="status">{feedback}</div>
    </div>
  )
}

const mount = document.getElementById('root')
const initial = currentPath()
if (location.hash.startsWith('#/')) history.replaceState(null, '', href(initial))
if ((mount.dataset.page === 'home' && initial === HOME) || (mount.dataset.page === 'about' && initial === ABOUT)) {
  hydrateRoot(mount, <App />)
}
else createRoot(mount).render(<App />)
