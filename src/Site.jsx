import Signature from './Signature'
import { Portrait } from './Hero'
import { ABOUT, HOME, LIBRARY, PROFILE, href } from './routes'

const INSTAGRAM = 'https://www.instagram.com/anzhe_la_la?gwpx=bGYxY293bDMzeWJm'

export function SiteHeader({ home, library, navigate, motionOff = false, toggleMotion, themeMode = 'system', changeTheme }) {
  function closeMenu(event) {
    event.currentTarget.closest('details').open = false
  }

  function section(id) {
    return (event) => {
      closeMenu(event)
      if (home) {
        event.preventDefault()
        history.pushState(null, '', `#${id}`)
        document.getElementById(id)?.scrollIntoView({ behavior: motionOff ? 'instant' : 'smooth' })
      }
    }
  }

  return (
    <header className="site-header">
      <a href={href(HOME)} onClick={navigate?.(HOME)} className="brand" aria-label="Анжела Федоренко — главная"><Signature /></a>
      <div className="header-actions">
        <a className="header-instagram" href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram Анжелы Федоренко">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor"/></svg>
        </a>
        <details className="compact-nav" onKeyDown={(event) => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary').focus()
          }
        }}>
          <summary className="icon-button" aria-label="Меню сайта">
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M3 7h16M3 11h16M3 15h16" />
            </svg>
          </summary>
          <div className="menu-panel">
            <nav aria-label="Основная навигация">
              <a href={href(HOME)} onClick={(event) => {
                closeMenu(event)
                if (home) {
                  event.preventDefault()
                  history.pushState(null, '', href(HOME))
                  window.scrollTo({ top: 0, behavior: motionOff ? 'instant' : 'smooth' })
                } else navigate?.(HOME)(event)
              }}>Главная</a>
              <a href={href(HOME) + '#mezhdu-strok'} onClick={section('mezhdu-strok')}>Между строк</a>
              <a href={href(HOME) + '#izbrannoe'} onClick={section('izbrannoe')}>Избранное</a>
              <a href={href(LIBRARY)} aria-current={library ? 'page' : undefined}
                onClick={(event) => { closeMenu(event); navigate?.(LIBRARY)(event) }}>Библиотека</a>
            </nav>
            <label className="menu-theme">Тема
              <select aria-label="Тема сайта" value={themeMode} onChange={(event) => changeTheme?.(event.target.value)}>
                <option value="system">Системная</option>
                <option value="light">Светлая</option>
                <option value="dark">Тёмная</option>
              </select>
            </label>
            <button className="text-button menu-motion" aria-pressed={motionOff} onClick={toggleMotion} type="button">
              {motionOff ? 'Включить анимацию' : 'Отключить анимацию'}
            </button>
          </div>
        </details>
      </div>
    </header>
  )
}

export function About({ embedded = false }) {
  const Tag = embedded ? 'section' : 'main'
  const Heading = embedded ? 'h2' : 'h1'
  return (
    <Tag id={embedded ? "mezhdu-strok" : "content"} className="interior about" aria-label="Между строк">
      <div className="about__text">
        <p className="eyebrow">Между строк</p>
        <Heading tabIndex="-1">Анжела<br />Федоренко</Heading>
        <p>Автор стихотворений о любви, отношениях и внутренней жизни. На её странице на Стихи.ру опубликованы любовная и философская лирика.</p>
        <p>В «Географии чувств» собраны стихи о близости, воспоминаниях и тех переживаниях, для которых порой трудно найти слова. Здесь каждая строка приглашает остановиться и прислушаться к себе.</p>
        <a className="text-button" href={PROFILE} target="_blank" rel="noreferrer">Страница автора на Стихи.ру</a>
      </div>
      <figure className="about__portrait"><Portrait leading={!embedded} /></figure>
      <figure className="about__landscape"><Portrait landscape /></figure>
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
      <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
    </footer>
  )
}
