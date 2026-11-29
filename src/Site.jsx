import { useEffect, useRef, useState } from 'react'
import Signature from './Signature'
import { ABOUT, HOME, LIBRARY, PROFILE, href } from './routes'

const INSTAGRAM = 'https://www.instagram.com/anzhe_la_la?gwpx=bGYxY293bDMzeWJm'

function InstagramIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" />
    </svg>
  )
}

export function SiteHeader({ home, library, navigate, motionOff = false, disabledMotion = motionOff, toggleMotion, themeMode = 'system', changeTheme }) {
  const menu = useRef(null)
  const opener = useRef(null)
  const closeTimer = useRef(null)
  const restoreFocus = useRef(true)
  const [closing, setClosing] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => () => {
    clearTimeout(closeTimer.current)
    document.body.style.overflow = ''
  }, [])

  function openMenu(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    restoreFocus.current = true
    setClosing(false)
    menu.current.showModal()
    setMenuOpen(true)
    document.body.style.overflow = 'hidden'
  }

  function closeMenu(instant = false) {
    if (!menu.current?.open || closeTimer.current) return
    if (instant) restoreFocus.current = false
    const reduced = disabledMotion || matchMedia('(prefers-reduced-motion: reduce)').matches
    if (instant || reduced) {
      document.body.style.overflow = ''
      menu.current.close()
      return
    }
    setClosing(true)
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null
      document.body.style.overflow = ''
      menu.current?.close()
    }, 320)
  }

  function section(id) {
    return (event) => {
      closeMenu(true)
      if (home) {
        event.preventDefault()
        history.pushState(null, '', `#${id}`)
        document.getElementById(id)?.scrollIntoView({ behavior: disabledMotion ? 'instant' : 'smooth' })
      }
    }
  }

  return (
    <header className="site-header">
      <a href={href(HOME)} onClick={navigate?.(HOME)} className="brand" aria-label="Анжела Федоренко — главная"><Signature /></a>
      <div className="header-actions">
        <a className="header-instagram" href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram Анжелы Федоренко">
          <InstagramIcon />
        </a>
        <a ref={opener} className="icon-button menu-open" href={href(LIBRARY)} onClick={openMenu}
          aria-label="Открыть меню" aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="site-menu">
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 7h16M3 11h16M3 15h16" />
          </svg>
        </a>
        <dialog id="site-menu" ref={menu} className={`menu-dialog${closing ? ' menu-dialog--closing' : ''}`}
          aria-label="Меню сайта" onCancel={(event) => { event.preventDefault(); closeMenu() }}
          onClose={() => {
            document.body.style.overflow = ''
            setClosing(false)
            setMenuOpen(false)
            if (restoreFocus.current) opener.current?.focus({ preventScroll: true })
          }}>
          <div className="menu-shell">
            <div className="menu-top">
              <span className="menu-signature"><Signature /></span>
              <button className="menu-close icon-button" type="button" aria-label="Закрыть меню" onClick={() => closeMenu()}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M5 5l14 14M19 5 5 19" />
                </svg>
              </button>
            </div>
            <nav className="menu-links" aria-label="Основная навигация">
              <a href={href(HOME)} onClick={(event) => {
                closeMenu(true)
                if (home) {
                  event.preventDefault()
                  history.pushState(null, '', href(HOME))
                  window.scrollTo({ top: 0, behavior: disabledMotion ? 'instant' : 'smooth' })
                } else navigate?.(HOME)(event)
              }}>Главная</a>
              <a href={href(HOME) + '#mezhdu-strok'} onClick={section('mezhdu-strok')}>Между строк</a>
              <a href={href(HOME) + '#izbrannoe'} onClick={section('izbrannoe')}>Избранное</a>
              <a href={href(LIBRARY)} aria-current={library ? 'page' : undefined}
                onClick={(event) => { closeMenu(true); navigate?.(LIBRARY)(event) }}>Библиотека</a>
            </nav>
            <div className="menu-settings">
              <fieldset className="theme-choice">
                <legend>Тема</legend>
                <div className="theme-choice__options">
                  <label title="Системная тема">
                    <input type="radio" name="theme" value="system" checked={themeMode === 'system'}
                      onChange={() => changeTheme?.('system')} aria-label="Системная тема" />
                    <span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8m-4-4v4"/></svg></span>
                  </label>
                  <label title="Светлая тема">
                    <input type="radio" name="theme" value="light" checked={themeMode === 'light'}
                      onChange={() => changeTheme?.('light')} aria-label="Светлая тема" />
                    <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg></span>
                  </label>
                  <label title="Тёмная тема">
                    <input type="radio" name="theme" value="dark" checked={themeMode === 'dark'}
                      onChange={() => changeTheme?.('dark')} aria-label="Тёмная тема" />
                    <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.4 8.4 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/></svg></span>
                  </label>
                </div>
              </fieldset>
              <div className="menu-motion-setting">
                <span>Анимация</span>
                <button className="menu-motion icon-button" aria-pressed={motionOff} onClick={toggleMotion} type="button"
                  aria-label={motionOff ? 'Включить анимацию' : 'Отключить анимацию'}
                  title={motionOff ? 'Включить анимацию' : 'Отключить анимацию'}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                    <path d="M3 17c3 0 4-10 7-10s3 8 6 8c2 0 3-2 5-5" />
                    {motionOff && <path d="M4 4l16 16" />}
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </dialog>
      </div>
    </header>
  )
}

export function About({ embedded = false, children }) {
  const Tag = embedded ? 'section' : 'main'
  const Heading = embedded ? 'h2' : 'h1'
  return (
    <Tag id={embedded ? "mezhdu-strok" : "content"} className={`interior about${embedded ? ' about--home' : ''}`} tabIndex="-1" aria-label="Между строк">
      <div className="about__text">
        <p className="eyebrow">Между строк</p>
        <Heading tabIndex="-1">Анжела<br />Федоренко</Heading>
        <p><strong>Анжела Федоренко — поэтесса, которая пишет о любви, отношениях и внутренней жизни.</strong></p>
        <p>«География чувств» — собрание сочинений Анжелы Федоренко. Здесь собраны стихотворения о близости, воспоминаниях и переживаниях, для которых порой трудно найти слова.</p>
        <p>Произведения также опубликованы на литературном портале Стихи.ру.</p>
      </div>
      {children}
    </Tag>
  )
}

export function SiteFooter({ motionOff, withTop = false }) {
  return (
    <footer className="site-footer">
      <span>© Анжела Федоренко</span>
      {withTop && <button className="text-button top-button" onClick={() => {
        window.scrollTo({ top: 0, behavior: motionOff ? 'instant' : 'smooth' })
        document.querySelector('.brand')?.focus({ preventScroll: true })
      }}>Наверх</button>}
      <a href={PROFILE} target="_blank" rel="noreferrer">Стихи.ру</a>
      <a className="footer-instagram" href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram Анжелы Федоренко">
        <InstagramIcon />
      </a>
    </footer>
  )
}
